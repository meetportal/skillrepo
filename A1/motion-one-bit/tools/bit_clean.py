"""Do the points stay clean in the finished file? Looks at the middle of every point and how far its colour is from the nearest ink of the film.

.venv/bin/python tools/bit_clean.py out/v4/final/<file name>-drive.mp4 reels/<id>/film.json      exit code 1 if more than 1 % of the points are dirty or lost"""
import json
import pathlib
import subprocess
import sys

import numpy as np

film = json.loads(pathlib.Path(sys.argv[2]).read_text())
inks = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in sorted({c for s in film["inks"] for c in s[1:3]})], float)
every, size = 20, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", sys.argv[1]], capture_output=True, text=True, check=True).stdout.strip().strip(",").split(",")
w, h = map(int, size)
if (w, h) != (1080, 1920):
    raise SystemExit(f"{w} x {h}: give the finished film at full size, not the draft")
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"select=not(mod(n\\,{every})),format=rgb24", "-fps_mode", "passthrough", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
worst, all_ = [], []
n = 0
while True:
    raw = p.stdout.read(w * h * 3)
    if len(raw) < w * h * 3:
        break
    a = np.frombuffer(raw, np.uint8).reshape(h, w, 3)[4::8, 4::8].astype(float)   # middles of points of 8 px
    d = np.sqrt(((a[:, :, None] - inks[None, None]) ** 2).sum(3)).min(2)
    bad = float((d > 60).mean())
    all_.append(bad); worst.append((bad, n * every)); n += 1
worst.sort(reverse=True)
print(f"{n} frames looked at: {100 * np.mean(all_):.2f} % dirty points, worst " + ", ".join(f"{100 * b:.1f} % at {f}" for b, f in worst[:4]))
print("(edges of sharp type count a little; scene changes with two pairs of inks are fine)")
sys.exit(np.mean(all_) > .01)
