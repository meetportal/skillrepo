"""The plan of reel 166: theme, light states, cameras (real metres, board centre at 0, 0, 3.25)."""
THEME = {
    "frame": {"color": [0.020, 0.015, 0.012], "rough": 0.36, "metal": 0.0, "dust": 0.3},
    "flap": {"color": [0.0135, 0.0125, 0.0120], "ink": [0.84, 0.74, 0.56], "rough": 0.46, "font": "league-gothic-400", "cap": 0.875, "wear": 0.5, "colours": {"r": [0.62, 0.016, 0.008], "g": [0.15, 0.39, 0.024], "y": [0.62, 0.34, 0.022]}, "stretch": 1.25, "widest": 0.88},
    "grade": {"exposure": -2.45, "temp": 0.0, "contrast": 1.12, "sat": 1.02, "black": 0.001, "grain": 0.010, "vignette": 0.22},
}
RED, GREEN, CREAM = [0.98, 0.022, 0.008], [0.62, 0.86, 0.05], [0.84, 0.74, 0.56]
NAMES = {f"name{i}": 1 for i in range(12)}
BULBS = {f"bulb{i}": 1 for i in range(3)}
BASE = {"always": 1, "key": .85, "house": .50, "lens": .8, "strip_w": .8, **BULBS, "dome_r": 0.03, "dome_g": 0.03}
BAD = {"always": 1, "key": 0.16, "bulb0": .12, "bulb1": .12, "bulb2": .12, "dome_r": 1, "red": .8}
GOOD = {"always": 1, "key": .55, "house": 0.18, "lens": 1, **BULBS, "clap": 1, "dome_g": 1, "green": .50, "gold": .45, **NAMES}
HUSH = {"always": 1, "key": .46, "house": 0.05, "lens": .25, "strip_w": .16, "bulb0": .22, "bulb1": .22, "bulb2": .22, "dome_r": 0.03, "dome_g": 0.03}
LIGHTS = {"base": BASE, "bad": BAD, "good": GOOD, "hush": HUSH}
B = (0, -0.05, 3.25)
VIEWS = {
    # name: camera
    "hook": {"pos": (-0.14, -4.95, 0.98), "to": B, "fov": 74, "px": [540, 600]},
    "hall": {"pos": (-2.9, -13.6, 3.3), "to": (0, -1, 3.0), "fov": 40, "px": [540, 760]},
    "push": {"pos": (0.45, -6.9, 1.9), "to": B, "fov": 48.5, "px": [532, 700]},
    "rake_r": {"pos": (4.7, -4.1, 2.35), "to": (-0.05, 0, 3.2), "fov": 42, "px": [505, 760], "focus": (0.2, 0, 3.25), "ap": 40},
    "macro": {"pos": (2.0, -2.0, 2.80), "to": (0.55, -0.1, 3.28), "fov": 46, "px": [540, 860], "focus": (0.6, -0.15, 3.25), "ap": 45},
    "slam": {"pos": (-0.32, -6.5, 1.55), "to": B, "fov": 50.5, "px": [548, 760]},
    "seats": {"pos": (-1.15, -4.7, 2.15), "to": (0.25, -8.6, 1.25), "fov": 58, "px": [540, 940], "focus": (0.2, -7.6, 1), "exposure": 0.9},
    "rake_l": {"pos": (-4.4, -4.6, 3.6), "to": (0.0, 0, 3.2), "fov": 42, "px": [598, 800], "focus": (-0.4, 0, 3.25), "ap": 40},
    "crane": {"pos": (1.4, -7.8, 6.2), "to": (0, 0, 3.1), "fov": 40, "px": [520, 640]},
    "over_cam": {"pos": (4.25, -10.6, 2.85), "to": B, "fov": 31, "px": [508, 640]},
    "fact": {"pos": (0.15, -7.3, 0.85), "to": B, "fov": 45.5, "px": [540, 760]},
    "dome": {"pos": (2.15, -5.0, 1.72), "to": (0.0, -0.1, 3.2), "fov": 55, "px": [540, 640]},
    "track_a": {"pos": (-2.6, -2.6, 2.75), "to": (-1.05, 0, 3.25), "fov": 44, "px": [540, 780], "focus": (-1.1, 0, 3.25), "ap": 40},
    "track_b": {"pos": (0.9, -4.6, 2.75), "to": (0.0, 0, 3.25), "fov": 63, "px": [540, 780], "focus": (0, 0, 3.25), "ap": 40},
    "under": {"pos": (-2.7, -3.9, 5.7), "to": (0.0, 0, 3.15), "fov": 47, "px": [560, 700], "focus": (0, -0.1, 3.2)},
    "sign": {"pos": (1.9, -5.0, 1.62), "to": (0, -0.1, 2.75), "fov": 57, "px": [515, 760], "focus": (0, -0.1, 2.3)},
    "end": {"pos": (0.6, -8.3, 2.2), "to": B, "fov": 42, "px": [540, 640]},
    "end_b": {"pos": (-0.35, -11.8, 2.2), "to": B, "fov": 40, "px": [540, 610]},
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
    {"id": "a_hook", "strip": 'MYTH YA FACT?', "f0": 0, "view": "hook", "what": "the game: SPAM? over the two desks, the domes light on their words", "zoom": (0.95, 0.98), "movers": ["boom"]},
    {"id": "b_push", "strip": 'COLD EMAIL SPAM MEIN JAATA HAI', "f0": 46, "path": ["hall", "push"], "what": "real move: over the empty seats, down to the board", "ease": "inout"},
    {"id": "c_copy", "strip": 'KYUNKI COPY KHARAB HAI', "f0": F["copy"] - 24, "view": "rake_r", "what": "COPY? runs in, seen from the wings", "zoom": (1.0, 1.05), "kick": 2, "movers": []},
    {"id": "d_hang", "strip": '', "f0": F["copy"] + 36, "view": "macro", "what": "signature: one flap hangs, the microphone comes to listen", "zoom": (1.0, 1.06), "movers": ["boom"]},
    {"id": "e_myth", "strip": 'KYUNKI COPY KHARAB HAI', "f0": F["myth1"] - 8, "view": "slam", "what": "it falls: MYTH, red slam, the microphone jumps", "zoom": (1.09, 1.0), "zoom_f": (0, 16), "kick": 7, "movers": ["boom"]},
    {"id": "f_seats", "strip": '', "f0": F["myth1"] + 40, "view": "seats", "what": "reverse: nobody claps; the light comes back", "zoom": (1.0, 1.05), "movers": ["cushion"], "noboard": True},
    {"id": "g_inbox", "strip": 'NAYA INBOX LIYA', "f0": F["inbox"] - 10, "view": "rake_l", "what": "INBOX from the left", "zoom": (1.0, 1.05), "kick": 2, "movers": ["boom"]},
    {"id": "h_list", "strip": 'AAJ HI POORI LIST KO BHEJ DO', "f0": F["list"] - 13, "view": "crane", "what": "LIST? from the lighting grid", "zoom": (1.0, 1.05), "kick": 2, "movers": ["boom"]},
    {"id": "i_myth", "strip": 'AAJ HI POORI LIST KO BHEJ DO', "f0": F["list"] + 37, "view": "over_cam", "what": "MYTH letter by letter over the studio camera, which jumps", "zoom": (1.0, 1.05), "kick": 5, "movers": ["boom", "tvcam"]},
    {"id": "j_fact", "strip": 'TOH FACT KYA HAI?', "f0": F["myth2"] + 37, "view": "fact", "what": "FACT: the lights open green and gold", "zoom": (1.0, 1.05), "kick": 4, "movers": ["boom"]},
    {"id": "k_alag", "strip": 'COLD EMAIL KE LIYE ALAG DOMAINS', "f0": F["fact"] + 43, "view": "dome", "what": "ALAG over the green dome", "zoom": (1.0, 1.05), "kick": 2, "movers": ["boom"]},
    {"id": "l_warm", "strip": 'DHEERE DHEERE WARM-UP', "f0": F["alag"] + 37, "path": ["track_a", "track_b"], "what": "real move along the row: one slow flap for every word", "ease": "inout", "secs": (0, 32)},
    {"id": "m_wait", "strip": 'PHIR AATA HAI...', "f0": F["warm"] + 37, "view": "hall", "what": "the hall goes dim, the drum slows, the microphone comes back", "zoom": (1.0, 1.12), "kick": 1, "movers": ["boom"]},
    {"id": "n_reply", "strip": 'PHIR AATA HAI...', "f0": F["reply"] - 8, "view": "slam", "what": "REPLY: the last flap falls, light, applause sign, letters rain", "zoom": (1.0, 1.05), "kick": 5, "movers": ["boom", "env"]},
    {"id": "o_name", "strip": None, "f0": F["brand"] - 3, "view": "sign", "what": "the name lights letter by letter", "zoom": (1.0, 1.03), "movers": ["boom", "env"]},
    {"id": "p_run", "strip": None, "f0": F["free"] - 32, "view": "under", "what": "the board runs to the offer", "zoom": (1.05, 1.0), "movers": ["env"]},
    {"id": "q_free", "strip": None, "f0": F["free"] - 9, "view": "end", "what": "FREE!", "zoom": (1.0, 1.0), "kick": 4, "movers": ["boom", "env", "card"], "hand": 0.4, "exposure": -0.25},
    {"id": "r_end", "strip": None, "f0": F["free"] + 27, "path": ["end", "end_b"], "what": "real move: the crane pulls back, the pay card pops up, letters keep falling", "ease": "inout", "exposure": -0.25},
]
for _a, _b in zip(SHOTS, SHOTS[1:] + [{"f0": N}]):
    _a["f1"] = _b["f0"]


S0 = {s["id"]: s["f0"] for s in SHOTS}


def shot_of(f):
    return next(s for s in reversed(SHOTS) if s["f0"] <= f)


# ---------------------------------------------------------------- flaps
INK = {"cream": None, "red": RED, "green": GREEN}
# A drum goes from the old word to the new one without nonsense between: black flaps, or for a verdict red and green ones in turn.
# to: the word; flips: flaps per module; cut: frame where the run may begin; land: landing frame per module; first: landing frame of the
# first flap per module (the rest is spread, and `slow` stretches the end); stick: module whose last flap hangs, from which frame
d0, m0 = S0["d_hang"], S0["m_wait"]
RUNS = [
    {"to": "SPAM?", "ink": "cream", "flips": [0, 0, 0, 0, 1], "land": [0, 0, 0, 0, 1]},
    {"to": "COPY?", "ink": "cream", "flips": [5, 5, 6, 6, 4], "first": [115, 117, 116, 119, 121], "land": [F["copy"] - 6, F["copy"] - 4, F["copy"] - 2, F["copy"], F["copy"] - 1]},
    {"to": "MYTH!", "ink": "red", "via": "verdict", "flips": [2, 2, 2, 2, 2], "first": [d0 + 5, d0 + 6, d0 + 6, d0 + 7, d0 + 8], "land": [d0 + 7, d0 + 9, d0 + 12, F["myth1"], F["myth1"] + 2], "stick": {"col": 3, "from": d0 + 10, "angle": 62}},
    {"to": "INBOX", "ink": "cream", "flips": [3, 3, 3, 3, 3], "first": [S0["g_inbox"] + k for k in (4, 5, 3, 5, 6)], "land": [F["inbox"] - 3, F["inbox"] - 2, F["inbox"] - 2, F["inbox"] - 1, F["inbox"]]},
    {"to": "LIST?", "ink": "cream", "flips": [3, 4, 4, 4, 3], "first": [S0["h_list"] + k for k in (4, 5, 4, 5, 6)], "land": [F["list"] - 3, F["list"] - 2, F["list"] - 1, F["list"], F["list"] + 1]},
    {"to": "MYTH!", "ink": "red", "via": "verdict", "flips": [2, 3, 3, 4, 4], "first": [S0["i_myth"] + k for k in (4, 4, 5, 4, 5)], "land": [F["myth2"] - 9, F["myth2"] - 6, F["myth2"] - 3, F["myth2"], F["myth2"] + 1], "slow": 1.0},
    {"to": "FACT!", "ink": "green", "via": "verdict", "flips": [2, 2, 2, 2, 2], "first": [S0["j_fact"] + k for k in (4, 5, 4, 5, 5)], "land": [F["fact"] - 1, F["fact"], F["fact"], F["fact"], F["fact"] + 1]},
    {"to": "ALAG ", "ink": "green", "via": "joy", "flips": [5, 5, 6, 6, 1], "first": [S0["k_alag"] + k for k in (5, 7, 6, 8, 9)], "land": [F["alag"] - 6, F["alag"] - 4, F["alag"] - 2, F["alag"], S0["k_alag"] + 9]},
    {"to": "WARM ", "ink": "green", "flips": [2, 2, 2, 2, 0], "first": [S0["l_warm"] + k for k in (4, 5, 6, 7, 0)], "land": [F["dheere2"], F["warm"] - 8, F["warm"] - 4, F["warm"], 0], "fall": 0.20},
    {"to": "REPLY", "ink": "green", "via": "verdict", "flips": [2, 4, 4, 5, 5], "first": [m0 + 5, m0 + 4, m0 + 6, m0 + 5, m0 + 7], "land": [m0 + 12, m0 + 16, m0 + 20, m0 + 25, F["reply"]], "slow": 0.9, "stick": {"col": 4, "from": F["reply"] - 15, "angle": 66}},
    {"to": "FREE!", "ink": "green", "via": "joy", "flips": [6, 6, 7, 7, 7], "first": [S0["p_run"] + k for k in (4, 5, 6, 7, 8)], "land": [F["free"] - 4, F["free"] - 3, F["free"] - 2, F["free"] - 1, F["free"]]},
]


def h01(*k):
    import flap_core as fc
    return fc.h01(*k)


def solve():
    """every flap of every module: release, landing, and what is printed on both sides as (letter or colour, ink)"""
    mods = [{"flaps": [], "sets": [(-99.0, ((" SPAM"[c + 1] if c < 4 else "."), None))]} for c in range(COLS)]
    cur = [m["sets"][0][1] for m in mods]
    lands = []
    for r in RUNS:
        ink, last = INK[r["ink"]], 0
        for c, ch in enumerate(r["to"]):
            n, st = r["flips"][c], r.get("stick")
            mine = st and st["col"] == c
            if n == 0:
                cur[c] = (ch, ink)
                continue
            T = r["land"][c]
            end = st["from"] - 1.5 if mine else T                     # the last flap before the one that hangs
            k = n - 1 if mine else n
            if k > 1:
                a = r["first"][c]
                p = [(j / (k - 1)) for j in range(k)]
                q = r.get("slow", 0.35) / 2                           # gaps grow towards the end
                p = [x * (1 - q) + q * x * x * 1.0 if q else x for x in p]
                ts = [a + (end - a) * x / p[-1] for x in p]
            else:
                ts = [r["first"][c] if mine else T]
            ts += [T] if mine else []
            odd = "g" if r["ink"] == "red" else "r"                  # the colour that holds on until the last moment
            other = "r" if odd == "g" else "g"
            if r.get("via") == "joy":
                odd, other = "gy" if c % 2 else "yg"
            via = [((odd if (n - 2 - j) % 2 == 0 else other) if r.get("via") else " ", None) for j in range(n - 1)]
            seq = [cur[c], *via, (ch, ink)]
            for j, tl in enumerate(ts):
                gap = (ts[j + 1] - tl if j + 1 < n else tl - ts[j - 1] if j else 5) / FPS
                fall = r.get("fall", 0.135) if j == n - 1 else min(0.125, max(0.07, 1.6 * gap))
                f = {"t1": tl / FPS, "t0": tl / FPS - fall, "fall": fall, "a": seq[j], "b": seq[j + 1], "last": j == n - 1}
                if mine and j == n - 1:
                    f |= {"t0": st["from"] / FPS, "fall": 0.16, "stick": st["angle"]}
                before = mods[c]["flaps"][-1] if j else None
                if before and f["t0"] < before["t0"] + 0.014:          # a flap can only leave after the one in front of it
                    f["t0"] = before["t0"] + 0.014
                    f["fall"] = f["t1"] - f["t0"]
                mods[c]["flaps"].append(f)
            last = max(last, T / FPS)
            cur[c] = (ch, ink)
        lands.append({"text": r["to"], "at": last, "ink": r["ink"]})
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
    W["card"] = smooth((f - F["paise"]) / 12)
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
        (F["reply"] + 6, (-0.9, -1.5, 5.2)), (F["brand"], REST), (F["brand"] + 1, (-1.3, -1.3, 4.80)), (N, (-1.3, -1.3, 4.80))]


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


def cushion(f):
    """one folded seat in the empty audience gives up and drops open, degrees"""
    d = (f - S0["f_seats"] - 7) / FPS
    if d < 0:
        return 82.0
    if d < 0.16:
        return 82.0 * (1 - (d / 0.16) ** 2)
    return 13 * math.exp(-(d - 0.16) * 9) * abs(math.sin((d - 0.16) * 21))


def card(f):
    """height of the pay card against its place"""
    a = F["paise"] + 1
    d = (f - a) / FPS
    if d < 0:
        return -3.0
    return -2.6 * math.exp(-d * 7.0) * (1 + 7.0 * d) * (1 - 0.25 * math.sin(min(d, 1.0) * math.pi)) + 0.010 * math.sin(f * 0.23)


def card_x(f):
    """the card starts a little to the right, because the camera still stands there"""
    return 0.22 * (1 - ease((f - 763) / 103, "inout"))


def envelopes(f):
    """place and turn of every letter that falls from the grid: beside the board, behind it, and a few in front"""
    out = []
    t = (f - F["reply"] - 1) / FPS
    for i in range(150):
        r = lambda k: h01("env", k, i)  # noqa: E731,B023
        t0 = 0.45 * r("t") if i < 34 else 0.7 + 7.4 * r("t")
        behind = r("b") < 0.25
        if behind:
            x, y = -2.0 + 4.0 * r("x"), 0.62 + 0.25 * r("y")
        else:
            x, y = (1 if r("s") < 0.5 else -1) * (1.95 + 1.45 * r("x")), -1.6 + 1.9 * r("y")
        front = not behind and r("b") < (0.62 if i < 34 else 0.36)      # a few come down in front of the board, quickly
        if front:
            x, y = -1.7 + 3.4 * r("x"), -0.75 - 0.5 * r("y")
        d = t - t0
        if d < 0 or front and t0 > 3.95:                          # nothing crosses the offer at the end
            out.append(None)
            continue
        v = (2.5 if i < 34 else 1.7) + 0.8 * r("v")
        z0 = 6.9 if i >= 34 else 6.1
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
