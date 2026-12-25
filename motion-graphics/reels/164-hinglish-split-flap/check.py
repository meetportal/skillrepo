"""Where every word stands in the frame while it can be read: inside x 70 to 1010 and y 270 to 1300, letter height, how long."""
import re
import numpy as np
import plan as P
import place_size as G
tiles = []
F = P.solve(tiles)
for p in P.problems(F):
    print("PROBLEM", p)
rows = {"m": (G.MARQ, G.MARQ_Z), "b": (G.BELL, G.BELL_Z)}
words = []
for f in range(P.N):
    t = f / P.FPS
    for r, (R, z) in rows.items():
        s = ""
        for c in range(R["n"]):
            top, bot, air = P.shown(F, f"{r}{c}", t)
            q = [e for e in air if t < e["t1"]]
            s += top.split(":")[1] if top.startswith("w:") and not q else ("~" if q else " ")
        if "~" not in s and s.strip():
            i, j = len(s) - len(s.lstrip()), len(s.rstrip())
            x0, x1, h = (i - R["n"] / 2) * R["pitch"], (j - R["n"] / 2) * R["pitch"], R["l"] * .85
            words.append((f, r, s.strip(), [(x, 0, z + k) for x in (x0, x1) for k in (-h, h)]))
    d = [P.shown(F, f"d{i}", t) for i in range(3)]
    if all(x[0].startswith("L:") and not [e for e in x[2] if t < e["t1"]] for x in d):
        words.append((f, "d", "".join(x[0].split(":")[1] for x in d), [((i) * .374 + s * .13, -.03, G.DRUM_Z + k) for i in (-1, 1) for s in (-1, 1) for k in (-.19, .19)]))
seen = {}
for f, r, s, pts in words:
    c = P.camera(P.shot_of(f), f / P.FPS)
    q = np.array([P.project(c, p) for p in pts])
    k = (P.shot_of(f)["name"], r, s, )
    h = min(abs(q[0, 1] - q[1, 1]), abs(q[-1, 1] - q[-2, 1]))
    ok = q[:, 0].min() >= 70 and q[:, 0].max() <= 1010 and q[:, 1].min() >= 270 and q[:, 1].max() <= 1300
    seen.setdefault(k, []).append((f, *q.min(0), *q.max(0), h, ok))
for k, v in seen.items():
    a = np.array(v, float)
    print(f"{k[0]:8}{k[1]} {k[2]:12} {int(a[0, 0])}-{int(a[-1, 0])} {len(a):3} fr  x {a[:, 1].min():5.0f}..{a[:, 3].max():5.0f}  y {a[:, 2].min():5.0f}..{a[:, 4].max():5.0f}  letters {a[:, 5].min():.0f}-{a[:, 5].max():.0f}  inside {int(a[:, 6].sum())}")
