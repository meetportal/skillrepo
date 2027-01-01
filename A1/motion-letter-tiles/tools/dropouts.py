"""Find frames that a browser drew without something, by comparing two renders of the same film (draft and final): such faults fall on
different frames each time, real pictures do not differ.

.venv/bin/python tools/dropouts.py out/v4/<id>_draft.mp4 out/v4/<id>_final.mp4      exit code 1 if frames differ. Both from the same sources; for the final only, a draft alone proves nothing."""
import subprocess
import sys

import numpy as np
from scipy.ndimage import minimum_filter

W, H = 216, 384


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)


a, b = load(sys.argv[1]), load(sys.argv[2])
if len(a) != len(b):
    raise SystemExit(f"{len(a)} and {len(b)} frames: not the same film")
# edges may sit half a pixel apart in the two sizes; only patches of 4 by 4 that differ as a whole count
n = (minimum_filter(np.abs(a - b), size=(1, 4, 4)) > 28).sum((1, 2))
bad = [(int(f), int(n[f])) for f in np.nonzero(n > 8)[0]]
print("frames that differ between the two renders:", bad or "none")
sys.exit(bool(bad))
