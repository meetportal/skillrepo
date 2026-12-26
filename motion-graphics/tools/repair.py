import os, shutil, subprocess, sys, tempfile
import numpy as np

video, entry, comp = sys.argv[1:4]
w, h = 108, 192
raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", video, "-vf", f"scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)


def d(x, y):
    return float(np.abs(x - y).mean())


bad = set()
for i in range(1, len(a) - 1):
    for k in range(1, 5):
        if i + k >= len(a):
            break
        p, n, s = d(a[i], a[i - 1]), d(a[i + k - 1], a[i + k]), d(a[i - 1], a[i + k])
        if min(p, n) > 5 and s < 0.5 * min(p, n):
            bad.update(range(i, i + k))
            break
if len(a) > 2 and d(a[0], a[1]) > 5 and d(a[1], a[2]) < 0.5 * d(a[0], a[1]):
    bad.add(0)
if len(a) > 2 and d(a[-1], a[-2]) > 5 and d(a[-2], a[-3]) < 0.5 * d(a[-1], a[-2]):
    bad.add(len(a) - 1)
std = a.std((1, 2))
for i in range(len(a)):
    near = np.concatenate([std[max(0, i - 6):i], std[i + 1:i + 7]])
    if len(near) and std[i] < 0.5 * np.median(near):
        bad.add(i)
done = {int(x) for x in sys.argv[4:]}
bad = sorted(bad - done)
print("glitch frames", bad)
if not bad:
    sys.exit(0)

studio = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "studio")
tmp = tempfile.mkdtemp()
queue = [str(f) for b in bad for f in (b, b)]
env = dict(os.environ, SCALE="1", FORMAT="png")
for attempt in range(3):
    if subprocess.run(["node", "stills.mjs", entry, comp, tmp] + queue, cwd=studio, env=env, stdout=subprocess.DEVNULL).returncode == 0:
        break
else:
    sys.exit("stills failed three times")

inputs, chain, last = [], [], "[0:v]"
for k, b in enumerate(bad):
    inputs += ["-i", os.path.join(tmp, f"f{b:04d}.png")]
    out = f"[v{k}]"
    chain.append(f"{last}[{k + 1}:v]overlay=0:0:enable='eq(n\\,{b})'{out}")
    last = out
fixed = video + ".fixed.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", os.environ.get("FFMPEG_THREADS", "2"), "-i", video] + inputs + ["-filter_complex", ";".join(chain), "-map", last, "-map", "0:a?", "-threads", os.environ.get("FFMPEG_THREADS", "2"), "-c:v", "libx264", "-x264-params", "threads=2", "-preset", "slow", "-crf", "10", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "copy", "-movflags", "+faststart", fixed], check=True)
os.replace(fixed, video)
shutil.rmtree(tmp, ignore_errors=True)
print("repaired", len(bad), flush=True)
os.execv(sys.executable, [sys.executable, os.path.abspath(__file__), video, entry, comp] + [str(b) for b in sorted(done.union(bad))])
