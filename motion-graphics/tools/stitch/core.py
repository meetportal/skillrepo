"""Reads a storyboard (reels/<id>/film.json) and answers questions about time. No Blender here, so checks and sound are quick."""
import json
import math
import pathlib
import re

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
FPS = 30


class Film:
    def __init__(self, reel):
        self.id = reel
        self.dir = ROOT / "reels" / reel
        self.out = ROOT / "out/stitch" / reel
        self.d = json.loads((self.dir / "film.json").read_text())
        w = ROOT / "studio/public/vo" / self.d.get("voice", reel) / "words.json"
        self.words = json.loads(w.read_text()) if w.exists() else []
        self.vo_at = self.d.get("vo_at", 0)
        self.duration = float(self.d["duration"])
        self.frames = round(self.duration * FPS)
        self.shots = self.d["shots"]
        self.starts = [self.t(s["from"]) for s in self.shots]
        for i, s in enumerate(self.shots):
            s["t0"], s["t1"] = self.starts[i], self.starts[i + 1] if i + 1 < len(self.shots) else self.duration
            s["f0"], s["f1"] = round(s["t0"] * FPS), round(s["t1"] * FPS)

    def t(self, v):
        """seconds from 3.2, "w12" (start of word 12), "w12e" (its end), "w12+0.3", "w12e-0.1" """
        if isinstance(v, (int, float)):
            return float(v)
        m = re.fullmatch(r"w(\d+)(e?)([+-][\d.]+)?", v)
        if not m:
            raise SystemExit(f"cannot read the time {v!r}")
        w = self.words[int(m[1])]
        return w["end" if m[2] else "start"] + self.vo_at + float(m[3] or 0)

    def colour(self, c):
        if isinstance(c, str):
            c = self.d["colours"][c]
        return tuple(c)

    def shot_at(self, f):
        return next(i for i, s in enumerate(self.shots) if s["f0"] <= f < s["f1"])


def ease(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def keyed(keys, t, names, default, how="soft"):
    """values of `names` at time t from [{"t":…, name:…}]; a key may leave out what does not change"""
    out = {}
    for n in names:
        ks = [(k["t"], k[n]) for k in keys if n in k]
        if not ks:
            out[n] = default.get(n)
            continue
        if t <= ks[0][0]:
            out[n] = ks[0][1]
        elif t >= ks[-1][0]:
            out[n] = ks[-1][1]
        else:
            i = next(j for j in range(len(ks) - 1) if ks[j][0] <= t < ks[j + 1][0])
            u = (t - ks[i][0]) / (ks[i + 1][0] - ks[i][0])
            u = ease(u) if how == "soft" else u
            a, b = np.asarray(ks[i][1], float), np.asarray(ks[i + 1][1], float)
            out[n] = a + (b - a) * u
    return out


CAM = {"at": (0, 0, 0), "across": 18, "az": 0, "el": 80, "roll": 0, "lens": 70, "fstop": 5.6}


def camera(film, i, t):
    """camera values of shot i at time t: a smooth path through its keys, already moving at the cut"""
    s = film.shots[i]
    ks = s["cam"] if isinstance(s["cam"], list) else [s["cam"]]
    n = len(ks)
    ts = [film.t(k["t"]) if "t" in k else s["t0"] + (s["t1"] - s["t0"]) * j / max(1, n - 1) for j, k in enumerate(ks)]
    full, last = [], dict(CAM)
    for k in ks:
        last = {**last, **{a: k[a] for a in k if a in CAM or a == "focus"}}
        full.append(last)
    out = {}
    for name in list(CAM) + (["focus"] if "focus" in full[0] else []):
        v = [np.atleast_1d(np.asarray(f.get(name, full[0].get(name)), float)) for f in full]
        if name in ("at", "focus"):
            v = [np.r_[x, 0.0] if len(x) == 2 else x for x in v]
        v = np.array(v)
        if name == "across":
            v = np.log(v)
        if n == 1:
            r = v[0]
        elif n == 2:
            u = np.clip((t - ts[0]) / (ts[1] - ts[0]), -.2, 1.2)
            u = float(ease(u)) if s.get("ease") == "soft" else u
            r = v[0] + (v[1] - v[0]) * u
        else:
            from scipy.interpolate import PchipInterpolator
            r = PchipInterpolator(ts, v, axis=0)(np.clip(t, ts[0], ts[-1]))
        if name == "across":
            r = np.exp(r)
        out[name] = r if name in ("at", "focus") else float(r[0])
    a = s.get("hand", 1.0) * out["across"] * .0022                    # a camera held by a person, slow and small
    out["at"] = out["at"] + a * np.array([math.sin(t * 2.1 + i) + .5 * math.sin(t * 4.7 + 2 * i), math.sin(t * 1.7 + 3 * i) + .5 * math.sin(t * 5.3 + i), 0])
    for k in s.get("kick", []):
        d = t - film.t(k)
        if d > 0:
            out["at"] = out["at"] + np.array([.4, 1, 0]) * out["across"] * .012 * math.exp(-9 * d) * math.sin(2 * math.pi * 6 * d)
    return out


def sew_front(film, p, t, lanes):
    """share of every lane that is sewn at time t, and whether it is being pulled out"""
    n = len(lanes)
    q = np.full(n, 1.0 if "sew" not in p else 0.0)
    pulling = np.zeros(n, bool)
    if "sew" in p:
        a, b = (film.t(x) for x in p["sew"])
        u = np.clip((t - a) / (b - a), 0, 1)
        u = u * .55 + float(ease(u)) * .45
        g = p.get("stagger", .35) if n > 1 else 0
        q = np.clip(u * (1 + g) - g * np.arange(n) / max(1, n - 1), 0, 1)
    if "pull" in p:
        a, b = (film.t(x) for x in p["pull"])
        u = np.clip((t - a) / (b - a), 0, 1)
        u = .25 * u + .75 * u ** 1.9
        if t > a:
            w = np.asarray(lanes, float) / sum(lanes)
            done = np.r_[0, np.cumsum(w[::-1])]                       # the last letter goes first, as one thread would
            r = np.clip((u - done[:-1]) / w[::-1], 0, 1)[::-1] if p.get("pull_how", "chain") == "chain" else np.full(n, u)
            r = np.where(r > .9995, 1, r)
            pulling = (r > 0) & (r < 1)
            q = q * (1 - r)
    return q, pulling


def project(cam, pts):
    """picture coordinates (1080 x 1920) of points on the cloth, for a camera from camera()"""
    a, e = math.radians(cam["az"]), math.radians(min(cam["el"], 89.9))
    v = np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])
    up = np.array([-math.sin(a), math.cos(a), 0.0])
    x = np.cross(up, v)
    x /= np.linalg.norm(x)
    y = np.cross(v, x)
    r = math.radians(cam["roll"])
    x, y = x * math.cos(r) + y * math.sin(r), y * math.cos(r) - x * math.sin(r)
    dist = cam["across"] * cam["lens"] / 36
    p = np.asarray(pts, float)
    p = np.c_[p, np.zeros(len(p))] if p.shape[1] == 2 else p
    d = p - (np.asarray(cam["at"]) + v * dist)
    k = 1080 * cam["lens"] / 36 / -(d @ v)
    return np.c_[540 + (d @ x) * k, 960 - (d @ y) * k]
