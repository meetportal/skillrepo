"""A sticky note written by hand with a felt pen: every letter is bent, sized and placed a little differently, so no two e's match.

.venv/bin/python tools/hand_note.py out.png "line one|size|x|y" "line two|size|x|y" ...   x and y in thousandths of the note, y is the baseline
A line that starts with _ is underlined."""
import pathlib
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT = str(ROOT / "studio/public/fonts/r6-Kalam-Regular.ttf")
N, K = 1600, 1.6
rng = np.random.default_rng(12)


def field(shape, size, amount):
    small = rng.standard_normal((max(2, shape[0] // size + 2), max(2, shape[1] // size + 2))).astype(np.float32)
    return cv2.resize(small, shape[::-1], interpolation=cv2.INTER_CUBIC) * amount


def glyph(ch, size):
    size *= rng.uniform(0.95, 1.06)
    font = ImageFont.truetype(FONT, round(size))
    pad = round(size * 0.5)
    im = Image.new("L", (round(font.getlength(ch)) + 2 * pad, round(size * 1.7) + 2 * pad))
    ImageDraw.Draw(im).text((pad, pad), ch, fill=255, font=font, stroke_width=round(size * 0.016))
    a = np.asarray(im, np.float32)
    h, w = a.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    turn, lean = np.radians(rng.normal(0, 1.9)), rng.normal(0, 0.035)
    cx, cy = w / 2, pad + size
    dx, dy = x - cx, y - cy
    sx = cx + dx * np.cos(turn) - dy * np.sin(turn) + lean * dy + field((h, w), round(size * 0.30), size * 0.013)
    sy = cy + dx * np.sin(turn) + dy * np.cos(turn) + field((h, w), round(size * 0.30), size * 0.013)
    return cv2.remap(a, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC) / 255, pad, font.getlength(ch), pad + font.getmetrics()[0]


def main():
    ink = np.zeros((N, N), np.float32)

    def stamp(a, x, y):
        x, y = round(x), round(y)
        x0, y0, x1, y1 = max(0, x), max(0, y), min(N, x + a.shape[1]), min(N, y + a.shape[0])
        if x1 > x0 and y1 > y0:
            ink[y0:y1, x0:x1] = np.maximum(ink[y0:y1, x0:x1], a[y0 - y:y1 - y, x0 - x:x1 - x])

    for line in sys.argv[2:]:
        text, size, x, y = line.split("|")
        size, x, y = float(size) * K, float(x) * K, float(y) * K
        under, text = text.startswith("_"), text.lstrip("_")
        start, drift = x, rng.normal(0, 0.006)
        for ch in text:
            if ch == " ":
                x += size * rng.uniform(0.24, 0.31)
                continue
            a, pad, wide, base = glyph(ch, size)
            stamp(a, x - pad, y - base + drift * (x - start) + rng.normal(0, size * 0.012))
            x += wide * rng.uniform(0.965, 1.03)
        if under:
            t = np.linspace(0, 1, 90)
            px = start - 12 * K + (x - start + 26 * K) * t
            py = y + size * 0.20 + size * 0.035 * np.sin(t * 3.4 + 0.5) - size * 0.05 * t + np.cumsum(rng.normal(0, 0.18, 90))
            bar = np.zeros((N, N), np.uint8)
            for i in range(89):
                cv2.line(bar, (round(px[i] * 8), round(py[i] * 8)), (round(px[i + 1] * 8), round(py[i + 1] * 8)), 255, round(size * (0.062 - 0.02 * t[i])), cv2.LINE_AA, 3)
            np.maximum(ink, bar.astype(np.float32) / 255, out=ink)
    ink = np.clip((cv2.GaussianBlur(ink, (0, 0), 1.7) - 0.36) * 3.6 + field((N, N), 5, 0.05), 0, 1)  # the felt tip bleeds a little into the paper
    load = np.clip(0.90 + field((N, N), 130, 0.05) + field((N, N), 9, 0.025), 0.6, 1)
    paper = np.array([112, 204, 232], np.float32) * (1 + field((N, N), 500, 0.012) + field((N, N), 3, 0.008))[..., None]
    paper *= np.linspace(0.975, 1.0, N)[:, None, None]
    pen = np.array([52, 26, 22], np.float32)
    out = paper * (1 - (ink * load)[..., None]) + pen * (ink * load)[..., None]
    pathlib.Path(sys.argv[1]).parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(sys.argv[1], np.clip(out, 0, 255).astype(np.uint8))


main()
