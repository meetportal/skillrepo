"""Is the film calm? Looks for what fine lines do on a phone: false patterns when the picture is made small, and places that flicker.

.venv/bin/python tools/calm_check.py <film.mp4>      a finished file, or a draft of half size (then only 540 and 270 count). About 30 s.

false: how far the broad picture changes when a phone scales badly (nearest two pixels) instead of well, in levels of 255, worst frame.
flick: share of the picture that turns light and dark more than three times within a second by more than 25 levels, worst second.
Sizes under the full one are encoded again as a social app does it. Exit code 1 with a line that starts with FAULT."""
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np

LIMIT = {"false": 9.0, "flick": 0.08}
f = sys.argv[1]
w0 = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width", "-of", "csv=p=0", f], capture_output=True, text=True, check=True).stdout.strip().strip(","))


def frames(path, w, flags):
    h = w * 16 // 9
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-threads", "2", "-i", path, "-vf", f"scale={w}:{h}:flags={flags},format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(w * h)) == w * h:
        yield np.frombuffer(b, np.uint8).reshape(h, w)


def broad(a):
    # places of about 80 px of the full picture: wider than two lines, so that a line passing by is no flicker
    return cv2.resize(a, (14, 24), interpolation=cv2.INTER_AREA).astype(np.float32)


def look(w, tmp):
    path = f
    if w < w0:
        path = f"{tmp}/{w}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", "2", "-i", f, "-an", "-vf", f"scale={w}:{w * 16 // 9}:flags=bilinear", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-b:v", "900k" if w >= 540 else "350k", path], check=True)
    seen = np.array([broad(a) for a in frames(path, w, "area")])
    return seen


with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(2) as pool:
    sizes = [w for w in (1080, 540, 270) if w <= w0]
    got = dict(zip(sizes, pool.map(lambda w: look(w, tmp), sizes)))
    true = got[sizes[0]] if w0 > 540 else np.array([broad(a) for a in frames(f, w0, "area")])
    rough = {w: np.array([broad(a) for a in frames(f, w, "neighbor")]) for w in sizes if w < w0}
bad = []
for w, v in got.items():
    line = f"{w:>5} px"
    if w in rough:
        # one hard neighbour pick is the worst a player does; a good half of it is what bilinear leaves
        d = np.abs((rough[w] + v) / 2 - true)
        e = d.mean((1, 2)); k = int(e.argmax()); line += f"   false {e[k]:5.1f} at frame {k}"
        if e[k] > LIMIT["false"]:
            bad.append(f"{w} px: a false pattern near frame {k}: wider pitch or thicker lines there")
    # turns of each place: extremes more than 25 levels apart
    last, way, turns = v[0].copy(), np.zeros(v[0].shape), np.zeros((len(v), *v[0].shape), np.float32)
    for i, a in enumerate(v):
        d = a - last; s = np.where(np.abs(d) > 25, np.sign(d), 0)
        turns[i] = (s != 0) & (s != way)
        way = np.where(s != 0, s, way); last = np.where((s != 0) | (d * way > 0), a, last)
    c = np.cumsum(np.concatenate([np.zeros((1, *v[0].shape)), turns]), 0); n = min(30, len(v))
    share = ((c[n:] - c[:-n]) > 6).mean((1, 2)); k = int(share.argmax())
    line += f"   flick {100 * share[k]:5.1f} % in the second after {k}"
    if share[k] > LIMIT["flick"]:
        bad.append(f"{w} px: {100 * share[k]:.0f} % of the picture flickers in the second after frame {k}: let the fields move slower against each other")
    print(line)
print("\n".join("FAULT " + b for b in bad) or "clean")
sys.exit(bool(bad))
