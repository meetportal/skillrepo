"""Time, light, camera and the film file of a verdict stage film."""
import importlib.util
import json
import math
import pathlib
import sys

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[1]
FPS = 30


def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease(x, how="soft"):
    x = clamp(x)
    if how == "linear":
        return x
    if how == "in":
        return x ** 3
    if how == "out":
        return 1 - (1 - x) ** 3
    if how == "back":                                  # overshoots a little and settles
        return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2
    if how == "inout":
        return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
    return x * x * x * (x * (x * 6 - 15) + 10)           # soft


def ramp(t, a, secs, how="soft"):
    return ease((t - a) / max(secs, 1e-3), how)


def spring(t, freq=2.2, damp=5.0):
    """1 at rest; starts at 0 and swings past"""
    return 0.0 if t <= 0 else 1 - math.exp(-damp * t) * math.cos(2 * math.pi * freq * t)


def drop(t, land, height, g=22.0, bounce=0.18):
    """height above the resting place of a heavy thing that lands at `land` and bounces once"""
    if t < land:
        return min(0.5 * g * (land - t) ** 2, height) if 0.5 * g * (land - t) ** 2 < height else height
    v = math.sqrt(2 * g * height) * bounce
    u = t - land
    for _ in range(2):
        T = 2 * v / g
        if u < T:
            return v * u - 0.5 * g * u * u
        u -= T
        v *= bounce
    return 0.0


class Film:
    def __init__(self, rid):
        self.id = rid
        self.dir = ROOT / "reels" / rid
        self.spec = json.loads((self.dir / "film.json").read_text())
        s = self.spec
        self.duration = float(s["duration"])
        self.vo_at = float(s.get("vo_at", 0.1))
        vo = ROOT / "studio/public/vo" / s.get("vo", rid)
        self.words = json.loads((vo / "words.json").read_text()) if (vo / "words.json").exists() else []
        self.vo = vo / "vo.wav"
        self.level = np.zeros(1)
        if self.vo.exists():
            x, sr = sf.read(self.vo)
            x = x if x.ndim == 1 else x.mean(1)
            h = sr // 100
            r = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1))
            r = np.convolve(np.clip(r / (np.percentile(r, 95) + 1e-9), 0, 1.2), np.hanning(9) / np.hanning(9).sum(), "same")
            self.level = r
        self.acts, self.shots, self.lights, self.keys = [], [], s["lights"], []

    # ---- time
    def t(self, v, default=None):
        """seconds, {"word": i}, {"end": i} with "plus", or {"act": name, "event": kind}"""
        if v is None:
            return default
        if isinstance(v, (int, float)):
            return float(v)
        p = float(v.get("plus", 0))
        if "word" in v:
            return self.vo_at + self.words[v["word"]]["start"] + p
        if "end" in v:
            return self.vo_at + self.words[v["end"]]["end"] + p
        if "act" in v:
            a = next(a for a in self.acts if a.name == v["act"])
            return next(e["t"] for e in a.events if e["kind"] == v["event"]) + p
        return p

    def voice(self, t):
        i = (t - self.vo_at) * 100
        if i < 0 or i >= len(self.level) - 1:
            return 0.0
        k = int(i)
        return float(self.level[k] * (1 - i + k) + self.level[k + 1] * (i - k))

    # ---- everything that needs acts
    def load(self, build=True):
        import stage_acts
        import stage_kit
        self.kit = stage_kit.Kit()
        types = dict(stage_acts.ACTS)
        own = self.dir / "acts.py"
        if own.exists():
            sp = importlib.util.spec_from_file_location("film_acts", own)
            mod = importlib.util.module_from_spec(sp)
            sys.modules["film_acts"] = mod
            sp.loader.exec_module(mod)
            types.update(mod.ACTS)
        for i, a in enumerate(self.spec["acts"]):
            if a["act"] not in types:
                raise SystemExit(f"act {i}: there is no '{a['act']}'; there are: {', '.join(sorted(types))}")
            o = types[a["act"]](self, a)
            o.name = a.get("name", a["act"])
            self.acts.append(o)
        if build:
            for a in self.acts:
                a.build(self.kit)
        for a in self.acts:
            a.plan()
        self._light()
        self._shots()
        if build:
            self.pack = self.kit.pack()
        return self

    def act(self, name):
        return next(a for a in self.acts if a.name == name)

    def _light(self):
        self.keys = {l["name"]: [(0.0, float(l.get("level", 1)), 0.01, "soft")] for l in self.lights}
        base = {"haze": 1, "room": 1, "bulbs": 1, "hall": 1, "host": 1, "sign": 1, "letters": 1, "pit": 1, "rollers": 0, "bad": 0, "good": 0}
        for n, v in {**base, **self.spec.get("levels", {})}.items():
            self.keys[n] = [(0.0, float(v), 0.01, "soft")]
        for k in self.spec.get("light", []):
            for n, v in k["set"].items():
                if n not in self.keys:
                    raise SystemExit(f"light: there is no lamp '{n}'")
                self.keys[n].append((self.t(k["at"]), v, float(k.get("secs", 0.25)), k.get("how", "soft")))
        for n in self.keys:
            self.keys[n].sort(key=lambda q: q[0])

    def lamp(self, name, t):
        v = self.keys[name][0][1]
        for a, to, secs, how in self.keys[name][1:]:
            if t >= a:
                v = v + (to - v) * ramp(t, a, secs, how)
        return v

    def _shots(self):
        s = sorted(({**q, "t0": self.t(q["from"])} for q in self.spec["shots"]), key=lambda q: q["t0"])
        for a, b in zip(s, s[1:] + [{"t0": self.duration}]):
            a["t1"] = b["t0"]
            a["path"] = [{k: a[k] for k in ("at", "to", "fov", "focus", "aperture", "roll") if k in a}] + ([a["move"]] if isinstance(a.get("move"), dict) else a.get("move", []))
        self.shots = s
        for q in s:
            if q.get("fit"):
                self._fit(q)

    def _fit(self, s):
        """"fit": {"words": [...], "fill": 1, "x": 540, "y": 785}: keeps the direction and lens of the camera but moves it until these words
        fill the safe area (or `fill` of it) around that point of the picture"""
        import stage_gl as gl
        q = s["fit"]
        P = np.concatenate([w["box"] for a in self.acts for w in a.words if w["text"] in q["words"] and w["to"] > s["t0"] and w["from"] < s["t1"]])
        cur = {"fov": 45, "roll": 0}
        for k in s["path"]:
            cur = {**cur, **k}
            at, to = np.array(cur["at"], float), np.array(cur["to"], float)
            d = to - at
            f = q.get("fill", 1.0) * k.get("fill", 1.0)
            for _ in range(40):
                r, u, fw = gl.look_at(at, to, cur["roll"])
                v = P - at
                z = v @ fw
                e = gl.H / 2 / math.tan(math.radians(cur["fov"]) / 2)
                x, y = gl.W / 2 + v @ r / z * e, gl.H / 2 - v @ u / z * e
                g = max((x.max() - x.min()) / (930 * f), (y.max() - y.min()) / (1010 * f))
                zm = z.mean()
                at = at - fw * zm * (g - 1) * 0.7
                m = r * ((x.max() + x.min()) / 2 - q.get("x", 540)) / e * zm - u * ((y.max() + y.min()) / 2 - q.get("y", 785)) / e * zm
                at, to = at + m * 0.8, to + m * 0.8
            if at[2] < 0.12 and at[2] > -1:
                at[2] = 0.12
            k["at"], k["to"] = at.tolist(), (at + fw * zm).tolist()
            cur = {**cur, **k}
            if "focus" not in s["path"][0]:
                k["focus"] = P.mean(0).tolist()

    def shot(self, t):
        for s in reversed(self.shots):
            if t >= s["t0"] - 1e-6:
                return s
        return self.shots[0]

    def point(self, p, t):
        """a place: [x, y, z], or the name of an act that can say where it is"""
        if isinstance(p, str):
            n, _, part = p.partition(".")
            return np.asarray(self.act(n).where(t, part or None), float)
        return np.asarray(p, float)

    def camera(self, t, shot=None):
        s = shot or self.shot(t)
        path, T = s["path"], max(s["t1"] - s["t0"], 1e-3)
        a, b = s.get("ride", [0, 1])
        u = ease(((t - s["t0"]) / T - a) / (b - a), s.get("ease", "soft"))
        full, cur = [], {"fov": 45, "aperture": 0.04, "roll": 0}
        for p in path:
            cur = {**cur, **p}
            full.append(cur)
        n = len(full)

        def val(k):
            q = [self.point(f[k], t) if k in ("at", "to", "focus") else np.asarray(float(f[k])) for f in full]
            if n == 1:
                return q[0]
            if n == 2:
                return q[0] + (q[1] - q[0]) * u
            x = u * (n - 1)
            i = min(int(x), n - 2)
            f = x - i
            p0, p1, p2, p3 = q[max(i - 1, 0)], q[i], q[i + 1], q[min(i + 2, n - 1)]
            return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
        for f in full:
            f.setdefault("focus", f["to"])
        at, to = val("at"), val("to")
        fo = val("focus")
        d = np.linalg.norm(to - at)
        h = float(s.get("hand", 1)) * d
        i = self.shots.index(s) if s in self.shots else 0
        w = lambda f, k: math.sin(t * f + k + i * 1.7) * 0.6 + math.sin(t * f * 2.13 + k * 2.1 + i) * 0.4
        at = at + np.array([w(1.1, 0), 0, w(1.4, 2)]) * 0.0035 * h
        to = to + np.array([w(1.7, 4), 0, w(1.3, 5)]) * 0.0045 * h
        # heavy landings shake the camera
        k = np.zeros(3)
        for e in self.events():
            q = t - e["t"]
            if 0 <= q < 0.7 and e.get("shake") and s["t0"] - 0.05 <= e["t"] < s["t1"]:
                amp = e["shake"] * math.exp(-q * 8) * d * 0.012 * float(s.get("kick", 1))
                k += amp * np.array([math.sin(q * 71 + 1), 0, math.cos(q * 83)])
        to = to + k
        at = at + k * 0.3
        f = to - at
        f /= np.linalg.norm(f)
        return {"at": at, "to": to, "fov": float(val("fov")), "focus": max(float(np.dot(fo - at, f)), 0.1), "aperture": float(val("aperture")), "roll": float(val("roll")) + w(0.9, 1) * 0.12 * float(s.get("hand", 1))}

    def events(self):
        if not hasattr(self, "_ev"):
            self._ev = sorted((e for a in self.acts for e in a.events), key=lambda e: e["t"])
        return self._ev

    def frame(self, n, slow=1.0):
        """what the renderer needs for picture n"""
        t = n / FPS
        s = self.shot(t)
        shut = 0.5 / FPS * float(s.get("shutter", 1))
        ts = [max(t + (u - 0.5) * shut, s["t0"] if t >= s["t0"] else 0) for u in (0, 0.5, 1)]
        O = []
        for q in ts:
            self.kit.O = self.kit.O0.copy()
            for a in self.acts:
                a.pose(q)
            O.append(self.kit.O)
        # a thing that appears or jumps within the shutter does not smear
        jump = np.abs(O[2][:, :3, 3] - O[0][:, :3, 3]).max(1) > 1.2
        for k in (0, 2):
            O[k][jump] = O[1][jump]

        def objects(u):
            return O[0] + (O[1] - O[0]) * (u * 2) if u < 0.5 else O[1] + (O[2] - O[1]) * (u * 2 - 1)
        lights = []
        for l in self.lights:
            v = self.lamp(l["name"], t)
            if v > 1e-3:
                lights.append({"at": self.point(l["at"], t), "to": self.point(l["to"], t), "color": np.asarray(l["color"], float) * l["power"] * v, "cone": l.get("cone", 50), "radius": l.get("radius", 0.35), "soft": l.get("soft", 0.3), "beam": l.get("beam", 1.0)})
        r = {**{"up": [0.05, 0.06, 0.09], "mid": [0.03, 0.03, 0.045], "down": [0.03, 0.014, 0.008]}, **self.spec.get("room", {})}
        g = self.lamp("room", t)
        cam = self.camera(t)
        return {"objects": objects, "camera": lambda u: self.camera(ts[0] + (ts[2] - ts[0]) * u, s), "lights": lights,
                "room": {k: np.asarray(v) * g for k, v in r.items()}, "haze": 0.012 * float(self.spec.get("haze", 1)) * self.lamp("haze", t),
                "clock": t, "shutter": shut, "probe": s.get("probe", self.spec.get("probe", [0, -2.2, 2.0])), "box": self.spec.get("box", [[-7, -14, -0.5], [7, 5, 8.5]]),
                "focus": s.get("center", [0, 0, 1.5]), "room_size": s.get("room_size", 6.0), "exposure": s.get("exposure", 1.0), "passes": s.get("passes"), "cam": cam}

    def project(self, p, t, s=None):
        """picture position in pixels of points (n, 3), and their distance"""
        import stage_gl as gl
        c = self.camera(t, s)
        r, u, f = gl.look_at(c["at"], c["to"], c["roll"])
        d = np.atleast_2d(p) - c["at"]
        z = d @ f
        k = gl.H / 2 / math.tan(math.radians(c["fov"]) / 2)
        z_ = np.maximum(z, 1e-3)
        return np.stack([gl.W / 2 + (d @ r) / z_ * k, gl.H / 2 - (d @ u) / z_ * k], -1), z


class Act:
    """One thing on the stage. build(K) makes the objects, plan() lists events and words, pose(t) places everything at time t."""

    def __init__(self, film, spec):
        self.f, self.s, self.events, self.words = film, spec, [], []

    def get(self, k, d=None):
        return self.s.get(k, d)

    def time(self, k, d=None):
        return self.f.t(self.s.get(k), d)

    def build(self, K):
        self.K = K

    def plan(self):
        pass

    def pose(self, t):
        pass

    def where(self, t, part=None):
        return self.s.get("pos", [0, 0, 0])

    def event(self, t, kind, gain=1.0, shake=0.0, **k):
        self.events.append({"t": t, "kind": kind, "gain": gain, "shake": shake, "act": self.s["act"], **k})

    def word(self, text, box, t0, t1):
        """a word on stage for the size check: box = corners (n, 3) in metres"""
        self.words.append({"text": text, "box": np.asarray(box, float), "from": t0, "to": t1})
