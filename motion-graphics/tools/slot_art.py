"""Printed art of the path-traced slot machine: drum tiles, strips, backlit signs, plates, dial, door art, token.

    python tools/slot_art.py sheet out/slot/art.png      everything on one contact sheet
    python tools/slot_art.py tile S:bad out/slot/s.png   one tile

Colours in a style dict are sRGB, `[r,g,b]` 0..1 or "#rrggbb". Results are LINEAR float32 unless a docstring
says otherwise. Pixels are cached per process; you always get your own copy.

Style keys (all optional): ivory, bad_ivory, navy, red, amber, green, dark, paper (tile inks); neutral / bad / good /
gold = {"fill","deep","light","edge","block"} (letters); glass, ink, line (signs); ground (belly), enamel (plate).
"""
import functools
import io
import json
import os
import sys
import tarfile
import urllib.request
import zlib
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "out/slot/cache/fonts"
TILE_H, TILE_W = 768, 560
SYMBOLS = ("envelope open skull burnt fire cherry bell star clover diamond crown coin tick cross arrow "
           "invoice question blank").split()
MOODS = ("neutral", "bad", "good", "gold")

# ------------------------------------------------------------------ fonts (npm @fontsource, all SIL OFL 1.1)
FONT_SRC = {  # key: (package, version, weight)
    "slab": ("alfa-slab-one", "5.3.1", 400),
    "wide": ("bowlby-one", "5.3.1", 400),
    "mid": ("passion-one", "5.3.1", 900),
    "text": ("oswald", "5.3.1", 700),
    "cond": ("anton", "5.3.1", 400),
    "thin": ("league-gothic", "5.3.1", 400),
    "neon": ("tilt-neon", "5.3.1", 400),
}


@functools.lru_cache(None)
def font_path(key):
    pkg, ver, wt = FONT_SRC[key]
    out = FONTS / f"{pkg}-{wt}.ttf"
    if not out.exists():
        from fontTools.ttLib import TTFont
        FONTS.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(f"https://registry.npmjs.org/@fontsource/{pkg}/-/{pkg}-{ver}.tgz",
                                     headers={"User-Agent": "slot-tool/1.0"})
        with urllib.request.urlopen(req, timeout=90) as r:
            tar = tarfile.open(fileobj=io.BytesIO(r.read()))
        f = TTFont(io.BytesIO(tar.extractfile(f"package/files/{pkg}-latin-{wt}-normal.woff").read()))
        f.flavor = None
        tmp = out.with_suffix(f".{os.getpid()}.tmp")
        f.save(tmp)
        os.replace(tmp, out)
        (FONTS / f"{pkg}-LICENSE.txt").write_bytes(tar.extractfile("package/LICENSE").read())
    return str(out)


@functools.lru_cache(256)
def font(key, px):
    return ImageFont.truetype(font_path(key), int(px))


@functools.lru_cache(None)
def font_chars(key):
    from fontTools.ttLib import TTFont
    return frozenset(TTFont(font_path(key)).getBestCmap())


# ------------------------------------------------------------------ colour and noise
def srgb(c):
    """A style colour (sRGB list or hex) as an sRGB array."""
    if isinstance(c, str):
        c = c.lstrip("#")
        c = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return np.asarray(c, np.float32)


def to_lin(x):
    x = np.asarray(x, np.float32)
    return np.where(x <= .04045, x / 12.92, ((np.maximum(x, .04045) + .055) / 1.055) ** 2.4).astype(np.float32)


def to_srgb(x):
    x = np.clip(np.asarray(x, np.float32), 0, 1)
    return np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-6) ** (1 / 2.4) - .055).astype(np.float32)


def col(c):
    return to_lin(srgb(c))


def mix(a, b, t):
    return srgb(a) * (1 - t) + srgb(b) * t


def to_u8(lin):
    return (to_srgb(lin) * 255 + .5).astype(np.uint8)


def save_png(arr, path):
    """Linear float RGB, or uint8 as is, or a float 2D map (0..1, written 16 bit, not colour managed)."""
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    if arr.ndim == 2:
        cv2.imwrite(str(path), (np.clip(arr, 0, 1) * 65535 + .5).astype(np.uint16))
    else:
        cv2.imwrite(str(path), (arr if arr.dtype == np.uint8 else to_u8(arr))[..., ::-1])
    return str(path)


def noise(h, w, cell, seed, octaves=3, aniso=1.):
    """Smooth fractal noise, about -1..1. cell = largest blob in pixels, aniso > 1 stretches it vertically."""
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp = 1.
    for _ in range(octaves):
        g = r.normal(size=(max(2, int(h / cell / aniso) + 3), max(2, int(w / cell) + 3))).astype(np.float32)
        out += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        cell = max(1.5, cell / 2.3)
        amp *= .55
    return out / 1.5


def blur(a, s):
    """Gaussian blur; wide ones are done on a smaller picture."""
    k = int(max(1, s / 5))
    if k == 1:
        return cv2.GaussianBlur(a, (0, 0), s)
    h, w = a.shape[:2]
    b = cv2.resize(a, (max(2, w // k), max(2, h // k)), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(b, (0, 0), s / k), (w, h), interpolation=cv2.INTER_CUBIC)


INKS = dict(ivory="#efe2c3", bad_ivory="#c6bda4", navy="#14243f", red="#c3241b", amber="#eda41f", green="#0b6b45",
            dark="#1b0f12", paper="#fff7e2", ox="#7a1420", sky="#4f8fa3", orange="#ea6a1c", yellow="#fbd04a",
            glass="#7a0d18", ink="#fff0cc", line="#e9b44c")
LETTERS = dict(
    neutral=dict(fill="#1d3a6b", deep="#122446", light="#a9c6dc", edge="#0c1526", block="#a3202a"),
    bad=dict(fill="#cc1417", deep="#7c0a10", light="#ff9c84", edge="#0b0808", block="#2a2320"),
    good=dict(fill="#0a7549", deep="#04482e", light="#f4c44f", edge="#062a1d", block="#c08a22"),
    gold=dict(fill="#f3a712", deep="#c96a0c", light="#fff0b0", edge="#4d0a10", block="#8a1a1e"))


def styled(style):
    s = dict(INKS)
    s.update(LETTERS)
    for k, v in (style or {}).items():
        s[k] = {**LETTERS[k], **v} if k in LETTERS and isinstance(v, dict) else v
    return s


def _key(style):
    return json.dumps(style or {}, sort_keys=True, default=lambda o: np.asarray(o).tolist())


# ------------------------------------------------------------------ shapes
def spline(pts, closed=True, n=14):
    """Smooth curve through points; a point (x, y, 1) is a sharp corner."""
    P = np.array([p[:2] for p in pts], float)
    C = [len(p) > 2 and p[2] for p in pts]
    N = len(P)
    out = []
    for i in range(N if closed else N - 1):
        a, b = P[i], P[(i + 1) % N]
        p0 = P[(i - 1) % N] if closed or i else a
        p3 = P[(i + 2) % N] if closed or i + 2 < N else b
        L = np.linalg.norm(b - a)

        def tang(prev, cur, nxt):
            u, v = cur - prev, nxt - cur
            lu, lv = np.linalg.norm(u) + 1e-6, np.linalg.norm(v) + 1e-6
            t = u / lu * lv + v / lv * lu
            return t / (np.linalg.norm(t) + 1e-6) * L
        m0 = (b - a) if C[i] else tang(p0, a, b)
        m1 = (b - a) if C[(i + 1) % N] else tang(a, b, p3)
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append((2 * t**3 - 3 * t**2 + 1) * a + (t**3 - 2 * t**2 + t) * m0
                   + (-2 * t**3 + 3 * t**2) * b + (t**3 - t**2) * m1)
    if not closed:
        out.append(P[-1:])
    return np.concatenate(out)


def ellipse(cx, cy, rx, ry=None, a0=0, a1=360, n=120):
    t = np.radians(np.linspace(a0, a1, n))
    return np.stack([cx + rx * np.cos(t), cy + (ry or rx) * np.sin(t)], 1)


def rrect(x0, y0, x1, y1, r):
    return np.concatenate([ellipse(x1 - r, y0 + r, r, r, -90, 0, 12), ellipse(x1 - r, y1 - r, r, r, 0, 90, 12),
                           ellipse(x0 + r, y1 - r, r, r, 90, 180, 12), ellipse(x0 + r, y0 + r, r, r, 180, 270, 12)])


def brush(pts, widths, smooth=True):
    """A stroke with changing width: thick-thin like a sign painter's brush."""
    c = spline(pts, False) if smooth else np.array(pts, float)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    w = np.interp(s / s[-1], np.linspace(0, 1, len(widths)), widths)[:, None] / 2
    d = np.gradient(c, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-6
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    return np.concatenate([c + n * w, (c - n * w)[::-1]])


def star(cx, cy, R, r, n=5, rot=-90):
    a = np.radians(rot + np.arange(2 * n) * 180 / n)
    q = np.where(np.arange(2 * n) % 2 == 0, R, r)
    return np.stack([cx + q * np.cos(a), cy + q * np.sin(a)], 1)


def mirror(pts, cx=0.):
    q = np.array(pts, float).copy()
    q[:, 0] = 2 * cx - q[:, 0]
    return q


class Print:
    """A sheet being screen printed: flat inks one after another, each slightly out of register."""

    def __init__(self, w, h, ground, seed=1, ss=2, wobble=.5):
        self.w, self.h, self.ss = w, h, ss
        self.W, self.H = w * ss, h * ss
        self.px = np.empty((self.H, self.W, 3), np.float32)
        self.px[:] = col(ground)
        self.seed = seed
        self.M = np.eye(3)
        self.rough = noise(self.H, self.W, 14 * ss, seed + 5, 3) * wobble
        self.mott = 1 + .035 * noise(self.H, self.W, 60 * ss, seed + 6, 4)
        self.fine = blur(np.random.default_rng(seed + 7).normal(size=(self.H, self.W)).astype(np.float32),
                                     1.1)

    def at(self, x=0, y=0, s=1., rot=0.):
        a = np.radians(rot)
        self.M = np.array([[s * np.cos(a), -s * np.sin(a), x], [s * np.sin(a), s * np.cos(a), y], [0, 0, 1.]])
        self.k = s
        return self

    k = 1.

    def mask(self, *polys):
        """Union of closed outlines as a uint8 mask."""
        m = np.zeros((self.H, self.W), np.uint8)
        for p in polys:
            q = np.asarray(p, float)[:, :2] @ self.M[:2, :2].T + self.M[:2, 2]
            cv2.fillPoly(m, [np.round(q * self.ss * 16).astype(np.int32)], 255, cv2.LINE_8, 4)
        return m

    def sd(self, m):
        """Signed distance in drawing units, positive inside."""
        if isinstance(m, (list, tuple)):
            m = self.mask(*m)
        elif m.ndim == 2 and m.shape[1] in (2, 3):
            m = self.mask(m)
        m = (m > 127).astype(np.uint8)
        d = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)
        return blur(d, .9) / (self.ss * self.k)

    def cover(self, d, rough=1.):
        return np.clip((d * self.k + self.rough * rough) * self.ss + .5, 0, 1)

    def lay(self, cover, c, op=1.):
        """One ink through one screen. cover 0..1 per pixel."""
        c = c if isinstance(c, np.ndarray) and c.ndim == 3 else col(c)
        h = zlib.crc32(np.round(c[:1, :3], 3).tobytes() if c.ndim == 3 else np.round(c, 3).tobytes()) + self.seed
        dx, dy = (np.random.default_rng(h).random(2) - .5) * 1.7 * self.ss
        a = cv2.warpAffine(cover, np.float32([[1, 0, dx], [0, 1, dy]]), (self.W, self.H))
        a = (a * op * np.clip(1.0 - .05 * np.maximum(self.fine * 3.3 - 1.4, 0) * 4, .5, 1))[..., None]
        self.px += a * (c * self.mott[..., None] - self.px)

    def _part(self, shape, pad):
        """The same sheet cut down to the neighbourhood of a shape: small shapes stay cheap."""
        polys = shape if isinstance(shape, (list, tuple)) else [shape]
        q = np.concatenate([np.asarray(p, float)[:, :2] for p in polys]) @ self.M[:2, :2].T + self.M[:2, 2]
        pad = pad * self.k + 12
        x0, y0 = np.maximum(np.floor(q.min(0) - pad), 0).astype(int)
        x1, y1 = np.maximum(np.minimum(np.ceil(q.max(0) + pad), (self.w, self.h)).astype(int), (x0 + 2, y0 + 2))
        s = self.ss
        box = np.s_[y0 * s:y1 * s, x0 * s:x1 * s]
        sub = object.__new__(Print)
        sub.__dict__.update(self.__dict__, W=(x1 - x0) * s, H=(y1 - y0) * s, px=self.px[box], rough=self.rough[box],
                            mott=self.mott[box], fine=self.fine[box])
        sub.M = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1.]]) @ self.M
        return sub, box

    def fill(self, shape, c, grow=0., op=1.):
        sub, box = self._part(shape, abs(grow))
        if sub.px.shape[:2] != (sub.H, sub.W):
            return None
        d = sub.sd(shape)
        sub.lay(sub.cover(d + grow), c, op)

    def enamel(self, shape, *a, **k):
        """See _enamel. Returns the signed distance (far outside the shape: -999)."""
        sub, box = self._part(shape, 20)
        d = np.full((self.H, self.W), -999., np.float32)
        if sub.px.shape[:2] == (sub.H, sub.W):
            d[box] = sub._enamel(shape, *a, **k)
        return d

    def _enamel(self, shape, fill, shade=None, light=None, edge=None, lw=8., sw=16., inset=11., hw=4.5):
        """Outline heavier low right, flat fill, shade crescent low right, tapering highlight high left."""
        d = self.sd(shape)
        if edge is not None and lw:
            o = self.cover(d + lw)
            s = lw * .55 * self.k * self.ss
            o2 = cv2.warpAffine(o, np.float32([[1, 0, s * .75], [0, 1, s]]), (self.W, self.H))
            self.lay(np.maximum(o, o2), edge)
        self.lay(self.cover(d), fill)
        g = blur(d, 3 * self.ss * self.k)
        gy, gx = np.gradient(g)
        n = np.sqrt(gx * gx + gy * gy) + 1e-5
        dot = blur((gx * .55 + gy * .83) / n, 3 * self.ss * self.k)  # >0: edge faces the light
        if shade is not None:
            self.lay(self.cover(np.minimum(d, sw * np.clip(-dot * 1.25 - .1, 0, 1) - d)) * (dot < 0), shade)
        if light is not None:
            self.lay(self.cover(hw * np.clip(dot * 1.5 - .45, 0, 1) - np.abs(d - inset) - .35, .6)
                     * (dot > .2), light)
        return d

    def finish(self, wear=1., ground=None):
        """Scratches, pinholes, rubbed spots, then down to size. Linear float32."""
        r = np.random.default_rng(self.seed + 11)
        g = col(ground) if ground is not None else None
        W, H, ss = self.W, self.H, self.ss
        if g is not None and wear:
            m = np.zeros((H, W), np.float32)
            for _ in range(int(22 * wear)):  # hairlines, mostly along the travel of the drum
                x, y = r.random(2) * (W, H)
                a, L = r.normal(np.pi / 2, .35), r.uniform(20, 150) * ss
                q = np.array([[x, y], [x + np.cos(a) * L / 2 + r.normal() * 5, y + np.sin(a) * L / 2],
                              [x + np.cos(a) * L, y + np.sin(a) * L]])
                one = np.zeros((H, W), np.uint8)
                cv2.polylines(one, [np.round(q * 16).astype(np.int32)], False, 255, 1, cv2.LINE_AA, 4)
                m = np.maximum(m, one.astype(np.float32) / 255 * r.uniform(.15, .5))
            rub = noise(H, W, 5 * ss, self.seed + 12, 2) + .8 * noise(H, W, 170 * ss, self.seed + 13, 2)
            m = np.maximum(m, np.clip((rub - 2.75 + .3 * wear) * 2.5, 0, .8))
            self.px += m[..., None] * (g - self.px)
        return np.clip(cv2.resize(self.px, (self.w, self.h), interpolation=cv2.INTER_AREA), 0, 1).astype(np.float32)


# ------------------------------------------------------------------ tiles
def _ground(name, mood, S):
    seed = zlib.crc32(f"{name}:{mood}".encode()) % 100000
    bad = mood == "bad"
    base = S["bad_ivory"] if bad else S["ivory"]
    p = Print(TILE_W, TILE_H, base, seed)
    H, W, ss = p.H, p.W, p.ss
    tone = 1 + .018 * noise(H, W, 190 * ss, seed + 1, 3)
    x = np.abs(np.linspace(-1, 1, W, dtype=np.float32))[None]
    tone = tone * (1 - .10 * x**6)
    p.px *= tone[..., None]
    if bad:  # soot, damp streaks, greasy smears: fixed look, never under half of the ivory
        g = np.clip(noise(H, W, 210 * ss, seed + 2, 5) * .55 + .35, 0, 1)
        st = np.clip(noise(H, W, 16 * ss, seed + 3, 3, 14.) - .25, 0, 1) * np.clip(noise(H, W, 160 * ss, seed + 4, 2) + .4, 0, 1)
        sp = np.clip((noise(H, W, 9 * ss, seed + 8, 2) - 1.75) * 3, 0, 1)
        a = np.clip(.42 * g + .34 * st + .6 * sp + .2 * x**4, 0, .72)[..., None]
        p.px += a * (p.px * np.array([.40, .37, .33], np.float32) - p.px)
    p.lay(p.cover(np.minimum(*[f(p) for f in (lambda q: 1.6 - np.abs(np.abs(
        (np.arange(W, dtype=np.float32) + .5) / ss - W / ss / 2) - (TILE_W / 2 - 9))[None].repeat(H, 0),) * 2])),
        S["bad" if bad else mood]["block"], .75)
    return p


def _glyph(ch, key, w_max, h, thick=.3):
    """Mask of one glyph, h pixels tall, at most w_max wide; squeezed letters get their stem weight back."""
    f = font(key, 1000)
    x0, y0, x1, y1 = f.getbbox(ch)
    im = Image.new("L", (x1 - x0 + 4, y1 - y0 + 4))
    ImageDraw.Draw(im).text((2 - x0, 2 - y0), ch, font=f, fill=255)
    im = np.asarray(im)[2:-2, 2:-2]
    nat = im.shape[1] * h / im.shape[0]
    sx = min(1.12, w_max / nat)
    w = int(nat * sx)
    e = 0 if ch in "MWmw" else int(max(0, 1 - sx) * h * .30 * thick)
    im = cv2.resize(im, (w - 2 * e, h), interpolation=cv2.INTER_AREA)
    if e:
        im = cv2.dilate(np.pad(im, ((0, 0), (e, e))), np.ones((1, 2 * e + 1), np.uint8))
    return im


def _letter(p, ch, k, cx=280, cy=380, w=462, h=618, key="slab", hatch=True):
    ss = p.ss
    g = _glyph(ch, key, w * ss, h * ss)
    m = np.zeros((p.H, p.W), np.uint8)
    y, x = int(cy * ss - g.shape[0] / 2), int((cx - 4) * ss - g.shape[1] / 2)
    m[y:y + g.shape[0], x:x + g.shape[1]] = g
    d = p.sd(m)
    # block shade: the outline swept to the low right, one flat ink with an edge
    o = p.cover(d + 9)
    sweep = o.copy()
    for i in range(1, 15 * ss):
        sweep = np.maximum(sweep, cv2.warpAffine(o, np.float32([[1, 0, i * .72], [0, 1, i]]), (p.W, p.H)))
    p.lay(sweep, k["block"])
    p.lay(o, k["edge"])
    p.lay(p.cover(d), k["fill"])
    if hatch:  # engraver's lines growing towards the foot
        yy = (np.arange(p.H, dtype=np.float32) + .5)[:, None] / ss
        t = np.clip((yy - (cy - h * .08)) / (h * .58), 0, 1)
        per = 13.
        line = per * .56 * t - np.abs((yy % per) - per / 2)
        p.lay(p.cover(np.minimum(np.repeat(line, p.W, 1), d - 17), .5), k["deep"])
    gy, gx = np.gradient(blur(d, 3 * ss))
    dot = (gx * .55 + gy * .83) / (np.sqrt(gx * gx + gy * gy) + 1e-5)
    dot = blur(dot, 2 * ss)
    p.lay(p.cover(1.1 + 1.9 * np.clip(dot, 0, 1) - np.abs(d - 13), .5), k["light"])
    return d


def _burst(p, cx, cy, rx, ry, a, b, edge, n=18):
    """Oval medallion with rays, the backing of the hero symbols."""
    d = p.enamel(ellipse(cx, cy, rx, ry), a, None, None, edge, 7)
    rays = []
    for i in range(n):
        t0, t1 = np.radians([(i + .02) * 360 / n - 90, (i + .5) * 360 / n - 90])
        rays.append(np.array([[cx, cy], [cx + 900 * np.cos(t0), cy + 900 * np.sin(t0)],
                              [cx + 900 * np.cos(t1), cy + 900 * np.sin(t1)]]))
    p.lay(np.minimum(p.cover(p.sd(rays)), p.cover(d - 9)), b)
    p.lay(p.cover(1.5 - np.abs(d - 15)), edge)


def _seal(p, x, y, r, S, mark=True):
    t = np.radians(np.arange(0, 360, 20))
    wob = 1 + .075 * np.sin(t * 5 + 1) + .035 * np.cos(t * 3)
    p.enamel(spline(np.stack([x + r * wob * np.cos(t), y + r * wob * np.sin(t)], 1)), S["red"],
             mix(S["red"], "#200008", .45), "#ff9a80", mix(S["red"], "#200008", .75), 5, 13, 8, 4)
    if mark:
        d = p.sd(ellipse(x, y, r * .64))
        p.lay(p.cover(1.7 - np.abs(d)), mix(S["red"], "#200008", .5))
        p.fill(star(x + 1.5, y + 3, r * .43, r * .18), mix(S["red"], "#200008", .55))
        p.fill(star(x, y, r * .43, r * .18), "#ffb199")


def _envelope(p, S, a=232, b=168, seal=True, paper=None, shade=None):
    """The hero, centred at 0,0, 2a wide and 2b high."""
    paper, edge = srgb(S["paper"] if paper is None else paper), S["navy"]
    shade = mix(paper, "#b98a4c", .42) if shade is None else shade
    lite = mix(paper, "#ffffff", .5)
    body = rrect(-a, -b, a, b, 16)
    d = p.enamel(body, paper, None, None, edge, 9)
    inn = p.cover(d - .5)
    # side folds in shade, bottom fold light, each with a tapered pen line
    p.lay(np.minimum(inn, p.cover(p.sd([[(-a - 12, -b), (-6, 14), (-a - 12, b + 8)], [(a + 12, -b), (6, 14), (a + 12, b + 8)]]))), shade)
    foot = [(-a - 9, b + 6, 1), (-60, 30), (0, -2), (60, 30), (a + 9, b + 6, 1)]
    fd = p.sd(spline(foot))
    p.lay(np.minimum(inn, p.cover(fd + 6)), edge)
    p.lay(np.minimum(inn, p.cover(fd)), paper)
    p.lay(np.minimum(inn, p.cover(np.minimum(p.sd(rrect(-a, b - 24, a, b + 30, 1)), fd - 5))), shade)
    # top flap with its cast shadow
    tip = b * .33
    flap = spline([(-a - 2, -b - 1, 1), (a + 2, -b - 1, 1), (a - 6, -b + 24), (46, tip - 24), (0, tip), (-46, tip - 24),
                   (-a + 6, -b + 24)])
    p.lay(np.minimum(inn, p.cover(p.sd(flap + [5, 17]))), mix(shade, "#5a3a22", .38))
    q = p.sd(flap)
    p.lay(np.minimum(inn, p.cover(q + 7)), edge)
    p.lay(np.minimum(inn, p.cover(q)), lite)
    p.lay(np.minimum(inn, p.cover(np.minimum(q, 16 * np.clip((_yy(p) + b - 8) / 110, 0, 1) - q))), mix(paper, shade, .55))
    p.fill(brush([(-a + 34, -b + 16), (0, -b + 13), (a - 60, -b + 15)], [1, 6, 1]), "#ffffff")
    if seal:
        _seal(p, 0, tip - 6, b * .31, S)
    return d


def sym_envelope(p, S, k):
    _burst(p, 280, 384, 238, 306, S["amber"], mix(S["amber"], "#fff0b8", .62), S["navy"])
    p.at(279, 384, .99, -7)
    p.fill(rrect(-226, -150, 250, 196, 20), S["ox"], 0, .9)
    _envelope(p, S)


def sym_open(p, S, k):
    p.at(280, 420, 1.0, -4)
    a, b, edge = 236, 170, S["navy"]
    paper = S["paper"]
    shade = mix(paper, "#b98a4c", .42)
    p.fill(rrect(-226, -140, 254, 196, 20), S["amber"], 0, 1)
    p.enamel(spline([(-a, -88, 1), (-46, -300), (0, -322), (46, -300), (a, -88, 1), (a, 20, 1), (-a, 20, 1)]),
             S["red"], mix(S["red"], "#200008", .45), None, edge, 9, 22)
    p.fill(brush([(-a + 40, -112), (-54, -272)], [1, 7], False), "#ff9a80")
    # the letter coming out
    p.enamel(rrect(-186, -262, 186, 120, 8), "#fffdf4", mix(paper, "#b98a4c", .25), None, edge, 8, 14)
    p.enamel(spline([(0, -128, 1), (-52, -182), (-34, -224), (0, -203, 1), (34, -224), (52, -182)]), S["red"],
             mix(S["red"], "#200008", .4), "#ff9a80", mix(S["red"], "#200008", .75), 4, 11, 8, 4)
    for y, l, r in ((-216, -160, -76), (-184, -160, -84), (-152, -160, -70), (-216, 76, 160), (-184, 84, 160), (-152, 70, 160),
                    (-112, -160, 160), (-80, -160, 160), (-48, -160, 160)):
        p.fill(brush([(l, y), (r, y)], [7, 6, 4], False), S["sky"])
    d = p.sd(spline([(-a, -96, 1), (-60, 8), (0, 42), (60, 8), (a, -96, 1), (a, b - 12, 1), (a - 12, b, 1), (-a + 12, b, 1), (-a, b - 12, 1)]))
    p.lay(p.cover(np.minimum(d + 22, p.sd(rrect(-186, -262, 186, 120, 8)))), mix(paper, "#6c5a48", .55))
    o = p.cover(d + 9)
    p.lay(np.maximum(o, cv2.warpAffine(o, np.float32([[1, 0, 8], [0, 1, 10]]), (p.W, p.H))), edge)
    p.lay(p.cover(d), paper)
    inn = p.cover(d - .5)
    p.lay(np.minimum(inn, p.cover(p.sd([[(-a - 12, -108), (-6, 60), (-a - 12, b + 8)], [(a + 12, -108), (6, 60), (a + 12, b + 8)]]))), shade)
    fd = p.sd(spline([(-a - 9, b + 6, 1), (-60, 62), (0, 30), (60, 62), (a + 9, b + 6, 1)]))
    p.lay(np.minimum(inn, p.cover(fd + 6)), edge)
    p.lay(np.minimum(inn, p.cover(fd)), paper)
    p.lay(np.minimum(inn, p.cover(np.minimum(p.sd(rrect(-a, b - 22, a, b + 30, 1)), fd - 5))), shade)


def _flame(p, S, x, y, s, rot=0, edge=None, layers=3):
    M = p.M.copy(), p.k
    p.at(x, y, s, rot)
    outer = [(0, 0), (-92, -22), (-140, -96), (-128, -176), (-104, -226, 1), (-78, -176), (-62, -166), (-58, -250), (-20, -330),
             (26, -400, 1), (28, -322), (72, -262), (92, -214), (104, -246), (112, -290, 1), (142, -214), (150, -120), (104, -26)]
    mid = [(4, -6), (-66, -28), (-96, -90), (-84, -150, 1), (-52, -116), (-36, -150), (-22, -218), (12, -276, 1), (20, -210),
           (56, -160), (74, -124), (90, -160, 1), (106, -92), (74, -26)]
    core = [(6, -10), (-34, -28), (-46, -70), (-26, -106), (-10, -112), (8, -172, 1), (22, -118), (46, -84), (42, -32)]
    p.enamel(spline(outer), S["red"], mix(S["red"], "#200008", .45), None, edge or S["dark"], 9, 18)
    if layers > 1:
        p.fill(spline(mid), S["orange"])
        p.fill(spline(core), S["yellow"])
        p.fill(spline([(8, -18), (-14, -34), (-16, -60), (2, -98, 1), (18, -62), (22, -32)]), "#fff6cf")
        p.fill(brush([(-116, -96), (-112, -150), (-104, -190)], [1, 8, 1]), "#ff9a80")
        p.fill(brush([(-40, -232), (-20, -292), (10, -342)], [1, 8, 1]), "#ff9a80")
    p.M, p.k = M


def sym_fire(p, S, k):
    _flame(p, S, 274, 690, 1.52)
    p.at()


def sym_burnt(p, S, k):
    # soot halo, then flames licking up behind the scorched hero
    soot = np.clip(1.15 - np.hypot(*np.meshgrid((np.arange(p.W) / p.ss - 280) / 300, (np.arange(p.H) / p.ss - 400) / 370)), 0, 1)
    p.lay((np.clip(soot + noise(p.H, p.W, 120 * p.ss, p.seed + 40, 4) * .16 - .1, 0, 1) * .62).astype(np.float32), "#3a2c26")
    _flame(p, S, 392, 420, .86, 8)
    _flame(p, S, 150, 372, .56, -10)
    p.at(280, 452, 1.03, 6)
    back = p.px.copy()
    p.fill(rrect(-226, -146, 246, 192, 20), "#2a1c18", 0, .85)
    _envelope(p, S, paper=mix(S["paper"], "#b88746", .34))
    holes = [[(80, -200, 1), (96, -128), (150, -120), (170, -58), (214, -40), (270, -60, 1), (270, -210, 1)],
             [(-142, 10), (-104, -10), (-62, 22), (-52, 66), (-92, 96), (-122, 82), (-166, 60)],
             [(-260, 200, 1), (-250, 104, 1), (-206, 118), (-190, 150), (-146, 152), (-130, 200, 1)],
             [(92, 96), (124, 82), (146, 104), (130, 134), (100, 128)]]
    d = p.sd([spline(h) for h in holes]) + noise(p.H, p.W, 24 * p.ss, p.seed + 41, 4) * 6.5
    env = p.cover(p.sd(rrect(-232, -168, 232, 168, 16)) + 12)
    p.lay(np.minimum(env, np.clip((d + 58) / 46, 0, 1) ** 1.5) * .7, "#6b3a1c")
    p.lay(np.minimum(env, p.cover(d + 21 + noise(p.H, p.W, 9 * p.ss, p.seed + 42, 2) * 4)), "#24130f")
    p.lay(np.minimum(env, p.cover(d + 8)), S["red"])
    p.lay(np.minimum(env, p.cover(d + 5.5)), S["orange"])
    p.lay(np.minimum(env, p.cover(d + 2)), S["yellow"])
    a = p.cover(d)[..., None] * np.maximum(env, p.cover(p.sd(rrect(-226, -146, 246, 192, 20)) + 12))[..., None]
    dim = 1 - .42 * p.cover(p.sd([spline(holes[1]), spline(holes[3])]) + 16)[..., None]   # only the inner holes are dark
    p.px += a * (back * dim - p.px)
    r = np.random.default_rng(p.seed + 43)
    p.at()
    for _ in range(26):
        x, y, q = r.uniform(50, 510), r.uniform(60, 330), r.uniform(1.6, 4.6)
        p.fill(ellipse(x, y, q + 1.6), S["red"])
        p.fill(ellipse(x, y, q), S["yellow"])


def sym_skull(p, S, k):
    edge, bone = S["dark"], "#fff6df"
    shade = mix(bone, "#a37f58", .55)
    for rot in (32, -32):  # crossed bones
        p.at(280, 548, 1, rot)
        b = [rrect(-216, -21, 216, 21, 16)] + [ellipse(sx * 214, sy * 25, 34) for sx in (-1, 1) for sy in (-1, 1)]
        p.enamel(b, bone, shade, None, edge, 9, 18)
    p.at(280, 330)
    head = [(0, -268), (-126, -240), (-206, -146), (-216, -22), (-188, 54), (-186, 92), (-148, 132), (-104, 142), (-98, 190), (-84, 246),
            (0, 262), (84, 246), (98, 190), (104, 142), (148, 132), (186, 92), (188, 54), (216, -22), (206, -146), (126, -240)]
    p.enamel(spline(head), bone, shade, "#ffffff", edge, 10, 30, 20, 9)
    for m in (1, -1):
        e = spline([(-34, 14), (-60, -30), (-112, -40), (-152, -4), (-146, 52), (-102, 78), (-54, 62)])
        e = e if m == 1 else mirror(e)
        p.fill(e, edge)
        p.fill(ellipse(-96 * m, 26, 23), S["red"])
        p.fill(ellipse(-96 * m, 26, 23) + [0, 0], S["red"])
        p.fill(ellipse(-96 * m - 6, 19, 8), "#ffb199")
        ch = brush([(-168, 92), (-128, 112), (-100, 112)], [2, 8, 2])
        p.fill(ch if m == 1 else mirror(ch), edge)
        br = brush([(-176, -62), (-112, -74), (-34, -14)], [3, 20, 8])
        p.fill(br if m == 1 else mirror(br), edge)
    p.fill(spline([(0, 54, 1), (-32, 112), (-14, 124), (0, 108, 1), (14, 124), (32, 112)]), edge)
    p.fill(brush([(-104, 160), (-50, 176), (0, 180), (50, 176), (104, 160)], [2, 8, 9, 8, 2]), edge)
    for i, x in enumerate((-70, -36, 0, 36, 70)):
        p.fill(brush([(x * .98, 150 - abs(x) * .1), (x, 184), (x * .95, 230 - abs(x) * .12)], [2, 9, 2]), edge)
    p.fill(brush([(66, -262), (44, -214), (74, -184), (52, -138)], [9, 6, 5, 1], False), edge)


def sym_cherry(p, S, k):
    edge = S["dark"]
    deep = mix(S["red"], "#200008", .5)
    g, gd = S["green"], mix(S["green"], "#001a10", .5)
    for q in (brush([(340, 116), (238, 236), (168, 428)], [26, 13, 19]), brush([(342, 116), (392, 260), (386, 470)], [26, 13, 19])):
        p.enamel(q, "#7d8f2a", "#46561a", None, edge, 7, 6)
    p.enamel(spline([(342, 122, 1), (262, 62), (158, 66), (62, 146, 1), (150, 196), (266, 188)]), g, gd, "#7fc07a", edge, 8, 24, 14, 6)
    p.fill(brush([(334, 124), (230, 122), (96, 144)], [9, 6, 1]), gd)
    for t in (.25, .45, .65):
        x, y = 334 - 238 * t, 123 + 6 * t
        p.fill(brush([(x, y), (x - 34, y - 28)], [5, 1], False), gd)
        p.fill(brush([(x, y), (x - 30, y + 28)], [5, 1], False), gd)
    for cx, cy, r in ((388, 560, 124), (164, 520, 132)):
        c = spline([(cx, cy - r * .80), (cx - r * .42, cy - r * .98), (cx - r * .95, cy - r * .45), (cx - r * .92, cy + r * .40),
                    (cx - r * .36, cy + r * .96), (cx + r * .36, cy + r * .96), (cx + r * .92, cy + r * .40), (cx + r * .95, cy - r * .45),
                    (cx + r * .42, cy - r * .98)])
        p.enamel(c, S["red"], deep, None, edge, 9, 40)
        p.fill(brush([(cx - r * .62, cy + r * .12), (cx - r * .66, cy - r * .30), (cx - r * .34, cy - r * .66)], [3, 24, 6]), "#ffc9b4")
        p.fill(ellipse(cx - r * .50, cy + r * .36, 8), "#ffc9b4")
        p.fill(brush([(cx - 26, cy - r * .74), (cx, cy - r * .66), (cx + 30, cy - r * .74)], [2, 9, 2]), deep)


def sym_bell(p, S, k):
    edge, a = S["navy"], S["amber"]
    d = mix(a, "#7a2a05", .6)
    p.enamel(ellipse(280, 610, 56), S["red"], mix(S["red"], "#200008", .5), "#ff9a80", edge, 9, 20, 13, 7)
    p.enamel(ellipse(280, 126, 40), a, d, None, edge, 9, 12)
    p.fill(ellipse(280, 122, 17), edge)
    b = [(280, 150), (196, 172), (148, 252), (132, 384), (104, 470), (52, 536), (56, 574), (120, 590), (280, 598), (440, 590), (504, 574), (508, 536),
         (456, 470), (428, 384), (412, 252), (364, 172)]
    bd = p.enamel(spline(b), a, d, None, edge, 10, 50)
    inn = p.cover(bd - 1)
    for y, w0, c in ((520, 15, edge), (474, 6, d), (268, 5, d)):
        q = brush([(40, y - 14), (280, y + 10), (520, y - 14)], [w0, w0, w0])
        p.lay(np.minimum(inn, p.cover(p.sd(q))), c)
    p.lay(np.minimum(inn, p.cover(p.sd(star(280, 380, 74, 30)) + 8)), edge)
    p.lay(np.minimum(inn, p.cover(p.sd(star(280, 380, 74, 30)))), S["red"])
    p.lay(np.minimum(inn, p.cover(p.sd(brush([(200, 226), (178, 330), (156, 456)], [4, 27, 5])))), "#fff3c0")
    p.fill(brush([(100, 554), (180, 566), (270, 568)], [2, 9, 2]), "#fff3c0")


def _facet_star(p, S, cx, cy, R, r, c, d, l, edge, lw=11):
    q = star(cx, cy, R, r)
    p.enamel(q, c, None, None, edge, lw)
    dk, lt = [], []
    for i in range(5):
        dk.append([(cx, cy), q[2 * i], q[(2 * i + 1) % 10]])
    dd = p.sd(q)
    p.lay(np.minimum(p.cover(p.sd(dk)), p.cover(dd - .5)), d)
    p.lay(p.cover(2.1 - np.abs(dd - 15), .5), l)


def sym_star(p, S, k):
    p.at(280, 384, 1)
    _burst(p, 0, 0, 236, 300, S["red"], mix(S["red"], "#200008", .35), S["navy"], 20)
    p.at(280, 394, 1, 0)
    _facet_star(p, S, 0, 0, 262, 116, mix(S["amber"], "#ffe58a", .55), mix(S["amber"], "#a84a08", .45), "#fffbe0", S["navy"])


def sym_clover(p, S, k):
    edge, g = S["navy"], S["green"]
    gd, gl = mix(g, "#001a10", .5), mix(g, "#d8f08a", .55)
    p.at(280, 330)
    p.enamel(brush([(4, 20), (30, 180), (-20, 366)], [18, 24, 40]), g, gd, None, edge, 9, 10)
    leaf = [(0, 0, 1), (-52, -72), (-112, -140), (-104, -214), (-48, -236), (0, -200, 1), (48, -236), (104, -214), (112, -140), (52, -72)]
    for rot in (135, 45, -135, -45):
        p.at(280, 326, 1.13, rot)
        ds = p.enamel(spline(leaf), g, None, None, edge, 9)
        # each lobe pair: shade on the low right in sheet space
        gy, gx = np.gradient(blur(ds, 8))
        dot = blur((gx * .55 + gy * .83) / (np.hypot(gx, gy) + 1e-5), 8)
        p.lay(p.cover(np.minimum(ds, 34 * np.clip(-dot, 0, 1) - ds)) * (dot < 0), gd)
        p.lay(p.cover(6 * np.clip(dot * 1.4 - .4, 0, 1) - np.abs(ds - 18) - .4, .5) * (dot > .2), gl)
        p.fill(brush([(0, -24), (0, -100), (0, -176)], [9, 6, 1]), gd)
        for s in (-1, 1):
            p.fill(brush([(0, -84), (s * 30, -122), (s * 58, -150)], [5, 4, 1]), gd)
    p.at(280, 326)
    p.enamel(ellipse(0, 0, 17), S["amber"], None, None, edge, 5)


def sym_diamond(p, S, k):
    edge = S["navy"]
    c, d, l, m = S["sky"], mix(S["sky"], S["navy"], .62), "#e9fbfb", mix(S["sky"], "#ffffff", .48)
    p.at(280, 372)
    T, M_, B = -230, -78, 296
    tx, mx = [-138, -46, 46, 138], [-240, -92, 0, 92, 240]
    p.enamel(np.array([(tx[0], T), (tx[3], T), (mx[4], M_), (0, B), (mx[0], M_)]), c, None, None, edge, 12)
    tri = lambda *q: np.array(q, float)
    F = [(tri((tx[0], T), (mx[0], M_), (mx[1], M_)), m), (tri((tx[0], T), (0, T), (mx[1], M_)), l), (tri((0, T), (mx[1], M_), (mx[3], M_)), m),
         (tri((0, T), (tx[3], T), (mx[3], M_)), c), (tri((tx[3], T), (mx[3], M_), (mx[4], M_)), d),
         (tri((mx[0], M_), (mx[1], M_), (0, B)), m), (tri((mx[1], M_), (0, M_), (0, B)), l), (tri((0, M_), (mx[3], M_), (0, B)), c),
         (tri((mx[3], M_), (mx[4], M_), (0, B)), d)]
    for q, cc in F:
        p.lay(p.cover(p.sd(q) - 2.6), cc)
    ds = p.sd(np.array([(tx[0], T), (tx[3], T), (mx[4], M_), (0, B), (mx[0], M_)]))
    p.lay(p.cover(np.minimum(3 - np.abs(_yy(p) - M_), ds)), edge)
    p.fill(star(-84, -158, 46, 8, 4), "#ffffff", 4)
    for x, y, R in ((-196, -262, 44), (188, 124, 56), (190, -290, 28)):
        p.enamel(star(x, y, R, R * .2, 4), S["amber"], None, None, edge, 5)


def _yy(p):
    inv = np.linalg.inv(p.M)
    yy, xx = np.mgrid[0:p.H, 0:p.W].astype(np.float32) / p.ss
    return inv[1, 0] * xx + inv[1, 1] * yy + inv[1, 2]


def sym_crown(p, S, k):
    edge, a = S["navy"], S["amber"]
    d, l = mix(a, "#7a2a05", .58), "#fff3c0"
    red, rd = S["red"], mix(S["red"], "#200008", .5)
    p.at(280, 392, .94)
    p.enamel(spline([(-168, 120, 1), (-150, -90), (0, -190), (150, -90), (168, 120, 1)]), red, rd, None, edge, 8, 30)
    pts = [(-196, 150, 1), (-236, -140, 1), (-132, -14), (-104, -20), (-118, -214, 1), (-26, -52), (0, -290, 1)]
    pts = pts[:-1] + [(0, -262, 1)] + [(-x, y, *c) for x, y, *c in pts[:-1][::-1]]
    cd = p.enamel(np.array([q[:2] for q in pts]), a, None, None, edge, 10)
    inn = p.cover(cd - .5)
    p.lay(np.minimum(inn, p.cover(p.sd([[(0, -262), (26, -52), (24, 150), (0, 150)], [(118, -214), (104, -20), (100, 150), (150, 150), (132, -14)],
                                        [(236, -140), (196, 150), (160, 150)], [(-118, -214), (-26, -52), (-60, 30), (-100, -10)],
                                        [(-236, -140), (-132, -14), (-146, 40), (-180, 0)]]))), d)
    for x, y, r in ((-236, -160, 29), (-118, -232, 32), (0, -284, 40), (118, -232, 32), (236, -160, 29)):
        p.enamel(ellipse(x, y, r), red if x in (-118, 118) else l, rd if x in (-118, 118) else a, None, edge, 8, 14)
        p.fill(ellipse(x - r * .3, y - r * .35, r * .22), "#fffdf0")
    band = spline([(-206, 130, 1), (0, 172), (206, 130, 1), (194, 232, 1), (0, 278), (-194, 232, 1)])
    p.enamel(band, mix(a, "#fff0b0", .3), d, None, edge, 10, 18)
    for x, y, w in ((-136, 200, 30), (0, 222, 44), (136, 200, 30)):
        c = (S["green"], mix(S["green"], "#001a10", .5), "#a8dc9a") if x else (red, rd, "#ffb199")
        p.enamel(np.array([(x, y - w * .85), (x + w, y), (x, y + w * .85), (x - w, y)]), c[0], c[1], c[2], edge, 7, 10, 8, 4)
    for x, y in ((-76, 216), (76, 216), (-182, 184), (182, 184)):
        p.enamel(ellipse(x, y, 9), l, None, None, edge, 5)


def sym_coin(p, S, k):
    edge, a = S["dark"], S["amber"]
    d, l = mix(a, "#7a2a05", .58), "#fff3c0"
    p.at(280, 384)
    p.enamel(ellipse(26, 34, 226, 262), d, mix(d, "#200008", .4), None, edge, 10, 30)
    for i in range(46):  # milled side
        t = np.radians(-40 + i * 4.2)
        x, y = 226 * np.cos(t), 262 * np.sin(t)
        p.fill(brush([(x, y), (x + 26, y + 34)], [3.4, 3.4], False), edge)
    p.enamel(ellipse(-6, -8, 228, 264), a, d, l, edge, 9, 16, 12, 6)
    p.fill(ellipse(-6, -8, 190, 222), d, 5)
    p.fill(ellipse(-2, -2, 190, 222), mix(a, "#fff0b0", .35))
    for i in range(44):
        t = 2 * np.pi * i / 44
        x, y = -5 + 172 * np.cos(t), -6 + 203 * np.sin(t)
        p.fill(ellipse(x + 2.5, y + 3, 7.6), d)
        p.fill(ellipse(x, y, 6), l)
    p.at(276, 382, .55)
    M = p.M
    a_, b_ = 226, 162
    p.fill(rrect(-a_ + 12, -b_ + 16, a_ + 14, b_ + 18, 18), d, 8)
    _envelope(p, {**S, "navy": mix(d, "#300808", .55), "red": S["red"]}, a_, b_, True, l, mix(a, l, .35))
    p.at(276, 382)
    for y in (-142, 144):
        p.enamel(star(0, y, 30, 12), S["red"], None, None, edge, 4)


def _mono(p, k, *polys, sw=30):
    """Big single shape in the mood inks, built like a letter."""
    d = p.sd(polys)
    o = p.cover(d + 10)
    sweep = o.copy()
    for i in range(1, 15 * p.ss):
        sweep = np.maximum(sweep, cv2.warpAffine(o, np.float32([[1, 0, i * .72], [0, 1, i]]), (p.W, p.H)))
    p.lay(sweep, k["block"])
    p.enamel(polys, k["fill"], k["deep"], k["light"], k["edge"], 9, sw, 16, 6)


def sym_tick(p, S, k):
    k = S["good"] if k is S["neutral"] else k
    _mono(p, k, spline([(44, 432), (96, 372), (146, 368), (206, 474), (306, 256), (430, 92, 1), (508, 140, 1), (376, 330), (262, 618), (218, 672), (164, 650),
                        (106, 520)]))


def sym_cross(p, S, k):
    k = S["bad"] if k is S["neutral"] else k
    _mono(p, k, spline([(62, 150, 1), (164, 92, 1), (276, 280), (404, 84, 1), (500, 150, 1), (366, 372), (508, 620, 1), (404, 684, 1), (272, 474),
                        (150, 690, 1), (50, 622, 1), (186, 378)]))


def sym_arrow(p, S, k):
    _mono(p, k, spline([(280, 78, 1), (520, 366, 1), (508, 400, 1), (376, 384), (368, 520), (384, 690, 1), (280, 662), (176, 690, 1), (192, 520), (184, 384),
                        (52, 400, 1), (40, 366, 1)]))


def sym_invoice(p, S, k):
    edge = S["navy"]
    paper = "#fffaf0"
    sh = mix(paper, "#b98a4c", .38)
    p.at(276, 384, 1, -3)
    x0, x1, y0, y1 = -204, 204, -306, 296
    n = 9
    zig = [(x1 - (x1 - x0) * i / (2 * n), y1 + (16 if i % 2 else -10)) for i in range(2 * n + 1)]
    sheet = np.array([(x0, y0), (x1 - 74, y0), (x1, y0 + 74)] + zig)
    p.fill(sheet + [24, 24], S["amber"], 8)
    p.enamel(sheet, paper, sh, None, edge, 9, 16)
    p.enamel(np.array([(x1 - 74, y0), (x1, y0 + 74), (x1 - 74, y0 + 74)]), sh, None, None, edge, 6)
    _word(p, "INVOICE", "cond", 0, -143, 356, 134, S["red"], edge)
    p.fill(rrect(-178, -276, -30, -259, 2), edge)
    p.fill(rrect(-178, -244, -76, -235, 2), S["sky"])
    for i, y in enumerate((-44, -2, 40, 82, 124)):
        p.fill(brush([(-178, y), (178, y)], [3, 3], False), S["sky"])
        p.fill(rrect(-172, y - 23, -172 + (190, 142, 206, 118, 164)[i], y - 10, 4), edge)
        p.fill(rrect(112 - (0, 14, 6, 20, 0)[i], y - 23, 172, y - 10, 4), edge)
    p.fill(brush([(84, -78), (84, 124)], [3, 3], False), S["sky"])
    p.fill(rrect(22, 152, 178, 206, 5), S["red"], 0)
    p.fill(rrect(40, 172, 96, 186, 3), paper)
    p.fill(rrect(112, 172, 160, 186, 3), paper)
    p.fill(brush([(-172, 226), (-140, 176), (-126, 232), (-96, 190), (-78, 224), (-20, 208)], [3, 7, 3, 7, 3, 1]), edge)
    p.fill(rrect(-176, 240, -24, 243, 1), S["sky"])


def _word(p, text, key, cx, cy, w, h, fill, edge=None, grow=0):
    """A word stretched into a box of the drawing, follows the current rotation."""
    ss = p.ss
    f = font(key, 400)
    x0, y0, x1, y1 = f.getbbox(text)
    im = Image.new("L", (x1 - x0, y1 - y0))
    ImageDraw.Draw(im).text((-x0, -y0), text, font=f, fill=255)
    src = np.asarray(im)
    A = p.M[:2] * ss @ np.array([[w / src.shape[1], 0, cx - w / 2], [0, h / src.shape[0], cy - h / 2], [0, 0, 1]])
    m = cv2.warpAffine(src, A.astype(np.float32), (p.W, p.H), flags=cv2.INTER_AREA)
    d = p.sd(m)
    if grow:
        p.lay(p.cover(d + grow), edge)
    p.lay(p.cover(d), fill)
    return d


def sym_question(p, S, k):
    _letter(p, "?", S["gold"] if k is S["neutral"] else k)


def sym_blank(p, S, k):
    pass


@functools.lru_cache(160)
def _tile(name, skey, mtime=0):
    S = styled(json.loads(skey))
    if name.lower().endswith(".png"):
        im = cv2.imread(str(name if os.path.isabs(name) else ROOT / name), cv2.IMREAD_UNCHANGED)
        if im is None:
            raise FileNotFoundError(name)
        if im.dtype == np.uint16:
            im = (im / 257).astype(np.uint8)
        if im.ndim == 2:
            im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
        s = min(TILE_W / im.shape[1], TILE_H / im.shape[0])
        w, h = round(im.shape[1] * s), round(im.shape[0] * s)
        im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
        out = _ground(name, "neutral", S).finish(0)
        y, x = (TILE_H - h) // 2, (TILE_W - w) // 2
        a = im[..., 3:4].astype(np.float32) / 255 if im.shape[2] == 4 else 1.
        out[y:y + h, x:x + w] += a * (to_lin(im[..., 2::-1].astype(np.float32) / 255) - out[y:y + h, x:x + w])
        return out
    base, _, mood = name.partition(":")
    mood = mood or "neutral"
    if mood not in MOODS:
        raise ValueError(f"{name}: mood must be one of {MOODS}")
    p = _ground(base, mood, S)
    p.at()
    if len(base) == 1 and base.upper().isalpha():
        _letter(p, base.upper(), S[mood])
    elif base in SYMBOLS:
        globals()["sym_" + base](p, S, S[mood])
    else:
        raise ValueError(f"unknown tile {name!r}")
    if mood == "bad" and len(base) > 1:  # the same dirt lies over the symbol
        g = np.clip(noise(p.H, p.W, 190 * p.ss, p.seed + 20, 5) * .5 + .3, 0, .6)[..., None]
        p.px *= 1 - g * np.array([.52, .55, .6], np.float32)
    p.at()
    return p.finish(2.2 if mood == "bad" else 1., S["bad_ivory" if mood == "bad" else "ivory"])


def tile(name, style=None):
    """One drum tile, linear reflectance (768, 560, 3). `S`, `S:bad`, `envelope`, `reels/x/tiles/own.png`."""
    f = Path(name if os.path.isabs(name) else ROOT / name)
    return _tile(str(name), _key(style), f.stat().st_mtime if name.lower().endswith(".png") and f.exists() else 0).copy()


@functools.lru_cache(16)
def _strip(names, skey):
    S = styled(json.loads(skey))
    out = np.concatenate([tile(n, json.loads(skey)) for n in names])
    c = col(S["neutral"]["block"])
    L = len(out)
    for i in range(len(names)):
        for dy in range(-3, 3):
            a = (.35, .9, 1, 1, .9, .35)[dy + 3] * .85
            out[(i * TILE_H + dy) % L] += a * (c - out[(i * TILE_H + dy) % L])
    return out


def strip(names, style=None):
    """Tiles stacked top to bottom, divider lines on every joint, the wrap included. Linear."""
    return _strip(tuple(names), _key(style)).copy()


# ------------------------------------------------------------------ signs
CUTS = {  # key: (weight in the choice, narrowest, widest horizontal scale)
    "marquee": {"slab": (1.0, .86, 1.10), "wide": (.99, .88, 1.10), "mid": (.98, .86, 1.10), "cond": (.95, .9, 1.12), "thin": (.88, .86, 1.12)},
    "pay": {"wide": (.97, .9, 1.06), "text": (1.0, .88, 1.12), "mid": (.98, .88, 1.1), "cond": (.97, .9, 1.1), "thin": (.86, .88, 1.1)},
    "neon": {"neon": (1., .62, 1.18)}}


def _set_lines(text, W, H, cuts, track=0.):
    """Pick the cut with the tallest letters. Returns key, size, sx, and glyphs [(char, x, baseline)], line widths."""
    lines = text.split("\n")
    if not text.strip():
        return next(iter(cuts)), H * .8, 1., [], W, H * .8      # an empty glass
    need = {ord(c) for c in text if not c.isspace()}
    best = None
    for key, (pref, lo, hi) in cuts.items():
        if not need <= font_chars(key):
            continue
        f = font(key, 1000)
        cap = -f.getbbox("H", anchor="ls")[1]
        tr = track * cap
        box = [f.getbbox(l or "H", anchor="ls") for l in lines]
        wid = [b[2] - b[0] + tr * (len(l) - 1) for b, l in zip(box, lines)]
        low = [b[3] for b in box]
        pitch = [max(cap * 1.17, low[i] * (1.0 if low[i] > cap * .2 else .6) - box[i + 1][1] + cap * .12) for i in range(len(lines) - 1)]
        total = -box[0][1] + sum(pitch) + low[-1]
        s = min(H / total, W / (max(wid) * lo))
        sx = float(np.clip(W / (max(wid) * s), lo, 1.0))
        if W / (max(wid) * s) > 1.0:
            sx = min(hi, W / (max(wid) * s))
        xh = 1. if any(c.isupper() for c in text) else .97
        if best is None or s * cap * pref * xh > best[0]:
            best = (s * cap * pref * xh, key, s, sx, box, wid, pitch, tr, cap, total)
    if best is None:
        raise ValueError(f"no sign font has all letters of {text!r}: {sorted(chr(c) for c in need - font_chars('text'))}")
    _, key, s, sx, box, wid, pitch, tr, cap, total = best
    f = font(key, 1000)
    glyphs, y = [], (H - total * s) / 2 - box[0][1] * s
    for i, l in enumerate(lines):
        x0 = (W - wid[i] * s * sx) / 2 - box[i][0] * s * sx
        for j, ch in enumerate(l):
            if not ch.isspace():
                adv = f.getlength(l[:j + 1]) - f.getlength(ch) + tr * j
                glyphs.append((ch, x0 + adv * s * sx, y))
        if i < len(pitch):
            y += pitch[i] * s
    return key, s * 1000, sx, glyphs, max(wid) * s * sx, cap * s


def _text_maps(text, w, h, W, H, cx, cy, cuts, alive, ss, track):
    """Coverage of all letters and the same weighted by `alive`."""
    key, size, sx, glyphs, tw, cap = _set_lines(text, W * ss, H * ss, cuts, track)
    M = np.zeros((h * ss, w * ss), np.float32)
    A = M.copy()
    f = font(key, round(size))
    ox, oy = cx * ss - W * ss / 2, cy * ss - H * ss / 2
    for i, (ch, x, y) in enumerate(glyphs):
        b = f.getbbox(ch, anchor="ls")
        im = Image.new("L", (b[2] - b[0] + 2, b[3] - b[1] + 2))
        ImageDraw.Draw(im).text((1 - b[0], 1 - b[1]), ch, font=f, fill=255, anchor="ls")
        g = np.asarray(im)
        T = np.float32([[sx, 0, ox + x + (b[0] - 1) * sx], [0, 1, oy + y + b[1] - 1]])
        g = cv2.warpAffine(g, T, (w * ss, h * ss), flags=cv2.INTER_LINEAR).astype(np.float32) / 255
        np.maximum(M, g, out=M)
        np.maximum(A, g * (alive[i] if i < len(alive) else 1.), out=A)
    return M, A, tw / ss, cap / ss, key


def _dist(M):
    m = (M > .5).astype(np.uint8)
    return blur(cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5), .8)


def _tubes(h, w, n, seed):
    """Light of horizontal tubes seen through opal glass: soft bands, weaker at the ends, one tube a little tired."""
    y = (np.arange(h, dtype=np.float32) + .5)[:, None] / h
    x = (np.arange(w, dtype=np.float32) + .5)[None] / w
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    for i in range(n):
        c = (i + .5) / n
        end = .74 + .26 * np.clip(np.minimum(x + r.uniform(0, .03), 1 - x + r.uniform(0, .03)) / .13, 0, 1) ** .7
        out += np.exp(-((y - c) * n / .62) ** 2) * end * r.uniform(.9, 1.04)
    out = .60 + .44 * (out - out.min()) / (np.ptp(out) + 1e-6)
    return out * (1 + .015 * noise(h, w, h / 2, seed + 1, 2))


@functools.lru_cache(64)
def _sign(text, size, skey, look, fit, alive):
    st = json.loads(skey)
    S = styled(st)
    w, h = size
    ss = 2 if max(size) <= 2400 else 1
    lit = look != "dead"
    form = st.get("form", "marquee") if look == "dead" else look
    glass = col(st["glass"] if "glass" in st else {"pay": "#f3dcaa", "neon": "#0b0a12"}.get(form, S["glass"]))
    ink = col(st["ink"] if "ink" in st else {"pay": "#6f0d16", "neon": "#ff4a2a"}.get(form, S["ink"]))
    line = col(st["line"] if "line" in st else {"pay": "#a3202a", "neon": "#2f7f94"}.get(form, S["line"]))
    lum = float(ink @ [.2, .7, .1])
    dark_ink = lum < float(glass @ [.2, .7, .1])  # dark letters on light glass
    n = text.count("\n") + 1
    b = max(5., h * .035)                                     # border inset
    pad = b + h * (.105 if form != "neon" else .13)
    W, H = (w - 2 * pad - h * .09) * fit, (h - 2 * pad) * fit
    M, A, tw, cap, key = _text_maps(text, w, h, W, H, w / 2, h / 2, CUTS[form if form in CUTS else "marquee"], alive, ss,
                                    {"neon": .05}.get(form, .035))
    hh, ww = h * ss, w * ss
    yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
    seed = zlib.crc32(text.encode()) % 9999
    tube = _tubes(hh, ww, max(2, round(h / 170)), seed) if form != "neon" else np.ones((hh, ww), np.float32)
    d = _dist(M) / ss if M.max() > .5 else np.full_like(M, -1e4)
    cov = lambda q: np.clip(q * ss + .5, 0, 1)
    # frame line with stepped deco corners
    ex = np.minimum(np.minimum(xx, ww - 1 - xx), 1e9) / ss
    ey = np.minimum(yy, hh - 1 - yy) / ss
    c = h * .055
    q = np.maximum(np.minimum(ex - b, ey - b - c), np.minimum(ex - b - c, ey - b))
    lw = max(1.3, h * .0065)
    frame = np.maximum(cov(lw - np.abs(q)), cov(lw * .55 - np.abs(q - lw * 4.2)))
    r = np.hypot(xx - ww / 2, (yy - hh * 1.25))
    rays = .5 + .5 * np.sign(np.sin(np.arctan2(xx - ww / 2, hh * 1.25 - yy) * 46))
    rays = blur(rays.astype(np.float32), ss) * cov(q - lw * 9)
    # ornaments when the word leaves room
    orn = np.zeros((hh, ww), np.float32)
    side = (w - tw) / 2 - pad
    R = min(side * .40, h * .27)
    if form != "neon" and R > h * .075:
        for cx in (pad + (side - h * .03) / 2, w - pad - (side - h * .03) / 2):
            o = np.zeros((hh, ww), np.uint8)
            for k_, (R1, r1, rot) in enumerate(((R, R * .16, 0), (R * .66, R * .15, 45), (R * .5, R * .15, 22.5), (R * .5, R * .15, 67.5))):
                cv2.fillPoly(o, [np.round(star(cx * ss, h / 2 * ss, R1 * ss, r1 * ss, 4, rot) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
            orn = np.maximum(orn, o.astype(np.float32) / 255)
    e = lambda a: a[..., None]
    if form == "neon":
        out = np.broadcast_to(glass * .5, (hh, ww, 3)).copy() * e(.8 + .2 * rays)
        out += e(frame) * line * .55
        rad = max(1., float(np.percentile(d[M > .5], 97))) if M.max() > .5 else 1.
        prof = np.clip(d / rad, 0, 1)
        A2 = np.where(M > .02, A / np.maximum(M, .02), 0) * cov(d)
        # printed channel behind the tube, dead glass tube, gas, white core
        out = out * (1 - e(cov(d + rad * .75)) * .75)
        out += e(cov(d) * (.10 + .35 * np.exp(-((prof - .62) / .16) ** 2))) * (.12 + .22 * ink)
        if lit:
            hot = ink / max(ink.max(), 1e-3)
            core = np.clip((prof - .25) / .55, 0, 1) ** 1.3
            out += e(A2) * (hot * 1.05 * e(.65 + .35 * prof) + (1 - hot) * e(core) * .82)
            for s_, g_ in ((.045, .55), (.13, .34), (.38, .20)):
                out += e(blur(A2, h * s_ * ss)) * hot * g_
        out = cv2.resize(out, (w, h), interpolation=cv2.INTER_AREA)
        return np.maximum(out, 0).astype(np.float32)
    k = cap / 100
    if dark_ink:
        out = np.broadcast_to(glass, (hh, ww, 3)).copy()
        out *= e(1 - .10 * rays)
        out += e(frame) * (line - out)
        out += e(orn) * (line - out)
        out += e(cov(d + 3.4 * k)) * (glass * 1.12 - out)        # clean halo in the print round the letters
        out += e(M) * (ink - out)
        dead = np.clip(M - A, 0, 1)                               # a letter without light behind: its patch goes dark
        patch = blur(cv2.dilate(dead, np.ones((3, 3), np.uint8)), cap * .16 * ss)
        light = np.clip(1 - 1.5 * patch, .12, 1)
        out *= e(tube * light)
        if lit:
            out += glass * e(blur(tube, h * .1 * ss)) * .01
        else:
            out = out * .16 + .006
    else:
        out = np.broadcast_to(glass * .80, (hh, ww, 3)).copy() * e(1 + .30 * rays)
        out += e(frame) * (line * .95 - out)
        out += e(orn) * (line - out)
        out += e(cov(d + 6.0 * k)) * (glass * .07 - out)          # opaque black line round the letters
        out += e(cov(1.15 * k + .35 - np.abs(d + 7.2 * k))) * (line * .9 - out)
        off = cv2.warpAffine(M, np.float32([[1, 0, 4 * k * ss], [0, 1, 5 * k * ss]]), (ww, hh))
        out += e(off) * (glass * .03 - out)
        ratio = np.where(M > .02, A / np.maximum(M, .02), 0)
        face = 1 + .16 * np.clip(d / (12 * k), 0, 1) - .10          # thicker opal at the letter edge
        lett = ink * e(face * (.045 + .955 * ratio))
        out += e(M) * (lett - out)
        out *= e(tube)
        if lit:
            g = ink * .25 + ink * glass / max(float(glass.max()), 1e-3) * .75   # the glow takes the colour of the glass
            for s_, g_ in ((.014, .16), (.06, .08), (.22, .10)):
                out += e(blur(A, h * s_ * ss) * (1 - .8 * M)) * g * g_
        else:
            out = out * .15 + .005
    out = cv2.resize(out, (w, h), interpolation=cv2.INTER_AREA)
    return np.maximum(out, 0).astype(np.float32)


def sign(text, size=(1680, 624), style=None, look="marquee", fit=1., alive=None):
    """Emission colour of a backlit glass sign, linear (h, w, 3), about 0..1.1.

    look: marquee | pay | neon | dead (lamps off; style["form"] = marquee or pay picks which print).
    fit scales the text box. alive: brightness 0..1 per letter, spaces and line breaks not counted.
    """
    if look not in ("marquee", "pay", "neon", "dead"):
        raise ValueError(look)
    al = tuple(round(float(a), 3) for a in alive) if alive is not None else ()
    return _sign(text, (int(size[0]), int(size[1])), _key(style), look, float(fit), al).copy()


def sign_row(tiles, size, style=None, look="pay"):
    """a lit glass with a row of symbols from the drums instead of words, a pay table without numbers"""
    out = sign("", size, style, look)
    h, w = out.shape[:2]
    n = len(tiles)
    th = int(h * .74)
    tw = int(th * TILE_W / TILE_H)
    gap = (w * .90 - n * tw) / max(n, 1)
    for i, t in enumerate(tiles):
        a = cv2.resize(tile(t), (tw, th), interpolation=cv2.INTER_AREA) / to_lin(np.array(srgb(INKS["ivory"]), np.float32))
        x, y = int(w * .05 + gap / 2 + i * (tw + gap)), (h - th) // 2
        m = np.zeros((th, tw), np.float32)
        m[6:-6, 6:-6] = 1
        m = cv2.GaussianBlur(m, (0, 0), 4)[..., None]
        r = np.s_[y:y + th, x:x + tw]
        out[r] *= 1 - m + m * np.clip(a, 0, 1.0)
    return out


# ------------------------------------------------------------------ plates
@functools.lru_cache(32)
def _plate(text, size, look, skey):
    S = styled(json.loads(skey))
    w, h = size
    ss = 2 if max(size) <= 2048 else 1
    hh, ww = h * ss, w * ss
    seed = zlib.crc32((text + look).encode()) % 9999
    u = h / 100
    cov = lambda q: np.clip(q * ss + .5, 0, 1)
    yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32)
    ex, ey = np.minimum(xx, ww - 1 - xx) / ss, np.minimum(yy, hh - 1 - yy) / ss
    screw_r = 5.4 * u
    sc = 14.2 * u                       # screw centre from the edges
    side = sc + screw_r + 11 * u
    M, _, tw, cap, _ = _text_maps(text.strip() or ".", w, h, w - 2 * side, h - 40 * u, w / 2, h / 2, CUTS["pay"], (), ss, .06)
    M = M * bool(text.strip())        # a blank plate keeps its border and screws
    d = _dist(M) / ss if M.max() > .5 else np.full_like(M, -1e4)
    r = 9 * u
    edge = np.where((ex < r) & (ey < r), r - np.hypot(r - ex, r - ey), np.minimum(ex, ey))
    q = np.maximum(np.minimum(ex - 6 * u, ey - 6 * u - 15 * u), np.minimum(ex - 6 * u - 15 * u, ey - 6 * u))
    line = cov(.9 * u - np.abs(q))
    brush_ = cv2.GaussianBlur(np.random.default_rng(seed).normal(size=(hh, ww)).astype(np.float32), (0, 0), sigmaX=38 * ss, sigmaY=.6 * ss)
    brush_ /= brush_.std()
    age = np.clip(noise(hh, ww, h * ss * .9, seed + 1, 4) * .5 + .3, 0, 1)
    brass = col("#c79a45") * (1 + .10 * brush_ + 0)[..., None]
    brass += (.45 * age + .5 * np.exp(-edge / (4 * u)))[..., None] * (col("#6e4a1c") - brass) * .8
    H = .62 + .004 * brush_ - .55 * np.clip(1 - edge / (1.6 * u), 0, 1) ** 2
    metal = np.ones((hh, ww), np.float32)
    e = lambda a: a[..., None]
    if look == "enamel":
        field = cov(edge - 4.2 * u)
        en = col(json.loads(skey).get("enamel", S["ox"])) * e(1 + .05 * noise(hh, ww, 40 * ss, seed + 2, 3))
        cream = col(S["ink"])
        out = brass + e(field) * (en - brass)
        out += e(np.maximum(line, M)) * (cream * .92 - out)
        chip = np.clip((noise(hh, ww, 8 * ss, seed + 3, 3) + 1.1 * np.exp(-edge / (7 * u)) - 2.1) * 6, 0, 1) * field
        out += e(chip) * (col("#1d1512") - out)
        H = H - field * .10 + np.clip(d / (1.5 * u) + 1, 0, 1) * .07 * field - chip * .08
        metal = 1 - field
    else:
        out = brass
        cut = np.maximum(cov(d), line)
        out = out + e(cut) * (col("#17100b") * e(1 + .4 * np.clip(brush_, -1, 1)) - out)
        out += e(cov(.55 * u - np.abs(d + .5 * u))) * (col("#f2d791") - out) * .55     # bright burr of the cutter
        H -= .34 * np.maximum(np.clip(d / (1.2 * u) + .3, 0, 1), line * .8)
        metal = 1 - cut * .9
    for i, cx in enumerate((sc, w - sc)):   # one screw at each end
        dx, dy = xx / ss - cx, yy / ss - h / 2
        rr = np.hypot(dx, dy)
        a = np.random.default_rng(seed + 9 + i).uniform(.3, 2.6)
        head = cov(screw_r - rr)
        slot = cov(1.0 * u - np.abs(dx * np.sin(a) - dy * np.cos(a))) * head
        out += e(np.clip(cov(screw_r + 1.5 * u - rr) - head, 0, 1)) * (col("#1a110b") - out) * .85
        out += e(head) * (col("#d8b266") * e(1 - .25 * np.clip(rr / screw_r, 0, 1) ** 3 + .04 * brush_) - out)
        out += e(slot) * (col("#1a110b") - out)
        dome = .68 + .24 * np.sqrt(np.clip(1 - (rr / screw_r) ** 2, 0, 1)) - .3 * slot
        H = H * (1 - head) + dome * head
        metal = np.maximum(metal, head) * (1 - .8 * slot)
    rs = lambda a: cv2.resize(a.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)
    return to_u8(rs(out)), np.clip(rs(H), 0, 1), np.clip(rs(metal), 0, 1)


def plate(text, size=(1200, 260), look="brass", style=None):
    """Engraved plate, look "brass" or "enamel": color uint8 sRGB (h,w,3), height and metal float32 0..1 (h,w)."""
    c, H, m = _plate(text, (int(size[0]), int(size[1])), look, _key(style))
    return dict(color=c.copy(), height=H.copy(), metal=m.copy())


def _slug(t):
    return "-".join("".join(c if c.isalnum() else " " for c in t.lower()).split()) or "plate"


def save_plate(text, size=(1200, 260), look="brass", dirpath="out/slot/cache/plates", style=None):
    """Writes <slug>-<look>-{color,height,metal}.png, returns their paths. height and metal: 16 bit, Non-Color."""
    p = plate(text, size, look, style)
    base = Path(dirpath) / f"{_slug(text)}-{look}"
    return {k: save_png(v, f"{base}-{k}.png") for k, v in p.items()}


# ------------------------------------------------------------------ dial
def _arc_text(p, text, key, cx, cy, R, mid, h, c, squeeze=1.):
    """Letters set on a circle, centred on the angle `mid` (degrees clockwise from the top)."""
    ss = p.ss
    f = font(key, max(8, round(h * ss * 1.38)))
    cap = -f.getbbox("H", anchor="ls")[1]
    adv = [f.getlength(ch) * squeeze + cap * .10 for ch in text]
    ang = np.degrees(sum(adv) / (R * ss))
    a = mid - ang / 2
    acc = np.zeros((p.H, p.W), np.float32)
    for ch, ad in zip(text, adv):
        t = np.radians(a + np.degrees(ad / 2 / (R * ss)))
        a += np.degrees(ad / (R * ss))
        b = f.getbbox(ch, anchor="ms")
        if b[2] <= b[0]:
            continue
        im = Image.new("L", (b[2] - b[0] + 4, b[3] - b[1] + 4))
        ImageDraw.Draw(im).text((2 - b[0], 2 - b[1]), ch, font=f, fill=255, anchor="ms")
        co, si = np.cos(t), np.sin(t)
        px, py = cx * ss + R * ss * si, cy * ss - R * ss * co
        T = np.array([[co * squeeze, -si, px], [si * squeeze, co, py]]) @ np.array([[1, 0, b[0] - 2], [0, 1, b[1] - 2], [0, 0, 1]])
        acc = np.maximum(acc, cv2.warpAffine(np.asarray(im), T.astype(np.float32), (p.W, p.H)).astype(np.float32) / 255)
    p.lay(acc, c)


DIAL_SWEEP = 125.  # the scale runs from -125 to +125 degrees, clockwise from the top


@functools.lru_cache(16)
def _dial(size, words, skey):
    S = styled(json.loads(skey))
    p = Print(1000, 1000, S["ivory"], 77, ss=2, wobble=.4)
    p.px *= (1 + .02 * noise(p.H, p.W, 600, 78, 4))[..., None]
    yy, xx = (np.mgrid[0:p.H, 0:p.W].astype(np.float32) + .5) / p.ss - 500
    r = np.hypot(xx, yy)
    ang = np.degrees(np.arctan2(xx, -yy))
    edge = S["navy"]
    p.lay(p.cover(3.5 - np.abs(r - 474)), edge)
    p.lay(p.cover(1.2 - np.abs(r - 462)), edge)
    stops = [(0, "#1f5f9e"), (.3, "#1d8f8a"), (.52, "#2f8f3f"), (.68, "#e0a81c"), (.82, "#e2641a"), (1, S["red"])]
    n = 25
    step = 2 * DIAL_SWEEP / n
    i = np.clip(np.floor((ang + DIAL_SWEEP) / step), 0, n - 1)
    c = np.stack([np.interp(i / (n - 1), [q[0] for q in stops], [to_lin(srgb(q[1]))[j] for q in stops]) for j in range(3)], 2)
    grow = 46 + 34 * i / (n - 1)                               # the band swells towards danger
    half = np.radians(step / 2 - np.abs(ang + DIAL_SWEEP - (i + .5) * step)) * r - 1.6
    p.lay(p.cover(np.minimum(half, np.minimum(436 - r, r - (436 - grow))), .5).astype(np.float32), c.astype(np.float32))
    p.lay(p.cover(np.minimum(2.4 - np.abs(r - 440), (DIAL_SWEEP + .4 - np.abs(ang)) * 5)), edge)
    for i in range(0, 51):
        a = np.radians(-DIAL_SWEEP + 2 * DIAL_SWEEP * i / 50)
        big = i % 5 == 0
        r0 = 352 - (34 if big else 14)
        q = brush([(500 + 352 * np.sin(a), 500 - 352 * np.cos(a)), (500 + r0 * np.sin(a), 500 - r0 * np.cos(a))], [9, 6] if big else [4, 3], False)
        p.fill(q, S["red"] if i > 40 else edge)
    main, rest = words[0], words[1:]
    ls = main.split("\n") if "\n" in main else (main.split(" ", 1) if len(main) > 7 and " " in main else [main])
    hs = 138 if len(ls) > 1 else 140
    for i, l in enumerate(ls):
        f = font("cond", 400)
        b = f.getbbox(l)
        w = min(470, (b[2] - b[0]) / (b[3] - b[1]) * hs * 1.15)
        _word(p, l, "cond", 500, (652 if len(ls) > 1 else 742) + i * (hs + 20), w, hs, S.get("dial_word", S["green"]) if i == len(ls) - 1 else edge)
    if rest:
        for i, l in enumerate(rest):
            t = 0 if len(rest) == 1 else -82 + 164 * i / (len(rest) - 1)
            _arc_text(p, l, "text", 500, 500, 234, t, 56, S["red"] if i == len(rest) - 1 and len(rest) > 1 else edge)
    else:  # a small envelope as the maker's mark
        p.at(500, 340, .30)
        _envelope(p, S)
        p.at()
    for rr, c in ((44, edge), (38, S["amber"]), (30, edge)):
        p.lay(p.cover(rr - r), c)
    x = np.clip((r - 380) / 110, 0, 1)[..., None] ** 2
    p.px *= 1 - x * .28 * np.array([.7, .9, 1.2], np.float32)
    out = p.finish(1.2, S["ivory"])
    return cv2.resize(out, (size, size), interpolation=cv2.INTER_AREA if size <= 1000 else cv2.INTER_CUBIC)


def dial(size=1024, words="SAFE LIMIT", style=None, path=None):
    """Round gauge face, uint8 sRGB (size, size, 3); written to `path` if given. words: one text, or a list: the first
    is large at the foot, the others stand along the scale from left to right. Needle pivot = centre, scale DIAL_SWEEP."""
    w = (words,) if isinstance(words, str) else tuple(words)
    out = to_u8(_dial(int(size), w, _key(style)))
    if path:
        save_png(out, path)
    return out


# ------------------------------------------------------------------ lower door
def _wing(p, S, side, c, d, l, edge):
    """Art deco wing of three feather rows, root at 0,0, spreading to -x (side 1) or +x."""
    f = (lambda q: q) if side == 1 else mirror
    for row, (n, L0, L1, wd, a0, a1) in enumerate(((8, 470, 250, 46, 38, -18), (7, 320, 170, 44, 32, -20), (5, 180, 100, 42, 26, -20))):
        cc = (c, l, mix(c, l, .5))[row]
        for i in range(n):
            t = i / (n - 1)
            L, a = L0 + (L1 - L0) * t, np.radians(a0 + (a1 - a0) * t)
            x0, y0 = -10, -18 + 44 * t
            ux, uy = -np.cos(a), -np.sin(a)
            nx, ny = -uy, ux
            tip = [(x0, y0 - 8, 1), (x0 + ux * L * .5 + nx * wd * .42, y0 + uy * L * .5 + ny * wd * .42),
                   (x0 + ux * (L - 20) + nx * wd * .46, y0 + uy * (L - 20) + ny * wd * .46), (x0 + ux * L, y0 + uy * L),
                   (x0 + ux * (L - 20) - nx * wd * .46, y0 + uy * (L - 20) - ny * wd * .46),
                   (x0 + ux * L * .5 - nx * wd * .42, y0 + uy * L * .5 - ny * wd * .42), (x0, y0 + 8, 1)]
            p.enamel(f(spline(tip)), cc, d, None, edge, 5, 9)
            p.fill(f(brush([(x0 + ux * L * .45, y0 + uy * L * .45), (x0 + ux * (L - 26), y0 + uy * (L - 26))], [1, 4, 1], False)), edge, 0, .75)


@functools.lru_cache(8)
def _belly(size, skey):
    st = json.loads(skey)
    S = styled(st)
    w, h = size
    p = Print(w, h, st.get("ground", S["ox"]), 501, ss=2 if max(size) <= 1600 else 1, wobble=.5)
    gr = st.get("ground", S["ox"])
    edge, a = S["navy"], S["amber"]
    u = min(w / 1100, h / 700)
    cx, cy = w / 2, h * .66
    inner = [np.array([(0, 0), (w, 0), (w, h), (0, h)], float)]
    yy, xx = (np.mgrid[0:p.H, 0:p.W].astype(np.float32) + .5) / p.ss
    r, ang = np.hypot(xx - cx, yy - cy), np.degrees(np.arctan2(xx - cx, cy - yy))
    # rays: wide gold, thin cream, stepped lengths like a cinema front
    n = 30
    per = 180 / n * 2
    ph = np.abs(((ang + per / 2) % per) - per / 2)
    wide = np.radians(per * .25 - ph) * r
    idx = np.round(ang / per).astype(int)
    R = max(np.hypot(w / 2, h * .66), 1) * 1.02
    p.lay(p.cover(np.minimum(wide, np.minimum(r - 60 * u, R * np.where(idx % 2 == 0, 1.5, .74) - r))), a)
    half = np.radians(per * .10 - np.abs(ph - per / 2)) * r
    p.lay(p.cover(np.minimum(half, R * .60 - r)), S["ink"])
    core = np.radians(per * .085 - ph) * r
    p.lay(p.cover(np.minimum(core, R * np.where(idx % 2 == 0, 1.5, .70) - r)), mix(a, "#fff3c0", .6))
    for rr, t, c in ((R * .60, 7 * u, edge), (R * .60 + 15 * u, 3 * u, S["ink"]), (R * .30, 5 * u, edge)):
        p.lay(p.cover(t - np.abs(r - rr)), c)
    p.lay(p.cover(R * .30 - r), S["red"])
    # stepped clouds of the foot
    for i, (dy, c) in enumerate(((0.0, edge), (.05, S["sky"]), (.10, edge), (.135, S["ink"]), (.155, edge))):
        y0 = h * (.80 + dy)
        q = 26 * u * np.abs(np.sin((xx - cx) / (92 * u) + (i // 2) * .0)) ** .6
        p.lay(p.cover(yy - y0 + q), c)
    s = .80 * u
    for side in (1, -1):
        p.at(cx - side * 200 * u, cy - 20 * u, s)
        _wing(p, S, side, S["paper"], mix(S["paper"], "#b98a4c", .5), S["sky"], edge)
    p.at(cx, cy, 1.08 * u)
    _envelope(p, S)
    p.at()
    ex, ey = np.minimum(xx, w - xx), np.minimum(yy, h - yy)
    c = 34 * u
    m = 22 * u
    q = np.maximum(np.minimum(ex - m, ey - m - c), np.minimum(ex - m - c, ey - m))
    p.lay(p.cover(-q), gr)
    p.lay(p.cover(4.5 * u - np.abs(q)), a)
    p.lay(p.cover(1.6 * u - np.abs(q + 11 * u)), S["ink"])
    out = p.finish(1.5, a)
    return out * (1 - .13 * np.clip(1 - np.minimum(ex, ey)[::p.ss, ::p.ss][:h, :w] / (90 * u), 0, 1) ** 2)[..., None]


def belly(style=None, size=(1100, 800)):
    """Painted art of the lower door, linear reflectance (h, w, 3). size = (w, h)."""
    return _belly((int(size[0]), int(size[1])), _key(style)).copy()


# ------------------------------------------------------------------ token
@functools.lru_cache(8)
def _coin(size):
    N = 1024
    yy, xx = (np.mgrid[0:N, 0:N].astype(np.float32) + .5) / N * 2 - 1
    r, a = np.hypot(xx, yy), np.arctan2(yy, xx)
    sm = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
    H = .34 + .03 * (1 - r * r)
    H += .50 * sm(.845, .885, r) * (1 - sm(.965, .998, r))                                   # rim
    n = 60
    t = (a / (2 * np.pi) * n) % 1 - .5
    bd = np.hypot((r - .79), t * 2 * np.pi * .79 / n) / .031
    H += .30 * np.sqrt(np.clip(1 - bd * bd, 0, 1))                                           # beads
    H += .10 * sm(.715, .725, r) * (1 - sm(.735, .745, r))
    # rays struck into the field, then the raised envelope
    H += .035 * (np.sin(a * 36) > 0) * sm(.30, .5, r) * (1 - sm(.68, .70, r))
    p = Print(N, N, "#000000", 1, ss=1, wobble=0)
    p.at(N / 2, N / 2, 1.12)
    A, B = 222, 158
    ed = p.sd(rrect(-A, -B, A, B, 16))
    fl = p.sd(spline([(-A, -B, 1), (A, -B, 1), (30, 34), (0, 50), (-30, 34)]))
    ft = p.sd(spline([(-A, B, 1), (-34, 22), (0, 4), (34, 22), (A, B, 1)]))
    ramp = lambda d, w: np.clip(d / w, 0, 1) ** .6
    env = .24 * ramp(ed, 11)
    env += .045 * ramp(ft, 9) * (ed > 0)
    env = np.where((fl > -7) & (fl <= 0) & (ed > 6), env - .07, env)
    env += .10 * ramp(fl, 10) * (ed > 0)
    H = np.where(ed > 0, .37 + env, H - .05 * np.exp(-np.maximum(-ed, 0) / 5))
    sl = p.sd(ellipse(0, 40, 50))
    H = np.where(sl > 0, .72 + .16 * ramp(sl, 9) - .13 * ramp(p.sd(star(0, 40, 34, 14)), 4), H - .05 * (sl > -5))
    wear = np.clip(noise(N, N, 260, 5, 5) * .5 + .4, 0, 1)
    H = blur(H.astype(np.float32), .9) + .004 * noise(N, N, 5, 6, 2)
    scr = np.zeros((N, N), np.uint8)
    g = np.random.default_rng(8)
    for _ in range(90):
        x, y, q, L = *(g.random(2) * N), g.uniform(0, 6.3), g.uniform(20, 170)
        cv2.line(scr, (int(x), int(y)), (int(x + L * np.cos(q)), int(y + L * np.sin(q))), int(g.uniform(60, 220)), 1, cv2.LINE_AA)
    H -= scr.astype(np.float32) / 255 * .012
    # colour: brass bright on the high spots, brown patina in the hollows
    H *= np.clip((.999 - r) * N / 2, 0, 1)
    G = np.where(r < .97, H, .84)
    hollow = np.clip((blur(G, 16) - G) * 6 + (blur(G, 4) - G) * 9 + .32, 0, 1)
    C = col("#dcae52") * (1 + .05 * noise(N, N, 90, 9, 4))[..., None]
    C += (hollow * (.65 + .35 * wear))[..., None] * (col("#51310f") - C)
    C += np.clip((G - .60) * 2.6, 0, .75)[..., None] * (col("#f7dc97") - C)
    C += (scr.astype(np.float32) / 255 * .25)[..., None] * (col("#f7dc97") - C)
    rs = lambda q: cv2.resize(q.astype(np.float32), (size, size), interpolation=cv2.INTER_AREA if size <= N else cv2.INTER_CUBIC)
    return np.clip(rs(C), 0, 1), np.clip(rs(H), 0, 1)


def coin_maps(size=1024):
    """Token face: (color linear (s,s,3), height 0..1 (s,s)). The disc touches the picture edges; outside height is 0."""
    c, H = _coin(int(size))
    return c.copy(), H.copy()


# ------------------------------------------------------------------ contact sheet
def sheet(path):  # about a minute
    BG = 46
    rows = []

    def fit_h(a, h):
        a = a if a.dtype == np.uint8 else to_u8(a)
        if a.ndim == 2:
            a = np.repeat(a[..., None], 3, 2)
        return cv2.resize(a, (round(a.shape[1] * h / a.shape[0]), h), interpolation=cv2.INTER_AREA)

    def row(items, h, W=2400, gap=10):
        items = [fit_h(a, h) for a in items]
        r = np.full((h + gap, W, 3), BG, np.uint8)
        x = gap
        for a in items:
            if x + a.shape[1] > W:
                a = a[:, :W - x]
            r[gap // 2:gap // 2 + h, x:x + a.shape[1]] = a
            x += a.shape[1] + gap
        rows.append(r)

    hgt = lambda m: np.repeat((m * 255).astype(np.uint8)[..., None], 3, 2)
    row([tile(c + ":bad") for c in "SPAM"] + [tile("skull:bad")] + [tile(c + ":good") for c in "INBOX"], 312)
    row([tile(c) for c in "REPLY"] + [tile(c + ":gold") for c in "FREE"] + [tile("crown:gold")], 312)
    row([tile(c) for c in "CDGHJKQTUW"], 312)
    row([tile(c) for c in ("envelope", "open", "burnt", "skull", "fire", "cherry", "bell", "star", "clover")], 350)
    row([tile(c) for c in ("diamond", "crown", "coin", "tick", "cross", "arrow", "invoice", "question", "blank")], 350)
    m = (1400, 520)
    row([sign("KISMAT", m), sign("MAILINFRA", m, {"glass": "#0a4f55"}), sign("mailinfra.co", m, {"glass": "#1b2f63"})], 290)
    row([sign("START FREE", m, {"glass": "#0b5a3a"}), sign("KISMAT", m, look="dead"), sign("KISMAT", m, alive=[1, .1, 1, 1, .5, 1])], 290)
    q = (1400, 420)
    row([sign("PAISE TAB,\nJAB KAAM KARE", q, look="pay"), sign("PAISE TAB,\nJAB KAAM KARE", q, {"form": "pay"}, "dead"),
         sign("START\nFREE", q, {"glass": "#bfe0d0", "ink": "#083c2c", "line": "#0b6b45"}, "pay")], 232)
    row([sign("KISMAT", m, look="neon"), sign("OPEN ALL NIGHT", m, {"ink": "#22c8b8"}, "neon"),
         sign("START FREE", m, {"ink": "#ffb020"}, "neon", alive=[1, 1, 0, 1, 1, 1, 1, .3, 1])], 290)
    P = [plate("EK DOMAIN"), plate("WARM-UP", look="enamel"), plate("SAFE LIMIT")]
    row([x["color"] for x in P] + [hgt(P[0]["height"])], 125)
    c, H = coin_maps(1024)
    row([belly(), belly({"ground": "#0a4f55"}, (900, 900)), dial(), dial(words=["SAFE LIMIT", "COLD", "GOOD", "TOO HOT"]), c, hgt(H)], 372)
    out = np.concatenate(rows)
    print(save_png(out, path), out.shape)


if __name__ == "__main__":
    cv2.setNumThreads(2)
    if sys.argv[1:2] == ["sheet"]:
        sheet(sys.argv[2] if len(sys.argv) > 2 else str(ROOT / "out/slot/art.png"))
    elif sys.argv[1:2] == ["tile"]:
        print(save_png(tile(sys.argv[2]), sys.argv[3]))
    else:
        sys.exit(__doc__)
