"""The acts every film can use. A film's own acts go into reels/<id>/acts.py: subclass Act and list them in ACTS = {"name": Class}."""
import math

import numpy as np

import stage_mesh as sm
from stage_core import Act, clamp, drop, ease, ramp, spring
from stage_kit import R, Rv, S, STAND, T, envelope_face, fit

WARM = np.array([1.0, 0.50, 0.15])


def many(pos, rot=None, scale=None):
    """n objects: positions (n, 3), turns (n, 3, 3), sizes (n,) or (n, 3)"""
    pos = np.asarray(pos, float)
    m = np.zeros((len(pos), 4, 4))
    r = np.repeat(np.eye(3)[None], len(pos), 0) if rot is None else np.asarray(rot)
    if scale is not None:
        s = np.asarray(scale, float)
        r = r * (s[:, None, None] if s.ndim == 1 else s[:, None, :])
    m[:, :3, :3], m[:, :3, 3], m[:, 3, 3] = r, pos, 1
    return m


class Bulbs:
    """a row of glowing bulbs that can chase, fill up and dim"""

    def __init__(self, K, pts, r=0.06, color=WARM, power=9.0):
        self.K, self.n, self.pts, self.c, self.p = K, len(pts), np.asarray(pts, float), np.asarray(color), power
        self.ids = K.add(sm.ball(r, 8), K.mat((0.9, 0.6, 0.3), type="bulb"), n=max(self.n, 2), shadow=False, key=f"bulb{r}")[:self.n]
        self.k = np.arange(self.n)

    def set(self, t, level=1.0, M=None, chase=0.0, fill=1.0, color=None, speed=7.0):
        p = self.pts if M is None else self.pts @ M[:3, :3].T + M[:3, 3]
        self.K.put(self.ids, many(p))
        g = np.full(self.n, 1.0)
        if chase:
            g = 1 - chase * (0.5 - 0.5 * np.cos(2 * np.pi * (self.k / 3 - t * speed / 3)))
        g = g * np.clip(fill * self.n - self.k, 0, 1)
        self.K.glow(self.ids, (0.03 + g[:, None] * level) * self.p * (self.c if color is None else np.asarray(color)))


def floor_paint(K, s):
    return K.mat(tuple(s.get("floor", [0.10, 0.042, 0.022])), rough=s.get("floor_rough", 0.30), coat=0.55, type="floor", tex=s.get("floor_scan", "herringbone_parquet"), scale=s.get("floor_scale", 2.2), bump=0.5)


class Theatre(Act):
    """velvet, arches with bulbs, a lacquered floor and the hall. Leaves holes in the floor for every `trap`."""

    def build(self, K):
        super().build(K)
        s = self.s
        fl = floor_paint(K, s)
        x0, x1, y0, y1 = -9, 9, s.get("front", -4.2), 7
        holes = [a.hole() for a in self.f.acts if hasattr(a, "hole")]
        xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]})
        for a, b in zip(xs, xs[1:]):
            ys = [(y0, y1)]
            for h in holes:
                if h[0] <= a and h[1] >= b:
                    ys = [(y0, h[2]), (h[3], y1)]
            for c, d in ys:
                K.fix(sm.mesh([(a, c, 0), (b, c, 0), (b, d, 0), (a, d, 0)], [(0, 1, 2), (0, 2, 3)], [(0, 0, 1)] * 4), fl)
        K.fix(sm.box(18, 0.25, 1.1, 0.04), K.mat(s.get("apron", "maroon")), T(0, y0 - 0.1, -0.56))
        K.fix(sm.box(18, 0.34, 0.09, 0.03), K.mat("brass"), T(0, y0 - 0.1, 0.0))
        K.fix(sm.mesh([(-14, -26, 0), (14, -26, 0), (14, y0, 0), (-14, y0, 0)], [(0, 1, 2), (0, 2, 3)], [(0, 0, 1)] * 4), K.mat((0.05, 0.012, 0.016), rough=0.9, tex="fabric_pattern_07", scale=0.8, bump=0.6), T(0, 0, -1.1))
        v = K.mat(tuple(s.get("curtain", [0.008, 0.11, 0.13])), rough=0.75, sheen=1.0, type="velvet", tex="velour_velvet", scale=0.7, bump=0.35)
        self.cur = [K.fix(sm.curtain(15, 9.5, 34, 0.17, 3), v, T(0, 4.9, 0))]
        for k, sx in enumerate((-1, 1)):
            self.cur.append(K.fix(sm.curtain(3.6, 9.5, 12, 0.2, 5 + k, 0.5), v, T(sx * 4.4, 3.0, 0)))
            self.cur.append(K.fix(sm.curtain(4.2, 9.5, 14, 0.2, 9 + k, 0.35), v, T(sx * 5.6, 0.2, 0)))
        tr = K.mat("gold")
        for q, (y, hw, h) in enumerate(s.get("arches", [(2.3, 2.15, 5.9), (3.5, 2.75, 7.0), (4.45, 3.4, 8.2)])):
            col = K.mat(s.get("arch", "marigold")) if q % 2 == 0 else K.mat(s.get("arch2", "maroon"))
            p = sm.arch(hw, h)
            K.fix(sm.band(p, 0.42, 0.34, 0.03), col, T(0, y, 0))
            for d in (-0.2, 0.2):
                K.fix(sm.tube(sm.arch(hw + d, h + d), 0.028, 8), tr, T(0, y - 0.17, 0))
            pts, _ = sm.along(p, 0.30)
            setattr(self, f"b{q}", Bulbs(K, pts + [0, y - 0.19, 0], 0.062, s.get("bulbs", WARM), 8.0))
        self.nb = q + 1
        # lamps overhead that can be seen
        bar = K.mat("iron")
        for y in (-3.2, 1.2):
            K.fix(sm.tube([(x, 0, 0) for x in np.linspace(-6, 6, 8)], 0.05, 10), bar, T(0, y, 7.6))
        can = sm.lathe([(0, 0.24), (0.1, 0.24), (0.17, 0.1), (0.19, -0.2), (0.165, -0.2), (0.15, -0.12), (0, -0.12)], 24)
        lens = sm.lathe([(0, 0), (0.15, 0)], 24)
        lens = {**lens, "nrm": np.tile([0, 0, -1.0], (len(lens["pos"]), 1))}
        for y in (-3.2, 1.2):
            for x in np.linspace(-4.5, 4.5, 7):
                a = R(-28 if y < 0 else 22, x * -3, 0)
                K.fix(can, bar, T(x, y, 7.3) @ a, key="can")
                K.fix(lens, K.mat((0.5, 0.4, 0.3), glow=(5, 3.6, 2.0)), T(x, y, 7.3) @ a @ T(0, 0, -0.121), shadow=False, key="lens")
        # the hall behind the audience: dark wall, balcony lamps, strings of small lights
        K.fix(sm.box(28, 0.3, 12, 0.02), K.mat(tuple(s.get("hall", [0.05, 0.016, 0.02])), rough=0.9), T(0, -22, 4.5))
        rng = np.random.default_rng(4)
        p = []
        for k in range(9):
            y = -7.5 - k * 1.6
            x = np.linspace(-9, 9, 40)
            p.append(np.stack([x + rng.uniform(-0.1, 0.1, 40), np.full(40, y), 6.6 - 0.9 * np.sin((x / 9 * 1.5 + k * 0.37) * np.pi) ** 2 + rng.uniform(-0.05, 0.05, 40)], -1))
        self.hall = Bulbs(K, np.concatenate(p), 0.035, s.get("hall_lights", WARM), 10.0)
        pts = [(x, -21.7, z) for z in (1.2, 3.8) for x in np.linspace(-9, 9, 13)]
        self.wall = Bulbs(K, pts, 0.12, s.get("hall_lights", WARM), 6.0)
        self.foot = Bulbs(K, [(x, y0 + 0.02, 0.10) for x in np.linspace(-4.5, 4.5, 19)], 0.07, s.get("bulbs", WARM), 7.0)

    def pose(self, t):
        lv = self.f.lamp("bulbs", t)
        for q in range(self.nb):
            getattr(self, f"b{q}").set(t + q * 0.13, lv, chase=0.72, speed=self.s.get("chase", 5.0))
        h = self.f.lamp("hall", t)
        self.hall.set(t, h)
        self.wall.set(t, h)
        self.foot.set(t, lv * 0.8)
        for i in self.cur:
            self.K.par(i, (0.012, 0, 0, 0))


class Cast:
    """envelopes with eyes. place() puts number i; eyes follow a gaze and blink on their own"""
    EY = sm.ball(1.0, 14)

    def __init__(self, K, n, w=0.8, paper="paper", prints=None, tint=None, ink=(0.02, 0.015, 0.015), eyes=True, key=""):
        self.K, self.n, self.w, self.h = K, n, w, w * 0.68
        self.body = []
        for i in range(n):
            m = K.mat(paper, print=None if prints is None else prints[i % len(prints)])
            if tint is not None:
                m["base"] = tuple(tint[i % len(tint)])
            self.body.append(K.add(sm.envelope(w, self.h, w * 0.06), m, key=f"env{w}{key}"))
        self.body = np.array(self.body)
        self.eyes = eyes
        if eyes:
            e = K.mat("white", rough=0.15, coat=1.0)
            d = K.mat(ink, rough=0.08, coat=1.0)
            self.wh = K.add(self.EY, e, n=2 * n, key="eyeball")
            self.pu = K.add(self.EY, d, n=2 * n, key="eyeball")
            if n * 2 == 1:
                self.wh, self.pu = np.array([self.wh]), np.array([self.pu])
        self.rng = np.random.default_rng(7)
        self.bl = self.rng.uniform(0, 3, n)

    def place(self, i, M, t, look=(0, 0), wide=1.0, squash=1.0, bend=0.0, shut=0.0, flip=False):
        """M: where the middle of the envelope is, standing and facing -y; look: sideways and up, -1 to 1; wide: 0.4 squint to 1.4 shock"""
        q = math.sqrt(max(squash, 0.05))
        B = M @ STAND @ S(1 / q, squash, 1 / q)
        self.K.put(self.body[i], B)
        self.K.par(self.body[i], (bend, 0, 0, 0))
        if not self.eyes:
            return
        b = (t + self.bl[i]) % 3.1
        lid = 0.12 if b < 0.09 else 1.0
        lid = lid * (1 - shut) + 0.10 * shut
        w = self.w
        for k, sx in enumerate((-1, 1)):
            c = B @ T(sx * 0.155 * w, 0.075 * w, 0.050 * w)
            self.K.put(self.wh[2 * i + k], c @ S(0.082 * w, 0.105 * w * lid * wide, 0.035 * w))
            self.K.put(self.pu[2 * i + k], c @ T(0.033 * w * clamp(look[0], -1, 1), 0.045 * w * clamp(look[1], -1, 1) * lid, 0.020 * w) @ S(0.046 * w, 0.058 * w * min(lid * 1.3, 1), 0.022 * w))

    def hide(self, i):
        ids = [self.body[i]]
        if self.eyes:
            ids += [*self.wh[2 * i:2 * i + 2], *self.pu[2 * i:2 * i + 2]]
        self.K.hide(np.array(ids))


class Audience(Act):
    """rows of envelopes in the hall. mood: [{"at", "do": calm | duck | jump | gasp, "secs"}]; look: [{"at", "to": [x, z]}]"""

    def build(self, K):
        super().build(K)
        r, n = self.s.get("rows", 3), self.s.get("seats", 9)
        rng = np.random.default_rng(self.s.get("seed", 2))
        self.p = np.array([[(k - (n - 1) / 2) * 0.98 + (j % 2) * 0.49 + rng.uniform(-0.06, 0.06), self.s.get("front", -5.6) - j * 1.05, self.s.get("z", -0.62) + 0.20 * j] for j in range(r) for k in range(n)])
        self.k = rng.uniform(0, 1, len(self.p))
        t = self.s.get("tints", [[0.78, 0.66, 0.46], [0.80, 0.74, 0.62], [0.72, 0.42, 0.20], [0.30, 0.50, 0.48], [0.76, 0.55, 0.42]])
        self.c = Cast(K, len(self.p), 0.86, tint=[t[int(x * 997) % len(t)] for x in self.k], key="aud")
        seat = sm.box(0.8, 0.16, 0.62, 0.07)
        for x, y, z in self.p:
            K.fix(seat, K.mat(self.s.get("seat", "maroon"), rough=0.6), T(x, y - 0.17, z - 0.42), key="seat")
        self.mood = sorted([(self.f.t(m["at"]), m["do"], m.get("secs", 1.0)) for m in self.s.get("mood", [])])

    def plan(self):
        for a, d, s in self.mood:
            if d != "calm":
                self.event(a, "crowd_" + d, secs=s)

    def pose(self, t):
        d, a, secs = "calm", 0, 1
        for m in self.mood:
            if t >= m[0]:
                a, d, secs = m
        for i, (p, k) in enumerate(zip(self.p, self.k)):
            z, lean, wide, sq = 0.02 * math.sin(t * 1.9 + k * 40), 4 * math.sin(t * 1.1 + k * 30), 1.0, 1.0
            u = t - a - k * 0.14
            if d == "duck" and u > 0:
                q = ramp(u, 0, 0.16, "out") * (1 - ramp(u, secs, 0.5))
                z -= 0.36 * q
                sq, wide = 1 - 0.18 * q, 1 + 0.35 * q
            elif d == "gasp" and u > 0:
                q = ramp(u, 0, 0.12, "out") * (1 - ramp(u, secs, 0.4))
                z += 0.10 * q
                wide = 1 + 0.45 * q
                lean -= 8 * q
            elif d == "jump" and 0 < u < secs:
                f = 0.42 + 0.08 * k
                x = (u % f) / f
                z += 0.42 * 4 * x * (1 - x) * min(1, (secs - u) * 2)
                sq = 1 + 0.13 * math.sin(x * 2 * math.pi - 0.9)
                lean += 10 * math.sin(u * 7 + k * 9)
            self.c.place(i, T(*p) @ T(0, 0, z) @ R(0, lean, 180 + 6 * (k - 0.5)), t, (0.5 * (-p[0] / 4), 0.5), wide, sq)


class Host(Act):
    """A machine with one eye that runs the show.
    look [{"at", "to": point | "camera" | act}], lids [{"at", "open", "low"}], sign [{"at", "text", "tone": name|bad|good}], lean [{"at", "deg", "nod"}], jaw follows the voice."""
    EYE, RE = np.array([0, -0.12, 2.80]), 0.80

    def build(self, K):
        super().build(K)
        s = self.s
        body, trim, face = K.mat(s.get("body", "marigold")), K.mat("brass"), K.mat(s.get("face", "cream"))
        dark = K.mat((0.006, 0.004, 0.004), rough=0.9)
        A = self.A = []
        def part(m, mat, M=None, **k):
            i = K.add(m, mat, **k)
            A.append((i, np.eye(4) if M is None else M))
            return i
        self.part = part
        part(sm.box(2.36, 1.30, 1.66, 0.17, 6), body, T(0, 0, 1.13))
        part(sm.box(2.56, 1.46, 0.22, 0.07, 4), K.mat(s.get("foot", "teal")), T(0, 0, 0.13))
        part(sm.box(2.46, 1.38, 0.055, 0.025), trim, T(0, 0, 0.27))
        part(sm.box(2.0, 0.08, 1.36, 0.035, 4), face, T(0, -0.645, 1.12))
        for z in (0.44, 1.80):
            part(sm.box(2.06, 0.05, 0.035, 0.012), trim, T(0, -0.68, z), key="trim")
        self.grille = part(sm.box(1.46, 0.05, 0.36, 0.02, 2, "-y"), K.mat((0.06, 0.04, 0.03), rough=0.5, type="grille", glow=(9, 3.6, 0.7)), T(0, -0.675, 1.57))
        for x in (-0.85, 0.85):
            part(sm.lathe([(0, 0.05), (0.075, 0.045), (0.085, 0.0)], 24), trim, T(x, -0.685, 1.57) @ R(90))
        self.pilot = [part(sm.ball(0.055, 12), K.mat((0.4, 0.05, 0.03), type="bulb"), T(x, -0.72, 1.57), key="pilot") for x in (-0.85, 0.85)]
        # mouth: a slot with rollers; the lower lip drops when it speaks
        part(sm.box(1.60, 0.06, 0.52, 0.02), dark, T(0, -0.665, 0.88))
        self.throat = part(sm.box(1.44, 0.012, 0.36, 0.002), K.mat((0.02, 0.004, 0.002), rough=0.8, glow=(0.8, 0.1, 0.03)), T(0, -0.70, 0.86))
        self.rolls = [part(sm.lathe([(0, -0.7)] + [(0.05 + 0.012 * (k % 2), -0.7 + k * 1.4 / 40) for k in range(41)] + [(0, 0.7)], 14, 10), K.mat("steel"), np.eye(4), key="roll") for _ in range(2)]
        part(sm.box(1.66, 0.13, 0.085, 0.035, 4), trim, T(0, -0.70, 1.12))
        self.lip = part(sm.box(1.66, 0.13, 0.13, 0.045, 4), trim)
        self.chin = part(sm.box(1.60, 0.055, 0.40, 0.02), face)
        for x in (-0.815, 0.815):
            part(sm.box(0.07, 0.11, 0.56, 0.03, 4), trim, T(x, -0.70, 0.88), key="cheek")
        # bow tie
        bow = sm.lathe([(0, 0.0), (0.05, 0.02), (0.10, 0.10), (0.17, 0.26), (0.185, 0.36), (0.15, 0.40), (0, 0.38)], 28)
        vel = K.mat(tuple(s.get("bow", [0.42, 0.012, 0.03])), rough=0.7, sheen=1.0, tex="velour_velvet", scale=0.5, bump=0.4)
        for sx in (-1, 1):
            part(bow, vel, T(0, -0.70, 2.02) @ R(0, sx * 90, 0) @ S(1.0, 0.55, 1), key="bow")
        part(sm.box(0.15, 0.17, 0.17, 0.05), vel, T(0, -0.72, 2.02))
        # head
        E = T(*self.EYE)
        part(sm.lathe([(0.45, 1.90), (0.62, 1.96), (0.66, 2.04), (0.58, 2.14), (0.50, 2.2), (0.48, 2.5)], 56), trim, T(0, -0.05, 0))
        back = part(sm.lathe([(0, -0.95), (0.55, -0.86), (0.86, -0.55), (0.985, -0.18), (0.985, -0.02), (0.93, 0.02), (0.90, -0.04)], 72), body, E @ R(90) )
        part(sm.lathe([(0.90, -0.07), (0.985, -0.07), (1.02, -0.03), (1.02, 0.03), (0.985, 0.07), (0.92, 0.07), (0.90, 0.03)], 80), trim, E @ R(90))
        for sx in (-1, 1):
            part(sm.lathe([(0, 0.17), (0.10, 0.165), (0.17, 0.12), (0.20, 0.0), (0.24, 0.0), (0.24, -0.12), (0, -0.12)], 36), trim, E @ T(sx * 1.03, 0, 0) @ R(0, sx * 90, 0), key="ear")
        self.eye = part(sm.ball(1.0, 56), K.mat((0.8, 0.75, 0.65), type="eye", glow=tuple(s.get("iris", [0.9, 0.42, 0.05]))))
        lid = K.mat(s.get("lid", s.get("body", "marigold")), rough=0.42, coat=0.45)
        self.up, self.lo = part(sm.shell(0.825, 0.055), lid), part(sm.shell(0.825, 0.045), lid)
        self.rim = [part(sm.lathe([(0.82, 0.012), (0.89, 0.016), (0.90, -0.006), (0.885, -0.02), (0.82, -0.016)], 80), trim, key="rim") for _ in range(2)]
        self.brow = part(sm.box(0.92, 0.10, 0.12, 0.05, 4), K.mat(s.get("brow", "maroon")))
        # hat: a three-sided sign that turns
        self.HZ, self.HI = 4.68, 0.40
        for sx in (-1, 1):
            part(sm.tube([(sx * 1.12, -0.1, 2.85), (sx * 1.36, -0.05, 3.2), (sx * 1.46, 0, 3.9), (sx * 1.46, 0, 4.68)], 0.045, 12), trim)
            part(sm.lathe([(0, 0.1), (0.13, 0.09), (0.16, 0.0), (0.16, -0.06), (0, -0.06)], 32), trim, T(sx * 1.44, 0, self.HZ) @ R(0, sx * 90, 0), key="axle")
        self.signs = s.get("sign", [{"at": 0, "text": ["SPAM", "FILTER"], "tone": "name"}])
        tones = {"name": ("teal", (0.95, 0.80, 0.50), (3.2, 2.0, 0.75)), "bad": ("red", (0.95, 0.85, 0.7), (5.0, 3.2, 2.2)), "good": ("green", (0.9, 0.95, 0.75), (3.4, 4.2, 1.7))}
        self.hat = []
        for q in self.signs:
            pl, ink, glow = tones[q.get("tone", "name")]
            row = q["text"] if isinstance(q["text"], list) else [q["text"]]
            it = [(K.add(sm.box(2.66, 0.07, 1.34, 0.03), K.mat(pl), key="hp" + pl), T(0, -self.HI, 0))]
            H = 1.02 if len(row) == 1 else 0.50
            lets = []
            for j, tx in enumerate(row if q["text"] else []):      # "" is a sign with bulbs only, for shots that would cut a word
                L, w = K.text(tx, H, K.mat(ink, rough=0.4, glow=(1, 1, 1)), K.mat("gold"), 0.10, 0.018, s.get("font", "lilita"), 0.05, 2.30)
                hh = L[0]["h"]
                z = -hh / 2 if len(row) == 1 else (0.045 if j == 0 else -0.045 - hh)
                for l in L:
                    M = T(l["x"], -self.HI - 0.075, z)
                    it += [(l["face"], M), (l["side"], M)]
                    lets.append(l["face"])
            b = [(x, -self.HI - 0.05, z) for x in np.linspace(-1.27, 1.27, 13) for z in (-0.61, 0.61)] + [(x, -self.HI - 0.05, z) for x in (-1.27, 1.27) for z in np.linspace(-0.4, 0.4, 4)]
            if not q["text"]:                                              # no word: a panel full of lamps
                b += [(x, -self.HI - 0.05, z) for z in (-0.36, -0.12, 0.12, 0.36) for x in np.linspace(-1.06, 1.06, 11)]
            self.hat.append(dict(items=it, faces=np.array(lets, int), glow=np.array(glow), bulbs=Bulbs(K, b, 0.036, WARM if q.get("tone") != "good" else (0.75, 1.0, 0.3), 8), at=self.f.t(q["at"])))
        cap = sm.mesh([(0, -self.HI * 1.0, y) for y in (0,)] * 3, [(0, 1, 2)], [(1, 0, 0)] * 3)
        a = np.radians([90, 210, 330])
        rr = self.HI * 2
        pr = np.stack([np.zeros(3), rr * np.cos(a), rr * np.sin(a)], -1)
        self.caps = [K.add(sm.smooth(np.concatenate([pr, pr + [0.05, 0, 0]]), np.array([(2, 1, 0), (3, 4, 5), (0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4), (2, 0, 3), (2, 3, 5)])), trim, key="hcap") for _ in range(2)]
        self.keys = {k: sorted([{**q, "t": self.f.t(q["at"])} for q in s.get(k, d)], key=lambda q: q["t"]) for k, d in (("look", [{"at": 0, "to": "camera"}]), ("lids", [{"at": 0, "open": 0.8}]), ("lean", [{"at": 0, "deg": 0}]))}

    def plan(self):
        for q, d in zip(self.hat[1:], self.signs[1:]):
            if d["text"]:
                self.event(q["at"], "sign", shake=0.35)
        for k, q in enumerate(self.signs):
            a, b = self.hat[k]["at"] + (0.15 if k else 0), self.hat[k + 1]["at"] - 0.15 if k + 1 < len(self.hat) else self.f.duration
            if q["text"]:
                p = np.array(self.s.get("pos", [0, 0.6, 0]), float) + [0, -0.5, self.HZ]
                self.word(" ".join(q["text"]) if isinstance(q["text"], list) else q["text"], [p + [x, 0, z] for x in (-1.15, 1.15) for z in (-0.5, 0.5)], a, min(b, a + 1.3))
        for k in self.keys["lids"][1:]:
            self.event(k["t"], "lid", 0.5)

    def key(self, name, k, t, d=0.0, secs=0.22, how="soft"):
        v = None
        for q in self.keys[name]:
            if k not in q:
                continue
            if v is None:
                v = float(q[k])
            elif t >= q["t"]:
                v += (float(q[k]) - v) * ramp(t, q["t"], q.get("secs", secs), how)
        return d if v is None else v

    def base_m(self, t):
        talk = self.f.voice(t) if self.s.get("talks", True) else 0
        g = self.key("lean", "deg", t, 0, 0.45)
        n = self.key("lean", "nod", t, 0, 0.45)
        y = self.key("lean", "turn", t, 0, 0.5)
        return T(*self.s.get("pos", [0, 0.6, 0])) @ T(0, 0, self.key("lean", "up", t, 0, 0.5)) @ R(0, 0, self.s.get("yaw", 0) + y) @ R(n + 0.5 * math.sin(t * 1.7), g + 0.6 * math.sin(t * 1.3), 0) @ S(1 - 0.004 * talk, 1, 1 + 0.008 * talk)

    def where(self, t, part=None):
        p = {"eye": self.EYE + [0, -0.8, 0], "sign": [0, -0.4, self.HZ if hasattr(self, "HZ") else 4.5], "mouth": [0, -0.7, 0.9], None: [0, 0, 0]}[part]
        return (self.base_m(t) @ np.append(p, 1.0))[:3]

    def gaze(self, t, B):
        c = (B @ np.append(self.EYE, 1))[:3]
        v = None
        for q in self.keys["look"]:
            p = self.f.camera(t)["at"] if q["to"] == "camera" else self.f.point(q["to"], t)
            d = np.linalg.inv(B[:3, :3]) @ (p - c)
            d = d / max(-d[1], np.linalg.norm(d) * 0.35)
            g = np.clip(d[[0, 2]], -0.62, 0.62)
            if v is None:
                v = g
            elif t >= q["t"]:
                v = v + (g - v) * ramp(t, q["t"], q.get("secs", 0.12), "out")
        return v + 0.012 * np.array([math.sin(t * 5.1) * math.sin(t * 1.3), math.sin(t * 4.3 + 1) * math.sin(t * 0.9)])

    def pose(self, t):
        K, B = self.K, self.base_m(t)
        for i, M in self.A:
            K.put(i, B @ M)
        v = self.f.voice(t) if self.s.get("talks", True) else 0
        lv = self.f.lamp("host", t)
        K.par(self.grille, (v, 1, 0, 0))
        K.glow(self.grille, np.array(self.s.get("voice", [9, 3.4, 0.6])) * lv)
        j = 0.03 + 0.20 * v + 0.16 * self.key("lids", "jaw", t)
        K.put(self.lip, B @ T(0, -0.70, 0.98 - j))
        K.put(self.chin, B @ T(0, -0.685, 0.98 - j - 0.24))
        sp = t * 240 * self.f.lamp("rollers", t)
        for k, i in enumerate(self.rolls):
            K.put(i, B @ T(0, -0.74, 1.03 - 0.115 * k) @ R(sp * (1 - 2 * k), 0, 0) @ R(0, 90, 0) @ S(0.9, 0.9, 1))
        K.glow(self.throat, np.array([1.6, 0.22, 0.05]) * (0.25 + 1.2 * v) * lv)
        for k, i in enumerate(self.pilot):
            K.glow(i, (np.array([7, 0.5, 0.2]) if k == 0 else np.array([0.5, 6, 1.0])) * (0.10 + 0.9 * (self.f.lamp("bad", t) if k == 0 else self.f.lamp("good", t))))
        E = B @ T(*self.EYE)
        K.put(self.eye, E @ S(self.RE))
        g = self.gaze(t, B)
        op = self.key("lids", "open", t, 0.8, 0.13)
        for a in np.arange(1.1, 60, 2.9) + 0.35 * np.sin(np.arange(1.1, 60, 2.9) * 5):      # blinks
            if 0 <= t - a < 0.16 and self.s.get("blink", True) and op > 0.35:
                op *= abs((t - a) / 0.08 - 1)
        low = self.key("lids", "low", t, 0.75, 0.13)
        K.par(self.eye, (g[0], g[1], self.key("lids", "pupil", t, 1.0, 0.2) * (1 + 0.05 * v), lv))
        a = 4 - 66 * op + 10 * g[1] * -1
        b = 4 + 48 * low
        tilt = self.key("lids", "tilt", t, 0, 0.2)
        K.put(self.up, E @ R(0, tilt, 0) @ R(a, 0, 0))
        K.put(self.lo, E @ R(b, 0, 0) @ R(0, 180, 0))
        K.put(self.rim[0], E @ R(0, tilt, 0) @ R(a, 0, 0))
        K.put(self.rim[1], E @ R(b, 0, 0) @ R(0, 180, 0))
        bz = 0.80 + 0.16 * op + 0.10 * self.key("lids", "brow", t, 0, 0.15)
        K.put(self.brow, E @ R(0, tilt * 1.4, 0) @ T(0, -0.66 + 0.25 * op, bz))
        # the hat
        cur, tn = 0, 1.0
        for k, q in enumerate(self.hat):
            if t >= q["at"] - 0.16 and k:
                cur, tn = k, ease((t - q["at"] + 0.16) / 0.34, "back")
        H = B @ T(0, 0, self.HZ)
        ang = 120 * (cur - 1 + tn) if cur else 0
        for k, c in enumerate(self.caps):
            K.put(c, H @ R(-ang, 0, 0) @ (T(1.33, 0, 0) if k else T(-1.38, 0, 0)))
        hl = self.f.lamp("sign", t)
        for k, q in enumerate(self.hat):
            if abs(k - cur) > 1:
                continue
            M = H @ R(120 * k - ang, 0, 0)
            for i, m in q["items"]:
                K.put(i, M @ m)
            on = hl * (1 if k == cur and tn > 0.6 else 0.06)
            K.glow(q["faces"], q["glow"] * on * 0.55)
            q["bulbs"].set(t, on, M, chase=0.6, speed=9)


class Letters(Act):
    """standing words. text: a line or a list of lines (top line first); pos: middle of the feet; size: height of a capital.
    way: set | rise | drop | pop, from `at`, step seconds between letters; out: {"at", "how": fall | sink | cut}; lit: [{"at", "level", "step"}]"""
    STYLE = {
        "myth": dict(face=((0.62, 0.02, 0.015), (0.9, 0.05, 0.03)), side="cream"),
        "fact": dict(face=((0.95, 0.70, 0.30), (3.4, 1.75, 0.50)), side="gold"),
        "good": dict(face=((0.35, 0.80, 0.35), (0.7, 2.6, 0.7)), side="cream"),
        "plain": dict(face=((0.80, 0.68, 0.46), (0.5, 0.4, 0.25)), side="teal"),
        "cream": dict(face=((0.85, 0.72, 0.50), (1.5, 1.1, 0.6)), side="maroon"),
    }

    def build(self, K):
        super().build(K)
        s = self.s
        st = {**self.STYLE[s.get("style", "plain")], **s.get("paint", {})}
        rows = s["text"] if isinstance(s["text"], list) else [s["text"]]
        sizes = s["size"] if isinstance(s["size"], list) else [s["size"]] * len(rows)
        self.L, z = [], 0.0
        lead = s.get("lead", 0.26)
        self.rowbox = []
        for tx, h in reversed(list(zip(rows, sizes))):
            L, w = K.text(tx, h, K.mat(st["face"][0], rough=0.42, coat=0.3, glow=(1, 1, 1)), K.mat(st["side"]), s.get("depth", 0.3) * h, s.get("bevel", 0.045) * h, s.get("font", "lilita"), s.get("gap", 0.05), s.get("width"))
            hh = L[0]["h"]
            for l in L:
                self.L.append({**l, "z": z, "row": tx})
            self.rowbox.append((tx, w, z, hh))
            z += hh * (1 + lead)
        self.L.sort(key=lambda l: (-l["z"], l["x"]))
        self.rail = []
        if s.get("rail"):                                # a shelf on posts for words that stand above the floor
            w, p = max(r[1] for r in self.rowbox) + 0.16, s.get("pos", [0, 0, 0])
            for tx, _, zz, _ in self.rowbox if s["rail"] == "each" else self.rowbox[:1]:
                self.rail.append((K.add(sm.box(w, 0.20, 0.05, 0.02), K.mat("brass")), T(0, 0.02, zz - 0.027)))
            if s.get("board"):                           # a dark panel with bulbs behind the words
                bw, b0, b1 = s["board"]
                self.rail = [(K.add(sm.box(bw, 0.10, b1 - b0, 0.04), K.mat(s.get("board_paint", "black"), rough=0.6, coat=0.15)), T(0, 0.19, (b0 + b1) / 2)), (K.add(sm.box(bw + 0.16, 0.08, b1 - b0 + 0.16, 0.05), K.mat(s.get("board_frame", "marigold"))), T(0, 0.25, (b0 + b1) / 2))]
                q = [(x, 0.13, z) for x in np.linspace(-bw / 2 + 0.07, bw / 2 - 0.07, 15) for z in (b0 + 0.07, b1 - 0.07)] + [(x, 0.13, z) for x in (-bw / 2 + 0.07, bw / 2 - 0.07) for z in np.linspace(b0 + 0.07, b1 - 0.07, 13)[1:-1]]
                self.frame = Bulbs(K, q, 0.04, WARM, 8)
            for sx in (-1, 1) if not s.get("board") else ():
                self.rail.append((K.add(sm.tube([(0, 0, q) for q in np.linspace(-p[2], z + 0.02, 4)], 0.032, 12), K.mat("brass")), T(sx * w / 2, 0.06, 0)))
        self.glow_rgb = np.array(st["face"][1])
        self.t0 = self.time("at", 0.0)
        self.step = s.get("step", 0.05)
        self.since = self.time("since", 0.0)
        o = s.get("out")
        self.t1 = self.f.t(o["at"]) if o else 1e9
        self.how1 = o.get("how", "sink") if o else None
        self.lit = sorted([(self.f.t(q["at"]), q["level"], q.get("step", 0.0), q.get("secs", 0.15)) for q in s.get("lit", [{"at": 0, "level": 1}])])
        self.rng = np.random.default_rng(3).uniform(-1, 1, (len(self.L), 6))

    def frame_m(self, t):
        p = self.f.point(self.s.get("pos", [0, 0, 0]), t)
        return T(*p) @ R(self.s.get("tip", 0), 0, self.s.get("yaw", 0))

    def plan(self):
        n = len(self.L)
        way = self.s.get("way", "set")
        if way == "drop":
            for k in range(n):
                self.event(self.t0 + k * self.step, "letter", 0.8 * self.s["size"][0] if isinstance(self.s["size"], list) else 0.8 * self.s["size"], shake=0.25)
        elif way != "set":
            self.event(self.t0, way, secs=n * self.step + 0.3)
        if self.how1 == "fall":
            self.event(self.t1 + 0.35, "topple")
        if not self.s.get("silent_check"):
            M = self.frame_m(self.t0)
            for tx, w, z, h in self.rowbox:
                c = np.array([[x, -0.1, y, 1] for x in (-w / 2, w / 2) for y in (z, z + h)])
                self.word(tx, (c @ M.T)[:, :3], self.t0 + (0 if way in ("set", "drop") else 0.3) + n * self.step, min(self.t1, self.f.duration))

    def pose(self, t):
        way, K = self.s.get("way", "set"), self.K
        if t < self.t0 - 1.5 or t > self.t1 + 2.5 or t < self.since:
            return
        F = self.frame_m(t)
        for i, m in self.rail:
            if self.time("rail_from", 0.0) <= t < self.t1:
                K.put(i, F @ m)
        if self.s.get("board") and self.time("rail_from", 0.0) <= t < self.t1:
            self.frame.set(t, self.f.lamp("bulbs", t), F, chase=0.6)
        for k, l in enumerate(self.L):
            a = self.t0 + k * self.step
            M = T(l["x"], 0, l["z"])
            if way == "set":
                if t < self.t0:
                    continue
            elif way == "drop":
                z = drop(t, a, 6.5)
                if t < a - 0.77:
                    continue
                M = T(0, 0, z) @ M @ R(0, self.rng[k, 0] * 3 * max(0, 1 - (t - a) * 3) if t > a else self.rng[k, 0] * 12 * min(z, 1), 0)
            elif way == "rise":
                u = ease((t - a) / 0.42, "back")
                if t < a:
                    continue
                M = T(0, 0, -(l["z"] + l["h"] + 0.1) * (1 - u)) @ M
            elif way == "pop":
                if t < a:
                    continue
                u = max(ease((t - a) / 0.30, "back"), 0.01)
                M = M @ T(0, 0, l["h"] / 2) @ S(u) @ T(0, 0, -l["h"] / 2)
            if t >= self.t1:
                u = t - self.t1 - abs(self.rng[k, 1]) * 0.12
                if self.how1 == "cut":
                    continue
                if self.how1 == "sink":
                    M = T(0, 0, -ease(u / 0.45, "in") * (l["z"] + l["h"] + 0.3)) @ M
                    if u > 0.46:
                        continue
                if self.how1 == "fall" and u > 0:
                    r = self.rng[k]
                    f = min(1.0, (u / 0.42) ** 2)
                    z = l["z"] * (1 - min(1, 0.5 * 20 * u * u / max(l["z"], 0.05))) if l["z"] > 0.01 else 0
                    M = T(l["x"] + r[2] * 0.25 * f, -0.35 * f - l["z"] * 0.35 * f, z + l["d"] * 0.5 * f) @ R(0, 0, r[3] * 22 * f) @ R(86 * f + (4 * math.sin(u * 30) * math.exp(-u * 6) if u > 0.42 else 0), 0, 0)
            g = 0.0
            for a_, lv, st, secs in self.lit:
                if t >= a_ + k * st:
                    g += (lv - g) * ramp(t, a_ + k * st, secs)
            K.put(l["face"], F @ M)
            K.put(l["side"], F @ M)
            K.glow(l["face"], self.glow_rgb * g * self.f.lamp("letters", t))


class Banner(Act):
    """a printed sheet on a rod that is shredded into curling strips at `shred`. text: lines; pos: middle of the sheet"""

    def build(self, K):
        super().build(K)
        from PIL import Image, ImageDraw
        s = self.s
        w, h = self.w, self.h = s.get("size", [2.7, 1.6])
        im = Image.new("RGBA", (1600, int(1600 * h / w)), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        n, H = len(s["text"]), im.height
        for i, tx in enumerate(s["text"]):
            fit(d, tx, s.get("font", "lilita"), (70, H * (0.07 + 0.86 * i / n) + 14, 1530, H * (0.07 + 0.86 * (i + 1) / n) - 14), tuple(s.get("ink", [165, 18, 14])) + (255,))
        d.rectangle((22, 22, 1577, H - 23), outline=tuple(s.get("ink", [165, 18, 14])) + (255,), width=10)
        p = K.print(im)
        self.n = s.get("strips", 18)
        self.st = [K.add(sm.sheet(w / self.n * 1.03, h, 2, 26, 0.004, ((i - 0.015) / self.n, 0, (i + 1.015) / self.n, 1), both=False), K.mat("white paper", print=p)) for i in range(self.n)]
        self.whole = K.add(sm.sheet(w, h, 24, 8, 0.004), K.mat("white paper", print=p))
        self.rod = K.add(sm.tube([(x, 0, 0) for x in np.linspace(-w / 2 - 0.12, w / 2 + 0.12, 4)], 0.035, 12), K.mat("brass"))
        self.post = K.add(sm.tube([(0, 0, z) for z in np.linspace(0, 1, 3)], 0.03, 12), K.mat("brass"), n=2)
        self.t0, self.t1 = self.time("at", 0.0), self.time("shred", 1e9)
        self.gone = self.time("until", self.f.duration)
        self.r = np.random.default_rng(5).uniform(-1, 1, (self.n, 6))

    def plan(self):
        if self.t1 < 1e8:
            self.event(self.t1, "shred", shake=0.5)
        p = np.array(self.s["pos"], float)
        n = len(self.s["text"])
        for i, tx in enumerate(self.s["text"]):
            z = self.h * (0.5 - 0.07 - 0.86 * np.array([i, i + 1]) / n) - np.array([0.03, -0.03])
            self.word(tx, [p + [x, 0, q] for x in (-0.46 * self.w, 0.46 * self.w) for q in z], self.t0, self.t1)

    def pose(self, t):
        if t < self.t0 or t >= self.gone:
            return
        K, p = self.K, np.array(self.s["pos"], float)
        F = T(*p)
        K.put(self.rod, F @ T(0, 0, self.h / 2 + 0.02))
        for k, sx in enumerate((-1, 1)):
            K.put(self.post[k], T(p[0] + sx * (self.w / 2 + 0.1), p[1], 0) @ S(1, 1, p[2] + self.h / 2 + 0.05))
        sw = 0.03 * math.sin(t * 2.1)
        if t < self.t1:                                                   # one sheet until the blades come
            K.put(self.whole, F @ R(sw * 20, 0, 0) @ STAND)
            K.par(self.whole, (0, 0.10 * math.sin(t * 2.0), 0, 0))
            return
        for i, o in enumerate(self.st):
            x = (i + 0.5) / self.n - 0.5
            u = t - self.t1 - 0.012 * abs(i - self.n / 2)
            if u <= 0:
                K.put(o, F @ T(x * self.w, 0.02 * math.sin(x * 7 + t * 2.4), 0) @ R(sw * 20, 0, 0) @ STAND)
                K.par(o, (0, 0.10 * math.sin(t * 2.0 + x * 5), 0, 0))
                continue
            r = self.r[i]
            hold = 0.10 + 0.22 * abs(r[5])                                # curls first, then lets go of the rod
            c = ease(u / 0.5, "out")
            f = max(u - hold, 0)
            fall = min(0.5 * 13 * f * f, 1.2 + 4.0 * f)
            z = max(p[2] - fall, 0.03 + 0.05 * abs(r[4]))
            on = clamp((p[2] - fall - z) / -0.4)
            a = (1 - ease(on)) if f else 1
            m = T(p[0] + x * self.w * (1 + 0.35 * c) + r[0] * 0.5 * f, p[1] - 0.5 * f * (0.6 + r[1]) - 0.1 * c, z)
            sp = r[3] * 420 * f * a
            K.put(o, m @ R(r[2] * 70 * f * a, r[0] * 60 * min(f * 2, 1), sp) @ R(90 * a + 3 * r[1], 0, 0))
            K.par(o, (0, (1.6 + 1.6 * abs(r[1])) * c * (1 if r[1] > 0 else -1) * (0.35 + 0.65 * a), 0, 0))


def pour(n, w, d, z0, rad, seed):
    r = np.random.default_rng(seed)
    P, z = [], z0
    while len(P) < n:
        for _ in range(12):
            p = np.array([r.uniform(-w / 2, w / 2), r.uniform(-d / 2, d / 2), z])
            if all(np.linalg.norm(p - q) > rad * 1.72 for q in P[-40:]):
                P.append(p)
                break
        else:
            z += 0.08
    return np.array(P[:n])


class Flood(Act):
    """hundreds of envelopes fall into a heap at `at` (first ones land); `press`: name of a press that crushes them. solids: extra boxes in the way"""

    def build(self, K):
        super().build(K)
        import stage_sim
        s = self.s
        n, w = s.get("count", 230), s.get("w", 0.62)
        self.pos = np.array(s.get("pos", [0, 0, 0]), float)
        area = s.get("area", [2.6, 1.6])
        P = pour(n, area[0], area[1], 4.6, w * 0.71, s.get("seed", 1))
        r = np.random.default_rng(s.get("seed", 1))
        b = [dict(size=(w, w * 0.68, 0.05), at=p, rot=r.uniform(0, 360, 3), v=(0, 0, -s.get("speed", 9.5)), w=r.uniform(-240, 240, 3), friction=0.75) for p in P]
        g = s.get("guide", [3.5, 2.3, 0.7])
        walls = [dict(size=(0.2, 8, g[2]), at=(x, 0, g[2] / 2)) for x in (-g[0] / 2 - 0.1, g[0] / 2 + 0.1)] + [dict(size=(8, 0.2, g[2]), at=(0, y, g[2] / 2)) for y in (-g[1] / 2 - 0.1, g[1] / 2 + 0.1)]
        floor = dict(size=(24, 24, 1), at=(0, 0, -0.5))
        ex = [dict(size=q["size"], at=q["at"]) for q in s.get("solids", [])]
        self.off = 0.30                                 # the first ones touch down this long after the start
        self.t0 = self.time("at") - self.off
        self.tp = None
        pr = s.get("press")
        self.end = self.time("until", self.f.duration)
        if pr:
            q = next(a for a in self.f.spec["acts"] if a.get("name", a["act"]) == pr)
            self.tp = self.f.t(q["at"])
            self.half = np.array(q.get("block", [3.2, 1.2, 1.35]))[:2] / 2 + 0.02
        dur = (self.tp - self.t0 if self.tp else s.get("secs", 4.0))
        self.sim = stage_sim.run(b, [floor, *walls, *ex], round(dur + 0.05, 3))
        if pr:
            m = self.sim[min(int(dur * 60), len(self.sim) - 1)]
            p = m[:, :3, 3]
            self.under = (np.abs(p[:, 0]) < self.half[0]) & (np.abs(p[:, 1]) < self.half[1])
            out = np.flatnonzero(~self.under)
            b2 = []
            for i in out:
                d = p[i] * [1, 1, 0]
                d /= np.linalg.norm(d) + 1e-6
                near = math.exp(-max(abs(p[i][0]) - self.half[0], abs(p[i][1]) - self.half[1], 0) * 1.2)
                v = d * [1, 0.0 if d[1] < 0 else 1, 1] * r.uniform(3.5, 7.0) * near + np.array([0, 0, r.uniform(1.0, 4.5) * near])
                if p[i][1] < -self.half[1]:                              # in front of the word: off to the sides, so that it can be read
                    v = np.array([(1 if p[i][0] > 0 else -1) * r.uniform(3.0, 6.5), -0.4, r.uniform(0.2, 1.2)]) * (0.5 + 0.5 * near)
                M = m[i, :3, :3]
                sy = math.sqrt(M[0, 0] ** 2 + M[1, 0] ** 2)
                e = np.degrees([math.atan2(M[2, 1], M[2, 2]), math.atan2(-M[2, 0], sy), math.atan2(M[1, 0], M[0, 0])])
                b2.append(dict(size=(w, w * 0.68, 0.05), at=np.maximum(p[i], [-99, -99, 0.05]), rot=e, v=v, w=r.uniform(-500, 500, 3) * near, friction=0.6))
            blk = dict(size=(self.half[0] * 2 - 0.1, self.half[1] * 2 - 0.1, 2), at=(0, 0, 1.1))
            self.sim2 = stage_sim.run(b2, [floor, blk], 3.0, "burst")
            y = self.sim2[:, :, 1, 3]                                       # none flies into the lens
            self.sim2 = self.sim2.copy()
            self.sim2[:, :, 1, 3] = np.where(y < -2.4, -2.4 + 0.12 * (y + 2.4), y)
            self.out, self.uid = out, np.flatnonzero(self.under)
            self.last = m
        prn = [None] + [K.print(envelope_face(**q)) for q in s.get("faces", [{"label": "HI!", "ink": [40, 40, 60]}, {"edge": [(150, 24, 20), None, (20, 50, 110), None]}])]
        tint = s.get("tints", [[0.52, 0.40, 0.25], [0.60, 0.50, 0.36], [0.44, 0.32, 0.20], [0.46, 0.44, 0.38]])
        self.ids = np.zeros(n, int)
        me = sm.envelope(w, w * 0.68, 0.05)
        for i in range(n):
            self.ids[i] = K.add(me, K.mat("paper", base=tuple(tint[i % len(tint)]), print=prn[i % len(prn)]), key=f"flood{w}")

    def plan(self):
        self.event(self.t0 + self.off, "flood", secs=(self.tp or self.t0 + 2.2) - self.t0 - self.off)

    def pose(self, t):
        import stage_sim
        if t < self.t0 or t >= self.end:
            return
        O = T(*self.pos)
        if self.tp is None or t < self.tp:
            m = stage_sim.sample(self.sim, t - self.t0)
            self.K.put(self.ids, O @ m)
            return
        self.K.put(self.ids[self.out], O @ stage_sim.sample(self.sim2, t - self.tp))
        m = self.last[self.uid].astype(float).copy()                       # what lies under the block is pressed flat
        q = 0.10
        m[:, 2, :3] *= 0.12
        m[:, 2, 3] = 0.02 + np.clip(m[:, 2, 3], 0, 1.0) * q
        m[:, :2, 3] *= 1.05
        self.K.put(self.ids[self.uid], O @ m)


class Press(Act):
    """a heavy word: a steel block on pistons that comes down at `at` and stays, or lifts at `lift`"""

    def build(self, K):
        super().build(K)
        s = self.s
        a, b, c = s.get("block", [3.2, 1.2, 1.35])
        self.c = c
        A = self.A = []
        col = K.mat(s.get("paint", "red"), tex="concrete_floor_worn_001", scale=1.6, bump=0.25)
        add = lambda m, mat, M=None, **k: A.append((K.add(m, mat, **k), np.eye(4) if M is None else M))
        add(sm.box(a, b, c - 0.12, 0.06, 4), col, T(0, 0, c / 2 + 0.06))
        add(sm.box(a + 0.08, b + 0.08, 0.16, 0.03), K.mat("steel", tex="concrete_floor_worn_001", scale=1.0, bump=0.4), T(0, 0, 0.08))
        add(sm.box(a + 0.08, b + 0.08, 0.12, 0.03), K.mat("steel"), T(0, 0, c))
        for x in (-a * 0.3, a * 0.3):
            add(sm.lathe([(0.30, 0), (0.30, 0.16), (0.20, 0.2), (0.17, 0.2), (0.17, 9), (0, 9)], 36), K.mat("chrome"), T(x, 0, c + 0.05), key="piston")
        bolt = sm.lathe([(0, 0.05), (0.04, 0.045), (0.05, 0)], 12)
        for x in np.linspace(-a / 2 + 0.12, a / 2 - 0.12, 9):
            add(bolt, K.mat("steel"), T(x, -b / 2 - 0.04, 0.08) @ R(90), key="bolt")
        L, w = K.text(s["text"], c * 0.70, K.mat((0.92, 0.80, 0.60), rough=0.4, glow=(1, 1, 1)), K.mat("cream"), 0.16, 0.03, s.get("font", "lilita"), 0.06, a * 0.90)
        self.faces = np.array([l["face"] for l in L])
        z = 0.16 + (c - 0.22 - L[0]["h"]) / 2
        for l in L:
            for k in ("face", "side"):
                A.append((l[k], T(l["x"], -b / 2 - 0.05, z)))
        self.wb = (w, z, L[0]["h"], b)
        self.t0 = self.time("at")
        self.t1 = self.time("lift", 1e9)
        self.rest = s.get("rest", 0.13)
        self.end = self.time("until", self.f.duration)

    def plan(self):
        self.event(self.t0, "slam", 1.0, shake=self.s.get("shake", 2.2))
        if self.t1 < 1e8:
            self.event(self.t1, "lift")
        w, z, h, b = self.wb
        p = np.array(self.s.get("pos", [0, 0, 0]), float)
        self.word(self.s["text"], [p + [x, -b / 2, q + self.rest] for x in (-w / 2, w / 2) for q in (z, z + h)], self.t0, min(self.t1, self.end))

    def pose(self, t):
        h = self.s.get("height", 6.5)
        if t < self.t0 - 1.0 or t >= self.end:
            return
        z = drop(t, self.t0, h, 42, 0.05) + self.rest
        if t > self.t1:
            z += h * ease((t - self.t1) / 0.8, "in")
            if t > self.t1 + 0.9:
                return
        M = T(*self.s.get("pos", [0, 0, 0])) @ T(0, 0, z)
        for i, m in self.A:
            self.K.put(i, M @ m)
        self.K.glow(self.faces, np.array([1.7, 1.15, 0.62]) * (0.25 + 0.75 * ramp(t, self.t0 - 0.02, 0.1)) * self.f.lamp("letters", t))


class Trap(Act):
    """two trapdoors open at `at`; the first figure drops, the rope pulls the second one in at `pull`. labels: two words; pos: middle of the hole"""

    def hole(self):
        p, (a, b) = self.s.get("pos", [0, 0, 0]), self.s.get("open", [1.5, 1.3])
        return (p[0] - a / 2, p[0] + a / 2, p[1] - b / 2, p[1] + b / 2)

    def build(self, K):
        super().build(K)
        s = self.s
        a, b = self.ab = s.get("open", [1.5, 1.3])
        p = np.array(s.get("pos", [0, 0, 0]), float)
        D = self.D = s.get("deep", 6.5)
        fl = K.mat("steel", rough=0.32, tex="metal_plate", scale=0.9, bump=0.8)
        self.door = [K.add(sm.move(sm.box(a / 2 - 0.012, b - 0.02, 0.06, 0.012), T(-sx * a / 4, 0, -0.03)), fl) for sx in (-1, 1)]
        self.rim = [K.add(sm.box(w, d, 0.03, 0.01), K.mat("brass")) for x, y, w, d in ((0, -b / 2 - 0.05, a + 0.2, 0.1), (0, b / 2 + 0.05, a + 0.2, 0.1), (-a / 2 - 0.05, 0, 0.1, b), (a / 2 + 0.05, 0, 0.1, b))]
        self.rim_at = [T(p[0] + x, p[1] + y, 0.012) for x, y in ((0, -b / 2 - 0.05), (0, b / 2 + 0.05), (-a / 2 - 0.05, 0), (a / 2 + 0.05, 0))]
        th = next((q for q in self.f.spec["acts"] if q["act"] == "theatre"), {})
        self.plug = K.add(sm.mesh([(-a / 2, -b / 2, 0), (a / 2, -b / 2, 0), (a / 2, b / 2, 0), (-a / 2, b / 2, 0)], [(0, 1, 2), (0, 2, 3)], [(0, 0, 1)] * 4), floor_paint(K, th))
        self.gone = self.time("gone", 1e9)
        wall = K.mat((0.42, 0.07, 0.045), rough=0.55, tex="plastered_wall", scale=1.6, bump=0.6)
        for x, y, w, d in ((0, -b / 2 - 0.06, a + 0.24, 0.1), (0, b / 2 + 0.06, a + 0.24, 0.1), (-a / 2 - 0.06, 0, 0.1, b), (a / 2 + 0.06, 0, 0.1, b)):
            K.fix(sm.box(w, d, D, 0.01), wall, T(p[0] + x, p[1] + y, -D / 2 - 0.02), shadow=False)
        pts = [(x, y, z) for z in np.arange(-0.6, -D, -0.62) for x, y in ([(sx * (a / 2 - 0.03), q) for sx in (-1, 1) for q in np.linspace(-b / 2 + 0.12, b / 2 - 0.12, 4)] + [(q, sy * (b / 2 - 0.03)) for sy in (-1, 1) for q in np.linspace(-a / 2 + 0.2, a / 2 - 0.2, 4)])]
        self.red = Bulbs(K, np.array(pts) + p, 0.04, s.get("glow", [1.0, 0.07, 0.03]), 9)
        ink = [(150, 20, 16), (24, 40, 90)]
        self.c = Cast(K, 2, s.get("w", 1.15), prints=[K.print(envelope_face(x, ink[i], font_name=s.get("font", "lilita"))) for i, x in enumerate(s["labels"])], tint=[[0.80, 0.68, 0.48], [0.84, 0.80, 0.70]], key="trap")
        self.nr = 34
        self.rope = K.add(sm.tube([(0, 0, z) for z in (-0.5, 0, 0.5)], 0.024, 8), K.mat("rope"), n=self.nr)
        self.t0, self.t1, self.until = self.time("at"), self.time("pull"), self.time("until", self.f.duration)
        self.since = self.time("since", 0.0)
        self.side = s.get("side", 1)
        self.gap = s.get("gap", 1.75)

    def plan(self):
        self.event(self.t0, "trapdoor", shake=0.7)
        self.event(self.t1, "rope")
        self.event(self.t1 + self.s.get("slide", 0.55), "fall")

    def bodies(self, t):
        """places of the two: (position of the middle, tilt, turn, drama)"""
        p, h = np.array(self.s.get("pos", [0, 0, 0]), float), self.c.h / 2
        sd, sl = self.side, self.s.get("slide", 0.55)
        u = t - self.t0 - 0.06
        z0 = h + 0.01
        fa = 0.5 * 11 * u * u if u > 0 else 0
        A = (p + [0, 0, z0 - min(fa, 30)], 25 * max(u, 0) * sd, 0, clamp(u * 5))
        v = t - self.t1
        x0, edge = sd * self.gap, sd * (self.ab[0] / 2 - 0.08)
        if v <= 0:
            pull = clamp(u * 2) if u > 0 else 0
            B = (p + [x0 + 0.02 * sd * pull * math.sin(t * 50), 0, z0], 9 * sd * pull, 0, pull)
        elif v < sl:
            q = (v / sl) ** 2
            B = (p + [x0 + (edge - x0) * q, 0, z0], (9 + 10 * q) * sd, 0, 1)
        else:
            f = v - sl
            vx = 2 * (edge - x0) / sl
            x = edge + (0 - edge) * ease(f / 0.35, "out") if abs(vx) > 0 else edge
            B = (p + [x, 0, z0 - min(0.5 * self.s.get("pull_g", 11) * f * f, 30)], 19 * sd * (1 - clamp(f * 4)), clamp(f / 0.35), 1)
        return A, B

    def where(self, t, part=None):
        b = self.bodies(t)
        return b[0][0] if part == "first" else b[1][0] if part == "second" else np.array(self.s.get("pos", [0, 0, 0]), float)

    def pose(self, t):
        K = self.K
        p, (a, b) = np.array(self.s.get("pos", [0, 0, 0]), float), self.ab
        if t >= self.gone:                                                # plain floor again
            K.put(self.plug, T(*p))
            return
        for i, m in zip(self.rim, self.rim_at):
            K.put(i, m)
        o = 88 * ease((t - self.t0) / 0.14, "in") if t > self.t0 else 0
        if t > self.t0 + 0.14:
            o = 88 + 9 * math.sin((t - self.t0) * 26) * math.exp(-(t - self.t0 - 0.14) * 5)
        cl = self.time("close", 1e9)
        if t > cl:
            o = 88 * (1 - ease((t - cl) / 0.4))
        for k, sx in enumerate((-1, 1)):
            K.put(self.door[k], T(p[0] + sx * a / 2, p[1], 0) @ R(0, o if sx < 0 else -o, 0))
        self.red.set(t, self.f.lamp("pit", t), chase=0.5, speed=6)
        if t < self.since or t > self.until:
            return
        P = self.bodies(t)
        end = []
        for i, (q, tilt, face, dr) in enumerate(P):
            M = T(*q) @ R(0, tilt, 0) @ R(90 * face * (1 if self.s.get("face_down", True) else 0), 0, 0) if i else T(*q) @ R(0, tilt, 0)
            idle = 0.012 * math.sin(t * 3 + i) + 0.05 * abs(math.sin((t - self.since) * 9)) * (0 < t - self.since - 0.35 * i < 0.35)
            q_ = (t - self.since) * 1.6 + i                            # nervous eyes until the floor goes
            lk = (0.8 * -self.side if i else 0.6 * self.side, -0.5) if dr > 0.1 else (0.9 * (1 if math.sin(q_ * 3.1) > 0 else -1), 0.5 * math.sin(q_))
            self.c.place(i, M @ T(0, 0, idle), t, lk if not face else (0, 0.2), 1 + 0.4 * dr)
            end.append((M @ np.array([(-1 if i else 1) * self.side * self.c.w * 0.47, 0, -self.c.h * 0.10, 1]))[:3])
        A, B = end
        L = self.gap * self.s.get("slack", 1.45)
        if B[2] > -0.1 and A[2] < 0:                               # over the edge of the hole
            e = p + [self.side * (a / 2 - 0.02), A[1] - p[1], 0.03]
            way = [B, e, A]
        else:
            way = [B, A]
        d = sum(np.linalg.norm(np.subtract(*q)) for q in zip(way, way[1:]))
        sag = math.sqrt(max(L * L - d * d, 0)) * 0.42 if len(way) == 2 else 0.0
        s_ = np.linspace(0, 1, self.nr + 1)
        w = np.array(way)
        cum = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(w, axis=0), axis=1))])
        q = np.stack([np.interp(s_ * cum[-1], cum, w[:, k]) for k in range(3)], -1)
        q[:, 2] -= sag * 4 * s_ * (1 - s_)
        if min(A[2], B[2]) > -0.2:
            q[:, 2] = np.maximum(q[:, 2], 0.03)
        for k in range(self.nr):
            x, y = q[k], q[k + 1]
            dd = y - x
            l = np.linalg.norm(dd) + 1e-6
            zz = dd / l
            xx = np.cross([0, 1, 0.01], zz)
            xx /= np.linalg.norm(xx) + 1e-9
            m = np.eye(4)
            m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = xx, np.cross(zz, xx), zz * l * 1.06, (x + y) / 2
            K.put(self.rope[k], m)


class Houses(Act):
    """small houses that rise from the floor, one envelope each; doors and windows warm up from `warm` for `warm_secs`.
    leave: they hop off one after the other"""

    def build(self, K):
        super().build(K)
        s = self.s
        cols = s.get("paints", ["teal", "marigold", "pink"])
        self.n = n = len(cols)
        self.sp = s.get("space", 1.22)
        w = s.get("w", 1.02)
        pr = np.array([(-0.60, 0), (0.60, 0), (0.0, 0.46)])
        roof = sm.smooth(np.concatenate([[(x * w, -0.48, z) for x, z in pr], [(x * w, 0.48, z) for x, z in pr]]), np.array([(0, 1, 2), (5, 4, 3), (1, 0, 3), (1, 3, 4), (2, 1, 4), (2, 4, 5), (0, 2, 5), (0, 5, 3)]))
        p = sm.arch(0.21, 0.62)
        dv = np.concatenate([p, [[0, 0, 0.3]]])
        door = sm.mesh(dv * [1, 1, 1], [(i, i + 1, len(p)) for i in range(len(p) - 1)] + [(len(p) - 1, 0, len(p))], [(0, -1, 0)] * len(dv))
        self.H = []
        for k, c in enumerate(cols):
            P = []
            add = lambda m, mat, M, **q: P.append((K.add(m, mat, **q), M))
            add(sm.lathe([(0, 0.20), (0.70, 0.20), (0.74, 0.17), (0.74, 0.02), (0.78, 0.0), (0.78, -0.6)], 56), K.mat("cream"), np.eye(4), key="podium")
            add(sm.lathe([(0.745, 0.12), (0.765, 0.10), (0.745, 0.08)], 56), K.mat("gold"), np.eye(4), key="podring")
            add(sm.box(w, 0.86, 0.96, 0.03), K.mat(c), T(0, 0.12, 0.68))
            add(roof, K.mat("maroon" if c != "maroon" else "teal", rough=0.45), T(0, 0.12, 1.15), key="roof")
            add(sm.band(p, 0.055, 0.05, 0.01), K.mat("gold"), T(-0.0, -0.32, 0.20), key="frame")
            dr = K.add(door, K.mat((0.10, 0.05, 0.02), glow=(1, 1, 1)), shadow=False, key="hdoor")
            P.append((dr, T(0, -0.315, 0.20)))
            wi = K.add(sm.lathe([(0, 0.012), (0.10, 0.012), (0.11, 0)], 28), K.mat((0.10, 0.05, 0.02), glow=(1, 1, 1)), shadow=False, key="hwin")
            P.append((wi, T(0, -0.355, 1.32) @ R(90)))
            b = Bulbs(K, [(0.70 * math.sin(a), -0.70 * math.cos(a), 0.235) for a in np.linspace(-1.9, 1.9, 13)], 0.038, WARM, 9)
            self.H.append(dict(parts=P, lit=np.array([dr, wi]), bulbs=b))
        ed = [(170, 60, 20), None, (14, 90, 90), None]
        self.c = Cast(K, n, s.get("env", 0.74), prints=[K.print(envelope_face(None, edge=ed))], tint=[[0.92, 0.89, 0.82]], key="house")
        self.t0, self.tw, self.t2 = self.time("at"), self.time("warm"), self.time("leave", 1e9)
        self.ws = s.get("warm_secs", 1.5)
        self.step = s.get("step", 0.16)
        self.end = self.time("until", self.f.duration)

    def plan(self):
        for k in range(self.n):
            self.event(self.t0 + k * self.step + 0.30, "house", 0.8, shake=0.2)
        self.event(self.tw, "warm", secs=self.ws)

    def where(self, t, part=None):
        k = int(part or 1)
        return np.array(self.s.get("pos", [0, 0, 0]), float) + [(k - (self.n - 1) / 2) * self.sp, -0.6, 0.6]

    def pose(self, t):
        if t < self.t0 or t >= self.end:
            return
        K = self.K
        O = T(*self.s.get("pos", [0, 0, 0])) @ R(0, 0, self.s.get("yaw", 0))
        for k, h in enumerate(self.H):
            a = self.t0 + k * self.step
            u = ease((t - a) / 0.5, "back")
            x = (k - (self.n - 1) / 2) * self.sp
            M = O @ T(x, 0.18 * abs(k - (self.n - 1) / 2) * -1, -1.9 * (1 - u)) @ R(0, 0, -7 * (k - (self.n - 1) / 2))
            for i, m in h["parts"]:
                K.put(i, M @ m)
            w = ramp(t, self.tw + k * 0.10, self.ws, "soft")
            K.glow(h["lit"], np.array([4.6, 2.1, 0.6]) * (0.02 + w) * (1 + 0.05 * math.sin(t * 9 + k * 2)))
            h["bulbs"].set(t, 1.0, M, fill=w)
            q = t - a - 0.42                                        # comes out of the door, stands in front, gets rosy
            if q < 0:
                continue
            f = ease(q / 0.35, "out")
            hop = 0.16 * math.sin(math.pi * clamp(q / 0.35)) + 0.05 * abs(math.sin((t + k * 0.3) * 4.2)) * w
            y = -0.30 - 0.36 * f
            z = 0.21 + self.c.h / 2 * (0.4 + 0.6 * f)
            self.c.place(k, M @ T(0, y, z + hop) @ R(0, 3 * math.sin(t * 2.6 + k), 0) @ S(0.4 + 0.6 * f), t, (0.4 * math.sin(t * 1.5 + k * 2), 0.3), 1.0, 1 + 0.06 * math.sin((t + k * 0.3) * 8.4) * w)


class Gate(Act):
    """great doors that open on light, with a hall of pigeonholes behind; envelopes ride in from the front.
    at: doors begin to open; text: word over the door; pos: middle of the threshold; far away from the main stage it is a set of its own"""

    def build(self, K):
        super().build(K)
        s = self.s
        P = np.array(s.get("pos", [40, 0, 0]), float)
        self.P = P
        hw, h = self.hw, self.h = 1.55, 4.0
        fl = K.mat(tuple(s.get("floor", [0.10, 0.042, 0.022])), rough=0.28, coat=0.6, type="floor", tex="herringbone_parquet", scale=2.2, bump=0.5)
        K.fix(sm.mesh([(-9, -13, 0), (9, -13, 0), (9, 12, 0), (-9, 12, 0)], [(0, 1, 2), (0, 2, 3)], [(0, 0, 1)] * 4), fl, T(*P))
        K.fix(sm.sheet(1.9, 12, 1, 1, 0.012), K.mat(tuple(s.get("carpet", [0.012, 0.10, 0.05])), rough=0.9, sheen=0.6, tex="fabric_pattern_07", scale=0.5, bump=0.8), T(P[0], P[1] - 7.0, 0.006))
        v = K.mat(tuple(s.get("curtain", [0.008, 0.11, 0.13])), rough=0.75, sheen=1.0, type="velvet", tex="velour_velvet", scale=0.7, bump=0.35)
        for sx in (-1, 1):
            K.fix(sm.curtain(4.6, 9, 15, 0.18, 11 + sx, 0.0), v, T(P[0] + sx * 4.45, P[1] + 0.35, 0))
            K.fix(sm.curtain(10, 9, 26, 0.2, 21 + sx, 0.0), v, T(P[0] + sx * 3.4, P[1] - 6.0, 0) @ R(0, 0, 90))
        K.fix(sm.curtain(6, 4.4, 18, 0.16, 31), v, T(P[0], P[1] + 0.40, 4.3))
        p = sm.arch(hw + 0.24, h + 0.24)
        K.fix(sm.band(p, 0.50, 0.5, 0.04), K.mat(s.get("arch", "marigold")), T(*P))
        for d in (-0.24, 0.24):
            K.fix(sm.tube(sm.arch(hw + 0.24 + d, h + 0.24 + d), 0.03, 8), K.mat("gold"), T(P[0], P[1] - 0.25, 0))
        pts, _ = sm.along(p, 0.27)
        self.b = Bulbs(K, pts + P + [0, -0.27, 0], 0.055, WARM, 9)
        # doors: two halves of the arch
        a = sm.arch(hw, h, 60)
        self.leaf = []
        for sx in (-1, 1):
            q = a[a[:, 0] * sx >= -1e-6]
            q = q if sx > 0 else q[::-1]
            poly = np.concatenate([q, [[0, 0, 0]]])
            n = len(poly)
            c = poly.mean(0)
            f = np.concatenate([poly + [0, -0.05, 0], [c + [0, -0.05, 0]], poly + [0, 0.05, 0], [c + [0, 0.05, 0]]])
            tr = []
            for i in range(n):
                j = (i + 1) % n
                tr += [(i, j, n), (n + 1 + j, n + 1 + i, 2 * n + 1), (i, n + 1 + i, j), (j, n + 1 + i, n + 1 + j)]
            tr = np.array(tr)
            if sx < 0:
                tr = tr[:, ::-1]
            m = sm.smooth(f - [sx * hw, 0, 0], tr)
            i0 = K.add(m, K.mat(s.get("door", "green"), tex="concrete_floor_worn_001", scale=2, bump=0.2))
            ps = [(i0, np.eye(4))]
            for z in (0.85, 2.15):
                ps.append((K.add(sm.box(0.95, 0.03, 0.95, 0.012), K.mat(s.get("door", "green")), key="panel"), T(-sx * hw * 0.52, -0.065, z)))
            ps.append((K.add(sm.ball(0.075, 16), K.mat("gold"), key="knob"), T(-sx * (hw - 0.17), -0.12, 1.55)))
            self.leaf.append((sx, ps))
        # the hall behind: a wall of pigeonholes
        W, Hh = s.get("holes", [9, 8])
        cs = 0.92
        wood = K.mat((0.36, 0.17, 0.065), rough=0.5, coat=0.3, tex="wood_planks", scale=1.4, bump=0.4)
        self.cy = P[1] + s.get("deep", 7.0)
        for i in range(W + 1):
            K.fix(sm.box(0.06, 0.7, Hh * cs * 0.8, 0.01), wood, T(P[0] + (i - W / 2) * cs, self.cy, Hh * cs * 0.4), key="hv")
        for j in range(Hh + 1):
            K.fix(sm.box(W * cs, 0.7, 0.05, 0.01), wood, T(P[0], self.cy, j * cs * 0.8 + 0.02), key="hh")
        K.fix(sm.box(W * cs, 0.05, Hh * cs * 0.8, 0.01), K.mat((0.30, 0.15, 0.06), rough=0.8, glow=(0.32, 0.17, 0.05)), T(P[0], self.cy + 0.36, Hh * cs * 0.4))
        rng = np.random.default_rng(8)
        me = sm.envelope(0.62, 0.42, 0.035)
        for i in range(W):
            for j in range(Hh):
                for q in range(rng.integers(0, 4)):
                    K.fix(me, K.mat("paper", base=(0.80 - 0.1 * rng.random(), 0.70 - 0.1 * rng.random(), 0.52)), T(P[0] + (i - W / 2 + 0.5) * cs + rng.uniform(-0.06, 0.06), self.cy - 0.2 + 0.12 * q, j * cs * 0.8 + 0.27) @ R(rng.uniform(-14, -4), rng.uniform(-6, 6), 0) @ STAND, key="mailin")
        K.fix(sm.mesh([(-7, 0, 0), (7, 0, 0), (7, 0, 9), (-7, 0, 9)], [(0, 1, 2), (0, 2, 3)], [(0, -1, 0)] * 4), K.mat((0.30, 0.17, 0.08), rough=0.9, tex="plastered_wall", scale=2.5, bump=0.5), T(P[0], self.cy + 0.6, 0))
        # word over the door
        L, w = K.text(s.get("text", "INBOX"), s.get("size", 0.82), K.mat((0.95, 0.72, 0.35), glow=(1, 1, 1)), K.mat("gold"), 0.22, 0.035, s.get("font", "lilita"), 0.06)
        self.L, self.lw = L, w
        self.lz = s.get("text_z", h + 0.62)
        # riders
        self.n = s.get("riders", 9)
        self.c = Cast(K, self.n, 0.86, prints=[K.print(envelope_face(None, edge=[(170, 60, 20), None, (14, 90, 90), None]))], tint=[[0.92, 0.89, 0.82], [0.90, 0.86, 0.78]], key="ride")
        self.t0 = self.time("at")
        self.tr = self.time("ride", self.t0 - 0.4)
        self.ph = rng.uniform(0, 1, (self.n, 3))

    def plan(self):
        self.event(self.t0, "gate", shake=0.5)
        P = self.P
        self.word(self.s.get("text", "INBOX"), [P + [x, -0.3, z] for x in (-self.lw / 2, self.lw / 2) for z in (self.lz, self.lz + self.L[0]["h"])], self.t0 - 0.2, self.t0 + 0.9)

    def pose(self, t):
        s = self.f.shot(t)
        if np.linalg.norm(self.f.point(s["at"], t) - self.P) > 25:         # not in this place: nothing to move
            return
        K, P = self.K, self.P
        o = 104 * ease((t - self.t0) / self.s.get("secs", 0.9), "inout")
        for sx, ps in self.leaf:
            M = T(P[0] + sx * self.hw, P[1], 0) @ R(0, 0, -sx * o)
            for i, m in ps:
                K.put(i, M @ m)
        lv = self.f.lamp("bulbs", t)
        self.b.set(t, lv, chase=0.6, speed=9)
        for l in self.L:
            M = T(P[0] + l["x"], P[1] - 0.32, self.lz)
            K.put(l["face"], M)
            K.put(l["side"], M)
            K.glow(l["face"], np.array([3.6, 2.0, 0.6]) * lv)
        h = self.s.get("hurry")                                     # {"at", "secs"}: after a cut the riders are that much further on
        if h and t >= self.f.t(h["at"]):
            t = t + h["secs"]
        for i in range(self.n):
            a = self.ph[i]
            y = -6.5 - i * 0.95 + self.s.get("speed", 6.2) * max(t - self.tr, 0) + 0.8 * (t - self.tr)
            x = 0.62 * math.sin(i * 2.4) * (1 - 0.35 * clamp((y + 3) / 3))
            z = 0.62 + 0.55 * a[1] + 0.12 * math.sin(t * 5 + a[0] * 6) + 0.5 * clamp(y / 5)
            home = self.s.get("deep", 7.0) - 0.46                      # everyone has a pigeonhole of their own
            k = ease((y - home + 4.2) / 4.0)
            col, row = [0, -1, 1, -2, 2, -3, 3][(i * 3) % 7], 1 + i % 2
            x = x + (col * 0.92 - x) * k
            z = z + (row * 0.736 + 0.05 + self.c.h / 2 - z) * k
            y = min(y, home)
            w = 1 - k
            self.c.place(i, T(P[0] + x, P[1] + y, z) @ R(-16 * w - 6 * k, 12 * w * math.sin(t * 3.1 + a[2] * 6), (180 + 14 * math.sin(t * 2 + i)) * w), t, (0, 0.2), 1.05, 1 + 0.05 * w * math.sin(t * 9 + i), 0.5 * w * math.sin(t * 8 + i))


class Confetti(Act):
    """paper bits from `at`; colours in tints"""

    def build(self, K):
        super().build(K)
        n = self.n = self.s.get("count", 260)
        r = np.random.default_rng(self.s.get("seed", 6))
        c = self.s.get("tints", [[0.85, 0.42, 0.04], [0.02, 0.45, 0.40], [0.85, 0.70, 0.40], [0.75, 0.10, 0.20], [0.10, 0.50, 0.15]])
        me = sm.sheet(0.085, 0.13, 2, 3, 0.002)
        self.ids = np.array([K.add(me, K.mat("paper", base=tuple(c[i % len(c)]), rough=0.45), key="confetti") for i in range(n)])
        a, b = self.s.get("area", [6.0, 6.0])
        self.p = np.stack([r.uniform(-a / 2, a / 2, n), r.uniform(-b / 2, b / 2, n), r.uniform(0, 5.5, n)], -1) + self.s.get("pos", [0, -1.5, 5.5])
        self.r = r.uniform(-1, 1, (n, 6))
        self.t0 = self.time("at")

    def plan(self):
        self.event(self.t0, "confetti")

    def pose(self, t):
        u = t - self.t0
        if u < 0:
            return
        r = self.r
        v = 1.5 + 0.6 * r[:, 0]
        z = self.p[:, 2] - v * u - 1.6 * (1 - math.exp(-u * 1.6))
        f = np.where(z > 0.02, 1.0, 0.0)
        q = np.stack([self.p[:, 0] + 0.22 * np.sin(u * (2 + r[:, 1]) + r[:, 2] * 6), self.p[:, 1] + 0.2 * np.sin(u * (1.7 + r[:, 3]) + r[:, 4] * 6), np.maximum(z, 0.012 + 0.01 * np.abs(r[:, 1]))], -1)
        self.K.put(self.ids, many(q, Rv(f * (u * 260 * r[:, 1] + 90 * r[:, 2]), f * (u * 200 * r[:, 3]), u * 120 * r[:, 4] * f + r[:, 5] * 180)))


class Figures(Act):
    """envelopes with eyes that act alone. cast: [{"path": [{"at", "pos", "yaw", "lean", "scale", "how"}], "label", "tint", "wide", "look", "tremble", "from", "until"}]"""

    def build(self, K):
        super().build(K)
        q = self.s["cast"]
        self.c = Cast(K, len(q), self.s.get("w", 0.9), prints=[K.print(envelope_face(x.get("label"), tuple(x.get("ink", [150, 20, 16])), edge=x.get("edge"))) for x in q], tint=[x.get("tint", [0.82, 0.72, 0.54]) for x in q], key="fig" + self.s.get("name", ""))
        for x in q:
            x["_p"] = sorted([{**k, "t": self.f.t(k["at"])} for k in x["path"]], key=lambda k: k["t"])

    def state(self, i, t):
        q = self.s["cast"][i]
        v = None
        for k in q["_p"]:
            n = np.array([*k["pos"], k.get("yaw", 0), k.get("lean", 0), k.get("scale", 1)], float)
            if v is None:
                v = n
            elif t >= k["t"]:
                u = ramp(t, k["t"], k.get("secs", 0.4), k.get("how", "soft"))
                v = v + (n - v) * u
                v[2] += k.get("hop", 0) * math.sin(math.pi * clamp((t - k["t"]) / k.get("secs", 0.4)))
        return v

    def where(self, t, part=None):
        return self.state(int(part or 0), t)[:3]

    def pose(self, t):
        for i, q in enumerate(self.s["cast"]):
            if t < self.f.t(q.get("from", 0)) or t >= self.f.t(q.get("until", self.f.duration)):
                continue
            v = self.state(i, t)
            tr = q.get("tremble", 0) * 0.012
            M = T(*(v[:3] + [tr * math.sin(t * 61), 0, tr * abs(math.sin(t * 47))])) @ R(0, v[4] + 1.5 * math.sin(t * 2.2 + i), v[3]) @ S(v[5])
            self.c.place(i, M, t, q.get("look", [0, 0.2]), q.get("wide", 1.0), 1 + 0.02 * math.sin(t * 4 + i))


class Podium(Act):
    """a round stand; `size` [radius, height]"""

    def build(self, K):
        super().build(K)
        r, h = self.s.get("size", [0.55, 0.7])
        self.A = [(K.add(sm.lathe([(0, h), (r * 0.94, h), (r, h - 0.03), (r, h - 0.10), (r * 0.86, h - 0.14), (r * 0.80, 0.16), (r * 1.02, 0.10), (r * 1.06, 0.0)], 64), K.mat(self.s.get("paint", "teal"))), np.eye(4)),
                  (K.add(sm.lathe([(r * 1.0, h - 0.02), (r * 1.035, h - 0.05), (r * 1.0, h - 0.08)], 64), K.mat("gold")), np.eye(4))]
        self.a, self.b = self.time("from", 0.0), self.time("until", self.f.duration)

    def pose(self, t):
        if self.a <= t < self.b:
            for i, m in self.A:
                self.K.put(i, T(*self.s["pos"]) @ m)


ACTS = {"theatre": Theatre, "audience": Audience, "host": Host, "letters": Letters, "banner": Banner, "flood": Flood, "press": Press, "trap": Trap, "houses": Houses, "gate": Gate, "confetti": Confetti, "figures": Figures, "podium": Podium}
