"""Sound for motion-one-sky: small tuned sounds, a tonal bed and the mix, all made here.

.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]

film.json holds "frames", "bed": [{"from", "to", "chord": ["D2","A2","E3"], "db", "bright"}] and
"sounds": [{"f": frame of contact, "s": name, "db", "note", "len" (frames), "to" (note), "pan"}]
Names: tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat bell knock brush. Level -20 is a clear event, -30 a detail.
"sun" a frame (written by tools/sky_check.ts) and "air" (its level, -38; false for none): the air of the place, which opens with the light and hurries when the hours hurry.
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
    elif s == "bell":   # a small far bell, soft stroke
        x = t(2.2); y = sum(a * np.sin(2 * np.pi * f * k * x + i) * np.exp(-x * d) for i, (k, a, d) in enumerate([(.5, .35, 1.6), (1, 1, 2.2), (1.19, .3, 3), (2.0, .4, 4), (2.74, .18, 6), (4.1, .1, 9)])) * (1 - np.exp(-x * 700))
    elif s == "knock":   # stone set on ground
        x = t(.3); y = np.sin(2 * np.pi * (f * x + 3 * (1 - np.exp(-x * 80)) / 20)) * np.exp(-x * 32) + .5 * np.sin(2 * np.pi * f * 2.7 * x) * np.exp(-x * 70) + .22 * norm(noise(.3, 300, 2400)) * np.exp(-x * 90)
    elif s == "brush":   # a shadow that passes over: soft, without an edge
        x = np.linspace(0, 1, int(n * R)); y = noise(n, 180, 1300) * np.sin(np.pi * x ** .8) ** 2
    else:
        raise SystemExit(f"no sound called {s}")
    return edge(norm(y)) * 10 ** (c.get("db", -24) / 20)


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
sun = film.get("sun")
if sun and film.get("air", -38) is not False:
    q = np.asarray(sun, float); at = np.arange(N) / R * FPS; k = np.arange(len(q)) + .5
    light = np.interp(at, k, np.clip(q[:, 0] / 1.4, 0, 1)); run = np.abs(np.gradient(q[:, 1])); run = np.convolve(run, np.ones(5) / 5, "same"); hurry = np.interp(at, k, np.clip(run / .5, 0, 1) ** .7)
    raw = rng.standard_normal((N, 2)); lo, mid, hi = (sosfilt(butter(2, b, "band", fs=R, output="sos"), raw, axis=0) for b in ((120, 420), (400, 1500), (1500, 5200)))
    lo, mid, hi = (v / v.std() for v in (lo, mid, hi))
    slow = .8 + .2 * np.sin(2 * np.pi * .19 * np.arange(N) / R + 1)
    bed[:N] += ((lo * .8 + mid * (.25 + .55 * light)[:, None] + hi * (.05 + .22 * light + .25 * hurry)[:, None]) * ((.55 + .45 * light) * slow + 2.6 * hurry)[:, None]) * 10 ** ((film.get("air", -38) if film.get("air") is not None else -38) / 20)
ir = rng.standard_normal((int(1.1 * R), 2)) * np.exp(-np.arange(int(1.1 * R)) / R * 6.5)[:, None]
ir = sosfilt(butter(2, [250, 6000], "band", fs=R, output="sos"), ir, axis=0)
ir /= np.sqrt((ir ** 2).sum(0))
fx = dry + np.stack([fftconvolve(wet[:, k], ir[:, k])[: len(wet)] for k in (0, 1)], 1)
fx, bed = fx[:N] * 10 ** (film.get("fx_db", 7) / 20), bed[:N] * 10 ** (film.get("bed_db", 3) / 20)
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
