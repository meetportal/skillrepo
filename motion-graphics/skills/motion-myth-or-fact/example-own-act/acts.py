"""A wrecking ball swings through the claim: every letter breaks into solid pieces that fly, bounce and lie on the boards."""
import math

import numpy as np

import stage_mesh as sm
from stage_core import Act, drop
from stage_kit import R, T


def cut(m, n, c):
    """part of a mesh with n.p <= c (n in the xz plane), and where the cut runs, as pairs of distances along it"""
    V = np.concatenate([m["pos"], m["nrm"], m["uv"]], 1)
    I = m["idx"].reshape(-1, 3)
    d = V[:, :3] @ n - c
    side = d[I] <= 0
    k = side.sum(1)
    out = [V[I[k == 3]].reshape(-1, 8)]
    al = np.array([n[2], 0, -n[0]])
    seg = []
    for tri in I[(k == 1) | (k == 2)]:
        poly, x = [], []
        for a, b in zip(tri, np.roll(tri, -1)):
            if d[a] <= 0:
                poly.append(V[a])
            if (d[a] <= 0) != (d[b] <= 0):
                q = V[a] + (V[b] - V[a]) * d[a] / (d[a] - d[b])
                poly.append(q)
                x.append(q[:3] @ al)
        seg.append(sorted(x))
        for j in range(1, len(poly) - 1):
            out.append(np.array([poly[0], poly[j], poly[j + 1]]))
    P = np.concatenate(out)
    return {"pos": P[:, :3], "nrm": P[:, 3:6], "uv": P[:, 6:], "idx": np.arange(len(P))}, seg


def cap(seg, n, c, y0, y1):
    """closes the break: the letter is as deep everywhere, so the wound is a row of rectangles"""
    run = []
    for a, b in sorted(seg):
        if run and a <= run[-1][1] + 1e-3:
            run[-1][1] = max(run[-1][1], b)
        else:
            run.append([a, b])
    al, out = np.array([n[2], 0, -n[0]]), []
    for a, b in run:
        if b - a < 0.01:
            continue
        p = [n * c + al * s + [0, y, 0] for s, y in ((a, y0), (b, y0), (b, y1), (a, y1))]
        if np.cross(p[1] - p[0], p[2] - p[0]) @ n < 0:
            p = p[::-1]
        out.append(sm.mesh(p, [(0, 1, 2), (0, 2, 3)], [n] * 4))
    return out


class Wreck(Act):
    """text rows, size, pos, at (letters drop in), hit (ball reaches the middle), until; ball radius, rope length"""

    def build(self, K):
        super().build(K)
        s = self.s
        self.p = np.array(s["pos"], float)
        self.at, self.hit, self.until = self.time("at", 0.0), self.time("hit"), self.time("until", self.f.duration)
        self.r, self.len, self.om, self.th0 = s.get("ball", 0.55), 6.6, 1.7, math.radians(56)
        self.dir = np.array([-0.9, 0.43, 0.0])
        face = K.mat(tuple(s["face"]), rough=0.4, coat=0.5, glow=tuple(s.get("glow", (0, 0, 0))))
        side, raw = K.mat(s.get("side", "white")), K.mat(tuple(s.get("inside", (0.9, 0.45, 0.05))), rough=0.85)
        rng = np.random.default_rng(11)
        self.whole, self.bits, self.rows, z = [], [], [], 0.0
        for row in reversed(s["text"]):
            L, w = K.text(row, s["size"], face, side, depth=0.36 * s["size"])
            self.rows.append((row, w, z, L[0]["h"]))
            for l in L:
                self.whole.append((l["face"], l["side"], l["x"], z))
                fm, sd = sm.letter("lilita", l["ch"], l["h"], l["d"], s["size"] * 0.045)
                x0, x1 = sd["pos"][:, 0].min(), sd["pos"][:, 0].max()
                M = T(-(x0 + x1) / 2, 0, -l["h"] / 2)
                parts = [(sm.move(fm, M), sm.move(sd, M), [])]
                y0, y1 = sd["pos"][:, 1].min(), sd["pos"][:, 1].max()
                for ang in (rng.uniform(15, 50), rng.uniform(100, 150)):
                    n = np.array([math.sin(math.radians(ang)), 0, math.cos(math.radians(ang))])
                    c, new = rng.uniform(-0.05, 0.05), []
                    for f, g, caps in parts:
                        for sg in (1, -1):
                            f2, a = cut(f, n * sg, c * sg)
                            g2, _ = cut(g, n * sg, c * sg)
                            if len(g2["pos"]) < 30:
                                continue
                            old = [cut(q, n * sg, c * sg)[0] for q in caps]
                            new.append((f2, g2, [q for q in old if len(q["pos"])] + cap(a, n * sg, c * sg, y0, y1)))
                    parts = new
                for f, g, caps in parts:
                    mid = (g["pos"].min(0) + g["pos"].max(0)) / 2
                    B = T(*-mid)
                    ids = [K.add(sm.move(g, B), side)]
                    if len(f["pos"]):
                        ids.append(K.add(sm.move(f, B), face))
                    if caps:
                        ids.append(K.add(sm.move(sm.merge(caps), B), raw))
                    home = np.array([l["x"], 0, z + l["h"] / 2]) + mid
                    # the ball comes from +x: right letters go first
                    t0 = self.hit - (home[0] + self.r * 0.7) / (self.om * self.th0 * self.len)
                    v = self.dir * rng.uniform(0.4, 4.4) + [0, rng.uniform(-1.6, 1.0), rng.uniform(1.5, 5.2)]
                    v[1] = rng.uniform(-3.0, 0.3)
                    self.bits.append((np.array(ids), home, t0, v, rng.uniform(-1, 1, 3) * 520, rng.uniform(-180, 180), np.ptp(g["pos"][:, 1])))
            z += L[0]["h"] * 1.2
        self.first = min(b[2] for b in self.bits)
        self.ball = K.add(sm.ball(self.r, 40), K.mat(s.get("ball_paint", "chrome")))
        self.belt = K.add(sm.lathe([(self.r - 0.02, -0.09), (self.r + 0.02, -0.07), (self.r + 0.02, 0.07), (self.r - 0.02, 0.09)], 64), K.mat("marigold"))
        self.eye = K.add(sm.lathe([(0, 0), (0.16, 0), (0.14, 0.16), (0.06, 0.24), (0, 0.24)], 32), K.mat("brass"))
        a = np.linspace(0, 2 * np.pi, 25)
        self.nl = 34
        self.link = K.add(sm.tube(np.stack([0.055 * np.cos(a), 0 * a, 0.12 * np.sin(a)], -1), 0.02, 8), K.mat("steel"), n=self.nl)
        self.dust = K.add(sm.box(0.07, 0.05, 0.04, 0.008), raw, n=90)
        self.dr = rng.uniform(-1, 1, (90, 8))

    def plan(self):
        n = sum(len(r[0]) for r in self.rows)
        for k in range(n):
            self.event(self.at + k * 0.04, "letter", 0.5, shake=0.2)
        self.event(self.hit - 0.55, "whoosh", secs=0.6)
        self.event(self.first, "slam", shake=1.6)
        self.event(self.hit + 0.5, "topple")
        for tx, w, z, h in self.rows:
            self.word(tx, [self.p + [x, -0.1, y] for x in (-w / 2, w / 2) for y in (z, z + h)], self.at + n * 0.04, self.first)

    def swing(self, t):
        q = self.hit - math.pi / 2 / self.om
        th = self.th0 * (1.0 if t < q else math.cos(self.om * (t - q)))
        top = self.p + [0, 0, 0.72 + self.len]
        return top, th

    def where(self, t, part=None):
        top, th = self.swing(t)
        return top - self.dir * math.sin(th) * self.len - np.array([0, 0, math.cos(th) * self.len])

    def pose(self, t):
        K, p = self.K, self.p
        if t < self.hit + 1.0:                                      # away on the left after that
            top, c = self.swing(t)[0], self.where(t)
            u = (top - c) / self.len
            x = np.cross([0, 1.0, 0], u)
            x /= np.linalg.norm(x)
            B = np.eye(4)
            B[:3, 0], B[:3, 1], B[:3, 2], B[:3, 3] = x, np.cross(u, x), u, c
            K.put(self.ball, B)
            K.put(self.belt, B)
            K.put(self.eye, B @ T(0, 0, self.r - 0.03))
            K.put(self.link, np.stack([B @ T(0, 0, self.r + 0.3 + i * 0.185) @ R(0, 0, 90 * (i % 2)) for i in range(self.nl)]))
        if t < self.first:
            for k, (f, g, x, z) in enumerate(self.whole):
                a = self.at + k * 0.04
                if t > a - 0.7:
                    M = T(*(p + [x, 0, z + drop(t, a, 5)]))
                    K.put(f, M)
                    K.put(g, M)
            return
        if t > self.until:
            return
        for ids, home, t0, v, spin, yaw, dep in self.bits:
            u = max(0.0, t - t0)
            rest = dep / 2 + 0.01
            G = 14.0
            tl = (v[2] + math.sqrt(v[2] ** 2 + 2 * G * max(home[2] - rest, 0))) / G      # when it lands
            if u < tl:
                q, turn, flat = home + v * u - [0, 0, G * u * u / 2], spin * u, 0.0
            else:
                w = u - tl
                vb = 0.24 * (G * tl - v[2])
                h = max(0.0, vb * w - G * w * w / 2)
                slide = (1 - math.exp(-4 * w)) / 4 * 0.5
                q = np.array([*(home + v * (tl + slide))[:2], rest + h])
                turn, flat = spin * tl, min(1.0, w / 0.22)
            end = np.array([-90.0, 0, yaw])
            e = turn + (np.round((turn - end) / 360) * 360 + end - turn) * flat     # settles on its back
            K.put(ids, np.repeat((T(*(p + q)) @ R(*e))[None], len(ids), 0))
        u = t - self.first
        if u < 1.6:
            d = self.dr
            q0 = np.stack([d[:, 0] * 1.1, d[:, 1] * 0.1, 0.7 + d[:, 2] * 0.6], 1)
            s = np.maximum(0, u - (1.1 - q0[:, 0]) / 10)
            q = q0 + self.dir * (3 + 2.5 * d[:, 3:4]) * s[:, None] + np.stack([0 * s, d[:, 4] * 2 * s, (2.6 + 2.4 * d[:, 5]) * s - 5.5 * s * s], 1)
            q[:, 2] = np.maximum(q[:, 2], 0.03)
            for i, j in enumerate(self.dust):
                if s[i] > 0:
                    K.put(j, T(*(p + q[i])) @ R(*(d[i, 5:8] * 700 * min(s[i], 0.8))))


ACTS = {"wreck": Wreck}
