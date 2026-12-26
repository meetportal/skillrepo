"""Shared parts of the marker board films: the film file, times, the camera, light over time.

World: metres. The drawing surface is the plane y = 0, x to the right, z up (0 = eye height), the camera usually at negative y.
"""
import json
import math
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
FPS, W, H = 30, 1080, 1920
SAFE = (70, 270, 1010, 1300)


def out_dir(film):
    d = ROOT / "out/board" / film
    d.mkdir(parents=True, exist_ok=True)
    return d


def load_spec(film):
    p = ROOT / "reels" / film / "film.json"
    spec = json.loads(p.read_text())
    spec["id"] = film
    w = ROOT / "studio/public/vo" / film / "words.json"
    spec["voice"] = json.loads(w.read_text()) if w.exists() else []
    spec.setdefault("vo_at", 0.25)
    return spec


def when(spec, x):
    """seconds in the film from a number, {"word": i, "end": true, "plus": s} or {"line": n, "plus": s}"""
    if isinstance(x, (int, float)):
        return float(x)
    plus = float(x.get("plus", 0))
    if "at" in x:
        return float(x["at"]) + plus
    ws = spec["voice"]
    if "word" in x:
        w = ws[x["word"]]
    else:
        ls = [w for w in ws if w["line"] == x["line"]]
        w = ls[-1] if x.get("end") else ls[0]
    return spec["vo_at"] + (w["end"] if x.get("end") else w["start"]) + plus


# ---------------------------------------------------------------- easing and noise
def ease(p, how="soft"):
    p = min(1.0, max(0.0, p))
    if how == "linear":
        return p
    if how == "in":
        return p * p * (1.6 - 0.6 * p)
    if how == "out":
        return 1 - (1 - p) ** 2.6
    if how == "inout":
        return p * p * p * (p * (p * 6 - 15) + 10)
    if how == "land":                                    # arrives with weight: quick, then a long settling
        return 1 - (1 - p) ** 4
    return 0.35 * p + 0.65 * p * p * (3 - 2 * p)           # soft: never quite still at either end


def h01(*k):
    x = 2166136261
    for c in "|".join(map(str, k)).encode():
        x = ((x ^ c) * 16777619) & 0xFFFFFFFF
    x ^= x >> 13
    x = (x * 0x5BD1E995) & 0xFFFFFFFF
    return ((x ^ (x >> 15)) & 0xFFFFFF) / 0xFFFFFF


def drift(t, seed, rate=0.7):
    """slow smooth noise, about -1 to 1: a hand holding a camera"""
    return sum(math.sin(2 * math.pi * rate * f * t + 6.283 * h01(seed, i)) * a for i, (f, a) in enumerate(((1, 0.55), (1.73, 0.3), (3.1, 0.13))))


# ---------------------------------------------------------------- light
def light_at(spec, groups, t):
    """strength (rgb) of every lamp group at time t"""
    cur = {g: np.ones(3) for g in groups}
    for e in sorted(spec["_light"], key=lambda e: e["t"]):
        if t < e["t"]:
            break
        secs = e.get("secs", 0.4)
        for g, v in e["set"].items():
            if g not in cur:
                continue
            to = np.ones(3) * np.asarray(v, float)
            p = 1.0 if secs <= 0 else min(1.0, (t - e["t"]) / secs)
            how = e.get("how", "fade")
            if how == "snap":
                p = 1.0
            elif how == "fail":                           # a lamp that dies: two dips, never strobing
                p = min(1.0, p * p * (3 - 2 * p) + (0.22 * math.sin(math.pi * p) * math.sin(2 * math.pi * 1.6 * p)))
            else:
                p = p * p * (3 - 2 * p)
            cur[g] = cur[g] + (to - cur[g]) * p
    return cur


def cells_at(spec, n, name, t):
    """strength of every lit window (cell) of the quad `name` at time t"""
    g = np.ones(n)
    for e in sorted(spec["_windows"], key=lambda e: e["t"]):
        if e.get("of", "main") != name or t < e["t"]:
            continue
        which = range(n) if e.get("which", "all") == "all" else e["which"]
        k = max(1, len(which) - 1)
        for j, i in enumerate(which):
            order = {"list": j / k, "random": h01("w", e["t"], i), "up": 1 - (i // e.get("cols", 5)) / max(1, (n - 1) // e.get("cols", 5)),
                     "down": (i // e.get("cols", 5)) / max(1, (n - 1) // e.get("cols", 5)), "together": 0}[e.get("wave", "list")]
            t0 = e["t"] + order * e.get("spread", 0.0)
            p = min(1.0, max(0.0, (t - t0) / max(1e-3, e.get("secs", 0.12))))
            to = e["to"]
            v = g[i] + (to - g[i]) * p
            if to > g[i] and p > 0:                       # a lamp coming on overshoots a little and settles
                v += 0.25 * to * math.exp(-(t - t0) / 0.18) * min(1, (t - t0) / 0.05)
            g[i] = v
    return g


# ---------------------------------------------------------------- camera
class Pose:
    __slots__ = ("eye", "look", "fov", "focus", "ap", "roll")

    def __init__(self, k):
        self.eye = np.asarray(k["eye"], float)
        self.look = np.asarray(k["look"], float)
        self.fov = float(k.get("fov", 46))
        self.roll = float(k.get("roll", 0))
        self.ap = float(k.get("ap", 8)) / 1000
        f = k.get("focus")
        fw = self.look - self.eye
        d = np.linalg.norm(fw)
        if f is None:
            self.focus = d
        elif isinstance(f, (int, float)):
            self.focus = float(f)
        else:                                            # a point in the world
            self.focus = float((np.asarray(f, float) - self.eye) @ fw / d)

    def vec(self):
        return np.concatenate([self.eye, self.look, [self.fov, 1 / self.focus, self.ap, self.roll]])


def camera(shot, t):
    """eye, look, fov, 1/focus, aperture, roll at film time t"""
    ks = shot["path"]
    v = [Pose(k).vec() for k in ks]
    p = (t - shot["t0"]) / max(1e-6, shot["t1"] - shot["t0"])
    p = p if shot.get("ease") == "linear" else ease(p, shot.get("ease", "soft"))
    if len(v) == 1:
        c = v[0].copy()
    else:
        ts = [k.get("t", i / (len(ks) - 1)) for i, k in enumerate(ks)]
        i = max(0, min(len(v) - 2, int(np.searchsorted(ts, p, "right")) - 1))
        h = ts[i + 1] - ts[i]
        q = (p - ts[i]) / h
        def tan(j):                                      # monotone enough: finite difference tangents
            if j == 0:
                return (v[1] - v[0]) / (ts[1] - ts[0])
            if j == len(v) - 1:
                return (v[-1] - v[-2]) / (ts[-1] - ts[-2])
            return 0.5 * ((v[j + 1] - v[j]) / (ts[j + 1] - ts[j]) + (v[j] - v[j - 1]) / (ts[j] - ts[j - 1]))
        q2, q3 = q * q, q * q * q
        c = (2 * q3 - 3 * q2 + 1) * v[i] + (q3 - 2 * q2 + q) * h * tan(i) + (-2 * q3 + 3 * q2) * v[i + 1] + (q3 - q2) * h * tan(i + 1)
    hand = shot.get("hand", 0.4)
    if hand:
        near = min(1.0, 1 / max(c[7], 0.2) / 2.6)          # a camera close to the glass is held steadier in metres
        for a in range(3):
            c[a] += hand * 0.006 * near * drift(t, f"e{a}", 0.45)
            c[3 + a] += hand * 0.008 * near * drift(t, f"l{a}", 0.5)
        c[9] += hand * 0.12 * drift(t, "r", 0.4)
    for k in shot.get("_kick", []):                      # a blow: short, decaying
        d = t - k["t"]
        if 0 <= d < 0.7:
            a = k.get("amount", 1.0) * 0.012 * near_of(c) * math.exp(-d / 0.13)
            c[3] += a * math.sin(2 * math.pi * 9 * d)
            c[5] += a * 0.8 * math.cos(2 * math.pi * 11 * d)
    return c


def near_of(c):
    return min(1.0, 1 / max(c[7], 0.2) / 2.6)


def basis(c):
    f = c[3:6] - c[0:3]
    f = f / np.linalg.norm(f)
    r = np.cross(f, [0, 0, 1.0])
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    a = math.radians(c[9])
    r, u = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a)
    return f, r, u, (W / 2) / math.tan(math.radians(c[6]) / 2)


def project(c, p):
    """pixel position and depth of a world point"""
    f, r, u, F = basis(c)
    d = np.asarray(p, float) - c[0:3]
    z = d @ f
    return np.stack([W / 2 + F * (d @ r) / z, H / 2 - F * (d @ u) / z], -1), z


# ---------------------------------------------------------------- the plan
def prepare(spec):
    """resolve every time in the film file"""
    end = float(spec["duration"])
    for k in ("light", "windows", "pulses", "kicks"):
        spec["_" + k] = [{**e, "t": when(spec, e["at"])} for e in spec.get(k, [])]
    spec["_ink"] = []
    for i in spec["ink"]:
        e = {**i, "t": when(spec, i["at"])}
        if "until" in i:
            e["t_end"] = round(when(spec, i["until"]) * FPS) / FPS
        if "show" in i:                                  # drawn earlier, but seen only from here
            e["t_show"] = round(when(spec, i["show"]) * FPS) / FPS
        if isinstance(i.get("secs"), dict):
            e["secs"] = when(spec, i["secs"]) - e["t"]
        for key in ("erase", "move", "fade"):
            if key in i:
                e[key] = [{**m, "t": when(spec, m["at"])} for m in i[key]]
        spec["_ink"].append(e)
    S = []
    for s in spec["shots"]:
        S.append({**s, "t0": when(spec, s["from"])})
    S.sort(key=lambda s: s["t0"])
    for a, b in zip(S, S[1:] + [{"t0": end}]):
        a["t0"] = round(a["t0"] * FPS) / FPS
        a["t1"] = round(b["t0"] * FPS) / FPS
        a["_kick"] = [k for k in spec["_kicks"]]
    spec["_shots"] = S
    return spec


def shot_at(spec, t):
    s = spec["_shots"][0]
    for q in spec["_shots"]:
        if q["t0"] <= t + 1e-6:
            s = q
    return s
