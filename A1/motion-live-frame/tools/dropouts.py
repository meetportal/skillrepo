"""Find frames that a browser drew without something, by comparing two renders of the same film (draft and final): such faults fall on
different frames each time, real pictures do not differ.

.venv/bin/python tools/dropouts.py out/v4/<id>_draft.mp4 out/v4/<id>_final.mp4      exit code 1 if frames differ. Both from the same sources."""
import subprocess
import sys

import numpy as np

if len(sys.argv) != 3:
    raise SystemExit("usage: dropouts.py <draft.mp4> <final.mp4>: needs both renders of the same film, so run it after the final")
W, H = 216, 384


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)


a, b = load(sys.argv[1]), load(sys.argv[2])
if len(a) != len(b):
    raise SystemExit(f"{len(a)} and {len(b)} frames: not the same film")
d = np.abs(a - b) > 28
for axis in (1, 2):   # the edge of a moving pane lies half a pixel elsewhere at half size: only what is three pixels thick both ways counts
    d = d & np.roll(d, 1, axis) & np.roll(d, 2, axis)
n = d.sum((1, 2))
bad = [(int(f), int(n[f])) for f in np.nonzero(n > 10)[0]]
print("frames that differ between the two renders:", bad or "none")
sys.exit(bool(bad))
