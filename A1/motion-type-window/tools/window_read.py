"""Does each word read from its silhouette? Compares a drawn frame with its mask (type black on white) at phone size.

.venv/bin/python tools/window_read.py <entry.ts, from studio> <Comp> <frame>[,<frame> ...]          needs the film component to pass `mask` on to <Windows>

One small accent inside a letter is allowed (a fifth of its area). For every frame: how much of the outline of the letters can be seen (edge) and how much stronger the outline is than the picture inside (calm).
edge under 0.93 or calm under 0.7: FAULT, the word breaks up there, exit code 1. Calm under 1.3: NOTE, judge it by eye."""
import json
import os
import pathlib
import subprocess
import sys
import tempfile

import cv2
import numpy as np

root = pathlib.Path(__file__).resolve().parent.parent
entry, comp, frames = sys.argv[1], sys.argv[2], [int(q) for a in sys.argv[3:] for q in a.split(",")]
bad = False
with tempfile.TemporaryDirectory() as tmp:
    for name, props in (("film", {}), ("mask", {"mask": True})):
        r = subprocess.run(["node", "stills.mjs", entry, comp, f"{tmp}/{name}", *map(str, frames)], cwd=root / "studio", env={**os.environ, "SCALE": "0.5", "FORMAT": "png", "PROPS": json.dumps(props)}, capture_output=True, text=True)
        if r.returncode:
            sys.exit(r.stderr[-1500:])
    for f in frames:
        pic, mask = (cv2.resize(cv2.imread(f"{tmp}/{n}/f{f:04d}.png"), (270, 480), interpolation=cv2.INTER_AREA) for n in ("film", "mask"))
        lab = cv2.cvtColor((pic / 255).astype(np.float32), cv2.COLOR_BGR2LAB)
        ink = (mask[..., 0] < 128).astype(np.uint8)
        k = np.ones((3, 3), np.uint8)
        ins, out = cv2.erode(ink, k), 1 - cv2.dilate(ink, k)
        if ink.sum() < 60:
            print(f"{f:5d}  no type"); continue
        # for each point of the outline: colour just inside against colour just outside
        edge = cv2.morphologyEx(ink, cv2.MORPH_GRADIENT, k) > 0
        def near(m):
            w = cv2.blur(m.astype(np.float32), (5, 5)); return np.dstack([cv2.blur(lab[..., c] * m, (5, 5)) / np.maximum(w, 1e-6) for c in range(3)]), w > .04
        a, ok1 = near(ins); b, ok2 = near(out)
        use = edge & ok1 & ok2
        if use.sum() < 30:
            print(f"{f:5d}  type too small to judge"); continue
        d = np.linalg.norm(a - b, axis=2)[use]
        # letter by letter: how far the picture inside strays from its own middle colour, against how far the sheet is away
        n, part = cv2.connectedComponents(ink)
        full = np.linalg.norm(a - b, axis=2)
        calm = []
        for q in range(1, n):
            m = (part == q) & (ins > 0)
            rim = (cv2.dilate((part == q).astype(np.uint8), k) > 0) & use
            if m.sum() < 60 or rim.sum() < 20:
                continue
            c0 = lab[m]
            calm.append(np.median(full[rim]) / max(6, np.percentile(np.linalg.norm(c0 - np.median(c0, axis=0), axis=1), 80)))
        e, c = float((d > 26).mean()), float(np.percentile(calm, 10)) if calm else 9.9
        no = e < .93 or c < .7
        bad |= no
        print(f"{f:5d}  edge {e:.2f}  calm {c:.1f}{'  FAULT the word breaks up' if no else '  NOTE the picture inside is as strong as the edge: look at it 270 px wide' if c < 1.3 else ''}")
sys.exit(bad)
