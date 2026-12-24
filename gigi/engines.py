"""Generation backends. Each takes a prompt (+ reference URLs or a LoRA) and
returns a list of image URLs."""
from __future__ import annotations

from . import falapi

W, H = 1440, 1800  # 4:5, the Instagram portrait frame


NEG = "airbrushed skin, plastic skin, beauty filter, 3d render, cgi, illustration, doll"


def payload(name: str, prompt: str, refs: list[str], *, seed=None, lora_url=None, lora_scale=1.0):
    """(endpoint_id, input) for one job. Pure: no network, usable for dry runs."""
    def seeded(args):
        if seed is not None:
            args["seed"] = seed
        return args

    if name == "gpt":         # GPT Image 2.6 Sunburst: best likeness and most photo-like of four models on one brief
        return "openai/gpt-image-2.6/sunburst/edit", {
            "prompt": prompt, "image_urls": refs[:10], "quality": "high",
            "image_size": {"width": 1632, "height": 2048}, "output_format": "png"}
    if name == "nano3":       # Nano Banana 3 edit: good likeness, 4K
        return "google/nano-banana-3/edit", seeded({
            "prompt": prompt, "image_urls": refs[:10], "aspect_ratio": "4:5", "resolution": "4K",
            "output_format": "png", "thinking_level": "medium"})
    if name == "muse":        # Muse Image 2 edit: about a cent an image, for drafts
        return "meta/muse-image-2/edit", {
            "prompt": prompt, "image_urls": refs[:10], "image_size": {"width": 1824, "height": 2288},
            "output_format": "png"}
    if name == "flux31":      # FLUX 3.1 multi-reference edit: tends to add age and fuller cheeks
        return "blackforestlabs/flux-3.1/edit-image", {
            "prompt": prompt, "image_urls": refs[:10], "aspect_ratio": "4:5", "resolution": "2k",
            "output_format": "png", "enable_prompt_expansion": False}
    if name == "kontext":     # FLUX.1 Kontext Max: single reference
        return "fal-ai/flux-pro/kontext/max", seeded({
            "prompt": prompt, "image_url": refs[0], "aspect_ratio": "3:4", "output_format": "png"})
    if name == "klein":       # FLUX 3 Klein edit: cheap drafts from references
        return "blackforestlabs/flux-3/klein/edit-image", seeded({
            "prompt": prompt, "image_urls": refs[:10], "image_size": {"width": W, "height": H},
            "output_format": "png"})
    if name == "nano":        # Nano Banana Pro edit: non-FLUX comparison
        return "fal-ai/nano-banana-pro/edit", {
            "prompt": prompt, "image_urls": refs[:8], "aspect_ratio": "4:5", "resolution": "2K",
            "output_format": "png"}
    if name in ("lora", "lora-ref"):  # FLUX 3 Klein base + the person's own LoRA
        if not lora_url:
            raise SystemExit(f"The {name} engine needs --lora (URL of trained weights).")
        args = seeded({
            "prompt": prompt, "loras": [{"path": lora_url, "scale": lora_scale}],
            "image_size": {"width": W, "height": H}, "num_inference_steps": 50, "guidance_scale": 3.5,
            "enable_prompt_expansion": False, "output_format": "png", "negative_prompt": NEG})
        if name == "lora":
            return "blackforestlabs/flux-3/klein/base/text-to-image/lora", args
        args["image_urls"] = refs[:10]   # identity from both the LoRA and the references
        return "blackforestlabs/flux-3/klein/base/edit-image/lora", args
    raise SystemExit(f"Unknown engine {name!r}. Choose from: {', '.join(ENGINES)}")


def refine_payload(image_url: str, fixes: str, guides: list[str] | None = None):
    """Second pass on the enlarged head crop (see detail.py), limited to makeup and skin
    finish. It must not touch bone structure: reshaping the face here made her look like
    someone else. guides are pictures (a lash map, a lip shade) that `fixes` can point to
    as "image 2", "image 3" and so on."""
    prompt = ("Retouch image 1 with very small, local changes. Keep the framing, head position and tilt, pose, "
              "expression, face shape, cheeks, eyes, nose, lips, brows, hair, earrings, background and light direction "
              "exactly the same, pixel-aligned with image 1. Changes: " + fixes + " Keep and resolve real skin detail: "
              "fine pores, faint peach fuzz along the jaw, small freckles, natural slight unevenness. Do not smooth, "
              "beautify, plump or contour.")
    if guides:
        prompt += (" The other images are only guides for the changes above; ignore any lines or text on them and copy "
                   "nothing else from them.")
    return "openai/gpt-image-2.6/sunburst/edit", {
        "prompt": prompt, "image_urls": [image_url, *(guides or [])], "quality": "high",
        "image_size": {"width": 1600, "height": 2000}, "output_format": "png"}


def generate(name, prompt, refs, **kw) -> list[str]:
    endpoint, args = payload(name, prompt, refs, **kw)
    return [im["url"] for im in falapi.run(endpoint, args).get("images", [])]


ENGINES = ("gpt", "nano3", "muse", "flux31", "kontext", "klein", "nano", "lora", "lora-ref")
USES_TRIGGER = {"lora"}


def train_lora(zip_url: str, trigger: str, steps: int = 1000, resolution: int = 1024) -> dict:
    """Train a FLUX 3 Klein LoRA on a zip of photos. Returns the trainer result."""
    return falapi.run("blackforestlabs/flux-3/klein/base/trainer", {
        "images_data_url": zip_url, "trigger_phrase": trigger, "steps": steps,
        "resolution": resolution, "learning_rate": 1e-4,
    }, timeout=3600)

