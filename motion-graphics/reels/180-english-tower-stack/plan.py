"""Writes film.json of reel 180. All times here are film frames (30 per second); the takes are laid out backwards from them,
so a block lands on the frame of its word."""
import json
import math
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
FPS, LEN = 30, 858
sec = lambda f: math.floor(f / FPS * 1e6) / 1e6  # noqa: E731
W = {"send": 23, "block": 45, "domain": 67, "tower": 82, "stack": 113, "them": 125, "slowly": 130, "and": 149, "it": 154, "holds": 159, "drop": 219, "blast": 250,
     "comes": 322, "down": 334, "spam": 383, "builds": 449, "smaller": 459, "towers": 471, "separate": 497, "warmed": 539, "inside": 572, "steady": 623, "every": 652, "day": 677,
     "start": 702, "free": 716, "url": 738, "pay": 793, "once": 803, "it2": 822, "works": 827}

TOWER = ["cube . cube . cube", "long", "pillar . pillar", "plank", "cube cube cube", "plank", "cube . cube", "cube . cube", "plank", "arch", "cube . cube", "plank",
         "cube . cube", "cube . cube", "plank", "cube cube", "cube", "cube"]      # tested: stands still, and nothing stays up when the giant hits off centre
BASE = [5, 1.7, 1.25]
SPEED = 0.5            # blocks are set down at half speed
GO = 0.25              # let go this high above the place
FALL = math.sqrt(2 * GO * 0.045 / 9.81)


def names(layer, s):
    n = len([x for x in s.replace("/", " ").split() if x != "."])
    return [f"tower.{layer}.{i}" for i in range(n)]


def lower(block, t, secs=0.42, high=9):
    return {"t": round(t - FALL - secs, 4), "do": "lower", "block": block, "from": high, "secs": secs, "height": GO, "planned": True}


def main():
    # takes one a, b, c: the tower is built; what an earlier shot has set down already stands in the next one
    def run(name, f0, layers, lands, secs=0.42, high=9):
        ev = [lower(b, 0.6 + (f + i - f0) * SPEED / FPS, secs, high) for lay, fr in lands.items() for i, b in enumerate(names(lay, TOWER[lay])) for f in [fr[i] - i if isinstance(fr, tuple) else fr]]
        return {"secs": round(max(e["t"] for e in ev) + 1.6, 3), "stacks": [{"name": "tower", "at": [0, 0], "turn": 4, "mess": 0.35, "on": "BASE", "layers": TOWER[:layers]}],
                "blocks": [{"id": "BASE", "shape": "brick", "size": BASE, "at": [0, 0], "colour": "blue"}], "events": ev, "seeds": 16, "wish": {"falls": [], "stands": ["tower"], "within": 40}}
    one = run("one", 0, 1, {0: (4, 23, 45)})
    two = run("two", 58, 8, {5: W["domain"], 6: W["tower"], 7: 95})
    three = run("three", 106, 18, {10: W["stack"], 11: W["them"], 12: 137, 13: W["and"], 14: W["holds"], 15: 166, 16: 172, 17: 178}, 0.24, 7)
    build = {"stacks": three["stacks"], "blocks": three["blocks"]}
    # take two: the same tower, the giant block, the fall
    fall = {"secs": 5, "stacks": build["stacks"], "blocks": build["blocks"] + [{"id": "BIG", "shape": "cube", "size": 3.2, "over": "tower", "off": [0.8, 0.5], "colour": "red", "turn": 9}],
            "events": [{"t": 0.4, "do": "drop", "block": "BIG", "height": 6, "spin": [0.3, 0.15, 0.2]}], "seed": 91, "wish": {"down": 1.0, "within": 14}}
    # take three: three small towers, each on its own foundation
    small = ["cube . cube", "plank", "pillar . pillar", "plank", "brick", "roof"]
    ev3 = []
    q = lambda f: 0.6 + (f - 428) * SPEED / FPS  # noqa: E731
    for name, frames in (("a", (433, 449, 459, 471, 479, 486)), ("b", (0, 0, 0, 0, 0, 497)), ("c", (0, 0, 0, 0, 515, 586))):
        for lay, f in enumerate(frames):
            if not f:                                   # stands from the beginning
                continue
            for k, _ in enumerate([x for x in small[lay].split() if x != "."]):
                ev3.append((f"{name}.{lay}.{k}", q(f + 2 * k)))
    fix = {"secs": 7.2, "stacks": [{"name": n, "at": [x, 0], "turn": tu, "mess": 0.15, "on": f"BASE{n}", "layers": small} for n, x, tu in (("a", -6.2, 5), ("b", 0, -4), ("c", 6.2, 3))],
           "blocks": [{"id": f"BASE{n}", "shape": "brick", "size": [3.4, 1.8, 1.25], "at": [x, 0], "turn": tu, "colour": c} for n, x, tu, c in (("a", -6.2, 5, "blue"), ("b", 0, -4, "blue"), ("c", 6.2, 3, "blue"))]
           + [{"id": "BIG", "shape": "cube", "size": 3.2, "at": [-1.3, 9.0], "colour": "red", "turn": 24}],
           "events": [{"t": q(622) - 0.185, "do": "drop", "block": "BIG", "height": 4}, {"t": q(623), "do": "bump", "push": [0.5, 0, 0.9]}] + [lower(b, t, 0.3, 7) for b, t in ev3], "seeds": 16, "wish": {"falls": [], "stands": ["a", "b", "c"], "within": 40}}
    # takes four and five: the offer, standing on steps
    def row(prefix, text, size, pitch, y, z):
        n = len(text)
        return [{"id": f"{prefix}{i}", "shape": "cube", "size": size, "at": [round((i - (n - 1) / 2) * pitch, 3), y, z], "turn": (i * 37 % 9) - 4} for i, c in enumerate(text) if c != " "]
    step = lambda i, y, top: {"id": f"STEP{i}", "shape": "brick", "size": [10.2, 2.4, top], "at": [0, y]}  # noqa: E731
    url = {"id": "URL", "shape": "brick", "size": [9.0, 1.3, 1.5], "at": [0, -2.1], "colour": "blue"}
    a, b = row("S", "START", 1.75, 1.86, 2.7, 3.75), row("F", "FREE", 2.05, 2.24, 0.3, 1.6)
    offer = {"secs": 5, "blocks": [step(0, 0.3, 1.6), step(1, 2.7, 3.75), url] + a + b, "seeds": 4, "wish": {"falls": []}, "events": []}
    r = lambda f: 0.5 + (f - 700) * SPEED / FPS  # noqa: E731
    offer["events"] = [lower(o["id"], r(705 + 2.5 * i), 0.3, 7) for i, o in enumerate(a)] + [lower(o["id"], r(718 + 3 * i), 0.3, 7) for i, o in enumerate(b)] + [lower("URL", r(741), 0.3, 8)]
    # PAY / ONCE IT / WORKS: the line break must not say "pay once"
    c, d, e = row("P", "PAY", 1.95, 2.1, 5.1, 4.55), row("O", "ONCE IT", 1.42, 1.5, 2.7, 2.95), row("I", "WORKS", 1.42, 1.5, 0.3, 1.45)
    for o in d[4:]:
        o["at"][0] = round(o["at"][0] - 0.75, 3)                    # half a gap between the words
    for o in d:
        o["at"][0] = round(o["at"][0] + 0.375, 3)
    for o in e:
        o["at"][0] = round(o["at"][0] - 0.8, 3)
    tick = {"id": "TICK", "shape": "cube", "size": 1.42, "at": [round(e[-1]["at"][0] + 1.6, 3), 0.3, 1.45], "colour": "green", "turn": -4}
    pay = {"secs": 5, "blocks": [step(0, 0.3, 1.45), step(1, 2.7, 2.95), step(2, 5.1, 4.55), url] + c + d + e + [tick], "seeds": 4, "wish": {"falls": []}}
    s_ = lambda f: 0.5 + (f - 788) * SPEED / FPS  # noqa: E731
    pay["events"] = ([lower(o["id"], s_(793 + 2 * i), 0.06 if i == 0 else 0.12, 6) for i, o in enumerate(c)] + [lower(o["id"], s_(803 + 2 * i if i < 4 else 815 + 2 * i), 0.18, 6) for i, o in enumerate(d)]
                     + [lower(o["id"], s_(827 + 1.5 * i), 0.24, 6) for i, o in enumerate(e)] + [lower("TICK", s_(840), 0.24, 7)])

    film = {"id": "180-english-tower-stack", "duration": sec(LEN), "vo_at": 0, "place": {"base": "own"}, "paint": {"style": "natural", "wear": 0.55, "font": "alfa"},
            "paint_as": {t: "fall" for t in ("one", "two", "three")},
            "takes": {"one": one, "two": two, "three": three, "fall": fall, "fix": fix, "offer": offer, "pay": pay}, "clock": [], "words": [], "views": {}, "shots": [], "light": []}
    for name, f0, f1 in (("one", 0, 58), ("two", 58, 106), ("three", 106, 183)):
        film["clock"] += [{"at": sec(f0), "take": name, "show": 0.6, "speed": SPEED}, {"at": sec(f1 - 1), "show": round(0.6 + (f1 - 1 - f0) * SPEED / FPS, 4)}]
    film["clock"] += [
        {"at": sec(183), "take": "fall", "show": 0}, {"at": sec(214), "take": "fall", "show": 0.402, "speed": 0.03}, {"at": sec(230), "show": 0.433, "speed": 0.12}, {"at": sec(250), "show": "BIG.hit", "speed": 0.29}, {"at": sec(260), "show": {"moment": "BIG.hit", "plus": 0.085}, "speed": 0.22},
        {"at": sec(284), "show": {"moment": "BIG.hit", "plus": 0.20}}, {"at": sec(322), "show": "first-floor"}, {"at": sec(353), "show": 1.46},
        # the last angle steps back in time by a breath: the four letters tumble in and lie still on the word
        {"at": sec(354), "take": "fall", "show": 1.36, "speed": 0.25}, {"at": sec(381), "show": 1.58, "speed": 0.3}, {"at": sec(405), "show": 2.0}, {"at": sec(427), "show": "rest"},
        {"at": sec(428), "take": "fix", "show": 0.6, "speed": SPEED}, {"at": sec(699), "show": round(q(699), 4)},
        {"at": sec(700), "take": "offer", "show": 0.5, "speed": SPEED}, {"at": sec(787), "show": round(r(787), 4)},
        {"at": sec(788), "take": "pay", "show": 0.5, "speed": SPEED}, {"at": sec(LEN - 1), "show": round(s_(LEN - 1), 4)}]
    film["words"] = [
        *[{"text": "DOMAIN", "take": t, "block": "BASE", "face": "front", "ink": "cream"} for t in ("one", "two", "three", "fall")],
        *[{"print": "envelope", "take": t, "block": f"tower.0.{i}", "face": "front", "ink": k} for t in ("one", "two", "three", "fall") for i, k in enumerate(("red", "blue", "green"))],
        *[{"print": "envelope", "take": t, "share": 0.7} for t in ("one", "two", "three", "fall")], {"text": "BLAST", "take": "fall", "block": "BIG", "face": "all", "ink": "cream"},
        {"text": "SPAM", "take": "fall", "when": "rest", "view": "rubble", "ink": "red"},
        {"text": "BLAST", "take": "fix", "block": "BIG", "face": "all", "ink": "cream"}, *[{"text": "DOMAIN", "take": "fix", "block": f"BASE{n}", "face": "front", "ink": "cream"} for n in "abc"], {"print": "envelope", "take": "fix", "share": 0.8},
        {"text": "START", "take": "offer", "when": "rest", "view": "offer", "blocks": [f"S{i}" for i in range(5)], "ink": "blue"},
        {"text": "FREE", "take": "offer", "when": "rest", "view": "offer", "blocks": [f"F{i}" for i in range(4)], "ink": "green"},
        {"text": "mailinfra.co", "take": "offer", "block": "URL", "face": "front", "ink": "cream"},
        {"text": "PAY", "take": "pay", "when": "rest", "view": "pay", "blocks": ["P0", "P1", "P2"], "ink": "blue"},
        {"text": "ONCEIT", "take": "pay", "when": "rest", "view": "pay", "blocks": [f"O{i}" for i in (0, 1, 2, 3, 5, 6)], "ink": "green"},
        {"text": "WORKS", "take": "pay", "when": "rest", "view": "pay", "blocks": [f"I{i}" for i in range(5)], "ink": "green"},
        {"text": "mailinfra.co", "take": "pay", "block": "URL", "face": "front", "ink": "cream"}, {"print": "tick", "take": "pay", "block": "TICK", "face": "front", "ink": "cream"}]
    film["views"] = {
        "first": {"at": [0, 0, 1.9], "across": 6.8, "az": -24, "el": 3, "lens": 35, "f": 4, "px": [540, 900]},
        "down": {"at": [0, 0, 7.5], "across": 7.2, "az": 28, "el": 66, "lens": 45, "f": 5, "px": [540, 760]},
        "climb": {"path": [{"at": [0, 0, 5.8], "across": 9.2, "az": -34, "el": 2}, {"at": [0, 0, 15.5], "across": 9.5, "az": 14, "el": 7}], "lens": 32, "f": 3.5, "px": [540, 980], "ease": "soft"},
        "shadow": {"at": [-3, 33, 13], "across": 18, "az": -34, "el": 2, "lens": 40, "f": 8},
        "under": {"at": [0, 0, 22], "across": 9, "az": -14, "el": -42, "lens": 24, "f": 5.6, "px": [540, 800]},
        "hit": {"at": [0, 0, 18], "across": 11.5, "az": 38, "el": 6, "lens": 40, "f": 4},
        "rain": {"at": [-1, 0, 9], "across": 19, "az": -18, "el": -8, "lens": 24, "f": 5.6},
        "crash": {"at": [-1.5, -1, 3], "across": 13, "az": -52, "el": 3, "lens": 22, "f": 4},
        "rubble": {"at": "word:SPAM", "wide": 880, "el": 56, "az": 6, "lens": 45, "f": 8, "px": [540, 425]},
        "careful": {"at": [-6.2, 0, 3], "across": 7.8, "az": -67, "el": 4, "lens": 40, "f": 2.8, "px": [540, 860]},
        "apart": {"at": [0, 0.4, 2.0], "across": 18.5, "az": 14, "el": 58, "lens": 45, "f": 6.3, "px": [540, 800]},
        "warm": {"at": [0, 0, 3.8], "across": 8.0, "az": 9, "el": 6, "lens": 65, "f": 3.2, "px": [540, 760]},
        "limit": {"at": [0, 0, 8], "across": 23, "az": -3, "el": 2, "lens": 40, "f": 6.3},
        "steady": {"at": [6.2, 0, 3.6], "across": 9.6, "az": 62, "el": 3, "lens": 32, "f": 4, "px": [560, 830]},
        "day": {"at": [0, 1.5, 3.8], "across": 19, "az": 40, "el": 10, "lens": 32, "f": 8, "px": [540, 850]},
        "offer": {"at": [0, 0, 2.8], "across": 12.3, "az": -10, "el": 10, "lens": 45, "f": 8, "px": [540, 780]},
        "pay": {"at": [0, 2, 3.7], "across": 13.0, "az": 7, "el": 8, "lens": 45, "f": 8, "px": [540, 780]}}
    film["shots"] = [
        {"from": 0, "view": "first", "what": "every send is a block", "push": 0.05}, {"from": sec(58), "view": "down", "what": "on your domain's tower"}, {"from": sec(106), "view": "climb", "what": "stack them slowly"},
        {"from": sec(183), "view": "shadow", "what": "its shadow first"}, {"from": sec(214), "view": "under", "what": "drop one giant", "hand": 0.3}, {"from": sec(247), "view": "hit", "what": "blast", "shake": 1},
        {"from": sec(286), "view": "rain", "what": "it all comes down", "shake": 1}, {"from": sec(320), "view": "crash", "what": "down", "shake": 0}, {"from": sec(354), "view": "rubble", "what": "spam", "push": 0.05},
        {"from": sec(428), "view": "careful", "what": "builds smaller towers", "push": 0.05}, {"from": sec(494), "view": "apart", "what": "separate domains", "orbit": -9}, {"from": sec(537), "view": "warm", "what": "warmed up"},
        {"from": sec(568), "view": "limit", "what": "inside safe limits", "push": 0.07}, {"from": sec(610), "view": "steady", "what": "steady", "shake": 1, "push": 0.05}, {"from": sec(650), "view": "day", "what": "every single day", "orbit": 8},
        {"from": sec(700), "view": "offer", "what": "start free", "push": 0.06}, {"from": sec(788), "view": "pay", "what": "pay once it works", "push": 0.05}]
    sun = lambda f, az, el, power=1.0, sky=1.0, **k: {"at": sec(f), "set": {"sun": {"az": az, "el": el, "power": power}, "sky": sky}, **k}  # noqa: E731
    film["light"] = [sun(0, -70, 17), sun(183, 4, 6, 1.1, 0.6), sun(214, -50, 24, 1.3, 1.7), sun(247, -70, 20), sun(354, -52, 38, 1.0), sun(377, -52, 38, 0.36, 1.5, secs=0.8), sun(428, -98, 15, 1.15), sun(494, -30, 21, 1.15),
                     sun(537, -52, 20, 0.05, 0.9), sun(540, -52, 20, 1.5, 1.0, secs=0.6), sun(568, -30, 20, 1.1), sun(610, -88, 14, 1.15), sun(650, -92, 9, 0.15, 0.8), sun(651, -66, 24, 1.25, 1.0, secs=0.35), sun(662, -42, 12, 0.10, 0.8, secs=0.42),
                     sun(676, -92, 9, 0.10, 0.8), sun(677, -62, 27, 1.3, 1.05, secs=0.6), sun(700, -34, 18), sun(702, -20, 25, 1.05, secs=2.8), sun(788, -34, 24),
                     sun(800, -24, 27, 1.1, secs=2)]
    film["sound"] = {"hush": [{"at": sec(216), "secs": 0.7}], "clear_db": 8}
    for sh in film["shots"]:                             # only the giant shakes the camera; small blocks would make a gliding camera stutter
        sh.setdefault("shake", 0)
    (HERE / "film.json").write_text(json.dumps(film, indent=1))


main()
