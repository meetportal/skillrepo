"""Shared facts of the split-flap board: geometry, drum, camera, film spec, solver. numpy only, so Blender and the film step both use it."""
import copy
import json
import math
import pathlib
import re

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "out/flap/cache"
W, H, FPS = 1080, 1920, 30

# metres, board space: x right, z up, the viewer stands at negative y
PW, PH = 0.100, 0.164          # pitch of one module
FW, FL = 0.0850, 0.0640        # flap width and length from the hinge
R0 = 0.0011                    # the flap starts this far from the hinge axis
TH = 0.0011                    # flap thickness
WIN_W, WIN_H = 0.0925, 0.1385  # window in the front sheet
RECESS = 0.0050                # sheet sits this far in front of the hinge plane

# the same mechanism in other proportions; metres for a module of unit 1
CELLS = {
    "classic": dict(PW=0.100, PH=0.164, FW=0.0850, FL=0.0640, WIN_W=0.0925, WIN_H=0.1385, RECESS=0.0050, BAR=0.0105),
    "square": dict(PW=0.100, PH=0.104, FW=0.0910, FL=0.0440, WIN_W=0.0955, WIN_H=0.0945, RECESS=0.0042, BAR=0.0062),
    "tight": dict(PW=0.100, PH=0.100, FW=0.0962, FL=0.0471, WIN_W=0.0978, WIN_H=0.0978, RECESS=0.0026, BAR=0.0),
}
BAR = 0.0105                   # height of the bar between two rows, 0 = none

# the drum: every module carries the flaps in this order and only ever turns forward
LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ.'?!-&"
COLOURS = {"r": "red", "a": "amber", "g": "green", "w": "white"}
STATUS = " rgaw"                # a status module ("status": [columns]) has a short drum of painted flaps
# printed colours, linear; "black" is the bare plastic of the flap
PAINT = {"white": [0.78, 0.77, 0.72], "black": None, "red": [0.50, 0.020, 0.013], "green": [0.022, 0.27, 0.075], "amber": [0.66, 0.29, 0.012], "blue": [0.018, 0.085, 0.40],
         "cream": [0.74, 0.62, 0.42], "orange": [0.62, 0.13, 0.010], "pink": [0.66, 0.19, 0.25], "sky": [0.15, 0.40, 0.64], "grey": [0.16, 0.16, 0.165], "mint": [0.24, 0.56, 0.38]}
CODE = {"r": "red", "g": "green", "a": "amber", "w": "white"}
BLANK = ("L", " ", None, None)
RUDE = {"ASS", "SEX", "FUCK", "SHIT", "CUNT", "COCK", "DICK", "TIT", "TITS", "CUM", "FAG", "NIG", "PISS", "SLUT", "RAPE", "NAZI", "KKK", "HELL", "DAMN", "ANAL", "ANUS", "PORN", "CRAP", "ARSE", "PEE", "POO", "GAY", "DIE", "KILL", "HIV", "GAND", "LUND", "CHUT", "GANDU", "SALE", "KUTTA", "RANDI", "MAAR", "BSDK", "TATTI"}


def h01(*k) -> float:
    """stable random number in 0..1 from any key"""
    x = 2166136261
    for ch in "|".join(map(str, k)):
        x = ((x ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    x = (x * 3266489917) & 0xFFFFFFFF
    return ((x ^ (x >> 16)) & 0xFFFFFFFF) / 4294967296


def use_cell(name: str):
    """switch the proportions of every module; called by load_spec"""
    globals().update(CELLS[name])


def paint(c):
    """a colour name or [r, g, b] as a tuple; None means bare plastic or default ink"""
    if c is None or isinstance(c, str):
        c = PAINT[c] if c else None
    return tuple(float(x) for x in c) if c is not None else None


def cell_centre(col: float, row: float, cols: int, rows: int):
    """board x, z of the hinge of a module; col 0 row 0 is top left; the board centre is the origin"""
    return (col - (cols - 1) / 2) * PW, ((rows - 1) / 2 - row) * PH


def rest_angles(r: int, c: int):
    """how a module's top and bottom flap really sit, degrees; nothing hangs perfectly flat"""
    return 1.6 + 1.7 * h01("t", r, c), 178.6 - 2.2 * h01("b", r, c)


def merge(a: dict, b: dict) -> dict:
    out = copy.deepcopy(a)
    for k, v in b.items():
        out[k] = merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else copy.deepcopy(v)
    return out


# ---------------------------------------------------------------- camera
class Cam:
    """view = {at:[col,row], across, fov, az, el, roll, px:[x,y], ap, focus:[col,row,out]}

    across: how many module pitches fill the 1080 px width at the target; px: where the target sits in the frame
    (done with lens shift, so verticals stay straight); ap: aperture in millimetres; az + means the camera stands to
    the right; el - means it looks up from below."""

    def __init__(self, v: dict, cols: int, rows: int, over: float = 1.0, scale: float = 1.0, move: dict | None = None):
        m = move or {}
        self.over, self.scale = over, scale
        f = (H / 2) / math.tan(math.radians(v.get("fov", 34)) / 2)
        az, el, roll = (math.radians(v.get(k, 0) + m.get(k, 0)) for k in ("az", "el", "roll"))
        dist = v["across"] * PW * f / W
        tx, tz = cell_centre(v["at"][0] + m.get("col", 0), v["at"][1] + m.get("row", 0), cols, rows)
        target = np.array([tx, -v.get("out", 0.0), tz])
        fwd = -np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
        right = np.array([math.cos(az), math.sin(az), 0.0])
        up = np.cross(right, fwd)
        right, up = right * math.cos(roll) + up * math.sin(roll), up * math.cos(roll) - right * math.sin(roll)
        self.pos = target - fwd * dist + right * m.get("x", 0) + up * m.get("y", 0) + fwd * m.get("in", 0) * dist
        self.R = np.stack([right, -up, fwd])
        f *= m.get("zoom", 1.0)
        self.f = f * scale
        px = v.get("px", [W / 2, H / 2])
        self.w, self.h = int(round(W * over * scale / 2)) * 2, int(round(H * over * scale / 2)) * 2
        self.cx = self.w / 2 + (px[0] - W / 2 + m.get("sx", 0)) * scale
        self.cy = self.h / 2 + (px[1] - H / 2 + m.get("sy", 0)) * scale
        self.dist = dist
        self.ap = v.get("ap", 6.0) / 1000
        fo = v.get("focus")
        if fo:
            fx, fz = cell_centre(fo[0], fo[1], cols, rows)
            self.zf = float((self.R @ (np.array([fx, -(fo[2] if len(fo) > 2 else 0) / 1000, fz]) - self.pos))[2])
        else:
            self.zf = dist

    def project(self, p):
        q = (np.asarray(p, float) - self.pos) @ self.R.T
        z = q[..., 2]
        return np.stack([self.cx + self.f * q[..., 0] / z, self.cy + self.f * q[..., 1] / z], -1), z

    def coc(self, z):
        """radius of the blur disc in pixels for a point at depth z"""
        return 0.5 * self.ap * self.f * np.abs(1 / self.zf - 1 / np.asarray(z))

    def out_frame(self):
        """offset of the 1080x1920 window inside this (overscanned) picture"""
        return (self.w - W * self.scale) / 2, (self.h - H * self.scale) / 2


# ---------------------------------------------------------------- spec
def load_spec(rid: str) -> dict:
    base = ROOT / "reels" / rid
    spec = json.loads((base / "film.json").read_text())
    from flap_themes import THEMES
    th = spec.get("theme", "night-airport")
    if isinstance(th, str):
        th = {"base": th}
    spec["theme"] = merge(THEMES[th["base"]], {k: v for k, v in th.items() if k not in ("base", "lights+")})
    spec["theme"]["lights"] = spec["theme"].get("lights", []) + th.get("lights+", [])
    spec["id"] = rid
    spec.setdefault("vo_at", 0.3)
    spec["board"] = merge({"cols": 9, "rows": 7, "title": "", "cell": "classic", "unit": 1.0, "drum": "short"}, spec.get("board", {}))
    use_cell(spec["board"]["cell"])
    if spec["board"].get("bars") is False:                # nothing between the rows: big letters run through
        globals()["BAR"] = 0.0
    for name, v in list(spec["views"].items()):
        if "like" in v:
            spec["views"][name] = merge(spec["views"][v["like"]], {k: x for k, x in v.items() if k != "like"})
    wp = ROOT / "studio/public/vo" / rid / "words.json"
    spec["words"] = json.loads(wp.read_text()) if wp.exists() else []
    return spec


def when(spec: dict, at) -> float:
    """seconds in the film: a number, {"word": i, "end": true, "plus": s} or {"line": i, "plus": s}"""
    if isinstance(at, (int, float)):
        return float(at)
    if "word" in at:
        w = spec["words"][at["word"]]
        return w["end" if at.get("end") else "start"] + spec["vo_at"] + at.get("plus", 0)
    if "line" in at:
        ws = [w for w in spec["words"] if w["line"] == at["line"]]
        return (ws[-1]["end"] if at.get("end") else ws[0]["start"]) + spec["vo_at"] + at.get("plus", 0)
    raise ValueError(f"cannot read time {at}")


# ---------------------------------------------------------------- one flap
def fall_curve(fall: float):
    """angle of one flap (degrees) against time since release: a rod tipping over a hinge, pushed by the drum, then a small bounce"""
    n = 4000
    dt = 0.0001
    th, om, out = math.radians(2.0), 9.0, []
    g = 330.0
    for _ in range(n):
        out.append(th)
        om += (g * math.sin(th) - 2.2 * om) * dt
        th += om * dt
        if th >= math.radians(178):
            break
    a = np.degrees(np.array(out))
    return np.linspace(0, fall, len(a)), a


_T, _A = fall_curve(1.0)


def flap_angle(t, fall: float, land_top: float = 178.0, bounce: float = 9.0):
    """t seconds since release; before 0 the flap stands, after `fall` it bounces twice and rests"""
    t = np.asarray(t, float)
    a = np.interp(t / fall, _T, _A)
    s = t - fall
    b1, b2 = 0.060, 0.038
    y = np.where((s > 0) & (s < b1), bounce * 4 * (s / b1) * (1 - s / b1), 0)
    y = np.where((s >= b1) & (s < b1 + b2), bounce * 0.3 * 4 * ((s - b1) / b2) * (1 - (s - b1) / b2), y)
    return np.where(s > 0, land_top - y, np.minimum(a, land_top))


SETTLE = 0.105


# ---------------------------------------------------------------- camera paths and light over time
def ease(p, kind="inout"):
    p = min(max(p, 0.0), 1.0)
    if kind == "soft":                                   # leaves and arrives gently, steady in between
        return p * p * (3 - 2 * p)
    return {"linear": p, "out": 1 - (1 - p) ** 3, "in": p ** 2.2}.get(kind, p * p * p * (p * (6 * p - 15) + 10))


NUMS = ("across", "fov", "az", "el", "roll", "ap", "out")


def path_view(v: dict, s: float) -> dict:
    """the camera of a path view at s (0..1): a plain view, smooth through all its places"""
    P = v["path"]
    n = len(P) - 1
    pos = [p.get("s", i / n) for i, p in enumerate(P)]
    base = {k: x for k, x in v.items() if k != "path"}

    def val(p, k):
        x = p.get(k, v.get(k, {"fov": 34, "ap": 6.0, "px": [W / 2, H / 2]}.get(k, 0.0)))
        if k == "across":
            return np.log(np.array([x], float))
        if k == "focus":
            x = list(p.get("focus", v.get("focus", p["at"])))
            return np.array((x + [0.0])[:3], float)
        return np.atleast_1d(np.array(x, float))

    def at(k):
        y = [val(p, k) for p in P]
        if n == 1:
            q = (s - pos[0]) / (pos[1] - pos[0])
            return y[0] * (1 - q) + y[1] * q
        d = [(y[i + 1] - y[i]) / (pos[i + 1] - pos[i]) for i in range(n)]
        m = [d[0]] + [(d[i - 1] + d[i]) / 2 for i in range(1, n)] + [d[-1]]
        i = int(np.clip(np.searchsorted(pos, s, "right") - 1, 0, n - 1))
        h = pos[i + 1] - pos[i]
        q = (s - pos[i]) / h
        return (2 * q ** 3 - 3 * q ** 2 + 1) * y[i] + (q ** 3 - 2 * q ** 2 + q) * h * m[i] + (-2 * q ** 3 + 3 * q ** 2) * y[i + 1] + (q ** 3 - q ** 2) * h * m[i + 1]
    out = dict(base)
    for k in NUMS:
        out[k] = float(np.exp(at(k)[0]) if k == "across" else at(k)[0])
    for k in ("at", "px", "focus"):
        out[k] = [float(x) for x in at(k)]
    return out


def ride(shot: dict, v: dict, t: float) -> float:
    """where on its path the camera of a shot is at time t"""
    a, b = shot.get("ride", [0, 1])
    p = (t - shot["f0"] / FPS) / max(1e-6, (shot["f1"] - 1 - shot["f0"]) / FPS)
    return a + (b - a) * ease(p, shot.get("ease", v.get("ease", "inout")))


FAIL = ((0.0, 1.0), (0.10, 0.42), (0.26, 0.72), (0.45, 0.22), (0.68, 0.36), (1.0, 0.0))


def light_at(spec: dict, t: float) -> dict:
    """strength (r, g, b) of every named lamp at time t; lamps never named stay at 1"""
    out = {}
    for e in sorted(spec.get("light", []), key=lambda e: when(spec, e["at"])):
        t0 = when(spec, e["at"])
        todo = dict(e.get("set", {}))
        if "lamp" in e:
            todo[e["lamp"]] = e.get("to", 0.0)
        for name, x in todo.items():
            goal = np.ones(3) * np.array(x, float)
            old = out.get(name, np.ones(3))
            how, secs = e.get("how", "fade"), e.get("secs", 0.0 if e.get("how") == "snap" else 0.5)
            if t < t0 and t0 > 0:
                out.setdefault(name, old)
                continue
            p = 1.0 if secs <= 0 or t0 <= 0 else (t - t0) / secs
            if how == "fail" and p < 1:
                k = float(np.interp(p, [q[0] for q in FAIL], [q[1] for q in FAIL]))
                out[name] = goal + (old - goal) * k
            else:
                out[name] = old + (goal - old) * ease(p, "soft")
    return out


# ---------------------------------------------------------------- solver
def pad(text: str, cols: int, col: int = 0, align: str = "left") -> str:
    if align == "center":
        col = (cols - len(text)) // 2
    if align == "right":
        col = cols - len(text)
    if col + len(text) > cols:
        raise ValueError(f'"{text}" needs {col + len(text)} modules, the board has {cols}')
    return (" " * col + text).ljust(cols)


def drum(spec: dict, c: int) -> str:
    return STATUS if c in spec["board"].get("status", []) else LETTERS


def steps_between(d: str, a: str, b: str) -> int:
    return (d.index(b) - d.index(a)) % len(d)


def events(spec: dict) -> list[dict]:
    """`show` and the older `rows` as one list in order of time"""
    out = [dict(e) for e in spec.get("show", [])]
    for row in spec.get("rows", []):
        for st in row["steps"]:
            e = {"row": row["row"], **{k: row[k] for k in ("ink", "paper") if k in row}, **st}
            out.append(e)
    for i, e in enumerate(out):
        e["t"], e["i"] = when(spec, e["at"]), i
    return sorted(out, key=lambda e: (e["t"], e.get("how") == "set" and -1 or 0, e["i"]))


def wave_order(wave, cells, spec, seed) -> dict:
    """0 (first) to 1 (last) for every module"""
    P = {k: np.array([k[1] * PW, k[0] * PH]) for k in cells}
    A = np.array(list(P.values()))
    lo, hi = A.min(0), A.max(0)
    mid = (lo + hi) / 2
    if isinstance(wave, dict):
        c = np.array([wave["point"][0] * PW, wave["point"][1] * PH])
        d = {k: np.linalg.norm(p - c) for k, p in P.items()}
    else:
        d = {k: {"left": p[0], "right": -p[0], "top": p[1], "bottom": -p[1], "centre": np.linalg.norm(p - mid), "center": np.linalg.norm(p - mid), "edges": -np.linalg.norm(p - mid),
                 "diagonal": p[0] + p[1] * 0.8, "random": h01("wv", seed, *k), "together": 0.0}[wave] for k, p in P.items()}
    v = np.array(list(d.values()))
    r = max(v.max() - v.min(), 1e-9)
    return {k: float((x - v.min()) / r) for k, x in d.items()}


def solve(spec: dict) -> dict:
    """work backwards from the moment each thing must be readable to the release and landing time of every single flap (see SKILL.md, `show`)"""
    B = spec["board"]
    cols, rows = B["cols"], B["rows"]
    mods = {(r, c): {"start": 0, "flaps": [], "sets": []} for r in range(rows) for c in range(cols)}
    faces, ids, pics = [BLANK], {BLANK: 0}, []
    warn, holds = [], []
    cur = {k: 0 for k in mods}
    busy = {k: -9.0 for k in mods}
    owner = {k: None for k in mods}

    def fid(f):
        if f not in ids:
            ids[f] = len(faces)
            faces.append(f)
        return ids[f]

    def letter(ch, c, ink=None, paper=None, font=None):
        if c in B.get("status", []):
            if ch not in STATUS:
                raise ValueError(f'col {c}: "{ch}" is not on that drum ({STATUS})')
            return fid(("C", paint(CODE[ch]))) if ch != " " else 0
        if ch not in LETTERS:
            raise ValueError(f'"{ch}" is not on the drum ({LETTERS})')
        if ch == " " and paper is None:
            return 0
        return fid(("L", ch, ink, paper) + ((font,) if font else ()))

    beat = spec.get("beat")
    for k, e in enumerate(events(spec)):
        T, how = e["t"], e.get("how")
        ink, paper = paint(e.get("ink")), paint(e.get("paper"))
        area = e.get("area", [0, 0, cols, rows])
        if area[0] < 0 or area[1] < 0 or area[0] + area[2] > cols or area[1] + area[3] > rows:
            raise ValueError(f"area {area} does not fit on {cols} x {rows}")
        inside = [(r, c) for r in range(area[1], area[1] + area[3]) for c in range(area[0], area[0] + area[2])]
        kind = next((x for x in ("text", "big", "picture", "fill") if x in e), None)
        if kind == "text":
            r = e["row"]
            text = pad(e["text"], cols, e.get("col", 0), e.get("align", "left"))
            only = e.get("only") or ([area[0], area[0] + area[2] - 1] if "area" in e else [0, cols - 1])
            c0 = len(text) - len(text.lstrip()) if text.strip() else 0
            c1 = len(text.rstrip())
            todo = {(r, c): letter(text[c], c, ink, paper if c0 <= c < c1 or e.get("strip") else None, e.get("font")) for c in range(only[0], only[1] + 1)}
            label = text.strip()
        elif kind == "fill":
            f = paint(e["fill"])
            todo = {q: fid(("C", f)) if f else 0 for q in inside}
            label = f'({e["fill"] if isinstance(e["fill"], str) else "colour"})'
        elif kind in ("big", "picture"):
            pics.append({"kind": kind, "name": e[kind], "area": area, "ink": ink, "paper": paper, "colours": e.get("colours", {}), "fit": e.get("fit", "contain" if kind == "picture" else "fill"),
                         "pixel": bool(e.get("pixel")), "font": e.get("font"), "size": e.get("size", 0.86)})
            todo = {q: fid(("P", len(pics) - 1, q[1] - area[0], q[0] - area[1])) for q in inside}
            label = e["big"] if kind == "big" else f'<{e["picture"]}>'
        else:
            raise ValueError(f"nothing to show at {T}: needs text, big, picture or fill")
        hold = {"kind": kind, "text": text if kind == "text" else label, "label": label, "row": e.get("row", area[1]), "area": [min(q[1] for q in todo), min(q[0] for q in todo), 0, 0], "at": T, "run": 0.0, "id": len(holds), "cells": list(todo)}
        hold["area"][2:] = max(q[1] for q in todo) - hold["area"][0] + 1, max(q[0] for q in todo) - hold["area"][1] + 1
        for q in todo:
            owner[q] = hold["id"]
        if how == "set" or (T <= 0 and how is None):
            for q, f in todo.items():
                mods[q]["sets"].append((T, f))
                cur[q], busy[q] = f, T
            holds.append(hold)
            continue
        moving = [q for q, f in todo.items() if f != cur[q] or e.get("churn")]
        if not moving:
            warn.append(f"{label} at {T:.2f}: nothing moves")
            holds.append(hold)
            continue
        rate = e.get("rate", B.get("rate", 14.0))
        lands, seqs = {}, {}
        chars = lambda q: faces[cur[q]][1] if faces[cur[q]][0] == "L" else None  # noqa: E731
        old = B["drum"] == "alphabet" and kind == "text" and paper is None and all(faces[cur[q]][0] == "L" or q[1] in B.get("status", []) for q in moving)
        if old:
            code = {("C", paint(v)): x for x, v in CODE.items()}
            dr = {q: drum(spec, q[1]) for q in moving}
            now = {q: code.get(faces[cur[q]], chars(q)) for q in moving}
            goal = {q: text[q[1]] for q in moving}
            n = {q: steps_between(dr[q], now[q], goal[q]) or len(dr[q]) for q in moving}
            need, longest = max(n.values()), e.get("max", 1.5)
            if need / rate > longest:
                rate = need / longest
            if rate > 19:
                warn.append(f'"{label}" at {T:.2f}: {need} flaps in {longest} s is {rate:.0f} a second; a real board does about 20, start from a nearer letter')
            for q in moving:
                i0 = dr[q].index(now[q])
                seqs[q] = [letter(dr[q][(i0 + j) % len(dr[q])], q[1], ink) for j in range(1, n[q])] + [todo[q]]
        fall = min(0.118, 1.75 / rate)
        text_like = kind == "text"
        wave = e.get("wave", "left" if text_like else "centre")
        spread = e.get("spread", {"sweep": 0.5}.get(how, 0.07 * max(0, len(moving) - 1) if text_like else 0.55))
        order = wave_order(wave, moving, spec, k)
        jit = 0.0 if beat else 0.10 if len(moving) > 30 else 0.05
        lag = {q: spread * (1 - order[q]) + (jit * spread + 0.012) * h01("lag", k, *q) * (order[q] < 0.999) for q in moving}
        if min(lag.values()) > 0:
            m0 = min(lag.values())
            lag = {q: x - m0 for q, x in lag.items()}
        grid = None
        if beat and when(spec, beat.get("from", 0)) <= T <= when(spec, beat.get("to", 1e9)):
            G = 60 / beat["bpm"] / beat.get("grid", 4)
            grid = min((G * d for d in (0.5, 1, 2) if G * d >= 0.052), key=lambda x: abs(1 / x - rate))      # spacing of the flaps inside a run
            rate = 1 / grid
            fall = min(0.118, 1.75 / rate)
            lag = {q: round(x / G) * G for q, x in lag.items()}
        if old and not grid:
            sp = {q: rate * (0.955 + 0.09 * h01("v", *q)) for q in moving}
            if how != "sweep":
                dur = {q: (n[q] - 1) / sp[q] + fall + 0.05 * h01("l", *q, k) for q in moving}
                t0 = T - max(dur.values())
                lands = {q: t0 + dur[q] for q in moving}
            else:
                lands = {q: T - lag[q] for q in moving}
        else:
            sp = {q: rate for q in moving}
            lands = {q: T - lag[q] for q in moving}
            if not old:
                base = e.get("flips") or (4 if text_like else 3)
                together = e.get("leave", "together" if text_like else "wave") == "together"
                t_go = min(lands.values()) - (base - 1) / rate
                via = e.get("via", "blank")
                for q in moving:
                    m = base if together else max(1, base + (0 if e.get("flips") or grid else int(h01("n", k, *q) * 2.99) - 1))
                    if together:
                        m = int(round((lands[q] - t_go) * rate)) + 1
                    seqs[q] = [between(via, k, q, j, fid) for j in range(m - 1)] + [todo[q]]
        first, count = 1e9, 0
        stick = e.get("stick")
        for q in moving:
            seq = seqs[q]
            hold_s = stick.get("secs", 0.7) if stick and q == (stick.get("row", e.get("row", 0)), stick["col"]) else 0.0
            if hold_s:
                lands[q] = T
            while len(seq) > 1 and lands[q] - hold_s - (len(seq) - 1) / sp[q] - fall < busy[q] - 0.02 and not old:
                seq = seq[1:]                             # not enough time since the last landing: fewer flaps
            ts = [lands[q] - (len(seq) - 1 - j) / sp[q] for j in range(len(seq))]
            if hold_s:
                ts = [t - hold_s for t in ts[:-1]] + [T]
            start = ts[0] - fall - (hold_s if len(ts) == 1 else 0)
            first = min(first, start)
            if start < busy[q] - 0.02:
                warn.append(f'row {q[0]} col {q[1]} "{label}" at {T:.2f}: module still busy, starts {busy[q] - start:.2f} s too early')
            a = cur[q]
            for j, (tl, b) in enumerate(zip(ts, seq)):
                last = j == len(ts) - 1
                hs = hold_s if last else 0.0
                mods[q]["flaps"].append({"t0": tl - fall - hs, "t1": tl, "a": a, "b": b, "last": last, "hold": hs, "beat": grid is not None and last})
                a = b
            busy[q], cur[q] = ts[-1], todo[q]
            count += len(ts)
        hold |= {"at": max(max(lands.values()), T if stick else -9), "start": first, "rate": rate, "flaps": count}
        hold["run"] = hold["at"] - first
        if text_like and e.get("hold_check", True) and first < 0 < T:
            warn.append(f'"{label}": run starts before frame 0 (fine if you want it moving in frame 0)')
        holds.append(hold)
    for m in mods.values():
        m["flaps"].sort(key=lambda f: f["t0"])
    for i, h in enumerate(holds):                         # until when each thing stands complete
        cells = set(h["cells"])
        h["until"] = spec["duration"]
        for o in sorted(holds[i + 1:], key=lambda o: o.get("start", o["at"])):
            if cells & set(o["cells"]) and o["at"] >= h["at"]:
                h["until"] = o.get("start", o["at"])
                break
    return {"mods": mods, "holds": holds, "faces": faces, "pics": pics, "warn": warn, "cols": cols, "rows": rows}


def between(via, k, q, j, fid):
    """what a flap between the old and the new picture carries: nothing by default, so no accidental word can appear"""
    if isinstance(via, list):
        via = via[int(h01("vl", k, *q, j) * len(via))]
    if via == "blank" or via == "black":
        return 0
    if via == "letters":                                  # consonants only: they never make a word
        return fid(("L", "BCDFGHKLMNPRSTVWXZ"[int(h01("vc", k, *q, j) * 18)], None, None))
    if via in ("colour", "color"):
        via = ("red", "amber", "cream", "blue", "green", "orange")[int(h01("vp", k, *q, j) * 6)]
    return fid(("C", paint(via))) if paint(via) else 0


def flat(sol: dict) -> dict:
    """the whole plan as arrays for the ray caster: per module a list of happenings in time (kind 0 = set, 1 = flap)"""
    n = sol["cols"] * sol["rows"]
    at, rows = np.zeros(n + 1, np.int64), []
    for i in range(n):
        m = sol["mods"][i // sol["cols"], i % sol["cols"]]
        ev = [(f["t0"], f["t1"], f["hold"], 1, f["a"], f["b"]) for f in m["flaps"]] + [(s[0], s[0], 0.0, 0, s[1], s[1]) for s in m["sets"]]
        ev.sort(key=lambda e: (e[0], e[3]))
        rows += ev
        at[i + 1] = len(rows)
    a = np.array(rows, np.float64).reshape(-1, 6)
    return {"at": at, "t0": a[:, 0].copy(), "t1": a[:, 1].copy(), "hold": a[:, 2].copy(), "kind": a[:, 3].astype(np.int64), "a": a[:, 4].astype(np.int64), "b": a[:, 5].astype(np.int64)}


def shown(mod: dict, t: float):
    """what one module shows at time t: (face on the standing top half, face on the bottom half, flaps in the air)"""
    top = bot = mod["start"]
    ev = [(f["t0"], 1, f) for f in mod["flaps"]] + [(s[0], 0, s) for s in mod["sets"]]
    air = []
    for t0, kind, e in sorted(ev, key=lambda x: (x[0], x[1])):
        if kind == 0:
            if t >= t0 - 1e-6:
                top = bot = e[1]
                air = []
        elif t >= t0:
            top = e["b"]
            if t >= e["t1"] + SETTLE:
                bot = e["b"]
            else:
                air.append(e)
    return top, bot, air


def board_text(sol: dict, spec: dict, t: float):
    B = spec["board"]
    out = []
    for r in range(B["rows"]):
        s = ""
        for c in range(B["cols"]):
            top, _, air = shown(sol["mods"][r, c], t)
            f = sol["faces"][top]
            s += "~" if any(t < a["t1"] for a in air) else f[1] if f[0] == "L" else " "
        out.append(s)
    return out


def check(spec: dict, sol: dict) -> list[str]:
    """rude words standing still during a run"""
    bad = list(sol["warn"])
    if not any(h["kind"] == "text" for h in sol["holds"]) or spec["board"]["cols"] * spec["board"]["rows"] > 400:
        return bad
    since = {}
    for f in range(int(spec["duration"] * FPS)):
        for r, s in enumerate(board_text(sol, spec, f / FPS)):
            for w in re.findall(r"[A-Z]+", s):
                if w in RUDE:
                    since[r, w] = since.get((r, w), 0) + 1
                    if since[r, w] == 3:
                        bad.append(f'row {r}: "{w}" can be read around {f / FPS:.2f} s')
    return bad


def shots(spec: dict, sol: dict) -> list[dict]:
    """shot list in frames; a shot's `from` may be a time, {"land": [row, "TEXT"], "plus": s} or {"land": "BIG WORD or picture name"} for a cut on the clack"""
    out = []
    for s in spec["shots"]:
        a = s["from"]
        if isinstance(a, dict) and "land" in a:
            q = a["land"]
            r, txt = q if isinstance(q, list) else (None, q)
            hit = [h["at"] for h in sol["holds"] if h["label"].strip("<>") == txt.strip() and (r is None or h["row"] == r) and h["at"] > 0]
            if not hit:
                raise ValueError(f"no landing of {q}")
            t = hit[min(a.get("nth", 0), len(hit) - 1)] + a.get("plus", 0)
        else:
            t = when(spec, a)
        out.append({**s, "f0": int(round(t * FPS))})
    for a, b in zip(out, out[1:]):
        a["f1"] = b["f0"]
    out[-1]["f1"] = int(round(spec["duration"] * FPS))
    for a in out:
        if a["f1"] <= a["f0"]:
            raise ValueError(f'shot "{a["view"]}" at frame {a["f0"]} has no length')
    return out
