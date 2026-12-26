"""Judge a marker board plan before anything is rendered: views, framings, word size, safe area, digits, timing. Seconds, no pictures needed.
  board_check.py <id>
"""
import json
import math
import pathlib
import re
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import board_core as bc  # noqa: E402
import board_film as bf  # noqa: E402
import board_ink as bi  # noqa: E402


def framing(c):
    """distance and direction of a view as one point: log of the width of glass in the picture, yaw, pitch"""
    f = bc.basis(c)[0]
    d = abs(c[1]) / max(0.05, abs(f[1]))
    return np.array([math.log2(2 * d * math.tan(math.radians(c[6] / 2))), math.degrees(math.atan2(f[0], abs(f[1]))) / 25, math.degrees(math.asin(f[2])) / 25, 3.0 * (c[1] > 0), c[3] / 1.6, c[5] / 1.2])


def main():
    film = sys.argv[1]
    sp = bc.prepare(bc.load_spec(film))
    P = json.loads((bc.ROOT / "out/board/places" / sp["place"] / "place.json").read_text()) if (bc.ROOT / "out/board/places" / sp["place"] / "place.json").exists() else {}
    mod = bf.load_module(bc.ROOT / "reels" / film / "drawing.py", "drawing")
    L = mod.layers(P, sp)
    L = {k: (v["strokes"] if isinstance(v, dict) else v) for k, v in L.items()}
    for v in L.values():
        if v:
            bi.layer_time(v)
    bad, D = [], float(sp["duration"])
    say = bad.append
    short = D < 20                                         # a test scene: the rules for a whole film do not apply
    if not short and not 24 <= D < 30:
        say(f"length {D} s: must be 24 to under 30")
    S = sp["_shots"]
    if not short and len(S) < 8:
        say(f"{len(S)} shots: at least 8")
    kinds = []
    print("shots")
    for s in S:
        n = s["t1"] - s["t0"]
        a, b = bc.camera({**s, "hand": 0}, s["t0"]), bc.camera({**s, "hand": 0}, s["t1"])
        fa, fb = framing(a), framing(b)
        mv = float(np.linalg.norm(fa - fb))
        fm = framing(bc.camera({**s, "hand": 0}, (s["t0"] + s["t1"]) / 2))
        new = all(np.linalg.norm(fm - k) > 0.55 for k in kinds)
        if new:
            kinds.append(fm)
        print(f"  {s['t0']:5.2f} to {s['t1']:5.2f}  {n:4.2f} s  move {mv:4.2f}{'  new framing' if new else ''}  {s.get('what', '')}")
        if not short and n > 0.25 * D:
            say(f"shot at {s['t0']:.1f}: {n / D * 100:.0f} percent of the film, at most 25")
        if n < 0.6:
            say(f"shot at {s['t0']:.1f}: only {n:.2f} s")
        if mv < 0.05:
            say(f"shot at {s['t0']:.1f}: the camera only drifts ({mv:.2f})")
    if not short and len(kinds) < 6:
        say(f"{len(kinds)} clearly different framings: at least 6")
    first = min([e["t"] + 0.0 for e in sp["_ink"] if e["t"] + e.get("secs", 1) > 0.1 and not e.get("silent")] + [9])
    m0 = np.linalg.norm(framing(bc.camera(S[0], 0)) - framing(bc.camera(S[0], 0.8)))
    if first > 0.8 and m0 < 0.1:
        say("nothing moves before 0.8 s")
    known = set(L)
    for e in sp["_ink"]:
        if e["layer"] not in known:
            say(f"layer {e['layer']} is not in drawing.py")
    print("words")
    for w in sp.get("words", []):
        t0, t1 = bc.when(sp, w["at"]), bc.when(sp, w["until"])
        if re.search(r"\d", w["text"]):
            say(f"{w['text']}: digits")
        if w["layer"] not in L:
            continue
        ss = L[w["layer"]]
        pts = np.vstack([s.p for s in ss])
        rad = max(s.r.max() for s in ss)
        zs = pts[:, 1]
        cap = zs.max() - zs.min()
        cap = w.get("cap", cap / max(1, w["text"].count("/") + 1))
        read, hs = 0.0, []
        for t in np.arange(t0, min(t1, D), 1 / 15):
            sh = bc.shot_at(sp, t)
            c = bc.camera({**sh, "hand": 0}, t)
            q, z = bc.project(c, np.c_[pts[:, 0], np.zeros(len(pts)), pts[:, 1]])
            if z.min() < 0.05:
                continue
            f = bc.basis(c)[3]
            r = rad * f / z.min()
            x0, x1, y0, y1 = q[:, 0].min() - r, q[:, 0].max() + r, q[:, 1].min() - r, q[:, 1].max() + r
            if x1 < 0 or x0 > bc.W or y1 < 0 or y0 > bc.H:
                continue
            if x0 < bc.SAFE[0] - 4 or x1 > bc.SAFE[2] + 4 or y0 < bc.SAFE[1] - 4 or y1 > bc.SAFE[3] + 4:
                hs.append((t, x0, y0, x1, y1))
            else:
                read += 1 / 15
        c = bc.camera({**bc.shot_at(sp, min(t1, D) - 0.05), "hand": 0}, min(t1, D) - 0.05)
        mid = pts.mean(0)
        _, z = bc.project(c, [mid[0], 0, mid[1]])
        px = cap * bc.basis(c)[3] / float(z)
        print(f"  {w['text']:16s} {t0:5.2f} to {t1:5.2f}  letters {px:4.0f} px  inside the safe area {read:4.2f} s")
        if px < (200 if w.get("key", True) and len(w["text"]) <= 10 else 60):
            say(f"{w['text']}: letters {px:.0f} px high")
        if hs:
            t, x0, y0, x1, y1 = hs[len(hs) // 2]
            say(f"{w['text']} at {t:.2f}: outside the safe area, x {x0:.0f} to {x1:.0f}, y {y0:.0f} to {y1:.0f}")
        need = 0.3 * len(w["text"].split()) + 0.35
        if read < need:
            say(f"{w['text']}: readable for {read:.2f} s, needs {need:.2f}")
    v = sp["voice"]
    if v:
        end = sp["vo_at"] + v[-1]["end"]
        if D - end < 1.2:
            say(f"only {D - end:.2f} s after the last word: the offer must stand at least 1.2 s")
    ev = [bc.when(sp, e["at"]) for e in sp.get("sound", [])]
    if ev and (min(ev) < 0 or max(ev) > D):
        say("a sound lies outside the film")
    print("problems" if bad else "no problems" + (" (a short scene: length, number and variety of shots not judged)" if short else ""))
    for b in bad:
        print("  -", b)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
