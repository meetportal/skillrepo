"""Find frames that a browser drew without something, by comparing two renders of the same film (draft and final): such faults fall on
different frames each time, real pictures do not differ.

.venv/bin/python tools/dropouts.py out/v4/<id>_draft.mp4 out/v4/<id>_final.mp4      exit code 1 if frames differ. Both from the same sources."""
import subprocess
import sys

import numpy as np

W, H = 216, 384


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)


if len(sys.argv) < 3:
    raise SystemExit("needs two renders of the same film, draft and final; skip it as long as there is only a draft")
for q in sys.argv[1:3]:
    if not __import__("os").path.exists(q):
        raise SystemExit(f"{q} is not there: this compares the draft with the final, run it after the final render")
a, b = load(sys.argv[1]), load(sys.argv[2])
if len(a) != len(b):
    raise SystemExit(f"{len(a)} and {len(b)} frames: not the same film")
n = (np.abs(a - b) > 28).sum((1, 2))
bad = [(int(f), int(n[f])) for f in np.nonzero(n > 30)[0]]
print("frames that differ between the two renders:", bad or "none")
sys.exit(bool(bad))
