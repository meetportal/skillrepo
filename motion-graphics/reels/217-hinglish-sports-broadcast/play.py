"""Clock, easing and physics of reel 217. No bpy here: the same numbers serve picture, graphics and sound."""
import math, functools, os, pathlib
import numpy as np
FPS = 30; DUR = 28.8; SNAP = 9.36
THREADS = ((1.0, .36, .04), (.03, .75, .70), (.62, .25, 1.0))

def ease(t, a, b, p=2.0):
    u = min(1, max(0, (t - a) / (b - a))); return u ** p / (u ** p + (1 - u) ** p)
def jolt(t, at, a):
    d = t - at; return np.zeros(3) if d < 0 or d > .5 else np.array([math.sin(d * 70), 0, math.cos(d * 83)]) * a * math.exp(-d * 11)
def spin(t):
    """Turns of the hasty spool in radians: a tug, then it runs away."""
    d = max(0, t - 3.62); return 3 * d + 26 * max(0, d - .30) ** 1.6

class Train_:
    """A string with a kite every 1.35 m. Before the cut it stands in the wind, after it the points fall freely (Verlet)."""
    N = 13; GAP = 1.35; SUB = 4
    def __init__(s):
        s.n = s.N * s.SUB + 10; s.h = s.GAP / s.SUB; k = np.arange(s.n) * s.h
        # standing curve: steep at the foot, flatter above
        a = np.radians(72 - 26 * (k / k[-1])); s.base = np.c_[-np.cumsum(np.cos(a)) * s.h * .62, np.cumsum(np.cos(a)) * s.h * .55, np.cumsum(np.sin(a)) * s.h]; s.base -= s.base[8]
        s.k = k; s.idx = [8 + i * s.SUB for i in range(s.N)]
    def stand(s, t):
        w = np.linspace(.02, 1, s.n)[:, None]; k = s.k[:, None]
        return s.base + w * np.c_[.28 * np.sin(1.9 * t - k * .35), .12 * np.sin(1.3 * t - k * .3), .16 * np.sin(2.3 * t - k * .5 + 1)] + w * .04 * np.sin(6 * t - k * 1.7) * [1, 0, .6]
    def at(s, d): d = d + s.h * 8; f = min(max(d / s.h, 0), s.n - 1.001); i = int(f); return s.base[i] * (1 - f + i) + s.base[i + 1] * (f - i)
    @functools.cached_property
    def fall(s):
        """Positions 240 times a second for 5 s after the cut."""
        dt = 1 / 240; p = s.stand(SNAP).copy(); q = p - (s.stand(SNAP) - s.stand(SNAP - dt)); out = [p.copy()]; heavy = np.zeros(s.n); heavy[s.idx] = 1; R = np.random.default_rng(3)
        gust = R.uniform(0, 6.28, (s.n, 3))
        tension = np.zeros_like(p); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
        q -= T * dt * 5.0 * np.exp(-np.arange(s.n) / 14.0)[:, None]                        # the released end whips up along the line
        for i in range(1200):
            t = i * dt; v = (p - q) / dt; wind = np.array([-3.4, 1.6, 0]) * (1 + .3 * math.sin(3 * t))
            lift = heavy[:, None] * (np.array([0, 0, 9.0]) * math.exp(-t * 3.0) + 5.5 * np.sin(gust + t * np.array([5.1, 4.3, 6.2]) + np.arange(s.n)[:, None] * .7) * min(1, t * 2))
            drag = (.9 + 2.0 * heavy)[:, None]; a = np.array([0, 0, -9.0]) + lift - drag * (v - wind) * .9
            nq = p.copy(); p = p + (p - q) + a * dt * dt; q = nq
            for _ in range(14):
                d = p[1:] - p[:-1]; L = np.linalg.norm(d, axis=1)[:, None]; c = d * (np.maximum(0, L - s.h) / (L + 1e-9)) * .5; p[:-1] += c; p[1:] -= c
            out.append(p.copy())
        return np.array(out)
    def line(s, t, cut):
        if cut is None or t <= cut: return s.stand(t)
        f = min((t - cut) * 240 * 1.35, 1198.99); i = int(f); return s.fall[i] * (1 - f + i) + s.fall[i + 1] * (f - i)
    def kite(s, t, i, cut):
        """Place and turn of kite i: hangs with its breast to the wind; cut loose it tumbles like a leaf."""
        p = s.line(t, cut)[s.idx[i]]; r = ((.42 if cut is not None else -.30) + .06 * math.sin(2.2 * t + i), .16 * math.sin(2.4 * t - i * .8), -.25 + .08 * math.sin(1.7 * t - i * .5))
        if cut is not None and t > cut + i * .035:
            d = t - cut - i * .035; g = 1 - math.exp(-d * 2.2); r = (r[0] + g * (1.1 * math.sin(4.6 * d + i) + .9), r[1] + g * (2.6 * math.sin(2.1 * d + i * 1.9) + .5 * d * (-1) ** i), r[2] + g * 1.2 * math.sin(3.3 * d + i * 2.3))
        return p, r
TRAIN = Train_()
