"""Balls on a cloth: a small 2D table physics (rolling friction, ball on ball, cushions with real jaws, six pockets), a shot finder, and rolling
orientation, written to a cache that picture and sound share.

    T = Table()                                  # 9 ft: cloth 1.27 x 2.54 m, x across, y along, origin in the middle
    run = T.run([[0, -0.75], [-0.3, 0.9]], [vx, vy], secs=6)          # -> dict(pos[f, ball, 3], quat[f, ball, 4], hits[...]) at 240 per second
    T.find(...)                                  # tries thousands of shots and returns those that satisfy a wish"""
import math

import numpy as np
from numba import njit

R = 0.0286
RATE = 240


@njit(cache=True)
def _sim(p0, v0, n, seg, pock, hole, mu, eb, ec, sub, rate, jaws):
    m = len(p0)
    P = np.zeros((n, m, 2)); V = np.zeros((n, m, 2)); inp = np.full(m, -1); tin = np.full(m, -1.0)
    hits = np.zeros((400, 5)); nh = 0
    p, v = p0.copy(), v0.copy()
    dt = 1.0 / (rate * sub)
    for f in range(n):
        for i in range(m):
            P[f, i] = p[i]; V[f, i] = v[i]
        for s in range(sub):
            t = (f + s / sub) / rate
            for i in range(m):
                if inp[i] >= 0:
                    continue
                sp = math.hypot(v[i, 0], v[i, 1])
                if sp > 0:
                    d = min(sp, mu * 9.81 * dt)
                    v[i] *= (sp - d) / sp
                p[i] += v[i] * dt
                for k in range(len(pock)):
                    if math.hypot(p[i, 0] - pock[k, 0], p[i, 1] - pock[k, 1]) < hole:
                        inp[i] = k; tin[i] = t
                        hits[nh, 0], hits[nh, 1], hits[nh, 2], hits[nh, 3], hits[nh, 4] = t, 3, i, k, sp; nh = min(nh + 1, 399)
                        break
                if inp[i] >= 0:
                    continue
                for k in range(len(seg)):
                    ax, ay, bx, by = seg[k]
                    dx, dy = bx - ax, by - ay
                    u = ((p[i, 0] - ax) * dx + (p[i, 1] - ay) * dy) / (dx * dx + dy * dy)
                    u = min(1.0, max(0.0, u))
                    qx, qy = p[i, 0] - ax - u * dx, p[i, 1] - ay - u * dy
                    L = math.hypot(qx, qy)
                    if L < 0.0286 and L > 1e-9:
                        nx, ny = qx / L, qy / L
                        vn = v[i, 0] * nx + v[i, 1] * ny
                        p[i, 0] += (0.0286 - L) * nx; p[i, 1] += (0.0286 - L) * ny
                        if vn < 0:
                            v[i, 0] -= (1 + ec) * vn * nx; v[i, 1] -= (1 + ec) * vn * ny
                            if vn < -0.02:
                                hits[nh, 0], hits[nh, 1], hits[nh, 2], hits[nh, 3], hits[nh, 4] = t, 2, i, k, -vn; nh = min(nh + 1, 399)
            for i in range(m):
                if inp[i] >= 0: continue
                for j in range(i + 1, m):
                    if inp[j] >= 0: continue
                    dx, dy = p[j, 0] - p[i, 0], p[j, 1] - p[i, 1]
                    L = math.hypot(dx, dy)
                    if L < 2 * 0.0286 and L > 1e-9:
                        nx, ny = dx / L, dy / L
                        o = (2 * 0.0286 - L) / 2
                        p[i, 0] -= o * nx; p[i, 1] -= o * ny; p[j, 0] += o * nx; p[j, 1] += o * ny
                        vn = (v[j, 0] - v[i, 0]) * nx + (v[j, 1] - v[i, 1]) * ny
                        if vn < 0:
                            q = (1 + eb) / 2 * vn
                            v[i, 0] += q * nx; v[i, 1] += q * ny; v[j, 0] -= q * nx; v[j, 1] -= q * ny
                            if vn < -0.01:
                                hits[nh, 0], hits[nh, 1], hits[nh, 2], hits[nh, 3], hits[nh, 4] = t, 1, i, j, -vn; nh = min(nh + 1, 399)
    return P, V, inp, tin, hits[:nh]


def qmul(a, b):
    w, x, y, z = a; W, X, Y, Z = b
    return np.array([w * W - x * X - y * Y - z * Z, w * X + x * W + y * Z - z * Y, w * Y - x * Z + y * W + z * X, w * Z + x * Y - y * X + z * W])


class Table:
    def __init__(self, w=1.27, l=2.54, mouth=0.118, hole=0.066, mu=0.012):
        self.w, self.l, self.mouth, self.hole, self.mu = w, l, mouth, hole, mu
        X, Y = w / 2, l / 2
        o = 0.030                                          # corner pocket centres sit outside the corner
        self.pockets = np.array([[-X - o, Y + o], [X + o, Y + o], [-X - o, -Y - o], [X + o, -Y - o], [-X - 0.055, 0], [X + 0.055, 0]])
        c, s = mouth / math.sqrt(2), 0.062                 # corner cut, side cut
        j = 0.055                                          # depth of the jaws
        seg = []
        for sy in (-1, 1):                                 # short rails
            seg += [(-X + c, sy * Y, X - c, sy * Y), (-X + c, sy * Y, -X + c - j * 1.15, sy * (Y + j)), (X - c, sy * Y, X - c + j * 1.15, sy * (Y + j))]
        for sx in (-1, 1):                                 # long rails, two halves
            for sy in (-1, 1):
                seg += [(sx * X, sy * s, sx * X, sy * (Y - c)), (sx * X, sy * (Y - c), sx * (X + j), sy * (Y - c + j * 1.15)), (sx * X, sy * s, sx * (X + j), sy * (s - j * 0.25))]
        self.seg = np.array(seg, float)
        self.cut = (c, s, j)

    def run(self, balls, v, secs=6.0, sub=8, orient=True, eb=0.94, ec=0.75):
        p0 = np.array(balls, float); v0 = np.zeros_like(p0); v0[0] = v
        P, V, inp, tin, hits = _sim(p0, v0, int(secs * RATE), self.seg, self.pockets, self.hole, self.mu, eb, ec, sub, RATE, self.mouth)
        out = dict(P=P, V=V, pocket=inp, tin=tin, hits=[dict(t=float(h[0]), kind=["", "click", "cushion", "drop"][int(h[1])], a=int(h[2]), b=int(h[3]), v=float(h[4])) for h in hits])
        return self.finish(out) if orient else out

    def finish(self, r):
        """height and orientation: rolling without slip on the cloth, a fall over the lip into the pocket"""
        P, V = r["P"], r["V"]
        n, m = P.shape[:2]
        pos = np.zeros((n, m, 3)); quat = np.zeros((n, m, 4)); quat[0, :, 0] = 1
        pos[..., :2] = P; pos[..., 2] = R
        for i in range(m):
            q = quat[0, i].copy(); w = np.zeros(3)
            z, vz = R, 0.0
            pk = r["pocket"][i]; ti = r["tin"][i]
            xy = P[0, i].copy(); vxy = V[0, i].copy()
            for f in range(1, n):
                dt = 1 / RATE
                if pk >= 0 and f / RATE > ti:
                    c = self.pockets[pk]
                    vz -= 9.81 * dt; z += vz * dt
                    xy = xy + vxy * dt
                    d = xy - c; L = np.hypot(*d); lim = 0.062 - R      # the wall of the cup, reached from the lip in a tenth of a second
                    lim += max(0.0, 0.050 * (1 - (f / RATE - ti) / 0.10))
                    if L > lim:
                        nrm = d / L; xy = c + nrm * lim; vn = vxy @ nrm
                        if vn > 0: vxy = vxy - 1.35 * vn * nrm; w *= 0.8
                    if z < -0.10:
                        z = -0.10; vz = -0.25 * vz if vz < -0.2 else 0; vxy *= 0.5
                    pos[f, i] = (*xy, z)
                else:
                    xy, vxy = P[f, i].copy(), V[f, i].copy()
                    w = np.array([-vxy[1], vxy[0], 0]) / R
                a = np.linalg.norm(w) * dt
                if a > 1e-9:
                    ax = w / np.linalg.norm(w)
                    q = qmul(np.array([math.cos(a / 2), *(math.sin(a / 2) * ax)]), q); q /= np.linalg.norm(q)
                quat[f, i] = q
        r["pos"], r["quat"] = pos, quat
        return r

    def find(self, make, want, n=20000, seed=1, secs=5.0):
        """make(rng) -> (balls, v); want(run) -> a cost or None. -> the best shots [(cost, balls, v)]"""
        rng = np.random.default_rng(seed); best = []
        for _ in range(n):
            b, v = make(rng)
            r = self.run(b, v, secs, sub=5, orient=False)
            c = want(r)
            if c is not None:
                best.append((c, b, v))
        return sorted(best, key=lambda x: x[0])[:10]
