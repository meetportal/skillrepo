"""Ink: pen strokes with pressure, hatching, hand lettering, drips, and the maps the film reads.

A drawing is a list of layers. A layer is a list of strokes in metres on the surface (x right, z up). Each stroke becomes, per pixel:
cover, the moment it was drawn (0 to 1 over the layer), streaks of the nib, and the slope of the wet paint.
"""
import math

import numba as nb
import numpy as np
from scipy.interpolate import make_interp_spline

from board_core import h01


# ---------------------------------------------------------------- pen paths
def smooth(pts, step=0.004, closed=False):
    """a smooth curve through the points, even steps in metres"""
    p = np.asarray(pts, float)
    if len(p) == 2:
        n = max(2, int(np.hypot(*(p[1] - p[0])) / step))
        return p[0] + (p[1] - p[0]) * np.linspace(0, 1, n)[:, None]
    d = np.r_[0, np.cumsum(np.maximum(1e-6, np.hypot(*np.diff(p, axis=0).T)) ** 0.75)]
    c = make_interp_spline(d, p, k=min(3, len(p) - 1))
    return even(c(np.linspace(0, d[-1], 40 * len(p))), step)


def even(p, step):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    n = max(2, int(d[-1] / step) + 1)
    s = np.linspace(0, d[-1], n)
    return np.stack([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])], 1)


def corners(pts, step=0.004):
    """straight pieces with real corners"""
    return even(np.asarray(pts, float), step)


def wobble(p, amount, seed):
    """a steady but human hand: slow drift across the line, no jitter"""
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    t = np.gradient(p, axis=0)
    t /= np.maximum(1e-9, np.hypot(*t.T))[:, None]
    n = np.stack([-t[:, 1], t[:, 0]], 1)
    f = sum(a * np.sin(2 * math.pi * d / L + 6.283 * h01(seed, i)) for i, (L, a) in enumerate(((0.61, 0.6), (0.23, 0.33), (0.085, 0.14))))
    return p + n * (f * amount)[:, None]


class Stroke:
    """one touch of the pen. w: width in metres; nib: 0 round, 1 chisel; press: pressure at both ends; speed: m/s"""

    def __init__(self, p, w=0.012, seed=0, wob=0.0025, nib=0.0, press=(0.75, 0.6), speed=1.6, gap=0.05, kind="pen", angle=40, dry=0.0, bulb=0.0):
        self.p = wobble(np.asarray(p, float), wob, seed) if wob else np.asarray(p, float)
        n = len(self.p)
        s = np.linspace(0, 1, n)
        d = np.r_[0, np.cumsum(np.hypot(*np.diff(self.p, axis=0).T))]
        self.len = float(d[-1])
        k = np.minimum(1, d / max(1e-6, w * 1.2))
        k2 = np.minimum(1, (d[-1] - d) / max(1e-6, w * 2.0))
        r = w / 2 * (press[0] + (1 - press[0]) * k) * (press[1] + (1 - press[1]) * k2)
        if kind != 'drip':
            r *= 1 + 0.07 * np.sin(2 * math.pi * d / 0.19 + 6.3 * h01(seed, "r")) + 0.04 * np.sin(2 * math.pi * d / 0.047 + 6.3 * h01(seed, "q"))
        if nib:
            t = np.gradient(self.p, axis=0)
            a = np.arctan2(t[:, 1], t[:, 0]) - math.radians(angle)
            f = np.hypot(np.sin(a), 0.45 * np.cos(a))
            r *= (1 - nib) + nib * np.convolve(np.pad(f, 6, "edge"), np.ones(13) / 13, "valid")[:n]
        if bulb:                                          # a drop hangs at the end
            e = (d[-1] - d) / w
            r *= 0.50 + 0.30 * np.exp(-d / (w * 2)) + bulb * np.exp(-np.maximum(0.0, e - 0.7) / 1.1) * np.minimum(1, 0.35 + e)
        self.r = r
        self.seed = int(h01("s", seed) * 1e6)
        self.speed, self.gap, self.kind, self.dry, self.w = speed, gap, kind, dry, w
        # slower where the line bends, like a hand; never stops
        if n > 4 and kind == "pen":
            t = np.gradient(self.p, axis=0)
            a = np.unwrap(np.arctan2(t[:, 1], t[:, 0]))
            bend = np.abs(np.gradient(a)) / np.maximum(1e-9, np.gradient(d))
            v = 1 / (1 + 0.035 * np.convolve(np.pad(bend, 7, "edge"), np.ones(15) / 15, "valid")[:n])
            v *= 0.45 + 0.55 * np.sin(math.pi * np.clip(s, 0.02, 0.98)) ** 0.5
            self.v = np.clip(v, 0.18, 1)
        elif kind == "drip":
            self.v = np.clip(1.15 - s, 0.12, 1)
        else:
            self.v = np.ones(n)
        dt = np.r_[0, np.diff(d) / (self.speed * 0.5 * (self.v[1:] + self.v[:-1]))]
        self.dt = np.cumsum(dt)
        self.t0 = 0.0

    @property
    def secs(self):
        return float(self.dt[-1])


def pen(pts, w=0.012, curve=True, closed=False, **k):
    seed = k.pop("seed", h01(str(np.round(np.asarray(pts, float), 4).tolist())))
    return Stroke(smooth(pts, min(0.004, w / 3), closed) if curve else corners(pts, min(0.004, w / 3)), w, seed, **k)


def box(x0, z0, x1, z1, w=0.012, over=0.012, **k):
    """a hand-drawn rectangle: two strokes whose ends run past each other"""
    s = k.pop("seed", h01(x0, z0, x1, z1))
    a = pen([(x0 - over * 0.2, z1 + over), (x0, z0), (x1 + over, z0 + over * 0.15)], w, False, seed=f"{s}a", **k)
    b = pen([(x0 - over, z1), (x1, z1 + over * 0.2), (x1 - over * 0.1, z0 - over)], w, False, seed=f"{s}b", **k)
    return [a, b]


def ring(cx, cz, rx, rz, w=0.012, start=100, turn=385, **k):
    a = np.radians(start - np.linspace(0, turn, 26))
    g = 1 + 0.035 * np.linspace(-1, 1, 26)
    return pen(np.stack([cx + rx * g * np.cos(a), cz + rz * g * np.sin(a)], 1), w, **k)


def hatch(poly, w=0.02, pitch=0.8, angle=35, one=True, seed=0, speed=4.0, **k):
    """fill a shape the way a marker does: zigzag at an angle, clipped to the polygon"""
    P = np.asarray(poly, float)
    a = math.radians(angle)
    R = np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
    Q = P @ R.T
    y = np.arange(Q[:, 1].min() + w * 0.5, Q[:, 1].max() - w * 0.3, w * pitch)
    lines = []
    for j, yy in enumerate(y):
        xs = []
        for (x0, y0), (x1, y1) in zip(Q, np.roll(Q, -1, 0)):
            if (y0 <= yy) != (y1 <= yy):
                xs.append(x0 + (yy - y0) / (y1 - y0) * (x1 - x0))
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            lo, hi = xs[i] + w * 0.35, xs[i + 1] - w * 0.35
            if hi - lo > w * 0.5:
                q = 0.35 * w
                lines.append([(lo + q * (h01(seed, j, 0) - 0.5), yy), (hi + q * (h01(seed, j, 1) - 0.5), yy + 0.25 * w * (h01(seed, j, 2) - 0.5))][:: 1 if j % 2 == 0 else -1])
    if not lines:
        return []
    if one:
        pts = np.array([p for l in lines for p in l]) @ R
        return [Stroke(corners(pts, w / 3), w, f"h{seed}", wob=0.001, speed=speed, press=(0.9, 0.8), dry=0.25, **k)]
    return [Stroke(corners(np.array(l) @ R, w / 3), w, f"h{seed}{j}", wob=0.001, speed=speed, gap=0.01, dry=0.25, **k) for j, l in enumerate(lines)]


def drips(pts, n=6, w=0.007, length=(0.08, 0.35), seed=0, **k):
    """paint that runs: from places along a line, straight down, thin, with a drop at the end"""
    p = np.asarray(pts, float)
    out = []
    for i in range(n):
        q = p[int((i + 0.2 + 0.6 * h01(seed, i)) / n * (len(p) - 1))]
        L = length[0] + (length[1] - length[0]) * h01(seed, i, "l") ** 1.5
        z = np.linspace(0, -L, max(6, int(L / 0.003)))
        x = 0.0016 * np.sin(np.linspace(0, 5 * h01(seed, i, "x") + 1, len(z)))
        s = Stroke(np.stack([q[0] + x, q[1] + z], 1), w * (0.75 + 0.6 * h01(seed, i, "w")), f"d{seed}{i}", wob=0, speed=0.25 + 0.3 * h01(seed, i, "v"), press=(1, 1), kind="drip", bulb=0.75, **k)
        s.delay = 0.5 * h01(seed, i, "t")
        out.append(s)
    return out


# ---------------------------------------------------------------- lettering: our own marker capitals, drawn as a sign painter would, stroke by stroke
# unit: height 1, x from 0; every glyph: (width, [strokes]); a stroke is a list of points, "c" first = straight corners
G = {
    "A": (0.70, [["c", (0.36, 1.0), (0.02, 0.0)], ["c", (0.36, 1.0), (0.70, 0.0)], ["c", (0.13, 0.33), (0.60, 0.33)]]),
    "B": (0.60, [["c", (0.06, 1.0), (0.05, 0.0)], [(0.04, 0.98), (0.34, 1.0), (0.52, 0.88), (0.50, 0.66), (0.32, 0.54), (0.08, 0.53)], [(0.10, 0.53), (0.42, 0.51), (0.60, 0.36), (0.57, 0.12), (0.36, 0.0), (0.04, 0.01)]]),
    "C": (0.64, [[(0.60, 0.82), (0.46, 0.98), (0.26, 0.98), (0.07, 0.78), (0.03, 0.47), (0.11, 0.16), (0.31, 0.01), (0.50, 0.04), (0.63, 0.18)]]),
    "D": (0.66, [["c", (0.07, 1.0), (0.06, 0.0)], [(0.04, 0.98), (0.32, 0.97), (0.58, 0.78), (0.65, 0.48), (0.56, 0.17), (0.31, 0.02), (0.05, 0.02)]]),
    "E": (0.54, [["c", (0.07, 1.0), (0.06, 0.0)], ["c", (0.05, 0.98), (0.53, 0.99)], ["c", (0.07, 0.52), (0.45, 0.53)], ["c", (0.05, 0.01), (0.55, 0.02)]]),
    "F": (0.52, [["c", (0.07, 1.0), (0.06, 0.0)], ["c", (0.05, 0.98), (0.54, 0.99)], ["c", (0.07, 0.51), (0.45, 0.52)]]),
    "G": (0.70, [[(0.62, 0.83), (0.47, 0.98), (0.27, 0.98), (0.08, 0.78), (0.03, 0.47), (0.11, 0.16), (0.32, 0.01), (0.54, 0.05), (0.65, 0.20), (0.66, 0.44)], ["c", (0.40, 0.45), (0.72, 0.45)]]),
    "H": (0.66, [["c", (0.07, 1.0), (0.06, 0.0)], ["c", (0.61, 1.0), (0.60, 0.0)], ["c", (0.07, 0.51), (0.60, 0.52)]]),
    "I": (0.16, [["c", (0.08, 1.0), (0.08, 0.0)]]),
    "J": (0.48, [[(0.42, 1.0), (0.42, 0.55), (0.40, 0.18), (0.24, 0.0), (0.08, 0.06), (0.01, 0.22)]]),
    "K": (0.62, [["c", (0.07, 1.0), (0.06, 0.0)], ["c", (0.57, 1.0), (0.10, 0.45)], ["c", (0.23, 0.60), (0.63, 0.0)]]),
    "L": (0.50, [["c", (0.07, 1.0), (0.06, 0.01), (0.52, 0.02)]]),
    "M": (0.80, [["c", (0.08, 0.0), (0.12, 1.0), (0.41, 0.28), (0.71, 1.0), (0.76, 0.0)]]),
    "N": (0.66, [["c", (0.06, 0.0), (0.07, 1.0), (0.60, 0.0), (0.61, 1.0)]]),
    "O": (0.74, [[(0.40, 0.99), (0.20, 0.93), (0.04, 0.68), (0.05, 0.30), (0.22, 0.04), (0.45, 0.01), (0.65, 0.22), (0.71, 0.55), (0.61, 0.86), (0.42, 0.99), (0.30, 0.98)]]),
    "P": (0.56, [["c", (0.07, 1.0), (0.06, 0.0)], [(0.04, 0.98), (0.35, 1.0), (0.55, 0.86), (0.54, 0.60), (0.36, 0.45), (0.07, 0.45)]]),
    "Q": (0.74, [[(0.40, 0.99), (0.20, 0.93), (0.04, 0.68), (0.05, 0.30), (0.22, 0.04), (0.45, 0.01), (0.65, 0.22), (0.71, 0.55), (0.61, 0.86), (0.42, 0.99), (0.30, 0.98)], ["c", (0.44, 0.26), (0.76, -0.08)]]),
    "R": (0.62, [["c", (0.07, 1.0), (0.06, 0.0)], [(0.04, 0.98), (0.35, 1.0), (0.54, 0.87), (0.53, 0.63), (0.35, 0.50), (0.07, 0.50)], ["c", (0.30, 0.50), (0.62, 0.0)]]),
    "S": (0.58, [[(0.53, 0.86), (0.38, 0.99), (0.18, 0.95), (0.06, 0.78), (0.14, 0.60), (0.36, 0.49), (0.53, 0.34), (0.53, 0.14), (0.36, 0.01), (0.16, 0.03), (0.02, 0.18)]]),
    "T": (0.58, [["c", (0.0, 0.98), (0.60, 0.99)], ["c", (0.30, 0.99), (0.29, 0.0)]]),
    "U": (0.66, [[(0.06, 1.0), (0.05, 0.60), (0.07, 0.24), (0.24, 0.02), (0.44, 0.02), (0.59, 0.23), (0.61, 0.60), (0.61, 1.0)]]),
    "V": (0.66, [["c", (0.02, 1.0), (0.33, 0.0), (0.66, 1.0)]]),
    "W": (0.94, [["c", (0.02, 1.0), (0.24, 0.0), (0.48, 0.80), (0.71, 0.0), (0.94, 1.0)]]),
    "X": (0.62, [["c", (0.03, 1.0), (0.60, 0.0)], ["c", (0.59, 1.0), (0.01, 0.0)]]),
    "Y": (0.62, [["c", (0.02, 1.0), (0.31, 0.50), (0.61, 1.0)], ["c", (0.31, 0.52), (0.30, 0.0)]]),
    "Z": (0.58, [["c", (0.03, 0.98), (0.56, 0.98), (0.02, 0.02), (0.58, 0.02)]]),
    ".": (0.16, [["c", (0.07, 0.04), (0.10, 0.02)]]),
    ",": (0.16, [["c", (0.10, 0.06), (0.04, -0.14)]]),
    "'": (0.14, [["c", (0.09, 1.02), (0.05, 0.76)]]),
    "!": (0.18, [["c", (0.10, 1.0), (0.08, 0.30)], ["c", (0.07, 0.04), (0.10, 0.02)]]),
    "?": (0.50, [[(0.04, 0.80), (0.16, 0.98), (0.38, 0.96), (0.47, 0.76), (0.36, 0.56), (0.25, 0.44), (0.24, 0.28)], ["c", (0.23, 0.04), (0.26, 0.02)]]),
    "-": (0.40, [["c", (0.04, 0.48), (0.38, 0.49)]]),
}
KERN = {"AT": -0.10, "TA": -0.10, "AY": -0.10, "AV": -0.10, "LT": -0.10, "FR": 0.0, "RT": -0.03, "PA": -0.08, "FA": -0.08, "TO": -0.03, "YO": -0.05, "LY": -0.10, "WA": -0.06, "CO": -0.02, "RK": 0.0, "KS": -0.03, "AI": 0.0}


def text_width(text, h, track=0.17):
    x = 0.0
    for a, b in zip(text, text[1:] + " "):
        x += 0.36 if a == " " else G[a][0] + track + KERN.get(a + b, 0)
    return (x - track) * h


def write(text, x, z, h, w=None, align="left", track=0.17, slant=0.05, nib=0.35, rise=0.0, speed=3.4, seed="t", **k):
    """capital letters of height h standing on z; w: width of the pen"""
    w = w or h * 0.13
    if align != "left":
        x -= text_width(text, h, track) * (0.5 if align == "centre" else 1)
    out, x0 = [], x
    for i, ch in enumerate(text):
        if ch == " ":
            x += 0.36 * h
            continue
        gw, ss = G[ch]
        lift = h * 0.022 * (h01(seed, i, "b") - 0.5) + rise * (x - x0)
        sc = 1 + 0.035 * (h01(seed, i, "s") - 0.5)
        rot = 0.03 * (h01(seed, i, "r") - 0.5)
        for j, s in enumerate(ss):
            straight = s[0] == "c"
            p = np.asarray(s[1:] if straight else s, float) * sc
            q = np.stack([x + h * (p[:, 0] + slant * p[:, 1] - rot * p[:, 1]), z + lift + h * (p[:, 1] + rot * p[:, 0])], 1)
            out.append(pen(q, w, not straight, seed=f"{seed}{i}{j}", nib=nib, wob=h * 0.007, speed=speed * max(0.4, h / 0.35), gap=0.035 if j else 0.05, press=(0.92, 0.9), **k))
        x += (gw + track + KERN.get(text[i:i + 2], 0)) * h
    return out


# ---------------------------------------------------------------- rasterising
@nb.njit(cache=True, fastmath=True)
def _noise(x, y, s):
    xi, yi = math.floor(x), math.floor(y)
    fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    v = 0.0
    for j in range(2):
        for i in range(2):
            n = (int(xi) + i) * 374761393 + (int(yi) + j) * 668265263 + s * 1442695041
            n = (n ^ (n >> 13)) * 1274126177
            n = n ^ (n >> 16)
            v += (n & 0xFFFF) / 65535.0 * (fx if i else 1 - fx) * (fy if j else 1 - fy)
    return v


@nb.njit(cache=True, fastmath=True)
def _lay(cov, tim, sha, hei, px, py, pr, pt, pd, seed, dry, total, ppm):
    """one stroke onto the maps; arrays in pixels"""
    H, W = cov.shape
    x0, x1 = max(0, int(px.min() - pr.max() - 3)), min(W, int(px.max() + pr.max() + 4))
    y0, y1 = max(0, int(py.min() - pr.max() - 3)), min(H, int(py.max() + pr.max() + 4))
    if x1 <= x0 or y1 <= y0:
        return
    best = np.full((y1 - y0, x1 - x0), -1e9, np.float32)     # signed distance inside, pixels
    bt = np.zeros((y1 - y0, x1 - x0), np.float32)
    bq = np.zeros((y1 - y0, x1 - x0), np.float32)
    bs = np.zeros((y1 - y0, x1 - x0), np.float32)
    over = np.zeros((y1 - y0, x1 - x0), np.float32)
    for k in range(len(px) - 1):
        ax, ay, bx, by = px[k], py[k], px[k + 1], py[k + 1]
        R = max(pr[k], pr[k + 1]) + 1.5
        dx, dy = bx - ax, by - ay
        L2 = dx * dx + dy * dy + 1e-9
        L = math.sqrt(L2)
        for y in range(max(y0, int(min(ay, by) - R)), min(y1, int(max(ay, by) + R) + 2)):
            for x in range(max(x0, int(min(ax, bx) - R)), min(x1, int(max(ax, bx) + R) + 2)):
                u = ((x - ax) * dx + (y - ay) * dy) / L2
                u = 0.0 if u < 0 else 1.0 if u > 1 else u
                ex, ey = x - ax - u * dx, y - ay - u * dy
                r = pr[k] + u * (pr[k + 1] - pr[k])
                ins = r - math.sqrt(ex * ex + ey * ey)
                if ins < -1.0:
                    continue
                j, i = y - y0, x - x0
                s = pd[k] + u * (pd[k + 1] - pd[k])
                if best[j, i] > 0.8 and s - bs[j, i] > 2.2 * r:   # the line crosses itself: keep the first pass, remember the second coat
                    c = min(1.0, max(0.0, ins + 0.5))
                    if c > over[j, i]:
                        over[j, i] = c
                    continue
                if ins > best[j, i]:
                    best[j, i] = ins
                    bt[j, i] = pt[k] + u * (pt[k + 1] - pt[k])
                    bq[j, i] = (ex * dy - ey * dx) / L / max(r, 1e-3)
                    bs[j, i] = s
    for j in range(y1 - y0):
        for i in range(x1 - x0):
            b = best[j, i]
            if b < -1:
                continue
            q, s = bq[j, i], bs[j, i] / ppm                # across -1..1, metres along
            rough = 0.55 * (_noise((x0 + i) / ppm * 700, (y0 + j) / ppm * 700, seed) - 0.5) * min(3.0, ppm / 1200)
            c = min(1.0, max(0.0, b + 0.5 + rough))
            if c <= 0:
                continue
            br = 0.55 * _noise(q * 5 + 50, s * 9, seed) + 0.45 * _noise(q * 13 + 90, s * 22, seed + 7)      # bristles of the nib
            gap = min(1.0, max(0.0, (br - (0.10 + 0.34 * dry)) / 0.14))
            c *= 1 - (0.10 + 0.55 * dry) * (1 - gap)
            edge = math.exp(-max(0.0, b) / (0.0011 * ppm))       # paint gathers at the rim
            tail = math.exp(-(total - s) / 0.006) + 0.6 * math.exp(-s / 0.006)
            sh = 0.42 + 0.42 * br + 0.16 * edge + 0.12 * over[j, i]
            he = (1 - 0.72 * q * q) * (0.65 + 0.5 * br) + 0.35 * edge + 0.5 * tail + 0.5 * over[j, i]
            Y, X = y0 + j, x0 + i
            o = cov[Y, X]
            if o > 0.5 and c > 0.2:                         # a second coat over dry paint: thicker, the moment stays the first one
                sha[Y, X] = min(1.0, max(sha[Y, X], sh) + 0.14 * c)
                hei[Y, X] = hei[Y, X] * 0.6 + he * c * 0.8
                cov[Y, X] = o + c * (1 - o)
            elif c > o:
                cov[Y, X] = c
                tim[Y, X] = bt[j, i]
                sha[Y, X] = sh
                hei[Y, X] = he


def layer_time(strokes):
    """set the start of every stroke; returns the natural length of the layer in seconds"""
    t = 0.0
    end = 0.0
    for s in strokes:
        if s.kind == "drip":
            s.t0 = getattr(s, "delay", 0.0)
            end = max(end, s.t0 + s.secs)
        else:
            s.t0 = getattr(s, "at", t)
            t = s.t0 + s.secs + s.gap
            end = max(end, s.t0 + s.secs)
    return max(end, 1e-3)


def bounds(strokes, pad=0.012):
    a = np.min([s.p.min(0) - s.r.max() for s in strokes], 0) - pad
    b = np.max([s.p.max(0) + s.r.max() for s in strokes], 0) + pad
    return a, b


def raster(strokes, ppm=1400):
    """maps of a layer: uint16 H x W x 5 (cover, time, shade, slope x, slope z; all times cover) and its rectangle"""
    import cv2
    total = layer_time(strokes)
    a, b = bounds(strokes)
    w, h = int(math.ceil((b[0] - a[0]) * ppm)) + 1, int(math.ceil((b[1] - a[1]) * ppm)) + 1
    cov, tim, sha, hei = (np.zeros((h, w), np.float32) for _ in range(4))
    for s in strokes:
        px, py = (s.p[:, 0] - a[0]) * ppm, (b[1] - s.p[:, 1]) * ppm
        d = np.r_[0, np.cumsum(np.hypot(np.diff(px), np.diff(py)))]
        _lay(cov, tim, sha, hei, px, py, s.r * ppm, (s.t0 + s.dt) / total, d, s.seed, s.dry, s.len, float(ppm))
    hs = cv2.GaussianBlur(hei * cov, (0, 0), max(0.7, 0.0007 * ppm))
    k = 0.0011 * ppm * 1.6
    nx = np.clip(-cv2.Sobel(hs, cv2.CV_32F, 1, 0, scale=0.125) * k, -1, 1)
    nz = np.clip(cv2.Sobel(hs, cv2.CV_32F, 0, 1, scale=0.125) * k, -1, 1)
    m = np.stack([cov, tim * cov, sha * cov, (nx * 0.5 + 0.5) * cov, (nz * 0.5 + 0.5) * cov], -1)
    return (np.clip(m, 0, 1) * 65535 + 0.5).astype(np.uint16), (a[0], b[1], a[0] + (w - 1) / ppm, b[1] - (h - 1) / ppm), total
