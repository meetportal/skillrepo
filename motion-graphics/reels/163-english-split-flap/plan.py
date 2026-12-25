"""Writes film.json for reel 163. Times come from the words of the voice."""
import json, pathlib
W = lambda i, plus=0.0, **k: {"word": i, **({"plus": plus} if plus else {}), **k}
_w = json.loads((pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo/163-english-split-flap/words.json").read_text())
T = lambda i, plus=0.0: round(_w[i]["start"] + 0.3 + plus, 3)
LG = {"font": "league-gothic-400"}
def big(at, word, area, sz=0.86, **k): return {"at": at, "big": word, "area": area, "size": sz, **LG, **k}
def pic(at, name, area, paper=None, **k):
    """a word printed by letters.py"""
    return {"at": at, "picture": name, "area": area, **({"paper": paper} if paper else {}), **k}
AMB, GRN, RED = "amber", [0.014, 0.205, 0.056], "red"
TEAL = [0.02, 0.115, 0.125]
top, low, full = [0, 0, 8, 3], [0, 3, 8, 3], [0, 0, 8, 6]
show = [
    big(0, "NO", [0, 0, 4, 3], how="set"), {"at": 0, "picture": "envelope", "area": [4, 0, 4, 3], "how": "set", "colours": {"line": "grey", "shade": "grey"}}, pic(0, "reply-night", low, how="set"),
    {"at": T(4), "fill": "black", "area": low, "how": "set"}, pic(T(4), "replies", top, how="set"),
    {"at": W(3, .12), "fill": "black", "area": [4, 0, 4, 3], "wave": "random", "spread": 0.55, "flips": 1},
    big(T(9, -.50), "STOPPE", [0, 3, 6, 3], wave="left", spread=0.75, flips=4, size=0.80),
    big(W(9, -.05), "D", [6, 3, 1, 3], size=0.80, flips=3, spread=0.05, wave="bottom", stick={"col": 6, "row": 4, "secs": 0.62}),
    pic(W(11, -.05), "suspect", top, wave="left", spread=0.35, flips=2),
    {"at": W(11), "fill": "black", "area": low, "flips": 1, "wave": "left", "spread": 0.3},
    pic(W(13), "copy", top, wave="left", spread=0.28, flips=2),
    pic(W(16), "cleared", low, paper=GRN, wave="left", spread=0.42, flips=2),
    {"at": W(18, .30), "fill": "black", "area": full, "flips": 1, "wave": "left", "spread": 0.36},
    pic(W(20), "list", top, wave="left", spread=0.28, flips=2),
    pic(W(21), "clean", low, paper=GRN, wave="left", spread=0.25, flips=2),
    {"at": T(29, -.12), "fill": "black", "area": full, "flips": 1, "wave": "right", "spread": 0.8},
    pic(W(31), "domain-red", full, paper=RED, wave="centre", spread=0.14, flips=1),
]
# letters pile up round the word, faster and faster, and end on "much"
cells = [(c, r) for r in (0, 5) for c in range(8)]
order = [3, 12, 6, 9, 1, 14, 4, 11, 0, 15, 7, 8, 2, 13, 5, 10]
for i, k in enumerate(order):
    c, r = cells[k]
    show.append({"at": round(T(32, .0) + 1.22 * (i / 15) ** 0.72, 3), "picture": "envelope", "area": [c, r, 1, 1], "flips": 2, "colours": {"back": RED, "main": "white", "shade": [0.62, 0.55, 0.42], "line": RED}})
show += [
    pic(W(40, .1), "main", [0, 0, 4, 2], paper=TEAL, wave="right", spread=0.30, flips=2),
    pic(W(40, .1), "cold", [4, 0, 4, 2], paper=AMB, wave="left", spread=0.30, flips=2),
    {"at": W(40, .1), "picture": "envelope", "area": [0, 2, 4, 4], "wave": "right", "spread": 0.30, "flips": 2, "colours": {"line": TEAL, "shade": [0.40, 0.46, 0.42], "back": TEAL}},
    {"at": W(40, .1), "picture": "envelope", "area": [4, 2, 4, 4], "wave": "left", "spread": 0.30, "flips": 2, "colours": {"line": AMB, "shade": [0.62, 0.42, 0.16], "back": AMB}},
    pic(W(47), "own", top, paper=AMB, wave="left", spread=0.25, flips=2),
    pic(W(48), "domains", low, paper=AMB, wave="left", spread=0.35, flips=3),
    {"at": W(52, -.14), "picture": "sun", "colours": {"back": [0.012, 0.075, 0.082]}, "area": full, "wave": "bottom", "spread": 0.62, "flips": 2},
    {"at": T(53, .0), "fill": "black", "area": full, "how": "set"},
    {"at": T(55, -.44), "picture": "envelope-open", "area": [5, 2, 1, 1], "flips": 1, "colours": {"back": GRN}, "stick": {"col": 5, "row": 2, "secs": 0.28}},
    pic(W(56), "reply", full, paper=GRN, wave={"point": [5, 2]}, spread=0.26, flips=1),
    big(W(57, .05), "START", top, ink="white", paper=GRN, wave="left", spread=0.2, flips=2),
    big(W(58), "FREE", low, ink="white", paper=GRN, wave="left", spread=0.2, flips=2),
]
show[-2:] = [pic(W(58), "start", [0, 0, 8, 4], paper=GRN, wave="left", spread=0.42, flips=1),
             {"at": W(58), "fill": "black", "area": [0, 4, 8, 2], "wave": "left", "spread": 0.42, "flips": 1},
             pic(W(60, .55), "address", [0, 4, 8, 2], wave="left", spread=0.5, flips=3),
             pic(W(61, .03), "pay", [0, 0, 8, 2], paper=GRN, wave="left", spread=0.22, flips=1),
             pic(W(64), "once", [0, 2, 8, 2], paper=GRN, wave="left", spread=0.55, flips=2)]
light = [
    {"at": 0, "set": {"house": 0.02, "fill": [0.28, 0.72, 0.78], "tube": 1, "warm": 0.12, "alarm": 0, "dawn": 0, "morning": 0, "sky": 1, "desk": 1}},
    {"at": W(3, -.1), "lamp": "tube", "to": 0.30, "how": "fail", "secs": 0.75},
    {"at": T(4), "set": {"warm": 0.22, "tube": 0.80}, "secs": 0.6},
    {"at": W(9, .02), "lamp": "tube", "to": 0.10, "how": "fail", "secs": 0.7},
    {"at": T(10, -.35), "set": {"warm": 0.05, "tube": 0.75, "sky": 1.25}, "secs": 0.4},
    {"at": T(12, -.35), "set": {"warm": 1.0, "sky": 1.0}, "secs": 0.5},
    {"at": T(22, .15), "set": {"warm": 0.0}, "secs": 1.2},
    {"at": T(24), "set": {"desk": 0.0, "house": 0.0, "fill": [0.09, 0.24, 0.27]}, "secs": 0.9},
    {"at": T(29, -.2), "lamp": "tube", "to": 0.0, "how": "fail", "secs": 0.75},
    {"at": T(29, -.15), "set": {"sky": 0.6}, "secs": 0.8},
    {"at": W(31, -.12), "set": {"alarm": 0.85, "tube": 0.14, "sky": 0.35}, "secs": 0.27},
    {"at": W(40, -.25), "set": {"alarm": 0, "warm": 0.9, "fill": [0.28, 0.58, 0.58], "sky": 0.8, "desk": 0.8, "tube": 0.35}, "secs": 0.6},
    {"at": T(48, .45), "set": {"sky": 0.05}, "secs": 0.7},
    {"at": T(48, .45), "set": {"dawn": 1.0, "morning": 0.55, "fill": [0.85, 0.60, 0.40], "warm": 0.45}, "secs": 1.7},
    {"at": T(54, .1), "set": {"dawn": 1.3, "morning": 0.9, "warm": 0.25}, "secs": 1.0},
    {"at": W(56, -.25), "set": {"house": 1.3, "fill": [3.0, 2.5, 1.9], "tube": 1.3, "dawn": 1.8, "morning": 0.55, "sky": 0.03}, "secs": 0.5},
]
C = [3.5, 2.5]
views = {
    "hook": {"at": C, "across": 10.7, "fov": 46, "az": -25, "el": -13, "ap": 10, "px": [548, 800]},
    "rake": {"at": [3.3, 2.5], "across": 7.6, "fov": 36, "az": -48, "el": -8, "ap": 13, "px": [540, 790], "focus": [6, 4]},
    "hall": {"at": [3.5, 2.2], "across": 24, "fov": 50, "az": -12, "el": -6, "ap": 10, "px": [540, 720]},
    "right": {"at": C, "across": 9.4, "fov": 38, "az": 27, "el": -7, "ap": 13, "px": [540, 860]},
    "above": {"at": C, "across": 14.0, "fov": 52, "az": -24, "el": 24, "ap": 11, "px": [540, 640]},
    "under": {"at": C, "across": 11.2, "fov": 54, "az": 14, "el": -34, "ap": 12, "px": [540, 800]},
    "move": {"path": [{"at": [3.5, 2.5], "across": 12.0, "az": 57, "el": -15, "px": [540, 770]}, {"at": C, "across": 11.6, "az": 25, "el": -10, "px": [540, 785], "s": 0.5}, {"at": C, "across": 9.3, "az": -5, "el": -6, "px": [540, 790]}],
             "fov": 46, "ap": 11, "ease": "soft", "bake": 0.9},
    "tilt": {"at": [3.6, 2.5], "across": 10.7, "fov": 50, "az": -33, "el": -19, "roll": 6, "ap": 13, "px": [540, 800]},
    "read": {"at": C, "across": 9.4, "fov": 40, "az": 5, "el": -13, "ap": 11, "px": [540, 930]},
    "rakeR": {"at": [3.7, 2.5], "across": 8.4, "fov": 36, "az": 44, "el": -9, "ap": 13, "px": [540, 790], "focus": [2, 3]},
    "hall2": {"at": [3.5, 2.5], "across": 18, "fov": 52, "az": 24, "el": -10, "ap": 9, "px": [500, 770]},
    "macro": {"at": [5, 2.0], "across": 2.7, "fov": 30, "az": 34, "el": -15, "ap": 18, "px": [540, 800], "lights": {"morning": 0.3}},
    "hero": {"at": C, "across": 9.9, "fov": 46, "az": -17, "el": -16, "ap": 12, "px": [540, 800]},
    "offer": {"at": C, "across": 10.0, "fov": 40, "az": 15, "el": -5, "ap": 12, "px": [540, 780]},
    "end": {"at": C, "across": 9.7, "fov": 50, "az": -9, "el": -11, "ap": 11, "px": [540, 760]},
}
mv = lambda a, b, **k: {"move": {"from": a, "to": b, **k}}
shots = [
    {"view": "hook", "from": 0, "what": "NO REPLY; the tube dies", **mv({}, {"in": 0.09}, ease="soft")},
    {"view": "rake", "from": T(4), "what": "replies stopped, one flap hangs", "kick": 4, **mv({}, {"in": 0.05, "az": 2})},
    {"view": "hall", "from": T(10, -.45), "what": "somebody walks past", **mv({}, {"in": 0.05})},
    {"view": "right", "from": T(12, -.22), "what": "the copy is questioned", "kick": 3, **mv({}, {"in": 0.05})},
    {"view": "above", "from": T(17, -.05), "what": "second suspect", "kick": 2, **mv({"in": 0.05}, {})},
    {"view": "under", "from": T(21, -.4), "what": "the list is clean", "kick": 3, **mv({}, {"in": 0.04})},
    {"view": "move", "from": T(22, -.1), "what": "round the board while the hall goes dark; one word is left", "kick": 5},
    {"view": "tilt", "from": T(32, -.03), "what": "too much", "kick": 4, **mv({}, {"in": 0.09})},
    {"view": "read", "from": T(38, -.1), "what": "split up", "kick": 3, **mv({}, {"in": 0.03})},
    {"view": "rakeR", "from": T(46, -.3), "what": "own domain", "kick": 3, **mv({}, {"in": 0.05, "az": -2})},
    {"view": "hall2", "from": T(49, .15), "what": "first light", **mv({}, {"in": 0.08})},
    {"view": "macro", "from": T(53, .0), "what": "one flap turns", "kick": 3, **mv({}, {"in": 0.06})},
    {"view": "hero", "from": T(56, -.3), "what": "a reply", "kick": 5, **mv({}, {"in": 0.05})},
    {"view": "offer", "from": T(57, -.02), "what": "start free, the address", "kick": 2, **mv({}, {"in": 0.04})},
    {"view": "end", "from": T(61, -.15), "what": "pay once it works, the hall is awake", "kick": 2, **mv({}, {"in": -0.06}, ease="soft")},
]
film = {
    "theme": {"base": "night-airport",
              "hall": {"set": "", "ceiling": 1.5, "light": 0.02, "show": 0.0, "place": {"drop": 4.0}},
              "lights": [
                  {"name": "tube", "at": [-1.25, -1.2, 0.95], "to": [0, 0, 0.05], "size": [0.8, 0.12], "power": 42, "color": [0.62, 1.0, 0.93]},
                  {"name": "fill", "at": [0.0, 0.6, 1.9], "to": [0, 0.9, -1.3], "size": [3.0, 5.0], "power": 60, "color": [0.80, 0.90, 1.0]},
                  {"name": "warm", "at": [1.2, -1.15, 0.75], "to": [0.0, 0, 0], "size": [0.16, 0.16], "power": 40, "color": [1.0, 0.60, 0.26]},
                  {"name": "alarm", "at": [0.2, -1.3, 0.95], "to": [0, 0, 0], "size": [0.5, 0.2], "power": 50, "color": [1.0, 0.27, 0.18]},
                  {"name": "morning", "at": [-1.5, -1.5, 0.7], "to": [0, 0, 0], "size": [0.8, 0.8], "power": 75, "color": [1.0, 0.78, 0.52]}],
              "frame": {"color": [0.010, 0.030, 0.032], "rough": 0.4}, "box": {"color": [0.010, 0.036, 0.038]}, "rail": {"color": [0.42, 0.30, 0.13], "rough": 0.34, "metal": 1.0},
              "room": {"hum": 0.55, "air": 1.1, "echo": 1.9, "echo_db": -17}},
    "duration": 28.0, "vo_at": 0.3, "board": {"cols": 8, "rows": 6, "title": "", "cell": "tight"},
    "show": show, "light": light, "views": views, "shots": shots,
    "people": [{"at": T(10, -.5), "secs": 1.7, "way": "left", "near": 3.5, "who": "coat", "head": 0.44, "soft": 6}, {"at": T(62, .1), "secs": 2.6, "way": "right", "near": 0.9, "who": "bag", "head": 0.66, "soft": 5}],
    "dust": {"amount": 0.35}, "rain": {"amount": 0.8, "pane": [-1.40, 1.40, 5.15, -0.42, 2.45], "until": T(49)},
    "hits": [{"at": W(9, -.05), "kind": "low"}, {"at": T(29, -.15), "kind": "lamp"}, {"at": W(31), "kind": "low"}, {"at": W(56, -.2), "kind": "lift"}, {"at": W(56), "kind": "low"}],
    "hush": [{"at": W(31, -.24), "secs": 0.4}],
}
(pathlib.Path(__file__).parent / "film.json").write_text(json.dumps(film, indent=1))
