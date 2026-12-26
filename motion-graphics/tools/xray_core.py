"""The film API of the x-ray scanner: words to seconds, things and their movement, cameras, shots. Pure numpy, shared by every step."""
import importlib.util
import json
import math
import pathlib
import sys

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out/xray"
CACHE = OUT / "cache"
FPS, W, H = 30, 1080, 1920
MATTER = ["organic", "mixed", "metal", "alarm", "good", "warm"]      # what the ray counter adds up, layer by layer


# ---------- movement ----------
def ease(u, how="inout"):
    u = min(1.0, max(0.0, u))
    if how == "linear":
        return u
    if how == "in":
        return u * u * u
    if how == "out":
        return 1 - (1 - u) ** 3
    if how == "soft":
        return u * u * u * (u * (6 * u - 15) + 10)
    if how == "back":                                               # lands a little too far, comes back
        c = 1.4
        return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2
    if how == "settle":                                             # heavy: arrives, two small rebounds
        return 1 - math.exp(-6.5 * u) * math.cos(9.5 * u) * (1 - u) if u < 1 else 1.0
    if how == "fall":
        return u * u
    return u * u * (3 - 2 * u)


def rot(e):
    """degrees, x then y then z"""
    x, y, z = (math.radians(v) for v in e)
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


def mat(at, r, s):
    m = np.eye(4)
    m[:3, :3] = rot(r) * np.asarray(s, float)
    m[:3, 3] = at
    return m


class Thing:
    """one object in a scene. at, rot, scale are relative to the parent"""

    def __init__(self, scene, prop, args, at, rot, scale, parent, name):
        self.scene, self.prop, self.args, self.parent, self.name = scene, prop, args, parent, name
        self.at, self.rot, self.scale = np.array(at, float), np.array(rot, float), scale
        self.moves, self.tints, self.seen, self.drive, self.wobbles = [], [], [], None, []
        self.first, self.xray, self.real = -1e9, True, True

    def local(self, t):
        at, r, s = self.at, self.rot, self.scale
        for t0, t1, a, b, c, how in self.moves:
            if t <= t0:
                break
            u = ease((t - t0) / max(1e-6, t1 - t0), how)
            at = at if a is None else at + (a - at) * u
            r = r if b is None else r + (b - r) * u
            s = s if c is None else s + (c - s) * u
        for t0, amp, hz, decay in self.wobbles:
            if t > t0:
                r = r + amp * math.exp(-(t - t0) / decay) * math.sin(2 * math.pi * hz * (t - t0))
        if self.drive:
            d = self.drive(t)
            at, r, s = at + np.array(d.get("at", (0, 0, 0)), float), r + np.array(d.get("rot", (0, 0, 0)), float), s * d.get("scale", 1.0)
        return mat(at, r, s)

    def world(self, t):
        m = self.local(t)
        return self.parent.world(t) @ m if self.parent is not None else m

    def visible(self, t):
        on = True
        for at, v in self.seen:
            if t >= at or at <= 0:                                       # a state set at 0 holds from ever: the blur looks a little before 0
                on = v
        return on and (self.parent is None or self.parent.visible(t))

    def tint(self, t):
        """how much of the matter is shown in a special colour: (name, 0..1), and the density factor"""
        name, amount, dens = None, 0.0, 1.0
        for t0, t1, what, a, d in self.tints:
            if t < t0:
                break
            u = ease((t - t0) / max(1e-6, t1 - t0))
            if what is not None:
                amount = (amount if name == what else 0.0) + (a - (amount if name == what else 0.0)) * u
                name = what
            dens += (d - dens) * u if d is not None else 0
        return name, amount, dens


class Scene:
    def __init__(self, name, place=None, args=None):
        self.name, self.place, self.args = name, place, args or {}
        self.things, self.lights, self.belts, self.screens = [], [], [], {}
        self.curtains = True

    def add(self, prop, at=(0, 0, 0), rot=(0, 0, 0), scale=1.0, parent=None, name=None, xray=True, real=True, **args):
        th = Thing(self, prop, args, at, rot, scale, parent, name or f"{prop}{len(self.things)}")
        th.xray, th.real = xray, real
        self.things.append(th)
        return th

    def move(self, th, t0, t1, at=None, rot=None, scale=None, ease="inout", by=None):
        """to an absolute place (`at`) or by a distance (`by`)"""
        if by is not None:
            base = th.at
            for m in th.moves:
                base = m[2] if m[2] is not None else base
            at = base + np.array(by, float)
        th.moves.append((t0, t1, None if at is None else np.array(at, float), None if rot is None else np.array(rot, float), scale, ease))
        th.moves.sort(key=lambda m: m[0])

    def wobble(self, th, t, amp=(0, 3, 0), hz=3.0, decay=0.25):
        th.wobbles.append((t, np.array(amp, float), hz, decay))

    def tint(self, th, t0, t1, what=None, amount=1.0, density=None):
        """what: alarm, good, warm. density: factor for the darkness of this thing"""
        th.tints.append((t0, t1, what, amount, density))
        th.tints.sort(key=lambda m: m[0])

    def show(self, th, t, on=True):
        th.seen.append((t, on))
        th.seen.sort(key=lambda m: m[0])

    def light(self, t, secs=0.3, **levels):
        self.lights.append((t, secs, levels))
        self.lights.sort(key=lambda m: m[0])

    def levels(self, t):
        cur = {}
        for t0, secs, lv in self.lights:
            if t < t0:
                break
            u = ease((t - t0) / secs) if secs > 0 else 1.0
            for k, v in lv.items():
                a, b = np.array(cur.get(k, v), float), np.array(v, float)
                cur[k] = a + (b - a) * u
        return cur

    def belt(self, t0, t1, metres, ease="inout"):
        self.belts.append((t0, t1, metres, ease))

    def belt_at(self, t):
        return sum(m * ease((t - a) / max(1e-6, b - a), e) for a, b, m, e in self.belts)

    def ride(self, th, t0, t1, metres, ease="inout"):
        """belt and thing together"""
        self.belt(t0, t1, metres, ease)
        self.move(th, t0, t1, by=(metres, 0, 0), ease=ease)

    def kids(self, th):
        out = [th]
        for o in self.things:
            p = o.parent
            while p is not None:
                if p is th:
                    out.append(o)
                    break
                p = p.parent
        return out


# ---------- camera ----------
class Cam:
    """keys: list of (u 0..1, eye, look, fov across the picture, roll). Smooth curve through all keys, time bent by ease"""

    def __init__(self, keys, how="soft", ride=(0, 1), hand=0.0, follow=None):
        self.keys = [(k[0], np.array(k[1], float), np.array(k[2], float), k[3], k[4] if len(k) > 4 else 0.0) for k in keys]
        self.how, self.ride, self.hand, self.follow = how, ride, hand, follow

    def at(self, u, t=0.0):
        u = self.ride[0] + (self.ride[1] - self.ride[0]) * ease(u, self.how)
        K = self.keys
        if len(K) == 1:
            eye, look, fov, roll = K[0][1], K[0][2], K[0][3], K[0][4]
        else:
            P = np.array([np.r_[k[1], k[2], k[3], k[4]] for k in K])
            U = np.array([k[0] for k in K])
            i = int(np.clip(np.searchsorted(U, u, "right") - 1, 0, len(U) - 2))
            h = U[i + 1] - U[i]
            x = (u - U[i]) / h

            def tan(j):
                if j == 0:
                    return (P[1] - P[0]) / (U[1] - U[0])
                if j == len(U) - 1:
                    return (P[-1] - P[-2]) / (U[-1] - U[-2])
                a, b = (P[j] - P[j - 1]) / (U[j] - U[j - 1]), (P[j + 1] - P[j]) / (U[j + 1] - U[j])
                return np.where(a * b <= 0, 0, (a + b) / 2)
            v = (2 * x ** 3 - 3 * x ** 2 + 1) * P[i] + (x ** 3 - 2 * x ** 2 + x) * h * tan(i) + (3 * x ** 2 - 2 * x ** 3) * P[i + 1] + (x ** 3 - x ** 2) * h * tan(i + 1)
            eye, look, fov, roll = v[:3], v[3:6], v[6], v[7]
        if self.follow is not None:
            d = self.follow.world(t)[:3, 3] - self.follow.world(-1e8)[:3, 3]
            eye, look = eye + d, look + d
        if self.hand:
            r = np.linalg.norm(look - eye) * 0.0022 * self.hand
            n = [math.sin(t * a + b) + 0.5 * math.sin(t * a * 2.3 + b * 3) for a, b in ((1.7, 0), (2.1, 1.3), (1.3, 2.2), (2.6, 4), (1.9, 5))]
            eye = eye + r * np.array(n[:3])
            look = look + r * np.array([n[3], 0, n[4]])
            roll = roll + 0.06 * self.hand * n[1]
        return dict(eye=np.array(eye, float), look=np.array(look, float), fov=float(fov), roll=float(roll))


def basis(c):
    """right, up, forward of a camera, and the focal length in pixels"""
    f = c["look"] - c["eye"]
    f = f / np.linalg.norm(f)
    up = np.array([0, 0, 1.0]) if abs(f[2]) < 0.9995 else np.array([0, 1.0, 0])
    r = np.cross(f, up)
    r /= np.linalg.norm(r)
    u = np.cross(r, f)
    a = math.radians(c["roll"])
    r, u = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a)
    return r, u, f, (W / 2) / math.tan(math.radians(c["fov"]) / 2)


def project(c, p):
    """world point to picture pixels"""
    r, u, f, k = basis(c)
    d = np.asarray(p, float) - c["eye"]
    z = d @ f
    return np.array([W / 2 + k * (d @ r) / z, H / 2 - k * (d @ u) / z, z])


def through(eye, look, fov, x, y, dist):
    """the world point that is seen at picture pixel x, y, `dist` metres in front of the lens"""
    c = dict(eye=np.array(eye, float), look=np.array(look, float), fov=fov, roll=0)
    r, u, f, k = basis(c)
    return c["eye"] + dist * (f + r * (x - W / 2) / k - u * (y - H / 2) / k)


# ---------- film ----------
class Shot(dict):
    __getattr__ = dict.get


class Film:
    def __init__(self, fid):
        self.id, self.duration, self.vo_at = fid, 10.0, 0.3
        self.dir = ROOT / "reels" / fid
        self.scenes, self.shots, self.events, self.rooms, self.kicks, self.keys, self.graphics = {}, [], [], [], [], [], []
        self.words = []
        p = ROOT / "studio/public/vo" / fid / "words.json"
        if p.exists():
            d = json.loads(p.read_text())
            self.words = d if isinstance(d, list) else d["words"]

    def voice(self, at=0.3):
        self.vo_at = at

    def word(self, i, end=False, plus=0.0):
        """second in the film when word i starts. i may be the word itself, or ("domain", 2) for its second time"""
        if not isinstance(i, int):
            text, nth = (i, 1) if isinstance(i, str) else i
            hit = [k for k, w in enumerate(self.words) if w["text"].lower().strip(".,?!:") == text.lower()]
            if len(hit) < nth:
                raise SystemExit(f"the voice never says {text!r} {nth} time(s)")
            i = hit[nth - 1]
        return self.vo_at + self.words[i]["end" if end else "start"] + plus

    def scene(self, name, place=None, **args):
        s = self.scenes[name] = Scene(name, place, args)
        return s

    def cam(self, eye, look, fov=40, roll=0, **k):
        return Cam([(0, eye, look, fov, roll)], **k)

    def path(self, keys, **k):
        return Cam(keys, **k)

    def shot(self, name, at, kind="xray", scene=None, cam=None, **k):
        """kind xray | trace | split. mood positive | negative or [(t, 0..1)] (0 white, 1 black). scan [(t, x)]: the bar"""
        self.shots.append(Shot(name=name, at=at, kind=kind, scene=scene, cam=cam, **k))
        self.shots.sort(key=lambda s: s["at"])

    def key(self, text, at, until, thing=None, box=None):
        """a word the viewer must read, for the check: the thing that carries it"""
        self.keys.append(dict(text=text, at=at, until=until, thing=thing, box=box))

    def event(self, kind, at, secs=0.0, gain=0.0, pan=0.0):
        self.events.append(dict(kind=kind, at=round(at, 4), secs=secs, gain=gain, pan=pan))

    def room(self, at, level, kind="hall"):
        self.rooms.append(dict(at=at, level=level, kind=kind))

    def feed(self, scene, screen, src, cam, size=(1080, 1742), **k):
        """the picture on a screen of the place: an x-ray of scene `src` through `cam`, frame by frame. Same keys as an x-ray shot"""
        scene.screens[screen] = Shot(name="feed", kind="xray", scene=src, cam=cam, size=size, at=0.0, **k)

    def kick(self, t, amp=1.0, decay=0.16):
        self.kicks.append((t, amp, decay))

    # --- used by the tools
    def spans(self):
        n = round(self.duration * FPS)
        out = []
        for i, s in enumerate(self.shots):
            a = round(s["at"] * FPS)
            b = round(self.shots[i + 1]["at"] * FPS) if i + 1 < len(self.shots) else n
            out.append((s, a, b))
        return out

    def shot_at(self, frame):
        for s, a, b in self.spans():
            if a <= frame < b:
                return s, a, b
        raise IndexError(frame)

    def camera(self, frame, sub=0.0):
        s, a, b = self.shot_at(frame)
        t = (frame + sub) / FPS
        t0, t1 = s.get("cam_from", a / FPS), s.get("cam_to", (b - 1) / FPS)
        c = s["cam"].at((t - t0) / max(1e-6, t1 - t0), t)
        for k, amp, dec in self.kicks:
            if k <= t < k + 6 * dec and a <= k * FPS + 1:
                e = amp * math.exp(-(t - k) / dec) * np.linalg.norm(c["look"] - c["eye"]) * 0.012
                c["look"] = c["look"] + np.array([0.6 * e * math.sin(41 * (t - k)), 0, e * math.sin(53 * (t - k) + 0.4)])
        return c


def track(keys, t, how="linear"):
    """value of a [(t, v), ...] track"""
    if not isinstance(keys, list) or not isinstance(keys[0], (list, tuple)):
        return keys
    if t <= keys[0][0]:
        return keys[0][1]
    for (a, x, *_), (b, y, *e) in zip(keys, keys[1:]):
        if t <= b:
            x, y = (np.array(v, float) if isinstance(v, tuple) else v for v in (x, y))
            return x + (y - x) * ease((t - a) / max(1e-6, b - a), e[0] if e else how)
    return keys[-1][1]


def mood(s, t):
    m = s.get("mood", "positive")
    return {"positive": 0.0, "negative": 1.0}[m] if isinstance(m, str) else track(m, t, "inout")


def load_module(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def load(fid):
    sys.path.insert(0, str(ROOT / "tools"))
    f = Film(fid)
    p = f.dir / "film.py"
    if not p.exists():
        raise SystemExit(f"no {p.relative_to(ROOT)}")
    load_module(p, "xray_film_plan").film(f)
    return f


def frames_arg(text, n):
    """0,45,90-99,120-200:10"""
    out = []
    for part in (text or "").split(","):
        if not part:
            continue
        step = 1
        if ":" in part:
            part, step = part.split(":")
        a, _, b = part.partition("-")
        out += range(int(a), min(n, int(b or a) + 1), int(step))
    return out or list(range(n))
