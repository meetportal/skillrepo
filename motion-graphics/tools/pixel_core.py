"""Pixel stage: build objects, light, camera, sky, particles and screen drawing; give one 270 x 480 picture per frame."""
import functools, json, math, pathlib
import numpy as np
import cv2
from scipy.ndimage import distance_transform_edt
import pixel_trace as T

W, H, PX, FPS = 270, 480, 4, 30
ROOT = pathlib.Path(__file__).resolve().parents[1]
FACE = json.loads((pathlib.Path(__file__).parent / "pixel_font.json").read_text())
V = lambda *a: np.array(a, np.float64)
clamp = lambda v, a=0.0, b=1.0: a if v < a else b if v > b else v
lerp = lambda a, b, t: a + (b - a) * t


def ease(t, a=0.0, b=1.0, how="io"):
    """Progress of time t from a to b: io soft both ends, out lands softly, in starts softly, back overshoots, hit very fast then soft."""
    t = clamp((t - a) / (b - a)) if b > a else float(t >= a)
    if how == "io":
        return t * t * (3 - 2 * t)
    if how == "out":
        return 1 - (1 - t) ** 3
    if how == "in":
        return t ** 3
    if how == "hit":
        return 1 - (1 - t) ** 6
    if how == "back":
        return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2
    return t


def held(t, at, stop=0.1):
    """Hit stop: a time that stands still for a moment after a hit at `at`."""
    return t if t < at else at if t < at + stop else t - stop


def spring(t, at, hz=5.0, damp=6.0):
    """Ringing after a hit at time `at`: 1 at the hit, then swings to 0."""
    return 0.0 if t < at else math.exp(-damp * (t - at)) * math.cos((t - at) * hz * 6.283)


def keys(t, *ks, how="io"):
    """keys(t, (time, value[, ease]), ...) with numbers or vectors."""
    if t <= ks[0][0]:
        return np.asarray(ks[0][1], float) if np.ndim(ks[0][1]) else ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if t < b[0]:
            return lerp(np.asarray(a[1], float), np.asarray(b[1], float), ease(t, a[0], b[0], b[2] if len(b) > 2 else how))
    return np.asarray(ks[-1][1], float) if np.ndim(ks[-1][1]) else ks[-1][1]


def rgb(h):
    return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)


W_AT = []


def word(i, end=False):
    """When spoken word i starts (or ends), in film seconds."""
    return W_AT[i][1 if end else 0]


def noise(t, seed=0.0):
    i = math.floor(t); f = t - i; f = f * f * (3 - 2 * f)
    r = lambda n: math.sin(n * 127.1 + seed * 311.7) * 43758.5453 % 1
    return lerp(r(i), r(i + 1), f) * 2 - 1


# ---------- turning things ----------
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def turn(yaw=0, pitch=0, roll=0): return ry(yaw) @ rx(pitch) @ rz(roll)


def along(d):
    """Rotation that takes +y to direction d."""
    d = np.asarray(d, float); d = d / (np.linalg.norm(d) + 1e-9)
    s = V(0, 0, 1) if abs(d[2]) < 0.9 else V(1, 0, 0)
    x = np.cross(d, s); x /= np.linalg.norm(x)
    return np.stack([x, d, np.cross(x, d)], 1)


# ---------- materials ----------
class Paint:
    """name -> ramp of six colours from dark to light, with a pattern. emis 0..1 makes it shine, gloss 0..1 mirrors."""
    def __init__(self):
        self.rows, self.names = [], {}

    def add(self, name, ramp, pattern="flat", scale=1.0, emis=0.0, gloss=0.0, alt=None):
        c = ramp.split() if isinstance(ramp, str) else ramp
        c = np.array([rgb(h) for h in c])
        if len(c) != 6:
            x = np.linspace(0, len(c) - 1, 6); i = np.minimum(x.astype(int), len(c) - 2); f = (x - i)[:, None]
            c = c[i] * (1 - f) + c[i + 1] * f
        r = np.zeros(24, np.float32)
        r[0], r[1], r[2], r[3], r[22] = T.PATTERNS.index(pattern), scale, emis, self.names[alt] if alt else -1, gloss
        r[4:22] = c.reshape(-1)
        if name in self.names:
            self.rows[self.names[name]] = r
        else:
            self.names[name] = len(self.rows); self.rows.append(r)
        return self

    def __getitem__(self, n):
        return self.names[n]


# ---------- letters and flat pictures as solid shapes ----------
class Atlas:
    def __init__(self):
        self.parts, self.size, self.known = [np.zeros(1, np.float32)], 1, {}

    def bitmap(self, key, grid):
        if key not in self.known:
            g = np.pad(np.asarray(grid) > 0, 1)
            b = np.kron(g, np.ones((4, 4), bool))
            d = (distance_transform_edt(~b) - distance_transform_edt(b)).astype(np.float32)
            d -= np.sign(d) * 0.5
            self.known[key] = (self.size, b.shape[1], b.shape[0], g.shape[1], g.shape[0])
            self.parts.append(d.ravel()); self.size += d.size
        return self.known[key]


ATLAS = Atlas()


def text_grid(s, gap=1, space=4):
    cols, x = [], 0
    for ch in s:
        if ch == " ":
            x += space; continue
        top, rows = FACE[ch]
        cols.append((x, top, rows)); x += len(rows[0]) + gap
    g = np.zeros((13, max(1, x - gap)), bool)
    for x0, top, rows in cols:
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c == "#":
                    g[top + j, x0 + i] = True
    return g[:13] if g[10:].any() else g[:10]


def cell_for(s, wide, dist, fov=40):
    """Size of one letter dot so that the word is `wide` picture pixels (of 270) at this distance."""
    return wide / H * 2 * dist * math.tan(math.radians(fov) / 2) / text_w(s)


def text_w(s):
    return text_grid(s).shape[1]


# ---------- solid objects ----------
class Shape:
    """A thing made of parts. Parts are placed in the thing's own space; `at`/`rot`/`size` place the thing in the world."""
    def __init__(self, name="", noise=(0, 1), seed=0, line=1.0, mask=7):
        self.p, self.lo, self.hi = [], [], []
        self.name, self.noise, self.seed, self.line, self.mask = name, noise, seed, line, mask

    def part(self, kind, mat, at, rot, sizes, reach, op=0, k=0.1, extra=()):
        r = np.zeros(22, np.float32)
        r[0], r[1], r[2], r[3] = kind, op, k, mat
        m = np.eye(3) if rot is None else rot
        r[4:13] = np.asarray(m).T.reshape(-1)
        r[13:16] = at
        r[16:16 + len(sizes)] = sizes
        self.p.append(r)
        if op in (0, 1):
            e = np.abs(np.asarray(m)) @ np.asarray(reach[0], float)
            c = np.asarray(at, float) + np.asarray(m) @ np.asarray(reach[1], float)
            self.lo.append(c - e); self.hi.append(c + e)
        return self

    def box(self, mat, at, half, r=0.03, rot=None, **o):
        return self.part(T.BOX, mat, at, rot, (*half, min(r, min(half) * 0.98)), (half, (0, 0, 0)), **o)

    def ball(self, mat, at, r, rot=None, **o):
        r = (r, r, r) if np.isscalar(r) else r
        return self.part(T.BALL, mat, at, rot, r, (r, (0, 0, 0)), **o)

    def cap(self, mat, a, b, r1, r2=None, **o):
        a, b = np.asarray(a, float), np.asarray(b, float)
        h = max(np.linalg.norm(b - a), abs(r1 - (r2 or r1)) + 1e-3); r2 = r1 if r2 is None else r2; m = max(r1, r2)
        return self.part(T.CAP, mat, a, along(b - a), (h, r1, r2), ((m, h / 2 + m, m), (0, h / 2, 0)), **o)

    def cyl(self, mat, at, r, half, edge=0.02, rot=None, **o):
        return self.part(T.CYL, mat, at, rot, (r, half, edge), ((r, half, r), (0, 0, 0)), **o)

    def ring(self, mat, at, r, thick, rot=None, **o):
        return self.part(T.RING, mat, at, rot, (r, thick), ((r + thick, thick, r + thick), (0, 0, 0)), **o)

    def cone(self, mat, at, half, r1, r2, rot=None, **o):
        m = max(r1, r2)
        return self.part(T.CONE, mat, at, rot, (half, r1, r2), ((m, half, m), (0, 0, 0)), **o)

    def flat(self, mat, key, grid, at, cell, depth, rot=None, tall=1.0, **o):
        off, w, h, gw, gh = ATLAS.bitmap(key, grid)
        hw, hh = gw * cell / 2, gh * cell * tall / 2
        return self.part(T.GLYPH, mat, at, rot, (hw, hh, depth, off, w, h), ((hw, hh, depth), (0, 0, 0)), **o)

    def word(self, mat, s, at, cell, depth, rot=None, tall=1.0, **o):
        return self.flat(mat, "t:" + s, text_grid(s), at, cell, depth, rot, tall, **o)

    def data(self):
        if not hasattr(self, "_d"):
            lo, hi = np.min(self.lo, 0), np.max(self.hi, 0)
            self._d = (np.array(self.p, np.float32), (lo + hi) / 2, np.linalg.norm(hi - lo) / 2 + self.noise[0] * 1.2, np.abs(np.stack([lo, hi])).max(0))
        return self._d


class Cam:
    """eye, target, fov = vertical angle in degrees, roll in degrees."""
    def __init__(self, eye, to, fov=40, roll=0, shift=(0, 0)):
        self.eye, self.to, self.fov, self.roll, self.shift = np.asarray(eye, float), np.asarray(to, float), fov, roll, shift
        f = self.to - self.eye; f /= np.linalg.norm(f)
        r = np.cross(V(0, 1, 0), f); r /= np.linalg.norm(r)
        r = -r
        u = np.cross(r, f)
        a = math.radians(roll); r, u = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a)
        self.f, self.r, self.u, self.t = f, r, u, math.tan(math.radians(fov) / 2)

    def row(self):
        return np.array([*self.eye, *self.r, *self.u, *self.f, self.t, *self.shift], np.float32)

    def see(self, p):
        """World points to picture x, y and distance (negative = behind)."""
        d = np.atleast_2d(np.asarray(p, float)) - self.eye
        z = d @ self.f
        q = np.maximum(z, 1e-3) * self.t
        x, y = W / 2 + self.shift[0] + (d @ self.r) / q * H / 2, H / 2 + self.shift[1] - (d @ self.u) / q * H / 2
        return np.stack([x, y, np.where(z > 0.05, np.linalg.norm(d, axis=1), -1)], 1)


def mix_cam(a, b, t):
    return Cam(lerp(a.eye, b.eye, t), lerp(a.to, b.to, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t))


# ---------- sky ----------
def puffs(rng, tones, w, h, lumps, sun=(-0.45, -0.55)):
    """One bank of clouds: heaps of balls, lit from one side, in few tones."""
    img = np.zeros((h, w), np.int8)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    bay = np.tile(T.BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    for cx, base, size in lumps:
        balls = []
        for _ in range(int(70 + size * 0.7)):
            u = rng.uniform(-1, 1)
            r = size * rng.uniform(0.05, 0.18) * (1 - 0.6 * u * u)
            balls.append((cx + u * size * 1.25, base - r * 0.5 - rng.uniform(0, 1) * size * 0.62 * (1 - u * u), r))
        balls.sort(key=lambda b: b[1])
        for x, y, r in balls:
            for ox in (-w, 0, w):
                x0, x1, y0, y1 = int(max(0, x + ox - r)), int(min(w, x + ox + r + 2)), int(max(0, y - r)), int(min(h, base, y + r + 2))
                if x0 >= x1 or y0 >= y1:
                    continue
                dx, dy = (xx[y0:y1, x0:x1] + 0.5 - x - ox) / r, (yy[y0:y1, x0:x1] + 0.5 - y) / r
                q = dx * dx + dy * dy
                v = 0.5 + dx * sun[0] * 0.75 + dy * sun[1] * 0.75 + 0.28 * (x - cx) / size * np.sign(sun[0]) - 0.62 * (yy[y0:y1, x0:x1] - base + size * 0.42) / size
                v = np.clip(v, 0, 0.999) * (len(tones))
                f = v % 1
                n = np.clip(np.floor(v) + (np.clip((f - 0.7) / 0.3, 0, 1) > bay[y0:y1, x0:x1]), 0, len(tones) - 1)
                s = img[y0:y1, x0:x1]; s[q <= 1] = n[q <= 1] + 1
    return img


@functools.lru_cache(8)
def make_sky(spec, dens):
    """spec: json text with bands, clouds, disc, stars, rays. dens: pixels per radian, so its pixels match the picture."""
    s = json.loads(spec)
    w, h = int(dens * 2 * math.pi), int(dens * 1.75)
    hor = int(h * 0.72)
    rng = np.random.default_rng(s.get("seed", 3))
    c = np.array([rgb(x) for x in s["bands"]])
    el = (hor - np.arange(h)) / dens
    v = np.clip((el - s.get("low", -0.25)) / (s.get("high", 1.0) - s.get("low", -0.25)), 0, 0.999) * (len(c) - 1)
    bay = np.tile(T.BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    i = v.astype(int)[:, None]; f = np.clip((v % 1 - 0.3) / 0.4, 0, 1)[:, None]
    img = c[np.minimum(i + (f > bay), len(c) - 1)].astype(np.float32)
    x = np.arange(w)
    if s.get("stars"):
        n = int(s["stars"] * w * h / 1000)
        for sx, sy, b in zip(rng.integers(0, w, n), (rng.random(n) ** 1.3 * hor * 0.95).astype(int), rng.random(n)):
            img[sy, sx] = rgb("#FFFFFF") if b > 0.85 else rgb("#9FB2E8") if b > 0.4 else rgb("#5B66A8")
            if b > 0.965:
                for a, e in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                    img[(sy + a) % h, (sx + e) % w] = rgb("#8FA0E0")
    if s.get("disc"):
        d = s["disc"]
        dx = ((x / dens - math.pi - d["az"] + math.pi) % (2 * math.pi) - math.pi)[None] * dens * math.cos(d["el"])
        dy = (np.arange(h) - (hor - d["el"] * dens))[:, None]
        q = np.sqrt(dx * dx + dy * dy) / (d["r"] * dens)
        for k, tone in enumerate(d.get("halo", [])):
            lim = 1 + (len(d["halo"]) - k) * d.get("step", 0.5)
            m = q + (bay - 0.5) * 0.22 < lim
            img[m] = img[m] * 0.45 + rgb(tone) * 0.55
        if d.get("rays"):
            a = np.arctan2(dy, dx)
            m = (np.sin(a * d["rays"] + 0.6 * np.sin(a * 3)) > 0.35) & (q < d.get("reach", 14)) & (bay > 0.45 + 0.5 * q / d.get("reach", 14))
            img[m] = img[m] * 0.6 + rgb(d["color"]) * 0.4
        img[q < 1] = rgb(d["color"])
        if d.get("spots"):
            sp = ((dx + d["r"] * dens * 0.3) ** 2 + (dy + d["r"] * dens * 0.15) ** 2 < (d["r"] * dens * 0.28) ** 2) | ((dx - d["r"] * dens * 0.4) ** 2 + (dy - d["r"] * dens * 0.35) ** 2 < (d["r"] * dens * 0.18) ** 2)
            img[sp & (q < 1)] = rgb(d["spots"])
    for b in s.get("clouds", []):
        n = b.get("n", 7)
        lumps = [((k + rng.uniform(0, 0.7)) * w / n, hor - b["el"] * dens + rng.uniform(-1, 1) * b.get("vary", 0.05) * dens, b["size"] * dens * rng.uniform(0.6, 1.3)) for k in range(n)]
        lumps.sort(key=lambda q: q[1])
        tones = np.array([rgb(q) for q in b["tones"]])
        m = puffs(rng, tones, w, h, lumps, tuple(b.get("sun", (-0.45, -0.55))))
        img[m > 0] = tones[m[m > 0] - 1]
    return img


# ---------- a frame ----------
class Stage:
    """Everything one frame needs. A shot function fills it."""
    def __init__(self, paint, look, t):
        self.paint, self.look, self.t = paint, look, t
        self.items, self.lights, self.parts, self.over, self.cam = [], [], [], [], None
        self.boxes, self.shake, self.tune = [], (0, 0), {}
        self.t2 = math.floor(t * 15 + 1e-6) / 15
        self.layers = []

    def layer(self, mask=None):
        """Another scene on top of this one: fill the returned stage like this one. mask(x, y) -> bool picture where it shows; without mask only its objects show, not its sky."""
        s = Stage(self.paint, self.look, self.t)
        self.layers.append((s, mask))
        return s

    def add(self, shape, at=(0, 0, 0), rot=None, size=1.0, emis=1.0, flash=0.0, mat=None, key=None, line=None, mask=None):
        """size: a number or (x, y, z) for squash. flash 0..1 turns it white. key: a word that has to be read (judged by check)."""
        if shape.p:
            self.items.append((shape, np.asarray(at, float), np.eye(3) if rot is None else rot, np.ones(3) * size, -flash if flash > 0 else emis, -1 if mat is None else self.paint[mat], shape.line if line is None else line, shape.mask if mask is None else mask))
            if key:
                self.boxes.append((key, shape, at, rot, size))
        return self

    def lamp(self, at, color, power, reach, shadow=False):
        self.lights.append([*at, *rgb(color), power, reach, float(shadow)])

    def dust(self, pts, color, size=1, glow=0.0, alpha=1.0, stretch=None, near=0.0):
        """World points as pixels. size: pixels or a world size when below 0.6. near: pull towards the eye, to show over a surface."""
        pts = np.atleast_2d(pts)
        if not len(pts):
            return
        self.parts.append((pts, color, size, glow, alpha, stretch, near))

    def _dots(self, pts, color, size, glow, alpha, stretch, near):
        q = self.cam.see(pts)
        n = len(pts)
        s = np.broadcast_to(np.asarray(size, float), (n,)).copy()
        w = np.where(s < 0.6, np.maximum(1, np.round(s / (np.maximum(q[:, 2], 0.1) * self.cam.t) * H / 2)), s)
        c = np.ones((n, 4), np.float32); c[:, :3] = [rgb(k) for k in color] if isinstance(color, (list, tuple)) and len(color) == n and n > 1 else rgb(color) if isinstance(color, str) else color
        c[:, 3] = alpha
        h = w if stretch is None else np.maximum(1, w * stretch)
        ok = (q[:, 2] > 0) & (q[:, 0] > -20) & (q[:, 0] < W + 20) & (q[:, 1] > -40) & (q[:, 1] < H + 40)
        p = np.stack([q[:, 0], q[:, 1], q[:, 2] - near, w, h], 1)[ok].astype(np.float32)
        return p, c[ok], np.broadcast_to(np.float32(glow), (n,))[ok].astype(np.float32)

    def draw(self, fn):
        """fn(canvas) paints on the finished picture, for bars and labels."""
        self.over.append(fn)

    def render(self, lut=None, raw=False):
        k, t, P, O, n = self.look, self.t, [], [], 0
        k = {**k, **self.tune}
        seen = {}
        line = np.zeros(len(self.items) + 1, np.float32)
        for j, (s, at, rot, size, emis, mat, ln, mask) in enumerate(self.items):
            pr, c, r, _ = s.data()
            if id(s) not in seen:
                seen[id(s)] = n; P.append(pr); n += len(pr)
            m = rot * size[None]
            inv = np.linalg.inv(m)
            o = np.zeros(28, np.float32)
            o[:12] = np.c_[inv, -inv @ at].reshape(-1)
            o[12], o[13:16], o[16] = size.min(), rot @ (size * c) + at, r * size.max()
            o[17], o[18], o[20], o[21], o[22], o[25], o[26], o[27] = seen[id(s)], len(pr), s.noise[0], s.noise[1], mask, emis, mat, s.seed
            O.append(o); line[j] = ln
        cam = self.cam
        cam.shift = (round(self.shake[0]), round(self.shake[1]))
        dens = H / 2 / cam.t
        dens = float(round(dens / 20) * 20)
        sky = make_sky(json.dumps(k["sky"], sort_keys=True), dens)
        key, sun = k["key"], np.asarray(k["key"]["dir"], float)
        sun = sun / np.linalg.norm(sun)
        sea = k.get("sea")
        fog = k["fog"]
        G = np.zeros(32, np.float32)
        G[31] = fog.get("reach", max(200, fog["to"]))
        G[27:30], G[30] = cam.eye, 2 * cam.t / H
        G[0], G[1], G[2], G[3], G[4:7], G[7:10], G[10], G[11:14] = t, dens, k.get("sky_yaw", 0) + t * k.get("sky_turn", 0), k["ambient"][1], rgb(k["ambient"][0]), sun, key["power"], rgb(key["color"])
        if sea:
            G[14], G[15], G[16], G[17] = sea["y"], self.paint[sea["mat"]] + 1, sea.get("scale", 0.5), sea.get("bump", 0.8)
        G[18], G[19], G[20], G[21], G[22], G[23], G[24:27] = fog["from"], fog["to"], k.get("dither", 0.7), k.get("contact", 0.5), k.get("tint", 0.62), fog.get("most", 1), rgb(fog["color"])
        L = np.array(self.lights, np.float32) if self.lights else np.zeros((0, 9), np.float32)
        A = np.concatenate(ATLAS.parts)
        O = np.array(O, np.float32) if O else np.zeros((0, 28), np.float32)
        P = np.concatenate(P) if P else np.zeros((1, 22), np.float32)
        col, dep, own, prm, glo, nor = T.trace(O, P, A, np.array(self.paint.rows, np.float32), L, G, sky, cam.row(), W, H)
        side = np.sign([sun @ cam.r, sun @ cam.u]).astype(int)
        col = T.edges(col, dep, own, prm, glo, nor, line, np.zeros((1, 1), np.float32), rgb(k.get("ink", "#120B24")), rgb(k.get("rim", "#FFE9C0")), np.float32(k.get("rim_power", 0.6)), int(side[0]), int(side[1]))
        for a in self.parts:
            T.dots(col, dep, glo, *self._dots(*a))
        b = k.get("bloom", 0.5)
        if b:
            src = col * np.minimum(glo, 1)[..., None]
            g = cv2.GaussianBlur(src, (0, 0), 3) * 0.55 + cv2.GaussianBlur(src, (0, 0), 11) * 0.6
            q = np.tile(T.BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W, None]
            g = np.floor(g * 9 + q * 0.8) / 9
            col = col + g * b * (1 - 0.6 * col)
        if k.get("grade"):
            gain, lift = k["grade"]
            col = col * rgb(gain) * 1.0 + rgb(lift) * (1 - col)
        flash = k.get("flash", 0)
        if flash:
            col = col + (rgb(k.get("flash_color", "#FFFFFF")) - col) * flash
        self.depth, self.owner = dep, own
        for s, m in self.layers:
            s.shake = self.shake if m is not None else (0, 0)
            im = s.render(raw=True)
            yy, xx = np.mgrid[0:H, 0:W]
            if m is None:
                q = s.owner >= 0
                q |= cv2.dilate(q.astype(np.uint8), np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)) > 0
            else:
                q = m(xx, yy)
            col[q] = im[q]
        col = np.clip(col, 0, 1).astype(np.float32)
        if raw:
            return col
        img = T.snap(col, lut) if lut is not None else (col * 255 + 0.5).astype(np.uint8)
        c = Canvas(img)
        for fn in self.over:
            fn(c)
        return c.img

    def word_boxes(self):
        """Where the marked words stand in the picture, in final pixels: name, x0, y0, x1, y1."""
        out = [b for s, _ in self.layers for b in s.word_boxes()]
        for key, s, at, rot, size in self.boxes:
            c = []
            for r, lo, hi in zip(s.p, s.lo, s.hi):
                if r[0] == T.GLYPH:
                    edge = np.array([r[16], r[17], 0]) * 2 / np.array([r[20] / 4, r[21] / 4, 1])
                    lo, hi = lo + edge, hi - edge
                elif any(q[0] == T.GLYPH for q in s.p):
                    continue
                for i in range(8):
                    c.append([(lo, hi)[i >> a & 1][a] for a in range(3)])
            w = (np.eye(3) if rot is None else rot) @ (np.array(c) * size).T
            p = self.cam.see(w.T + at)
            out.append((key, *(p[:, :2].min(0) * PX), *(p[:, :2].max(0) * PX)))
        return out


# ---------- drawing on the screen ----------
class Canvas:
    def __init__(self, img):
        self.img = img

    def rect(self, x, y, w, h, c):
        x, y, w, h = int(round(x)), int(round(y)), int(round(w)), int(round(h))
        if w > 0 and h > 0:
            self.img[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = (rgb(c) * 255).astype(np.uint8)

    def mask(self, m, x, y, c):
        x, y = int(round(x)), int(round(y))
        h, w = m.shape
        x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
        if x0 < x1 and y0 < y1:
            col = c if isinstance(c, np.ndarray) and c.ndim == 3 else None
            s = m[y0 - y:y1 - y, x0 - x:x1 - x]
            v = self.img[y0:y1, x0:x1]
            v[s] = col[y0 - y:y1 - y, x0 - x:x1 - x][s] if col is not None else (rgb(c) * 255).astype(np.uint8)

    def text(self, s, x, y, c="#FFFFFF", k=1, tall=None, centre=True, ink="#120B24", shade=None, depth=1):
        """Letters of k pixels per dot with outline, a darker lower half (shade) and a solid drop of `depth` dots."""
        m = np.kron(text_grid(s), np.ones((tall or k, k), bool))
        h, w = m.shape
        if centre:
            x -= w / 2
        if ink:
            p = np.pad(m, ((k, k + depth * k), (k, k)))
            o = cv2.dilate(p.astype(np.uint8), np.ones((2 * k + 1, 2 * k + 1), np.uint8)) > 0
            for d in range(1, depth * k + 1):
                o |= np.roll(o, 1, 0)
            self.mask(o, x - k, y - k, ink)
        self.mask(m, x, y, c)
        if shade:
            q = m.copy(); q[:h // 2] = False
            self.mask(q, x, y, shade)
        return w, h

    def panel(self, x, y, w, h, fill, edge="#120B24", hi=None):
        self.rect(x, y + 1, w, h - 2, edge); self.rect(x + 1, y, w - 2, h, edge)
        self.rect(x + 2, y + 2, w - 4, h - 4, fill)
        if hi:
            self.rect(x + 2, y + 2, w - 4, 1, hi)


# ---------- palette ----------
def palette_lut(images, n=80, size=32, keep=()):
    """One fixed set of colours for a place, taken from sample pictures; returns a colour cube."""
    px = np.concatenate([i.reshape(-1, 3)[::7] for i in images]).astype(np.float32) / 255
    lab = cv2.cvtColor(px[None], cv2.COLOR_RGB2LAB)[0]
    q = np.unique((px * 40).astype(int), axis=0, return_index=True, return_counts=True)
    pick, cnt = q[1], q[2]
    pool = np.repeat(lab[pick], np.clip((cnt ** 0.45).astype(int), 1, 30), 0)
    cv2.setRNGSeed(7)
    _, _, cen = cv2.kmeans(pool, n, None, (3, 40, 0.1), 2, cv2.KMEANS_PP_CENTERS)
    if keep:
        cen = np.r_[cen, cv2.cvtColor(np.array([rgb(k) for k in keep])[None], cv2.COLOR_RGB2LAB)[0]]
    g = np.linspace(0, 1, size + 1, dtype=np.float32)
    cube = np.stack(np.meshgrid(g, g, g, indexing="ij"), -1).reshape(-1, 3)
    cl = cv2.cvtColor(cube[None], cv2.COLOR_RGB2LAB)[0]
    from scipy.spatial import cKDTree
    i = cKDTree(cen).query(cl)[1]
    pal = cv2.cvtColor(cen[None].astype(np.float32), cv2.COLOR_LAB2RGB)[0]
    return (np.clip(pal[i], 0, 1) * 255 + 0.5).astype(np.uint8).reshape(size + 1, size + 1, size + 1, 3)


def big(img):
    return np.repeat(np.repeat(img, PX, 0), PX, 1)
