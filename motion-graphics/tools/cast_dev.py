"""Light to picture: the film curve, glow and grade every frame goes through. `python cast_dev.py out.jpg a.exr b.exr ...` = quick contact sheet"""
import sys

import cv2
import numpy as np
import OpenEXR

cv2.setNumThreads(2)


def read(p):
    with OpenEXR.File(str(p)) as f:
        c = f.channels(); a = c["RGB"].pixels if "RGB" in c else np.stack([c[k].pixels for k in "RGB"], -1)
    return np.nan_to_num(a[..., :3].astype(np.float32), posinf=200, neginf=0).clip(0, 400)


def glow(x, amount=0.06, size=1.0):
    """light that spills in the lens: a tight and a wide halo of everything brighter than white"""
    h, w = x.shape[:2]; s = cv2.resize(np.minimum(np.maximum(x - 0.9, 0), 12), (w // 8, h // 8), interpolation=cv2.INTER_AREA)
    k = w / 1080 * size; g = 0.55 * cv2.GaussianBlur(s, (0, 0), 1.6 * k) + 0.30 * cv2.GaussianBlur(s, (0, 0), 6 * k) + 0.15 * cv2.GaussianBlur(s, (0, 0), 20 * k)
    return x + amount * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC).clip(0)


def curve(x, ev=0.0, sat=1.0, contrast=1.0, lift=(0, 0, 0), gain=(1, 1, 1)):
    """filmic: soft shoulder that bleaches very bright colours a little, a toe that keeps the dark parts readable"""
    x = x * (2.0 ** ev) * np.array(gain, np.float32)
    l = x @ np.array([0.2126, 0.7152, 0.0722], np.float32); top = x.max(-1)
    k = np.clip((top - 1.5) / 14, 0, 0.55)[..., None]; x = x * (1 - k) + top[..., None] * k * 0.8
    if sat != 1: x = np.maximum(l[..., None] + (x - l[..., None]) * sat, 0)
    a, b, c, d, e = 2.2, 0.03, 2.1, 0.60, 0.13; y = (x * (a * x + b)) / (x * (c * x + d) + e); y = np.clip(y, 0, 1)
    y = y ** (1 / 2.2)
    if contrast != 1: y = np.clip(0.42 + (y - 0.42) * contrast, 0, 1)
    return np.clip(y + np.array(lift, np.float32) * (1 - y) ** 3, 0, 1)


_G = {}


def finish(y, f, grain=0.018, vignette=0.22):
    """vignette and film grain: a few still noise fields, shifted for every frame, strongest in the middle tones"""
    h, w = y.shape[:2]
    if "v" not in _G or _G["v"].shape[:2] != (h, w):
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); _G["v"] = np.clip(((xx / w - .5) ** 2 * 1.1 + (yy / h - .48) ** 2 * 1.5) * 2.4 - .25, 0, 1)[..., None]
        r = np.random.default_rng(5); n = cv2.GaussianBlur(r.standard_normal((h + 256, w + 256)).astype(np.float32), (0, 0), .75); _G["n"] = n / n.std()
    y = y * (1 - vignette * _G["v"]); q = np.random.default_rng(f).integers(0, 256, 2); n = _G["n"][q[0]:q[0] + h, q[1]:q[1] + w]
    if f % 2: n = n[:, ::-1]
    l = y.mean(-1); return y + (n * grain * (0.35 + 2.6 * l * (1 - l)))[..., None]


def show(x, **k):
    return (curve(glow(x), **k)[..., ::-1] * 255 + 0.5).astype(np.uint8)


if __name__ == "__main__":
    im = [show(read(p)) for p in sys.argv[2:]]; h = 960
    im = [cv2.resize(i, (round(i.shape[1] * h / i.shape[0]), h), interpolation=cv2.INTER_AREA) for i in im]
    cv2.imwrite(sys.argv[1], np.hstack([np.pad(i, ((0, 0), (0, 6), (0, 0))) for i in im]), [cv2.IMWRITE_JPEG_QUALITY, 90])
