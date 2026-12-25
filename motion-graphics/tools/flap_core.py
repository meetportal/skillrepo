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

# the drum: every module carries the flaps in this order and only ever turns forward
LETTERS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ.'?!-&"
COLOURS = {"r": "red", "a": "amber", "g": "green", "w": "white"}
STATUS = " rgaw"                # a status module ("status": [columns]) has a short drum of painted flaps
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
    spec["theme"] = merge(THEMES[th["base"]], {k: v for k, v in th.items() if k != "base"})
    spec["id"] = rid
    spec.setdefault("vo_at", 0.3)
    spec["board"] = merge({"cols": 9, "rows": 7, "title": ""}, spec.get("board", {}))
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


def solve(spec: dict) -> dict:
    """work backwards from the moment each word must be readable to the release and landing time of every single flap.

    A row step: {"text", "at", "col"|"align", "rate" (flaps per second), "max" (seconds a run may take),
    "how": "together" (default: modules leave together, each stops when it gets there)
           | "sweep" (landings run left to right, `spread` seconds from first to last)
           | "set" (no flaps: the row simply shows this; only inside a cut or before frame 0)}"""
    B = spec["board"]
    cols, rows = B["cols"], B["rows"]
    mods = {(r, c): {"start": " ", "flaps": []} for r in range(rows) for c in range(cols)}
    warn, holds, sets = [], [], []
    seen = {}
    for row in spec["rows"]:
        r = row["row"]
        cur = " " * cols
        steps = sorted(row["steps"], key=lambda s: when(spec, s["at"]))
        busy = [-9.0] * cols
        for k, st in enumerate(steps):
            T = when(spec, st["at"])
            text = pad(st["text"], cols, st.get("col", 0), st.get("align", "left"))
            keep = st.get("only")          # [first, last]: other modules keep what they show
            if keep:
                text = "".join(text[c] if keep[0] <= c <= keep[1] else cur[c] for c in range(cols))
            for c, ch in enumerate(text):
                if ch not in drum(spec, c):
                    raise ValueError(f'row {r} col {c}: "{ch}" is not on that drum ({drum(spec, c)})')
            if st.get("how") == "set":
                sets.append({"row": r, "t": T, "text": text, "from": cur})
                for c in range(cols):
                    if text[c] != cur[c] or not mods[r, c]["flaps"]:
                        mods[r, c].setdefault("sets", []).append((T, text[c]))
                    busy[c] = T
                cur = text
                holds.append({"row": r, "text": text, "at": T, "run": 0.0})
                continue
            rate = st.get("rate", 14.0)
            longest = st.get("max", 1.5)
            n = [steps_between(drum(spec, c), cur[c], text[c]) for c in range(cols)]
            moving = [c for c in range(cols) if n[c]]
            if not moving:
                warn.append(f'row {r} "{st["text"]}" at {T:.2f}: nothing moves')
                continue
            need = max(n[c] for c in moving)
            if need / rate > longest:
                rate = need / longest
            if rate > 19:
                warn.append(f'row {r} "{text.strip()}" at {T:.2f}: {need} flaps in {longest} s is {rate:.0f} a second; a real board does about 20, start from a nearer letter')
            sp = {c: rate * (0.955 + 0.09 * h01("v", r, c)) for c in moving}
            fall = min(0.118, 1.75 / rate)
            if st.get("how") == "sweep":
                spread = st.get("spread", 0.5)
                order = {c: i for i, c in enumerate(moving)}
                lands = {c: T - spread * (1 - order[c] / max(1, len(moving) - 1)) for c in moving}
            else:
                dur = {c: (n[c] - 1) / sp[c] + fall + 0.05 * h01("l", r, c, k) for c in moving}
                t0 = T - max(dur.values())
                lands = {c: t0 + dur[c] for c in moving}
            first = 1e9
            for c in moving:
                dr = drum(spec, c)
                i0 = dr.index(cur[c])
                ts = [lands[c] - (n[c] - 1 - j) / sp[c] for j in range(n[c])]
                first = min(first, ts[0] - fall)
                if ts[0] - fall < busy[c] - 0.02:
                    warn.append(f'row {r} col {c} "{text.strip()}" at {T:.2f}: module still busy, starts {busy[c] - ts[0] + fall:.2f} s too early')
                for j, tl in enumerate(ts):
                    a, b = dr[(i0 + j) % len(dr)], dr[(i0 + j + 1) % len(dr)]
                    mods[r, c]["flaps"].append({"t0": tl - fall, "t1": tl, "a": a, "b": b, "last": j == n[c] - 1})
                busy[c] = ts[-1]
            if first < 0 and k == 0 and T > 0:
                warn.append(f'row {r} "{text.strip()}": run starts before frame 0 (fine if you want it moving in frame 0)')
            holds.append({"row": r, "text": text, "at": max(lands.values()), "run": max(lands.values()) - first, "start": first, "rate": rate, "flaps": sum(n)})
            cur = text
        seen[r] = cur
    for m in mods.values():
        m["flaps"].sort(key=lambda f: f["t0"])
    return {"mods": mods, "holds": holds, "sets": sets, "warn": warn}


def shown(mod: dict, t: float):
    """what one module shows at time t: (letter on the standing top half, letter on the bottom half, flaps in the air)"""
    top = bot = mod["start"]
    ev = [(f["t0"], 1, f) for f in mod["flaps"]] + [(s[0], 0, s) for s in mod.get("sets", [])]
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
            top, bot, air = shown(sol["mods"][r, c], t)
            s += "~" if any(t < a["t1"] for a in air) else top
        out.append(s)
    return out


def check(spec: dict, sol: dict) -> list[str]:
    """rude or wrong words standing still during a run, spelling against the plan, holds too short to read"""
    bad = list(sol["warn"])
    end = spec["duration"]
    prev, since = None, {}
    for f in range(int(end * FPS)):
        rows = board_text(sol, spec, f / FPS)
        for r, s in enumerate(rows):
            words = re.findall(r"[A-Z]+", s)
            for w in words:
                if w in RUDE:
                    k = (r, w)
                    since[k] = since.get(k, 0) + 1
                    if since[k] == 3:
                        bad.append(f'row {r}: "{w}" can be read around {f / FPS:.2f} s')
    by = {}
    for h in sorted(sol["holds"], key=lambda h: h["at"]):
        by.setdefault(h["row"], []).append(h)
    for r, hs in by.items():
        for a, b in zip(hs, hs[1:] + [None]):
            until = end if b is None else b.get("start", b["at"])
            if a["text"].strip() and until - a["at"] < 36 / FPS and not a.get("run") == 0.0:
                bad.append(f'row {r} "{a["text"].strip()}" stands only {(until - a["at"]) * FPS:.0f} frames')
    return bad


def shots(spec: dict, sol: dict) -> list[dict]:
    """shot list in frames; a shot's `from` may be a time or {"land": [row, "TEXT"], "plus": s} for a cut on the clack"""
    out = []
    for s in spec["shots"]:
        a = s["from"]
        if isinstance(a, dict) and "land" in a:
            r, txt = a["land"]
            t = next(h["at"] for h in sol["holds"] if h["row"] == r and h["text"].strip() == txt.strip()) + a.get("plus", 0)
        else:
            t = when(spec, a)
        out.append({**s, "f0": int(round(t * FPS))})
    for a, b in zip(out, out[1:]):
        a["f1"] = b["f0"]
    out[-1]["f1"] = int(round(spec["duration"] * FPS))
    return out
