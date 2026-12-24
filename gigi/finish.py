"""Camera finishing: the last step that takes a clean render to a photograph.

Diffusion output is too clean in ways a sensor never is: noise-free shadows,
perfectly even sharpness corner to corner, no lens falloff, no compression
history. Each step below puts one of those camera fingerprints back, lightly.
"""
from __future__ import annotations

import pathlib

import numpy as np
from PIL import Image, ImageFilter


def _grain(shape, sigma, rng, blur=0.6):
    g = rng.normal(0, sigma, size=shape).astype(np.float32)
    img = Image.fromarray(np.clip(g * 8 + 128, 0, 255).astype(np.uint8))
    g = (np.asarray(img.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32) - 128) / 8
    return g * (sigma / max(g.std(), 1e-6))


# Standard IPTC marker for AI-generated media. The generators sign their PNGs with
# it; re-encoding would drop it silently, so it is written back. Invisible in the
# picture; platforms read it to apply their own AI label.
_XMP = (b'<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/">'
        b'<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" '
        b'xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/" Iptc4xmpExt:DigitalSourceType='
        b'"http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"/></rdf:RDF></x:xmpmeta>'
        b'<?xpacket end="w"?>')


def finish(src, dst, *, strength: float = 1.0, long_edge: int | None = None, quality: int = 92,
           seed: int = 0) -> pathlib.Path:
    rng = np.random.default_rng(seed)
    im = Image.open(src).convert("RGB")
    if long_edge and max(im.size) > long_edge:
        s = long_edge / max(im.size)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32)
    h, w = a.shape[:2]

    # 1. Lens: sharpness and brightness fall off slightly toward the corners.
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)) / np.sqrt(2)
    soft = np.asarray(im.filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32)
    edge = np.clip((r - 0.55) / 0.45, 0, 1)[..., None] * 0.55 * strength
    a = a * (1 - edge) + soft * edge
    a *= (1 - 0.10 * strength * r[..., None] ** 2.2)

    # 2. Lateral chromatic aberration: green and red scaled a fraction of a pixel over blue.
    #    Only ever enlarge: shrinking a channel leaves a coloured line along the frame.
    def _scale(ch, k):
        c = Image.fromarray(np.clip(ch, 0, 255).astype(np.uint8))
        nw, nh = round(w * k), round(h * k)
        c = c.resize((nw, nh), Image.BICUBIC)
        l, t = (nw - w) // 2, (nh - h) // 2
        return np.asarray(c.crop((l, t, l + w, t + h))).astype(np.float32)
    k = 0.0009 * strength
    a[..., 0] = _scale(a[..., 0], 1 + 2 * k)
    a[..., 1] = _scale(a[..., 1], 1 + k)

    # 3. Sensor noise: luminance grain that is stronger in shadows, plus a little
    #    softer chroma noise. This is also what breaks up waxy skin gradients.
    lum = (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]) / 255.0
    amp = (1.15 - 0.75 * lum)[..., None]
    a += _grain((h, w), 3.2 * strength, rng)[..., None] * amp
    for c in range(3):
        a[..., c] += _grain((h, w), 1.1 * strength, rng, blur=1.4) * amp[..., 0]

    # 4. Highlight roll-off instead of a hard digital clip.
    a = np.where(a > 235, 235 + (a - 235) * 0.55, a)

    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    dst = pathlib.Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    # 5. A real JPEG encode with 4:2:0 chroma, like every phone and camera.
    out.save(dst, "JPEG", quality=quality, subsampling=2, optimize=True, xmp=_XMP)
    return dst
