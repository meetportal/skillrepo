import os, shutil, subprocess, sys, tempfile
import numpy as np

video, entry, comp = sys.argv[1:4]
w, h = 108, 192
raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", video, "-vf", f"scale={w}:{h}:flags=area,format=rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
rgb = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.int16)
a = rgb @ np.array([0.299, 0.587, 0.114])


def d(x, y):
    return float(np.abs(x - y).mean())


def changed(i, j):
    return np.abs(rgb[i] - rgb[j]).max(2)


def torn_area(i, k):
    return ((np.minimum(changed(i, i - 1), changed(i + k - 1, i + k)) > 24) & (changed(i - 1, i + k) < 10)).mean()


bad = set()
for i in range(1, len(a) - 1):
    for k in range(1, 5):
        if i + k >= len(a):
            break
        p, n, s = d(a[i], a[i - 1]), d(a[i + k - 1], a[i + k]), d(a[i - 1], a[i + k])
        if (min(p, n) > 5 and s < 0.5 * min(p, n)) or torn_area(i, k) >= 0.03:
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
blocks = a.reshape(len(a), h // 6, 6, w // 6, 6)
flat = (blocks.std((2, 4)) < 1.0).mean((1, 2))
spread = a.std(1).mean(1) + 1
repeat = np.max([1 - np.abs(a[:, p:] - a[:, :-p]).mean((1, 2)) / spread for p in range(5, 41)], axis=0)
for i in range(1, len(a) - 1):
    for k in range(1, 4):
        if i + k < len(a) and any(x[i:i + k].min() - max(x[i - 1], x[i + k]) >= limit for x, limit in ((flat, 0.04), (repeat, 0.2))):
            bad.update(range(i, i + k))
            break
done = {int(x) for x in sys.argv[4:]}
bad = sorted(bad - done)
print("glitch frames", bad)
if not bad:
    sys.exit(0)

studio = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "studio")
tmp = tempfile.mkdtemp()
env = dict(os.environ, SCALE="1", FORMAT="png")


def still(folder, b):
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(folder, f"f{b:04d}.png"), "-vf", "scale=270:480:flags=area,format=rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, np.uint8).reshape(480, 270, 3).astype(np.int16)


chosen, seen, pending = {}, {b: [] for b in bad}, list(bad)
for attempt in range(6):
    folder = os.path.join(tmp, str(attempt))
    os.mkdir(folder)
    if subprocess.run(["node", "stills.mjs", entry, comp, folder] + [str(b) for b in pending], cwd=studio, env=env, stdout=subprocess.DEVNULL).returncode:
        continue
    for b in pending:
        now = still(folder, b)
        if any((np.abs(now - old).max(2) > 12).mean() < 0.0005 for old in seen[b]):
            chosen[b] = os.path.join(folder, f"f{b:04d}.png")
        seen[b].append(now)
    pending = [b for b in pending if b not in chosen]
    if not pending:
        break
if pending:
    sys.exit(f"no two matching stills for {pending}")

inputs, chain, last = [], [], "[0:v]"
for k, b in enumerate(bad):
    inputs += ["-i", chosen[b]]
    out = f"[v{k}]"
    chain.append(f"{last}[{k + 1}:v]overlay=0:0:enable='eq(n\\,{b})'{out}")
    last = out
fixed = video + ".fixed.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-threads", os.environ.get("FFMPEG_THREADS", "2"), "-i", video] + inputs + ["-filter_complex", ";".join(chain), "-map", last, "-map", "0:a?", "-threads", os.environ.get("FFMPEG_THREADS", "2"), "-c:v", "libx264", "-x264-params", "threads=2", "-preset", "slow", "-crf", "10", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "copy", "-movflags", "+faststart", fixed], check=True)
check = subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-threads", "2", "-i", fixed, "-f", "null", "-"], capture_output=True, text=True)
if check.returncode or check.stderr.strip():
    sys.exit(f"repaired file does not decode, original kept: {check.stderr[:200]}")
os.replace(fixed, video)
shutil.rmtree(tmp, ignore_errors=True)
print("repaired", len(bad), flush=True)
os.execv(sys.executable, [sys.executable, os.path.abspath(__file__), video, entry, comp] + [str(b) for b in sorted(done.union(bad))])
