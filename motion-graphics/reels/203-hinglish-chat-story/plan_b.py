"""Film 203 as data: shots, cameras, where every phone is at every moment. No Blender in here."""
import json
import math
import pathlib

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FPS, VO_AT, DUR = 30, .25, 28.8
WORDS = json.loads((ROOT / "studio/public/vo/203-hinglish-chat-story/words.json").read_text())


def w(i, end=False):
    return round(WORDS[i]["end" if end else "start"] + VO_AT, 3)


PT, PW, PH = .0082, .0745, .1582
EDGE = .2520                              # right edge of the bedside table
Z0 = PT / 2 + .0022                       # the camera plate lifts the phone a little


def ease(u):
    u = min(1, max(0, u))
    return u * u * (3 - 2 * u)


def lerp(a, b, u):
    return a + (b - a) * u


# ---------------------------------------------------------------- the phone on the bedside table
# (start, length, x, y, turn): one buzz drives it a step
HOPS = [(-.1, .42, .150, -.100, -.13), (w(9), .34, .183, -.106, -.19), (w(10), .26, .197, -.110, -.23), (w(11), .36, .224, -.116, -.29), (w(14), .24, .2385, -.118, -.32)]
START = (.130, -.097, -.09)
T_TIP, T_AIR, T_LAND = w(18) - .02, w(20) - .14, w(22, True) + .01
FALL_X = .335                             # how far it flies out while falling
FLOOR = -.62 + .010


def crawl(t, hops, start):
    x, y, r = start
    j = 0
    for t0, d, x1, y1, r1 in hops:
        if t >= t0 + d:
            x, y, r = x1, y1, r1
        elif t > t0:
            u = (t - t0) / d
            # a vibration motor pushes in short slips, not evenly
            s = (math.floor(u * 4) + ease((u * 4) % 1)) / 4
            x, y, r = lerp(x, x1, s), lerp(y, y1, s), lerp(r, r1, s) + .013 * math.sin(t * 2 * math.pi * 13) * math.sin(math.pi * u)
            j = .0011 * abs(math.sin(t * 2 * math.pi * 9)) * math.sin(math.pi * u)
            break
        else:
            break
    return x, y, r, j


def rot(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


def tipped(x, y, rz, th):
    """turned by th about the table edge"""
    R = rot(0, th, 0) @ rot(0, 0, rz)
    c = np.array([EDGE, y, 0]) + rot(0, th, 0) @ np.array([x - EDGE, 0, Z0])
    return c, R


def bed_pose(t):
    if t < T_TIP:
        x, y, r, j = crawl(t, HOPS, START)
        th = 0
        t0 = w(17)                         # on "nahi" it rocks on the edge
        if t > t0:
            u = t - t0
            th = .10 * math.sin(min(u, .56) / .56 * 2 * math.pi) ** 2 * math.exp(-1.6 * u)
        c, R = tipped(x, y, r, th)
        return c + [0, 0, j], R
    x, y, r, _ = crawl(T_TIP, HOPS, START)
    u = min(1, (t - T_TIP) / (T_AIR - T_TIP))
    th1 = .95
    if t < T_AIR:
        return tipped(lerp(x, EDGE + .014, ease(u)), y, r, th1 * u ** 2.2)
    c, _ = tipped(EDGE + .014, y, r, th1)
    if t < T_LAND:
        u = (t - T_AIR) / (T_LAND - T_AIR)
        z = lerp(c[2], FLOOR + Z0, .30 * u + .70 * u * u)
        th = lerp(th1, 2 * math.pi, .45 * u + .55 * u ** 2.4)
        k = math.sin(math.pi * u)
        return np.array([c[0] + FALL_X * u, y - .215 * u, z]), rot(.16 * k, th, 0) @ rot(0, 0, lerp(r, .42, u))
    # on the rug: one bounce, then it rocks to rest
    s = t - T_LAND
    b = .20
    z = 4 * .020 * (s / b) * (1 - s / b) if s < b else 4 * .004 * ((s - b) / .11) * (1 - (s - b) / .11) if s < b + .11 else 0
    a = .16 * math.exp(-9 * s) * math.sin(2 * math.pi * 3.2 * s)
    return np.array([c[0] + FALL_X + .02 * ease(s / .3), y - .215 - .006 * ease(s / .3), FLOOR + Z0 + max(0, z) + .035 * abs(a)]), rot(.6 * a, a, 0) @ rot(0, 0, .42 + .09 * ease(s / .3))


GOLD_HOPS = [(w(36), .34, .066, -.090, -.06), (w(37), .34, .0835, -.094, -.03)]


def gold_pose(t):
    x, y, r, j = crawl(t, GOLD_HOPS, (.048, -.086, -.10))
    return np.array([x, y, Z0 + j]), rot(0, 0, r)


# ---------------------------------------------------------------- office
ROW_X = [-.300, -.208, -.116, -.024]
STANDS = {"p0": (ROW_X[0], -.03, .02, 70), "p1": (ROW_X[1], -.03, .01, 70), "p2": (ROW_X[2], -.03, -.01, 70), "p3": (ROW_X[3], -.03, -.02, 70), "hero": (-.070, -.270, .05, 66)}
COLORS = {"p0": (.05, .16, .42), "p1": (.03, .30, .27), "p2": (.55, .20, .04), "p3": (.28, .10, .38), "hero": (.62, .58, .50)}


def stand_pose(n):
    x, y, turn, deg = STANDS[n]
    a = math.radians(deg)
    R = rot(0, 0, turn) @ rot(a, 0, 0)
    c = np.array([0, 0, .0045]) + np.array([0, math.cos(a), math.sin(a)]) * PH / 2 + np.array([0, -math.sin(a), math.cos(a)]) * PT / 2
    return np.array([x, y, 0]) + rot(0, 0, turn) @ c, R


FLAT = (np.array([.40, -.10, Z0]), rot(0, 0, -.16))


# ---------------------------------------------------------------- cameras: at, look at, focus (None: phone), fov, f-stop, roll
def V(at, to, fov, stop, focus=None, roll=0):
    return {"at": at, "to": to, "fov": fov, "stop": stop, "focus": focus, "roll": roll}


VIEWS = {
    "hook": V((.185, -.330, .205), (.136, -.092, .004), 40, 7),
    "sender": V((.118, -.268, .092), (.155, -.098, 0), 50, 5.6),
    "side": V((.330, -.385, .195), (.180, -.085, .000), 42, 5.6),
    "over": V((.335, -.225, .310), (.224, -.116, 0), 42, 5, roll=38),
    "client": V((.175, -.280, .175), (.236, -.112, 0), 42, 4),
    "fall": V((.640, -.470, -.520), (.350, -.165, -.200), 60, 8, (.46, -.27, -.35)),
    "rug": V((.720, -.560, -.375), (.612, -.338, -.606), 33, 5),
    "main": V((.440, -.350, .205), (.396, -.105, .000), 41, 4),
    "ticks": V((.350, -.285, .175), (.404, -.110, 0), 41, 4),
    "morning": V((.330, -.800, .300), (.150, .10, .045), 53, 5.6),
    "again": V((.095, -.385, .230), (.072, -.085, .000), 35, 5.6),
    "call": V((.045, -.265, .215), (.090, -.090, 0), 40, 4),
    "brand": V((-.015, -.525, .105), (-.068, -.240, .076), 36, 4),
    "offer": V((.125, -.455, .125), (-.064, -.245, .080), 37, 4),
    "end": V((-.105, -.700, .180), (-.074, -.200, .092), 30, 5.6),
}
ROW_A = V((-.400, -.300, .100), (-.280, -.030, .080), 40, 4.5)
ROW_B = V((-.162, -1.000, .220), (-.162, -.010, .080), 40.5, 8)
SHOTS = [  # view, start, room, note
    ("hook", 0, "dawn"), ("sender", w(6) - .08, "dawn"), ("side", w(9) - .10, "dawn"), ("over", w(11) - .10, "dawn"), ("client", w(13) - .14, "dawn"),
    ("fall", w(18) - .20, "dawn"), ("rug", T_LAND, "dawn"), ("row", w(23) - .30, "flat"), ("main", w(28) - .10, "flat"), ("ticks", w(30) - .06, "flat"),
    ("morning", w(34) - .22, "gold"), ("again", w(36) - .16, "gold"), ("call", w(38) - .10, "gold"), ("brand", w(41) - .14, "office"), ("offer", w(46) - .08, "office"), ("end", w(50) - .14, "office")]
PATH = (SHOTS[7][1], w(26) + .10)            # the dolly along the row ends when the letters turn


def shot_at(t):
    k = max(i for i, s in enumerate(SHOTS) if s[1] <= t + 1e-6)
    return k, SHOTS[k]


def camera(name, t, poses):
    if name == "row":
        u = ease((t - PATH[0]) / (PATH[1] - PATH[0]))
        a, b = ROW_A, ROW_B
        c = V(*[tuple(lerp(np.array(a[k]), np.array(b[k]), u)) for k in ("at", "to")], lerp(a["fov"], b["fov"], u), lerp(a["stop"], b["stop"], u))
        c["at"] = (c["at"][0], c["at"][1], c["at"][2] - .02 * math.sin(math.pi * u))
        c["focus"] = tuple(lerp(poses["p0"][0], np.array([-.162, -.01, .08]), u))
        return c
    c = dict(VIEWS[name])
    if c["focus"] is None:
        c["focus"] = tuple(float(v) for v in FOCUS[name])
    return c


def poses(room, t):
    if room == "dawn":
        return {"phone": bed_pose(t)}
    if room == "gold":
        return {"phone": gold_pose(t)}
    d = {n: stand_pose(n) for n in STANDS}
    if room == "flat":
        d["hero"] = FLAT
    return d


# focus stays where the phone comes to rest in the shot, a little below the middle of the glass
def _rest(n, room, t):
    c, R = poses(room, t)[n]
    return c + R @ np.array([0, -.022, PT / 2])


FOCUS = {}
for _k, (_v, _t, _r) in enumerate(SHOTS):
    _e = SHOTS[_k + 1][1] if _k + 1 < len(SHOTS) else DUR
    if _v not in ("row", "fall"):
        FOCUS[_v] = _rest({"dawn": "phone", "gold": "phone"}.get(_r, "hero"), _r, _e - .02)


def matrices(cam, W=1080, H=1920):
    """world to picture; camera looks along its own +z here"""
    at, to = np.array(cam["at"], float), np.array(cam["to"], float)
    z = (to - at) / np.linalg.norm(to - at)
    x = np.cross(z, [0, 0, 1])
    x /= np.linalg.norm(x)
    y = np.cross(z, x)
    r = math.radians(cam.get("roll", 0))
    x, y = math.cos(r) * x + math.sin(r) * y, math.cos(r) * y - math.sin(r) * x
    f = H / 2 / math.tan(math.radians(cam["fov"]) / 2)
    return at, np.stack([x, y, z]), f


def project(cam, P, W=1080, H=1920):
    at, R, f = matrices(cam, W, H)
    q = (np.atleast_2d(P) - at) @ R.T
    return np.stack([W / 2 + f * q[:, 0] / q[:, 2], H / 2 + f * q[:, 1] / q[:, 2]], 1), q[:, 2]


def coc(cam, d, H=1920):
    """blur diameter in pixels of a point at depth d"""
    F = .024 / 2 / math.tan(math.radians(cam["fov"]) / 2)
    at, R, _ = matrices(cam)
    s = float(((np.array(cam["focus"]) - at) @ R.T)[2])
    return F * F / cam["stop"] / (s - F) * np.abs(d - s) / d / .024 * H


# words on the glass per view (left, top, right, bottom in panel pixels of 900 x 1966); the aim is moved until they sit in the safe band
TEXT = {"hook": (128, 300, 796, 1600), "sender": (102, 330, 798, 1660), "over": (96, 372, 804, 1552), "client": (102, 546, 788, 1628), "rug": (66, 330, 834, 1702), "main": (60, 330, 840, 1600),
        "ticks": (102, 270, 788, 1750), "again": (102, 390, 788, 1670), "call": (102, 372, 788, 1634), "brand": (94, 380, 788, 1400), "offer": (96, 366, 790, 1698), "end": (94, 290, 788, 1800),
        "side": (96, 372, 804, 1552)}


def text_box(view, cam):
    room = next(s[2] for s in SHOTS if s[0] == view)
    k = next(i for i, s in enumerate(SHOTS) if s[0] == view)
    te = (SHOTS[k + 1][1] if k + 1 < len(SHOTS) else DUR) - .04
    p = poses(room, te)
    c, R = p.get("phone") or p["hero"]
    x0, y0, x1, y1 = TEXT[view]
    P = [c + R @ np.array([(u / 900 - .5) * .0706, (.5 - v / 1966) * .1542, PT / 2]) for u in (x0, x1) for v in (y0, y1)]
    q = project(cam, P)[0]
    return np.r_[q.min(0), q.max(0)]


def _aim(view):
    """keeps the place of the camera and turns it; steps back along its line if the words are too large"""
    cam = VIEWS[view] = dict(VIEWS[view])
    full = dict(cam, focus=cam["focus"] or tuple(FOCUS[view]))
    for _ in range(150):
        b = text_box(view, full)
        sz = max((b[2] - b[0]) / 900, (b[3] - b[1]) / 985)
        at, R, f = matrices(full)
        if sz > 1:
            to = np.array(full["to"], float)
            full["at"] = tuple(to + (at - to) * min(1.05, sz ** .7))
            continue
        d = np.linalg.norm(np.array(full["to"]) - at)
        dx, dy = (b[0] + b[2]) / 2 - 540, (b[1] + b[3]) / 2 - 785
        if abs(dx) + abs(dy) < 2:
            break
        full["to"] = tuple(np.array(full["to"]) + (R[0] * dx + R[1] * dy) * d / f * .8)
    cam["at"], cam["to"] = full["at"], full["to"]


for _v in TEXT:
    _aim(_v)


if __name__ == "__main__":
    for k, s in enumerate(SHOTS):
        e = SHOTS[k + 1][1] if k + 1 < len(SHOTS) else DUR
        print(f"{s[0]:8s} {s[1]:6.2f} {e - s[1]:5.2f}s {100 * (e - s[1]) / DUR:4.1f}%")
    for v in TEXT:
        print(v, np.round(text_box(v, dict(VIEWS[v], focus=(0, 0, 0)))).astype(int), "at", np.round(VIEWS[v]["at"], 3), "to", np.round(VIEWS[v]["to"], 3))
