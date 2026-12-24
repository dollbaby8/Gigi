"""Likeness and skin-realism scoring.

likeness  : ArcFace cosine similarity between a candidate's face and the
            person's real reference photos. Same person in two real photos
            usually lands 0.55-0.80; below ~0.45 a viewer who knows the person
            starts to see "someone else".
texture   : fine-detail energy on the cheeks at a normalised face size. Low
            values are the airbrushed / waxy look.
age       : apparent age by the same model. It reads high on made-up faces, so
            compare candidates with each other, not with a birthday.
"""
from __future__ import annotations

import functools
import pathlib
import warnings

import cv2
import numpy as np

warnings.filterwarnings("ignore", category=FutureWarning)

FACE_NORM = 512  # px: face width every texture measurement is normalised to


@functools.lru_cache(maxsize=1)
def _app():
    import contextlib, io
    from insightface.app import FaceAnalysis

    with contextlib.redirect_stdout(io.StringIO()):
        app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
        app.prepare(ctx_id=-1, det_size=(640, 640))
    return app


def _detect(img: np.ndarray):
    """Largest face in the image, retrying on an upscaled copy for small faces."""
    faces = _app().get(img)
    if not faces:
        h, w = img.shape[:2]
        if max(h, w) < 2000:
            big = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            faces = _app().get(big)
            for f in faces:
                f.bbox /= 2
                f.kps /= 2
    if not faces:
        return None
    return max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))


def face(path) -> dict | None:
    img = cv2.imread(str(path))
    if img is None:
        raise FileNotFoundError(path)
    f = _detect(img)
    if f is None:
        return None
    return {"bbox": f.bbox.astype(float), "kps": f.kps.astype(float), "emb": f.normed_embedding, "img": img,
            "age": int(f.age)}


def reference_embeddings(ref_paths) -> np.ndarray:
    embs = []
    for p in ref_paths:
        f = face(p)
        if f is not None:
            embs.append(f["emb"])
    if not embs:
        raise SystemExit("No face found in any reference photo.")
    return np.stack(embs)


def likeness(ref_embs: np.ndarray, f: dict) -> float:
    """Mean cosine similarity to the reference set."""
    return float(np.mean(ref_embs @ f["emb"]))


def texture(f: dict) -> float:
    """Fine-detail energy of cheek skin, measured at a normalised face size."""
    img, (x0, y0, x1, y1), kps = f["img"], f["bbox"], f["kps"]
    scale = FACE_NORM / max(x1 - x0, 1.0)
    le, re, nose, ml, mr = kps
    patches = []
    half = 0.11 * (x1 - x0)
    for eye, mouth in ((le, ml), (re, mr)):
        cx = (eye[0] + mouth[0]) / 2 + (eye[0] - nose[0]) * 0.25
        cy = (eye[1] * 0.4 + mouth[1] * 0.6)
        xa, xb = int(cx - half), int(cx + half)
        ya, yb = int(cy - half), int(cy + half)
        patch = img[max(ya, 0):yb, max(xa, 0):xb]
        if patch.size == 0:
            continue
        size = max(int(round(patch.shape[1] * scale)), 8)
        patch = cv2.resize(patch, (size, size), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
        gray = cv2.cvtColor(patch, cv2.COLOR_BGR2GRAY).astype(np.float32)
        high = gray - cv2.GaussianBlur(gray, (0, 0), 2.0)
        patches.append(float(high.std()))
    return float(np.mean(patches)) if patches else 0.0


def face_crop(path, out, pad: float = 0.9, size: int = 1024) -> pathlib.Path:
    """Square head-and-shoulders crop around the largest face."""
    f = face(path)
    if f is None:
        raise SystemExit(f"No face found in {path}")
    img = f["img"]
    x0, y0, x1, y1 = f["bbox"]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    half = max(x1 - x0, y1 - y0) * (0.5 + pad)
    h, w = img.shape[:2]
    half = min(half, cx, cy, w - cx, h - cy)
    crop = img[int(cy - half):int(cy + half), int(cx - half):int(cx + half)]
    crop = cv2.resize(crop, (size, size), interpolation=cv2.INTER_LANCZOS4)
    out = pathlib.Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(out), crop, [cv2.IMWRITE_JPEG_QUALITY, 96])
    return out


def score(ref_embs: np.ndarray, path) -> dict:
    f = face(path)
    if f is None:
        return {"file": str(path), "face": False, "likeness": 0.0, "texture": 0.0}
    return {
        "file": str(path),
        "face": True,
        "likeness": round(likeness(ref_embs, f), 3),
        "texture": round(texture(f), 2),
        "age": f["age"],
        "face_px": int(f["bbox"][2] - f["bbox"][0]),
    }
