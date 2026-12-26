"""Film A, the match: where the balls and the cue are at every moment. No Blender here: picture, sound and checks share it."""
import math

import numpy as np
from scipy.spatial.transform import Rotation

import cast_arena_play as cap
import cast_sim as cs

R = cs.R
SPOT = np.array([0.0, -0.72])


# ---------------------------------------------------------------- the match, in action seconds, shared by picture and sound
def glide(a, b, T, v1=0.0):
    """straight roll from a to b in T seconds, slowing down evenly to speed v1 -> f(t) -> (xy, v)"""
    a, b = np.array(a, float), np.array(b, float); D = np.linalg.norm(b - a); u = (b - a) / D; v0 = 2 * D / T - v1; ac = (v1 - v0) / T
    return lambda t: (a + u * (v0 * t + ac * t * t / 2), u * (v0 + ac * t))


def _path(run, start, n=240 * 7):
    """times of a list of glides -> positions at 240 per second"""
    P, V = np.zeros((n, 2)), np.zeros((n, 2)); p = np.array(start, float)
    for f in range(n):
        t = f / 240; q = [r for r in run if r[0] <= t]
        if q:
            t0, t1, g = q[-1]
            p, v = g(min(t, t1) - t0); V[f] = v if t < t1 else 0
        P[f] = p
    return P, V


_C = {}


def play():
    if _C: return _C
    T = cs.Table(); bad, good = T.pockets[0], T.pockets[1]
    # first try: far too fast. It clips two invoices and drags them along
    lip = lambda p, k: p + (SPOT - p) / np.linalg.norm(SPOT - p) * k  # noqa: E731
    jaw = np.array([-0.612, 1.168]); a1, a2 = np.array([-0.235, 0.16]), np.array([-0.315, 0.60])
    hit = 0.80
    E = _path([(0, hit, glide(SPOT, jaw, hit, 2.1)), (hit, hit + .10, glide(jaw, [-0.655, 1.205], .10, .5)), (hit + .10, hit + .22, glide([-0.655, 1.205], [-0.603, 1.232], .12, .35)), (hit + .22, hit + .42, glide([-0.603, 1.232], [-0.655, 1.292], .20, .25))], SPOT)
    I1 = _path([(0.32, 2.35, glide(a1, lip(bad, .06), 2.03, .32))], a1); I2 = _path([(0.52, 3.15, glide(a2, lip(bad, .06) + (0.012, -.004), 2.63, .22))], a2)
    first = T.finish(dict(P=np.stack([E[0], I1[0], I2[0]], 1), V=np.stack([E[1], I1[1], I2[1]], 1), pocket=np.zeros(3, int), tin=np.array([hit + .42, 2.35, 3.15])))
    # second try: slow, dies on the lip, hangs, falls
    edge = lip(good, 0.0672); G = 2.25
    P, V = _path([(0, G, glide(SPOT, edge, G, .035))], SPOT); d = (good - SPOT) / np.linalg.norm(good - SPOT)
    n = len(P); pos = np.zeros((n, 1, 3)); th, w, vh, z, fall = 0.0, 0.0, 0.0, R, False; s = 0.0
    for f in range(n):
        t = f / 240 - G
        pos[f, 0] = (*P[f], R)
        if t > 0:
            if t < 0.42: s = 0.0016 * math.sin(t * 15) * math.exp(-t * 3) + 0.0011 * (t / .42) ** 2; th, w = 0.06, 0.25; pos[f, 0] = (*(edge + d * s), R)
            elif not fall:                                 # tips over the edge, which stays under it
                w += 9.81 / (1.4 * R) * math.sin(th) / 240; th += w / 240; pos[f, 0] = (*(edge + d * (s + R * math.sin(th))), R * math.cos(th))
                if th > 0.95: fall = True; vh, z, vz, h = w * R * math.cos(th), R * math.cos(th), -w * R * math.sin(th), s + R * math.sin(th)
            else:
                vz -= 9.81 / 240; z = max(-0.105, z + vz / 240); h = min(0.095, h + vh / 240); pos[f, 0] = (*(edge + d * h), z)
        V[f] = (pos[f, 0, :2] - pos[max(0, f - 1), 0, :2]) * 240
    second = T.finish(dict(P=pos[..., :2].copy(), V=V[:, None], pocket=np.array([-1]), tin=np.array([-1.0]))); second["pos"] = pos
    # turn the ball at rest: the envelope up and towards the player's side
    _C.update(first=first, second=second, G=G, hit=hit); return _C


def at(run, i, t):
    n = len(run["pos"]); x = min(max(t, 0) * 240, n - 1.001); f = int(x); k = x - f
    p = run["pos"][f, i] * (1 - k) + run["pos"][f + 1, i] * k; q = Rotation.from_quat(run["quat"][f if k < .5 else f + 1, i][[1, 2, 3, 0]])
    return p, q



def face(turn, tilt=0.0):
    """a ball at rest: turn = compass angle the envelope looks to (0 = +x, pi/2 = +y); the sender is on its back"""
    return Rotation.from_euler("yz", [tilt, turn])


def live(F, s, t):
    """-> the balls and cues of shot s at film time t"""
    C = play(); act = s.get("act", "rest"); a = F.clock(s, t); good = s.get("side") == "good"; run = C["second"] if good else C["first"]; out = []
    q0 = face(s.get("face", math.pi / 2), s.get("nod", 0.0)); hit = F.t(s["hit"]) if "hit" in s else 1e9
    if "clock" in s: hit = -1e9 if a >= 0 else 1e9
    skin = "good" if good else "bad"
    if "clock" in s: p, q = at(run, 0, a); q = q * q0
    elif t < hit:
        p, q = np.array([*SPOT, R]), q0
        if "rest" in s:                                    # placed with a twist: it turns, slows down and shows the sender
            e = F.t(s["rest"]); T = e - s["t0"]; d = max(0.0, e - t) / T; q = face(s["face"] + s.get("spin", 5.0) * d * d, s.get("nod", 0.0) + .10 * d * math.sin(t * 17))
    else: p, q = at(run, 0, (t - hit) * s.get("speed", 1.0)); q = q * q0
    dark = 1.0 if p[2] > 0 else max(.12, 1 + p[2] / .075)
    if s.get("ball", True): out.append(dict(ball=skin, at=p, q=q.as_quat(), dark=dark))
    if s.get("cue", True):
        d = np.array(s.get("cue_dir", [-.31, -.95, .085] if good else [.31, -.95, .085]), float); d /= np.linalg.norm(d); gap = cap.feather(t, hit, s.get("amp", .05), s.get("cue_in"))
        if gap is not None: out.append(dict(cue="cue", at=np.array([*SPOT, R]) + d * (R + gap), dir=d))
    if not good:
        for i in (1, 2):
            p, q = at(run, i, a if "clock" in s else (0 if t < hit else (t - hit) * s.get("speed", 1.0))); out.append(dict(ball="invoice", at=p, q=(q * face(*s.get("inv", (-math.pi / 2, .3)))).as_quat(), dark=1.0 if p[2] > 0 else max(.12, 1 + p[2] / .075)))
    return out


def effects(lab, s, x, t, cam, geo):
    """chalk: a breath of blue dust where the tip has hit"""
    import cv2
    if "hit" not in s: return x
    a = (t - lab.film.t(s["hit"])) * max(.5, s.get("speed", 1.0) * 2)
    if not 0 < a < .5: return x
    d = np.array([.31, -.95, .1]) * (1 if s.get("side") != "good" else np.array([-1, 1, 1])); q = cam.px(np.array([*SPOT, R]) + d * (R + .01 + .02 * a) + [0, 0, .014 * a])[0]; k = cam.F / q[2]; r = (.010 + .055 * (1 - math.exp(-a * 7))) * k
    if "_dust" not in _C:
        g = np.random.default_rng(2); n = sum(cv2.resize(g.random((m, m)).astype(np.float32), (512, 512), interpolation=cv2.INTER_CUBIC) * w for m, w in ((6, .5), (14, .3), (34, .2))); yy, xx = np.mgrid[-1:1:512j, -1:1:512j]
        _C["_dust"] = (np.clip((n - .33) * 2.6, 0, 1) * np.clip(1 - np.hypot(xx, yy), 0, 1) ** 1.3).astype(np.float32)
    m = int(2 * r); h, w = x.shape[:2]
    if m < 4: return x
    al = cv2.resize(_C["_dust"], (m, m)) * .85 * (1 - a / .5) ** 1.5 * (1 if s.get("side") != "good" else .5); x0, y0 = int(q[0] - r), int(q[1] - r); X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(w, x0 + m), min(h, y0 + m)
    if X1 > X0 and Y1 > Y0: b = al[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0, None]; x[Y0:Y1, X0:X1] = x[Y0:Y1, X0:X1] * (1 - b) + b * np.array([.10, .30, .75], np.float32)
    return x


def sounds(F):
    """events for tools/cast_sound.py, from the same clock as the picture"""
    C = play(); E = []; add = lambda t, kind, **k: E.append(dict(t=round(float(t), 3), kind=kind, **k))  # noqa: E731
    def film_time(s, a):                                    # the moment a shot shows action second a
        k = [(F.t(x), y) for x, y in s["clock"]]
        for (x0, y0), (x1, y1) in zip(k, k[1:]):
            if min(y0, y1) <= a <= max(y0, y1) and y1 > y0 and s["t0"] <= x0 + (x1 - x0) * (a - y0) / (y1 - y0) <= s["t1"]: return x0 + (x1 - x0) * (a - y0) / (y1 - y0)
    S = {s["name"]: s for s in F.shots}; W = lambda i, p=0, e=False: F.t({"word": i, "plus": p, "end": e})  # noqa: E731
    add(0, "room", secs=F.duration, env=[[0, 0], [7.4, -2], [8, 2], [10, 0], [13, -4], [19, -6], [20.8, -8], [21.5, 2]]); add(0, "led", gain=2); add(0.02, "slide", secs=.5)
    add(S["wide"]["t0"], "relay", gain=-6, pan=-.2); add(S["wide"]["t0"] + .1, "murmur", secs=1.5, gain=-6); add(S["player"]["t0"], "hush", secs=3.5, gain=-3)
    hit = F.t(S["main"]["hit"]); add(hit - .55, "slide", secs=.45); add(hit, "cue", gain=5, size=1.3); add(hit, "low", gain=-4); add(hit + .02, "roll", secs=.5, gain=3)
    add(S["crowd"]["t0"] + .05, "gasp", gain=1); add(S["crowd"]["t0"] + .55, "click", size=.7, gain=2); add(S["crowd"]["t0"] + 1.15, "click", size=.6, gain=1)
    s = S["spam"]
    for a, k, g in ((C["hit"], "cushion", 2), (C["hit"] + .10, "rattle", 2), (C["hit"] + .22, "cushion", -3), (C["hit"] + .42, "drop", 4)):
        t = film_time(s, a)
        if t: add(t, k, gain=g, pan=-.25)
    add(W(26), "low", gain=0); add(W(26), "relay", gain=2); add(W(26, .05), "groan", gain=-2)
    for a in (2.35, 3.15):
        t = film_time(S["invoices"], a)
        if t: add(t, "drop", gain=3, pan=-.15)
    add(S["invoices"]["t0"], "roll", secs=1.6, gain=4)
    add(S["replay"]["t0"], "wipe", gain=0); add(S["replay"]["t0"] + .25, "rewind", secs=.8, gain=0); add(W(36, .25), "pen", secs=.3, gain=3); add(W(37), "pen", secs=.55, gain=4)
    add(S["new"]["t0"], "led", gain=3); add(S["new"]["t0"], "lift", secs=1.3, gain=-5); add(S["new"]["t0"] + .02, "roll", secs=.5, gain=0)
    for i in range(3): add(S["warmup"]["t0"] + .1 + .5 * i, "slide", secs=.4, gain=1)
    h = F.t(S["warmup"]["hit"]); add(h, "cue", gain=1, size=.6, speed=.8); add(h + .03, "roll", secs=S["inbox"]["t0"] + .1 - h, gain=6, env=[[0, 1], [1.2, .5], [1.9, .1]])
    t = film_time(S["inbox"], 2.95) or W(50); add(t, "drop", gain=4, speed=.8, pan=.2); add(t + .05, "relay", gain=1); add(t, "lift", secs=2.2, gain=0); add(t + .22, "cheer", secs=6.2, gain=0); add(W(54, .3, True), "applause", secs=4.6, gain=-1)
    for n in ("free", "url", "pay"):
        if n in S: add(S[n]["t0"], "led", gain=4); add(S[n]["t0"], "relay", gain=-3)
    return E
