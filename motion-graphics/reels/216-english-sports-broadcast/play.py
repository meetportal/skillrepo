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
    jaw = np.array([-0.609, 1.172]); a1, a2 = np.array([-0.224, 0.165]), np.array([-0.364, 0.60])
    hit = 0.80
    E = _path([(0, hit, glide(SPOT, jaw, hit, 2.1)), (hit, hit + .10, glide(jaw, [-0.578, 1.252], .10, .5)), (hit + .10, hit + .22, glide([-0.578, 1.252], [-0.622, 1.268], .12, .3)), (hit + .22, hit + .42, glide([-0.622, 1.268], [-0.660, 1.300], .20, .25))], SPOT)
    I1 = _path([(0.35, 3.15, glide(a1, (-.600, 1.262), 2.80, .22))], a1); I2 = _path([(0.53, 2.35, glide(a2, (-.604, 1.258), 1.82, .30))], a2)      # the one in front stays in front
    first = T.finish(dict(P=np.stack([E[0], I1[0], I2[0]], 1), V=np.stack([E[1], I1[1], I2[1]], 1), pocket=np.zeros(3, int), tin=np.array([hit + .42, 3.15, 2.35])))
    # second try: slow, dies on the lip, hangs, falls
    edge = np.array([.605, 1.269]); G = 2.25                  # through the middle of the mouth, not along the jaw
    P, V = _path([(0, G, glide(SPOT, edge, G, .035))], SPOT); d = (good - edge) / np.linalg.norm(good - edge)          # it tips over the lip towards the middle of the hole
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
                vz -= 9.81 / 240; z = max(-0.105, z + vz / 240); h = min(0.072, h + vh / 240); pos[f, 0] = (*(edge + d * h), z)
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


UP = Rotation.from_matrix(np.array([[0, 1, 0], [0, 0, 1], [1, 0, 0]], float))      # the mark looks up, its top to +y


def live(F, s, t):
    """-> the balls and cues of shot s at film time t"""
    C = play(); act = s.get("act", "rest"); a = F.clock(s, t); good = s.get("side") == "good"; run = C["second"] if good else C["first"]; out = []
    q0 = face(s.get("face", math.pi / 2), s.get("nod", 0.0))
    if "show" in s:                                        # turned at the start so that at action second show[0] the mark looks to show[1], upright
        q0 = at(run, 0, s["show"][0])[1].inv() * face(s["show"][1], s["show"][2] if len(s["show"]) > 2 else 0.0)
    hit = F.t(s["hit"]) if "hit" in s else 1e9
    if "clock" in s: hit = -1e9 if a >= 0 else 1e9
    skin = "good" if good or ("swap" in s and t >= F.t(s["swap"])) else "bad"      # the replay hands the player another ball
    if "clock" in s: p, q = at(run, 0, a); q = q * q0
    elif t < hit:
        p, q = np.array([*SPOT, R]), q0
        if "rest" in s:                                    # placed with a twist: it turns, slows down and shows the sender
            e = F.t(s["rest"]); T = e - s["t0"]; d = max(0.0, e - t) / T; q = face(s["face"] + s.get("spin", 5.0) * d * d, s.get("nod", 0.0) + .10 * d * math.sin(t * 17))
    else: p, q = at(run, 0, (t - hit) * s.get("speed", 1.0)); q = q * q0
    dark = 1.0 if p[2] > 0 else max(.12, 1 + p[2] / .075)
    if s.get("ball", True) and p[2] > -.085: out.append(dict(ball=skin, at=p, q=q.as_quat(), dark=dark))
    if s.get("cue", True):
        d = np.array(s.get("cue_dir", [-.31, -.95, .085] if good else [.31, -.95, .085]), float); d /= np.linalg.norm(d); gap = cap.feather(t, hit, s.get("amp", .05), F.t(s["cue_in"]) if "cue_in" in s else None, 1.35 * (s.get("speed", 1.0) if good else 1.9 * s.get("speed", 1.0)))
        if gap is not None: out.append(dict(cue="cue_good" if good else "cue", at=np.array([*SPOT, R]) + d * (R + gap), dir=d))
    if not good:
        for i in (1, 2):
            p, q = at(run, i, a if "clock" in s else (0 if t < hit else (t - hit) * s.get("speed", 1.0))); out.append(dict(ball="invoice", at=p, q=(q * (at(run, i, s["inv"])[1].inv() * UP if "inv" in s else face(-math.pi / 2, .3))).as_quat(), dark=1.0 if p[2] > 0 else max(.12, 1 + p[2] / .075)))
    return out


def confetti(x, t, cam, n=520):
    """paper falls through the light: real pieces at real places, turning, blurred by how far they are from the focus"""
    import cv2
    g = np.random.default_rng(8); P = np.stack([g.uniform(-2.6, 2.6, n), g.uniform(-3.6, 5.2, n), g.uniform(1.2, 13.5, n)], 1); w, ph, v = g.uniform(3, 8, n), g.uniform(0, 6.3, n), g.uniform(.75, 1.15, n)
    C = np.array([(1.5, 1.45, 1.35), (.05, .95, .32), (1.5, .95, .12), (1.5, 1.45, 1.35)])[g.integers(0, 4, n)]; P[:, 2] = P[:, 2] - v * t; P[:, 0] += .10 * np.sin(t * 2.1 + ph); P[:, 1] += .08 * np.cos(t * 1.7 + ph); q = cam.px(P)
    for i in np.argsort(-q[:, 2]):
        X, Y, d = q[i]
        if d < .5 or P[i, 2] < -.7: continue
        L = .030 * cam.F / d; b = cam.mm / cam.f / 1000 * cam.F * abs(1 / d - 1 / cam.focus) / 2 + v[i] / 60 * cam.F / d * .5; m = int(L + 2 * b + 4)
        if not (-m < X < x.shape[1] + m and -m < Y < x.shape[0] + m) or m > 400: continue
        a, k = ph[i] + t * w[i] * .4, abs(math.cos(t * w[i] + ph[i])) * .9 + .1; e, f = np.array([math.cos(a), math.sin(a)]) * L, np.array([-math.sin(a), math.cos(a)]) * L * .45 * k
        pic = np.zeros((2 * m, 2 * m), np.uint8); c = np.array([m + X % 1, m + Y % 1]); cv2.fillPoly(pic, [np.round(np.array([c + e / 2 + f / 2, c - e / 2 + f / 2, c - e / 2 - f / 2, c + e / 2 - f / 2]) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        al = cv2.GaussianBlur(pic.astype(np.float32) / 255, (0, 0), max(.4, b * .6))[..., None]; x0, y0 = int(X // 1) - m, int(Y // 1) - m; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(x.shape[1], x0 + 2 * m), min(x.shape[0], y0 + 2 * m)
        if X1 > X0 and Y1 > Y0: z = al[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; r = x[Y0:Y1, X0:X1]; r *= 1 - z; r += z * C[i] * (.35 + .55 * k)
    return x


def effects(lab, s, x, t, cam, geo):
    """chalk: a breath of blue dust where the tip has hit"""
    import cv2
    if s.get("paper"): x = confetti(x, t - lab.film.t(s["paper"]), cam)
    if "hit" not in s: return x
    a = (t - lab.film.t(s["hit"])) * max(.5, s.get("speed", 1.0) * 2)
    if not 0 < a < .5: return x
    d = np.array([.31, -.95, .1]) * (1 if s.get("side") != "good" else np.array([-1, 1, 1])); q = cam.px(np.array([*SPOT, R]) + d * (R + .01 + .02 * a) + [0, 0, .014 * a])[0]; k = cam.F / q[2]; r = (.010 + .055 * (1 - math.exp(-a * 7))) * k
    if "_dust" not in _C:
        g = np.random.default_rng(2); n = sum(cv2.resize(g.random((m, m)).astype(np.float32), (512, 512), interpolation=cv2.INTER_CUBIC) * w for m, w in ((6, .5), (14, .3), (34, .2))); yy, xx = np.mgrid[-1:1:512j, -1:1:512j]
        _C["_dust"] = (np.clip((n - .22) * 1.5, 0, 1) * np.clip(1 - np.hypot(xx, yy), 0, 1) ** 1.3).astype(np.float32)
    m = int(2 * r); h, w = x.shape[:2]
    if m < 4: return x
    al = cv2.resize(_C["_dust"], (m, m)) * .22 * (1 - a / .5) ** 1.5 * (1 if s.get("side") != "good" else .5); x0, y0 = int(q[0] - r), int(q[1] - r); X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(w, x0 + m), min(h, y0 + m)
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
    add(S["faces"]["t0"] + .05, "gasp", gain=1); add(S["crowd"]["t0"] + .22, "click", size=.7, gain=2); add(S["crowd"]["t0"] + .6, "click", size=.6, gain=1)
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
    t = film_time(S["inbox"], 2.93) or W(50); add(t, "drop", gain=4, speed=.8, pan=.2); add(t + .05, "relay", gain=1); t = S["goal"]["t0"]; add(t + .02, "low", gain=-3); add(t, "lift", secs=2.2, gain=0); add(t + .25, "cheer", secs=6.2, gain=0); add(W(54, .3, True), "applause", secs=4.6, gain=-1)
    for n in ("free", "url", "pay"):
        if n in S: add(S[n]["t0"], "led", gain=4); add(S[n]["t0"], "relay", gain=-3)
    return E


def ground(lab, s, x, geo, cam):
    """the way to the pocket glows on the cloth in front of the rolling ball: dashes in light, soft at the edge"""
    P = geo[0]; a, b = SPOT, np.array([.605, 1.269]); u = (b - a) / np.linalg.norm(b - a); q = P[..., :2] - a; along, off = q @ u, np.abs(q @ np.array([-u[1], u[0]]))
    m = np.clip(1.5 - off / .006, 0, 1) * (np.abs(P[..., 2]) < .004) * np.clip((.5 - np.abs((along / .115) % 1 - .5) * 1.0 - .19) / .03, 0, 1) * (along > 0) * (along < np.linalg.norm(b - a) - .02)
    import cv2
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6); g = cv2.GaussianBlur(m, (0, 0), 14); return x + (m[..., None] * .85 + g[..., None] * .35) * np.array([.10, 1.0, .38], np.float32)
