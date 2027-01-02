"""Do the colours of a compressed copy still agree with the render? Compares two files frame by frame.

.venv/bin/python tools/color_check.py out/v4/<id>_final.mp4 out/v4/final/<name>-drive.mp4 [--n 24]

Mean distance of colour in CIE Lab over a small picture, and the worst tenth of it. Over 3 (mean) or 7 (worst tenth) somebody sees it: FAULT, exit code 1.
The render is read with the matrix the renderer used (bt601), the copies with the one they name (bt709)."""
import subprocess
import sys

import cv2
import numpy as np

a, b = sys.argv[1:3]
n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 24
W, H = 270, 480


def load(f):
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=color_space,nb_frames", "-of", "default=nk=1:nw=1", f], capture_output=True, text=True).stdout.split()
    m = "bt709" if "bt709" in probe else "bt601"
    total = int([q for q in probe if q.isdigit()][0])
    step = max(1, total // n)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"select='not(mod(n\\,{step}))',scale={W}:{H}:flags=area:in_color_matrix={m}:in_range=tv:out_range=pc,format=rgb24", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3), step


(x, step), (y, _) = load(a), load(b)
bad = []
for k in range(min(len(x), len(y))):
    p, q = (cv2.cvtColor(v[k].astype(np.float32) / 255, cv2.COLOR_RGB2LAB) for v in (x, y))
    d = np.sqrt(((p - q) ** 2).sum(2))
    worst = float(np.percentile(d, 90))
    if d.mean() > 3 or worst > 7:
        bad.append(f"frame {k * step}: colour is off by {d.mean():.1f}, worst tenth {worst:.1f}")
    if k % 4 == 0:
        print(f"frame {k * step:4d}  mean {d.mean():.2f}  worst tenth {worst:.2f}")
print("\n".join("FAULT " + q for q in bad) or "clean")
sys.exit(bool(bad))
