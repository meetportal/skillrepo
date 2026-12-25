"""Exposure of a linear picture; the curve is the one of the split-flap skill (tools/flap_film.py at the time of reel 162)."""
import cv2
import numpy as np
from numba import njit


@njit(fastmath=True, cache=True)
def expose(im, gr, vig, gain, con, sat, black, grain, out):
    h, w, _ = im.shape
    for y in range(h):
        for x in range(w):
            v = vig[y, x]
            r, g, b = max(im[y, x, 0] * gain[0] * v, 0.0), max(im[y, x, 1] * gain[1] * v, 0.0), max(im[y, x, 2] * gain[2] * v, 0.0)
            l = 0.2126 * r + 0.7152 * g + 0.0722 * b
            r, g, b = max(l + (r - l) * sat, 0.0), max(l + (g - l) * sat, 0.0), max(l + (b - l) * sat, 0.0)
            # a very bright spot loses its colour the way film does
            m = l / (l + 6.0)
            r, g, b = r + (l - r) * m, g + (l - g) * m, b + (l - b) * m
            n = gr[y, x]
            for c, p in ((0, r), (1, g), (2, b)):
                p = 0.18 * (p / 0.18) ** con + black
                q = p * (2.51 * p + 0.03) / (p * (2.43 * p + 0.59) + 0.14)
                q = min(max(q, 0.0), 1.0) ** 0.4545
                q += n * grain * (0.35 + 1.3 * q * (1.15 - q))
                out[y, x, c] = np.uint8(min(max(q, 0.0), 1.0) * 255 + 0.5)


def develop(x, theme, e=0.0, f=0, film=None):
    G = theme["grade"]
    k = 2.0 ** (G["exposure"] + e)
    h, w = x.shape[:2]
    gain = np.array([k * (1 + G["temp"]), k, k * (1 - G["temp"])], np.float32)
    if film is None:
        rng = np.random.default_rng(f)
        gr = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), 0.75)
        gr /= gr.std()
    else:
        gr = film
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot((xx - w / 2) / (w * 1.02), (yy - h / 2) / (h * 0.573))
    vig = (1 - G["vignette"] * d ** 2.2).clip(0.2, 1).astype(np.float32)
    out = np.empty((h, w, 3), np.uint8)
    expose(x.astype(np.float32), gr, vig, gain, G["contrast"], G["sat"], G["black"], G["grain"], out)
    return out
