"""The developer step: plates + layers + what is live + graphics -> finished frames, piped to a lossless file or saved as stills.

    cast_film.py <id> film [--jobs 3]          out/cast/<id>/raw.mp4 (crf 8) from all shots
    cast_film.py <id> stills <moment> ...      out/cast/<id>/stills/<frame>.png
    cast_film.py <id> sheet                    one picture of the middle of every shot
--draft uses the draft plates"""
import argparse
import functools
import importlib.util
import json
import multiprocessing as mp
import pathlib
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cv2  # noqa: E402
import numpy as np  # noqa: E402

import cast_core as cc  # noqa: E402
import cast_dev as dev  # noqa: E402
import cast_gfx as gfx  # noqa: E402
import cast_live as cl  # noqa: E402
import OpenEXR  # noqa: E402

LIN = ((np.arange(256) / 255.0) ** 2.2).astype(np.float32)


def channels(p):
    out = {}
    with OpenEXR.File(str(p)) as f:
        for part in f.parts:
            for k, c in part.channels.items():
                if c.pixels.ndim == 3:
                    names = "XYZ" if "Position" in k or "Normal" in k else "RGBA"
                    for i, q in enumerate(names[:c.pixels.shape[2]]): out[f"{k}.{q}"] = c.pixels[..., i]
                else: out[k] = c.pixels
    return out


def rgba(p):
    c = channels(p); g = lambda q: next(v for k, v in c.items() if k.split(".")[-1] == q)  # noqa: E731
    return np.nan_to_num(np.stack([g(q) for q in "RGBA"], -1).astype(np.float32), posinf=100).clip(0, 400)


def geometry(p):
    c = channels(p); g = lambda n: np.stack([next(v for k, v in c.items() if k.endswith(f"{n}.{a}")) for a in "XYZ"], -1).astype(np.float32)  # noqa: E731
    return g("Position"), g("Normal")


class Lab:
    def __init__(self, rid, draft=False):
        self.film = F = cc.Film(rid); self.dir = F.out / ("draft" if draft else "light"); sys.path.insert(0, str(F.dir)); self.play = F.play
        t = F.out / "textures.npz"
        if not t.exists() or t.stat().st_mtime < (F.dir / "place.py").stat().st_mtime:
            place = self.load("place"); b, c = place.textures() if hasattr(place, "textures") else ({}, {})
            np.savez(t, **{f"b_{k}": np.asarray(v.convert("RGB")) for k, v in b.items()}, **{f"c_{k}": np.asarray(v[0].convert("RGB")) for k, v in c.items()}, **{f"n_{k}": np.array(v[1:]) for k, v in c.items()})
        z = np.load(t); self.live = cl.Live({k[2:]: LIN[z[k]] for k in z if k.startswith("b_")}, {k[2:]: (LIN[z[k]], *z["n_" + k[2:]]) for k in z if k.startswith("c_")})

    def load(self, n):
        p = self.film.dir / f"{n}.py"
        if not p.exists(): return None
        s = importlib.util.spec_from_file_location(n, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m

    @functools.lru_cache(8)
    def plate(self, shot, state): return dev.read(self.dir / shot / f"plate_{state}.exr")

    @functools.lru_cache(4)
    def geo(self, shot, f=None):
        p = self.dir / shot / ("data.exr" if f is None else f"data_{f:05d}.exr"); return geometry(p) if p.exists() else None

    @functools.lru_cache(40)
    def probe(self, shot, n, state): return dev.read(self.dir / shot / f"probe_{n}_{state}.exr")

    @functools.lru_cache(8)
    def probe_maps(self, shot, w, a, b, k):
        """w: ((probe, weight), ...)"""
        e = sum(q * (self.probe(shot, n, a) * (1 - k) + (self.probe(shot, n, b) * k if k else 0)) for n, q in w); return cl.probe_maps(e)

    def mixed(self, s, t):
        P = s.get("probes", []); a, b, k = self.film.light_at(t, s); objs = self.objects(s, t); c = np.array(objs[0]["at"]) if objs else np.zeros(3)
        if "probe_mix" in s: return self.probe_maps(s["name"], tuple(enumerate(s["probe_mix"])), a, b, round(k * 12) / 12)
        d = np.array([max(1e-3, np.linalg.norm(np.array(p) - c)) for p in P]); i = np.argsort(d)[:2]; w = 1 / d[i] ** 2; w = np.round(w / w.sum() * 24) / 24
        return self.probe_maps(s["name"], tuple((int(n), float(q)) for n, q in zip(i, w) if q > 0), a, b, round(k * 12) / 12)

    @staticmethod
    def ride(objs, a, b):
        """objects as camera a sees them, placed in the world of camera b"""
        from scipy.spatial.transform import Rotation as R
        M = b.B @ a.B.T; out = []
        for o in objs:
            o = dict(o, at=b.at + M @ (np.array(o["at"]) - a.at))
            if "q" in o: o["q"] = (R.from_matrix(M) * R.from_quat(o["q"])).as_quat()
            if "dir" in o: o["dir"] = M @ np.array(o["dir"])
            out.append(o)
        return out

    def objects(self, s, t): return self.play.live(self.film, s, t) if self.play and s.get("live", True) else []

    def linear(self, f, bare=False):
        """the scene in light, in the shot's own camera, before the lens"""
        F = self.film; t = f / cc.FPS; s = F.shot_at(t); a, b, k = F.light_at(t, s); d = self.dir / s["name"]
        if s["mode"] == "dolly":
            cam = F.cam(s, t); p = d / f"cam_{f:05d}.exr"
            if not p.exists():                             # not traced yet: the nearest one stands in
                p = min(d.glob("cam_*.exr"), key=lambda q: abs(int(q.stem[4:]) - f)); f = int(p.stem[4:]); cam = F.cam(s, f / cc.FPS)
            x = cv2.resize(dev.read(p), (cam.w, cam.h), interpolation=cv2.INTER_CUBIC).clip(0); g = self.geo(s["name"], f)
            if g: g = tuple(cv2.resize(q, (cam.w, cam.h), interpolation=cv2.INTER_NEAREST) for q in g)
            if hasattr(self.play, "ground") and g: x = self.play.ground(self, s, x, g, cam)
        else:
            cam = cc.master_from(json.loads((d / "master.json").read_text())); x = self.plate(s["name"], a)
            x = (x * (1 - k) + self.plate(s["name"], b) * k) if k else x.copy(); g = self.geo(s["name"])
            if x.shape[:2] != (cam.h, cam.w): x = cv2.resize(x, (cam.w, cam.h), interpolation=cv2.INTER_CUBIC).clip(0)
        o0 = [] if bare else self.objects(s, t - .25 / cc.FPS * s.get("shutter", 1)); o1 = [] if bare else self.objects(s, t + .25 / cc.FPS * s.get("shutter", 1))
        if o0 and len(o0) == len(o1):
            if s["mode"] == "dolly":                       # the camera travels while the shutter is open: put that motion on the objects
                o0, o1 = (self.ride(o, F.cam(s, t + k / cc.FPS * s.get("shutter", 1)), cam) for o, k in ((o0, -.25), (o1, .25)))
            P, N = g if g else (None, None); dep = np.full((cam.h, cam.w), 1e9, np.float32) if P is None else -((P - cam.at.astype(np.float32)) @ cam.B[:, 2].astype(np.float32))
            if P is not None: dep[np.abs(P).sum(-1) < 1e-9] = 1e9
            self.live.frame(x, cam, o0, o1, self.mixed(s, t), P, N, dep, s.get("live_spp", 20), s.get("reach", 9.0), slack=s.get("slack", .004))
        for l in s.get("layers", []):
            p = d / f"{l['name']}_{f:05d}.exr"
            if not p.exists():
                c = sorted(d.glob(f"{l['name']}_*.exr"), key=lambda q: abs(int(q.stem.split('_')[-1]) - f))
                if not c: continue
                p = c[0]
            q = rgba(p); q = cv2.GaussianBlur(q, (0, 0), l['soft']) if l.get('soft') else q; b = l.get("box", [0, 0, 1, 1]); x0, y0, x1, y1 = (round(v * m) for v, m in zip(b, (cam.w, cam.h) * 2)); q = cv2.resize(q, (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC).clip(0); y = x[y0:y1, x0:x1]; y *= 1 - q[..., 3:].clip(0, 1); y += q[..., :3]
        if hasattr(self.play, "effects") and not bare: x = self.play.effects(self, s, x, t, cam, g)
        return x, cam, s, t

    def frame(self, f):
        x, cam, s, t = self.linear(f); F = self.film; c = F.cam(s, t) if s["mode"] != "dolly" else cam
        if s["mode"] != "dolly":                           # cut pan, tilt, zoom and shake out of the wide picture, with their own blur
            c0, c1 = F.cam(s, t - .25 / cc.FPS), F.cam(s, t + .25 / cc.FPS); m = np.linalg.norm(c0.px(c.at - c.B[:, 2])[0, :2] - c1.px(c.at - c.B[:, 2])[0, :2]); n = min(12, max(1, int(m / 1.5))); y = 0
            for i in range(n):
                q = F.cam(s, t + (((i + .5) / n) - .5) * .5 / cc.FPS) if n > 1 else c; y = y + cv2.warpPerspective(x, cam.to_other(q), (cc.W, cc.H), flags=cv2.INTER_LANCZOS4 if n == 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            x = np.maximum(y / n, 0)
        a, b, k = F.light_at(t, s); G = F.d.get("grade", {}); ga, gb = dict(G.get("all", {}), **G.get(a, {})), dict(G.get("all", {}), **G.get(b, {})); g = {}
        for key, base in (("ev", 0.0), ("sat", 1.0), ("contrast", 1.0), ("lift", (0, 0, 0)), ("gain", (1, 1, 1))): g[key] = np.array(ga.get(key, base), float) * (1 - k) + np.array(gb.get(key, base), float) * k
        g["ev"] = g["ev"] + s.get("ev", 0); y = dev.curve(dev.glow(x, G.get("glow", .06)), **{q: (v if q in ("lift", "gain") else float(v)) for q, v in g.items()}); y = dev.finish(y, f, G.get("grain", .018), G.get("vignette", .22)).astype(np.float32)
        ev = [e for e in F.d.get("flashes", []) if 0 <= t - F.t(e["at"]) < e.get("secs", .2)]
        for e in ev: y += (1 - y) * e.get("level", .3) * (1 - (t - F.t(e["at"])) / e.get("secs", .2)) ** 2
        gfx.draw(y, F, t, c, lambda n, tt: self.place_of(s, n, tt)); return (y.clip(0, 1)[..., ::-1] * 255 + .5).astype(np.uint8)

    def place_of(self, s, n, t):
        o = [q for q in self.objects(s, t) if "ball" in q]; i = int(n[4:]) if n.startswith("ball") and n[4:] else 0; return np.array(o[i]["at"])


_L = None


def _init(rid, draft):
    global _L; cv2.setNumThreads(1); import numba; numba.set_num_threads(1); _L = Lab(rid, draft)


def _one(f): return f, _L.frame(f)


def _still(f):
    try: return _one(f)
    except (OSError, RuntimeError) as e: print("frame", f, "is not traced yet (run draft and add --draft, or all <id> <shot>):", str(e)[:120]); return f, np.full((cc.H, cc.W, 3), 40, np.uint8)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("id"); ap.add_argument("what"); ap.add_argument("args", nargs="*"); ap.add_argument("--draft", action="store_true"); ap.add_argument("--jobs", type=int, default=4); ap.add_argument("--out"); a = ap.parse_args(); F = cc.Film(a.id)
    if a.what == "stills" or a.what == "sheet":
        fr = [round(F.t(json.loads(x)) * cc.FPS) if not x.startswith("f") else int(x[1:]) for x in a.args] if a.args else [round(s["f0"] + (s["f1"] - s["f0"]) * .7) for s in F.shots]; d = pathlib.Path(a.out or F.out / "stills"); d.mkdir(exist_ok=True, parents=True); L = Lab(a.id, a.draft) if len(fr) < 3 else None
        if L: _L = L; R = [_still(f) for f in fr]
        else:
            Lab(a.id, a.draft)
            with mp.get_context("spawn").Pool(min(a.jobs, len(fr)), _init, (a.id, a.draft)) as p: R = p.map(_still, fr, 1)
        for f, x in R: cv2.imwrite(str(d / f"{f:05d}.png"), x)
        k = 480 if len(fr) > 3 else 900; T = [cv2.resize(x, (k, k * 16 // 9), interpolation=cv2.INTER_AREA) for _, x in R]; T += [T[0] * 0] * (-len(T) % 5 if len(T) > 5 else 0); n = 5 if len(T) > 5 else len(T); out = F.out / f"{a.what}.jpg"; cv2.imwrite(str(out), np.vstack([np.hstack(T[i:i + n]) for i in range(0, len(T), n)]), [1, 88]); print(out, "and full size in", d, fr)
    else:
        Lab(a.id, a.draft); out = a.out or F.out / "raw.mp4"; p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{cc.W}x{cc.H}", "-r", "30", "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "8", "-pix_fmt", "yuv420p", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709:out_range=tv", str(out)], stdin=subprocess.PIPE)
        with mp.get_context("spawn").Pool(a.jobs, _init, (a.id, a.draft)) as pool:
            for f, x in pool.imap(_one, range(F.frames), 4):
                p.stdin.write(x.tobytes())
                if f % 60 == 0: print("frame", f, flush=True)
        p.stdin.close(); p.wait(); print("done", out)
