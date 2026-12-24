"""Face detail pass: edit an enlarged head crop, then blend only the face back in.

In a waist-up or full-length shot the face is a few hundred pixels wide, too few for
lashes or pores. Editing it on its own crop gives it the model's full resolution, and
the rest of the photo is never regenerated.
"""
from __future__ import annotations

import pathlib

import cv2
import numpy as np

from . import identity

CROP = (1600, 2000)      # what the editor sees and returns, 4:5
MIN_ALIGNMENT = 0.95     # below this the editor moved the head and blending would ghost


def head_box(path) -> tuple[int, int, int, int]:
    """(x, y, w, h) of a 4:5 crop around the head, kept inside the picture."""
    f = identity.face(path)
    if f is None:
        raise SystemExit(f"No face found in {path}")
    H, W = f["img"].shape[:2]
    x0, y0, x1, y1 = f["bbox"]
    w = min(1.95 * (x1 - x0), W, H * 0.8)
    h = w * 1.25
    x = np.clip((x0 + x1) / 2 - w / 2, 0, W - w)
    y = np.clip((y0 + y1) / 2 - 0.48 * h, 0, H - h)
    return int(x), int(y), int(w), int(h)


def crop(path, box, out) -> pathlib.Path:
    x, y, w, h = box
    cv2.imwrite(str(out), cv2.resize(cv2.imread(str(path))[y:y + h, x:x + w], CROP, interpolation=cv2.INTER_LANCZOS4))
    return pathlib.Path(out)


def blend(path, edited, box, out, *, long_edge: int = 3072) -> pathlib.Path:
    """Feather the edited face into the photo, enlarged so the new detail survives.

    The enlargement is plain resampling: AI upscalers drew dark outlines on arms."""
    base = cv2.imread(str(path))
    k = max(long_edge / max(base.shape[:2]), 1.0)
    base = cv2.resize(base, None, fx=k, fy=k, interpolation=cv2.INTER_LANCZOS4)
    x, y, w, h = (int(round(v * k)) for v in box)
    roi = base[y:y + h, x:x + w].copy()
    h, w = roi.shape[:2]
    new = cv2.resize(cv2.imread(str(edited)), (w, h), interpolation=cv2.INTER_AREA)

    gray = [cv2.cvtColor(i, cv2.COLOR_BGR2GRAY) for i in (roi, new)]
    stop = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6)
    try:
        cc, warp = cv2.findTransformECC(*gray, np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, stop, None, 5)
    except cv2.error:
        cc = 0.0
    if cc < MIN_ALIGNMENT:
        raise RuntimeError(f"the edit moved the head (alignment {cc:.2f}); keeping the original")
    new = cv2.warpAffine(new, warp, (w, h), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP,
                         borderMode=cv2.BORDER_REFLECT)

    x0, y0, x1, y1 = identity._detect(roi).bbox
    mask = np.zeros((h, w), np.float32)
    cv2.ellipse(mask, (int((x0 + x1) / 2), int((y0 + y1) / 2)), (int((x1 - x0) * .56), int((y1 - y0) * .56)),
                0, 0, 360, 1, -1)
    mask = cv2.GaussianBlur(mask, (0, 0), (x1 - x0) * .08)
    ring = (mask > .1) & (mask < .6)     # match colour where the two pictures meet, so no seam shows
    new = new.astype(np.float32)
    new += np.median(roi[ring].astype(np.float32) - new[ring], axis=0)
    mask = mask[..., None]
    base[y:y + h, x:x + w] = np.clip(roi * (1 - mask) + new * mask, 0, 255).round().astype(np.uint8)
    cv2.imwrite(str(out), base)
    return pathlib.Path(out)
