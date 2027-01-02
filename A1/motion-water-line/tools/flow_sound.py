"""Sound for motion-water-line: small tuned sounds, a tonal bed and the mix, all made here.

.venv/bin/python tools/flow_sound.py reels/<id>/film.json --out out/v4/<id>_mix.wav [--voice studio/public/vo/<id>/vo.wav]

film.json holds "frames", "bed": [{"from", "to", "chord": ["D2","A2","E3"], "db", "bright"}] and
"sounds": [{"f": frame of contact, "s": name, "db", "note", "len" (frames), "to" (note), "pan"}]
Names: tap click tick key thud deep pluck glass pop air drag draw stretch rim tom hat, stamp land, and water: pour flood drain (tide.ts writes them from the flow) drip plop. Level -20 is a clear event, -30 a detail.
Every sound starts on its frame; air is centred on it. Master: -14 LUFS, true peak under -1 dB."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

# what the voice goes through: rumble out, a little less box, a little more presence, softer s, even level, a trace of room
VOICE_CHAIN = (
    "highpass=f=75:poles=2,"
    "equalizer=f=240:t=q:w=1.1:g=-2,"
    "equalizer=f=3300:t=q:w=1.3:g=1.5,"
    "equalizer=f=11000:t=h:w=0.7:g=1,"
    "deesser=i=0.25:m=0.5:f=0.55,"
    "acompressor=threshold=-21dB:ratio=2.5:attack=12:release=160:makeup=1.6:knee=6,"
    "aecho=0.9:0.9:19|31:0.045|0.03,"
    "alimiter=limit=0.89:attack=3:release=40:level=false"
)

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
    elif s in ("pour", "flood", "drain"):   # running water: hundreds of small bubbles, their pitch is the air left over the level, their number the flow
        if "pitch" not in c or "amp" not in c:
            raise SystemExit(f"{s} needs pitch and amp, a number for every frame: tools/tide.ts makes them from the water")
        m, r2 = len(c["pitch"]), np.random.default_rng(int(c["f"]) + 5)
        L = int(m / FPS * R); y = np.zeros(L + R); big = {"pour": 1.0, "flood": 1.9, "drain": 1.5}[s]
        k = np.arange(m) / FPS * R
        amp, pit = np.interp(np.arange(L), k, c["amp"]), np.interp(np.arange(L), k, c["pitch"])
        for _ in range(int(m / FPS * (95 if s == "pour" else 70))):
            i = int(r2.uniform(0, L)); q = amp[i]
            if r2.uniform() > q:
                continue
            f0 = 440 * 2 ** ((pit[i] + r2.choice([0, 0, 7, 12, 12, 19, 24]) + r2.normal(0, .5) - 69) / 12); d = r2.uniform(.02, .055) * big
            x = t(d * 4); y[i:i + len(x)] += np.sin(2 * np.pi * (f0 * x + f0 * .9 * x * x)) * np.exp(-x / d) * np.minimum(1, x * 700) * r2.uniform(.15, 1) * q
        body = noise((L + 10) / R, 180 if s != "pour" else 420, 1100 if s != "pour" else 3200)[:L] * amp ** 1.5
        y[:L] += norm(body) * np.abs(y).max() * (.38 if s == "flood" else .22)
        y = y[:L + R // 5]; y = edge(y, .01, .15)
        y = np.tanh(norm(y) * 2.2)
    elif s == "drip":   # one drop: the small hollow it makes closes with a rising tone
        x = t(.28); y = np.sin(2 * np.pi * (f * 2 * x + f * 5.5 * x * x)) * np.exp(-x * 24) * np.minimum(1, x * 260) + .25 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 90)
    elif s == "plop":   # a word goes in
        x = t(.6); y = np.sin(2 * np.pi * (f * x + f * .8 * (1 - np.exp(-x * 26)) / 26)) * np.exp(-x * 13) + .22 * norm(noise(.6, 200, 1500)) * np.exp(-x * 24) * np.minimum(1, x * 90)
        k = int(.11 * R); z = t(.6 - .11); y[k:k + len(z)] += .5 * np.sin(2 * np.pi * (f * 2 * z + f * 3.2 * z * z)) * np.exp(-z * 19) * np.minimum(1, z * 120)
    elif s in ("land", "pat"):   # something light lies down; pat has more hand in it
        x = t(.25); y = norm(noise(.25, 180, 1700)) * np.exp(-x * (42 if s == "pat" else 60)) + (.9 if s == "pat" else .5) * np.sin(2 * np.pi * (f / 2 * x + 5 * (1 - np.exp(-x * 60)) / 60)) * np.exp(-x * 26)
    elif s == "stamp":   # wood on a table
        x = t(.5); y = np.sin(2 * np.pi * (f * x + f * .7 * (1 - np.exp(-x * 50)) / 50)) * np.exp(-x * 17) + .5 * np.sin(2 * np.pi * 410 * x) * np.exp(-x * 70) + .5 * norm(noise(.5, 500, 5000)) * np.exp(-x * 150)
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
