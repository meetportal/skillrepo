"""Look for shimmer and strobing in a rendered dot film at the size of a phone.

.venv/bin/python tools/shimmer.py out/v4/<id>_final.mp4 [--from 0 --to 840]

At 270 and 360 px width: how much of the picture goes light-dark-light within three frames. Dots that travel or swell do this a little,
a beating grid or a field that moves by half a gap a frame does it everywhere. Also the brightness of 12 by 21 large tiles: a tile that
goes up and down three times in a second strobes, and a tenth of them at once is a fault. Exit code 1 with a line that begins with FAULT."""
import subprocess
import sys

import numpy as np

if len(sys.argv) < 2 or sys.argv[1].startswith("-"):
    raise SystemExit(__doc__)
path = sys.argv[1]
opt = lambda k, d: int(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
bad = []


def spans(frames, gap=6):
    out = []
    for f in frames:
        if out and f - out[-1][1] <= gap:
            out[-1][1] = f
        else:
            out.append([f, f])
    return out


for w in (270, 360):
    h = w * 16 // 9
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    last, flick, tiles, n = [], [], [], 0
    while len(b := p.stdout.read(w * h)) == w * h:
        a = np.frombuffer(b, np.uint8).reshape(h, w).astype(np.float32)
        tiles.append(a[: h // 21 * 21, : w // 12 * 12].reshape(21, h // 21, 12, w // 12).mean((1, 3)))
        last = (last + [a])[-3:]
        if len(last) == 3:
            u, v = last[1] - last[0], last[1] - last[2]
            back = np.where(u * v > 0, np.minimum(abs(u), abs(v)), 0)
            flick.append((float(back.mean()), float((back > 24).mean() * 100)))
        else:
            flick.append((0.0, 0.0))
        n += 1
    lo, hi = opt("--from", 0), opt("--to", n)
    m, area = np.array(flick).T
    m[:lo] = 0; m[hi:] = 0; area[:lo] = 0; area[hi:] = 0
    print(f"{w} px: light-dark-light, mean {m[lo:hi].mean():.2f}, worst {m.max():.2f} on frame {int(m.argmax()) - 1}, area {area.max():.1f} %")
    # up to a second and a half is a turn of the flock, or two in a row; longer it is shimmer
    run = np.convolve(m, np.ones(10) / 10, "same")
    for a, b in spans(np.flatnonzero(run > 3.2)):
        q = f"at {w} px from {a} to {b} (mean {run[a:b + 1].max():.1f})"
        if b - a >= 45:
            bad.append(f"shimmer {q}: larger gap, larger dots, or slower")
        else:
            print(f"NOTE busy {q}: right for a turn, wrong for a rest")
    if w == 270:
        t = np.array(tiles)[lo:hi]
        turns = np.zeros(len(t))
        for y in range(21):
            for x in range(12):
                s, ext, way, at = t[:, y, x], t[0, y, x], 0, []
                for f, v in enumerate(s):
                    if way >= 0 and v > ext or way <= 0 and v < ext:
                        ext = v; way = way or (1 if v > t[0, y, x] else -1)
                    elif abs(v - ext) > 38:
                        way = 1 if v > ext else -1; ext = v; at.append(f)
                for f in at:
                    if sum(f <= q < f + 30 for q in at) > 5:
                        turns[f] += 1
        for a, b in spans(np.flatnonzero(turns >= 25), 30):
            bad.append(f"parts of the picture flash more than twice in the second after {a + lo}")
print("\n".join("FAULT " + q for q in bad) or "clean")
sys.exit(bool(bad))
