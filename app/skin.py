"""Take oily shine off a face without changing its features. Runs after `touchup.js blend`.

    python app/skin.py <photo> <blended> <out.jpg>    skin from the blended close-up, features from the photo
    python app/skin.py <photo> - <out.jpg>            no close-up: only calms the shine, free

A close-up retouch fixes the skin but softens the features a little, which costs likeness.
So its skin is used only where the photo is shinier, plus a light share everywhere.
"""
import pathlib
import sys

import cv2
import numpy as np
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from gigi import finish, identity  # noqa: E402

FACE = 450.0   # face height in pixels that the blur sizes below were set on


def _blur(img, sigma, unit):
    return cv2.GaussianBlur(img, (0, 0), sigma * unit)


def from_closeup(photo, blended, unit):
    a, b = photo.astype(np.float32), blended.astype(np.float32)
    shine = (_blur(a, 6, unit) - _blur(b, 6, unit)).mean(2)
    k = _blur(np.clip((shine - 2) / 8, 0, 1), 6, unit)[..., None]
    return (a * (1 - k) + b * k) * .85 + b * .15


def calm(photo, face, x0, y0, unit):
    """Compress what is brighter than her mid skin tone and give it skin colour and pores back."""
    H, W = photo.shape[:2]
    lab = cv2.cvtColor(photo.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    l, t, r, m = face["bbox"]
    Y, X = np.mgrid[0:H, 0:W]
    oval = (((X - (l + r) / 2 + x0) / ((r - l) * .52)) ** 2 + ((Y - (t + m) / 2 + y0) / ((m - t) * .55)) ** 2 < 1).astype(np.float32)
    for ex, ey in np.array(face["kps"])[:2]:
        oval[((X - ex + x0) / (46 * unit)) ** 2 + ((Y - ey + y0) / (24 * unit)) ** 2 < 1] = 0
    skin = oval * (_blur(L, 4, unit) > 38)
    on, soft = skin > .5, _blur(skin, 5, unit)
    broad = _blur(L * skin, 7, unit) / np.maximum(_blur(skin, 7, unit), 1e-3)
    mid = np.percentile(broad[on], 52)
    tone = on & (broad < mid + 4)
    over = np.maximum(broad - mid, 0)
    w = _blur(np.clip((over - 4) / 20, 0, 1).astype(np.float32), 5, unit) * soft
    rng = np.random.default_rng(2)
    pores = rng.normal(size=(H, W)).astype(np.float32)
    pores = _blur(pores, 1.3, unit) - _blur(pores, 3.2, unit)
    fine = L - broad
    fine = 4 * np.tanh(fine / 4) * w * .45 + fine * (1 - w) + np.minimum(pores / pores.std(), .8) * 1.5 * w
    flat = np.where(over > 0, mid + 11 * (1 - np.exp(-over / 14)), broad) + fine
    out = np.dstack([L * (1 - soft) + soft * flat,
                     a + (np.median(a[tone]) - 1 - _blur(a, 6, unit)) * .95 * w,
                     b + (np.median(b[tone]) - _blur(b, 6, unit)) * .95 * w])
    return cv2.cvtColor(out.astype(np.float32), cv2.COLOR_LAB2BGR) * 255


def main(photo, blended, out):
    img, face = cv2.imread(photo), identity.face(photo)
    if img is None or face is None:
        raise SystemExit(f"No face found in {photo}")
    l, t, r, b = (int(v) for v in face["bbox"])
    h, unit = b - t, (b - t) / FACE
    y0, x0 = max(0, t - h), max(0, l - h)
    area = np.s_[y0:b + h, x0:r + h]
    if blended == "-":
        new = calm(img[area], face, x0, y0, unit)
    else:
        other = cv2.imread(blended)
        if other is None or other.shape != img.shape:
            raise SystemExit("The blended photo must be the same size as the photo")
        new = from_closeup(img[area], other[area], unit)
    img[area] = np.clip(new + .5, 0, 255).astype(np.uint8)
    Image.fromarray(img[..., ::-1]).save(out, "JPEG", quality=95, subsampling=0, xmp=finish._XMP)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
