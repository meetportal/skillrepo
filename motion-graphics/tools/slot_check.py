"""Judges a film plan before anything is rendered: views, framings, word size, safe area, digits, timing, light changes, the offer."""
import argparse
import math
import pathlib
import re
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import slot_core as sc  # noqa: E402

SAFE = (70, 270, 1010, 1300)
WIN = dict(z=1.425, pitch=0.150, y=0.225, r=0.185, face=0.145)
SIGN = {"marquee": (1.74, 0.76, 0.235), "pay": (1.135, 0.76, 0.185)}
PLATE = (0.865, 0.62, 0.13)


def box(cam, pts):
    q, z = cam.project(np.array(pts))
    if (z < 0.05).any():
        return None
    return [*q.min(0), *q.max(0)]


def drum_word(cam, first=0, last=4):
    pts = []
    for i in (first, last):
        x = (i - 2) * WIN["pitch"]
        for dx in (-0.055, 0.055):
            for a in (-0.44, 0.44):
                pts.append((x + dx, WIN["y"] - WIN["r"] * math.cos(a), WIN["z"] + WIN["r"] * math.sin(a)))
    return box(cam, pts)


def letter_height(cam):
    a, b = (cam.project(np.array([0, WIN["y"] - WIN["r"] * math.cos(q), WIN["z"] + WIN["r"] * math.sin(q)]))[0] for q in (-0.44, 0.44))
    return float(np.linalg.norm(a - b))


def outside(b):
    return b is None or b[0] < SAFE[0] - 2 or b[1] < SAFE[1] - 2 or b[2] > SAFE[2] + 2 or b[3] > SAFE[3] + 2


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--film", default="film.json")
    a = ap.parse_args()
    s = sc.load(a.id, a.film)
    bad = []
    say = bad.append
    D = s["duration"]
    if not 24 <= D < 30:
        say(f"the film is {D} s long, it must be 24 to 29.9")
    elif D > 29.05:
        say(f"the film is {D} s long, over 29")
    if s["words"] and s["words"][-1]["end"] + s["vo_at"] > D:
        say(f"the voice ends at {s['words'][-1]['end'] + s['vo_at']:.2f} s, after the film")
    print(f"{D} s, {len(s['shots'])} shots, {len(s['views'])} views\n")
    use = {}
    for i, h in enumerate(s["shots"]):
        L = h["t1"] - h["t0"]
        use[h["view"]] = use.get(h["view"], 0) + L
        v = s["views"][h["view"]]
        said = " ".join(w["text"] for w in s["words"] if h["t0"] <= w["start"] + s["vo_at"] < h["t1"])
        c = sc.Cam(sc.view_at(s, h, h["t1"] - 0.02))
        print(f"{i:2} {h['t0']:5.2f}-{h['t1']:5.2f} {h['view']:<12} {'path ' if 'path' in v else 'still'} letters {letter_height(c):4.0f} px | {h.get('what', '')} | \"{said}\"")
        if L < 0.7:
            say(f"shot {i} is only {L:.2f} s")
        if "path" not in v and L > 4.3:
            say(f"shot {i}: a still view for {L:.1f} s")
    for k, L in use.items():
        if L > 0.25 * D:
            say(f"view {k} fills {100 * L / D:.0f} percent of the film (limit 25)")
    if len(s["shots"]) < 8:
        say("fewer than 8 shots")
    # framings that really differ: distance by half, or 20 degrees, or another place on the machine
    kinds = []
    for k in use:
        h = next(h for h in s["shots"] if h["view"] == k)
        q = sc.view_at(s, h, h["t0"])
        if all(max(q["dist"] / p["dist"], p["dist"] / q["dist"]) > 1.45 or abs(q["az"] - p["az"]) > 19 or abs(q["el"] - p["el"]) > 14 or np.linalg.norm(np.subtract(q["at"], p["at"])) > 0.3 for p in kinds):
            kinds.append(q)
    if len(kinds) < 6:
        say(f"only {len(kinds)} clearly different framings, at least 6")
    for x, y in zip(s["shots"], s["shots"][1:]):
        p, q = sc.view_at(s, x, x["t1"] - 0.02), sc.view_at(s, y, y["t0"])
        if max(q["dist"] / p["dist"], p["dist"] / q["dist"]) < 1.3 and abs(q["az"] - p["az"]) < 15 and abs(q["el"] - p["el"]) < 12 and np.linalg.norm(np.subtract(q["at"], p["at"])) < 0.2:
            say(f"the cut at {y['t0']:.2f} s jumps: {x['view']} and {y['view']} look alike (change az by 15 degrees, el by 12, dist by a third or the place by 0.2 m)")
    if not any("path" in s["views"][h["view"]] for h in s["shots"]):
        say("no real camera move (a view with a path)")
    # drums
    dr = sc.Drums(s)
    for sp, q in zip(dr.spins, sorted(s["spins"], key=lambda e: sc.when(s, e["at"]))):
        t = max(x["stop"] for x in sp["drum"])
        if t > D:
            continue
        h = sc.shot_at(s, t + 0.05)
        c = sc.Cam(sc.view_at(s, h, min(t + 0.3, h["t1"] - 0.02)))
        word = "".join(x.split(":")[0][0] if len(x.split(":")[0]) == 1 else "*" for x in q["land"])
        if not word.strip("*"):
            continue                                             # only symbols, nothing to read
        b, lh = drum_word(c), letter_height(c)
        rest = min([x["start"] for o in dr.spins for x in o["drum"] if x["start"] > t] + [h["t1"]]) - t
        rest = min(rest, h["t1"] - t)
        print(f"   drums {word} at {t:.2f}, readable {rest:.2f} s, {lh:.0f} px high in {h['view']}")
        if t > 0.1 and outside(b):
            say(f"{word} at {t:.2f} s leaves the safe area in view {h['view']}: {[round(x) for x in b] if b else 'behind the camera'}")
        if lh < (150 if h is s["shots"][-1] else 185):       # the offer shares the picture with two signs
            say(f"{word} is {lh:.0f} px high in view {h['view']}, wanted {150 if h is s['shots'][-1] else 185} or more: go closer or more frontal")
        if rest < 0.55:
            say(f"{word} stands for only {rest:.2f} s before the cut or the next spin")
    # signs in the shots where they are meant to be read
    for k, (z, w, hh) in SIGN.items():
        for e in s.get("signs", {}).get(k, []):
            for h in s["shots"]:
                if k in h.get("read", []) and h["t0"] - 0.01 <= max(sc.when(s, e["at"]), h["t0"]) < h["t1"]:
                    c = sc.Cam(sc.view_at(s, h, h["t1"] - 0.02))
                    b = box(c, [(x, 0.014, z + y) for x in (-w * 0.45, w * 0.45) for y in (-hh * 0.4, hh * 0.4)])
                    if e["text"] and outside(b):
                        say(f"sign {k} \"{e['text']}\" leaves the safe area in {h['view']}: {[round(x) for x in b] if b else ''}")
    # words
    text = [e["text"] for k in s.get("signs", {}) for e in s["signs"][k]] + [m.get(k, "") for m in s.get("machines", [s.get("machine", {})]) for k in ("plate", "warm", "dial")]
    for x in text:
        if re.search(r"\d", x):
            say(f"a digit on screen: {x}")
        if "only pay once" in x.lower().replace("\n", " ") or re.search(r"pay once\s*$", x.lower()):
            say(f"\"{x}\" can be read as paying one time")
    if not any("mailinfra.co" in x.lower() for x in text):
        say("mailinfra.co is not on any sign")
    last = max([sc.when(s, e["at"]) for k in s.get("signs", {}) for e in s["signs"][k]] + [max(x["stop"] for x in sp["drum"]) for sp in dr.spins if max(x["stop"] for x in sp["drum"]) < D])
    print(f"   the offer is complete at {last:.2f}, stands {D - last:.2f} s")
    if D - last < 1.2:
        say("the offer stands for less than 1.2 s")
    # light: strong changes in any second
    G = np.array([sum(float(v.mean()) * wt for k, v in sc.lamps(s, t).items() for wt in [{"key": 0.4, "room": 0.3, "drums": 0.25, "marquee": 0.25, "alarm": 0.25, "sun": 0.3, "bulbs": 0.1, "bulbs2": 0.1}.get(k, 0.05)]) for t in np.arange(0, D, 1 / 30)])
    ch = [i for i in range(3, len(G)) if abs(G[i] - G[i - 3]) > 0.22 * max(G[i], G[i - 3], 0.2)]
    st = [c for n, c in enumerate(ch) if not n or c - ch[n - 1] > 3]
    for i, c in enumerate(st):
        if sum(1 for d in st if 0 <= d - c < 30) > 2:
            say(f"more than two strong light changes in the second from {c / 30:.2f}")
            break
    # something moves before 0.8 s
    if not any(abs(v) > 0.05 for t in (0.1, 0.4, 0.7) for _, _, v in dr.at(t)) and not sc.moving(s, 0, 0.8) and not any(sc.when(s, c["at"]) < 0.8 for c in s.get("coins", [])):
        say("nothing moves in the first 0.8 s")
    print("\n" + ("\n".join(f"PROBLEM {i + 1}: {x}" for i, x in enumerate(bad)) if bad else "no problems"))


if __name__ == "__main__":
    main()
