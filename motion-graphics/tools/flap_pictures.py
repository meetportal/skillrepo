"""Pictures that can be printed across many flaps: flat poster drawings in a few inks, giant words, and PNG files of a film.
render() returns linear colour and ink coverage for the whole area; flap_film.py cuts it into flaps."""
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import flap_core as fc

S = 1200                                # the drawing board of a built-in picture, square


class Sheet:
    def __init__(self, colours, **default):
        self.c = {**default, **colours}
        self.rgb = np.zeros((S, S, 3), np.float32)
        self.a = np.zeros((S, S), np.float32)
        if self.c.get("back") and self.c["back"] != "black":
            self.ink("back", [(0, 0), (1, 0), (1, 1), (0, 1)])

    def lay(self, mask, colour):
        c = fc.paint(self.c.get(colour, colour))
        m = np.asarray(mask.resize((S, S), Image.LANCZOS) if mask.size[0] != S else mask, np.float32) / 255
        if c is None:                   # bare plastic: takes ink away
            self.a *= 1 - m
            return
        self.rgb = self.rgb * (1 - m[..., None]) + np.array(c, np.float32) * m[..., None]
        self.a = np.maximum(self.a, m)

    def draw(self):
        im = Image.new("L", (S * 2, S * 2), 0)
        return im, ImageDraw.Draw(im)

    def ink(self, colour, pts):
        im, d = self.draw()
        d.polygon([(x * 2 * S, y * 2 * S) for x, y in pts], fill=255)
        self.lay(im, colour)

    def disc(self, colour, x, y, r, ry=None):
        im, d = self.draw()
        ry = ry or r
        d.ellipse([(x - r) * 2 * S, (y - ry) * 2 * S, (x + r) * 2 * S, (y + ry) * 2 * S], fill=255)
        self.lay(im, colour)

    def line(self, colour, pts, w, closed=False, cut=False):
        """a stroke with round joins (cut: square ends)"""
        im, d = self.draw()
        q = [(x * 2 * S, y * 2 * S) for x, y in (pts + pts[:1] if closed else pts)]
        d.line(q, fill=255, width=int(w * 2 * S), joint="curve")
        for i, (x, y) in enumerate(q):
            if cut and i in (0, len(q) - 1):
                continue
            r = w * S
            d.ellipse([x - r, y - r, x + r, y + r], fill=255)
        self.lay(im, colour)

    def curve(self, f, n=90):
        return [f(i / (n - 1)) for i in range(n)]


def rounded(x0, y0, x1, y1, r, n=12):
    out = []
    for cx, cy, a0 in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
        out += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return out


def envelope(c):
    s = Sheet(c, main="cream", shade="amber", line="red", back="black")
    s.ink("main", rounded(0.04, 0.17, 0.96, 0.83, 0.035))
    s.ink("shade", [(0.055, 0.185), (0.945, 0.185), (0.53, 0.56), (0.5, 0.575), (0.47, 0.56)])
    s.line("back", [(0.055, 0.185), (0.47, 0.56), (0.5, 0.575), (0.53, 0.56), (0.945, 0.185)], 0.016)
    s.line("back", [(0.06, 0.81), (0.37, 0.50)], 0.012)
    s.line("back", [(0.94, 0.81), (0.63, 0.50)], 0.012)
    s.disc("line", 0.5, 0.545, 0.085)
    return s


def envelope_open(c):
    s = Sheet(c, main="cream", shade="amber", line="green", paper="white", back="black")
    s.ink("shade", [(0.06, 0.45), (0.5, 0.08), (0.94, 0.45), (0.94, 0.6), (0.06, 0.6)])
    s.ink("paper", rounded(0.16, 0.20, 0.84, 0.80, 0.015))
    for i, w in enumerate((0.40, 0.52, 0.46)):
        s.line("line", [(0.24, 0.30 + 0.085 * i), (0.24 + w, 0.30 + 0.085 * i)], 0.032, cut=True)
    s.ink("main", [(0.06, 0.45), (0.5, 0.74), (0.94, 0.45), (0.94, 0.93), (0.06, 0.93)])
    s.line("back", [(0.06, 0.45), (0.5, 0.74), (0.94, 0.45)], 0.014, cut=True)
    s.line("back", [(0.07, 0.92), (0.39, 0.67)], 0.011)
    s.line("back", [(0.93, 0.92), (0.61, 0.67)], 0.011)
    return s


def tick(c):
    s = Sheet(c, main="white", back="green")
    s.line("main", [(0.17, 0.53), (0.41, 0.76), (0.84, 0.25)], 0.155, cut=True)
    return s


def cross(c):
    s = Sheet(c, main="white", back="red")
    s.line("main", [(0.20, 0.20), (0.80, 0.80)], 0.165, cut=True)
    s.line("main", [(0.80, 0.20), (0.20, 0.80)], 0.165, cut=True)
    return s


def cherries(c):
    s = Sheet(c, main="red", second="green", light="white", back="cream")
    s.line("second", s.curve(lambda t: (0.31 + 0.27 * t ** 1.3, 0.62 - 0.47 * t ** 0.8)), 0.026)
    s.line("second", s.curve(lambda t: (0.69 - 0.11 * t ** 1.6, 0.68 - 0.53 * t ** 0.9)), 0.026)
    s.ink("second", s.curve(lambda t: (0.57 + 0.36 * t, 0.15 - 0.10 * math.sin(math.pi * t) + 0.06 * t)) + s.curve(lambda t: (0.93 - 0.36 * t, 0.21 + 0.16 * math.sin(math.pi * t) - 0.06 * t)))
    for x, y, r in ((0.30, 0.69, 0.205), (0.70, 0.75, 0.195)):
        s.disc("main", x, y, r)
        s.line("light", s.curve(lambda t, x=x, y=y, r=r: (x + 0.66 * r * math.cos(math.radians(195 + 60 * t)), y + 0.66 * r * math.sin(math.radians(195 + 60 * t)))), 0.030)
    return s


def arrow(c, turn=0):
    s = Sheet(c, main="amber", back="black")
    P = [(0.06, 0.39), (0.52, 0.39), (0.52, 0.16), (0.95, 0.5), (0.52, 0.84), (0.52, 0.61), (0.06, 0.61)]
    s.ink("main", [(y, 1 - x) for x, y in P] if turn else P)
    return s


def eye(c):
    s = Sheet(c, main="white", second="blue", line=[0.014, 0.014, 0.016], back="amber")
    up = s.curve(lambda t: (0.04 + 0.92 * t, 0.5 - 0.30 * math.sin(math.pi * t) ** 0.9))
    s.ink("main", up + [(x, 1 - y) for x, y in reversed(up)])
    s.disc("second", 0.5, 0.5, 0.225)
    s.disc("line", 0.5, 0.5, 0.115)
    s.disc("main", 0.565, 0.43, 0.042)
    s.line("line", up, 0.042)
    return s


def eye_shut(c):
    s = Sheet(c, main="white", line="amber", back="black")
    lid = s.curve(lambda t: (0.06 + 0.88 * t, 0.46 + 0.17 * math.sin(math.pi * t)))
    s.line("line", lid, 0.045)
    for t in (0.12, 0.31, 0.5, 0.69, 0.88):
        x, y = 0.06 + 0.88 * t, 0.46 + 0.17 * math.sin(math.pi * t)
        s.line("line", [(x, y), (x + (t - 0.5) * 0.22, y + 0.15 - 0.10 * abs(t - 0.5))], 0.040)
    return s


def sun(c):
    s = Sheet(c, main="amber", second="orange", back="blue")
    for i in range(12):
        a = math.pi * 2 * i / 12
        q = math.pi / 26
        s.ink("second", [(0.5 + r * math.cos(b), 0.5 + r * math.sin(b)) for r, b in ((0.315, a - q * 1.5), (0.475, a - q * 0.7), (0.475, a + q * 0.7), (0.315, a + q * 1.5))])
    s.disc("main", 0.5, 0.5, 0.25)
    return s


def moon(c):
    s = Sheet(c, main="cream", second="white", back="blue")
    s.disc("main", 0.47, 0.5, 0.34)
    s.disc("back", 0.62, 0.41, 0.285)
    for x, y, r in ((0.80, 0.24, 0.022), (0.66, 0.42, 0.016), (0.86, 0.60, 0.018)):
        s.disc("second", x, y, r)
    return s


def plane(c):
    s = Sheet(c, main="white", second="sky", back="blue")
    s.ink("main", [(0.05, 0.50), (0.95, 0.10), (0.62, 0.90), (0.45, 0.62)])
    s.ink("second", [(0.45, 0.62), (0.95, 0.10), (0.37, 0.57), (0.36, 0.84)])
    s.line("back", [(0.45, 0.62), (0.95, 0.10)], 0.010)
    return s


def bell(c):
    s = Sheet(c, main="amber", second="orange", back="black")
    body = s.curve(lambda t: (0.5 - 0.10 - 0.17 * min(1, (t * 1.25) ** 0.55) - 0.10 * max(0, t - 0.75) * 4, 0.17 + 0.58 * t))
    s.disc("second", 0.5, 0.80, 0.085)
    s.disc("main", 0.5, 0.19, 0.105)
    s.ink("main", body + [(1 - x, y) for x, y in reversed(body)])
    s.line("main", [(0.15, 0.765), (0.85, 0.765)], 0.06)
    s.disc("main", 0.5, 0.10, 0.045)
    return s


def heart(c):
    s = Sheet(c, main="red", back="cream")
    s.ink("main", s.curve(lambda t: (0.5 + 0.0262 * 16 * math.sin(2 * math.pi * t) ** 3, 0.47 - 0.0262 * (13 * math.cos(2 * math.pi * t) - 5 * math.cos(4 * math.pi * t) - 2 * math.cos(6 * math.pi * t) - math.cos(8 * math.pi * t))), 200))
    return s


def warning(c):
    s = Sheet(c, main="amber", line="black", back="black")
    s.line("main", [(0.5, 0.14), (0.91, 0.83), (0.09, 0.83)], 0.075, closed=True)
    s.ink("main", [(0.5, 0.14), (0.91, 0.83), (0.09, 0.83)])
    s.ink("line", [(0.445, 0.32), (0.555, 0.32), (0.53, 0.62), (0.47, 0.62)])
    s.disc("line", 0.5, 0.725, 0.048)
    return s


BUILT = {"envelope": envelope, "envelope-open": envelope_open, "tick": tick, "cross": cross, "cherries": cherries, "arrow": arrow, "arrow-up": lambda c: arrow(c, 1), "eye": eye,
         "eye-shut": eye_shut, "sun": sun, "moon": moon, "plane": plane, "bell": bell, "heart": heart, "warning": warning}


def lin(x):
    x = np.asarray(x, np.float32) / 255
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4).astype(np.float32)


def resize(a, w, h):
    import cv2
    return cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA if w < a.shape[1] else cv2.INTER_LINEAR)


def render(p, spec, w, h):
    """colour and coverage of picture p, w x h pixels for its whole area; anything outside the drawing gets the back colour"""
    if p["kind"] == "big":
        return big(p, spec, w, h)
    if p["name"] in BUILT:
        s = BUILT[p["name"]](p["colours"])
        rgb, a, back = s.rgb, s.a, fc.paint(p["paper"] or s.c.get("back"))
    else:
        f = fc.ROOT / "reels" / spec["id"] / "pictures" / f"{p['name']}.png"
        if not f.exists():
            raise SystemExit(f"no picture {p['name']}: not built in ({', '.join(BUILT)}) and no {f}")
        im = np.asarray(Image.open(f).convert("RGBA"))
        rgb, a, back = np.minimum(lin(im[..., :3]), 0.80), im[..., 3].astype(np.float32) / 255, fc.paint(p["paper"] or p["colours"].get("back"))
    ph, pw = a.shape
    k = min(w / pw, h / ph) if p["fit"] == "contain" else max(w / pw, h / ph)
    tw, th = max(1, round(pw * k)), max(1, round(ph * k))
    r2, a2 = resize(rgb * a[..., None], tw, th), resize(a, tw, th)
    C, A = np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32)
    x, y = (w - tw) // 2, (h - th) // 2
    sx, sy = max(0, -x), max(0, -y)
    x, y = max(0, x), max(0, y)
    ww, hh = min(w - x, tw - sx), min(h - y, th - sy)
    C[y:y + hh, x:x + ww], A[y:y + hh, x:x + ww] = r2[sy:sy + hh, sx:sx + ww], a2[sy:sy + hh, sx:sx + ww]
    if back:                            # the back colour fills the whole area
        C, A = C + np.array(back, np.float32) * (1 - A[..., None]), np.ones_like(A)
    return C / np.maximum(A, 1e-6)[..., None], A


def big(p, spec, w, h):
    """a word over many modules: every letter gets the same share of the width"""
    T = spec["theme"]["flap"]
    font = str(fc.CACHE / "fonts" / f"{p['font'] or T.get('big_font', T['font'])}.ttf")
    m = Image.new("L", (w * 2, h * 2), 0)
    word = p["name"]
    n = len(word)
    f0 = ImageFont.truetype(font, 1000)
    H = f0.getbbox("H", anchor="ls")
    cap = p["size"] * h * 2
    f = ImageFont.truetype(font, max(8, int(1000 * cap / (H[3] - H[1]))))
    box = [f.getbbox(ch, anchor="ls") if ch != " " else (0, 0, 0, 0) for ch in word]
    wide = [b[2] - b[0] for b in box]
    cell = w * 2 / n
    if p["area"][2] % n == 0:                    # a letter has its own modules: the same share for each
        q = [min(1.0, cell * 0.90 / x) if x else 1.0 for x in wide]
        tight = min(q)
        for k, x in enumerate(wide):
            if x and x * q[k] < cell * 0.62:     # narrow letters: as slim as the rest of the word, wide words a little wider
                q[k] = tight if tight < 1 or word[k] in "I.'!-" else min(cell * 0.62 / x, 1.35)
        mid = [cell * (k + 0.5) for k in range(n)]
    else:                                        # set like a line of type: one squeeze and even gaps for all
        gap = 0.085 * cap
        air = [0.45 * cap if ch == " " else x for ch, x in zip(word, wide)]
        k1 = min(1.15, w * 2 * 0.965 / (sum(air) + gap * (n - 1)))
        gap = min(gap * k1 * 2.2, (w * 2 * 0.965 - sum(air) * k1) / max(1, n - 1))
        q, mid, x0 = [k1] * n, [], w - (sum(air) * k1 + gap * (n - 1)) / 2
        for x in air:
            mid.append(x0 + x * k1 / 2)
            x0 += x * k1 + gap
    for ch, bb, gw, sq, cx in zip(word, box, wide, q, mid):
        if ch == " ":
            continue
        g = Image.new("L", (gw + 8, h * 2), 0)
        ImageDraw.Draw(g).text((4 - bb[0], h + cap / 2), ch, font=f, fill=255, anchor="ls")
        g = g.resize((max(1, int(g.size[0] * sq)), h * 2), Image.LANCZOS)
        m.paste(g, (int(cx - g.size[0] / 2), 0), g)
    a = resize(np.asarray(m, np.float32) / 255, w, h)
    ink = np.array(p["ink"] or T["ink"], np.float32)
    if p["paper"] is None:
        return np.broadcast_to(ink, (h, w, 3)).copy(), a
    pa = np.array(p["paper"], np.float32)
    return pa * (1 - a[..., None]) + ink * a[..., None], np.ones((h, w), np.float32)


if __name__ == "__main__":             # a sheet with all built-in pictures
    from PIL import Image as I
    n = 5
    W = np.zeros((((len(BUILT) + n - 1) // n) * 320, n * 320, 3), np.float32) + 0.015
    for i, k in enumerate(BUILT):
        c, a = render({"kind": "picture", "name": k, "colours": {}, "paper": None, "fit": "contain"}, {"id": ""}, 300, 300)
        y, x = i // n * 320 + 10, i % n * 320 + 10
        W[y:y + 300, x:x + 300] = c * a[..., None] + 0.015 * (1 - a[..., None])
    I.fromarray((W.clip(0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).save(sys.argv[1])
