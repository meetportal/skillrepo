"""Writes film.json: the two cities, the clock, the camera (given as eye and target, which is how a street is flown) and the prints."""
import json, math, pathlib
import numpy as np
from scipy.interpolate import CubicSpline
import layout as L

HERE = pathlib.Path(__file__).resolve().parent
NIGHT, DAWN = 2, 0
SLATE, OCHRE, IVORY, SKY = [62, 92, 116], [204, 146, 58], [226, 212, 184], [104, 158, 196]
W = lambda i, plus=0.0: {"word": i, **({"plus": plus} if plus else {})}  # noqa: E731


def colour(take, b, rng):
    k = b["kind"]
    if k in ("send", "reply", "sign"):
        return {"send": "red", "reply": "green", "sign": "blue"}[k]
    if k == "tag":
        return {"G1c": "white", "G2a": SKY, "G3b": None}[b["id"][:3]]
    if b["id"].startswith("main"):
        return "blue" if k == "roof" else None
    if b["shape"] == "cube" and take == "night" and b["id"] == "R4_4_1":
        return None
    if take == "night":
        return [None, IVORY, SLATE, OCHRE][rng.choice(4, p=[.56, .18, .16, .10])]
    return [None, "white", SKY][rng.choice(3, p=[.56, .20, .24])]


def take(name, seed):
    B, E, secs = getattr(L, name)(seed)
    rng = np.random.default_rng(5)
    out = []
    for b in B:
        c = colour(name, b, rng)
        out.append({k: v for k, v in b.items() if k != "kind"} | ({"colour": c} if c else {}))
    return {"secs": secs, "seed": 0, "blocks": out, "events": E}


def beam(i, w, z, h, **k):
    return {"id": i, "shape": "long", "size": [w, 1.25, h], "at": [k.pop("x", 0), 0, round(z + h / 2 + .003, 4)], **k}


def low(t, b, secs=.25, h=8):
    return {"t": round(t, 3), "do": "lower", "block": b, "from": h, "secs": secs, "height": .06}


def start():
    B, E = [beam("URL", 9.4, 0, 1.9, colour="blue")], []
    rng = np.random.default_rng(2)
    for row, (w, z, t) in enumerate((("FREE", 1.9, .02), ("START", 4.12, .47))):
        k = 9.3 / len(w)
        for i, _ in enumerate(w):
            n = f"{w}_{i}"
            B.append({"id": n, "shape": "brick", "size": [round(k - .08, 3), 1.2, 2.2], "at": [round((i - (len(w) - 1) / 2) * k, 3), round(rng.uniform(-.04, .04), 3), z + 1.11], "turn": round(rng.uniform(-1.3, 1.3), 2), "colour": "white"})
            E.append(low(t + .03 * i, n))
    return {"secs": 2.6, "seed": 0, "blocks": near(B, "start"), "events": E}


def near(B, side):
    """a few blocks that lie closer to the camera, so the table is not an empty floor"""
    for i, (sh, x, y, t, c) in enumerate([("cube", -2.75, -6.0, 24, None), ("brick", -3.7, -6.7, -18, SKY), ("cube", 1.75, -5.6, -31, "white")] if side == "start" else
                                         [("roof", 1.25, -6.7, 9, None), ("cube", 3.1, -4.3, -31, "white"), ("brick", -1.0, -5.9, 21, SKY)]):
        B.append({"id": f"near{i}", "shape": sh, "at": [x, y, .504], "turn": t, **({"colour": c} if c else {})})
    return B


def pay():
    B = [beam("WORK", 9.4, 0, 2.3, colour="white"), beam("ONCE", 8.0, 2.3, 1.85, colour="white", x=-.15, turn=.8), beam("YOU", 9.2, 4.16, 1.85, colour="white", x=.05, turn=-1.0),
         {"id": "TICK", "shape": "brick", "size": [2, 1.1, 2], "at": [2.6, 0, 7.03], "turn": 6, "colour": "green"}]
    return {"secs": 2.6, "seed": 0, "blocks": near(B, "pay"), "events": [low(.02, "ONCE"), low(.40, "YOU"), low(.92, "TICK", .3)]}


# film second, eye, target, lens; the camera runs through them without stopping
MOVES = {
    "push": ([(0, (4.3, 19.3, 3.9), (-.05, 14.2, 2.75), 40), (1.7, (3.9, 18.6, 4.1), (-.1, 13.2, 2.6), 40)], 5.6, (.2, 14.8, 3)),
    "gate": ([(1.7, (-9.2, 9.4, 1.6), (.3, 13.0, 2.3), 40), (3.3, (-8.9, 9.6, 1.8), (.2, 11.4, 1.9), 38)], 5.6, (0, 12, 3)),
    "fly": ([(3.3, (.15, 4.6, 4.0), (0, 11.5, 3.3), 23), (4.3, (0, 1.9, 2.9), (0, 8.8, 3.0), 23), (5.0, (-.05, -1.2, 2.4), (0, 5.8, 3.0), 23), (5.7, (.25, -4.7, 2.3), (-.3, 2.4, 3.2), 23), (6.15, (2.6, -6.3, 2.5), (-.4, -1.6, 4.2), 23), (7.2, (4.6, -16.6, 3.2), (0, -6.4, 4.3), 25)], 5.6, None),
    "roofs": ([(7.2, (11.5, -9, 24), (.2, 4.4, 0), 44), (9.5, (8.0, -17, 23), (.1, -2.2, 0), 44)], 8, None),
    "lean": ([(9.5, (3.6, -15.2, .8), (.1, -6.6, 4.2), 25), (11.1, (2.6, -15.6, .7), (0, -7.6, 4.0), 25)], 5.6, None),
    "crash": ([(11.1, (-6.6, -22.0, 1.5), (-.1, -8.4, 5.4), 29), (11.9, (-6.5, -21.9, 1.5), (-.4, -12.5, 3.7), 29), (12.65, (-6.4, -21.8, 1.9), (-1.0, -15.6, 1.3), 30)], 8, None),
    "spam": ([(12.65, (-2.1, -22.4, 15.2), (-.2, -12.2, .3), 56), (14.2, (-.95, -18.3, 12.6), (-.2, -12.0, .5), 63)], 8, None),
    "gaps": ([(14.2, (-3.4, -14, 25), (-2.6, -2.2, 0), 36), (17.2, (-2.0, -24.0, 6.6), (-2.3, -4.0, 1.0), 42)], 8, None),
    "main": ([(17.2, (14.2, -25.5, 4.2), (6.3, -5.4, 3.7), 38), (20.1, (18.6, -21.6, 4.8), (5.6, -5.2, 3.6), 38)], 5.6, (9.5, -6.9, 5)),
    "again": ([(20.1, (4.3, 19.3, 3.9), (-.05, 14.2, 2.75), 40), (21.42, (3.9, 18.6, 4.1), (-.1, 13.2, 2.6), 40)], 5.6, (.2, 14.8, 3)),
    "alone": ([(21.42, (7.6, -7.4, 5.2), (.9, 6.0, .5), 42), (22.62, (7.2, -8.2, 4.9), (.9, 5.0, .4), 42)], 8, None),
    "reply": ([(22.62, (4.2, -10.6, 4.9), (2.4, -2.6, 2.6), 44), (23.5, (3.8, -9.9, 4.7), (2.4, -2.6, 2.55), 44)], 4, None),
    "start": ([(23.5, (-3.6, -14.6, 2.6), (0, 0, 2.1), 32), (26.42, (-1.2, -14.0, 3.2), (0, 0, 1.9), 32)], 5.6, None),
    "pay": ([(26.42, (4.4, -14.4, 3.8), (0, 0, 2.4), 32), (28.97, (2.2, -15.2, 3.0), (0, 0, 2.6), 32)], 5.6, None),
}
WHAT = {"push": "the red block tips", "gate": "it takes the first tower with it", "fly": "down the street, just ahead of the fall", "roofs": "the fall runs through the city", "lean": "the main tower is hit last",
        "crash": "it comes down towards us", "spam": "what is left spells it", "gaps": "dawn, small groups, clear gaps", "main": "the main tower off to the side", "again": "the same push", "alone": "one falls, nothing else moves",
        "reply": "a reply", "start": "the address", "pay": "the offer"}


def view(name):
    K, f, foc = MOVES[name]
    a = np.array([[k[0], *k[1], *k[2], k[3]] for k in K], float)
    n = 2 if len(K) == 2 else 17
    n = 9 if len(K) == 2 else n
    t = np.linspace(a[0, 0], a[-1, 0], n)
    if len(K) == 2:
        u = (t - t[0]) / (t[-1] - t[0])
        u = 1 - (1 - u) ** 1.7 if name in ("gaps", "start", "spam") else u
        V = a[0, 1:] + (a[1, 1:] - a[0, 1:]) * u[:, None]
    else:
        V = CubicSpline(a[:, 0], a[:, 1:], bc_type="clamped")(t)
    path = []
    for v in V:
        e, p, lens = v[:3], v[3:6], v[6]
        d = e - p
        r = np.linalg.norm(d)
        path.append({"at": p.round(4).tolist(), "az": round(math.degrees(math.atan2(d[0], -d[1])), 3), "el": round(math.degrees(math.asin(d[2] / r)), 3), "across": round(r * 24 / lens, 4), "lens": round(lens, 3)})
    az = np.degrees(np.unwrap(np.radians([p["az"] for p in path])))
    for p, x in zip(path, az):
        p["az"] = round(float(x), 3)
    out = {"path": path, "ease": "linear", "f": f, "px": [540, 960], "az_free": False}
    if foc:
        out["focus"] = list(foc)
    return out


def main():
    spec = {
        "vo_at": 0, "duration": 28.9667, "samples": 8,
        "place": {"base": "table-night"},
        "paint": {"style": "natural", "wear": .35, "font": "alfa", "frames": False},
        "takes": {"night": take("night", NIGHT), "dawn": take("dawn", DAWN), "start": start(), "pay": pay()},
        "clock": [
            {"at": 0, "take": "night", "show": .10}, {"at": W(0), "show": .125}, {"at": W(1), "show": .185}, {"at": 1.7, "show": .275}, {"at": W(5), "show": .343}, {"at": 3.3, "show": .70}, {"at": 4.3, "show": 1.05}, {"at": 5.0, "show": 1.30}, {"at": 5.7, "show": 1.52}, {"at": 6.3, "show": 1.66}, {"at": 7.19, "show": 1.80},
            {"at": 7.2, "cut": True, "show": 1.0}, {"at": 9.49, "show": 1.84},
            {"at": 9.5, "cut": True, "show": 1.76}, {"at": W(24), "show": 1.90}, {"at": 11.5, "show": 2.52}, {"at": 12.14, "show": 2.825}, {"at": 12.42, "show": 2.95}, {"at": 12.65, "show": 3.03}, {"at": 14.19, "show": 3.4},
            {"at": 14.2, "take": "dawn", "show": .25}, {"at": W(30), "show": .651}, {"at": W(31), "show": 1.052}, {"at": W(34), "show": 1.452}, {"at": 18, "show": 1.6}, {"at": W(44), "show": 1.81}, {"at": 21.42, "show": 1.985}, {"at": 21.66, "show": 2.044}, {"at": 22.25, "show": 2.33}, {"at": 22.61, "show": 2.48},
            {"at": 22.62, "cut": True, "show": 3.98}, {"at": W(47), "show": 4.151}, {"at": 23.49, "show": 4.4},
            {"at": 23.5, "take": "start", "show": .16}, {"at": 23.65, "show": .30}, {"at": W(48), "show": .74}, {"at": 24.15, "show": 1.0}, {"at": 26.41, "show": 2.0},
            {"at": 26.42, "take": "pay", "show": .17}, {"at": W(52), "show": .288}, {"at": W(53), "show": .668}, {"at": 27.5, "show": .92}, {"at": W(57), "show": 1.238}, {"at": 28.97, "show": 1.8}],
        "views": {k: view(k) for k in MOVES},
        "shots": [{"from": K[0][0], "view": k, "what": WHAT[k], "hand": .12, "shake": {"push": 0, "again": 0, "spam": .3, "fly": .8, "crash": 1}.get(k, .5)} for k, (K, _, _) in MOVES.items()],
        "words": [
            {"text": "SPAM", "take": "night", "when": "rest", "view": "spam", "ink": [150, 16, 12], "blocks": ["main_2_0", "main_2_1", "main_2_2", "R4_4_1"]},
            *[{"text": "DOMAIN", "take": t, "block": "main_1_0", "face": f, "ink": "cream"} for t in ("night", "dawn") for f in ("front", "top", "bottom")],
            *[{"text": "DOMAIN", "take": "dawn", "block": b, "face": "front", "ink": "blue"} for b in ("G1c_2_0", "G2a_3_0", "G3b_3_0")],
            {"print": "envelope", "take": "night", "share": .42, "ink": [52, 44, 44]}, {"print": "envelope", "take": "dawn", "share": .45, "ink": "blue"},
            {"text": "REPLY", "take": "dawn", "block": "REPLY", "face": "front", "ink": "cream"},
            {"text": "mailinfra.co", "take": "start", "block": "URL", "face": "front", "ink": "cream"},
            *[{"text": c, "take": "start", "block": f"{w}_{i}", "face": "front", "ink": "blue"} for w in ("FREE", "START") for i, c in enumerate(w)],
            *[{"print": "envelope", "take": t, "share": .8, "ink": "blue"} for t in ("start", "pay")],
            {"text": "YOU ONLY PAY", "take": "pay", "block": "YOU", "face": "front", "ink": "blue"}, {"text": "ONCE IT'S", "take": "pay", "block": "ONCE", "face": "front", "ink": "blue"},
            {"text": "WORKING", "take": "pay", "block": "WORK", "face": "front", "ink": "green"}, {"print": "tick", "take": "pay", "block": "TICK", "face": "front", "ink": "cream"}],
        "sound": {"room": -54, "gain": -5, "clear_db": 8, "hits": [{"at": W(5), "db": -8}, {"at": W(24), "db": -6}, {"at": 12.14, "db": 0}]},
    }
    (HERE / "film.json").write_text(json.dumps(spec, indent=1))
    print("film.json", len(spec["takes"]["night"]["blocks"]), "blocks at night,", len(spec["takes"]["dawn"]["blocks"]), "at dawn")


if __name__ == "__main__":
    main()
