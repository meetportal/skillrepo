#!/usr/bin/env python3
"""Sound of reel 231: every event made from nothing, tuned to D, plus a quiet held chord. Reads the times in timing.ts.
Run from motion-graphics/: python reels/231-english-word-objects/sound.py <out.wav>   (numpy, scipy, soundfile)"""
import re, subprocess, sys, numpy as np, soundfile as sf
from pathlib import Path
from scipy.signal import butter, sosfilt
sys.path.insert(0, "tools")
from mix import VOICE_CHAIN
SR, FPS, ID = 48000, 30, "231-english-word-objects"
src = Path("studio/src/v4/reel231/timing.ts").read_text()
T = {k: int(v) for k, v in re.findall(r"(\w+): (\d+)", src)}
END = int(re.search(r"END = (\d+)", src)[1]); N = END * SR // FPS
rng = np.random.default_rng(7)
fx, bed = np.zeros((N + SR * 4, 2)), np.zeros((N + SR * 4, 2))
db = lambda v: 10 ** (v / 20)
tt = lambda s: np.arange(int(s * SR)) / SR
def band(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def low(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def noise(s): return rng.standard_normal(int(s * SR))
def peak(x): return x / (np.abs(x).max() + 1e-9)
def fade(x, a=.002, r=.01):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(r * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def put(x, frame, level, pan=0., to=None):
    to = fx if to is None else to; i = int(frame / FPS * SR); a = (pan + 1) * np.pi / 4; x = peak(x) * db(level)
    n = min(len(x), len(to) - i); to[i:i + n, 0] += x[:n] * np.cos(a) * 1.414; to[i:i + n, 1] += x[:n] * np.sin(a) * 1.414
# one key: D major with an added ninth
D = lambda n, o=4: 440 * 2 ** ((dict(D=-7, E=-5, Fs=-3, A=0, B=2)[n] + 12 * (o - 4)) / 12)
def thud(f=73.4, s=.34, felt=.35):
    t = tt(s); return fade(np.sin(2 * np.pi * (f * t + f * .9 * .018 * (1 - np.exp(-t / .018)))) * np.exp(-t / .075) + felt * low(noise(s), 900) * np.exp(-t / .012))
def tick(f=2300, s=.05): t = tt(s); return fade(np.sin(2 * np.pi * f * t) * np.exp(-t / .004) + .6 * band(noise(s), f * .8, f * 2.4) * np.exp(-t / .003), .0004)
def wood(f, s=.5):  # marimba bar
    t = tt(s); return fade(np.sin(2 * np.pi * f * t) * np.exp(-t / .15) + .32 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / .035) + .1 * band(noise(s), 1500, 5000) * np.exp(-t / .004), .0008)
def metal(f, s=.9, d=.22): t = tt(s); return fade(sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / (d / r ** .7)) for r, a in ((1, 1), (2.76, .5), (5.4, .26), (8.9, .1))), .0005)
def air(s, lo, hi, up=.5): t = np.linspace(0, 1, int(s * SR)); e = np.where(t < up, t / up, (1 - t) / (1 - up)) ** 2; return fade(band(noise(s), lo, hi) * e)
def paper(s=.22):
    n = int(s * SR); g = np.interp(np.arange(n), np.linspace(0, n, 26), rng.random(26) ** 2); return fade(band(noise(s), 1200, 7500) * g * np.linspace(1, .1, n), .002, .03)
def grind(s, rate=13): t = tt(s); return fade(band(noise(s), 1700, 5200) * (.25 + .75 * np.abs(np.sin(np.pi * rate * t)) ** 1.5) + .5 * band(noise(s), 250, 700) * np.abs(np.sin(np.pi * rate * t)), .02, .03)

# 1 a wall of words, then one
put(air(1.0, 250, 1400, .15), 0, -31); put(air(.32, 300, 2400, .8), T["words"] - 9, -25); put(thud(73.4), T["words"], -15); put(wood(D("D")), T["words"], -25)
# 2 shorter
put(air(.2, 600, 3000, .4), T["pencil"], -28, -.4); put(thud(110, .12), T["bite"], -22, .3); put(grind((T["bitten"] - T["bite"]) / FPS), T["bite"], -22, .3)
put(tick(1700), T["bitten"] + 1, -24, .3); put(air(.2, 700, 3600, .5), T["bitten"] + 2, -30, .5); put(wood(D("E")), T["freed"], -26)
# 3 friendlier: up at the corners, then a wink
put(wood(D("A", 3)), T["friendly"] + 1, -27)
for i, n in enumerate(("Fs", "A")): put(wood(D(n, 4)), T["smile"] + 2 + i * 3, -23, (-.3, .3)[i])
put(tick(2950), T["wink"] + 2, -23, .25)
# 4 joke
put(wood(D("B", 3)), T["joke"] + 1, -27); put(tick(1300), T["spring"] - 2, -26, -.4)
t = tt(.62); w = 6.2; put(fade(np.sin(2 * np.pi * (np.cumsum(200 + 250 * (1 - np.exp(-t / .05)) + 85 * np.sin(2 * np.pi * 15 * t) * np.exp(-t / .16)) / SR)) * np.exp(-t / .17) + .25 * metal(D("D", 5), .62, .08)), T["spring"], -21, -.35)
# 5 fine. nothing but the stop
put(tick(900, .07), T["stop"] + 2, -22)
# 6 the last letter rolls and stops short
put(wood(D("A", 3)), T["arrive"] + 1, -28)
for i in range(5): put(wood(D(("D", "E", "Fs", "A", "B")[i]), .3), T["letters"] + 4 + i * 2, -27 - (i % 2) * 2, -.5 + i * .18)
def roll(a, b, n, slow, level, pan):
    for i in range(n):
        u = i / (n - 1); f = a + (b - a) * (1 - (1 - u) ** (1 / 2.4) if slow else u ** (1 / 1.7)); put(thud(95 + 12 * (i % 2), .09, .8), f, level + (-7 * u if slow else -7 + 7 * u), pan)
roll(T["e"], T["eRest"], 9, True, -23, .5); put(tick(700, .07), T["eRest"] + 3, -26, .6)
# 7 posters
put(air(.7, 180, 1500, .25), T["back"], -23)
put(paper(.24), T["blank"] - 1, -21); put(thud(82, .2, .9), T["blank"] + 1, -18); put(paper(.12), T["blank"] + 8, -29); put(air(.5, 200, 1700, .8), T["into"], -25)
# 8 postmark
for i in range(3): put(tick(1900 - i * 130), T["from"] + (2, 9, 18)[i], -33)
put(thud(65, .4, 1.), T["stamp"], -11.5); put(tick(520, .08), T["stamp"], -19); put(paper(.1), T["stamp"] + 3, -29)
# 9 under glass
put(thud(73.4, .25), T["main"] + 1, -23); put(air(.4, 350, 1900, .85), T["jar"], -27); put(metal(D("D", 6), 1.3, .34), T["clink"], -23); put(metal(D("A", 6), 1.0, .2), T["clink"] + 4, -33, .2); put(thud(98, .2), T["clink"], -22)
# 10 a dial with clicks, each one softer
for i in range(9): put(tick(2100 - 110 * i, .04), T["turn"] + 1.5 + i * 1.35, -21 - i * 1.7, -.4)
put(wood(D("D", 3), .8), T["turned"] + 1, -27)
# 11 valve, columns, heat
for i in range(4): put(tick(1500 + 90 * i, .04), T["warm"] + 5 + i * 3, -28, .6)
put(metal(D("Fs", 4), .7, .12), T["col1"], -23, .2); put(metal(D("A", 4), .7, .12), T["col2"], -23, .3); put(metal(D("B", 4), .7, .12), T["col3"], -24, .1)
t = tt(1.7); put(fade(low(sum(np.sin(2 * np.pi * f * t + p) for f, p in ((D("D", 3), 0), (D("Fs", 3), 1), (D("A", 3), 2))) + .5 * noise(1.7), 700) * np.sin(np.pi * np.linspace(0, 1, len(t)) ** .8) ** 1.5, .1, .3), T["col1"] + 4, -25)
# 12 pencil on paper: one hiss per stroke
put(tick(1100, .05), T["pen"], -25, -.6)
for i in range(13):
    s = (T["penUp"] - 5 - T["pen"]) / FPS / 13; put(air(s * 1.35, 2300 + 260 * (i % 3), 6500, .45), T["pen"] + i * s * FPS, -29 + 2 * (i % 2), -.6 + i * .09)
put(air(.13, 2600, 7500, .4), T["penUp"] - 3, -25); put(thud(140, .12, .8), T["penUp"] + 8, -25); put(tick(820, .05), T["penUp"] + 10, -30)
# 13 it comes home
roll(T["eHome"] - 16, T["eHome"] - 1, 8, False, -22, .3); put(thud(73.4), T["eHome"], -14); put(tick(1250, .06), T["eHome"], -20)
for i, n in enumerate(("D", "Fs", "A")): put(wood(D(n, 4), .8), T["eHome"] + i * .5, -24)
# 14 the name stands up
for i in range(9): put(wood(D(("D", "E", "Fs", "A", "B", "D", "E", "Fs", "A")[i], 4 if i < 5 else 5), .35), T["brand"] + 4 + i * 1.6, -29, -.4 + i * .1)
put(thud(73.4, .4), T["brand"] + 3, -19); put(wood(D("A", 3)), T["free"] + 1, -28)
put(air(.5, 2400, 7000, .5), T["line"] - 8, -26); put(thud(150, .1, .8), T["line"] + 14, -27, .5); put(wood(D("Fs", 3)), T["pay"] + 1, -28); put(tick(2950), T["blink"] + 3, -27)
put(wood(D("D", 5), 1.), T["blink"] + 5, -31)

# the bed: a held chord that breathes, silent on "Fine." and before the stamp, warmer from the radiator on
t = np.arange(len(bed)) / SR; f = t * FPS
for ch in (0, 1):
    v = sum(a * np.sin(2 * np.pi * (q * (1 + d * (1 if ch else -1))) * t + p + .5 * np.sin(2 * np.pi * r * t)) for q, a, d, p, r in ((D("D", 2), .8, .0005, 0, .11), (D("A", 2), .7, .0007, 1, .13), (D("D", 3), .5, .0006, 2, .17), (D("E", 3), .22, .0009, 3, .07), (D("A", 3), .2, .0008, 4, .19)))
    warm = np.clip((f - T["col1"]) / 60, 0, 1); v = v + warm * sum(a * np.sin(2 * np.pi * q * (1 + (.0008 if ch else -.0008)) * t + p) for q, a, p in ((D("Fs", 3), .38, 0), (D("B", 3), .14, 1), (D("D", 4), .16, 2)))
    e = np.interp(f, [0, 20, T["fine"] - 6, T["fine"], T["arrive"] + 4, T["arrive"] + 40, T["stamp"] - 13, T["stamp"] - 9, T["stamp"] + 4, T["stamp"] + 34, T["brand"], T["brand"] + 20, END - 45, END - 4], [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1.25, 1.1, 0])
    bed[:, ch] = low(v, 900) * e
bed = bed[:N] / np.abs(bed).max() * db(-25)
# a very small room for the events only
wet = fx.copy()
for ms, g in ((11, .12), (19, .09), (31, .06)):
    d = int(ms * SR / 1000); wet[d:] += g * fx[:-d, ::-1]
fx = wet[:N] * db(5)

vo = Path("studio/public/vo") / ID / "vo.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(vo), "-af", VOICE_CHAIN, "-ar", "48000", "-ac", "1", "-c:a", "pcm_f32le", "/tmp/v231.wav"], check=True)
v, _ = sf.read("/tmp/v231.wav"); v = np.pad(v, (0, max(0, N - len(v))))[:N]
lev = np.sqrt(np.convolve(v ** 2, np.ones(2400) / 2400, "same")); v *= db(-16) / np.sqrt(np.mean(v[lev > .02] ** 2))
lev = np.sqrt(np.convolve(v ** 2, np.ones(2400) / 2400, "same"))
duck = 1 - .35 * np.clip(low(lev, 6, 1) / .12, 0, 1)          # events give way a little under words
mixd = v[:, None] + fx * duck[:, None] + bed
sf.write("/tmp/m231.wav", mixd, SR, subtype="FLOAT")
out = sys.argv[1]
def loud(p): r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr.split("Summary:")[1]; return float(re.search(r"I:\s+(-?[\d.]+)", r)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", r)[1])
g = -14 - loud("/tmp/m231.wav")[0]
for _ in range(3):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/m231.wav", "-af", f"volume={g}dB,aresample=192000,alimiter=limit=0.80:attack=2:release=60:level=false,aresample=48000", "-c:a", "pcm_s24le", out], check=True)
    i, p = loud(out); g += -14 - i
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
sp = lev > .03
print(f"{i} LUFS, true peak {p} dB. Under the words: voice {rms(v[sp]):.1f}, events {rms((fx * duck[:, None])[sp]):.1f}, bed {rms(bed[sp]):.1f} dB")
