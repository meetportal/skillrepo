"""Drawn pictures of the drive films (all original): emblem, letters, needles, leaves, grass, smoke, road arrow."""
import functools
import math
import pathlib

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "out/drive/cache/fonts"


@functools.lru_cache(None)
def font(name, size):
    return ImageFont.truetype(str(FONTS / f"{name}.ttf"), size)


def _env(d, x0, y0, x1, y1, line, w, fill=None):
    d.rounded_rectangle([x0, y0, x1, y1], int((y1 - y0) * 0.09), fill=fill, outline=line, width=w)
    cx, cy = (x0 + x1) / 2, y0 + (y1 - y0) * 0.60
    d.line([(x0 + w, y0 + w), (cx, cy), (x1 - w, y0 + w)], fill=line, width=w, joint="curve")


def emblem(n, ink=(24, 48, 150)):
    im = Image.new("RGBA", (n, n), (*ink, 0))
    d = ImageDraw.Draw(im)
    _env(d, n * 0.10, n * 0.22, n * 0.90, n * 0.78, (*ink, 255), int(n * 0.055))
    return im


def paper(n, seed=1, base=(236, 230, 218)):
    rng = np.random.default_rng(seed)
    a = np.ones((n, n, 3), "f4") * np.array(base, "f4")
    a += cv2.GaussianBlur(rng.normal(size=(n, n)).astype("f4"), (0, 0), 1.2)[..., None] * 9
    a += cv2.resize(rng.normal(size=(12, 12)).astype("f4"), (n, n), interpolation=cv2.INTER_CUBIC)[..., None] * 4
    return Image.fromarray(np.dstack([np.clip(a, 0, 255), np.full((n, n), 255)]).astype("u1"), "RGBA")


def envelope(n, word=None):
    im = paper(n, 4)
    d = ImageDraw.Draw(im)
    if word == "ADDRESS":
        for k in range(3):
            d.line([(n * .36, n * (.52 + k * .11)), (n * (.80 - .09 * k), n * (.52 + k * .11))], fill=(70, 74, 92, 255), width=int(n * .022))
        d.rectangle([n * 0.80, n * 0.08, n * 0.93, n * 0.29], outline=(70, 80, 120, 255), width=int(n * 0.012), fill=(196, 120, 90, 255))
        for k in range(2):
            d.line([(n * 0.07, n * (0.12 + k * 0.065)), (n * (0.30 - 0.05 * k), n * (0.12 + k * 0.065))], fill=(150, 146, 140, 255), width=int(n * 0.014))
    elif word is None:
        d.line([(0, 0), (n / 2, n * 0.58), (n, 0)], fill=(168, 158, 142, 255), width=int(n * 0.012), joint="curve")
        d.line([(0, n), (n * 0.40, n * 0.47)], fill=(205, 196, 180, 255), width=int(n * 0.006))
        d.line([(n, n), (n * 0.60, n * 0.47)], fill=(205, 196, 180, 255), width=int(n * 0.006))
        d.ellipse([n * 0.455, n * 0.50, n * 0.545, n * 0.64], fill=(38, 72, 190, 255))
    else:
        f = font("overpass-800", 10)
        s = int(10 * n * 0.86 / max(f.getlength(word), 1))
        f = font("overpass-800", s)
        # the picture is stretched to the letter's shape: draw the word tall
        t = Image.new("RGBA", (n, int(s * 1.3)), (0, 0, 0, 0))
        ImageDraw.Draw(t).text((n / 2, s * 0.65), word, font=f, fill=(188, 28, 30, 255), anchor="mm")
        t = t.resize((n, int(s * 1.3 * 1.55)))
        im.alpha_composite(t, (0, int(n * 0.56 - t.height / 2)))
        d.rectangle([n * 0.80, n * 0.08, n * 0.93, n * 0.29], outline=(70, 80, 120, 255), width=int(n * 0.012), fill=(150, 170, 210, 255))
        for k in range(3):
            d.line([(n * 0.07, n * (0.12 + k * 0.065)), (n * (0.36 - 0.05 * k), n * (0.12 + k * 0.065))], fill=(120, 116, 110, 255), width=int(n * 0.014))
    return im


def needles(n):
    im = Image.new("RGBA", (n, n), (52, 74, 48, 0))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(2)

    def twig(x, y, a, L, w):
        x2, y2 = x + math.cos(a) * L, y + math.sin(a) * L
        d.line([x, y, x2, y2], fill=(74, 58, 40, 255), width=max(2, int(w)))
        for t in np.linspace(0.05, 1, int(L / n * 90)):
            px, py = x + (x2 - x) * t, y + (y2 - y) * t
            for s in (-1, 1):
                b = a + s * (0.75 + rng.uniform(-0.2, 0.2))
                q = n * 0.055 * (1.15 - 0.6 * t) * rng.uniform(0.8, 1.2)
                g = rng.uniform(0.75, 1.25)
                d.line([px, py, px + math.cos(b) * q, py + math.sin(b) * q], fill=(int(72 * g), int(100 * g), int(62 * g), 255), width=max(2, int(n * 0.006)))
    twig(n / 2, n * 0.98, -math.pi / 2, n * 0.9, n * 0.012)
    for k in range(9):
        t = 0.12 + k * 0.085
        for s in (-1, 1):
            twig(n / 2, n * (0.98 - 0.9 * t), -math.pi / 2 + s * 0.85, n * 0.44 * (1.05 - t), n * 0.007)
    return im


def leaves(n):
    im = Image.new("RGBA", (n, n), (70, 92, 45, 0))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(5)
    for k in range(230):
        r, a = n * 0.44 * math.sqrt(rng.uniform()), rng.uniform(0, 6.28)
        x, y = n / 2 + math.cos(a) * r, n / 2 + math.sin(a) * r
        b, L, g = rng.uniform(0, 6.28), n * rng.uniform(0.045, 0.075), rng.uniform(0.7, 1.35)
        p = [(x + math.cos(b) * L, y + math.sin(b) * L), (x + math.cos(b + 1.57) * L * 0.45, y + math.sin(b + 1.57) * L * 0.45), (x - math.cos(b) * L, y - math.sin(b) * L), (x - math.cos(b + 1.57) * L * 0.45, y - math.sin(b + 1.57) * L * 0.45)]
        d.polygon(p, fill=(int(88 * g), int(110 * g), int(52 * g), 255))
    return im


def grass(n):
    im = Image.new("RGBA", (n, n), (130, 124, 70, 0))
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(6)
    for k in range(90):
        x, h, lean, g = rng.uniform(0.06, 0.94) * n, n * rng.uniform(0.35, 0.97), rng.uniform(-0.22, 0.22) * n, rng.uniform(0.7, 1.3)
        w = n * 0.008
        pts = [(x + lean * t * t, n - h * t) for t in np.linspace(0, 1, 8)]
        col = (int(136 * g), int(132 * g), int(74 * g), 255) if rng.uniform() < 0.6 else (int(96 * g), int(120 * g), int(58 * g), 255)
        for a, b, t in zip(pts[:-1], pts[1:], np.linspace(1, 0.25, 7)):
            d.line([a, b], fill=col, width=max(2, int(w * t * 2)))
        if rng.uniform() < 0.3:
            d.ellipse([pts[-1][0] - w * 1.6, pts[-1][1] - w * 1, pts[-1][0] + w * 1.6, pts[-1][1] + w * 7], fill=(int(168 * g), int(150 * g), int(96 * g), 255))
    return im


def puff(n):
    rng = np.random.default_rng(8)
    y, x = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]
    a = np.zeros((n, n), "f4")
    for k in range(5):
        a += cv2.resize(rng.normal(size=(2 ** k * 4,) * 2).astype("f4"), (n, n), interpolation=cv2.INTER_CUBIC) / 1.7 ** k
    r = np.hypot(x, y)
    a = np.clip(1 - r * 1.05, 0, 1) ** 0.9 * np.clip(0.75 + 0.42 * a, 0, 1.4)
    return Image.fromarray(np.dstack([np.full((n, n, 3), 255), np.clip(a, 0, 1) * 255]).astype("u1"), "RGBA")


def arrow(n):
    im = Image.new("RGBA", (n, n), (255, 255, 255, 0))
    ImageDraw.Draw(im).polygon([(n * 0.5, n * 0.04), (n * 0.86, n * 0.44), (n * 0.62, n * 0.44), (n * 0.62, n * 0.97), (n * 0.38, n * 0.97), (n * 0.38, n * 0.44), (n * 0.14, n * 0.44)], fill=(255, 255, 255, 255))
    return im


def make(k, n=1024):
    f = {"emblem": emblem, "emblemw": lambda m: emblem(m, (238, 236, 228)), "envelope": envelope, "invoice": lambda m: envelope(m, "INVOICE"), "needles": needles, "leaves": leaves, "grass": grass, "puff": puff, "arrow": arrow, "paper": paper,
         "stamp": lambda m: envelope(m, "ADDRESS")}[k]
    im = f(n)
    a = np.array(im)
    if k in ("needles", "leaves", "grass"):      # keep the colour under the edges, so no dark or light fringe
        m = a[..., 3] > 0
        col = np.array([a[..., c][m].mean() for c in range(3)])
        a[..., :3][~m] = col
    if k == "emblem":
        a[..., :3] = a[..., :3]
    return a


if __name__ == "__main__":
    import drive_gl
    s = [make(k, 512) for k in drive_gl.DECALS]
    bg = np.full((512, 512, 3), 90, "f4")
    s = [(x[..., :3] * (x[..., 3:] / 255) + bg * (1 - x[..., 3:] / 255)) for x in s]
    cv2.imwrite(str(ROOT / "out/drive/decals.png"), np.vstack([np.hstack(s[:5]), np.hstack(s[5:10])])[..., ::-1])
