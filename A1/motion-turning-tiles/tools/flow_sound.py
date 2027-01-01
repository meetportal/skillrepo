"""Sound for motion-turning-tiles: small tuned sounds, a tonal bed and the mix, all made here.

.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]

film.json (written by tools/tile_check.ts) holds "frames", "roll": [[speed px a frame, x 0 to 1], ...] a frame with its level "roll_db", "bed": [{"from", "to", "chord": ["D2","A2","E3"], "db", "bright", "fade", "fall"}] and
"sounds": [{"f": frame of contact, "s": name, "db", "note", "len" (frames), "to" (note), "pan", "big" (clack only)}]
Names: clack flap scrape ratchet knock bump (the tiles make these themselves), tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat dot lift swish sheet crease land pat stamp tear ink. Level -20 is a clear event, -30 a detail.
Every sound starts on its frame; air is centred on it. Master: -14 LUFS, true peak under -1 dB."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from mix import VOICE_CHAIN  # noqa: E402

R, FPS = 48000, 30
rng = np.random.default_rng(11)
STEP = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def hz(n):
    m = re.fullmatch(r"([A-G])([#b]?)(\d)", n)
    return 440 * 2 ** ((STEP[m[1]] + {"#": 1, "b": -1, "": 0}[m[2]] + 12 * (int(m[3]) + 1) - 69) / 12)


def t(sec):
    return np.arange(int(sec * R)) / R


def noise(sec, lo, hi):
    return sosfilt(butter(2, [lo, min(hi, 23000)], "band", fs=R, output="sos"), rng.standard_normal(int(sec * R)))


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def edge(x, a=0.001, b=0.01):
    n, m = max(1, int(a * R)), max(1, int(b * R))
    x[:n] *= np.linspace(0, 1, n)
    x[-m:] *= np.linspace(1, 0, m)
    return x


def make(c):
    s, f = c["s"], hz(c.get("note", "D4"))
    n = c.get("len", 12) / FPS
    if s == "tap":
        x = t(.12); y = np.sin(2 * np.pi * (f * x + 14 * (1 - np.exp(-x * 90)) / 9)) * np.exp(-x * 55) + .25 * norm(noise(.12, 1500, 6000)) * np.exp(-x * 260)
    elif s == "click":
        x = t(.09); y = .6 * norm(noise(.09, 1800, 9000)) * np.exp(-x * 420) + .5 * np.sin(2 * np.pi * 1750 * x) * np.exp(-x * 190) + .5 * np.sin(2 * np.pi * 240 * x) * np.exp(-x * 85)
        k = int(.034 * R); y[k:] += .38 * y[:-k]
    elif s == "tick":
        x = t(.06); y = np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 170) + .3 * norm(noise(.06, 4000, 12000)) * np.exp(-x * 500)
    elif s == "key":
        x = t(.08); y = norm(noise(.08, 900, 5200)) * np.exp(-x * 230) + .5 * np.sin(2 * np.pi * 310 * x) * np.exp(-x * 110)
    elif s in ("thud", "deep"):
        d = 9 if s == "deep" else 24
        x = t(1.1 if s == "deep" else .4); y = np.sin(2 * np.pi * (f * x + f * .9 * (1 - np.exp(-x * 34)) / 34)) * np.exp(-x * d) + .12 * norm(noise(len(x) / R, 150, 900)) * np.exp(-x * 70)
    elif s in ("pluck", "glass"):
        d = 5 if s == "glass" else 9
        x = t(1.3); y = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * d * (1 + .7 * i)) for i, (k, a) in enumerate([(1, 1), (2.0, .32), (3.01 if s == "pluck" else 4.1, .16), (6.3, .05)]))
    elif s == "pop":
        x = t(.1); y = np.sin(2 * np.pi * (f * x + f * .7 * x * x / .1)) * np.exp(-x * 45)
    elif s == "air":
        x = np.linspace(0, 1, int(n * R)); y = noise(n, 260, 2600) * np.sin(np.pi * x ** 1.25) ** 2.4
        y += .5 * noise(n, 2500, 7000) * np.sin(np.pi * x ** 1.6) ** 4
    elif s == "drag":
        x = t(n); y = noise(n, 1200, 5000) * (.35 + .65 * np.sin(np.pi * x / n) ** 1.2) * (.75 + .25 * np.sin(2 * np.pi * 38 * x)) * .8
    elif s in ("draw", "stretch"):
        x = np.linspace(0, 1, int(n * R)); g = hz(c.get("to", c.get("note", "D4"))); u = x * x * (3 - 2 * x)
        y = np.sin(2 * np.pi * np.cumsum(f * (g / f) ** u) / R) * np.sin(np.pi * x ** .7) ** 1.1
        y = y + .22 * np.sin(4 * np.pi * np.cumsum(f * (g / f) ** u) / R) * np.sin(np.pi * x) + (.1 * noise(n, 2000, 7000) * np.sin(np.pi * x) if s == "draw" else 0)
    elif s == "rim":
        x = t(.12); y = np.sin(2 * np.pi * 480 * x) * np.exp(-x * 60) + .8 * np.sin(2 * np.pi * 1720 * x) * np.exp(-x * 110) + .4 * norm(noise(.12, 2000, 8000)) * np.exp(-x * 240)
    elif s == "tom":
        x = t(.3); y = np.sin(2 * np.pi * (f * x + f * .5 * (1 - np.exp(-x * 40)) / 40)) * np.exp(-x * 17) + .2 * norm(noise(.3, 700, 4000)) * np.exp(-x * 120)
    elif s == "hat":
        x = t(.55); y = noise(.55, 5200, 15000) * np.exp(-x * 11) + .35 * sum(np.sin(2 * np.pi * q * x) for q in (5230, 6890, 8420, 9770)) / 4 * np.exp(-x * 14)
    elif s == "sheet":   # a panel of paper on its way through the air
        x = np.linspace(0, 1, int(n * R)); crackle = np.convolve((rng.random(len(x)) < .0011) * rng.standard_normal(len(x)), np.exp(-np.arange(300) / 45), "same")
        y = norm(noise(n, 700, 4200)) * np.sin(np.pi * x ** .8) ** 2.2 * .55 + .5 * norm(crackle) * np.sin(np.pi * x) ** 1.5
    elif s == "crease":   # the fold is pressed: a short dry snap with a little body
        x = t(.16); y = norm(noise(.16, 1400, 8000)) * np.exp(-x * 120) + .45 * norm(noise(.16, 2500, 9000)) * np.exp(-((x - .03) * 90) ** 2) + .55 * np.sin(2 * np.pi * f * x) * np.exp(-x * 60)
    elif s in ("land", "pat"):   # paper lies down on the table; pat has more hand in it
        x = t(.25); y = norm(noise(.25, 180, 1700)) * np.exp(-x * (42 if s == "pat" else 60)) + (.9 if s == "pat" else .5) * np.sin(2 * np.pi * (f / 2 * x + 5 * (1 - np.exp(-x * 60)) / 60)) * np.exp(-x * 26)
    elif s == "stamp":   # wood on paper on a table
        x = t(.5); y = np.sin(2 * np.pi * (f * x + f * .7 * (1 - np.exp(-x * 50)) / 50)) * np.exp(-x * 17) + .5 * np.sin(2 * np.pi * 410 * x) * np.exp(-x * 70) + .5 * norm(noise(.5, 500, 5000)) * np.exp(-x * 150)
    elif s == "tear":   # hole after hole
        x = np.linspace(0, 1, int(n * R)); y = noise(n, 900, 7000) * .25 * np.sin(np.pi * x ** .7); m = max(6, int(n * 60))
        for q in range(m):
            k = int(len(x) * (q + .5) / m * .97); e = min(500, len(x) - k); y[k:k + e] += rng.uniform(.5, 1) * rng.standard_normal(e) * np.exp(-np.arange(e) / 70)
    elif s == "dot":   # the nib is set down
        x = t(.07); y = .7 * norm(noise(.07, 1500, 7000)) * np.exp(-x * 330) + .6 * np.sin(2 * np.pi * f * x) * np.exp(-x * 90)
    elif s == "lift":
        x = t(.05); y = norm(noise(.05, 3000, 10000)) * np.exp(-((x - .015) * 120) ** 2)
    elif s == "swish":   # one quick stroke, crossing out
        x = np.linspace(0, 1, int(n * R)); y = noise(n, 1400, 6500) * np.sin(np.pi * x ** .6) ** 1.4 * (.7 + .3 * np.sin(2 * np.pi * 61 * x * n))
    elif s == "clack":   # a tile comes to lie: short ceramic knock with the note inside; big: 0 to 1 gives it a body
        x = t(.28); g = c.get("big", .6); y = .8 * np.sin(2 * np.pi * f * 2 * x) * np.exp(-x * 42) + .34 * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x * 120) + .7 * g * np.sin(2 * np.pi * (f / 2 * x + 9 * (1 - np.exp(-x * 70)) / 20)) * np.exp(-x * 24) + .4 * norm(noise(.28, 1400, 7000)) * np.exp(-x * 320)
    elif s == "flap":   # a tile is turned over: air, then it lies
        x = t(.2); y = .8 * norm(noise(.2, 500, 3600)) * np.exp(-x * 75) + .6 * np.sin(2 * np.pi * f * 1.5 * x) * np.exp(-x * 46)
    elif s == "scrape":   # the edge of a turning square on its neighbours
        x = np.linspace(0, 1, int(n * R)); y = noise(n, 900, 3800) * np.sin(np.pi * x ** 1.3) ** 1.6 * (.7 + .3 * np.sin(2 * np.pi * 47 * x * n))
    elif s == "ratchet":
        x = t(.09); y = .7 * norm(noise(.09, 2200, 9000)) * np.exp(-x * 420) + .6 * np.sin(2 * np.pi * f * 3 * x) * np.exp(-x * 120)
    elif s == "knock":   # it does not go
        x = t(.22); y = np.sin(2 * np.pi * (f * .75 * x)) * np.exp(-x * 34) + .5 * np.sin(2 * np.pi * 330 * x) * np.exp(-x * 90) + .25 * norm(noise(.22, 300, 2400)) * np.exp(-x * 160)
    elif s == "bump":   # the runner meets a shut tile
        x = t(.2); y = np.sin(2 * np.pi * (f * x + f * .5 * (1 - np.exp(-x * 60)) / 60)) * np.exp(-x * 30) + .3 * np.sin(2 * np.pi * 900 * x) * np.exp(-x * 160)
    elif s == "ink":   # the stamp lets go
        x = t(.09); y = norm(noise(.09, 2200, 9000)) * np.exp(-((x - .03) * 70) ** 2)
    else:
        raise SystemExit(f"no sound called {s}")
    return edge(norm(y)) * 10 ** ((c.get("db") or -24) / 20)


p = argparse.ArgumentParser()
p.add_argument("film", type=pathlib.Path)
p.add_argument("--out", type=pathlib.Path, required=True)
p.add_argument("--voice", type=pathlib.Path)
a = p.parse_args()
film = json.loads(a.film.read_text())
N = int(film["frames"] / FPS * R)
dry, wet, bed = np.zeros((N + 3 * R, 2)), np.zeros((N + 3 * R, 2)), np.zeros((N + 3 * R, 2))
for c in film["sounds"]:
    y = make(c)
    i = int(c["f"] / FPS * R) - (len(y) // 2 if c["s"] == "air" else 0)
    if i < 0:
        y, i = y[-i:], 0
    y = y[: len(dry) - i]
    th = (c.get("pan", 0) + 1) * np.pi / 4
    st = np.stack([y * np.cos(th), y * np.sin(th)], 1) * 1.2
    dry[i:i + len(y)] += st
    wet[i:i + len(y)] += st * c.get("room", .16)
roll = film.get("roll")
if roll:
    # the runner in its channel: a low, even murmur that follows its speed
    q = np.asarray(roll, float); at = np.arange(N) / R * FPS; k = np.arange(len(q)) + .5
    v = np.interp(at, k, np.clip(q[:, 0] / 40, 0, 1.5)); pan = np.interp(at, k, q[:, 1])
    raw = rng.standard_normal(N)
    low, high = (sosfilt(butter(2, e, "band", fs=R, output="sos"), raw) for e in ((140, 520), (1100, 2600)))
    y = (low / low.std() + .18 * high / high.std() * np.clip(v, 0, 1)) * np.clip(v, 0, 1.3) ** .8 * (.8 + .2 * np.sin(2 * np.pi * np.cumsum(4 + 9 * v) / R))
    on = v > .05
    y = y / (np.sqrt((y[on] ** 2).mean()) + 1e-9 if on.any() else 1) * 10 ** (((film.get("roll_db") or -34) - 4) / 20)
    th = (.3 + .4 * pan) * np.pi / 2
    dry[:N] += np.stack([y * np.cos(th), y * np.sin(th)], 1)
for b in film.get("bed", []):
    i, j = int(b["from"] / FPS * R), min(int(b["to"] / FPS * R), len(bed))
    x = np.arange(j - i) / R
    y = np.zeros((j - i, 2))
    for n, name in enumerate(b["chord"]):
        for side in (0, 1):
            f0 = hz(name) * (1 + (side - .5) * .0016 * (n + 1))
            for h in range(1, 7):
                y[:, side] += np.sin(2 * np.pi * f0 * h * x + n + h * side) * b.get("bright", .3) ** (h - 1) / (n * .35 + 1) * (.86 + .14 * np.sin(2 * np.pi * (.07 + .03 * n) * x + n))
    n = min(int(b.get("fade", 30) / FPS * R), len(x) // 2)
    env = np.ones(len(x))
    env[:n] = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    m = min(int(b.get("fall", b.get("fade", 30)) / FPS * R), len(x) // 2)
    env[-m:] = np.cos(np.linspace(0, np.pi / 2, m)) ** 2
    bed[i:j] += y / np.sqrt((y ** 2).mean() + 1e-12) * env[:, None] * 10 ** (b.get("db", -36) / 20)
ir = rng.standard_normal((int(1.1 * R), 2)) * np.exp(-np.arange(int(1.1 * R)) / R * 6.5)[:, None]
ir = sosfilt(butter(2, [250, 6000], "band", fs=R, output="sos"), ir, axis=0)
ir /= np.sqrt((ir ** 2).sum(0))
fx = dry + np.stack([fftconvolve(wet[:, k], ir[:, k])[: len(wet)] for k in (0, 1)], 1)
fx, bed = fx[:N] * 10 ** ((film.get("fx_db") or 7) / 20), bed[:N] * 10 ** ((film.get("bed_db") or 3) / 20)
out = fx + bed
if a.voice:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(a.voice), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{VOICE_CHAIN}", "-f", "f32le", "-ac", "2", "-ar", str(R), "-"], check=True, capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)[:N]
    v *= 10 ** (-19 / 20) / np.sqrt((v[np.abs(v).max(1) > .02] ** 2).mean())
    v = np.pad(v, ((0, N - len(v)), (0, 0)))
    level = np.sqrt(np.convolve((v ** 2).mean(1), np.ones(7200) / 7200, "same"))
    duck = 1 - .5 * np.clip(level / .05, 0, 1)
    out = v + fx * (.45 + .55 * duck)[:, None] + bed * duck[:, None]
    on = level > .02
    db = lambda q: 10 * np.log10((q ** 2).mean() + 1e-12)
    print(f"voice {db(v[on]):.1f} dB, bed under it {db((bed * duck[:, None])[on]):.1f}, effects under it {db((fx * (.45 + .55 * duck)[:, None])[on]):.1f}")
out[: int(.004 * R)] *= np.linspace(0, 1, int(.004 * R))[:, None]
out[-int(.4 * R):] *= np.linspace(1, 0, int(.4 * R))[:, None] ** 1.5


def master(gain):
    r = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "-", "-af", f"volume={gain}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false,aresample=48000,ebur128=peak=true", "-c:a", "pcm_s24le", str(a.out)],
                       input=out.astype(np.float32).tobytes(), capture_output=True, check=True).stderr.decode()
    r = r[r.rindex("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", r)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", r)[1])


a.out.parent.mkdir(parents=True, exist_ok=True)
gain, got = 0.0, None
for _ in range(4):
    got = master(gain)
    if abs(got[0] + 14) < .15:
        break
    gain += -14 - got[0]
print(f"{a.out} {got[0]} LUFS, true peak {got[1]} dB, gain {gain:.1f}")
