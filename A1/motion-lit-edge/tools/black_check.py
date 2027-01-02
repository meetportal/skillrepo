"""After the render: is black still black, does the glow run without steps, does nothing strobe.

.venv/bin/python tools/black_check.py <film.mp4> [ground, for example #04060D]      exit code 1 with a FAULT"""
import subprocess
import sys

import numpy as np

W, H = 540, 960
path = sys.argv[1]
ground = np.array([int(sys.argv[2][i:i + 2], 16) for i in (1, 3, 5)]) if len(sys.argv) > 2 else None
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", "scale=540:960:flags=area:in_color_matrix=bt709,format=rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
bad, mean, top, black, steps = [], [], [], [], []
k = 0
while len(b := p.stdout.read(W * H * 3)) == W * H * 3:
    a = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
    g = a @ np.float32([.2126, .7152, .0722])
    mean.append(g.mean()); top.append((g > 235).mean())
    if k % 15 == 0:
        dark = g < np.percentile(g, 30) + .5
        black.append(np.median(a[dark], 0))
        # steps: in slow, dark gradients neighbouring rows of blocks should differ little by little; count wide flat shelves with a jump of 2 or more between them
        s = np.round(g[:, ::4]); d = np.abs(np.diff(s, axis=0)); zone = (s[:-1] > 8) & (s[:-1] < 60)
        flat = np.stack([d[i:len(d) - 12 + i] for i in range(12)]).max(0) == 0
        e = d[12:][: len(flat)]; n = min(len(flat), len(e)); jump = flat[:n] & (e[:n] >= 2) & zone[:n]
        steps.append(jump.sum() / max(1, zone.sum()))
    k += 1
mean = np.array(mean)
blk = np.median(black, 0)
print(f"{k} frames; black {blk.round(1).tolist()}; mean brightness {mean.min():.1f} to {mean.max():.1f}; steps in the glow {100 * np.max(steps):.2f} % at worst")
if ground is not None and np.abs(blk - ground).max() > 3:
    bad.append(f"the ground is {blk.round().tolist()} in the file and {ground.tolist()} in the film: colour matrix or encoder")
if np.max(steps) > .02:
    bad.append("visible steps in the glow: render with GRAIN=2, or raise the rate")
if max(top) > .03:
    bad.append(f"{100 * max(top):.1f} % of a frame is nearly white at frame {int(np.argmax(top))}: no longer a line of light")
# how often the whole picture goes up and down by more than 8 levels inside a second
peaks, last, way = [], mean[0], 0
for i, v in enumerate(mean):
    if way >= 0 and v < last - 8 or way <= 0 and v > last + 8:
        way = 1 if v > last else -1
        peaks.append(i); last = v
    elif way > 0 and v > last or way < 0 and v < last:
        last = v
pulse = [i for n, i in enumerate(peaks) if n >= 3 and i - peaks[n - 3] < 30]
if pulse:
    bad.append(f"the whole picture pulses at frames {pulse[:6]}")
print("\n".join("FAULT " + q for q in bad) or "clean")
sys.exit(bool(bad))
