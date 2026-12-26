"""What every slot-machine tool shares: the film file, time, eases, cameras, drums, lamps and parts over time. No Blender, no pictures."""
import copy
import json
import math
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out/slot"
CACHE = OUT / "cache"
FPS, W, H = 30, 1080, 1920
TILE_RAD = 0.200 / 0.185                  # one tile, as an angle on the drum


# ------------------------------------------------------------------ film file and time
def load(rid, film="film.json"):
    p = ROOT / "reels" / rid / film
    spec = json.loads(p.read_text())
    spec["id"], spec["dir"] = rid, str(p.parent)
    w = ROOT / "studio/public/vo" / spec.get("vo", rid) / "words.json"
    spec["words"] = json.loads(w.read_text()) if w.exists() else []
    spec.setdefault("vo_at", 0.0)
    shots = spec["shots"]
    for s in shots:
        s["t0"] = round(when(spec, s["from"]) * FPS) / FPS
    for a, b in zip(shots, shots[1:] + [{"t0": spec["duration"]}]):
        a["t1"] = b["t0"]
    return spec


def when(spec, t):
    if isinstance(t, (int, float)):
        return float(t)
    w = spec["words"][t["word"]]
    return w["end" if t.get("end") else "start"] + spec["vo_at"] + t.get("plus", 0.0)


def frames(spec):
    return round(spec["duration"] * FPS)


def shot_at(spec, t):
    return next((s for s in reversed(spec["shots"]) if t >= s["t0"] - 1e-6), spec["shots"][0])


def ease(p, how="inout"):
    p = min(max(p, 0.0), 1.0)
    if how == "linear":
        return p
    if how == "in":
        return p ** 3
    if how == "out":
        return 1 - (1 - p) ** 3
    if how == "soft":                      # gentle on both ends, nearly even speed between
        a = 0.22
        return (p * p / (2 * a) if p < a else p - a / 2 if p < 1 - a else 1 - a - (1 - p) ** 2 / (2 * a)) / (1 - a)
    if how == "drop":                      # falls and settles with one small bounce
        return (p / 0.72) ** 2 if p < 0.72 else 1 - 0.10 * math.sin(math.pi * (p - 0.72) / 0.28) * (1 - (p - 0.72) / 0.28)
    if how == "settle":                    # overshoots a little, then rests
        return 1 - math.exp(-6.5 * p) * math.cos(9.0 * p) * (1 - p)
    if how == "burst":                     # leaves like a spring, then hangs in the air
        return 1 - (1 - p) ** 5
    return p * p * p * (p * (6 * p - 15) + 10)


# ------------------------------------------------------------------ cameras
class Cam:
    def __init__(self, v, w=W, h=H):
        """v: at [x,y,z] looked at, dist, az (+ from the right), el (+ from above), roll, fov (across), px (where `at` sits, of 1080x1920),
        ap aperture in mm, focus: a point, or nothing for `at`"""
        k = w / W
        self.v, self.w, self.h = v, w, h
        self.f = w / 2 / math.tan(math.radians(v.get("fov", 34)) / 2)
        px = v.get("px", [540, 785])
        az, el, ro = (math.radians(v.get(q, 0)) for q in ("az", "el", "roll"))
        back = np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
        fwd = -back
        right = np.cross(fwd, [0, 0, 1.0])
        right /= np.linalg.norm(right)
        down = np.cross(fwd, right)
        right, down = right * math.cos(ro) + down * math.sin(ro), down * math.cos(ro) - right * math.sin(ro)
        self.R = np.stack([right, down, fwd])
        at = np.array(v["at"], float)
        self.cx, self.cy = w / 2, h / 2
        # stay level: the picture centre looks straight ahead and `at` lands on px by moving the camera sideways
        off = np.array([(px[0] * k - self.cx) / self.f, (px[1] * k - self.cy) / self.f]) * v["dist"]
        self.pos = at + back * v["dist"] - right * off[0] - down * off[1]
        foc = np.array(v.get("focus", v["at"]), float)
        self.zf = max(float((foc - self.pos) @ fwd), 0.02)
        self.ap = v.get("ap", 8.0) / 1000

    def project(self, p):
        q = (np.asarray(p) - self.pos) @ self.R.T
        z = q[..., 2]
        return np.stack([self.cx + self.f * q[..., 0] / z, self.cy + self.f * q[..., 1] / z], -1), z

    def coc(self, z):
        """radius of the blur disc in pixels at depth z"""
        return np.abs(1 / np.maximum(z, 1e-3) - 1 / self.zf) * self.ap / 2 * self.f


KEYS = ("dist", "az", "el", "roll", "fov", "ap")


def view_at(spec, shot, t):
    """the camera of a shot at time t as a plain dict"""
    v = spec["views"][shot["view"]]
    p = (t - shot["t0"]) / max(shot["t1"] - shot["t0"], 1e-6)
    if "path" not in v:
        return dict(v)
    a, b = shot.get("ride", v.get("ride", [0, 1]))
    st = v.get("rest", [0, 0])                                   # share of the shot the camera rests at start and end
    p = min(max((p - st[0]) / max(1 - st[0] - st[1], 1e-6), 0), 1)
    p = a + (b - a) * ease(p, v.get("ease", "soft"))
    P = v["path"]
    n = len(P) - 1
    ks = v.get("at_p") or [i / n for i in range(n + 1)]
    full = [{**{k: v[k] for k in v if k not in ("path", "at_p", "ease", "ride", "rest")}, **q} for q in P]

    def spline(vals):
        vals = np.array(vals, float)
        i = min(max(int(np.searchsorted(ks, p, "right")) - 1, 0), n - 1)
        h = ks[i + 1] - ks[i]
        s = (p - ks[i]) / h

        def tan(j):
            if j == 0:
                return (vals[1] - vals[0]) / (ks[1] - ks[0])
            if j == n:
                return (vals[n] - vals[n - 1]) / (ks[n] - ks[n - 1])
            return (vals[j + 1] - vals[j - 1]) / (ks[j + 1] - ks[j - 1])
        s2, s3 = s * s, s * s * s
        return (2 * s3 - 3 * s2 + 1) * vals[i] + (s3 - 2 * s2 + s) * h * tan(i) + (-2 * s3 + 3 * s2) * vals[i + 1] + (s3 - s2) * h * tan(i + 1)
    out = dict(full[0])
    dv = {"dist": 1.5, "az": 0, "el": 0, "roll": 0, "fov": 34, "ap": 8.0}
    for k in KEYS:
        out[k] = float(spline([q.get(k, dv[k]) for q in full]))
    out["at"] = spline([q["at"] for q in full]).tolist()
    out["px"] = spline([q.get("px", [540, 785]) for q in full]).tolist()
    if any("focus" in q for q in full):
        out["focus"] = spline([q.get("focus", q["at"]) for q in full]).tolist()
    return out


# ------------------------------------------------------------------ parts, lamps
AX = ("x", "y", "z", "rx", "ry", "rz")


def parts_at(spec, t):
    """{part: [x y z (metres) rx ry rz (degrees)]} away from home"""
    out = {}
    for m in sorted(spec.get("moves", []), key=lambda m: when(spec, m["at"])):
        t0 = when(spec, m["at"])
        if t < t0:
            continue
        p = ease((t - t0) / max(m.get("secs", 0.5), 1e-6), m.get("ease", "inout")) if m.get("secs", 0.5) > 0 else 1.0
        for name in m["part"] if isinstance(m["part"], list) else [m["part"]]:
            cur = out.setdefault(name, [0.0] * 6)
            for k, v in m["to"].items():
                i = AX.index(k)
                cur[i] += (v - cur[i]) * p
    return {k: [round(x, 5) for x in v] for k, v in out.items() if any(abs(x) > 1e-6 for x in v)}


def moving(spec, a, b):
    """names of parts that move between two moments"""
    names = set()
    for m in spec.get("moves", []):
        t0 = when(spec, m["at"])
        if t0 < b and t0 + m.get("secs", 0.5) > a and m.get("secs", 0.5) > 0:
            names |= set(m["part"] if isinstance(m["part"], list) else [m["part"]])
    return names


def rgb(v):
    return np.array(v, float) if isinstance(v, (list, tuple)) else np.array([v] * 3, float)


def lamps(spec, t, defaults=None):
    """{group: rgb level}. `light`: [{"at","set": {group: level or rgb},"secs","how": fade|snap|fail|warm|chase}]"""
    cur = {k: rgb(v) for k, v in {**(defaults or {}), **spec.get("lamps", {})}.items()}
    for e in sorted(spec.get("light", []), key=lambda e: when(spec, e["at"])):
        t0, secs, how = when(spec, e["at"]), e.get("secs", 0.25), e.get("how", "fade")
        if t < t0:
            break
        p = min((t - t0) / max(secs, 1e-6), 1.0)
        for k, v in e["set"].items():
            a, b = cur.get(k, rgb(0)), rgb(v)
            if how == "fail" and p < 1:              # dies unevenly, one dip and one return, below three changes a second
                q = float(np.interp(p, [0, 0.18, 0.34, 0.55, 0.75, 1], [0, 0.75, 0.68, 0.28, 0.9, 1]))
            elif how == "warm":                      # a filament: slow start, then it glows
                q = p ** 1.8 * (3 - 2 * p) if p < 1 else 1
            elif how == "snap":
                q = 1.0
            else:
                q = ease(p, "inout")
            cur[k] = a + (b - a) * q
    for e in spec.get("chase", []):                  # the two rows of bulbs take turns, softly
        a, b = when(spec, e["at"]), when(spec, e["until"])
        if a <= t < b:
            s = 0.5 + 0.5 * math.sin(2 * math.pi * e.get("hz", 1.2) * (t - a))
            d = e.get("depth", 0.65)
            cur["bulbs"] = cur.get("bulbs", rgb(1)) * (1 - d * s)
            cur["bulbs2"] = cur.get("bulbs2", rgb(1)) * (1 - d * (1 - s))
    return cur


# ------------------------------------------------------------------ drums
class Drums:
    """turns `strips` and `spins` into the position of every drum, in tiles, at any moment.

    strips: {"name": [tile, ...]} shared by all drums, or {"name": [[...] x 5]}. A spin:
    {"at": the last drum lands, "land": five tiles, "lead": seconds the first drum lands earlier, "from": the drums start,
     "strip": filler tiles while it runs, "speed": tiles per second, "creep": {"drum","secs","tiles"} one drum crawls to its place, "set": true}
    The reel band is written as it goes: old picture, filler tiles, then the landing tile, so what lands is always exact."""

    def __init__(self, spec):
        self.spec = spec
        self.spins = []
        last = [spec.get("first", ["blank"] * 5)] * 2
        for s in sorted(spec["spins"], key=lambda s: when(spec, s["at"])):
            t1 = when(spec, s["at"])
            lead = 0.0 if s.get("set") else s.get("lead", 0.44)
            order = s.get("order", [0, 1, 2, 3, 4])
            sp = {"land": s["land"], "set": s.get("set", False), "drum": []}
            for d in range(5):
                k = order.index(d)
                stop = t1 - lead * (4 - k) / 4 if not s.get("stops") else when(spec, s["stops"][d])
                start = when(spec, s["from"]) + 0.035 * d if "from" in s else stop - 1.2
                v = s.get("speed", 11.0) * (1 + 0.05 * ((d * 7) % 5 - 2))
                cr = s.get("creep") if s.get("creep", {}).get("drum") == d else None
                fill = s.get("strip", spec["strips"]["main"])
                fill = fill[d] if isinstance(fill[0], list) else fill
                sp["drum"].append(self._drum(start, stop, v, fill, s["land"][d], cr, d, sp["set"]))
            self.spins.append(sp)

    def _drum(self, start, stop, v, fill, land, creep, d, is_set):
        up, brake = 0.20, 0.30
        if is_set:
            return dict(start=stop, stop=stop, n=0, band=[], land=land, set=True)
        dur = stop - start
        c = (creep["secs"], creep["tiles"]) if creep else (0, 0)
        run = max(dur - c[0], 0.05)
        dist = v * max(run - up / 2 - brake * 0.58, 0.1)
        n = max(int(round(dist + c[1])), 2)
        rng = np.random.default_rng(abs(d * 31 + int(start * 100)))
        o = int(rng.integers(len(fill)))
        band = [fill[(o + q) % len(fill)] for q in range(n - 1)]
        if creep and creep.get("pass"):                          # what crawls through the window before the last tile
            for i, x in enumerate(reversed(creep["pass"])):
                band[-1 - i] = x
        return dict(start=start, stop=stop, n=n, band=band, land=land, set=False, creep=c if creep else None, run=run, up=up, brake=brake, over=creep.get("over", 0.03) if creep else 0.10)

    def _pos(self, q, t):
        """tiles travelled 0..n"""
        if q["set"]:
            return 0.0
        x = t - q["start"]
        n = q["n"]
        if x <= -0.10:
            return 0.0
        if x <= 0:                                               # the kick: a drum gives a little before it runs
            return -0.06 * math.sin(math.pi * (x + 0.10) / 0.10 / 2) ** 2
        run, up, br = q["run"], q["up"], q["brake"]
        cs, ct = q["creep"] or (0, 0)
        goal = n - ct
        full = run - up / 2 - br * 0.58
        v = (goal + 0.06) / full

        def cruise(x):
            if x < up:
                return v * x * x / (2 * up)
            if x < run - br:
                return v * (x - up / 2)
            s = min((x - (run - br)) / br, 1)
            a = v * (run - br - up / 2)
            return a + v * br * (s - s * s * (1.16 / 2))         # brakes to 16 percent, the pawl takes the rest
        if x < run and not q["creep"]:
            return -0.06 + cruise(x)
        if q["creep"]:
            if x < run:
                return -0.06 + cruise(x)
            s = (x - run) / cs
            if s < 1 and ct >= 1.5:                              # it all but stops on the tile before, then slips on
                return goal + (ct - 1) * (1 - (1 - s / 0.6) ** 1.8) if s < 0.6 else goal + ct - 1 + ((s - 0.6) / 0.4) ** 2.2
            if s < 1:
                # slower and slower, nearly stops before the last tile
                return goal + ct * (1.9 * s - 1.35 * s * s + 0.45 * s ** 3 + 0.0 * s)
        # landed: pushed past, comes back, rests
        y = x - run - cs
        return n + q["over"] * math.exp(-y * 15) * math.sin(y * 34) if y < 0.6 else float(n)

    def at(self, t):
        """for each drum: (position, tiles around it, speed in tiles a second). The band is a function index -> tile"""
        out = []
        for d in range(5):
            old = "blank"
            cur = None
            for sp in self.spins:
                q = sp["drum"][d]
                if (t >= q["stop"] - 1e-6 if q["set"] else t >= q["start"] - 0.10) or cur is None and not q["set"] and sp is self.spins[0]:
                    if cur is not None:
                        old = cur["land"]
                    cur = q
            pos = self._pos(cur, t)
            sp = (self._pos(cur, t + 1 / 240) - self._pos(cur, t - 1 / 240)) * 120
            out.append((pos, self._names(cur, old, d), sp))
        return out

    def _names(self, q, old, d):
        flt = self.spec["strips"]["main"]
        flt = flt[d] if isinstance(flt[0], list) else flt
        rest = self.spec["strips"].get("beside", flt)            # neighbours above and below a landed tile
        n = q["n"]

        def name(i):
            if i == n:
                return q["land"]
            if i == 0:
                return old
            if 0 < i < n:
                return q["band"][i - 1]
            return rest[(i * 3 + d * 5) % len(rest)]
        return name

    def events(self):
        ev = []
        for sp in self.spins:
            for d, q in enumerate(sp["drum"]):
                if q["set"]:
                    continue
                ts = np.arange(q["start"], q["stop"] + 0.02, 0.02)
                ev.append({"kind": "reel", "t": q["start"], "end": q["stop"], "drum": d, "speed": [[round(float(t), 3), round(float((self._pos(q, t + 0.004) - self._pos(q, t - 0.004)) / 0.008), 3)] for t in ts]})
                ev.append({"kind": "stop", "t": q["stop"], "drum": d})
        return ev


def deep(a, b):
    a = copy.deepcopy(a)
    for k, v in b.items():
        a[k] = deep(a[k], v) if isinstance(v, dict) and isinstance(a.get(k), dict) else v
    return a
