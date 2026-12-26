"""Shared facts of a voice-notes film: film file, times, camera, and the voice as glass tubes. numpy only: Blender and the developer both use it.

Space is metres: table top z = 0, x right, y away from the usual camera, z up. Time is seconds in the film."""
import functools
import json
import math
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out/vnote"
CACHE = OUT / "cache"
W, H, FPS = 1080, 1920, 30

# light of a tube, linear RGB; the middle of a lit tube goes towards white on its own
COLORS = {
    "amber": (1.0, 0.40, 0.055), "warm": (1.0, 0.56, 0.17), "red": (1.0, 0.030, 0.018), "green": (0.10, 1.0, 0.20), "mint": (0.08, 1.0, 0.40),
    "blue": (0.06, 0.26, 1.0), "ice": (0.13, 0.42, 1.0), "white": (1.0, 0.86, 0.68), "pink": (1.0, 0.10, 0.34), "violet": (0.42, 0.12, 1.0), "teal": (0.03, 0.80, 0.72), "gold": (1.0, 0.62, 0.10), "dead": (0, 0, 0)}


def color(c):
    return np.array(COLORS[c] if isinstance(c, str) else c, float)


def h01(*k) -> float:
    """a stable random number in 0..1 from any key"""
    x = 2166136261
    for ch in "|".join(map(str, k)):
        x = ((x ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    x = (x * 3266489917) & 0xFFFFFFFF
    return ((x ^ (x >> 16)) & 0xFFFFFFFF) / 4294967296


def ease(p, how="soft"):
    p = np.clip(p, 0, 1)
    if how == "linear":
        return p
    if how == "in":
        return p ** 2.2
    if how == "out":
        return 1 - (1 - p) ** 2.6
    if how == "outquint":
        return 1 - (1 - p) ** 5
    if how == "inout":
        return p * p * p * (p * (6 * p - 15) + 10)
    return p * p * (3 - 2 * p)


def spring(p, over=0.10):
    """0 to 1 with one small overshoot, settled at p = 1"""
    p = np.clip(p, 0, 1)
    return 1 - np.exp(-6.5 * p) * np.cos(7.0 * p) * (1 - p) ** 0.6 * (1 + over * 0)


# ---------------------------------------------------------------- the film file
def load_words(rid):
    p = ROOT / "studio/public/vo" / rid / "words.json"
    return json.loads(p.read_text()) if p.exists() else []


def when(spec, t):
    if isinstance(t, (int, float)):
        return float(t)
    w = spec["_words"][t["word"]]
    return spec.get("vo_at", 0.0) + w["end" if t.get("end") else "start"] + t.get("plus", 0.0)


def load_spec(rid):
    spec = json.loads((ROOT / "reels" / rid / "film.json").read_text())
    spec["id"], spec["_words"], spec["_dir"] = rid, load_words(rid), str(ROOT / "reels" / rid)
    end = float(spec["duration"])
    spec["f_end"] = int(round(end * FPS))
    shots = spec["shots"]
    for s in shots:
        s["_t0"] = when(spec, s["from"])
    for a, b in zip(shots, shots[1:] + [None]):
        a["_t1"] = b["_t0"] if b else end
        a["f0"], a["f1"] = int(round(a["_t0"] * FPS)), int(round(a["_t1"] * FPS))
        a["_t0"], a["_t1"] = a["f0"] / FPS, a["f1"] / FPS
        if a["f1"] <= a["f0"]:
            raise SystemExit(f"shot {a['view']} at {a['_t0']:.2f} has no length")
        if a["view"] not in spec["views"]:
            raise SystemExit(f"no view {a['view']}")
    for i, s in enumerate(spec.get("says", [])):
        s.setdefault("name", f"say{i}")
        s["_at"] = when(spec, s["at"])
        s["_lead"] = float(s.get("lead", 0.45))
        s["_from"] = when(spec, s["from"]) if "from" in s else (s["_at"] - s["_lead"])
        s["_until"] = when(spec, s["until"]) if "until" in s else end + 1
        for b in s.get("bites", []):
            b["_at"] = when(spec, b["at"])
        if "turn" in s:
            s["turn"]["_at"] = when(spec, s["turn"]["at"])
    for i, s in enumerate(spec.get("lanes", [])):
        s.setdefault("name", f"lane{i}")
        s["_from"], s["_until"] = when(spec, s.get("from", 0)), when(spec, s.get("until", end + 1))
        if "limit" in s:
            s["limit"]["_at"] = when(spec, s["limit"]["at"])
    for i, r in enumerate(spec.get("rods", [])):
        r.setdefault("name", f"rod{i}")
        r["_from"], r["_until"] = when(spec, r["at"]), when(spec, r.get("until", end + 1))
    for k in ("light", "cars", "steam", "phone", "hits", "focus"):
        for e in spec.get(k, []):
            if "at" in e:
                e["_at"] = when(spec, e["at"])
            if "until" in e:
                e["_until"] = when(spec, e["until"])
    return spec


# ---------------------------------------------------------------- camera
class Cam:
    def __init__(self, eye, at, fov, roll=0.0, w=W, h=H, over=1.0, cx=None, cy=None):
        """fov: across the picture, degrees, for the W wide frame; `over` renders a border around it"""
        self.pos = np.array(eye, float)
        f = np.array(at, float) - self.pos
        self.dist = np.linalg.norm(f)
        f /= self.dist
        up = np.array([0, 0, 1.0]) if abs(f[2]) < 0.995 else np.array([0, 1.0, 0])
        r = np.cross(f, up)
        r /= np.linalg.norm(r)
        d = np.cross(f, r)
        a = math.radians(roll)
        r, d = r * math.cos(a) + d * math.sin(a), d * math.cos(a) - r * math.sin(a)
        self.R = np.stack([r, d, f])
        self.f = w / 2 / math.tan(math.radians(fov) / 2)
        self.w, self.h = int(round(w * over)), int(round(h * over))
        self.cx, self.cy = self.w / 2, self.h / 2
        self.fov = fov

    def project(self, P):
        q = (np.asarray(P, float) - self.pos) @ self.R.T
        z = q[..., 2]
        s = np.where(np.abs(z) < 1e-6, 1e-6, z)
        return np.stack([q[..., 0] / s * self.f + self.cx, q[..., 1] / s * self.f + self.cy], -1), z

    def scaled(self, k):
        c = Cam.__new__(Cam)
        c.__dict__.update(self.__dict__)
        c.w, c.h = int(round(self.w * k)), int(round(self.h * k))
        kx = c.w / self.w
        c.f, c.cx, c.cy = self.f * kx, self.cx * kx, self.cy * c.h / self.h
        return c


def _spline(P, s):
    P = np.asarray(P, float)
    n = len(P) - 1
    if n == 0:
        return P[0]
    x = min(max(s, 0), 1) * n
    i = min(int(x), n - 1)
    u = x - i
    a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]
    if i == 0:
        a = 2 * b - c
    if i + 2 > n:
        d = 2 * c - b
    return 0.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)


def view_cam(view, s=0.0, extra=None, **kw):
    """the camera of a view at place s (0..1) of its path; extra: {"in","x","y","z","roll","zoom","px","py"} moves on top"""
    P = view["path"]
    eye, at = _spline([p["eye"] for p in P], s), _spline([p["at"] for p in P], s)
    fov, roll = float(_spline([[p.get("fov", 38)] for p in P], s)[0]), float(_spline([[p.get("roll", 0)] for p in P], s)[0])
    e = extra or {}
    if e:
        c = Cam(eye, at, fov)
        d = c.R[0] * e.get("x", 0) - c.R[1] * e.get("y", 0) + c.R[2] * e.get("in", 0)
        # sideways moves turn the head a little back to the target, as a person does
        eye = eye + d
        at = at + (c.R[0] * e.get("x", 0) - c.R[1] * e.get("y", 0)) * e.get("follow", 0.35) + c.R[0] * e.get("px", 0) + c.R[1] * e.get("py", 0)
        fov, roll = fov / e.get("zoom", 1.0), roll + e.get("roll", 0)
    return Cam(eye, at, fov, roll, **kw)


def path_length(view):
    P = np.array([view_cam(view, s).pos for s in np.linspace(0, 1, 40)])
    return np.linalg.norm(np.diff(P, axis=0), axis=1).sum()


def view_keys(view):
    if len(view["path"]) == 1:
        return [0.0]
    n = view.get("keys") or max(3, int(math.ceil(path_length(view) / 0.14)) + 1)
    return [0.5] if n == 1 else [float(x) for x in np.linspace(0, 1, n)]


def hand(t, seed, amount):
    """a person holding a camera: slow drift, a little breathing, no jitter"""
    def n(k, *fr):
        return sum(math.sin(2 * math.pi * (f * t + h01(seed, k, i))) * a for i, (f, a) in enumerate(fr)) * amount
    lo = ((0.17, 1.0), (0.39, 0.55), (0.83, 0.22), (1.9, 0.05))
    return {"x": 0.0040 * n("x", *lo), "y": 0.0034 * n("y", *lo), "roll": 0.12 * n("r", *lo), "in": 0.0030 * n("i", *lo), "px": 0.0016 * n("sx", *lo), "py": 0.0016 * n("sy", *lo)}


def shot_at(spec, f):
    for s in spec["shots"]:
        if s["f0"] <= f < s["f1"]:
            return s
    return spec["shots"][-1]


def cam_at(spec, shot, t, **kw):
    """camera of a shot at time t, and its place on the view's path"""
    v = spec["views"][shot["view"]]
    p = (t - shot["_t0"]) / max(1e-6, shot["_t1"] - shot["_t0"])
    a, b = shot.get("ride", [0, 1])
    q = p
    if "secs" in shot:                                   # the ride takes only this part of the shot
        x, y = shot["secs"]
        q = (t - shot["_t0"] - x) / max(1e-6, y - x)
    s = a + (b - a) * float(ease(q, shot.get("ease", "inout")))
    e = hand(t, shot["f0"], shot.get("hand", 1.0) * v.get("hand", 1.0))
    mv = shot.get("move", {})
    k = float(ease(p, shot.get("move_ease", "linear"))) - 0.5
    for key, val in mv.items():
        e[key] = (1 + val * (k + 0.5)) if key == "zoom" else e.get(key, 0) + val * k
    for hit in spec.get("hits", []):                     # a blow: the camera jumps and swings out
        u = t - hit["_at"]
        if 0 <= u < 0.5 and hit.get("kick"):
            g = hit["kick"] * math.exp(-u * 11)
            e["y"] = e.get("y", 0) - 0.006 * g * math.sin(u * 62)
            e["roll"] = e.get("roll", 0) + 0.35 * g * math.sin(u * 47 + 1)
    return view_cam(v, s, e, **kw), s


# ---------------------------------------------------------------- the voice
@functools.lru_cache(4)
def _env(rid):
    import soundfile as sf
    p = ROOT / "studio/public/vo" / rid / "vo.wav"
    if not p.exists():
        return np.zeros(3000), 0.01
    x, r = sf.read(p)
    x = x if x.ndim == 1 else x.mean(1)
    n = int(r * 0.01)
    x = x[: len(x) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((x ** 2).mean(1)) + 1e-6)
    top = np.percentile(db, 97)
    e = np.clip((db - top + 26) / 26, 0, 1) ** 1.25
    out, y = np.zeros(len(e)), 0.0
    for i, v in enumerate(e):                            # quick up, slower down
        y += (v - y) * (0.75 if v > y else 0.22)
        out[i] = y
    return out, 0.01


def loud(spec, t):
    """how loud the voice is at time t, 0..1"""
    e, h = _env(spec["id"])
    x = (np.asarray(t, float) - spec.get("vo_at", 0.0)) / h
    i = np.floor(x).astype(int)
    f = x - i
    g = lambda k: np.where((k >= 0) & (k < len(e)), e[np.clip(k, 0, len(e) - 1)], 0)  # noqa: E731
    return g(i) * (1 - f) + g(i + 1) * f


def lively(spec, c, t, lag=0.022):
    """height of bar c of a running waveform: the voice a moment ago, with a grain of its own per bar"""
    c = np.asarray(c, float)
    tt = np.asarray(t, float) - c * lag
    k = np.floor(np.asarray(t) / 1e9 + c).astype(int)
    g = 0.62 + 0.38 * np.sin(k * 2.4 + 1.3 * np.sin(k * 0.71)) ** 2
    idle = 0.05 + 0.03 * np.sin(tt * 5.0 + c * 0.55)
    return np.clip(np.maximum(loud(spec, tt) * g, idle), 0.03, 1)


# ---------------------------------------------------------------- words as tubes
FONTS = {"league": "league-gothic-400.ttf", "anton": "anton-400.ttf", "archivo": "archivo-700.ttf", "black": "archivo-black-400.ttf"}


def _picture(name):
    """built-in shapes: envelope, open, tick, cross, up, heart, line; or reels/<id>/pictures/<name>.png (white shape)"""
    from PIL import Image, ImageDraw
    im = Image.new("L", (1200, 1200), 0)
    d = ImageDraw.Draw(im)
    w = 120
    if name == "envelope":
        im = Image.new("L", (1500, 1000), 0)
        d = ImageDraw.Draw(im)
        d.rounded_rectangle((0, 0, 1499, 999), 60, fill=255)
        d.rounded_rectangle((w, w, 1499 - w, 999 - w), 20, fill=0)
        d.line([(60, 90), (750, 640), (1440, 90)], fill=255, width=125, joint="curve")
    elif name == "tick":
        d.line([(80, 640), (450, 1010), (1120, 200)], fill=255, width=210, joint="curve")
    elif name == "cross":
        d.line([(120, 120), (1080, 1080)], fill=255, width=230)
        d.line([(1080, 120), (120, 1080)], fill=255, width=230)
    elif name == "up":
        d.polygon([(600, 40), (1140, 620), (60, 620)], fill=255)
        d.rectangle((430, 560, 770, 1180), fill=255)
    elif name == "heart":
        d.ellipse((40, 100, 640, 700), fill=255)
        d.ellipse((560, 100, 1160, 700), fill=255)
        d.polygon([(95, 560), (1105, 560), (600, 1130)], fill=255)
    else:
        raise SystemExit(f"no picture {name}")
    return np.asarray(im, float) / 255


@functools.lru_cache(200)
def slices(word, n, aspect, font=None, picture=None, folder=None):
    """the word cut into n columns: a list per column of (bottom, top) in 0..1. aspect = width / height of the place it fills"""
    from PIL import Image, ImageDraw, ImageFont
    if picture:
        p = pathlib.Path(folder or ".") / "pictures" / f"{picture}.png"
        return _cut(np.asarray(Image.open(p).convert("LA"), float).prod(-1) / 255 ** 2 if p.exists() else _picture(picture), n)
    best = None
    for k in [font] if font else ["league", "anton", "archivo", "black"]:
        f = ImageFont.truetype(str(CACHE / "fonts" / FONTS[k]), 500)
        b = f.getbbox(word)
        # stretching a wide letter narrow looks worse than the other way round
        score = abs(math.log(aspect / ((b[2] - b[0]) / (b[3] - b[1]) * 1.08)))
        if best is None or score < best[0]:
            best = (score, f, b)
    _, f, b = best
    # every letter gets whole columns of its own and at least one dark column to the next: sliced letters must not grow together
    gap = 1 if n / len(word) < 13 else 2
    wid = [0.6 * f.getlength("n") if c == " " else (lambda q: q[2] - q[0])(f.getbbox(c)) for c in word]
    free = n - gap * (len(word) - 1)
    if free < 3 * len(word):
        raise SystemExit(f"{word}: {n} columns are too few, take {5 * len(word)} or more")
    share = np.array(wid) / sum(wid) * free
    k = np.maximum(2, np.floor(share).astype(int))
    while k.sum() < free:
        k[np.argmax(share - k)] += 1
    while k.sum() > free:
        k[np.argmin(np.where(k > 2, share - k, 99))] -= 1
    cols = []
    for i, (c, m) in enumerate(zip(word, k)):
        if i:
            cols += [[] for _ in range(gap)]
        if c == " ":
            cols += [[] for _ in range(m)]
            continue
        q = f.getbbox(c)
        im = Image.new("L", (q[2] - q[0], b[3] - b[1]), 0)
        ImageDraw.Draw(im).text((-q[0], -b[1]), c, font=f, fill=255)
        cols += _cut(np.asarray(im, float) / 255, int(m))
    return cols


def _cut(m, n):
    h, w = m.shape
    cols = []
    for c in range(n):
        a, b = (c + 0.18) / n * w, (c + 0.82) / n * w
        col = m[:, int(a): max(int(a) + 1, int(math.ceil(b)))].mean(1) > 0.5
        e = np.where(np.diff(np.r_[0, col.astype(int), 0]))[0]
        segs = [[1 - t / h, 1 - s / h] for s, t in zip(e[::2], e[1::2])][::-1]
        out = []
        for s in segs:                                   # hairline gaps close, crumbs go
            if out and s[0] - out[-1][1] < 0.035:
                out[-1][1] = s[1]
            else:
                out.append(s)
        cols.append([tuple(s) for s in out if s[1] - s[0] > 0.075])
    return cols


def frame_of(s):
    """origin and the three axes (along the word, up the letters, out of it) of a say"""
    yaw, lie = math.radians(s.get("yaw", 0)), math.radians(s.get("lie", 0))
    x = np.array([math.cos(yaw), math.sin(yaw), 0])
    back = np.array([-math.sin(yaw), math.cos(yaw), 0])
    up = back * math.sin(lie) + np.array([0, 0, 1.0]) * math.cos(lie)
    return np.array(s["pos"], float), x, up, np.cross(x, up)


def columns(s):
    return int(s.get("columns") or round(s["size"][0] / s.get("pitch", 0.0125)))


class Tubes:
    """a growing list of tubes: ends, radius, light, group (which light cell they feed)"""

    def __init__(self):
        self.a, self.b, self.r, self.c, self.g, self.dead = [], [], [], [], [], []

    def add(self, a, b, r, c, g, dead=0.0):
        self.a.append(a)
        self.b.append(b)
        self.r.append(r)
        self.c.append(c)
        self.g.append(g)
        self.dead.append(dead)

    def arrays(self):
        n = len(self.r)
        return {"a": np.array(self.a, np.float32).reshape(n, 3), "b": np.array(self.b, np.float32).reshape(n, 3), "r": np.array(self.r, np.float32), "c": np.array(self.c, np.float32).reshape(n, 3),
                "g": list(self.g), "dead": np.array(self.dead, np.float32)}


def cut_out(segs, holes):
    """segments minus holes, and the pieces that were cut"""
    keep, gone = [tuple(s) for s in segs], []
    for a, b in holes:
        nxt = []
        for s, t in keep:
            if b <= s or a >= t:
                nxt.append((s, t))
                continue
            if a - s > 0.03:
                nxt.append((s, a))
            if t - b > 0.03:
                nxt.append((b, t))
            gone.append((max(a, s), min(b, t)))
        keep = nxt
    return keep, gone


def fallen(p0, p1, r, u, key, floor=0.0, push=(0, 0)):
    """a piece of tube u seconds after it broke off: it drops, lands on its end, topples, rolls out. Returns its ends and the moment it lands"""
    L = np.linalg.norm(p1 - p0)
    mid = (p0 + p1) / 2
    d0 = (p1 - p0) / max(L, 1e-6)
    a = 2 * math.pi * h01(key, "a")
    v = np.array([math.cos(a), math.sin(a), 0]) * (0.05 + 0.16 * h01(key, "v")) + np.array([push[0], push[1], 0])
    drop = max(1e-4, min(p0[2], p1[2]) - r - floor)
    t_hit = math.sqrt(2 * drop / 9.81)
    lay = np.array([math.cos(a * 1.7 + 2), math.sin(a * 1.7 + 2), 0])
    tilt = 0.5 * (h01(key, "w") - 0.3) * min(u, t_hit)
    if u < t_hit:
        c = mid + v * u + np.array([0, 0, -4.905 * u * u])
        d = d0 + lay * tilt
    else:
        w = u - t_hit
        T = 0.10 + 0.9 * math.sqrt(L / 9.81)
        q = min(1.0, w / T)
        th = math.pi / 2 * q ** 2.2
        th -= 0.10 * math.exp(-(w - T) * 14) * abs(math.sin((w - T) * 30)) if w > T else 0
        st = max(0.0, d0[2]) if d0[2] >= 0 else -d0[2]
        d = lay * math.sin(th) + np.array([0, 0, 1.0]) * math.cos(th) if st > 0.5 else lay
        slide = v * (t_hit + 0.35 * (1 - math.exp(-w * 3)))
        c = np.array([mid[0], mid[1], 0]) + slide
        c[2] = floor + r + L / 2 * abs(d[2])
    d = d / np.linalg.norm(d)
    return c - d * L / 2, c + d * L / 2, t_hit


def say_tubes(spec, s, t, out: Tubes, events=None):
    if t < s["_from"] or t > s["_until"] + s.get("leave_secs", 0.45) + 1.2 or (t > s["_until"] and s.get("leave", "off") == "cut"):
        return
    n, (w, h) = columns(s), s["size"]
    o, X, U, N = frame_of(s)
    pitch = w / n
    rad = pitch * s.get("fat", 0.33)
    cols = slices(s.get("word", ""), n, round(w / h, 3), s.get("font"), s.get("picture"), spec["_dir"])
    at, lead = s["_at"], s["_lead"]
    enter, leave = s.get("enter", "wave"), s.get("leave", "off")
    c1 = color(s.get("color", "amber"))
    c0 = color(s["color_from"]) if "color_from" in s else c1
    gain = s.get("gain", 1.0)
    eye = np.array(s["eye"], float) if "eye" in s else None
    lag = s.get("lag", 0.02) * (1 if s.get("run", "right") == "right" else -1)
    ta = np.arange(n) if lag > 0 else np.arange(n)[::-1]
    wave = lively(spec, ta, t, abs(lag))
    born = np.clip((t - s["_from"] - ta * s.get("spread_in", 0.25) / n) / 0.18, 0, 1) if enter == "wave" else np.ones(n)
    env = loud(spec, t - ta * 0.012)
    order = {"left": np.arange(n) / n, "right": np.arange(n)[::-1] / n, "centre": np.abs(np.arange(n) - n / 2) / (n / 2), "random": np.array([h01(s["name"], "o", i) for i in range(n)]), "together": np.zeros(n)}
    od = order[s.get("order", "left")]
    out_od = order[s.get("leave_order", s.get("order", "left"))]
    for c in range(n):
        x = (c + 0.5) * pitch - w / 2
        segs = cols[c]
        # m: 0 = waveform bar or nothing, 1 = part of the letter. The last tube is home exactly at `at`
        if enter == "set":
            m = 1.0
        else:
            sp = s.get("stagger", 0.5)
            a0 = at - lead + lead * sp * od[c]
            m = float(spring((t - a0) / (lead * (1 - sp)))) if enter == "wave" else float(ease((t - a0) / (lead * (1 - sp)), "out"))
        col = c0 + (c1 - c0) * min(1, max(0, m if "color_from" in s else 1))
        E = (0.62 + 0.75 * env[c] * s.get("alive", 1.0)) * gain
        if "turn" in s:                                  # the whole word changes its colour, column by column
            q = float(ease((t - s["turn"]["_at"] - 0.25 * od[c]) / s["turn"].get("secs", 0.25)))
            col = col + (color(s["turn"]["color"]) - col) * q
            E *= 1 + 0.9 * math.sin(math.pi * q)
        holes, cuts = [], []
        for bi, b in enumerate(s.get("bites", [])):
            dx = (x + w / 2) / w - b["x"]
            R = b["r"] * h / w                           # r in letter heights
            if t >= b["_at"] and abs(dx) < R:
                k = math.sqrt(1 - (dx / R) ** 2) * b["r"] * (1 + 0.18 * math.sin(c * 2.1 + bi))
                holes.append((b["y"] - k, b["y"] + k))
                cuts.append((b["y"] - k, b["y"] + k, b["_at"] + 0.05 * h01("cut", c, bi), bi))
        # fallen pieces of the bites
        done = list(segs)
        for a, b, tb, bi in cuts:
            done, gone = cut_out(done, [(a, b)])
            for gi, (p, q) in enumerate(gone):
                u = t - tb
                if u < 0:
                    out_seg(out, o, X, U, x, (p, q), h, rad, col * E, s["name"], c, eye, s, t)
                    continue
                P0, P1 = o + X * x + U * (p * h + rad), o + X * x + U * (q * h - rad)
                if np.dot(P1 - P0, U) <= 0.002:
                    continue
                A, B, th = fallen(P0, P1, rad, u, (s["name"], c, bi, gi), s.get("floor", 0.0), s.get("push", (0, -0.12)))
                ember = math.exp(-u * 3.2) + 0.25 * math.exp(-u * 0.9)
                hot = np.array([1, 0.16, 0.02]) * 0.7 + col * 0.3
                out.add(A, B, rad, hot * E * ember * 1.3, (s["name"], c), dead=1 - ember)
                if events is not None and gi == 0:
                    events.append((tb + th, "tink", float(q - p), x))
        segs = done
        if t > s["_until"]:
            u = t - s["_until"] - s.get("leave_secs", 0.45) * out_od[c]
            if leave == "off" and u > 0:
                k = math.exp(-u * 9)
                E *= k
                if k < 0.03:
                    continue
                g = min(1.0, (k - 0.03) / 0.45)          # the dark glass sinks into its foot, it does not vanish
                segs = [(p * g, max(p * g + 0.01, q * g)) for p, q in segs]
            elif leave == "sleep" and u > 0:             # sinks to a stub and goes out, gently
                k = float(ease(u / 0.9))
                E *= max(0.0, 1 - k) ** 1.5
                if k > 0.985:
                    continue
                segs = [(p * (1 - k), max(p * (1 - k) + 0.02, q * (1 - k))) for p, q in segs]
            elif leave == "wave" and u > 0:
                k = float(ease(u / 0.3))
                m = 1 - k
                wave[c] *= max(0.0, 1 - max(0, u - 0.3) / 0.25)
                if u > 0.55:
                    continue
            elif leave == "drop" and u > 0:
                for gi, (p, q) in enumerate(segs):
                    P0, P1 = o + X * x + U * (p * h + rad), o + X * x + U * (q * h - rad)
                    if np.dot(P1 - P0, U) <= 0.002:
                        continue
                    A, B, th = fallen(P0, P1, rad, u, (s["name"], c, "l", gi), s.get("floor", 0.0), s.get("push", (0, 0)))
                    k = math.exp(-u * 4)
                    out.add(A, B, rad, col * E * k, (s["name"], c), dead=1 - k)
                    if events is not None and gi == 0:
                        events.append((s["_until"] + s.get("leave_secs", 0.45) * out_od[c] + th, "tink", float(q - p), x))
                continue
        # grow: out of its foot; wave: from the bar of the waveform
        if enter in ("grow", "set"):
            if m <= 0.004:
                continue
            for p, q in segs:
                base = p if s.get("lie") else 0.0
                g0, g1 = base + (p - base) * m, base + (q - base) * m
                out_seg(out, o, X, U, x, (g0, g1), h, rad, col * E * min(1, 0.25 + m), s["name"], c, eye, s, t)
        else:
            wh = float(wave[c]) * s.get("wave_height", 0.9) * born[c]
            mid, a, b = 0.5, 0.5 - wh / 2, 0.5 + wh / 2
            if not segs:
                k = max(0.0, 1 - m)
                if born[c] > 0 and k > 0.02:
                    out_seg(out, o, X, U, x, (mid - wh / 2 * k, mid + wh / 2 * k), h, rad * min(1, 0.35 + k), col * E * min(1, k * 1.6), s["name"], c, eye, s, t)
                continue
            if born[c] <= 0 and m <= 0:
                continue
            tot, y = sum(q - p for p, q in segs), a
            for p, q in segs:
                y1 = y + (b - a) * (q - p) / tot
                out_seg(out, o, X, U, x, (y + (p - y) * m, y1 + (q - y1) * m), h, rad, col * E * (0.75 + 0.25 * min(1, m)), s["name"], c, eye, s, t)
                y = y1


def out_seg(out, o, X, U, x, seg, h, rad, c, name, k, eye, s, t):
    a, b = seg[0] * h + rad, seg[1] * h - rad
    if b < a:
        a = b = (a + b) / 2
    P0, P1, r = o + X * x + U * a, o + X * x + U * b, rad
    if eye is not None and s.get("scatter"):
        am = s["scatter"] * (1 - float(ease((t - s["_at"] - s.get("gather", [0.25, 0.8])[0]) / max(1e-3, s.get("gather", [0.25, 0.8])[1] - s.get("gather", [0.25, 0.8])[0]))))
        # depth in runs of a few bars, so that seen from the side whole ribbons of the wave hang behind each other
        z = math.sin(k * 0.9 + 6.3 * h01(name, "ph")) * 0.55 + (h01(name, "d", k // 3) - 0.5) * 1.1
        q = math.exp(am * z)
        P0, P1, r = eye + (P0 - eye) * q, eye + (P1 - eye) * q, rad * q
    out.add(P0, P1, r, c, (name, k))


def lane_points(ln):
    P = np.array(ln["path"], float)
    s = np.linspace(0, 1, 400)
    Q = np.array([_spline(P, x) for x in s])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]
    n = max(2, int(d[-1] / ln.get("pitch", 0.013)))
    u = (np.arange(n) + 0.5) / n * d[-1]
    return np.stack([np.interp(u, d, Q[:, i]) for i in range(3)], -1), u


def lane_tubes(spec, ln, t, out: Tubes, events=None):
    if not ln["_from"] <= t <= ln["_until"] + (0 if ln.get("leave") == "cut" else 0.6):
        return
    P, u = lane_points(ln)
    n = len(P)
    h, v = ln.get("height", 0.08), ln.get("speed", 0.9)
    head = v * (t - ln["_from"]) if not ln.get("ready") else 1e9
    pitch = u[1] - u[0]
    rad = pitch * ln.get("fat", 0.33)
    H_ = lively(spec, np.arange(n) if ln.get("run", "out") == "out" else np.arange(n)[::-1], t, pitch / max(v, 1e-3))
    H_ = np.maximum(H_ * ln.get("lift", 1.0), ln.get("floor", 0.0) * (0.7 + 0.3 * np.sin(np.arange(n) * 0.8 - t * 7)))
    if "limit" in ln:                                    # everything too tall is pressed down under a line
        L = ln["limit"]
        k = float(ease((t - L["_at"]) / 0.25, "out"))
        cap = L["level"]
        H_ = H_ * (1 - k) + np.minimum(H_ * 1.0, cap) * k
    c0, c1 = color(ln.get("color", "amber")), color(ln.get("color_to", ln.get("color", "amber")))
    for i in range(n):
        g = min(1.0, max(0.0, (head - u[i]) / 0.05))
        if t > ln["_until"]:
            g *= max(0.0, 1 - (t - ln["_until"]) / 0.35)
        if g <= 0.01:
            continue
        L = max(H_[i] * h * g, 2 * rad)
        z0 = P[i, 2] + rad if ln.get("stand") else P[i, 2] + (h * 0.5 if "axis" not in ln else ln["axis"]) - L / 2 + rad
        z1 = z0 + max(0.0, L - 2 * rad)
        near = math.exp(-((head - u[i]) / 0.10) ** 2) if not ln.get("ready") else 0
        q = u[i] / u[-1]
        out.add(np.array([P[i, 0], P[i, 1], z0]), np.array([P[i, 0], P[i, 1], z1]), rad, (c0 + (c1 - c0) * q) * (0.40 + 0.85 * H_[i] + 0.9 * near) * ln.get("gain", 1.0) * g, (ln["name"], i))


def rod_tubes(r, t, out: Tubes):
    """one long lamp from a to b that draws itself, for a line to stay under"""
    if not r["_from"] <= t <= r["_until"] + 0.4:
        return
    a, b = np.array(r["a"], float), np.array(r["b"], float)
    p = float(ease((t - r["_from"]) / max(1e-3, r.get("secs", 0.3)), "out"))
    k = max(0.0, 1 - max(0, t - r["_until"]) / 0.35)
    n = 8                                                # eight pieces, so that light cells can follow it
    for i in range(n):
        if p * n > i and k > 0:
            q = min(1.0, p * n - i)
            out.add(a + (b - a) * i / n, a + (b - a) * (i + q) / n, r.get("r", 0.003), color(r.get("color", "green")) * r.get("gain", 1.0) * k, (r["name"], i))


def tubes_at(spec, t, names=None, events=None):
    out = Tubes()
    for s in spec.get("says", []):
        if names is None or s["name"] in names:
            say_tubes(spec, s, t, out, events)
    for ln in spec.get("lanes", []):
        if names is None or ln["name"] in names:
            lane_tubes(spec, ln, t, out, events)
    for r in spec.get("rods", []):
        if names is None or r["name"] in names:
            rod_tubes(r, t, out)
    return out.arrays()


# ---------------------------------------------------------------- light cells: where tubes light the set
MAX_CELLS = 10


def view_names(spec, view):
    """what the voice shows while this view is on screen"""
    ts = [(s["_t0"], s["_t1"]) for s in spec["shots"] if s["view"] == view]
    r = []
    for x in spec.get("says", []) + spec.get("lanes", []) + spec.get("rods", []):
        tail = {"drop": 1.6, "sleep": 1.5, "cut": -0.02}.get(x.get("leave"), 0.4)
        if x.get("only") and view not in x["only"]:
            continue
        if any(x["_from"] < b and x["_until"] + tail > a for a, b in ts):
            r.append(x["name"])
    return r


def cells(spec, view):
    """[{name, a, b (range of bars), rods [(p0, p1, r)]}]: a handful of glowing rods per stretch of a word or lane"""
    names = view_names(spec, view)
    L = []
    for s in spec.get("says", []):
        if s["name"] in names:
            L.append((s, "say", s["size"][0], columns(s)))
    for s in spec.get("lanes", []):
        if s["name"] in names:
            P, u = lane_points(s)
            L.append((s, "lane", u[-1], len(P)))
    if not L:
        return []
    top = spec["views"][view].get("cells", MAX_CELLS)
    tot = sum(x[2] for x in L)
    res = []
    for s, kind, length, n in L:
        k = max(1, int(round((top - len(L)) * length / tot)) + (1 if len(L) < top else 0))
        for i in range(k):
            a, b = int(round(n * i / k)), int(round(n * (i + 1) / k))
            rods = []
            for c in np.linspace(a, b, 5)[:-1] + (b - a) / 8:
                if kind == "say":
                    o, X, U, N = frame_of(s)
                    w, h = s["size"]
                    p = o + X * ((c + 0.0) / n * w - w / 2)
                    rods.append((p + U * h * 0.12, p + U * h * 0.88, w / n * s.get("fat", 0.33)))
                else:
                    P, u = lane_points(s)
                    q = P[min(int(c), n - 1)]
                    h, r = s.get("height", 0.08), (u[1] - u[0]) * s.get("fat", 0.33)
                    rods.append((q + np.array([0, 0, h * 0.25]), q + np.array([0, 0, h * 0.75]), r))
            res.append({"name": s["name"], "a": a, "b": b, "rods": rods})
    return res


def cell_weights(cs, tubes):
    """colour and strength of every cell for the tubes of this moment: light in proportion to the glowing surface"""
    area = np.array([sum(np.linalg.norm(p1 - p0) * r for p0, p1, r in c["rods"]) for c in cs])
    W_ = np.zeros((len(cs), 3))
    if not len(tubes["r"]):
        return W_
    find = {}
    for i, c in enumerate(cs):
        for k in range(c["a"], c["b"]):
            find[(c["name"], k)] = i
    ln = np.linalg.norm(tubes["b"] - tubes["a"], axis=1) + 2 * tubes["r"]
    for g, l, r, c in zip(tubes["g"], ln, tubes["r"], tubes["c"]):
        i = find.get(g)
        if i is not None:
            W_[i] += c * l * r
    return W_ / np.maximum(area, 1e-9)[:, None]


# ---------------------------------------------------------------- lamps over time
def lamps_at(spec, t, names):
    """strength (RGB) of every light group: starts at 1, every entry of "light" moves some of them"""
    out = {n: np.ones(3) for n in names}
    for e in sorted(spec.get("light", []), key=lambda e: e["_at"]):
        if t < e["_at"]:
            break
        secs, how = e.get("secs", 0.4), e.get("how", "fade")
        for n, v in e["set"].items():
            if n not in out:
                continue
            v = np.array(v, float) if isinstance(v, list) else np.full(3, float(v))
            u = (t - e["_at"]) / max(secs, 1e-3)
            if how == "snap":
                p = 1.0
            elif how == "fail":                          # dies unevenly, below three flickers a second
                p = float(np.clip(u + 0.22 * math.sin(u * 8.0) * (1 - min(u, 1)), 0, 1))
            else:
                p = float(ease(u))
            out[n] = out[n] + (v - out[n]) * p
    return out
