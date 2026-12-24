"""Command line: python -m gigi <command>.

  prep     register your real photos as identity references
  shoot    generate a location + outfit, score every candidate, finish the keepers
  plan     print the exact fal jobs a shoot would submit (no network, no cost)
  refine   correct facial details on a finished shot (uses your saved "fixes")
  fixes    save the standing list of facial corrections
  master   make approved shots the new face reference (previous set is kept in refs.json)
  judge    score a folder of candidates and finish the keepers
  score    likeness, skin-texture and apparent-age numbers for any image
  finish   apply the camera-finishing pass to any image
  dataset  build a LoRA training zip from references + approved shots
  train    train your LoRA on fal
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import json
import pathlib
import shutil
import time
import zipfile

REFS = pathlib.Path("refs")
SHOOTS = pathlib.Path("shoots")
STATE = REFS / "refs.json"

# Below this a candidate is treated as a different person and never finished.
MIN_LIKENESS = 0.50


def _state() -> dict:
    if not STATE.exists():
        raise SystemExit("No references yet. Run: python -m gigi prep <your photos>")
    return json.loads(STATE.read_text())


def cmd_prep(a):
    from . import falapi, identity
    REFS.mkdir(exist_ok=True)
    photos, crops, urls = [], [], []
    for i, src in enumerate(a.photos):
        src = pathlib.Path(src)
        dst = REFS / f"photo{i:02d}{src.suffix.lower()}"
        shutil.copy(src, dst)
        if identity.face(dst) is None:
            print(f"skip {src.name}: no face found")
            dst.unlink()
            continue
        photos.append(str(dst))
        crops.append(str(identity.face_crop(dst, REFS / f"face{i:02d}.jpg")))
    if not photos:
        raise SystemExit("No usable photos.")
    # Reference order matters: full photos first, then tight face crops.
    try:
        for p in (photos + crops)[:10]:
            urls.append(falapi.upload(p))
            print("uploaded", p)
    except Exception as e:
        urls = []
        print(f"upload skipped ({str(e)[:80]}). Register hosted copies with: python -m gigi urls <url> ...")
    STATE.write_text(json.dumps({"photos": photos, "crops": crops, "urls": urls}, indent=2))
    print(f"{len(photos)} photo(s), {len(crops)} face crop(s) registered -> {STATE}")


def _prompt(a, name):
    from . import engines, scenes
    trig = a.trigger if name in engines.USES_TRIGGER else None
    return scenes.build_prompt(a.location, a.outfit, a.camera, pose=a.pose, look=_state().get("look", ""), makeup=a.makeup,
                               trigger=trig, extra=a.extra)


def _jobs(a, st):
    from . import engines
    names = [e.strip() for e in a.engines.split(",") if e.strip()]
    for n in names:
        for k in range(a.n):
            seed = (a.seed + k) if a.seed is not None else None
            ep, args = engines.payload(n, _prompt(a, n), st["urls"], seed=seed, lora_url=a.lora,
                                       lora_scale=a.lora_scale)
            yield n, k, ep, args


def cmd_plan(a):
    print(json.dumps([{"label": f"{n}-{k}", "endpoint_id": ep, "input": args}
                      for n, k, ep, args in _jobs(a, _state())], indent=2))


def _hosted(f):
    from . import falapi
    return f if f.startswith("https://") else falapi.upload(f)


def _touch_up(src, fixes, guides, dst):
    """Edit an enlarged head crop and blend the face back into the untouched photo."""
    import tempfile
    from . import detail, engines, falapi
    box = detail.head_box(src)
    with tempfile.TemporaryDirectory() as t:
        head = detail.crop(src, box, pathlib.Path(t) / "head.png")
        r = falapi.run(*engines.refine_payload(falapi.upload(head), fixes, guides))
        return detail.blend(src, falapi.download(r["images"][0]["url"], pathlib.Path(t) / "edit.png"), box, dst)


def cmd_shoot(a):
    from . import engines, falapi
    st = _state()
    out = SHOOTS / f"{time.strftime('%m%d-%H%M%S')}_{a.location}_{a.outfit}"[:80]
    out.mkdir(parents=True, exist_ok=True)

    fixes = a.fixes or st.get("fixes")
    if a.touch_up and not fixes:
        raise SystemExit('--touch-up needs a list of corrections: python -m gigi fixes "..."')
    guides = [_hosted(g) for g in a.guide or []] if a.touch_up else []

    def one(n, k, ep, args):
        urls = [im["url"] for im in falapi.run(ep, args).get("images", [])]
        for j, u in enumerate(urls):
            name = f"{n}-{k}{'-' + str(j) if j else ''}"
            falapi.download(u, out / f"{name}.png")
            if a.touch_up:   # second layer of the stack; the first stays on disk to compare
                _touch_up(out / f"{name}.png", fixes, guides, out / f"{name}-touchup.png")

    with cf.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(one, *job): job[:2] for job in _jobs(a, st)}
        for fut in cf.as_completed(futs):
            n, k = futs[fut]
            try:
                fut.result()
            except Exception as e:  # one engine failing must not sink the shoot
                print(f"[{n}-{k}] failed: {str(e)[:300]}")
    a.dir = str(out)
    return cmd_judge(a)


def cmd_judge(a):
    """Score every candidate in a folder; finish the ones that still look like you."""
    from . import finish, identity
    ref_embs = identity.reference_embeddings(_state()["photos"])
    out = pathlib.Path(a.dir)
    files = sorted(f for f in out.iterdir() if f.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"))
    rows = []
    for f in files:
        s = identity.score(ref_embs, f)
        s["engine"] = f.stem.rsplit("-", 1)[0]
        rows.append(s)
    rows.sort(key=lambda r: -r["likeness"])
    print(f"\n{'likeness':>8} {'texture':>8} {'age':>4} {'face px':>8}  file")
    for r in rows:
        print(f"{r['likeness']:>8.3f} {r['texture']:>8.2f} {r.get('age', 0):>4} {r.get('face_px', 0):>8}  {r['file']}")

    keep = [r for r in rows if r["likeness"] >= a.min_likeness]
    for r in keep[: a.keep]:
        dst = out / "final" / (pathlib.Path(r["file"]).stem + ".jpg")
        finish.finish(r["file"], dst, strength=a.grain)
        r["final"] = str(dst)
        r["final_texture"] = identity.score(ref_embs, dst)["texture"]
        print(f"finished -> {dst}  (texture {r['texture']:.2f} -> {r['final_texture']:.2f})")
    if not keep:
        print(f"No candidate reached likeness {a.min_likeness}. Nothing finished; re-roll or add reference photos.")
    (out / "report.json").write_text(json.dumps(rows, indent=2))
    return rows


def cmd_look(a):
    """Store the person's signature styling so every shoot keeps it."""
    st = _state()
    st["look"] = a.text
    STATE.write_text(json.dumps(st, indent=2))
    print("look saved")


def cmd_fixes(a):
    st = _state()
    st["fixes"] = a.text
    STATE.write_text(json.dumps(st, indent=2))
    print("fixes saved")


def cmd_refine(a):
    from . import engines, falapi
    fixes = a.fixes or _state().get("fixes")
    if not fixes:
        raise SystemExit('Nothing to fix. Save a list first: python -m gigi fixes "..."')
    if a.dry_run:
        ep, args = engines.refine_payload(f"<head crop of {a.image}>", fixes, a.guide)
        print(json.dumps({"endpoint_id": ep, "input": args}, indent=2))
        return
    dst = pathlib.Path(a.out or (pathlib.Path(a.image.split("?")[0]).stem + "-refined.png"))
    src = a.image
    if src.startswith("https://"):
        src = falapi.download(src, dst.with_name(dst.stem + "-source.png"))
    print(_touch_up(src, fixes, [_hosted(g) for g in a.guide or []], dst))


def cmd_master(a):
    """Approved, corrected shots become the reference for generation and scoring."""
    from . import falapi, identity
    st = _state()
    for f in a.files:
        if identity.face(f) is None:
            raise SystemExit(f"No face found in {f}")
    urls = list(a.urls or []) or [falapi.upload(f) for f in a.files]
    if len(urls) != len(a.files):
        raise SystemExit("Give one --urls entry per file.")
    photos = []
    for i, f in enumerate(a.files):
        dst = REFS / f"master{i:02d}{pathlib.Path(f).suffix.lower()}"
        shutil.copy(f, dst)
        photos.append(str(dst))
    st.setdefault("original", {k: st[k] for k in ("photos", "crops", "urls")})
    st.update(photos=photos, crops=[], urls=urls)
    STATE.write_text(json.dumps(st, indent=2))
    print(f"{len(photos)} master reference(s) set")


def cmd_urls(a):
    st = _state()
    st["urls"] = list(a.urls)
    STATE.write_text(json.dumps(st, indent=2))
    print(f"{len(a.urls)} reference URL(s) registered")


def cmd_score(a):
    from . import identity
    ref_embs = identity.reference_embeddings(_state()["photos"])
    for f in a.files:
        s = identity.score(ref_embs, f)
        print(f"{s['likeness']:.3f}  texture {s['texture']:.2f}  age {s.get('age', 0)}  face {s.get('face_px', 0)}px  {f}")


def cmd_finish(a):
    from . import finish
    for f in a.files:
        dst = pathlib.Path(f).with_suffix("").as_posix() + "-final.jpg"
        print(finish.finish(f, dst, strength=a.grain))


def cmd_dataset(a):
    """Zip real photos + their face crops + any approved shots, with captions."""
    from . import falapi
    st = _state()
    files = list(st["photos"]) + list(st["crops"]) + list(a.extra or [])
    z = REFS / "dataset.zip"
    with zipfile.ZipFile(z, "w", zipfile.ZIP_STORED) as zf:
        for i, f in enumerate(files):
            f = pathlib.Path(f)
            zf.write(f, f"img{i:03d}{f.suffix.lower()}")
            cap = f.with_suffix(".txt")
            text = cap.read_text().strip() if cap.exists() else f"a photo of {a.trigger}, a woman"
            zf.writestr(f"img{i:03d}.txt", text)
    url = falapi.upload(z)
    print(f"{len(files)} images -> {z}\n{url}")
    return url


def cmd_train(a):
    from . import engines
    r = engines.train_lora(a.zip_url, a.trigger, steps=a.steps)
    url = r["lora_file"]["url"]
    (REFS / "lora.json").write_text(json.dumps({"lora": url, "trigger": a.trigger, "steps": a.steps}, indent=2))
    print("LoRA:", url)


def main(argv=None):
    p = argparse.ArgumentParser(prog="gigi", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("prep"); s.add_argument("photos", nargs="+"); s.set_defaults(f=cmd_prep)

    s = sub.add_parser("urls"); s.add_argument("urls", nargs="+"); s.set_defaults(f=cmd_urls)

    s = sub.add_parser("look"); s.add_argument("text"); s.set_defaults(f=cmd_look)

    s = sub.add_parser("fixes"); s.add_argument("text"); s.set_defaults(f=cmd_fixes)
    s = sub.add_parser("refine"); s.add_argument("image", help="local file or https URL")
    s.add_argument("--fixes"); s.add_argument("--guide", nargs="+", help="approved face, lash map, lip shade"); s.add_argument("--out"); s.add_argument("--dry-run", action="store_true"); s.set_defaults(f=cmd_refine)

    s = sub.add_parser("master"); s.add_argument("files", nargs="+")
    s.add_argument("--urls", nargs="*", help="already-hosted copies, in the same order"); s.set_defaults(f=cmd_master)

    s = sub.add_parser("judge"); s.add_argument("dir")
    s.add_argument("--keep", type=int, default=1); s.add_argument("--min-likeness", type=float, default=MIN_LIKENESS)
    s.add_argument("--grain", type=float, default=0.5); s.set_defaults(f=cmd_judge)

    for cmd, fn in (("shoot", cmd_shoot), ("plan", cmd_plan)):
        s = sub.add_parser(cmd)
        s.add_argument("--location", required=True, help="preset name or free text")
        s.add_argument("--outfit", required=True, help="preset name or free text")
        s.add_argument("--camera", default="phone")
        s.add_argument("--makeup", default="soft", help="soft, glam, or free text")
        s.add_argument("--pose", default="waist-up", help="preset name or free text")
        s.add_argument("--engines", default="gpt")
        s.add_argument("--n", type=int, default=2, help="candidates per engine")
        s.add_argument("--keep", type=int, default=1, help="how many top candidates to finish")
        s.add_argument("--min-likeness", type=float, default=MIN_LIKENESS)
        s.add_argument("--grain", type=float, default=0.5)
        s.add_argument("--seed", type=int)
        s.add_argument("--lora"); s.add_argument("--lora-scale", type=float, default=1.0)
        s.add_argument("--trigger", default="gigiwoman")
        s.add_argument("--extra", default="")
        if cmd == "shoot":
            s.add_argument("--touch-up", action="store_true", help="run every candidate through refine as well")
            s.add_argument("--fixes", help="corrections for --touch-up (default: the saved list)")
            s.add_argument("--guide", nargs="+", help="guide pictures for --touch-up")
        s.set_defaults(f=fn)

    s = sub.add_parser("score"); s.add_argument("files", nargs="+"); s.set_defaults(f=cmd_score)
    s = sub.add_parser("finish"); s.add_argument("files", nargs="+"); s.add_argument("--grain", type=float, default=0.5); s.set_defaults(f=cmd_finish)
    s = sub.add_parser("dataset"); s.add_argument("--trigger", default="gigiwoman"); s.add_argument("--extra", nargs="*"); s.set_defaults(f=cmd_dataset)
    s = sub.add_parser("train"); s.add_argument("zip_url"); s.add_argument("--trigger", default="gigiwoman"); s.add_argument("--steps", type=int, default=1000); s.set_defaults(f=cmd_train)

    a = p.parse_args(argv)
    a.f(a)


if __name__ == "__main__":
    main()
