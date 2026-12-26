"""The film file of a chat-story: times, words, cameras, phones and the moves of everything that leaves the phone.
Used by the Blender step, the developer step, the sound and the check, so nothing can drift apart. No bpy in here."""
import json
import math
import pathlib

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out/chat"
CACHE = OUT / "cache"
W, H, FPS = 1080, 1920, 30
# the phone, metres
PW, PH, PD, BEZEL, PR = 0.0716, 0.1492, 0.0082, 0.0024, 0.0098
SW, SH = PW - 2 * BEZEL, PH - 2 * BEZEL
UI_W = 390.0
UI_H = UI_W * SH / SW
SENSOR = 0.036


def h01(*k):
    """a steady random number between 0 and 1 for any key"""
    x = 2166136261
    for c in "|".join(map(str, k)):
        x = ((x ^ ord(c)) * 16777619) & 0xFFFFFFFF
    x ^= x >> 13
    x = (x * 0x5BD1E995) & 0xFFFFFFFF
    return ((x ^ (x >> 15)) & 0xFFFFFF) / 0x1000000


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


def smoother(x):
    x = min(1.0, max(0.0, x))
    return x * x * x * (x * (6 * x - 15) + 10)


EASE = {"soft": smooth, "inout": smoother, "linear": lambda x: min(1.0, max(0.0, x)), "in": lambda x: min(1.0, max(0.0, x)) ** 2.2,
        "out": lambda x: 1 - (1 - min(1.0, max(0.0, x))) ** 2.6}


# ---------------------------------------------------------------- film file
def load(rid):
    p = ROOT / "reels" / rid / "film.json"
    s = json.loads(p.read_text())
    s["id"] = rid
    w = ROOT / "studio/public/vo" / rid / "words.json"
    s["words"] = json.loads(w.read_text()) if w.exists() else []
    s.setdefault("vo_at", 0.2)
    for i, sh in enumerate(s["shots"]):
        sh["i"] = i
        sh["f0"] = int(round(when(s, sh["from"]) * FPS))
    s["frames"] = int(round(s["duration"] * FPS))
    for a, b in zip(s["shots"], s["shots"][1:] + [None]):
        a["f1"] = b["f0"] if b else s["frames"]
    for n, v in s["views"].items():
        v["name"] = n
    return s


def when(s, t):
    """seconds in the film; words and lines come from the voice"""
    if isinstance(t, (int, float)):
        return float(t)
    p = float(t.get("plus", 0))
    if "word" in t:
        w = s["words"][t["word"]]
        return w["end" if t.get("end") else "start"] + s["vo_at"] + p
    if "line" in t:
        ws = [w for w in s["words"] if w["line"] == t["line"]]
        return (ws[-1]["end"] if t.get("end") else ws[0]["start"]) + s["vo_at"] + p
    if "shot" in t:
        return when(s, s["shots"][t["shot"]]["from"]) + p
    raise ValueError(f"no time in {t}")


def shot_at(s, f):
    return next((x for x in reversed(s["shots"]) if x["f0"] <= f), s["shots"][0])


def light_at(s, t):
    """strength (r, g, b) of every lamp at a moment"""
    out = {}
    for e in sorted(s.get("light", []), key=lambda e: when(s, e["at"])):
        a = when(s, e["at"])
        if t < a - 1e-6:
            break
        d, how = float(e.get("secs", 0.4)), e.get("how", "fade")
        x = 1.0 if d <= 0 else min(1.0, (t - a) / d)
        k = x if how == "snap" else smooth(x)
        if how == "snap":
            k = 1.0
        if how == "fail":            # a lamp that dies unevenly: one short return, never a strobe
            k = min(1.0, 1.25 * smooth(x * 1.6)) if x < 0.45 else (0.62 if x < 0.62 else 1.0)
        for n, v in e["set"].items():
            v = np.array(v if isinstance(v, list) else [v] * 3, float)
            o = out.get(n, np.ones(3))
            out[n] = o + (v - o) * k
    return out


# ---------------------------------------------------------------- matrices
def rx(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


def ry(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rz(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def euler(r):
    """degrees, x first, then y, then z, as Blender's XYZ"""
    a = [math.radians(v) for v in r]
    return rz(a[2]) @ ry(a[1]) @ rx(a[0])


def mat4(R, p):
    m = np.eye(4)
    m[:3, :3], m[:3, 3] = R, p
    return m


def phone_matrix(p, t=0.0):
    """phone space: x right, y to the top of the screen, z out of the glass, origin in the middle of the back.
    turn about the table's normal, lean lifts the top edge; lift floats it (a stand, a cradle, a cushion)"""
    if p.get("track"):               # a free way: [[seconds, [x, y, z], [rx, ry, rz]], ...], z = height of the back's middle
        T = p["track"]
        q = [np.interp(t, [e[0] for e in T], [e[k][j] for e in T]) for k in (1, 2) for j in range(3)]
        return mat4(euler(q[3:]), q[:3])
    ln = math.radians(p.get("lean", 0))
    R = rz(math.radians(p.get("turn", 0))) @ rx(ln) @ ry(math.radians(p.get("roll", 0)))
    x, y = p.get("at", [0, 0])[:2]
    z = p.get("lift", 0.0005) + abs(math.sin(ln)) * PH / 2
    return mat4(R, [x, y, z])


def glass(p, u, v, up=0.0, t=0.0):
    """a point on the glass of a phone from interface units (0..390 across, 0..UI_H down) to the room"""
    m = phone_matrix(p, t)
    q = np.array([(u / UI_W - 0.5) * SW, (0.5 - v / UI_H) * SH, PD + up, 1.0])
    return (m @ q)[:3]


class Cam:
    """pinhole camera; pixels with y down"""

    def __init__(self, pos, at, fov=30.0, roll=0.0, focus=None, fstop=8.0, shift=(0, 0)):
        self.pos = np.array(pos, float)
        z = self.pos - np.array(at, float)
        z /= np.linalg.norm(z)
        up = np.array([0, 0, 1.0])
        if abs(z @ up) > 0.9995:
            up = np.array([0, 1.0, 0])
        x = np.cross(up, z)
        x /= np.linalg.norm(x)
        y = np.cross(z, x)
        r = math.radians(roll)
        self.R = np.stack([x * math.cos(r) + y * math.sin(r), y * math.cos(r) - x * math.sin(r), z], 1)     # columns: right, up, back
        self.fov = fov
        self.f = W / 2 / math.tan(math.radians(fov) / 2)
        self.focus = float(np.linalg.norm(self.pos - np.array(at, float))) if focus is None else float((self.pos - np.array(focus, float)) @ self.R[:, 2])
        self.fstop = fstop
        self.shift = np.array(shift, float)

    def view(self, p):
        return (np.asarray(p, float) - self.pos) @ self.R

    def project(self, p):
        q = self.view(p)
        d = -q[..., 2]
        return np.stack([W / 2 + self.shift[0] + self.f * q[..., 0] / d, H / 2 + self.shift[1] - self.f * q[..., 1] / d], -1), d

    def coc(self, d):
        """diameter of the blur in pixels at a depth"""
        lens = SENSOR / 2 / math.tan(math.radians(self.fov) / 2)
        ap = lens / self.fstop
        return np.abs(d - self.focus) / np.maximum(d, 1e-4) * ap * lens / max(1e-4, self.focus - lens) / SENSOR * W

    def screen_h(self, m):
        """homography from interface units to frame pixels for a phone with matrix m"""
        a = np.array([[SW / UI_W, 0, -SW / 2], [0, -SH / UI_H, SH / 2], [0, 0, PD], [0, 0, 1]])
        q = (m @ a)[:3]
        q[:, 2] -= self.pos
        c = self.R.T @ q
        K = np.array([[self.f, 0, -(W / 2 + self.shift[0])], [0, -self.f, -(H / 2 + self.shift[1])], [0, 0, -1.0]])
        h = K @ c
        return h / h[2, 2]


def spot(s, q):
    """a place: [x, y, z], or on a phone {"phone": name, "ui": [u, v]}"""
    if isinstance(q, dict):
        return glass(s["phones"][q["phone"]], *q.get("ui", [UI_W / 2, UI_H / 2])) + np.array(q.get("plus", [0, 0, 0]))
    return np.array(q, float)


def cam_of(s, v):
    at = spot(s, v["at"])
    if "from" in v:
        pos = spot(s, v["from"])
    else:                            # az 0 looks along +y (from the bottom of an unturned phone), plus walks to the right; el above the table
        az, el, d = math.radians(v.get("az", 0)), math.radians(v.get("el", 45)), v["dist"]
        if v.get("rel") and isinstance(v["at"], dict):
            az += math.radians(s["phones"][v["at"]["phone"]].get("turn", 0))
        pos = at + d * np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
    return Cam(pos, at, v.get("fov", 30), v.get("roll", 0), spot(s, v["focus"]) if "focus" in v else None, v.get("fstop", 8), v.get("shift", (0, 0)))


def blend_cam(a, b, k, bow=0.0):
    """between two cameras: position and aim travel, never a flip"""
    aim_a, aim_b = a.pos - a.R[:, 2] * a.focus, b.pos - b.R[:, 2] * b.focus
    pos, aim = a.pos + (b.pos - a.pos) * k, aim_a + (aim_b - aim_a) * k
    if bow:
        pos = pos + np.array([0, 0, bow * math.sin(math.pi * k)])
    ra, rb = roll_of(a), roll_of(b)
    fs = math.exp(math.log(a.fstop) + (math.log(b.fstop) - math.log(a.fstop)) * k)
    return Cam(pos, aim, a.fov + (b.fov - a.fov) * k, ra + (rb - ra) * k, aim, fs, a.shift + (b.shift - a.shift) * k)


def roll_of(c):
    z = c.R[:, 2]
    up = np.array([0, 0, 1.0]) if abs(z[2]) <= 0.9995 else np.array([0, 1.0, 0])
    x = np.cross(up, z)
    x /= np.linalg.norm(x)
    y = np.cross(z, x)
    return math.degrees(math.atan2(c.R[:, 0] @ y, c.R[:, 0] @ x))


def path_cam(s, v, k):
    """camera on a path at 0..1; a path is two or more places like a still view"""
    if "path" not in v:
        return cam_of(s, v)
    P = v["path"]
    base = {q: v[q] for q in ("fov", "fstop", "at", "focus", "rel", "shift", "roll") if q in v}
    cs = [cam_of(s, {**base, **p}) for p in P]
    at = [p.get("k", i / (len(P) - 1)) for i, p in enumerate(P)]
    k = min(at[-1], max(at[0], k))
    if len(P) == 2:
        return blend_cam(cs[0], cs[1], k, v.get("bow", 0))
    from scipy.interpolate import PchipInterpolator             # one flowing line through all places, no stop and no overshoot
    rows = np.array([[*c.pos, *(c.pos - c.R[:, 2] * c.focus), c.fov, roll_of(c), math.log(c.fstop), *c.shift] for c in cs])
    q = PchipInterpolator(at, rows)(k)
    return Cam(q[:3], q[3:6], q[6], q[7], q[3:6], math.exp(q[8]), q[9:11])


def ride(s, sh, t):
    """where on its path a shot is at time t"""
    v = s["views"][sh["view"]]
    a, b = sh.get("ride", [0, 1])
    t0, t1 = sh["f0"] / FPS, sh["f1"] / FPS
    if "arrive" in sh:
        t1 = when(s, sh["arrive"])
    if "leave" in sh:
        t0 = when(s, sh["leave"])
    return a + (b - a) * EASE[sh.get("ease", v.get("ease", "soft"))]((t - t0) / max(1e-6, t1 - t0))


def shot_cam(s, sh, t):
    """the camera of the finished film at a moment: path or still place, plus a slow creep, a living hand, a kick"""
    v = s["views"][sh["view"]]
    c = path_cam(s, v, ride(s, sh, t))
    T0, T1 = sh["f0"] / FPS, sh["f1"] / FPS
    x = (t - T0) / max(1e-6, T1 - T0)
    m = sh.get("move", {})
    e = EASE[m.get("ease", "linear")](x) - 0.5 * (0 if m.get("from_zero") else 1)
    aim = c.pos - c.R[:, 2] * c.focus
    pos = c.pos + (aim - c.pos) * m.get("in", 0) * EASE[m.get("ease", "linear")](x) + (c.R[:, 0] * m.get("x", 0) + c.R[:, 1] * m.get("y", 0)) * e * c.focus
    aim2 = aim + (c.R[:, 0] * m.get("px", 0) + c.R[:, 1] * m.get("py", 0)) * e * c.focus
    roll = roll_of(c) + m.get("roll", 0) * e
    h = sh.get("hand", s.get("hand", 1.0)) * 0.0011 * c.focus
    k = sh["i"] * 7.3
    n = lambda a, b: math.sin(t * a + k + b) * 0.6 + math.sin(t * a * 2.17 + k * 1.7 + b * 3) * 0.3 + math.sin(t * a * 4.9 + b) * 0.1  # noqa: E731
    aim2 = aim2 + c.R[:, 0] * h * n(1.7, 0) + c.R[:, 1] * h * n(2.1, 2)
    pos = pos + c.R[:, 0] * h * 1.6 * n(1.3, 4) + c.R[:, 1] * h * 1.6 * n(1.1, 5)
    for q in sh.get("kick", []):
        d = t - when(s, q["at"])
        if d >= 0:
            a = q.get("size", 1.0) * 0.006 * c.focus * math.exp(-d / 0.10)
            aim2 = aim2 + c.R[:, 1] * a * math.cos(d * 62) + c.R[:, 0] * a * 0.5 * math.sin(d * 47)
    return Cam(pos, aim2, c.fov, roll, aim2, c.fstop, c.shift)


# ---------------------------------------------------------------- actors
HOPS = 0.013


def expand(s):
    """a crowd becomes single actors with places of their own"""
    out = {}
    for n, a in s.get("cast", {}).items():
        if a.get("count"):
            cols, gx, gy = a.get("cols", 3), a.get("gap", [0.06, 0.03])[0], a.get("gap", [0.06, 0.03])[1]
            for i in range(a["count"]):
                r, c = divmod(i, cols)
                k = min(cols, a["count"] - r * cols)
                b = {**a, "crowd": n, "n": i}
                off = [(c - (k - 1) / 2) * gx + (h01(n, i, "x") - 0.5) * gx * 0.10, -r * gy + (h01(n, i, "y") - 0.5) * gy * 0.25]
                p = a.get("at", [0, 0, 0])
                b["at"], b["off"] = [p[0] + off[0], p[1] + off[1], p[2]], off
                q = a.get("rot", [0, 0, 0])
                b["rot"] = [q[0], q[1], q[2] + (h01(n, i, "r") - 0.5) * 12]
                out[f"{n}.{i}"] = b
        else:
            out[n] = a
    return out


def acts_of(s, name, a):
    L = [x for x in s.get("acts", []) if x["who"] == name or (a.get("crowd") and x["who"] == a["crowd"])]
    return sorted(L, key=lambda x: when(s, x["at"]))


_SIM = {}


def sim(s):
    p = OUT / s["id"] / "sim.json"
    if s["id"] not in _SIM:
        _SIM[s["id"]] = json.loads(p.read_text()) if p.exists() else {"bodies": {}}
    return _SIM[s["id"]]


def pose(s, name, a, t):
    """place and turn of an actor at a moment -> (pos, rot degrees, scale). `at` of an act is when it ARRIVES."""
    pos, rot, sc = np.array(a.get("at", [0, 0, 0]), float), np.array(a.get("rot", [0, 0, 0]), float), float(a.get("scale", 1))
    for e in acts_of(s, name, a):
        how, d = e.get("how", "fly"), float(e.get("secs", 0.4))
        lag = a.get("n", 0) * e.get("lag", 0.0) + (h01(name, "lag") * e.get("jitter", 0) if a.get("crowd") else 0)
        end = when(s, e["at"]) + lag
        st = end - d
        if t < st:
            break
        if how == "physics":         # from here on the simulation has it
            B = sim(s)["bodies"].get(name)
            if B:
                k = max(0.0, (t - B["t0"]) * B["fps"])
                i = min(len(B["p"]) - 1, int(k))
                j = min(len(B["p"]) - 1, i + 1)
                q0, q1 = np.array(B["q"][i]), np.array(B["q"][j])
                if q0 @ q1 < 0:
                    q1 = -q1
                q = q0 + (q1 - q0) * (k - int(k)) if j > i else q0
                return np.array(B["p"][i]) + (np.array(B["p"][j]) - np.array(B["p"][i])) * ((k - int(k)) if j > i else 0), q / np.linalg.norm(q), sc
            continue
        to = np.array(e.get("to", pos), float)
        if "to" in e and "off" in a and not e.get("same"):
            to = to + np.array([*a["off"], 0]) * e.get("spread", 1.0)
        if "by" in e:
            to = pos + np.array(e["by"], float)
        r1 = np.array(e.get("rot", rot), float)
        s1 = float(e.get("scale", sc))
        x = min(1.0, (t - st) / max(1e-6, d))
        if how == "hop":             # small steps: a paper thing walking
            n = max(1, int(e.get("steps", round(np.linalg.norm(to - pos) / HOPS))))
            y = EASE[e.get("ease", "linear")](x)
            ph = y * n + (h01(name, "ph") if a.get("crowd") else 0) * (0 < x < 1)
            u = ph % 1.0
            p = pos + (to - pos) * y
            tilt = np.zeros(3)
            if 0 < x < 1:
                p = p + np.array([0, 0, e.get("high", 0.005) * 4 * u * (1 - u)])
                tilt = np.array([-5.0, (1 if int(ph) % 2 else -1) * 7.0 * math.sin(math.pi * u), 0])
            pos2, rot2 = p, rot + (r1 - rot) * smooth(x) + tilt
        else:
            y = {"fly": smoother, "slide": EASE["out"], "drop": lambda q: q ** 2.0, "slam": lambda q: q ** 2.6, "swing": smoother, "push": EASE["inout"]}[how](x)
            p = pos + (to - pos) * y
            if how == "drop":        # quick sideways, then straight down
                y2 = EASE["out"](min(1, x * 1.15))
                p[:2] = (pos + (to - pos) * y2)[:2]
            p = p + np.array([0, 0, e.get("arc", 0.0) * 4 * y * (1 - y)])
            rr = {"slide": EASE["out"]}.get(how, smoother if how != "slam" else (lambda q: q ** 2.6))
            rot2 = rot + (r1 - rot) * rr(min(1, x * e.get("turn_fast", 1.0)))
            pos2 = p
            after = t - end
            if after > 0:            # it lands with weight: a short rattle that dies
                w = e.get("wob", {"drop": 1.0, "slam": 1.0, "fly": 0.5}.get(how, 0.0))
                g = w * math.exp(-after / 0.085)
                rot2 = rot2 + np.array([0, 2.2 * g * math.sin(after * 58), 0]) * (1 if h01(name) > 0.5 else -1)
                pos2 = pos2 + np.array([0, 0, 0.0012 * g * abs(math.sin(after * 40))])
        sc2 = sc + (s1 - sc) * smooth(x)
        if x < 1 or t - end < 0.5:
            nxt = [q for q in acts_of(s, name, a) if when(s, q["at"]) > when(s, e["at"])]
            if x < 1:
                return pos2, rot2, sc2
            if not nxt or t < when(s, nxt[0]["at"]) + lag - float(nxt[0].get("secs", 0.4)):
                return pos2, rot2, sc2
        pos, rot, sc = to, r1, s1
    return pos, rot, sc


def quat_mat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def pose_matrix(s, name, a, t):
    p, r, sc = pose(s, name, a, t)
    return mat4((quat_mat(r) if len(r) == 4 else euler(r)) * sc, p)


def moments(s, sh):
    """the times a view must be traced at: every frame of a run, else once in the middle of its shot"""
    return [f / FPS for f in range(sh["f0"], sh["f1"])]
