"""Turns words and pictures into stitches (no Blender here). Lengths are centimetres on the cloth, y up.

A `Stitches` holds one row per stitch: a, b (the two holes), h (height of the arc), base (padding under it), r (thread
radius), rgb, lane and s (its place in its lane, 0 to 1). A lane is one length of thread: it is sewn from s = 0 and
pulls out from s = 1.
"""
import math

import numpy as np

import letters


class Stitches:
    KEYS = ("a", "b", "h", "base", "r", "rgb", "lane", "s")

    def __init__(self, **k):
        for n in self.KEYS:
            setattr(self, n, np.asarray(k[n]))

    def __len__(self):
        return len(self.a)

    @staticmethod
    def join(parts):
        """one piece after the other; lanes stay apart"""
        out, off = {n: [] for n in Stitches.KEYS}, 0
        for p in parts:
            for n in Stitches.KEYS:
                out[n].append(getattr(p, n) + (off if n == "lane" else 0))
            off += int(p.lane.max()) + 1 if len(p) else 0
        return Stitches(**{n: np.concatenate(v) for n, v in out.items()})

    def one_lane(self):
        order = np.lexsort((self.s, self.lane))
        for n in self.KEYS:
            setattr(self, n, getattr(self, n)[order])
        self.lane = np.zeros(len(self), int)
        self.s = np.linspace(0, 1, len(self))
        return self

    def place(self, at=(0, 0), rot=0.0, scale=1.0):
        c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        m = np.array([[c, s], [-s, c]]) * scale
        self.a, self.b = self.a @ m + at, self.b @ m + at
        return self


def _make(a, b, h, base, r, rgb, lane=0, seed=0, vary=0.05):
    rng = np.random.default_rng(seed + len(a))
    n = len(a)
    rgb = np.asarray(rgb, float)
    if rgb.ndim == 1:
        rgb = np.tile(rgb, (n, 1))
    rgb = rgb * (1 + rng.normal(0, vary, (n, 1)))
    return Stitches(a=np.asarray(a, float), b=np.asarray(b, float), h=np.broadcast_to(h, n) * rng.uniform(.9, 1.1, n), base=np.broadcast_to(base, n).astype(float),
                    r=np.broadcast_to(r, n) * rng.uniform(.93, 1.07, n), rgb=rgb.clip(0, 1), lane=np.full(n, lane), s=np.linspace(0, 1, n))


def resample(pts, step):
    p = np.asarray(pts, float)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    keep = np.r_[True, np.diff(d) > 1e-9]
    p, d = p[keep], d[keep]
    n = max(2, int(round(d[-1] / step)) + 1)
    q = np.linspace(0, d[-1], n)
    return np.c_[np.interp(q, d, p[:, 0]), np.interp(q, d, p[:, 1])], q


def satin(pts, width, thread=0.075, rgb=(.8, .1, .1), lane=0, seed=0, slant=0.0, cap="round", lift=1.0):
    """threads side by side across a centre line, with rounded ends"""
    pts = np.asarray(pts, float)
    h = width / 2
    closed = np.hypot(*(pts[0] - pts[-1])) < 1e-6 and len(pts) > 4
    dot = len(pts) == 2 and np.hypot(*(pts[1] - pts[0])) < h * .2
    if dot:
        c = pts.mean(0)
        pts = np.array([c - (0, 1e-3), c + (0, 1e-3)])
    if not closed and cap == "round":
        t0, t1 = pts[0] - pts[1], pts[-1] - pts[-2]
        pts = np.vstack([pts[0] + t0 / np.hypot(*t0) * h * (.86 if dot else .93), pts, pts[-1] + t1 / np.hypot(*t1) * h * (.86 if dot else .93)])
    p, q = resample(pts, thread)
    t = np.gradient(p, axis=0)
    k = max(1, int(h * .55 / thread))                                # turn slowly through bends, as a digitiser does
    pad = np.pad(t, ((k, k), (0, 0)), mode="wrap" if closed else "edge")
    t = np.stack([np.convolve(pad[:, i], np.ones(2 * k + 1) / (2 * k + 1), "valid") for i in (0, 1)], 1)
    t /= np.hypot(*t.T)[:, None] + 1e-9
    n = np.c_[-t[:, 1], t[:, 0]] + t * math.tan(math.radians(slant))
    w = np.full(len(p), h)
    if not closed and cap == "round":
        e = np.minimum(q, q[-1] - q)
        w = np.where(e < h, h * np.sqrt(np.clip(1 - ((h - e) / h) ** 2, .02, 1)), h)
    rng = np.random.default_rng(seed + 7)
    j = rng.normal(0, thread * .22, (len(p), 2))
    full = (w / h) ** 1.3                                           # ends are flatter, so the last threads lie on the cloth
    return _make(p + n * (w + j[:, 0])[:, None], p - n * (w + j[:, 1])[:, None], (.045 + .13 * h) * lift * full, (.02 + .03 * lift) * full, thread * .60, rgb, lane, seed)


def fill(poly, angle=0, thread=0.08, rgb=(.9, .85, .75), length=1.6, lane=0, seed=0, holes=(), lift=1.0, base=0.0, shade=None):
    """a shape filled with parallel threads; long rows are broken into stitches that never line up (long and short stitch)"""
    c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    m = np.array([[c, -s], [s, c]])
    rings = [np.asarray(x, float) @ m for x in (poly, *holes)]
    lo, hi = min(r[:, 1].min() for r in rings), max(r[:, 1].max() for r in rings)
    rng = np.random.default_rng(seed + 3)
    a, b = [], []
    for k, y in enumerate(np.arange(lo + thread / 2, hi, thread)):
        xs = []
        for r in rings:
            p, q = r, np.roll(r, -1, 0)
            hit = (p[:, 1] <= y) != (q[:, 1] <= y)
            xs += list((p[hit, 0] + (y - p[hit, 1]) * (q[hit, 0] - p[hit, 0]) / (q[hit, 1] - p[hit, 1])))
        xs.sort()
        for x0, x1 in zip(xs[::2], xs[1::2]):
            if x1 - x0 < thread * .7:
                continue
            cuts = [x0 + rng.normal(0, thread * .2)]
            if length and x1 - x0 > length * 1.35:
                x = x0 + length * (.35 + .65 * ((k * .382) % 1)) + rng.normal(0, length * .06)
                while x < x1 - length * .3:
                    cuts.append(x)
                    x += length * rng.uniform(.88, 1.12)
            cuts.append(x1 + rng.normal(0, thread * .2))
            row = list(zip(cuts[:-1], cuts[1:]))
            for u, v in row if k % 2 == 0 else [(v, u) for u, v in reversed(row)]:
                a.append((u, y + rng.normal(0, thread * .06)))
                b.append((v, y + rng.normal(0, thread * .06)))
    a, b = np.array(a) @ m.T, np.array(b) @ m.T
    if shade is not None:
        rgb = shade((a + b) / 2)
    ln = np.hypot(*(a - b).T)
    grow = (b - a) / ln[:, None] * thread * 1.1                        # neighbours in a row share a hole and overlap a little
    return _make(a - grow, b + grow, (.045 + .012 * np.minimum(ln, 2)) * lift, base, thread * .68, rgb, lane, seed, vary=.04)


def back(pts, stitch=.45, thread=.12, rgb=(.1, .1, .1), lane=0, seed=0, gap=.0):
    """back stitch, a line of short stitches end to end; gap > 0 makes it a running stitch"""
    p, _ = resample(pts, stitch)
    d = p[1:] - p[:-1]
    return _make(p[:-1] + d * gap / 2, p[1:] - d * gap / 2, thread * .45, .0, thread * .55, rgb, lane, seed)


def rope(pts, width=.24, thread=.085, rgb=(.1, .1, .1), lane=0, seed=0):
    """a raised cord: narrow satin laid at a slant"""
    st = satin(pts, width, thread, rgb, lane, seed, slant=48, cap="flat", lift=1.3)
    st.base = st.base + .06                                           # a cord lies on top of the filling it borders
    return st


def lettering(text, cap, thread=.075, rgb=(.8, .1, .1), weight=.215, track=.10, lanes="letters", seed=0, colours=None, tall=1.0):
    st, _ = letters.word(text, cap, weight, track, tall=tall)
    per, out = {}, []
    for i, s in st:
        per.setdefault(i, []).append(s)
    for n, (i, ss) in enumerate(per.items()):
        c = colours[n % len(colours)] if colours else rgb
        out.append(Stitches.join([satin(s, weight * cap, thread, c, seed=seed + 31 * i + k, lift=1 + .22 * k) for k, s in enumerate(ss)]).one_lane())
    j = Stitches.join(out)
    return j.one_lane() if lanes == "one" else j


# ---- pictures: polygons and lines around the origin, about two units wide, scaled by the caller

def rrect(w, h, r, n=8):
    p = []
    for cx, cy, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        p += [(cx + r * math.cos(math.radians(a + i * 90 / n)), cy + r * math.sin(math.radians(a + i * 90 / n))) for i in range(n + 1)]
    return np.array(p)


def ring(r, n=72, ry=None, a0=90):
    a = np.radians(np.linspace(a0, a0 + 360, n))
    return np.c_[r * np.cos(a), (ry or r) * np.sin(a)]


def close(p):
    p = np.asarray(p)
    return np.vstack([p, p[:1]])


def envelope(size, main, flap, line, seal=None, thread=.085, lanes="one", outline_first=False):
    """a closed envelope, size cm wide: body, two side folds, the flap, a corded outline, a seal. Threads run differently in every fold."""
    w, h = size, size * .68
    x, y, d = w / 2, h / 2, h * .10
    body = [(-x, -y), (x, -y), (x, y), (-x, y)]
    low = [(-x, -y), (x, -y), (0, d * .6)]
    left, right = [(-x, -y), (0, d * .6), (-x, y)], [(x, y), (0, d * .6), (x, -y)]
    top = [(-x, y), (x, y), (0, -d)]
    m, f = np.asarray(main, float), np.asarray(flap, float)
    parts = [fill(left, 62, thread, m * .93, 1.9, seed=1), fill(right, -62, thread, m * .97, 1.9, seed=2), fill(low, 0, thread, m, 2.2, seed=3, base=.03),
             fill(top, 90, thread, f, 1.9, seed=4, base=.10, lift=1.4)]
    cord, body_n = max(.22, size * .026), len(parts)
    for i, p in enumerate((close(np.array(body)), [(-x, y), (0, -d), (x, y)])):
        p = np.asarray(p, float)
        parts += [rope(p[k:k + 2], cord, thread, line, seed=9 + i * 5 + k) for k in range(len(p) - 1)]
    if seal is not None:
        c = ring(size * .085, 40) + (0, -d * .4)
        parts.append(satin([(0, -d * .4 - size * .001), (0, -d * .4 + size * .001)], size * .19, thread, seal, seed=30, lift=1.9))
        del c
    if outline_first:                                                 # the shape reads at once and fills up afterwards
        parts = parts[body_n:] + parts[:body_n]
    j = Stitches.join(parts)
    return j.one_lane() if lanes == "one" else j


def tick(size, rgb, thread=.08):
    s = size
    return Stitches.join([satin([(-.42 * s, .02 * s), (-.12 * s, -.32 * s)], .2 * s, thread, rgb, seed=1), satin([(-.12 * s, -.32 * s), (.46 * s, .40 * s)], .2 * s, thread, rgb, seed=2, lift=1.2)]).one_lane()


def cross(size, rgb, thread=.08):
    s = size * .4
    return Stitches.join([satin([(-s, s), (s, -s)], .2 * size, thread, rgb, seed=1), satin([(-s, -s), (s, s)], .2 * size, thread, rgb, seed=2, lift=1.25)]).one_lane()


def leaf(length, width, rgb, vein=None, thread=.07, seed=0):
    """fishbone leaf, base at the origin, tip up"""
    out = []
    u = np.linspace(.04, .97, max(5, int(length / thread / 1.25)))
    w = width / 2 * np.sin(np.pi * u ** .8) ** .8
    for sgn in (1, -1):
        a = np.c_[np.zeros(len(u)), u * length * .93]
        b = np.c_[sgn * w, u * length * .93 + w * .75]
        out.append(_make(a, b, .05 + .03 * w, .01, thread * .66, np.asarray(rgb) * (1.0 if sgn > 0 else .86), 0, seed + sgn))
    if vein is not None:
        out.append(back([(0, -length * .06), (0, length * .92)], .32, thread * 1.2, vein, seed=seed))
    return Stitches.join(out).one_lane()


def flower(r, petal, heart, n=5, thread=.07, seed=0):
    """satin petals round a knot"""
    rng = np.random.default_rng(seed)
    out = []
    for k in range(n):
        a = 360 * k / n + rng.uniform(-6, 6)
        t = np.linspace(.18, 1, 9)[:, None]
        d = np.array([math.cos(math.radians(a)), math.sin(math.radians(a))])
        out.append(satin(t * d * r * .66, r * .60, thread, np.asarray(petal) * rng.uniform(.9, 1.08), seed=seed + k, lift=.8))
    out.append(satin([(0, -1e-4), (0, 1e-4)], r * .52, thread, heart, seed=seed + 50, lift=2.4))
    return Stitches.join(out).one_lane()


def sprig(length, stem, green, petal, heart, n=6, bend=.25, thread=.07, seed=0, bloom=True):
    """a curved stem with leaves and a flower, growing up from the origin; one thread, stem first"""
    y = np.linspace(0, 1, 40)
    path = np.c_[bend * length * np.sin(y * math.pi * .5) ** 2, y * length]
    out = [back(path, .28, thread * 1.5, stem, seed=seed)]
    for k in range(n):
        u = .14 + .70 * k / max(1, n - 1)
        i = int(u * 39)
        side = 1 if k % 2 else -1
        d = path[min(i + 1, 39)] - path[i]
        rot = math.degrees(math.atan2(d[1], d[0])) - 90 - side * 52
        out.append(leaf(length * (.26 - .08 * u), length * .11, green, None, thread, seed + k).place(path[i], rot))
    if bloom:
        out.append(flower(length * .20, petal, heart, 6, thread, seed + 90).place(path[-1]))
    return Stitches.join(out).one_lane()


def paper(size, main, line, accent, thread=.085, rows=4, top=.50, outline_first=False):
    """a page with ruled lines and a turned corner: an invoice"""
    w, h, c = size * .74, size, size * .2
    x, y = w / 2, h / 2
    parts = [fill([(-x, -y), (x, -y), (x, y - c), (x - c, y), (-x, y)], 90, thread, main, 1.9, seed=2), fill([(x - c, y), (x - c, y - c), (x, y - c)], 0, thread, np.asarray(main) * .78, None, seed=4, base=.08)]
    cord = max(.2, size * .028)
    o = close([(-x, -y), (x, -y), (x, y - c), (x - c, y), (-x, y)])
    parts += [rope(o[k:k + 2], cord, thread, line, seed=k) for k in range(len(o) - 1)]
    if outline_first:
        parts = parts[2:] + parts[:2]
    for k in range(rows):
        yy = y * top - k * h * .15
        parts.append(satin([(-x * .68, yy), (x * (.66 if k % 2 == 0 else .30), yy)], h * .055, thread, line if k else accent, seed=20 + k, lift=1.4))
    return Stitches.join(parts).one_lane()


def bubble(w, h, main, line, thread=.085):
    """a speech bubble with its tail at the lower left"""
    r, n = rrect(w, h, min(w, h) * .3, 10), 3 * 11
    pts = np.vstack([r[:n], [(-w * .30, -h / 2), (-w * .37, -h * .80), (-w * .10, -h / 2)], r[n:]])
    return Stitches.join([fill(pts, 24, thread, main, 1.9, seed=5), rope(close(pts), max(.22, w * .024), thread, line, seed=6)]).one_lane()


def eye(size, white, iris, dark, line, thread=.08):
    a = np.linspace(0, math.pi, 30)
    up = np.c_[size / 2 * np.cos(a), size * .27 * np.sin(a) ** 1.1]
    lo = np.c_[size / 2 * np.cos(a + math.pi), -size * .24 * np.sin(a) ** 1.1]
    return Stitches.join([fill(np.vstack([up, lo]), 90, thread, white, 1.8, seed=1), fill(ring(size * .2, 40), 0, thread, iris, None, seed=2, base=.06, lift=1.5), fill(ring(size * .1, 30), 90, thread, dark, None, seed=3, base=.16, lift=1.6),
                          rope(up, size * .045, thread, line, seed=4), rope(lo, size * .035, thread, line, seed=5)]).one_lane()


def house(size, wall, roof, door, line, thread=.085):
    """a small office: the company"""
    w, h = size * .8, size * .56
    parts = [fill([(-w / 2, -h), (w / 2, -h), (w / 2, 0), (-w / 2, 0)], 90, thread, wall, 1.8, seed=1), fill([(-w * .62, 0), (w * .62, 0), (0, size * .44)], 0, thread, roof, 1.6, seed=2, base=.04)]
    parts.append(fill([(-w * .11, -h), (w * .11, -h), (w * .11, -h * .42), (-w * .11, -h * .42)], 0, thread, door, None, seed=3, base=.08))
    for sx in (-1, 1):
        parts.append(fill(rrect(w * .2, w * .2, .02) + (sx * w * .3, -h * .42), 0, thread, door, None, seed=4, base=.08))
    o = [(-w / 2, 0), (-w / 2, -h), (w / 2, -h), (w / 2, 0)]
    parts += [rope(o[k:k + 2], size * .03, thread, line, seed=k) for k in range(3)] + [rope(p, size * .03, thread, line, seed=9) for p in ([(-w * .62, 0), (0, size * .44)], [(0, size * .44), (w * .62, 0)], [(-w * .62, 0), (w * .62, 0)])]
    return Stitches.join(parts).one_lane()


def sunrise(size, disc, ray, thread=.085, rays=9):
    """a rising half sun with satin rays"""
    a = np.linspace(0, math.pi, 40)
    parts = [fill(np.c_[size * .24 * np.cos(a), size * .24 * np.sin(a)], 90, thread, disc, 1.8, seed=1, lift=1.4)]
    for k in range(rays):
        t = math.pi * (k + .5) / rays
        d = np.array([math.cos(t), math.sin(t)])
        parts.append(satin([d * size * .30, d * size * (.48 if k % 2 == 0 else .41)], size * .05, thread, ray, seed=10 + k))
    return Stitches.join(parts).one_lane()


def person(size, coat, skin, line, thread=.08):
    a = np.linspace(0, math.pi, 26)
    body = np.vstack([np.c_[size * .42 * np.cos(a), -size * .5 + size * .46 * np.sin(a) ** .8]])
    return Stitches.join([fill(body, 90, thread, coat, 1.6, seed=1), rope(close(body), size * .04, thread, line, seed=2), satin([(0, size * .21), (0, size * .2101)], size * .42, thread, skin, seed=3, lift=.9)]).one_lane()


def messy(st, amount=1.0, seed=0):
    """badly sewn: uneven ends, loops that stand up, stitches missed"""
    rng = np.random.default_rng(seed)
    n = len(st)
    d = st.a - st.b
    st.a = st.a + d * rng.normal(.03, .09 * amount, (n, 1)) + rng.normal(0, .035 * amount, (n, 2))
    st.b = st.b - d * rng.normal(.03, .09 * amount, (n, 1)) + rng.normal(0, .035 * amount, (n, 2))
    st.h = st.h * np.where(rng.random(n) < .07 * amount, rng.uniform(2.2, 4.6, n), rng.uniform(.8, 1.35, n))
    st.rgb = (st.rgb * rng.uniform(.72, 1.1, (n, 1))).clip(0, 1)
    k = rng.random(n) > .035 * amount
    for key in Stitches.KEYS:
        setattr(st, key, getattr(st, key)[k])
    return st


def tangle(w, h, turns=26, seed=0, lift=.9, wild=.22):
    """a bird's nest: one long knotted path, (n, 3). `wild` is the share of loops that escape the knot"""
    from scipy.interpolate import CubicSpline
    rng = np.random.default_rng(seed)
    m = turns * 3
    core = rng.normal(0, .5, (4, 2)) * .34                             # a few knots, not one ball
    k = np.sort(rng.integers(0, 4, m))
    r = np.abs(rng.normal(0, .23, m)) + .05
    out = rng.random(m) < wild
    r = np.where(out, rng.uniform(.42, .68, m), r)
    a = np.cumsum(rng.uniform(.9, 2.9, m) * np.where(rng.random(m) < .85, 1, -1))
    c = core[k] * np.array([1.0, .8])
    x, y = c[:, 0] + r * np.cos(a), c[:, 1] + r * np.sin(a)
    z = .08 + lift * rng.random(m) * np.clip(1.15 - 1.9 * np.hypot(x, y), .06, 1)
    end = np.array([[.72, .30, .05], [.95, .12, .05]]) * np.sign(rng.normal(0, 1, (1, 3)))   # and a loose end
    p = np.vstack([np.c_[x * w, y * h, z], np.abs(end) * (w, h, 1) * (np.sign(end[:1]) * (1, 1, 0) + (0, 0, 1))])
    q = CubicSpline(np.arange(len(p)), p)(np.linspace(0, len(p) - 1, len(p) * 22))
    q[:, 2] = np.maximum(q[:, 2], .05)
    return q
