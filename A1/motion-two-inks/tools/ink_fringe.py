"""Did the encoder keep the print clean? Compares a finished film with its four flat colours.

.venv/bin/python tools/ink_fringe.py out/v4/final/<file>.mp4 "#stock" "#a" "#b" "#third"

Flat: how far the plain areas are from the wanted colour (0 to 255, under 5 is clean). Fringe: share of the pixels 3 to 8 px away from an edge
that are off by more than 24, which is what the eye sees as a dirty rim (under 1 % is clean)."""
import subprocess
import sys

import cv2
import numpy as np

if len(sys.argv) != 6:
    raise SystemExit(__doc__)
cols = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in sys.argv[2:]], np.float32)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "fps=1,scale=1080:1920:in_color_matrix=bt709:out_range=pc,format=rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
flat, rim, worst = [], [], (0, 0)
for n, q in enumerate(np.frombuffer(raw, np.uint8).reshape(-1, 1920, 1080, 3)):
    d = np.stack([np.linalg.norm(q.astype(np.float32) - c, axis=2) for c in cols])
    near, off = d.argmin(0).astype(np.uint8), d.min(0)
    edge = cv2.morphologyEx(near, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
    away = cv2.distanceTransform((~edge).astype(np.uint8), cv2.DIST_L2, 5)
    flat.append(off[away > 10].mean())
    ring = (away >= 3) & (away <= 8)
    rim.append(100 * (off[ring] > 24).mean() if ring.any() else 0)
    worst = max(worst, (rim[-1], n))
bad = max(flat) > 5 or np.mean(rim) > 1
print(f"flat areas off by {np.mean(flat):.1f}, at most {max(flat):.1f}; fringe {np.mean(rim):.2f} %, worst second {worst[1]} with {worst[0]:.2f} %")
print("FAULT the flat colours moved or the edges are dirty: render the final with png frames, never enlarge a draft" if bad else "clean")
sys.exit(bool(bad))
