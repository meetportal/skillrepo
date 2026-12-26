"""Judges a plan before anything is rendered: length, first second, shots and framings, word sizes and safe area, digits, timing against the voice, light changes."""
import re
import sys

import numpy as np

import stage_core as sc

SAFE = (70, 1010, 270, 1300)


def main():
    f = sc.Film(sys.argv[1]).load()
    bad, note = [], []
    D = f.duration
    if not 24 <= D < 30:
        bad.append(f"length {D} s, wanted 24 to 29")
    if f.words:
        end = f.vo_at + f.words[-1]["end"]
        if end > D - 0.4:
            bad.append(f"the voice ends at {end:.2f}, the film at {D}")
    small = bool(f.spec.get("test"))                      # a trial scene: only words, digits and light are judged
    if small:
        bad.clear()
    # shots
    S = f.shots
    if S[0]["t0"] > 0:
        bad.append("no shot at 0")
    if len(S) < 8 and not small:
        bad.append(f"{len(S)} shots, wanted 8 or more")
    fr = []
    print("shot         from   secs  width at focus   direction  height")
    for s in S:
        L = s["t1"] - s["t0"]
        c = f.camera((s["t0"] + s["t1"]) / 2, s)
        d = np.asarray(c["to"]) - c["at"]
        w = 2 * c["focus"] * np.tan(np.radians(c["fov"] / 2)) * 9 / 16
        az, el = np.degrees(np.arctan2(d[0], d[1])), np.degrees(np.arctan2(d[2], np.hypot(d[0], d[1])))
        fr.append((w, az, el, tuple(np.round(c["to"][:2], 0))))
        print(f'{s["name"]:12s} {s["t0"]:5.2f}  {L:5.2f}  {w:5.2f} m   az {az:5.0f} el {el:4.0f}   z {c["at"][2]:.1f}')
        if L / D > 0.25 and not small:
            bad.append(f'shot {s["name"]} takes {L / D:.0%} of the film')
        if L < 0.5:
            note.append(f'shot {s["name"]} is only {L:.2f} s')
    diff = lambda a, b: abs(np.log2(a[0] / b[0])) > 0.42 or abs(a[1] - b[1]) > 17 or abs(a[2] - b[2]) > 12 or np.hypot(a[3][0] - b[3][0], a[3][1] - b[3][1]) > 6
    for a, b, s in zip(fr, fr[1:], S[1:]):
        if not diff(a, b):
            bad.append(f'the cut to {s["name"]} hardly changes the picture: other distance (x1.35) or 17 degrees')
    kinds = []
    for a in fr:
        if all(diff(a, b) for b in kinds):
            kinds.append(a)
    print(f"{len(S)} shots, {len(kinds)} clearly different framings")
    if len(kinds) < 6 and not small:
        bad.append(f"{len(kinds)} different framings, wanted 6")
    moves = []
    for s in S:
        a, b = f.camera(s["t0"] + 1e-3, s), f.camera(s["t1"] - 1e-3, s)
        moves.append(np.linalg.norm(a["at"] - b["at"]) / max(a["focus"], 0.5))
    if max(moves) < 0.35 and not small:
        bad.append("no real camera move: one shot should travel a third of its distance or more")
    # movement in the first second
    A = [f.frame(n)["objects"](0.5)[:, :3].copy() for n in (0, 9, 23)]
    if max(np.abs(A[1] - A[0]).max(), np.abs(A[2] - A[0]).max()) < 0.03:
        bad.append("nothing moves before 0.8 s")
    # words
    print("\nword              on stage         shot         height  box in the picture")
    for a in f.acts:
        for w in a.words:
            if re.search(r"\d", w["text"]):
                bad.append(f'digits in "{w["text"]}"')
            best = None
            for s in S:
                t0, t1 = max(w["from"], s["t0"]), min(w["to"], s["t1"])
                if t1 - t0 < 0.12:
                    continue
                for t in np.linspace(t0, t1 - 1e-3, 3):
                    p, z = f.project(w["box"], t, s)
                    if (z < 0.1).any():
                        continue
                    h = np.linalg.norm(p[1] - p[0])
                    x0, x1, y0, y1 = p[:, 0].min(), p[:, 0].max(), p[:, 1].min(), p[:, 1].max()
                    seen = x1 > 0 and x0 < 1080 and y1 > 0 and y0 < 1920
                    ok = x0 >= SAFE[0] and x1 <= SAFE[1] and y0 >= SAFE[2] and y1 <= SAFE[3]
                    if x1 > 40 and x0 < 1040 and y1 > 60 and y0 < 1860:
                        r = dict(s=s["name"], h=h, x0=x0, x1=x1, y0=y0, y1=y1, ok=ok, secs=t1 - t0, crop=x0 < 0 or x1 > 1080)
                        if best is None or r["s"] != best[-1]["s"]:
                            best = (best or []) + [r]
                        elif not ok:
                            best[-1] = r
            if not best:
                bad.append(f'"{w["text"]}" is never in a picture')
                continue
            for r in best:
                print(f'{w["text"]:16s} {w["from"]:5.2f} to {w["to"]:5.2f}   {r["s"]:10s} {r["h"]:5.0f} px  x {r["x0"]:.0f} to {r["x1"]:.0f}  y {r["y0"]:.0f} to {r["y1"]:.0f}{"" if r["ok"] else "   outside"}')
                if r["crop"]:
                    bad.append(f'"{w["text"]}" is cut by the edge in {r["s"]}')
            if not any(r["ok"] for r in best):
                bad.append(f'"{w["text"]}" is never fully inside the safe area')
            if max(r["h"] for r in best) < 95:
                bad.append(f'"{w["text"]}" is at most {max(r["h"] for r in best):.0f} px high')
            t = sum(r["secs"] for r in best if r["ok"])
            if t < 0.35 + 0.2 * len(w["text"].split()):
                note.append(f'"{w["text"]}" can be read for only {t:.2f} s')
    # brightness changes that are too fast
    t = np.arange(0, D, 1 / 30)
    key = np.array([sum(f.lamp(l["name"], x) * l["power"] * np.mean(l["color"]) for l in f.lights) for x in t])
    jump = [x for x, a, b in zip(t, key, np.roll(key, -3)) if max(a, b) > 1.7 * min(a, b) + 1]
    turns = [x for i, x in enumerate(jump) if i == 0 or x - jump[i - 1] > 0.12]
    for x in turns:
        if sum(1 for y in turns if x <= y < x + 1) > 2:
            bad.append(f"more than two strong light changes within a second at {x:.1f} s")
            break
    big = [e for e in f.events() if e["kind"] in ("slam", "sign", "shred", "trapdoor", "gate", "sink")]
    for e in big:
        d = min((abs(f.vo_at + w["start"] - e["t"]) for w in f.words), default=9)
        if d > 0.12 and f.words:
            note.append(f'{e["act"]} {e["kind"]} at {e["t"]:.2f} is {d:.2f} s away from the start of any word')
    print("\n" + "\n".join(f"note  {n}" for n in note))
    print("\n" + ("\n".join(f"FIX   {b}" for b in dict.fromkeys(bad)) or "no problems"))


if __name__ == "__main__":
    main()
