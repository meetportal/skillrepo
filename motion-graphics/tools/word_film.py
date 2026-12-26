"""Turn a film plan (reels/<id>/film.json + place.py) into frames. Used through tools/word.sh."""
import argparse
import importlib.util
import json
import pathlib
import subprocess
import sys
import time

import cv2
import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import word_board as wb  # noqa: E402
import word_core as wc  # noqa: E402
from word_core import FPS, OUT, ROOT  # noqa: E402

SHUTTER = 0.5


class Frame:
    """everything that is in the picture during one shutter"""

    def __init__(self, film, t):
        self.film, self.t, self.inst, self.rows, self.fog = film, t, [], [], 0.0
        self.amb, self.env, self.look = film.spec.get("ambient", 0.02), film.spec.get("sky", [[0.02, 0.022, 0.03], [0.008, 0.008, 0.01]]), dict(film.spec.get("look", {}))
        self.times = [t + SHUTTER / FPS * k / 4 for k in range(5)]
        self.level = {}

    def put(self, name, poses, tint=(1, 1, 1), glow=(0, 0, 0), off=(0, 0, 0)):
        """show a mover: one pose, or five for one that moves in the shutter"""
        poses = [np.asarray(poses)] if np.ndim(poses) == 2 else list(poses)
        if len(poses) > 1 and all(np.abs(p - poses[0]).max() < 1e-5 for p in poses[1:]):
            poses = poses[:1]
        self.inst.append((name, poses, tint, glow, off))

    def move(self, name, fn, **k):
        """show a mover whose pose is a function of time"""
        self.put(name, [fn(t) for t in self.times], **k)

    def lamp(self, at, colour, power, radius=0.02, to=None, size=(0.1, 0.1), cone=None, seen=1, reach=0, haze=False):
        self.rows.append(wc.light_row(dict(at=np.array(at, float), to=None if to is None else np.array(to, float), size=size, power=power, colour=np.array(colour, float), radius=radius, cone=cone, seen=seen, reach=reach, haze=haze)))


class Film:
    def __init__(self, i, threads=4, tracer=True):
        self.id = i; self.dir = ROOT / "reels" / i; self.spec = json.loads((self.dir / "film.json").read_text()); w = ROOT / "studio/public/vo" / i / "words.json"
        self.vo_at = self.spec.get("vo_at", 0.3); self.words = json.loads(w.read_text()) if w.exists() else []
        self.n = round(self.spec["duration"] * FPS); self.S = wc.Scene(self.spec); self.events = []
        sp = importlib.util.spec_from_file_location("place", self.dir / "place.py"); self.place = importlib.util.module_from_spec(sp); sp.loader.exec_module(self.place)
        self.place.build(self.S)
        for g in self.spec.get("guesses", []):
            g = dict(g); b = self.S.boards[g.pop("board")]
            for k in ("land", "turn", "leave", "until", "rattle"):
                if g.get(k) is not None:
                    g[k] = self.when(g[k])
            if "late" in g:
                g["late"] = {int(k): v for k, v in g["late"].items()}
            g["set_"] = g.pop("set", False); g.setdefault("land", 0); b.guess(**g)
        for b in self.S.boards.values():
            b.solve(self)
        if hasattr(self.place, "plan"):
            self.place.plan(self)
        self.light_keys = [(self.when(e["at"]), e) for e in self.spec.get("light", [])]
        self.shots = self._shots(); self.tr = wc.Tracer(self.S, threads) if tracer else None

    def when(self, x):
        """seconds of a time in the plan: a number, {"word": i}, with "end": true and "plus": seconds"""
        if isinstance(x, (int, float)):
            return float(x)
        t = 0.0
        if "word" in x:
            w = self.words[x["word"]]; t = self.vo_at + w["end" if x.get("end") else "start"]
        return t + x.get("plus", 0.0)

    def _shots(self):
        s = [dict(q, f0=round(self.when(q["from"]) * FPS)) for q in self.spec["shots"]]
        for a, b in zip(s, s[1:] + [None]):
            a["f1"] = b["f0"] if b else self.n
        return s

    def shot(self, f):
        return next(s for s in reversed(self.shots) if f >= s["f0"]) if f >= self.shots[0]["f0"] else self.shots[0]

    def camera(self, f, s=None):
        """camera row at frame f (may be a fraction)"""
        s = s or self.shot(int(f)); t = f / FPS
        if hasattr(self.place, "camera"):          # place.py may drive the camera itself: a wc.cam_row(...) or None
            c = self.place.camera(self, t, s)
            if c is not None:
                return c
        t0, t1 = s["f0"] / FPS, s["f1"] / FPS; ks = s["cam"] if isinstance(s["cam"], list) else [s["cam"]]
        def tm(k, i):
            if "t" in k:
                return self.when(k["t"]) if isinstance(k["t"], dict) else t0 + k["t"]
            return t0 + (t1 - t0) * i / max(1, len(ks) - 1)
        kt = [tm(k, i) for i, k in enumerate(ks)]; ease = {"soft": wc.smooth, "linear": lambda x: wc.clamp(x), "out": wc.ease_out, "in": wc.ease_in, "glide": lambda x: 0.5 * wc.clamp(x) + 0.5 * wc.smooth(x)}[s.get("ease", "glide")]
        full = []; last = {"fov": 30, "aperture": 0.0, "roll": 0.0, "shift": [0, 0]}
        for k in ks:
            last = {**last, **k}; q = dict(last); q["focus"] = q.get("focus", q["to"]); full.append(q)
        if len(ks) >= 3 and s.get("path", "curve") == "curve":   # one smooth sweep through all places
            from scipy.interpolate import PchipInterpolator
            tt = wc.clamp((t - kt[0]) / (kt[-1] - kt[0])); e = ease(tt) * (kt[-1] - kt[0]) + kt[0]
            val = lambda key: PchipInterpolator(kt, np.array([np.asarray(q[key], float) for q in full]), axis=0)(e)  # noqa: E731
        else:
            val = lambda key: wc.keys(t, [(a, q[key]) for a, q in zip(kt, full)], ease)  # noqa: E731
        at, to, focus = val("at"), val("to"), val("focus")
        # a hand on the camera: slow, small, never a shake
        h = s.get("hand", 0.35); d = np.linalg.norm(to - at) * 0.004 * h; w = lambda a, b: np.sin(a * t + b) + 0.5 * np.sin(2.3 * a * t + 1.7 * b)  # noqa: E731
        at = at + d * np.array([w(1.1, 0.3), w(0.8, 2.1) * 0.6, w(1.4, 4.0)]); to = to + d * 0.7 * np.array([w(0.9, 1.0), 0, w(1.2, 3.0)])
        for tk, amp in self.kicks:
            q = t - tk
            if 0 <= q < 0.5:
                k = amp * np.exp(-11 * q) * np.linalg.norm(to - at) * 0.006; at = at + k * np.array([np.sin(47 * q), 0, np.cos(61 * q)]); to = to + k * np.array([-np.sin(53 * q), 0, np.sin(71 * q)])
        return wc.cam_row(at, to, float(val("fov")), float(val("aperture")), focus, float(val("roll")), val("shift"))

    @property
    def kicks(self):
        if not hasattr(self, "_k"):
            self._k = [(self.when(k["at"]), k.get("amount", 1.0)) for k in self.spec.get("kicks", [])]
        return self._k

    def lamps(self, t):
        """strength of every named lamp at t"""
        L = {n: 1.0 for n in self.S.lights}
        for name in L:
            v = 1.0; hist = [(a, e) for a, e in self.light_keys if name in e["set"]]
            for a, e in hist:
                if t < a:
                    break
                to, d = e["set"][name], e.get("secs", 0.15); k = wc.ramp(t, a, a + d) if a > 0 else 1.0
                if e.get("how") == "fail" and k < 1:      # dies in two gasps
                    k = 0.0 if k < 0.15 else 0.75 if k < 0.35 else 0.35 if k < 0.6 else 0.9
                v = v + (to - v) * k
            L[name] = v
        return L

    def frame(self, f):
        t = f / FPS; A = Frame(self, t); A.level = self.lamps(t)
        A.inst.append(("_set", [np.eye(4)], (1, 1, 1), (0, 0, 0), (0, 0, 0)))
        for b in self.S.boards.values():
            b.add(A, A.times)
        if hasattr(self.place, "act"):
            self.place.act(A, t)
        for n, L in self.S.lights.items():
            if A.level[n] > 1e-4:
                A.rows.append(wc.light_row(L, A.level[n]))
        s = self.shot(f); A.look.update(s.get("look", {}))
        A.fog = s.get("fog", A.fog or self.spec.get("fog", 0.0)); return A

    def render(self, f, size=(wc.W, wc.H), spp=8, dev=None, raw=False):
        A = self.frame(f); cam = np.stack([self.camera(f, self.shot(f)), self.camera(f + SHUTTER, self.shot(f))])
        amb = np.array(A.amb, float) * (np.ones(3)); names = set(self.tr.ids); inst = [i for i in A.inst if i[0] in names]
        B = self.tr.render(inst, A.rows, cam, size, spp, amb, A.env, fog=A.fog, seed=self.spec.get("seed", 1) + (f if self.spec.get("live_noise") else 0))
        return (B, A.look) if raw else dev.develop(B, A.look, f)


def sheet(imgs, labels, cols, path, w=270):
    h = w * 16 // 9; rows = (len(imgs) + cols - 1) // cols; o = np.zeros((rows * (h + 4), cols * (w + 4), 3), np.uint8)
    for i, (m, l) in enumerate(zip(imgs, labels)):
        m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).copy(); cv2.putText(m, str(l), (6, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 0), 1, cv2.LINE_AA)
        y, x = i // cols * (h + 4), i % cols * (w + 4); o[y:y + h, x:x + w] = m
    cv2.imwrite(str(path), o[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 90])


def frames_of(s, n):
    out = []
    for p in s.split(","):
        a, _, b = p.partition("-"); b, _, st = b.partition(":"); out += range(int(a), min(n, int(b or a) + 1), int(st or 1))
    return out


def main():
    ap = argparse.ArgumentParser(description="Render a word-guess film"); ap.add_argument("id"); ap.add_argument("--frames"); ap.add_argument("--size", type=float, default=1.0); ap.add_argument("--spp", type=int, default=0)
    ap.add_argument("--out"); ap.add_argument("--sheet"); ap.add_argument("--cols", type=int, default=6); ap.add_argument("--threads", type=int, default=4); ap.add_argument("--quality", default="balanced"); ap.add_argument("--ext", default="png"); ap.add_argument("--redo", action="store_true")
    a = ap.parse_args(); t0 = time.time(); F = Film(a.id, a.threads); dev = wc.Developer(a.quality); size = (round(1080 * a.size / 2) * 2, round(1920 * a.size / 2) * 2); spp = a.spp or F.spec.get("samples", 10)
    from concurrent.futures import ThreadPoolExecutor
    pool, jobs = ThreadPoolExecutor(1), []

    def finish(B, look, f, p):
        m = dev.develop(B, look, f)
        if a.sheet:
            im.append(m)
        else:
            tmp = p.with_suffix(".tmp." + a.ext); cv2.imwrite(str(tmp), m[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1] if a.ext == "png" else [cv2.IMWRITE_JPEG_QUALITY, 92]); tmp.rename(p)
    out = pathlib.Path(a.out) if a.out else OUT / a.id / "frames"; out.mkdir(parents=True, exist_ok=True); fr = frames_of(a.frames, F.n) if a.frames else list(range(F.n))
    print(f"set ready in {time.time() - t0:.1f} s, {F.tr.tris} triangles, {len(fr)} frames, {size[0]}x{size[1]}, {spp} samples", flush=True); im = []; t0 = time.time(); k = 0
    for f in fr:
        p = out / f"{f:04d}.{a.ext}"
        if p.exists() and not a.redo and not a.sheet:
            continue
        B, look = F.render(f, size, F.shot(f).get("samples", spp) if not a.spp else spp, raw=True); k += 1
        if len(jobs) > 1:
            jobs.pop(0).result()
        jobs.append(pool.submit(finish, B, look, f, p))      # noise removal and grade run while the next frame is traced
        if k % 10 == 0 or f == fr[-1]:
            print(f"frame {f}  {(time.time() - t0) / k:.2f} s each", flush=True)
    for j in jobs:
        j.result()
    if a.sheet:
        sheet(im, [f"{f}  {f / FPS:.1f}" for f in fr], a.cols, a.sheet)


if __name__ == "__main__":
    main()
