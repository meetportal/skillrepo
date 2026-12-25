"""Reads a storyboard and lists what is wrong with it, in seconds: python tools/stitch/check.py <reel>

Per shot: length, share, distance and angle; per word: where it stands in the picture when it is finished, how high its
letters are, and how far its last stitch lands from the spoken word it is keyed to."""
import json
import math
import re
import sys

import numpy as np

import core
import letters

SAFE = (70, 270, 1010, 1300)


def box(p):
    w, c = letters.width(p["text"], p["cap"], weight=p.get("weight", .215), track=p.get("track", .10)) / 2, p["cap"]
    pts = np.array([(-w, 0), (w, 0), (w, c * p.get("tall", 1)), (-w, c * p.get("tall", 1))]) * p.get("scale", 1)
    r = math.radians(p.get("rot", 0))
    return pts @ np.array([[math.cos(r), math.sin(r)], [-math.sin(r), math.cos(r)]]) + p.get("at", (0, 0))


def main():
    film = core.Film(sys.argv[1])
    d, bad = film.d, []
    if not 30 <= film.duration <= 35:
        bad.append(f"the film is {film.duration} s long, wanted 30 to 35")
    if film.words and film.words[-1]["end"] + film.vo_at > film.duration - .4:
        bad.append("the voice runs into the end of the film")
    if len(film.shots) < 8:
        bad.append("fewer than 8 shots")
    seen, share = [], {}
    for i, s in enumerate(film.shots):
        n = s["t1"] - s["t0"]
        c0, c1 = core.camera(film, i, s["t0"]), core.camera(film, i, s["t1"])
        print(f"\nshot {i:2d} {s['t0']:5.2f} s  {n:4.2f} s {n / film.duration:4.0%}  {s['set']:9s} across {c0['across']:.1f} to {c1['across']:.1f}  el {c0['el']:.0f} to {c1['el']:.0f}  az {c0['az']:.0f} to {c1['az']:.0f}   {s.get('what', '')}")
        if n / film.duration > .25:
            bad.append(f"shot {i} is {n / film.duration:.0%} of the film")
        share[s["set"]] = share.get(s["set"], 0) + n / film.duration
        if seen:
            p = seen[-1]
            if abs(p["el"] - c0["el"]) < 10 and abs(p["az"] - c0["az"]) < 12 and .8 < p["across"] / c0["across"] < 1.25 and np.hypot(*(p["at"] - c0["at"])[:2]) < 2.5:
                bad.append(f"shot {i} looks like the end of the shot before it: change distance, angle or place")
        seen.append(c1)
        S = d["sets"][s["set"]]
        end = min([s["t1"] - .04] + ([film.t(S["turn"][0]["t"])] if S.get("turn") else []))
        for p in S.get("pieces", []):
            if p["make"] != "word" or i not in p.get("shots", [i]):
                continue
            land = film.t(p["sew"][1]) if "sew" in p else -1
            gone = film.t(p["pull"][0]) if "pull" in p else 1e9
            t = max(s["t0"] + .04, land) if land < s["t1"] else None
            if S.get("turn") and t is not None and t > film.t(S["turn"][0]["t"]):       # the hoop is turning or turned: look at it
                continue
            if t is None or gone < s["t0"]:
                continue
            notes = []
            for tt in (t, min(end, gone)):
                q = core.project(core.camera(film, i, tt), box(p))
                x0, y0, x1, y1 = *q.min(0), *q.max(0)
                if x1 < 0 or x0 > 1080 or y1 < 0 or y0 > 1920:
                    notes.append("out of the picture")
                elif x0 < 0 or x1 > 1080:
                    notes.append("CUT BY THE EDGE")
                elif x0 < SAFE[0] - 8 or x1 > SAFE[2] + 8 or y0 < SAFE[1] - 8 or y1 > SAFE[3] + 8:
                    notes.append(f"outside the safe zone ({x0:.0f}-{x1:.0f}, {y0:.0f}-{y1:.0f})")
            high = np.hypot(*(q[3] - q[0]))
            say = ""
            if s["t0"] - .3 <= land <= s["t1"]:
                key = re.match(r"w(\d+)", str(p["sew"][1]))
                if key:
                    w = film.words[int(key[1])]
                    say = f"lands {(land - film.vo_at - w['start']) * 30:+.0f} frames after “{w['text']}” begins"
            print(f"         {p['text']:13s} {high:4.0f} px high  {say}  {'; '.join(dict.fromkeys(notes))}")
            for k in dict.fromkeys(notes):
                if k != "out of the picture":
                    bad.append(f"shot {i}: {p['text']} {k}")
            if high < 110 and "out of the picture" not in notes:
                bad.append(f"shot {i}: {p['text']} is only {high:.0f} px high")
    for name, s in d["sets"].items():                                  # names that lead nowhere
        ids = {p.get("id") for p in s.get("pieces", []) + s.get("props", [])}
        for p in s.get("props", []):
            for k in ("from", "to"):
                e = str(p.get(k, "")).split(":")
                if p["kind"] == "line" and e[0] in ("piece", "spool") and e[1] not in ids:
                    bad.append(f"set {name}: a line points at {e[1]!r}, which is not there")
    print("\nshare of each set:", ", ".join(f"{k} {v:.0%}" for k, v in share.items()))
    print("\n" + ("\n".join("!! " + b for b in bad) if bad else "no problems"))
    json.dump(bad, open(film.dir / "check.json", "w")) if "--save" in sys.argv else None


if __name__ == "__main__":
    main()
