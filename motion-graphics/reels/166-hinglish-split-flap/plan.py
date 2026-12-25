"""The plan of reel 166: theme, light states, cameras (real metres, board centre at 0, 0, 3.25)."""
THEME = {
    "frame": {"color": [0.020, 0.015, 0.012], "rough": 0.36, "metal": 0.0, "dust": 0.3},
    "flap": {"color": [0.0135, 0.0125, 0.0120], "ink": [0.84, 0.74, 0.56], "rough": 0.46, "font": "league-gothic-400", "cap": 0.875, "wear": 0.5, "stretch": 1.25, "widest": 0.88},
    "grade": {"exposure": -2.45, "temp": 0.0, "contrast": 1.12, "sat": 1.02, "black": 0.001, "grain": 0.010, "vignette": 0.22},
}
RED, GREEN, CREAM = [0.98, 0.022, 0.008], [0.62, 0.86, 0.05], [0.84, 0.74, 0.56]
NAMES = {f"name{i}": 1 for i in range(12)}
BULBS = {f"bulb{i}": 1 for i in range(3)}
BASE = {"always": 1, "key": .85, "house": .50, "lens": .8, "strip_w": .8, **BULBS, "dome_r": 0.03, "dome_g": 0.03}
BAD = {"always": 1, "key": 0.16, "bulb0": .12, "bulb1": .12, "bulb2": .12, "dome_r": 1, "red": .8}
GOOD = {"always": 1, "key": .62, "house": 0.20, "lens": 1, **BULBS, "clap": 1, "dome_g": 1, "green": .85, "gold": .55, **NAMES}
HUSH = {"always": 1, "key": .46, "house": 0.05, "lens": .25, "strip_w": .16, "bulb0": .22, "bulb1": .22, "bulb2": .22, "dome_r": 0.03, "dome_g": 0.03}
LIGHTS = {"base": BASE, "bad": BAD, "good": GOOD, "hush": HUSH}
B = (0, -0.05, 3.25)
VIEWS = {
    # name: camera
    "hook": {"pos": (-0.30, -4.95, 0.98), "to": B, "fov": 70, "px": [540, 600]},
    "hall": {"pos": (-2.9, -13.6, 3.3), "to": (0, -1, 3.0), "fov": 40, "px": [540, 760]},
    "push": {"pos": (0.9, -6.9, 2.0), "to": B, "fov": 48.5, "px": [532, 700]},
    "rake_r": {"pos": (4.7, -4.1, 2.35), "to": (-0.05, 0, 3.2), "fov": 42, "px": [505, 760], "focus": (0.2, 0, 3.25), "ap": 40},
    "macro": {"pos": (2.0, -2.0, 2.80), "to": (0.60, -0.1, 3.28), "fov": 42, "px": [540, 860], "focus": (0.6, -0.15, 3.25), "ap": 45},
    "slam": {"pos": (-0.55, -6.5, 1.55), "to": B, "fov": 50.5, "px": [548, 760]},
    "seats": {"pos": (-1.9, -1.2, 2.3), "to": (1.0, -9.0, 1.9), "fov": 58, "px": [540, 900], "focus": (1.5, -8, 1)},
    "rake_l": {"pos": (-4.4, -4.6, 3.6), "to": (0.0, 0, 3.2), "fov": 42, "px": [598, 800], "focus": (-0.4, 0, 3.25), "ap": 40},
    "crane": {"pos": (1.4, -7.4, 7.0), "to": (0, 0, 3.1), "fov": 40, "px": [520, 640]},
    "over_cam": {"pos": (4.3, -10.6, 2.25), "to": B, "fov": 31, "px": [500, 640]},
    "fact": {"pos": (0.15, -7.3, 0.85), "to": B, "fov": 45.5, "px": [540, 760]},
    "dome": {"pos": (2.15, -5.0, 1.72), "to": (0.0, -0.1, 3.2), "fov": 55, "px": [540, 640]},
    "track_a": {"pos": (-2.6, -2.6, 2.75), "to": (-1.05, 0, 3.25), "fov": 44, "px": [540, 780], "focus": (-1.1, 0, 3.25), "ap": 40},
    "track_b": {"pos": (0.9, -4.6, 2.75), "to": (-0.3, 0, 3.25), "fov": 60, "px": [540, 780], "focus": (0, 0, 3.25), "ap": 40},
    "under": {"pos": (-1.25, -2.9, 1.25), "to": (0.0, 0, 3.2), "fov": 62, "px": [540, 760], "focus": (0, -0.1, 3.2)},
    "sign": {"pos": (1.9, -5.0, 1.15), "to": (0, -0.1, 2.75), "fov": 57, "px": [515, 760], "focus": (0, -0.1, 2.3)},
    "end": {"pos": (0.6, -8.3, 2.2), "to": (0, -0.1, 3.0), "fov": 42, "px": [540, 700]},
    "end_b": {"pos": (-0.5, -11.8, 2.9), "to": (0, -0.1, 2.75), "fov": 38, "px": [540, 760]},
}


# ================================================================ the film, in frames
import json
import math
import pathlib

import numpy as np

COLS, FPS, N = 5, 30, 867
VO_AT = 0.20
_w = pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo/166-hinglish-split-flap/words.json"
WORDS = json.loads(_w.read_text())


def w(i, end=False):
    return round((WORDS[i]["end" if end else "start"] + VO_AT) * FPS)


F = {"myth0": w(0), "fact0": w(2), "copy": w(10), "myth1": w(13), "agla": w(14), "inbox": w(16), "list": w(21), "myth2": w(25), "fact": w(27), "alag": w(34),
     "dheere1": w(36), "dheere2": w(37), "warm": w(38), "phir": w(39), "reply": w(42), "brand": w(43), "free": w(50), "paise": w(54), "kaam": w(57)}

S0 = {}


SHOTS = [
    {"id": "a_hook", "f0": 0, "view": "hook", "what": "the game: SPAM? over the two desks, the domes light on their words", "zoom": (1.0, 1.035), "movers": ["boom"]},
    {"id": "b_push", "f0": 46, "path": ["hall", "push"], "what": "real move: over the empty seats, down to the board", "ease": "inout"},
    {"id": "c_copy", "f0": F["copy"] - 24, "view": "rake_r", "what": "COPY? runs in, seen from the wings", "zoom": (1.0, 1.05), "kick": 2, "movers": []},
    {"id": "d_hang", "f0": F["copy"] + 36, "view": "macro", "what": "signature: one flap hangs, the microphone comes to listen", "zoom": (1.0, 1.06), "movers": ["boom"]},
    {"id": "e_myth", "f0": F["myth1"] - 8, "view": "slam", "what": "it falls: MYTH, red slam, the microphone jumps", "zoom": (1.09, 1.0), "zoom_f": (0, 16), "kick": 7, "movers": ["boom"]},
    {"id": "f_seats", "f0": F["myth1"] + 40, "view": "seats", "what": "reverse: nobody claps; the light comes back", "zoom": (1.0, 1.04), "movers": []},
    {"id": "g_inbox", "f0": F["inbox"] - 10, "view": "rake_l", "what": "INBOX from the left", "zoom": (1.0, 1.05), "kick": 2, "movers": ["boom"]},
    {"id": "h_list", "f0": F["list"] - 13, "view": "crane", "what": "LIST? from the lighting grid", "zoom": (1.0, 1.05), "kick": 2, "movers": ["boom"]},
    {"id": "i_myth", "f0": F["list"] + 37, "view": "over_cam", "what": "MYTH letter by letter over the studio camera, which jumps", "zoom": (1.0, 1.05), "kick": 5, "movers": ["boom", "tvcam"]},
    {"id": "j_fact", "f0": F["myth2"] + 37, "view": "fact", "what": "FACT: the lights open green and gold", "zoom": (1.0, 1.05), "kick": 4, "movers": ["boom"]},
    {"id": "k_alag", "f0": F["fact"] + 43, "view": "dome", "what": "ALAG over the green dome", "zoom": (1.0, 1.05), "kick": 2, "movers": ["boom"]},
    {"id": "l_warm", "f0": F["alag"] + 37, "path": ["track_a", "track_b"], "what": "real move along the row: one slow flap for every word", "ease": "inout", "secs": (0, 32)},
    {"id": "m_wait", "f0": F["warm"] + 36, "view": "hall", "what": "the hall goes dim, the drum slows, the microphone comes back", "zoom": (1.0, 1.12), "kick": 1, "movers": ["boom"]},
    {"id": "n_reply", "f0": F["reply"] - 8, "view": "slam", "what": "REPLY: the last flap falls, light, applause sign, letters rain", "zoom": (1.0, 1.05), "kick": 5, "movers": ["boom", "env"]},
    {"id": "o_name", "f0": F["brand"] - 3, "view": "sign", "what": "the name lights letter by letter", "zoom": (1.0, 1.07), "movers": ["boom", "env"]},
    {"id": "p_run", "f0": F["free"] - 32, "view": "under", "what": "the board runs to the offer", "zoom": (1.05, 1.0), "movers": ["env"]},
    {"id": "q_free", "f0": F["free"] - 9, "view": "end", "what": "FREE!", "zoom": (1.0, 1.0), "kick": 4, "movers": ["boom", "env", "card"], "hand": 0.4},
    {"id": "r_end", "f0": F["free"] + 27, "path": ["end", "end_b"], "what": "real move: the crane pulls back, the pay card pops up, letters keep falling", "ease": "inout"},
]
for _a, _b in zip(SHOTS, SHOTS[1:] + [{"f0": N}]):
    _a["f1"] = _b["f0"]


S0 = {s["id"]: s["f0"] for s in SHOTS}


def shot_of(f):
    return next(s for s in reversed(SHOTS) if s["f0"] <= f)


# ---------------------------------------------------------------- flaps
ABC = " ABCDEFGHIJKLMNOPQRSTUVWXYZ.'?!-&"
INK = {"cream": None, "red": RED, "green": GREEN}
# to: the word; ink; cut: frame of a cut where the drums stand `n` letters before it; land: landing frame per module (or one number);
# rate: flaps a second at the end of the run; slow: how much longer the last gaps get; stick: module whose last flap hangs, from which frame
RUNS = [
    {"to": "SPAM?", "ink": "cream", "cut": -30, "n": [0, 0, 0, 0, 1], "land": 3, "rate": 13},
    {"to": "COPY?", "ink": "cream", "cut": S0["c_copy"], "n": [8, 9, 10, 11, 4], "land": [F["copy"] - 5, F["copy"] - 3, F["copy"] - 2, F["copy"], F["copy"] - 8], "rate": 15},
    {"to": "MYTH!", "ink": "red", "cut": S0["d_hang"], "n": [1, 1, 2, 3, 1], "land": [S0["d_hang"] + 5, S0["d_hang"] + 8, S0["d_hang"] + 11, F["myth1"], F["myth1"] + 2], "rate": 9, "stick": {"col": 3, "from": S0["d_hang"] + 9, "angle": 62}},
    {"to": "INBOX", "ink": "cream", "cut": S0["g_inbox"], "n": [5, 6, 6, 7, 7], "land": [F["inbox"] - 4, F["inbox"] - 3, F["inbox"] - 2, F["inbox"] - 1, F["inbox"]], "rate": 20},
    {"to": "LIST?", "ink": "cream", "cut": S0["h_list"], "n": [6, 7, 7, 8, 5], "land": [F["list"] - 3, F["list"] - 2, F["list"] - 1, F["list"], F["list"] - 5], "rate": 19},
    {"to": "MYTH!", "ink": "red", "cut": S0["i_myth"], "n": [2, 3, 3, 4, 5], "land": [F["myth2"] - 9, F["myth2"] - 7, F["myth2"] - 4, F["myth2"], F["myth2"] + 1], "rate": 13},
    {"to": "FACT!", "ink": "green", "cut": S0["j_fact"], "n": [4, 4, 5, 5, 4], "land": [F["fact"] - 2, F["fact"] - 1, F["fact"], F["fact"], F["fact"]], "rate": 18},
    {"to": "ALAG ", "ink": "green", "cut": S0["k_alag"], "n": [10, 11, 12, 12, 2], "land": [F["alag"] - 6, F["alag"] - 4, F["alag"] - 2, F["alag"], S0["k_alag"] + 10], "rate": 15},
    {"to": "WARM ", "ink": "green", "cut": S0["l_warm"], "n": [1, 1, 1, 1, 0], "land": [F["dheere2"], F["warm"] - 8, F["warm"] - 4, F["warm"], 0], "rate": 14, "fall": 0.20},
    {"to": "REPLY", "ink": "green", "cut": S0["m_wait"], "n": [3, 5, 6, 7, 8], "land": [S0["m_wait"] + 9, S0["m_wait"] + 14, S0["m_wait"] + 19, S0["m_wait"] + 24, F["reply"]], "rate": 14, "slow": 1.0, "stick": {"col": 4, "from": F["reply"] - 15, "angle": 66}},
    {"to": "FREE!", "ink": "green", "cut": None, "n": None, "land": [F["free"] - 4, F["free"] - 3, F["free"] - 2, F["free"] - 1, F["free"]], "rate": 21},
]


def h01(*k):
    import flap_core as fc
    return fc.h01(*k)


def solve():
    """every flap of every module: release, landing, letters and inks on both sides"""
    mods = [{"flaps": [], "sets": [(-99.0, (" ", None))]} for _ in range(COLS)]
    lands = []
    cur = [(" ", None)] * COLS
    for r in RUNS:
        ink = INK[r["ink"]]
        land = r["land"] if isinstance(r["land"], list) else [r["land"]] * COLS
        last = 0
        for c, ch in enumerate(r["to"]):
            i1 = ABC.index(ch)
            if r["cut"] is not None:
                n = r["n"][c]
                # letters before the word carry the plain ink; a word that stays keeps its own
                a = (ABC[(i1 - n) % len(ABC)], ink if n == 0 else None)
                mods[c]["sets"].append((r["cut"] / FPS - 1e-4, a))
                cur[c] = a
            else:
                n = (i1 - ABC.index(cur[c][0])) % len(ABC)
            if n == 0:
                cur[c] = (ch, ink)
                continue
            T = land[c] / FPS
            gaps = [(1 / r["rate"]) * (1 + r.get("slow", 0) * math.exp(-k / 1.4)) * (0.96 + 0.08 * h01("g", c, k, r["to"])) for k in range(n - 1)]     # from the last flap backwards
            ts = [T]
            st = r.get("stick")
            mine = st and st["col"] == c
            for k, g in enumerate(gaps):
                ts.append((st["from"] / FPS - 0.02 if mine and k == 0 else ts[-1] - g))
            ts = ts[::-1]
            seq = [cur[c]] + [(ABC[(i1 - n + 1 + j) % len(ABC)], ink if j == n - 1 else None) for j in range(n)]
            for j, tl in enumerate(ts):
                fall = r.get("fall", 0.135 if j == n - 1 else min(0.12, 1.7 * (gaps[n - 2 - j] if n > 1 else 1)))
                f = {"t1": tl, "t0": tl - fall, "fall": fall, "a": seq[j], "b": seq[j + 1], "last": j == n - 1}
                if mine and j == n - 1:
                    f["t0"] = st["from"] / FPS
                    f["fall"] = 0.16
                    f["stick"] = st["angle"]
                mods[c]["flaps"].append(f)
                last = max(last, tl)
            cur[c] = (ch, ink)
        lands.append({"text": r["to"], "at": last, "ink": r["ink"]})
    for m in mods:
        m["flaps"].sort(key=lambda f: f["t0"])
        for i, (tc, a) in enumerate(m["sets"]):          # a flap already falling at the cut is left out: the drum stands one letter further
            late = [f for f in m["flaps"] if f["t0"] < tc <= f["t1"] and tc > 0.05]
            if late:
                m["sets"][i] = (tc, late[-1]["b"])
                m["flaps"] = [f for f in m["flaps"] if f not in late]
    return {"mods": mods, "lands": lands}


SETTLE = 0.11


def shown(m, t):
    """(top, bottom, flaps in the air) of one module; top and bottom are (letter, ink)"""
    top = bot = (" ", None)
    air = []
    ev = [(s[0], 0, s) for s in m["sets"]] + [(f["t0"], 1, f) for f in m["flaps"]]
    for t0, kind, e in sorted(ev, key=lambda x: (x[0], x[1])):
        if t < t0:
            break
        if kind == 0:
            top = bot = e[1]
            air = []
        else:
            top = e["b"]
            if t >= e["t1"] + SETTLE:
                bot = e["b"]
            else:
                air.append(e)
    return top, bot, air


# ---------------------------------------------------------------- light
CUES = [  # frame where the change starts, state, frames it takes, extra
    (-99, BASE, 1), (F["copy"] + 26, HUSH, 16), (F["myth1"], BAD, 7), (S0["f_seats"] + 2, BASE, 16), (S0["i_myth"] - 6, HUSH, 14), (F["myth2"], BAD, 7), (S0["j_fact"] - 4, HUSH, 10), (F["fact"], GOOD, 12),
    (S0["m_wait"], HUSH, 18), (F["reply"], GOOD, 10)]


def smooth(p):
    p = min(max(p, 0.0), 1.0)
    return p * p * (3 - 2 * p)


def weights(t):
    f = t * FPS
    W = dict(CUES[0][1])
    for a, st, n in CUES[1:]:
        p = smooth((f - a) / n)
        if p > 0:
            W = {k: W.get(k, 0) * (1 - p) + st.get(k, 0) * p for k in set(W) | set(st)}
    # the two domes light on their words in the first line
    for g, a in (("dome_r", F["myth0"]), ("dome_g", F["fact0"])):
        if f < S0["c_copy"]:
            W[g] = W.get(g, 0) + smooth((f - a + 1) / 6) * (1 - smooth((f - a - 20) / 16))
    # lamps round the board run slowly round the frame
    lively = smooth((f - F["fact"]) / 12)
    for k in range(3):
        W[f"bulb{k}"] = W.get(f"bulb{k}", 0) * (0.74 + 0.26 * math.cos(2 * math.pi * (t * (0.55 + 0.5 * lively) - k / 3)))
    # the name lights with the word that names it
    if f >= F["brand"] - 4:
        dim = smooth((f - F["brand"] + 4) / 8) * (1 - smooth((f - S0["p_run"] + 10) / 12))
        for g in ("key", "house", "green", "gold", "lens"):
            W[g] = W.get(g, 0) * (1 - 0.45 * dim)
    for k in range(12):
        on = smooth((f - F["brand"] - 1.9 * k) / 6) if f >= F["fact"] else 0
        W[f"name{k}"] = 1.15 * on
    return {k: v for k, v in W.items() if v > 1e-4}


# ---------------------------------------------------------------- moving things
def keyed(f, keys, soft=smooth):
    for (a, x), (b, y) in zip(keys, keys[1:]):
        if a <= f < b:
            p = soft((f - a) / (b - a))
            return [u * (1 - p) + v * p for u, v in zip(x, y)]
    return list(keys[-1][1] if f >= keys[-1][0] else keys[0][1])


REST, NEAR, AWAY = (-0.95, -1.35, 5.05), (0.62, -0.62, 3.98), (-1.55, -1.9, 5.75)
_d, _m = S0["d_hang"], S0["m_wait"]
BOOM = [(0, (-1.25, -1.35, 5.2)), (45, REST), (_d - 2, REST), (_d, (-0.55, -1.0, 4.62)), (_d + 13, NEAR), (F["myth1"] + 2, NEAR), (F["myth1"] + 6, AWAY), (S0["f_seats"] - 1, (-1.35, -1.8, 5.5)),
        (S0["g_inbox"], (-1.35, -1.6, 5.35)), (S0["h_list"] - 1, REST), (S0["h_list"], (-0.9, -1.2, 4.75)), (S0["i_myth"] - 6, (-0.75, -1.1, 4.55)), (S0["i_myth"], (-0.35, -0.9, 4.30)), (F["myth2"] - 6, (-0.35, -0.9, 4.30)), (F["myth2"] - 1, AWAY),
        (S0["j_fact"], (-1.7, -1.6, 5.7)), (F["fact"] + 6, (-1.7, -1.6, 5.7)), (F["fact"] + 34, (-0.95, -1.25, 4.95)), (S0["l_warm"], REST), (_m, (-1.4, -1.5, 5.4)), (_m + 26, (0.30, -0.85, 4.20)), (F["reply"] + 1, (0.30, -0.85, 4.20)),
        (F["reply"] + 6, (-0.9, -1.5, 5.2)), (F["brand"], REST), (F["brand"] + 1, (-1.2, -1.3, 5.15)), (N, (-1.2, -1.3, 5.15))]


def boom(f):
    """tip of the pole and swing of the microphone (degrees); it listens, jumps and, in the end, nods along"""
    x = keyed(f, BOOM)
    sw = 1.6 * math.sin(f * 0.11)
    for a, k in ((F["myth1"] + 2, 34), (F["myth2"] - 5, 30), (F["reply"] + 1, 20)):
        d = (f - a) / FPS
        if 0 <= d < 1.6:
            sw += k * math.exp(-d * 3.2) * math.sin(d * 17)
            x[2] += 0.16 * math.exp(-d * 4) * math.sin(d * 21)
    if f >= F["reply"] + 8:
        g = smooth((f - F["reply"] - 8) / 14)
        x[2] += 0.10 * g * math.sin(f * 2 * math.pi / 15.0)
        sw += 9 * g * math.sin(f * 2 * math.pi / 15.0 + 1.0)
    x[2] += 0.012 * math.sin(f * 0.19)
    return x, sw


def tvcam(f):
    """turn and tilt of the studio camera, degrees"""
    d = (f - F["myth2"] - 1) / FPS
    k = math.exp(-d * 4.2) * math.sin(d * 19) if 0 <= d < 1.8 else 0
    return 24 + 1.5 * math.sin(f * 0.05) + 7 * k, 3.2 * k


def card(f):
    """height of the pay card against its place"""
    a = F["paise"] + 1
    d = (f - a) / FPS
    if d < 0:
        return -3.0
    return -2.3 * math.exp(-d * 8.5) * math.cos(d * 13) + 0.010 * math.sin(f * 0.23)


def envelopes(f):
    """place and turn of every letter that falls from the grid: beside the board or behind it, never in front of the words"""
    out = []
    t = (f - F["reply"] - 1) / FPS
    for i in range(90):
        r = lambda k: h01("env", k, i)  # noqa: E731,B023
        t0 = 0.75 * r("t") if i < 34 else 0.7 + 7.4 * r("t")
        behind = r("b") < 0.42
        if behind:
            x, y = -2.0 + 4.0 * r("x"), 0.62 + 0.25 * r("y")
        else:
            x, y = (1 if r("s") < 0.5 else -1) * (2.15 + 2.1 * r("x")), -2.6 + 2.8 * r("y")
        d = t - t0
        if d < 0:
            out.append(None)
            continue
        v = 1.55 + 0.7 * r("v")
        z0 = 6.9 if not (i < 34 and behind) else 6.4
        z = z0 - v * d
        if z < 0.46:                                             # it lies on the stage
            d = (z0 - 0.46) / v
            out.append(((x + 0.25 * math.sin(2.1 * d + 6 * r("p")), y, 0.455 + 0.0015 * (i % 7)), (math.pi / 2 * (1 if r("u") < 0.5 else -1), 0, 6.28 * r("q"))))
            continue
        out.append(((x + 0.25 * math.sin(2.1 * d + 6 * r("p")), y + 0.10 * math.sin(1.7 * d + 5 * r("p2")), z),
                    (0.9 * math.sin(2.4 * d + 6 * r("a")) + 3.5 * d * (r("c") - 0.5), 0.8 * math.sin(1.9 * d + 6 * r("b2")), 6.28 * r("q") + 2.2 * d * (r("e") - 0.5))))
    return out


# ---------------------------------------------------------------- camera
def ease(p, kind):
    p = min(max(p, 0.0), 1.0)
    return {"linear": p, "out": 1 - (1 - p) ** 3, "in": p ** 2.2}.get(kind, p * p * p * (p * (6 * p - 15) + 10))


def path_view(s, f):
    """camera of a path shot at frame f (may be a fraction)"""
    a, b = (VIEWS[k] for k in s["path"])
    t0, t1 = s.get("secs", (0, s["f1"] - s["f0"] - 1))
    p = ease((f - s["f0"] - t0) / (t1 - t0), s.get("ease", "inout"))
    out = {}
    for k in ("pos", "to", "fov", "px", "focus", "ap"):
        u, v = a.get(k, {"focus": a["to"], "ap": 25}.get(k)), b.get(k, {"focus": b["to"], "ap": 25}.get(k))
        out[k] = tuple(x * (1 - p) + y * p for x, y in zip(u, v)) if isinstance(u, (tuple, list)) else u * (1 - p) + v * p
    if "bow" in s:
        out["pos"] = tuple(x + d * math.sin(math.pi * p) for x, d in zip(out["pos"], s["bow"]))
    return out


if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
    print(F)
    S = solve()
    for s in SHOTS:
        air = sum(any(shown(m, f / FPS)[2] or shown(m, (f + .5) / FPS)[2] for m in S["mods"]) for f in range(s["f0"], s["f1"]))
        print(f'{s["id"]:9s} {s["f0"]:4d}-{s["f1"]:4d} {(s["f1"] - s["f0"]) / 30:5.2f}s {100 * (s["f1"] - s["f0"]) / N:4.1f}%  flying {air:3d}  {s["what"]}')
    for r, a in zip(RUNS, S["lands"]):
        print(a["text"], "lands f", round(a["at"] * 30, 1))
    for c, m in enumerate(S["mods"]):          # no flap may leave before the one before it has left, nor before the cut that set it
        for f in m["flaps"]:
            k = [s for s in m["sets"] if s[0] <= f["t1"]][-1][0]
            if f["t0"] < k - 0.002 and k > 0.05:
                print("module", c, "flap", f["a"], f["b"], "released", round((k - f["t0"]) * 30, 1), "frames before its cut at", round(k * 30))
