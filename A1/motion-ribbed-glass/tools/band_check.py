"""Look for steps and dirt that the encoder left in soft light.

.venv/bin/python tools/band_check.py out/v4/final/<name>-drive.mp4 [--n 24]

Takes frames spread over the film. A smooth area is cut into tiles; in each the slow slope of the light is taken away. What is left should be fine noise.
Step: neighbours are equal over long runs and then jump together (contours). Dirt: blotches of 8 to 30 px, wider than noise. Values are in 8 bit levels.
Exit code 1 when more than 6 percent of the smooth tiles of a frame show steps, or blotches are stronger than 1.6 levels."""
import subprocess
import sys

import cv2
import numpy as np

f = sys.argv[1]
n = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 24
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
W, H, T = 1080, 1920, 60
bad = []
print("  sec  smooth  steps%  blotch")
for k in range(n):
    t = (k + .5) * dur / n
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", f, "-frames:v", "1", "-pix_fmt", "gray", "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-"], capture_output=True).stdout
    if len(raw) < W * H:
        continue
    g = np.frombuffer(raw, np.uint8).reshape(H, W).astype(np.float32)
    steps = tiles = 0
    blot = []
    yy, xx = np.mgrid[-1:1:T * 1j, -1:1:T * 1j]
    A = np.stack([np.ones(T * T), xx.ravel(), yy.ravel(), (xx * yy).ravel(), (xx ** 2).ravel(), (yy ** 2).ravel()], 1)
    P = np.linalg.pinv(A)
    for y in range(0, H - T + 1, T):
        for x in range(0, W - T + 1, T):
            q = g[y:y + T, x:x + T]
            r = (q.ravel() - A @ (P @ q.ravel())).reshape(T, T)
            if np.ptp(cv2.GaussianBlur(q, (0, 0), 3)) > 40 or np.abs(r).max() > 7:
                continue  # letters, edges
            tiles += 1
            low = cv2.GaussianBlur(r, (0, 0), 3)[6:-6, 6:-6]
            blot.append(low.std())
            flat = np.mean(q[:, 1:] == q[:, :-1])
            if np.ptp(q) >= 2 and flat > .93:
                steps += 1
    s = 100 * steps / max(1, tiles)
    b = float(np.percentile(blot, 95)) if blot else 0
    print(f"{t:5.1f}  {tiles:5d}  {s:6.1f}  {b:5.2f}")
    if s > 6:
        bad.append(f"steps at {t:.1f} s: {s:.0f} percent of the smooth picture")
    if b > 1.6:
        bad.append(f"blotches at {t:.1f} s: {b:.1f} levels")
print("\n".join("FAULT " + b for b in bad) or "clean")
sys.exit(bool(bad))
