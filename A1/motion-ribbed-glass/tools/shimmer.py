"""Do the ribs flicker at phone size? Measured on the finished or draft film, scaled to 270 px width.

.venv/bin/python tools/shimmer.py out/v4/<NN>_draft.mp4 [--top 8]

A pixel flickers when it goes up and straight down again, or down and up, from one frame to the next: a moving edge does not do that, a rib that runs too fast does.
Prints the worst moments. Exit code 1 when a frame has more than 5 percent of flickering pixels for three frames in a row."""
import subprocess
import sys

import numpy as np

f = sys.argv[1]
top = int(sys.argv[sys.argv.index("--top") + 1]) if "--top" in sys.argv else 8
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "scale=270:480:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
v = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270).astype(np.int16)
d = np.diff(v, axis=0)
turn = (d[:-1] * d[1:] < 0) & (np.minimum(np.abs(d[:-1]), np.abs(d[1:])) > 9)
share = np.concatenate([[0], 100 * turn.mean((1, 2)), [0]])
print("mean share of flickering pixels %.3f %%" % share.mean())
for i in np.argsort(share)[::-1][:top]:
    print(f"frame {i:4d}  {share[i]:5.2f} %")
run = bad = 0
for i, s in enumerate(share):
    run = run + 1 if s > 5 else 0
    if run == 3:
        bad += 1
        print(f"FAULT flicker from frame {i - 2}: more than 5 percent of the pixels. A pane that slides: still: true. A door or a pane that turns: power 0.25 and light 0.4 in the same key, 44 to 52 frames, or ribs of 96. Otherwise less contrast behind the glass")
print("clean" if not bad else "")
sys.exit(bool(bad))
