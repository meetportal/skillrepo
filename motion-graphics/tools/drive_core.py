"""Film file, times, looks, cameras and moving things of the drive films."""
import importlib.util
import json
import math
import pathlib

import numpy as np
from scipy.interpolate import CubicHermiteSpline, PchipInterpolator

import drive_gl as gl

ROOT = gl.ROOT
FPS = 30

# sky: scan, tint, turn (0..1). sun: colour, or None = night. `lamps` street light, `win` share of lit windows
LOOKS = {
    "night-rain": dict(sky="kloofendal_overcast_puresky", sky_tint=(0.013, 0.017, 0.040), turn=0.0, sun=(0, 0, 0), sun_dir=(0.3, 0.5, 0.8), hemi=1.0, fog=0.0080, fog_fall=0.035, fog_col=(0.007, 0.011, 0.028), fog_sun=(0, 0, 0),
                       haze=6.0, haze_col=(0.030, 0.030, 0.055), wet=1.0, puddles=0.75, ripple=0.8, lamps=1.0, glow=0.00055, win=0.42, rain=1.0, wind=0.6, exposure=1.35, contrast=1.18, sat=1.12, lift=(0.0, 0.004, 0.018), gain=(1.02, 1.0, 1.0), bloom=0.16, grain=0.013),
    "night-red": dict(base="night-rain", sky_tint=(0.016, 0.006, 0.010), haze_col=(0.085, 0.006, 0.006), fog=0.011, fog_col=(0.022, 0.002, 0.003), lamps=0.25, win=0.10),
    "dawn-hills": dict(sky="kloppenheim_06_puresky", sky_tint=(0.40, 0.42, 0.50), turn=None, sun=(5.0, 2.6, 1.15), sun_az=8, sun_el=7, hemi=1.15, fog=0.0030, fog_fall=0.055, fog_col=(0.20, 0.20, 0.25), fog_sun=(1.0, 0.50, 0.22),
                       haze=11.0, haze_col=(0.62, 0.40, 0.29), wet=0.0, puddles=0.0, ripple=0.0, lamps=0.35, glow=0.0004, win=0.25, rain=0.0, wind=1.0, exposure=1.0, contrast=1.05, sat=1.10, lift=(0.004, 0.002, 0.008), gain=(1.03, 1.0, 0.97), bloom=0.14, grain=0.014),
    "blue-hour": dict(sky="kloppenheim_06_puresky", sky_tint=(0.095, 0.115, 0.19), turn=None, sun=(0.0, 0.0, 0.0), sun_az=8, sun_el=3, hemi=1.0, fog=0.005, fog_fall=0.05, fog_col=(0.07, 0.085, 0.14), fog_sun=(0.35, 0.16, 0.07),
                      haze=8.0, haze_col=(0.24, 0.14, 0.14), wet=0.5, puddles=0.3, ripple=0.05, lamps=0.9, glow=0.0006, win=0.4, rain=0.0, wind=0.6, exposure=1.15, contrast=1.05, sat=1.08, lift=(0.0, 0.002, 0.010), gain=(1.0, 1.0, 1.0), bloom=0.15, grain=0.016),
    "day-clear": dict(sky="kloofendal_48d_partly_cloudy_puresky", sky_tint=(0.62, 0.68, 0.78), turn=None, sun=(5.5, 4.9, 4.1), sun_az=-50, sun_el=38, hemi=1.0, fog=0.0012, fog_fall=0.02, fog_col=(0.50, 0.60, 0.74), fog_sun=(0.25, 0.22, 0.16),
                      haze=9.0, haze_col=(0.75, 0.80, 0.86), wet=0.0, puddles=0.0, ripple=0.0, lamps=0.0, glow=0.0, win=0.0, rain=0.0, wind=1.0, exposure=0.62, contrast=1.08, sat=1.08, lift=(0.002, 0.002, 0.006), gain=(1.02, 1.0, 0.98), bloom=0.08, grain=0.012),
    "dusk": dict(sky="belfast_sunset_puresky", sky_tint=(0.55, 0.50, 0.62), turn=None, sun=(2.6, 1.05, 0.42), sun_az=-12, sun_el=4, hemi=1.0, fog=0.0045, fog_fall=0.04, fog_col=(0.20, 0.15, 0.21), fog_sun=(1.0, 0.36, 0.13),
                 haze=6.5, haze_col=(0.85, 0.36, 0.22), wet=0.0, puddles=0.0, ripple=0.0, lamps=0.8, glow=0.0005, win=0.35, rain=0.0, wind=0.7, exposure=1.05, contrast=1.06, sat=1.10, lift=(0.003, 0.0, 0.010), gain=(1.03, 0.99, 1.0), bloom=0.15, grain=0.015),
}
COLORS = {"blue": (0.02, 0.22, 1.0), "red": (1.0, 0.012, 0.010), "green": (0.0, 0.62, 0.17), "white": (0.9, 0.95, 1.0), "amber": (1.0, 0.50, 0.08), "grey": (0.10, 0.12, 0.16)}


def look(spec, name):
    d = dict((spec.get("looks") or {}).get(name) or LOOKS[name])
    if "base" in d:
        b = look(spec, d.pop("base"))
        b.update(d)
        d = b
    return d


def mix_look(a, b, k):
    out = dict(a)
    for n, v in a.items():
        w = b.get(n, v)
        if isinstance(v, (int, float)) and isinstance(w, (int, float)):
            out[n] = v + (w - v) * k
        elif isinstance(v, (list, tuple)) and isinstance(w, (list, tuple)):
            out[n] = tuple(np.array(v, float) * (1 - k) + np.array(w, float) * k)
        elif k > 0.5:
            out[n] = w
    return out


def key(keys, t, how="soft"):
    """value of [[t, v], ...] at time t (numbers or lists); soft: eased, never beyond the keys"""
    if not isinstance(keys, (list, tuple)) or not len(keys) or not isinstance(keys[0], (list, tuple)):
        return np.asarray(keys, float) if isinstance(keys, (list, tuple)) else keys
    ts, v = [k[0] for k in keys], np.array([k[1] for k in keys], float)
    if len(ts) == 1 or t <= ts[0]:
        return v[0]
    if t >= ts[-1]:
        return v[-1]
    if how == "smooth" and len(ts) > 2:
        return PchipInterpolator(ts, v)(t)
    i = int(np.searchsorted(ts, t, "right")) - 1
    x = (t - ts[i]) / max(ts[i + 1] - ts[i], 1e-6)
    if how == "soft":
        x = x * x * (3 - 2 * x)
    return v[i] + (v[i + 1] - v[i]) * x


def travel(keys, t):
    """distance along a road: smooth speed, goes on at the last speed outside the keys"""
    if not isinstance(keys, (list, tuple)):
        return float(keys)
    ts, v = np.array([k[0] for k in keys], float), np.array([k[1] for k in keys], float)
    if len(ts) == 1:
        return v[0]
    if len(ts) == 2:
        return v[0] + (v[1] - v[0]) * (t - ts[0]) / (ts[1] - ts[0])
    c = PchipInterpolator(ts, v)
    d = c.derivative()
    if t < ts[0]:
        return float(v[0] + (v[1] - v[0]) / (ts[1] - ts[0]) * (t - ts[0]))
    if t > ts[-1]:
        return float(v[-1] + d(ts[-1]) * (t - ts[-1]))
    return float(c(t))


def path(ts, v, t):
    """camera path: passes every key, keeps its speed at both ends (a cut should catch it moving)"""
    ts, v = np.asarray(ts, float), np.asarray(v, float)
    if len(ts) == 1:
        return v[0]
    if len(ts) == 2:
        return v[0] + (v[1] - v[0]) * np.clip((t - ts[0]) / (ts[1] - ts[0]), -0.1, 1.1)
    d = np.gradient(v, ts, axis=0)
    return CubicHermiteSpline(ts, v, d, axis=0)(np.clip(t, ts[0], ts[-1]))


def wobble(t, seed, f=1.0):
    """slow natural noise, about -1..1"""
    return sum(math.sin(t * f * w * 6.283 + seed * p) * a for w, p, a in ((0.37, 1.7, .5), (0.83, 4.1, .3), (1.71, 2.3, .2), (0.19, 5.9, .4)))


class Film:
    def __init__(self, rid):
        self.id = rid
        self.dir = ROOT / "reels" / rid
        self.spec = json.loads((self.dir / "film.json").read_text())
        self.vo_at = float(self.spec.get("vo_at", 0.2))
        w = ROOT / "studio/public/vo" / rid / "words.json"
        self.words = json.loads(w.read_text()) if w.exists() else []
        if isinstance(self.words, dict):
            self.words = self.words["words"]
        self.duration = float(self.spec["duration"])
        self.shots = []
        for i, s in enumerate(self.spec["shots"]):
            s = dict(s)
            s["t0"] = self.time(s["from"])
            s["i"] = i
            s.setdefault("name", s.get("what", str(i)))
            self.shots.append(s)
        for a, b in zip(self.shots, self.shots[1:] + [None]):
            a["t1"] = b["t0"] if b else self.duration
            a["f0"], a["f1"] = round(a["t0"] * FPS), round(a["t1"] * FPS)

    def time(self, x, shot=None):
        """seconds in the film: number, {"word": i, "end": bool, "plus": s} or {"line": n}"""
        if isinstance(x, (int, float)):
            return float(x)
        if "word" in x:
            w = self.words[x["word"]]
            t = w["end" if x.get("end") else "start"] + self.vo_at
        elif "shot" in x:
            t = next(s for s in self.shots if s["name"] == x["shot"])["t0"]
        elif "line" in x:
            t = next(w for w in self.words if w.get("line") == x["line"])["start"] + self.vo_at
        else:
            t = 0
        return t + x.get("plus", 0)

    def shot_at(self, f):
        return next((s for s in self.shots if s["f0"] <= f < s["f1"]), self.shots[-1])

    def module(self):
        p = self.dir / "place.py"
        if not p.exists():
            return None
        sp = importlib.util.spec_from_file_location("film_place", p)
        m = importlib.util.module_from_spec(sp)
        sp.loader.exec_module(m)
        return m


class Actor:
    """a vehicle on a road"""

    def __init__(self, W, d, seed=0):
        self.W, self.d, self.seed = W, d, seed
        self.road = W.roads[d["road"]] if d.get("road") else None
        self.model = d.get("model", "van")
        self.info = W.model(self.model)
        self.parts = [str(p) for p in self.info["parts"]]
        self.name = d.get("name", self.model)
        self.back = -1 if d.get("reverse") else 1

    def state(self, t):
        d = self.d
        if self.road is None:
            q = d["pos"]
            if isinstance(q[-1], str):       # height of a named anchor
                q = [q[0], q[1], self.W.anchors[q[-1]][2]]
            p = np.asarray(key(q, t), float)
            a = math.radians(float(key(d.get("yaw", 0), t)))
            f = np.array([-math.sin(a), math.cos(a), 0.0])
            return p, f, 0.0, 0.0, 0.0
        s = travel(d["s"], t)
        v = (travel(d["s"], t + .03) - travel(d["s"], t - .03)) / .06
        acc = (travel(d["s"], t + .12) - 2 * s + travel(d["s"], t - .12)) / .0144
        lane = float(key(d.get("lane", 0), t))
        L = 1.6
        a, _ = self.road.at(s + L, float(key(d.get("lane", 0), t + (L / v if abs(v) > 3 else 0))))
        b, _ = self.road.at(s - L, float(key(d.get("lane", 0), t - (L / v if abs(v) > 3 else 0))))
        c, _ = self.road.at(s, lane)
        f = gl.norm(a - b) * self.back
        c = np.array([c[0], c[1], (a[2] + b[2]) / 2])
        return c, f, v, acc, s

    def frame(self, t):
        """matrix of the chassis on the road: columns right, ahead, up"""
        p, f, v, acc, s = self.state(t)
        r = gl.norm(np.cross(f, [0, 0, 1]))
        u = np.cross(r, f)
        m = np.eye(4)
        m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = r, f, u, p
        return m, v, acc, s

    def items(self, t, wheel=0.36):
        m, v, acc, s = self.frame(t)
        d = self.d
        k = min(abs(v) / 12, 1.3) * d.get("bounce", 1.0)
        sway = float(key(d.get("sway", 0), t))
        body = m @ gl.mat4(gl.rot([1, 0, 0], np.clip(acc * 0.0045, -.045, .045) + wobble(t, self.seed + 3, 1.6) * .004 * k) @ gl.rot([0, 1, 0], wobble(t, self.seed, 1.1) * .008 * k + sway * math.radians(2.2)), (0, 0, wobble(t, self.seed + 9, 2.7) * .012 * k))
        brake, lights = float(key(d.get("brake", 0), t)), float(key(d.get("lights", 1), t))
        glow = (0.32 * lights + brake, brake, lights)
        doors = float(key(d.get("doors", 0), t))
        steer = float(key(d.get("steer", 0), t))
        out = []
        for i, p in enumerate(self.parts):
            if p == "load" and not d.get("load", 1):
                continue
            piv = self.info["pivot"][i]
            x = body
            if p.startswith("wheel"):
                R = gl.rot([1, 0, 0], -s / max(piv[2], .2))
                if p.startswith("wheel_f"):
                    R = gl.rot([0, 0, 1], math.radians(steer)) @ R
                x = m @ gl.mat4(None, piv) @ gl.mat4(R) @ gl.mat4(None, -piv)
            elif p.startswith("door"):
                a = math.radians(min(doors, 1.35) * 118) * (-1 if p.endswith("_l") else 1)
                x = body @ gl.mat4(None, piv) @ gl.mat4(gl.rot([0, 0, 1], a)) @ gl.mat4(None, -piv)
            elif p == "load":
                w = float(key(d.get("lean", 0), t))
                x = body @ gl.mat4(None, piv) @ gl.mat4(gl.rot([0, 1, 0], math.radians(6) * w + wobble(t, self.seed + 5, 1.3) * .02 * k)) @ gl.mat4(None, -piv)
            out.append({"mesh": f"{self.model}:{p}", "m": x, "glow": glow, "paint": d.get("paint", (0.80, 0.78, 0.74)), "paint2": d.get("paint2", (0.02, 0.10, 0.50))})
        size = self.info["pos"].max(0)
        L, B = float(size[1]), float(size[0])
        if self.model != "van":
            glow = glow
        cast = (np.r_[m[:3, 3], L - .15], np.r_[gl.norm(np.r_[m[:2, 1], 0])[:2], B - .1, 2.0])
        li = []
        if lights > .01:
            h = float(d.get("beam", 1.0)) * lights
            fwd = m[:3, 1]
            for sx in (-.65, .65):
                li.append((m @ np.r_[sx * B * .8, L + .05, .85, 1], 24.0 if self.model == "mini" else 34.0, np.array([1, .88, .70]) * 90 * h * d.get("head_gain", 1.0), np.r_[gl.norm(fwd - m[:3, 2] * .13), .86]))
        if glow[0] > .02:
            li.append((m @ np.r_[0, -L - .55, .9, 1], 7.0, np.array([1, .05, .03]) * 5.5 * glow[0], np.array([0, 0, 0, -1.0])))
        return out, cast, li, (m, v, s)
