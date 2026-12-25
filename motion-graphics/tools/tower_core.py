"""The film of a block tower, without pictures: the plan (film.json), the solved falls, the clock, the camera, and which face carries which letter.
Lengths are in u (one cube, 4.5 cm) until Blender gets them; quaternions are w x y z. Faces: 0 front 1 back 2 left 3 right 4 top 5 bottom, in the block's own axes."""
import functools
import json
import math
import multiprocessing
import pathlib
import random
import subprocess
import sys
import zlib
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out/tower"
CACHE = OUT / "cache"
U = 0.045
FPS, W, H = 30, 1080, 1920
SENSOR = 24.0
FACES = ["front", "back", "left", "right", "top", "bottom"]
NORMAL = np.array([[0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0], [0, 0, 1], [0, 0, -1]], float)
# right and up of a print on each face, seen from outside
RIGHT = np.array([[1, 0, 0], [-1, 0, 0], [0, -1, 0], [0, 1, 0], [1, 0, 0], [1, 0, 0]], float)
UP = np.array([[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 1, 0], [0, -1, 0]], float)
SHAPES = {"cube": (1, 1, 1), "half": (1, 1, 0.5), "brick": (2, 1, 1), "plank": (3, 1, 0.5), "long": (4, 1, 0.5), "pillar": (1, 1, 2), "disc": (1, 1, 0.5),
          "roof": (2, 1, 1), "arch": (3, 1, 1.5), "ball": (1, 1, 1)}


class PlanError(SystemExit):
    pass


def h01(*k):
    return zlib.crc32("|".join(map(str, k)).encode()) / 2**32


def rotm(q):
    q = np.asarray(q, float)
    w, x, y, z = np.moveaxis(q, -1, 0)
    return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1),
                     np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1),
                     np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)


def qz(deg):
    a = math.radians(deg) / 2
    return [math.cos(a), 0, 0, math.sin(a)]


def smooth(u, how="soft"):
    u = min(1.0, max(0.0, u))
    if how == "linear":
        return u
    if how == "in":
        return u ** 2.4
    if how == "out":
        return 1 - (1 - u) ** 2.6
    if how == "whip":
        return u ** 4 / (u ** 4 + (1 - u) ** 4)
    if how == "inout":
        return u * u * u * (u * (6 * u - 15) + 10)
    # soft: a heavy camera that starts and stops with weight but does not stand still at the ends
    return 0.12 * u + 0.88 * (u * u * (3 - 2 * u))


# ---------------------------------------------------------------- the plan

class Film:
    def __init__(self, id_):
        self.id = id_
        self.home = ROOT / "reels" / id_
        f = self.home / "film.json"
        if not f.exists():
            raise PlanError(f"{f} is missing: tools/tower.sh new {id_} <place>")
        try:
            self.spec = json.loads(f.read_text())
        except json.JSONDecodeError as e:
            raise PlanError(f"{f}: {e}")
        self.out = OUT / id_
        self.out.mkdir(parents=True, exist_ok=True)
        self.vo = ROOT / f"studio/public/vo/{id_}/vo.wav"
        w = self.vo.with_name("words.json")
        self.words = json.loads(w.read_text()) if w.exists() else []
        self.vo_at = self.spec.get("vo_at", 0.3)
        self.duration = self.when(self.spec["duration"]) if "duration" in self.spec else (self.words[-1]["end"] + self.vo_at + 1.5)
        self.frames = round(self.duration * FPS)
        place = self.spec.get("place", {})
        self.place = {"base": place} if isinstance(place, str) else dict(place)
        self.place.setdefault("base", "nursery-morning")
        self.paint_spec = {"style": "natural", "wear": 0.5, "font": "alfa", **self.spec.get("paint", {})}
        self._takes = {}

    # film time in seconds
    def when(self, x):
        if isinstance(x, (int, float)):
            return float(x)
        if "word" in x:
            if not -len(self.words) <= x["word"] < len(self.words):
                raise PlanError(f"there is no word {x['word']}: words.json has {len(self.words)}")
            t = self.words[x["word"]]["end" if x.get("end") else "start"] + self.vo_at
        elif "line" in x:
            t = self.words[self.line_starts()[x["line"]]]["start"] + self.vo_at
        else:
            t = 0.0
        return t + x.get("plus", 0.0)

    def line_starts(self):
        s, new = [], True
        for i, w in enumerate(self.words):
            if new:
                s.append(i)
            new = w["text"].rstrip("\"'”")[-1:] in ".?!।"
        return s

    def take(self, name):
        if name not in self._takes:
            self._takes[name] = Take(self, name)
        return self._takes[name]

    # ---- the clock: runs of one take, each a smooth curve from film time to take time
    @functools.cached_property
    def runs(self):
        out = []
        for e in self.spec["clock"]:
            t = self.when(e["at"])
            if "take" in e or e.get("cut") or not out:
                out.append({"take": e.get("take") or (out[-1]["take"] if out else next(iter(self.spec["takes"]))), "keys": []})
            tk = self.take(out[-1]["take"])
            out[-1]["keys"].append((t, tk.moment(e["show"]), e.get("speed")))
        for r in out:
            k = r["keys"]
            if any(b[0] - a[0] < 1e-4 for a, b in zip(k, k[1:])):
                raise PlanError(f"clock of take {r['take']}: two entries at the same film time or out of order: {[round(a[0], 2) for a in k]}")
            x, y = np.array([a[0] for a in k]), np.array([a[1] for a in k], float)
            n = len(k)
            m = np.zeros(n)
            if n > 1:
                d = np.diff(y) / np.diff(x)
                m[0], m[-1] = d[0], d[-1]
                for i in range(1, n - 1):
                    if d[i - 1] * d[i] > 0:
                        w1, w2 = 2 * (x[i + 1] - x[i]) + x[i] - x[i - 1], x[i + 1] - x[i] + 2 * (x[i] - x[i - 1])
                        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
            for i, a in enumerate(k):
                if a[2] is not None:
                    m[i] = a[2]
            r.update(x=x, y=y, m=m)
        for a, b in zip(out, out[1:]):
            a["until"] = b["x"][0]
        out[-1]["until"] = 1e9
        return out

    def run_at(self, t):
        t = t + 1e-6
        return next((r for r in reversed(self.runs) if r["x"][0] <= t), self.runs[0])

    def at(self, t, run=None):
        """film second -> (take, take second, speed)"""
        r = run or self.run_at(t)
        x, y, m = r["x"], r["y"], r["m"]
        tk = self.take(r["take"])
        if t <= x[0] or len(x) == 1:
            s, v = y[0] + (t - x[0]) * m[0] * (t > x[0]), m[0] * (t > x[0])
        elif t >= x[-1]:
            s, v = y[-1] + (t - x[-1]) * m[-1] * (r["keys"][-1][2] is not None), m[-1] * (r["keys"][-1][2] is not None)
        else:
            i = int(np.searchsorted(x, t) - 1)
            h = x[i + 1] - x[i]
            u = (t - x[i]) / h
            s = (2 * u**3 - 3 * u**2 + 1) * y[i] + (u**3 - 2 * u**2 + u) * h * m[i] + (-2 * u**3 + 3 * u**2) * y[i + 1] + (u**3 - u**2) * h * m[i + 1]
            v = ((6 * u**2 - 6 * u) * y[i] + (-6 * u**2 + 6 * u) * y[i + 1]) / h + (3 * u**2 - 4 * u + 1) * m[i] + (3 * u**2 - 2 * u) * m[i + 1]
        return tk, float(np.clip(s, 0, tk.secs)), float(v)

    # ---- shots
    @functools.cached_property
    def shots(self):
        out = []
        for s in self.spec["shots"]:
            if s["view"] not in self.spec["views"]:
                raise PlanError(f"shot at {s['from']}: no view called {s['view']}")
            out.append({**s, "t0": self.when(s["from"])})
        out.sort(key=lambda s: s["t0"])
        out[0]["t0"] = 0.0
        for a, b in zip(out, out[1:] + [None]):
            a["t1"] = b["t0"] if b else self.duration
            a["f0"] = round(a["t0"] * FPS)
        for a, b in zip(out, out[1:] + [None]):
            a["f1"] = b["f0"] if b else self.frames
        return out

    def shot_at(self, t):
        f = int(math.floor(t * FPS + 0.5 + 1e-6))
        return next((s for s in reversed(self.shots) if s["f0"] <= f), self.shots[0])

    @functools.cached_property
    def paint(self):
        """the letters: [{take, text, when, view, letters: [{block, face, turn, char}], az}] written by solve()"""
        f = self.out / "paint.json"
        return json.loads(f.read_text()) if f.exists() else []

    def word_places(self, text, take=None):
        for p in self.paint:
            if p.get("text") == text and "letters" in p and (take is None or p["take"] == take):
                return p
        raise PlanError(f"word:{text} has no painted letters yet; run tools/tower.sh sim {self.id}")

    # ---- the hits, in film time
    @functools.cached_property
    def hits(self):
        """every contact that is heard: film time, speed of the clock there, strength (u/s), blocks, place, where on the screen"""
        out = []
        n = self.frames * 8
        ts = np.arange(n) / (FPS * 8)
        for r in self.runs:
            sel = ts[(ts >= r["x"][0]) & (ts < min(r["until"], self.duration))]
            if not len(sel):
                continue
            tk = self.take(r["take"])
            sim = np.array([self.at(t, r)[1:] for t in sel])
            for t, a, b, dv, *p in tk.hits:
                s = sim[:, 0] - t
                for i in np.nonzero(s[:-1] * s[1:] <= 0)[0]:
                    if s[i] == s[i + 1]:
                        continue
                    k = s[i] / (s[i] - s[i + 1])
                    ft = float(sel[i] + k * (sel[i + 1] - sel[i]))
                    if out and abs(out[-1]["t"] - ft) < 1e-6 and out[-1]["key"] == (a, b, t):
                        continue
                    big = lambda j: float(np.prod(tk.size[j])) if j >= 0 else 0.0  # noqa: E731
                    other = "floor" if a == -1 else "solid" if a < -1 else "block"
                    out.append({"t": ft, "key": (a, b, t), "speed": float(sim[i, 1]), "hit": float(dv), "size": big(int(b)), "with": big(int(a)), "on": other, "block": tk.names[int(b)],
                                "shape": tk.shapes[int(b)], "p": [float(q) for q in p]})
        out.sort(key=lambda h: h["t"])
        for h in out:
            c = self.camera(h["t"])
            x, y, z = c.project(h["p"])
            h["x"], h["away"], h["across"] = float((x - W / 2) / W), float(z), c.across
            h.pop("key")
        return out

    # ---- the camera
    def place_of(self, at, t, view, take=None):
        """a point in u: numbers, a block, stack:, word:"""
        if not isinstance(at, str):
            return np.array([*at, 0.0][:3], float)
        tk, s, _ = take or self.at(t)
        if at.startswith("word:"):
            p = self.word_places(at[5:], tk.name if take is None and any(q.get("text") == at[5:] and q["take"] == tk.name for q in self.paint) else None)
            k = self.take(p["take"])
            pos, q = k.pose(p["when"])
            return np.mean([face_centre(k, pos, q, a["block"], a["face"]) for a in p["letters"]], 0)
        if at.startswith("stack:"):
            i = [j for j, n in enumerate(tk.names) if n.startswith(at[6:] + ".")]
            if not i:
                raise PlanError(f"view {view}: no stack {at[6:]} in take {tk.name}")
            pos, _ = tk.pose(0.0)
            return (pos[i].min(0) + pos[i].max(0)) / 2
        return tk.pose(s)[0][tk.index(at)]

    def corner(self, v, name, t0, t):
        """one camera place -> numbers that can be mixed"""
        at = v.get("at", [0, 0, 2])
        tk, s, _ = self.at(t0)
        when = v.get("when")
        look = self.place_of(at, t0, name, (tk, tk.moment(when), 0) if when is not None else None)
        az, el, lens = v.get("az", 0.0), v.get("el", 6.0), float(v.get("lens", 40))
        word = at[5:] if isinstance(at, str) and at.startswith("word:") else None
        if word and v.get("az_free", True):
            az, el = (self.word_places(word).get(k, x) for k, x in (("az", az), ("el", el)))
        foc = v.get("focus")
        c = {"look": look, "az": az, "el": el, "lens": lens, "f": v.get("f", 4.0), "px": np.array(v.get("px", [540, 790]), float), "roll": v.get("roll", 0.0),
             "focus": look if foc is None else self.place_of(foc, t0, name)}
        if "wide" in v:
            if not word:
                raise PlanError(f"view {name}: 'wide' needs \"at\": \"word:...\"; use 'across'")
            a = 8.0
            for _ in range(6):
                cam = Cam({**c, "across": a})
                x = [q[0] for p in self.word_corners(word) for q in [cam.project(p)]]
                a *= (max(x) - min(x)) / v["wide"]
            c["px"] = c["px"] + [540 - (max(x) + min(x)) / 2, 0] if "px" not in v else c["px"] + [v["px"][0] - (max(x) + min(x)) / 2, 0]
            c["across"] = a
        else:
            c["across"] = float(v.get("across", 10))
        return c

    def word_corners(self, text):
        p = self.word_places(text)
        k = self.take(p["take"])
        pos, q = k.pose(p["when"])
        out = []
        for a in p["letters"]:
            i, f = k.index(a["block"]), a["face"]
            M = rotm(q[i])
            for x in (-0.5, 0.5):
                for y in (-0.5, 0.5):
                    out.append(pos[i] + M @ ((NORMAL[f] * 0.5 + RIGHT[f] * x + UP[f] * y) * k.size[i]))
        return out

    @functools.lru_cache(maxsize=512)
    def _corners(self, si):
        s = self.shots[si]
        v = self.spec["views"][s["view"]]
        base = {k: x for k, x in v.items() if k not in ("path", "ease")}
        return [self.corner({**base, **p}, s["view"], s["t0"], s["t0"]) for p in v.get("path", [{}])]

    def camera(self, t, plain=False):
        s = self.shot_at(t)
        si = self.shots.index(s)
        v = self.spec["views"][s["view"]]
        cs = self._corners(si)
        a, b = s.get("ride", [0, 1])
        u = (t - s["t0"]) / max(1e-6, s["t1"] - s["t0"])
        if len(cs) > 1:
            k = smooth(max(0.0, min(1.0, u)), v.get("ease", "soft"))
            k = (a + (b - a) * k) * (len(cs) - 1)
            i = min(len(cs) - 2, int(k))
            c = {key: hermite([d[key] for d in cs], i, k - i) if key != "across" else math.exp(hermite([math.log(d[key]) for d in cs], i, k - i)) for key in cs[0]}
        else:
            c = dict(cs[0])
        if s.get("push"):
            c["across"] = c["across"] * (1 - s["push"] * (0.15 * u + 0.85 * smooth(u, "soft")))
        for key in ("orbit", "rise"):
            if s.get(key):
                c["az" if key == "orbit" else "el"] += s[key] * smooth(u, "soft")
        fol = v.get("follow") or s.get("follow")
        if fol:
            lag = v.get("lag", 0.1)
            r = self.run_at(s["t0"])
            ts = np.linspace(t - 2.6 * lag, t + 0.6 * lag, 9)
            g = np.exp(-0.5 * ((ts - (t - lag)) / (0.7 * lag)) ** 2)
            P = []
            for q in ts:
                tk, st, _ = self.at(max(q, s["t0"]), r)
                P.append(tk.pose(st)[0][tk.index(fol)])
            d = (np.array(P) * g[:, None]).sum(0) / g.sum()
            off = np.array(v.get("off", [0, 0, 0]), float)
            keep = np.array(v.get("keep", [1, 1, 1]), float)          # which axes it follows
            look = d * keep + c["look"] * (1 - keep) + off
            c["focus"] = d if v.get("focus") is None else c["focus"]
            c["look"] = look
        for p in s.get("focus", []):
            t1, secs = self.when(p["at"]), p.get("secs", 0.6)
            k = smooth((t - t1) / secs, "inout")
            if k > 0:
                c["focus"] = c["focus"] * (1 - k) + self.place_of(p["on"], t, s["view"]) * k
        # soft: focus is a distance, so pulls look like a hand on the ring
        if not plain:
            hand = s.get("hand", 0.25)
            n = lambda k, f: sum(math.sin(2 * math.pi * f * m * t + 7 * h01(si, k, j)) / m ** 1.2 for j, m in enumerate((1, 1.7, 2.9))) / 1.8  # noqa: E731
            c["az"] += hand * 0.45 * n("a", 0.23)
            c["el"] += hand * 0.35 * n("b", 0.19)
            c["roll"] += hand * 0.35 * n("c", 0.17)
            c["px"] = c["px"] + hand * np.array([7 * n("d", 0.31), 7 * n("e", 0.27)])
            k = s.get("shake", 0.4)
            if k:
                c["px"] = c["px"] + k * self.shake(t, c["across"])
        return Cam(c)

    @functools.cached_property
    def _bumps(self):
        """the hits strong enough to move a camera, per film time (no camera needed)"""
        out = []
        for r in self.runs:
            ts = np.arange(r["x"][0], min(r["until"], self.duration), 1 / 240)
            if not len(ts):
                continue
            tk = self.take(r["take"])
            S, V = np.array([self.at(t, r)[1:] for t in ts]).T
            for t, a, b, dv, *p in tk.hits:
                e = dv * dv * float(np.prod(tk.size[int(b)]))
                if e < 60 or a >= 0 and e < 200:
                    continue
                for i in np.nonzero((S[:-1] - t) * (S[1:] - t) < 0)[0]:
                    out.append((ts[i], min(1.0, (e / 2500) ** 0.5), h01(b, t), min(1.0, max(0.15, abs(V[i])))))
        # a floor carries one tremble, not forty: of hits close together the strongest counts
        out.sort(key=lambda x: -x[1])
        keep = []
        for h in out:
            if all(abs(h[0] - k[0]) > 0.28 for k in keep):
                keep.append(h)
        return sorted(keep)

    def shake(self, t, across):
        d = np.zeros(2)
        for t0, g, r, v in self._bumps:
            x = (t - t0) * v ** 0.75                              # in slow motion the tremble is slow too
            if x < 0 or x > 0.6:
                continue
            k = g * v ** 0.35 * math.exp(-x * 9) * min(1, x * 30)
            d += k * np.array([math.sin(2 * math.pi * 7.3 * x + r * 6), 1.5 * math.cos(2 * math.pi * 8.9 * x + r)])
        m = np.hypot(*d)
        return d / max(1.0, m) * 13 * min(1.6, (10 / across) ** 0.5)


def hermite(P, i, u):
    """through all camera places without a corner at the middle ones"""
    P = [np.asarray(p, float) for p in P]
    a, b = P[i], P[i + 1]
    ma = (P[i + 1] - P[i - 1]) / 2 if i > 0 else b - a
    mb = (P[i + 2] - P[i]) / 2 if i + 2 < len(P) else b - a
    r = (2 * u**3 - 3 * u**2 + 1) * a + (u**3 - 2 * u**2 + u) * ma + (-2 * u**3 + 3 * u**2) * b + (u**3 - u**2) * mb
    return float(r) if r.ndim == 0 else r


class Cam:
    def __init__(self, c):
        self.__dict__.update(c)
        a, e = math.radians(self.az), math.radians(self.el)
        out = np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])
        self.dist = self.across * self.lens / SENSOR
        self.eye = np.asarray(self.look, float) + out * self.dist
        self.fwd = -out
        r = np.array([math.cos(a), math.sin(a), 0.0])
        u = np.cross(r, self.fwd)
        k = math.radians(self.roll)
        self.right, self.up = r * math.cos(k) + u * math.sin(k), u * math.cos(k) - r * math.sin(k)
        self.shift = ((W / 2 - self.px[0]) / W, (self.px[1] - H / 2) / W)
        self.focus_dist = max(0.3, float(np.dot(np.asarray(self.focus, float) - self.eye, self.fwd)))

    def project(self, p):
        """-> x, y in pixels, depth in u"""
        d = np.asarray(p, float) - self.eye
        z = d @ self.fwd
        k = self.lens / SENSOR * W / np.maximum(z, 1e-3)
        return np.stack([W / 2 + (d @ self.right) * k - self.shift[0] * W, H / 2 - (d @ self.up) * k + self.shift[1] * W, z], -1)


# ---------------------------------------------------------------- takes

def layer_blocks(name, li, text, rng, mess):
    """one layer of a stack -> [(id, shape, size, x, y)], its height"""
    rows = [r.split() for r in text.split("/")]
    out, n, tall = [], 0, 0
    depth = [max((SHAPES[s.split(":")[0]][1] for s in r if s != "."), default=1) for r in rows]
    y = -sum(depth) / 2 - 0.02 * (len(rows) - 1) / 2
    for r, dp in zip(rows, depth):
        w = sum(0.5 if s == "." else SHAPES[s.split(":")[0]][0] for s in r) + 0.035 * (len(r) - 1)
        x = -w / 2
        for s in r:
            if s == ".":
                x += 0.52
                continue
            s, _, col = s.partition(":")
            sz = SHAPES[s]
            out.append((f"{name}.{li}.{n}", s, sz, x + sz[0] / 2, y + dp / 2, col or None))
            tall = max(tall, sz[2])
            x += sz[0] + 0.035
            n += 1
        y += dp + 0.02
    return out, tall


def expand(layers):
    out = []
    for s in layers:
        s, _, k = s.partition("*")
        out += [s.strip()] * int(k or 1)
    for s in out:
        for w in s.replace("/", " ").split():
            if w != "." and w.split(":")[0] not in SHAPES:
                raise PlanError(f"unknown shape '{w}' in layer '{s}': {', '.join(SHAPES)}")
    return out


def blocks_of(film, name, seed=0, before=None):
    """the blocks of a take as they are put up; every seed is stacked by a slightly different hand"""
    T = film.spec["takes"][name]
    rng = random.Random(f"{name}{seed}")
    out = []
    if before:
        out = [dict(b) for b in before]
    waits = {e["block"] for e in T.get("events", []) if e["do"] in ("drop", "lower") or e["do"] == "set" and "from" in e or e.get("hidden")}
    drops = {e["block"]: e for e in T.get("events", []) if e["do"] == "drop"}
    under = {st["on"] for st in T.get("stacks", []) if "on" in st}              # single blocks that carry a stack come first
    for b in T.get("blocks", []):
        if b["id"] in under:
            out.append(single(film, b, out, drops, waits, rng, seed, name))
    for st in T.get("stacks", []):
        mess = st.get("mess", 0.4)
        z, (x0, y0) = st.get("z", 0.0), st["at"][:2]
        if "on" in st:
            z = next((o["pos"][2] + o["size"][2] / 2 for o in out if o["id"] == st["on"]), None)
            if z is None:
                raise PlanError(f"take {name}: stack {st['name']} stands on unknown block {st['on']}")
        for li, text in enumerate(expand(st["layers"])):
            row, tall = layer_blocks(st["name"], li, text, rng, mess)
            dx, dy, tw = rng.gauss(0, 0.05) * mess, rng.gauss(0, 0.05) * mess, st.get("turn", 0) + rng.gauss(0, 3.0) * mess
            for id_, shape, sz, x, y, col in row:
                a = math.radians(tw)
                k = 1 + (h01(film.id, id_, "k") - 0.5) * 0.012                      # no two are the same size
                size = [s * k * st.get("size", 1) for s in sz]
                x, y = x * st.get("size", 1), y * st.get("size", 1)
                jx, jy = rng.gauss(0, 0.012) * mess, max(-0.09, min(0.09, rng.gauss(0, 0.045))) * mess     # nobody lines them up
                out.append({"id": id_, "shape": shape, "size": size, "colour": col or st.get("colour"), "style": st.get("style"),
                            "wait": id_ in waits,
                            "pos": [x0 + dx + jx + x * math.cos(a) - y * math.sin(a), y0 + dy + jy + x * math.sin(a) + y * math.cos(a), z + size[2] / 2 + 0.004], "quat": qz(tw + rng.gauss(0, 1.6) * mess)})
            z += tall * st.get("size", 1) * 1.006 + 0.004
    for b in T.get("blocks", []):
        if b["id"] not in under:
            out.append(single(film, b, out, drops, waits, rng, seed, name))
    for b in out:
        if b["shape"] == "arch":
            b["hole"] = b["size"][0] * 0.5
        for k in ("bounce", "friction"):
            if k in T:
                b.setdefault(k, T[k])
    ids = [b["id"] for b in out]
    if len(set(ids)) != len(ids):
        raise PlanError(f"take {name}: two blocks share a name: {sorted({i for i in ids if ids.count(i) > 1})}")
    return out


def single(film, b, out, drops, waits, rng, seed, name):
    """one block of the list `blocks`, put where the plan says"""
    s = b.get("size", 1)
    extra = {}
    if b["shape"] == "mesh":
        v, f, parts = own_mesh(film, b["mesh"])
        k = s if isinstance(s, (int, float)) else 1
        v = np.asarray(v, float) * k
        mid = (v.min(0) + v.max(0)) / 2
        size = (v.max(0) - v.min(0)).tolist()
        extra = {"mesh": b["mesh"], "verts": (v - mid).tolist(), "faces": [list(map(int, q)) for q in f], "parts": [(np.asarray(p, float) * k - mid).tolist() for p in parts]}
    elif b["shape"] not in SHAPES:
        raise PlanError(f"block {b['id']}: unknown shape {b['shape']}: {', '.join(SHAPES)}, mesh")
    else:
        size = [x * s for x in SHAPES[b["shape"]]] if isinstance(s, (int, float)) else list(s)
    at = b.get("at")
    if "over" in b:
        stack = [o for o in out if o["id"].startswith(b["over"] + ".") or o["id"] == b["over"]]
        if not stack:
            raise PlanError(f"take {name}, block {b['id']}: nothing called {b['over']} to stand over")
        top = max(o["pos"][2] + o["size"][2] / 2 for o in stack)
        c = [np.mean([o["pos"][k] for o in stack]) for k in (0, 1)]
        off = b.get("off", [0, 0])
        at = [c[0] + off[0], c[1] + off[1], top + size[2] / 2 + 0.01]
    elif len(at) == 2:
        below = [o["pos"][2] + o["size"][2] / 2 for o in out if abs(o["pos"][0] - at[0]) < (o["size"][0] + size[0]) / 2 - 0.02 and abs(o["pos"][1] - at[1]) < (o["size"][1] + size[1]) / 2 - 0.02 and o["id"] not in drops]
        at = [*at, max(below, default=0) + size[2] / 2 + 0.01]
    if b.get("mess"):                                           # put down a little differently with every seed
        at = [at[0] + rng.gauss(0, 0.05) * b["mess"], at[1] + rng.gauss(0, 0.05) * b["mess"], at[2]]
        b = {**b, "turn": b.get("turn", 0) + rng.gauss(0, 2.5) * b["mess"]}
    d = drops.get(b["id"])
    if d:
        j = d.get("loose", 0.12) * (seed > 0)
        at = [at[0] + rng.gauss(0, j), at[1] + rng.gauss(0, j), at[2] + d.get("height", 5)]
    return {"id": b["id"], "shape": b["shape"], "size": size, "colour": b.get("colour"), "style": b.get("style"), "pos": list(map(float, at)), "quat": b.get("quat") or qz(b.get("turn", 0)),
            "wait": b["id"] in waits, **extra, **{k: b[k] for k in ("density", "bounce", "friction", "wear") if k in b}}


@functools.lru_cache(maxsize=None)
def _shapes(path):
    import importlib.util
    spec = importlib.util.spec_from_file_location("shapes", path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def own_mesh(film, name):
    """reels/<id>/shapes.py: def <name>(): return verts, faces, parts   in u; parts = lists of points, one convex piece each"""
    f = film.home / "shapes.py"
    if not f.exists() or not hasattr(_shapes(f), name):
        raise PlanError(f"shape 'mesh' needs {f} with def {name}(): return verts, faces, parts")
    return getattr(_shapes(f), name)()


def events_of(film, name, blocks, seed, painted, shown={}):
    ids = {b["id"]: i for i, b in enumerate(blocks)}
    rng = random.Random(f"e{name}{seed}")
    out = []
    for e in film.spec["takes"][name].get("events", []):
        if e["do"] not in ("drop", "knock", "pull", "set", "lower", "bump"):
            raise PlanError(f"take {name}: unknown event {e['do']}")
        if e["do"] == "bump":
            out.append({**e, "block": "", "i": None})
            continue
        if e.get("block") not in ids:
            raise PlanError(f"take {name}: event for unknown block {e.get('block')}")
        e = dict(e, i=ids[e["block"]])
        if e["do"] in ("knock", "pull"):
            blocks[e["i"]]["cause"] = True                      # it moves by itself; the tower gives way when another block does
        if e["do"] == "drop":
            e.setdefault("spin", [rng.gauss(0, 0.5), rng.gauss(0, 0.5), rng.gauss(0, 0.3)] if seed else [0.2, 0.1, 0])
        if e["do"] == "knock":
            j = 0.05 if seed else 0
            e["push"] = [p * (1 + rng.gauss(0, j)) for p in e["push"]]
        if e["do"] == "lower":
            e.setdefault("planned", "." in e["block"])           # into its own place in the stack, also while what carries it is still on its way
        if e["do"] in ("set", "lower", "pull"):
            e.setdefault("secs", 0.5 if e["do"] == "lower" else 0.8)
        if e["do"] == "set":
            e["avoid"] = painted.get(e["block"], [])
            e["shown"] = shown.get(e["block"], [])
            if isinstance(e.get("face"), str):
                e["face"] = FACES.index(e["face"])
        out.append(e)
    return out


class Take:
    """a solved fall, read as a pure table"""

    def __init__(self, film, name):
        if name not in film.spec["takes"]:
            raise PlanError(f"no take called {name}")
        f = film.out / "takes" / name
        if not f.with_suffix(".json").exists():
            raise PlanError(f"take {name} is not solved yet: tools/tower.sh sim {film.id}")
        d = json.loads(f.with_suffix(".json").read_text())
        self.name, self.info, self.blocks = name, d["info"], d["blocks"]
        self.names = [b["id"] for b in self.blocks]
        self.shapes = [b["shape"] for b in self.blocks]
        self.size = np.array([b["size"] for b in self.blocks], float)
        self.hz, self.secs = d["info"]["hz"], d["info"]["secs"]
        self.table = np.fromfile(f.with_suffix(".bin"), np.float32).reshape(-1, len(self.blocks), 7)
        self.free = d.get("free", {})
        self.hits = d["info"]["hits"]
        self.events = d["events"]
        self.hidden = {}
        for e in d["events"]:
            if e["i"] is not None and self.blocks[e["i"]].get("wait") and not e.get("hang"):
                self.hidden.setdefault(e["i"], e["t"])

    def index(self, name):
        name = self.free.get(name, name)
        if name not in self.names:
            raise PlanError(f"take {self.name} has no block {name}")
        return self.names.index(name)

    def pose(self, t):
        x = min(max(t, 0.0), self.secs) * self.hz
        i = min(int(x), len(self.table) - 2)
        a, b, u = self.table[i], self.table[i + 1], x - i
        q0, q1 = a[:, 3:].astype(float), b[:, 3:].astype(float)
        q1 = np.where((q0 * q1).sum(1, keepdims=True) < 0, -q1, q1)
        q = q0 * (1 - u) + q1 * u
        return a[:, :3] * (1 - u) + b[:, :3] * u, q / np.linalg.norm(q, axis=1, keepdims=True)

    def seen(self, i, t):
        """a block that is still waiting above the picture is not there yet"""
        return i not in self.hidden or t >= self.hidden[i] - 1e-6

    def moment(self, m):
        plus = 0.0
        if isinstance(m, dict):
            m, plus = m["moment"], m.get("plus", 0.0)
        if isinstance(m, (int, float)):
            return float(m)
        h = self.hits
        if m == "end":
            t = self.secs
        elif m == "rest":
            t = self.info["rest"] if self.info["rest"] > 0 else self.secs
        elif m == "break":
            t = self.info["moved"]
            if t < 0:
                raise PlanError(f"take {self.name}: nothing ever gives way, there is no 'break'")
        elif m == "first-floor":
            t = next((x[0] for x in h if x[1] == -1 and x[3] > 6 and x[0] >= max(0, self.info["moved"])), None)
        elif m.endswith(".hit") or m.endswith(".floor"):
            b, _, k = m.rpartition(".")
            i = self.index(b)
            t0 = self.hidden.get(i, 0)
            t = next((x[0] for x in h if x[0] >= t0 and x[3] > 3 and (x[2] == i and (k == "hit" or x[1] == -1) or k == "hit" and x[1] == i)), None)
        else:
            raise PlanError(f"unknown moment '{m}'")
        if t is None:
            raise PlanError(f"take {self.name}: the moment '{m}' never happens")
        return t + plus


def face_centre(k, pos, q, block, face):
    i = k.index(block)
    return pos[i] + rotm(q[i]) @ (NORMAL[face] * k.size[i] / 2)


# ---------------------------------------------------------------- letters after the fall

def blocked(P, own, eye, pos, R, size):
    """how much of each group of points P (m, k, 3) on the blocks `own` is hidden from eye by other blocks (boxes)"""
    o = np.einsum("nj,nji->ni", eye - pos, R)                                   # the eye in every block's axes
    d = np.einsum("mkj,nji->mkni", P - eye, R)
    with np.errstate(divide="ignore", invalid="ignore"):
        a, b = (-size / 2 - o) / d, (size / 2 - o) / d
    lo, hi = np.minimum(a, b).max(-1), np.maximum(a, b).min(-1)
    hit = (lo < hi) & (hi > 0) & (lo < 0.999)
    hit[np.arange(len(P)), :, own] = False
    return hit.any(-1).mean(1)


def looks(film, name):
    """from where the camera sees this take and those it comes from, before any word: directions"""
    chain, t = {name}, name
    while film.spec["takes"][t].get("from"):
        t = film.spec["takes"][t]["from"]
        chain.add(t)
    out, take = [], None
    marks = []
    for e in film.spec["clock"]:
        take = e.get("take") or take
        marks.append((film.when(e["at"]), take))
    for s in film.shots:
        k = [m for t, m in marks if t <= s["t0"] + 0.01] or [marks[0][1]]
        v = film.spec["views"][s["view"]]
        if k[-1] in chain and not str(v.get("at", "")).startswith("word:"):
            for c in v.get("path", [{}]):
                a, e = (math.radians({**v, **c}.get(x, d)) for x, d in (("az", 0), ("el", 6)))
                out.append((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    return np.array(out).reshape(-1, 3)


def faces_seen(dirs, quat):
    """(block, face) that turn towards one of the directions"""
    if not len(dirs):
        return set()
    n = np.einsum("nij,fj->nfi", rotm(quat), NORMAL)
    return set(zip(*(k.tolist() for k in np.nonzero((n @ dirs.T).max(-1) > 0.25))))


def find_word(text, cam, pos, quat, size, shapes, taken, only=None, forced=False, known=()):
    """the blocks whose faces can carry `text` as seen by cam -> (cost per letter, letters). Lower is better, under 1 reads well."""
    R = rotm(quat)
    cand, pts, g = [], [], np.linspace(-0.36, 0.36, 4)
    for i in range(len(pos)):
        if only is not None and i not in only:
            continue
        if shapes[i] != "cube" or min(size[i]) < 0.7 or max(size[i]) > 1.7 * (1 if only is None else 9):
            continue
        for f in range(6):
            if (i, f) in taken:
                continue
            n = R[i] @ NORMAL[f]
            c = pos[i] + n * size[i][0] / 2
            v = cam.eye - c
            face = float(n @ v / np.linalg.norm(v))
            if face < 0.42 or -v @ cam.fwd < 2:
                continue
            r, u = R[i] @ RIGHT[f], R[i] @ UP[f]
            s0 = cam.project(c)
            su, sr = cam.project(c + u * 0.3) - s0, cam.project(c + r * 0.3) - s0
            best = None
            for k in range(4):                       # the print turned by k quarter turns to the left
                up = [su, -sr, -su, sr][k]
                right = [sr, su, -sr, -su][k]
                roll = math.degrees(math.atan2(up[0], -up[1]))
                skew = abs(math.degrees(math.atan2(right[1], right[0])))
                q = max(abs(roll), skew)
                if best is None or q < best[0]:
                    best = (q, k, roll)
            if best[0] > 38 and not forced:
                continue
            pts.append(c + n * 0.01 + (g[:, None, None] * r + g[None, :, None] * u).reshape(-1, 3) * size[i][0])
            k = cam.lens / SENSOR * W / s0[2] * size[i][0]
            cand.append((s0[0], s0[1], k, i, f, best[1], best[2], 1.6 * (best[0] / 30) ** 2 + 5 * (1 - face) ** 2 + 0.25 * (pos[i][2] > 1.2) + 1.1 * ((i, f) in known), float(np.linalg.norm([su, -sr, -su, sr][best[1]]) / 0.3 / k * size[i][0])))
    if cand:
        hid = blocked(np.array(pts), np.array([c[3] for c in cand]), cam.eye, pos, R, size)
        cand = [(*c[:7], c[7] + 14 * h, c[8]) for c, h in zip(cand, hid) if h <= 0.12 or forced]
    cand.sort()
    n, L = len(cand), len(text)
    if n < L:
        return 99.0, []
    C = np.array([c[7] for c in cand])
    X, Y, S = (np.array([c[j] for c in cand]) for j in (0, 1, 2))
    I = np.array([c[3] for c in cand])
    m = (S[:, None] + S[None]) / 2
    dx, dy = (X[None] - X[:, None]) / m, (Y[None] - Y[:, None]) / m
    E = np.where(dx > 1.25, ((dx - 1.25) / 0.9) ** 2 + 0.25 * (dx - 1.25), np.where(dx < 1.06, ((1.06 - dx) / 0.22) ** 2, 0)) + (dy / 0.55) ** 2 + 6 * np.log(S[None] / S[:, None]) ** 2
    E = np.where((dx < 0.75) | (I[:, None] == I[None]), 1e3, E)
    cost, back = C.copy(), []
    slope = np.zeros(n)
    for _ in range(L - 1):
        tot = cost[:, None] + E + 0.6 * ((dy - slope[:, None]) / 0.6) ** 2
        b = tot.argmin(0)
        slope = dy[b, np.arange(n)]
        back.append(b)
        cost = tot.min(0) + C
    j = int(cost.argmin())
    total, seq = float(cost[j]) / L, [j]
    for b in reversed(back):
        seq.append(int(b[seq[-1]]))
    seq = seq[::-1]
    if len({cand[j][3] for j in seq}) < L:
        return 99.0, []
    q = [cand[j] for j in seq]                                # how high the letters get when the word fills the safe width
    high = 920 / (q[-1][0] - q[0][0] + 0.8 * (q[0][2] + q[-1][2]) / 2) * np.mean([0.77 * a[2] * a[8] for a in q])
    total += max(0.0, min(150, 600 / L) - high) / 45
    return total, [{"i": cand[j][3], "face": cand[j][4], "turn": cand[j][5], "roll": round(cand[j][6], 1), "char": ch} for j, ch in zip(seq, text)]


def word_view(film, w, pos, az, el=None):
    v = dict(film.spec["views"][w["view"]])
    if "path" in v:
        v = {**v, **v["path"][-1]}
    at = v.get("at")
    look = np.array([*np.median(pos[pos[:, 2] < 2][:, :2] if (pos[:, 2] < 2).any() else pos[:, :2], axis=0), 0.6]) if isinstance(at, str) else np.array([*at, 0][:3], float)
    return Cam({"look": look, "az": az, "el": v.get("el", 40) if el is None else el, "lens": float(v.get("lens", 50)), "across": 9.0 if "wide" in v else v.get("across", 9), "px": np.array([540, 800.0]), "roll": 0, "focus": look})


def solve_words(film, name, blocks, pose_at, taken):
    """every word of the take that is painted after the fall -> (cost, [paint entries])"""
    total, out = 0.0, []
    taken = set(taken)
    known = faces_seen(looks(film, name), pose_at(0)[2])
    size, shapes = np.array([b["size"] for b in blocks]), [b["shape"] for b in blocks]
    ids = [b["id"] for b in blocks]
    for w in film.spec.get("words", []):
        if w.get("take") != name or "text" not in w or "view" not in w:
            continue
        t, pos, q = pose_at(w.get("when", "rest"))
        v = film.spec["views"].get(w["view"])
        if v is None:
            raise PlanError(f"word {w['text']}: no view called {w['view']}")
        v = {**v, **v.get("path", [{}])[-1]}
        text = w["text"].replace(" ", "")
        given = isinstance(w.get("blocks"), list)
        free = w.get("az_free", 0 if given or not str(v.get("at", "")).startswith("word:") else 24)
        best = (99.0, [], v.get("az", 0), v.get("el", 40))
        lift = [0] if not free else [0, w.get("el_free", 12), -w.get("el_free", 12)]
        for d, up in [(d, e) for e in lift for d in ([0] if not free else np.linspace(-free, free, 2 * max(3, round(free / 9)) + 1))]:
            cam = word_view(film, w, pos, v.get("az", 0) + d, min(80, v.get("el", 40) + up))
            if given:
                L = []
                for ch, b in zip(text, w["blocks"]):
                    if b not in ids:
                        raise PlanError(f"word {w['text']}: no block {b} in take {name}")
                    c, one = find_word(ch, cam, pos, q, size, shapes, taken, [ids.index(b)], True)
                    L += one or [None]
                if None in L:
                    b = w["blocks"][L.index(None)]
                    raise PlanError(f"word {w['text']}: block {b} is a {shapes[ids.index(b)]}, letters stand on cubes" if shapes[ids.index(b)] != "cube" else f"word {w['text']}: block {b} shows no free face to view {w['view']}")
                c = 0.0
            else:
                c, L = find_word(text, cam, pos, q, size, shapes, taken, known=known)
                c += 0.1 * abs(d) / 24 + 0.1 * (up != 0)
            if c < best[0]:
                best = (c, L, v.get("az", 0) + float(d), float(min(80, v.get("el", 40) + up)))
        c, L, az, el = best
        total += c
        taken |= {(a["i"], a["face"]) for a in L}
        out.append({"take": name, "text": w["text"], "when": t, "view": w["view"], "az": az, "el": el, "ink": w.get("ink"), "cost": round(float(c), 2), "letters": [{**{k: x for k, x in a.items() if k != "i"}, "block": ids[a["i"]]} for a in L]})
    return total, out


# ---------------------------------------------------------------- solving

def job(film, name, jobs, full, out=None):
    f = film.out / "takes" / f".job-{name}-{h01(name, len(jobs), jobs[0]['seed'], full):.6f}.json"
    f.write_text(json.dumps({"node": str(OUT / "node"), "seeds": jobs, "full": full, "out": str(out) if out else ""}))
    p = subprocess.run(["node", str(ROOT / "tools/tower_sim.mjs"), str(f)], capture_output=True, text=True)
    f.unlink()
    if p.returncode:
        raise PlanError(f"take {name}: the solver stopped\n{p.stderr[-1500:]}")
    return [json.loads(x) for x in p.stdout.splitlines()]


def rate(film, name, blocks, r, taken):
    """how good a fall is; lower is better"""
    T = film.spec["takes"][name]
    a, b = np.array(r["start"]), np.array(r["end"])
    wish = T.get("wish", {})
    note, c = {}, 0.0
    if r["rest"] < 0:
        c += 4
        note["never still"] = 1
    move = np.linalg.norm(a[:, :3] - b[:, :3], axis=1)
    ids = [x["id"] for x in blocks]
    falls = [any(i.startswith(s + ".") or i == s for s in wish["falls"]) for i in ids] if "falls" in wish else [not x.get("wait") for x in blocks]
    if T.get("events") and wish.get("falls") != [] and not film.spec["takes"][name].get("from"):
        down = float(np.mean((move > 0.8)[falls]))
        want = wish.get("down", 0.8)
        c += 6 * max(0, want - down)
        note["down"] = round(down, 2)
    for s in wish.get("stands", []):
        m = [move[j] for j, i in enumerate(ids) if i.startswith(s + ".")]
        c += 8 * float(np.mean(np.array(m) > 0.12))
    far = np.linalg.norm(b[:, :2] - a[:, :2][falls].mean(0) if any(falls) else b[:, :2], axis=1) * np.array([f and x["shape"] != "ball" for f, x in zip(falls, blocks)])
    c += 3 * float(np.mean(far > wish.get("within", 9)))
    note["far"] = int((far > wish.get("within", 9)).sum())
    if b[:, 2].min() < 0.2 * min(min(x["size"]) for x in blocks):
        c += 5
    for k, f in wish.get("up", {}).items():                   # {"BIG": "front"}: that face ends upwards
        n = rotm(b[ids.index(k), 3:]) @ NORMAL[FACES.index(f)]
        c += 3 * (n[2] < 0.9)

    def pose_at(m):
        if m == 0:
            return 0.0, a[:, :3], a[:, 3:]
        return max(r["rest"], 0), b[:, :3], b[:, 3:]
    wc, paint = solve_words(film, name, blocks, pose_at, taken)
    if paint:
        note["word"] = [p["cost"] for p in paint]
    return c + 2 * wc, note


_shared = None


def _share(x):
    global _shared
    _shared = x


def _rate(r):
    film, name, by, taken = _shared
    return (*rate(film, name, by[r["seed"]]["blocks"], r, taken), r["seed"])


def order(film):
    names, out = list(film.spec["takes"]), []
    while names:
        n = next((n for n in names if film.spec["takes"][n].get("from") in (None, *out)), None)
        if n is None:
            raise PlanError(f"takes {names}: 'from' names a take that does not exist or a circle")
        names.remove(n)
        out.append(n)
    return out


def fixed_faces(film, name, blocks):
    """faces with a print the plan names itself"""
    out = []
    ids = {b["id"]: i for i, b in enumerate(blocks)}
    for w in film.spec.get("words", []):
        if w.get("take") == name and "block" in w:
            if w["block"] not in ids:
                raise PlanError(f"words: no block {w['block']} in take {name}")
            f = w.get("face", "front")
            for k in (range(6) if f == "all" else [FACES.index(f)]):
                out.append((ids[w["block"]], k))
    return out


def free_blocks(T, prev, pos, painted):
    """"free.0", "free.1" ... in a take that starts from rubble: whole cubes without a letter and with nothing on top, each the nearest to where it is to go"""
    want = [(e["block"], e.get("to", [0, 0])) for e in T.get("events", []) if str(e.get("block", "")).startswith("free.")]
    out = {}
    for name, to in want:
        if name in out:
            continue
        best = None
        for i, b in enumerate(prev.blocks):
            if b["shape"] != "cube" or max(b["size"]) > 1.3 or b["id"] in painted or b["id"] in out.values():
                continue
            on = [j for j in range(len(pos)) if j != i and pos[j][2] > pos[i][2] + 0.4 and np.hypot(*(pos[j][:2] - pos[i][:2])) < 0.45 + 0.5 * max(prev.size[j][:2])]
            c = np.hypot(*(pos[i][:2] - np.array(to[:2]))) + 100 * len(on)
            if best is None or c < best[0]:
                best = (c, b["id"])
        if best is None:
            raise PlanError(f"there is no free cube left for {name}")
        out[name] = best[1]
    return out


def solids(film):
    f = film.out / "solids.json"
    return film.place.get("solids", []) + (json.loads(f.read_text()) if f.exists() else [])


def solve(film, only=None, cores=4, say=print):
    (film.out / "takes").mkdir(exist_ok=True)
    paint = [p for p in film.paint if only and p["take"] not in only]
    for name in order(film):
        T = film.spec["takes"][name]
        if only and name not in only:
            continue
        before, painted, taken0, shown, free = None, {}, [], {}, {}
        if T.get("from"):
            prev = Take(film, T["from"])
            pos, q = prev.pose(prev.secs)
            before = [{**{k: v for k, v in b.items() if k != "wait"}, "pos": p.tolist(), "quat": r.tolist()} for b, p, r in zip(prev.blocks, pos, q)]
            for p in paint:
                if p["take"] in (T["from"], prev.info.get("from")):
                    for a in p["letters"]:
                        painted.setdefault(a["block"], []).append(a["face"])
            v = [Cam({**word_view(film, p, pos, p["az"], p["el"]).__dict__}).fwd * -1 for p in paint if p["take"] in (T["from"], prev.info.get("from"))]
            for d, qq in ((looks(film, T["from"]), prev.pose(0)[1]), (np.array(v).reshape(-1, 3), q)):
                for i, f in faces_seen(d, qq):
                    shown.setdefault(prev.names[i], []).append(f)
            free = free_blocks(T, prev, pos, painted)
            for e in T.get("events", []):
                e["block"] = free.get(e.get("block"), e.get("block"))
            for w in film.spec.get("words", []):
                if w.get("take") == name and isinstance(w.get("blocks"), list):
                    w["blocks"] = [free.get(b, b) for b in w["blocks"]]
                if w.get("take") == name and w.get("block") in free:
                    w["block"] = free[w["block"]]
        n = T.get("seeds", 24 if T.get("events") else 1)
        lot = [T["seed"]] if "seed" in T else list(range(n))
        jobs = []
        for s in lot:
            b = blocks_of(film, name, s, before)
            jobs.append({"seed": s, "secs": T.get("secs", 4), "blocks": b, "events": events_of(film, name, b, s, painted, shown), "settled": bool(before), "solids": solids(film) + T.get("solids", []),
                         "floor_friction": T.get("floor_friction", film.place.get("friction", 0.5)), "floor_bounce": T.get("floor_bounce", film.place.get("bounce", 0.3))})
        ids = [b["id"] for b in jobs[0]["blocks"]]
        taken0 = [(ids.index(b), f) for b, fs in painted.items() for f in fs] + fixed_faces(film, name, jobs[0]["blocks"])
        best = lot[0]
        if len(jobs) > 1:
            with ThreadPoolExecutor(cores) as ex:
                res = [r for part in ex.map(lambda k: job(film, name, jobs[k::cores], False), range(min(cores, len(jobs)))) for r in part]
            by = {j["seed"]: j for j in jobs}
            with ProcessPoolExecutor(cores, mp_context=multiprocessing.get_context("fork"), initializer=_share, initargs=((film, name, by, taken0),)) as ex:
                rated = sorted(ex.map(_rate, res, chunksize=4), key=lambda x: (x[0], x[2]))
            for c, note, s in rated[:4]:
                say(f"  {name}: seed {s:3}  {c:6.2f}  {note}")
            best = rated[0][2]
        J = next(j for j in jobs if j["seed"] == best)
        f = film.out / "takes" / name
        job(film, name, [J], True, f)
        info = json.loads(f.with_suffix(".json").read_text())
        info["from"] = T.get("from")
        f.with_suffix(".json").write_text(json.dumps({"seed": best, "blocks": J["blocks"], "events": J["events"], "info": info, "free": free}))
        tk = film._takes[name] = Take(film, name)
        _, mine = solve_words(film, name, tk.blocks, lambda m: (tk.moment(m), *tk.pose(tk.moment(m))), taken0)
        for p in mine:
            if len(p["letters"]) < len(p["text"].replace(" ", "")):
                say(f"  {name}: no place found for {p['text']}; more cubes, more seeds or another view")
            elif p["cost"] > 1.5:
                say(f"  {name}: {p['text']} reads badly (cost {p['cost']}); more seeds, or look at it")
        paint += mine
        last = tk.pose(tk.secs)[0]
        for e in T.get("events", []):
            if e["do"] == "set" and len(e["to"]) == 2 and not e.get("on"):
                j = tk.index(e["block"])
                d = np.hypot(*(last[j][:2] - e["to"]))
                if last[j][2] > 0.62 * max(tk.size[j]) or d > 0.4:
                    say(f"  {name}: {e['block']} was set down at {e['to']} but lies at {last[j].round(1).tolist()}: something is in the way (say \"on\": true if it shall stand on others)")
        if not before:
            off = [b["id"] for b, x in zip(tk.blocks, tk.pose(0)[0]) if not b.get("wait") and np.linalg.norm(x - b["pos"]) > 0.35]
            if off:
                say(f"  {name}: {', '.join(off[:6])} fell from the stack before anything happened: nothing carries them, change the layers")
        wish = T.get("wish", {})
        for n, moved in ((s, np.linalg.norm(tk.pose(tk.secs)[0] - tk.pose(0)[0], axis=1)[[j for j, x in enumerate(tk.names) if x.startswith(s["name"] + ".")]]) for s in T.get("stacks", [])):
            if T.get("events"):
                say(f"  {name}: {n['name']}: {int((moved > 0.8).sum())} of {len(moved)} blocks fell" + (", it was to stand" if n["name"] in wish.get("stands", []) and (moved > 0.12).any() else ""))
        i = tk.info
        say(f"  {name}: seed {best}, gives way at {i['moved']:.3f}, still at {i['rest']:.3f}, {len(tk.hits)} contacts")
        for m in [f"{e['block']}.hit" for e in T.get("events", []) if e["do"] in ("drop", "lower")][:6] + ["first-floor"]:
            try:
                say(f"      {m} = {tk.moment(m):.3f}")
            except PlanError:
                pass
    (film.out / "paint.json").write_text(json.dumps(paint, indent=1))
    film.__dict__.pop("paint", None)
    return film


if __name__ == "__main__":
    F = Film(sys.argv[1])
    solve(F, sys.argv[2].split(",") if len(sys.argv) > 2 else None)
