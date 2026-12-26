"""The film file, its clock and its cameras. No Blender here, so check, sound, graphics and picture all read the same numbers."""
import json
import math
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
W, H, FPS = 1080, 1920, 30


def ease(u, how="soft"):
    u = min(1.0, max(0.0, u))
    return {"linear": u, "soft": u * u * (3 - 2 * u), "inout": u ** 3 * (u * (6 * u - 15) + 10), "out": 1 - (1 - u) ** 3, "in": u ** 3}[how]


def norm(v):
    v = np.asarray(v, float); return v / np.linalg.norm(v)


def basis(at, to, roll=0.0):
    """columns right, up, back of a camera at `at` that looks to `to`"""
    f = norm(np.subtract(to, at)); r = np.cross(f, [0, 0, 1.0] if abs(f[2]) < .97 else [0, 1.0, 0]); r = norm(r) if np.linalg.norm(r) > 1e-4 else np.array([1.0, 0, 0]); u = np.cross(r, f)
    a = math.radians(roll); r, u = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a)
    return np.stack([r, u, -f], 1)


class Cam:
    """pinhole camera; mm on a 36 mm high frame (the long side of the portrait picture), w x h pixels"""
    def __init__(self, at, to, mm, w=W, h=H, roll=0.0, f=2.8, focus=2.0, B=None):
        self.at, self.B, self.mm, self.w, self.h, self.f, self.focus = np.array(at, float), basis(at, to, roll) if B is None else B, mm, w, h, f, focus
        self.F = mm / 36.0 * h

    def K(self):
        return np.array([[self.F, 0, self.w / 2], [0, self.F, self.h / 2], [0, 0, 1.0]])

    def px(self, p):
        """world points -> pixels (x right, y down) and depth"""
        q = (np.atleast_2d(np.asarray(p, float)) - self.at) @ self.B; d = -q[:, 2]; d = np.where(np.abs(d) < 1e-6, 1e-6, d)
        return np.stack([self.w / 2 + self.F * q[:, 0] / d, self.h / 2 - self.F * q[:, 1] / d, d], 1)

    def to_other(self, o):
        """homography pixels of self -> pixels of o, for two cameras in the same place (a tripod)"""
        D = np.diag([1, -1, -1.0])
        return o.K() @ D @ o.B.T @ self.B @ D @ np.linalg.inv(self.K())


def master_from(d):
    return Cam(d["at"], [0, 0, 0], d["mm"], d["w"], d["h"], f=d["f"], focus=d["focus"], B=np.array(d["B"]))


class Film:
    def __init__(self, rid):
        self.id = rid; self.dir = ROOT / "reels" / rid; self.d = json.loads((self.dir / "film.json").read_text())
        f = ROOT / "studio/public/vo" / (self.d.get("voice") or rid) / "words.json"
        self.words = json.loads(f.read_text()) if f.exists() else []
        self.vo_at = self.d.get("vo_at", 0.0); self.duration = self.d["duration"]; self.frames = round(self.duration * FPS)
        self.out = ROOT / "out/cast" / rid; self.out.mkdir(parents=True, exist_ok=True)
        S = self.d["shots"]
        for i, s in enumerate(S):
            s["i"] = i; s["t0"] = self.t(s["from"]); s.setdefault("name", f"s{i:02d}"); s.setdefault("mode", "tripod")
        for a, b in zip(S, S[1:] + [None]):
            a["t1"] = b["t0"] if b else self.duration
            a["f0"], a["f1"] = round(a["t0"] * FPS), round(a["t1"] * FPS)
        self.shots = S; self._play = None; self.scale = 1.0
        self.lights = sorted([dict(l, t=self.t(l["at"])) for l in self.d.get("light", [{"at": 0, "state": "calm"}])], key=lambda l: l["t"])

    @property
    def play(self):
        """the film's play.py: where the live things are"""
        if self._play is None:
            import importlib.util, sys
            p = self.dir / "play.py"; self._play = False
            if p.exists(): sys.path.insert(0, str(self.dir)); q = importlib.util.spec_from_file_location("play", p); m = importlib.util.module_from_spec(q); q.loader.exec_module(m); self._play = m
        return self._play

    def t(self, a):
        """a moment: seconds, {"word": i, "end": true, "plus": s}, {"line": n}, {"shot": name, "plus": s}"""
        if not isinstance(a, dict):
            return float(a)
        p = a.get("plus", 0.0)
        if "word" in a:
            return self.vo_at + self.words[a["word"]]["end" if a.get("end") else "start"] + p
        if "line" in a:
            q = [w for w in self.words if w["line"] == a["line"]]; return self.vo_at + (q[-1]["end"] if a.get("end") else q[0]["start"]) + p
        s = next(s for s in self.d["shots"] if s.get("name") == a["shot"]); return self.t(s["from"]) + p

    def shot(self, name):
        return next(s for s in self.shots if s["name"] == name)

    def shot_at(self, t):
        return next((s for s in reversed(self.shots) if t >= s["f0"] / FPS - 1e-6), self.shots[0])

    def clock(self, s, t):
        """film time -> action time of this shot: 'clock' is a list of [film moment, action seconds]; straight in between, so slope = slow motion"""
        c = s.get("clock")
        if not c:
            return t
        k = [(self.t(a), b) for a, b in c]
        if t <= k[0][0]: k = k[:2]
        for (a, x), (b, y) in zip(k, k[1:]):
            if t <= b or (b, y) == k[-1]:
                return x + (y - x) * (t - a) / max(1e-6, b - a)

    def light_at(self, t, s=None):
        """-> state a, state b, mix. A cut may own its light: shot['light'] wins"""
        if s and s.get("light"):
            return s["light"], s["light"], 0.0
        if s: t = min(max(t, s["t0"] + 1e-3), s["t1"] - 1e-3)          # a cut and its light change belong to the same frame
        a = b = self.lights[0]["state"]; k = 0.0
        for l in self.lights:
            if t >= l["t"]:
                a, b = b if k >= 1 or l is self.lights[0] else b, l["state"]
                k = ease((t - l["t"]) / l.get("secs", 0.15), l.get("how", "soft"))
        return (b, b, 0.0) if k >= 1 else (a, b, k)

    def states_of(self, s):
        out = []
        for f in range(s["f0"], s["f1"]):
            a, b, k = self.light_at(f / FPS, s)
            for q in (a, b):
                if q not in out: out.append(q)
        return out

    # ---- cameras
    def cam(self, s, t):
        """camera of the shot at film time t. cam: at, to, mm, f, focus (point or metres); keys: [{"at_time": u 0..1 or moment, ...changes}]"""
        c = dict(s["cam"]); u = (t - s["t0"]) / max(1e-6, s["t1"] - s["t0"])
        ks = s.get("keys")
        if ks:
            pts = [(0.0, dict(c))]
            for k in ks:
                q = dict(pts[-1][1]); q.update({a: b for a, b in k.items() if a not in ("u", "when", "ease")})
                uu = k["u"] if "u" in k else (self.t(k["when"]) - s["t0"]) / (s["t1"] - s["t0"]); pts.append((uu, dict(q, _e=k.get("ease", "soft"))))
            for (a, x), (b, y) in zip(pts, pts[1:]):
                if u <= b or (b, y) == pts[-1]:
                    m = ease((u - a) / max(1e-6, b - a), y.get("_e", "soft"))
                    for n in ("at", "to", "mm", "f", "focus", "roll"):
                        if n in x and n in y and not isinstance(x[n], str) and not isinstance(y[n], str):
                            c[n] = (np.array(x[n], float) * (1 - m) + np.array(y[n], float) * m) if isinstance(x[n], (list, tuple, np.ndarray)) else x[n] * (1 - m) + y[n] * m
                        elif n in x: c[n] = x[n]
                    break
        at, to = np.array(c["at"], float), np.array(c["to"], float)
        if s.get("follow"):                                # at and to are offsets from the first live thing: the camera travels with it
            p = np.array(self.play.live(self, s, t)[0]["at"], float); at, to = at + p, to + p
            if c.get("focus") == "it": c["focus"] = p.tolist()
        h = s.get("hand", 0.35)                            # the operator's hands, in thousandths of the distance: slow, never regular
        if h:
            d = np.linalg.norm(to - at) * 0.001 * h; g = s["i"] * 7.3
            to = to + d * np.array([math.sin(t * 1.7 + g) + .5 * math.sin(t * 3.9 + 2 * g), 0, 0.8 * math.sin(t * 1.3 + 3 * g) + .5 * math.sin(t * 3.1 + g)])
        for q in s.get("shake", []):                       # {"at", "px", "secs"}: a blow through the tripod
            a = t - self.t(q["at"])
            if 0 <= a < q.get("secs", 0.5) * 3:
                k = q.get("px", 10) * math.exp(-a / q.get("secs", 0.5) * 3) / (c["mm"] / 36 * H) * np.linalg.norm(to - at); to = to + k * np.array([math.sin(a * 57), 0, math.cos(a * 71)])
        fo = c.get("focus", 1.0); fo = float(np.linalg.norm(np.array(fo) - at)) if isinstance(fo, (list, tuple, np.ndarray)) else float(fo)
        return Cam(at, to, c["mm"], roll=c.get("roll", 0.0), f=c.get("f", 4.0), focus=fo)

    def master(self, s):
        """one wide picture that holds everything a tripod shot looks at: pan, tilt, zoom and shake are cut out of it later"""
        cams = [self.cam(s, f / FPS) for f in range(s["f0"], s["f1"])]
        mid = cams[len(cams) // 2]; tele = max(c.F for c in cams)
        if s["mode"] == "dolly": return None
        corners = []
        for c in cams:
            d = np.array([[x, -y, -c.F] for x in (-W / 2, W / 2) for y in (-H / 2, H / 2)]) @ c.B.T
            q = d @ mid.B; corners.append(np.stack([q[:, 0] / -q[:, 2], -q[:, 1] / -q[:, 2]], 1))
        a = np.concatenate(corners); lo, hi = a.min(0), a.max(0); m = 6 / tele
        half = np.maximum(np.abs(lo), np.abs(hi)) + m; F = tele * s.get("density", 1.0) * self.scale
        w, h = (int(math.ceil(2 * half[0] * F / 2) * 2), int(math.ceil(2 * half[1] * F / 2) * 2))
        c = Cam(mid.at, mid.at - mid.B[:, 2], F / h * 36.0, w, h, f=mid.f, focus=mid.focus, B=mid.B); return c
