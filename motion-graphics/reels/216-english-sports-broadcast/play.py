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
        d = np.array(s.get("cue_dir", [0, -1, .085]), float); d /= np.linalg.norm(d); gap = cap.feather(t, hit, s.get("amp", .05), s.get("cue_in"))
        if gap is not None: out.append(dict(cue="cue", at=np.array([*SPOT, R]) + d * (R + gap), dir=d))
    if not good:
        for i in (1, 2):
            p, q = at(run, i, a if "clock" in s else (0 if t < hit else (t - hit) * s.get("speed", 1.0))); out.append(dict(ball="invoice", at=p, q=(q * face(*s.get("inv", (-math.pi / 2, .3)))).as_quat(), dark=1.0 if p[2] > 0 else max(.12, 1 + p[2] / .075)))
    return out
