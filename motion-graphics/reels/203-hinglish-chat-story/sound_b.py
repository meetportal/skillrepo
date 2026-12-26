"""Sound of film 203, made from the events of the film. usage: sound_b.py out.wav   (voice, effects and rooms; prints what was measured)"""
import math
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy import signal

import plan_b as B
import ui_b as U

SR = 48000
N = int(B.DUR * SR)
rng = np.random.default_rng(3)
w = B.w
out = np.zeros((N, 2))


def tt(d):
    return np.arange(int(d * SR)) / SR


def filt(x, kind, f, q=2):
    return signal.sosfilt(signal.butter(q, f, kind, fs=SR, output="sos"), x, axis=0)


def put(at, x, db, pan=0.0):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    x = x[:max(0, N - i)] * 10 ** (db / 20)
    out[i:i + len(x), 0] += x * math.cos((pan + 1) * math.pi / 4) * 1.414
    out[i:i + len(x), 1] += x * math.sin((pan + 1) * math.pi / 4) * 1.414


def norm(x):
    return x / max(1e-9, np.abs(x).max())


def buzz(d, hard=1.0):
    """small motor inside a phone that lies on wood: hum, table resonance, rattle"""
    t = tt(d + .12)
    f = 158 * (1 - .22 * np.exp(-t * 26)) * np.where(t > d, np.exp(-(t - d) * 7), 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    a = np.clip(t / .025, 0, 1) * np.where(t > d, np.exp(-(t - d) * 38), 1)
    hum = np.sin(ph) + .5 * np.sin(2 * ph + .4) + .32 * np.sin(3 * ph + 1) + .2 * np.sin(5 * ph)
    rat = filt(rng.standard_normal(len(t)), "bandpass", (900, 3600)) * np.clip(np.sin(ph), 0, 1) ** 6 * 2.2
    wood = filt(np.sign(np.sin(ph)) * np.clip(np.sin(ph * .5), 0, 1), "bandpass", (190, 620)) * 1.2
    return norm((hum * .55 + hard * rat + wood) * a * (1 + .25 * np.sin(2 * np.pi * 13 * t)))


def thud(f=62, d=.45, click=.3):
    t = tt(d)
    x = np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 32)) / 32)) * np.exp(-t * 11)
    c = filt(rng.standard_normal(len(t)), "bandpass", (300, 2400)) * np.exp(-t * 85)
    return norm(x + click * c / max(1e-9, np.abs(c).max()))


def tap(f=900, d=.07):
    t = tt(d)
    return norm(filt(rng.standard_normal(len(t)), "bandpass", (f * .7, f * 1.6)) * np.exp(-t * 95) + .5 * np.sin(2 * np.pi * f * t) * np.exp(-t * 120))


def note(f, d=.9, bright=.35):
    """struck wood bar"""
    t = tt(d)
    return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 6.5) + bright * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22) + .12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60) + .06 * rng.standard_normal(len(t)) * np.exp(-t * 200))


def air(d, f0, f1, shape=.5):
    """moving air: noise through a band that slides"""
    n = int(d * SR)
    x = rng.standard_normal(n)
    o = np.zeros(n)
    k = 24
    for i in range(k):
        f = f0 * (f1 / f0) ** (i / (k - 1))
        a = np.clip(1 - np.abs(np.arange(n) / n * (k - 1) - i), 0, 1)
        o += filt(x, "bandpass", (f * .7, f * 1.45)) * a
    u = np.arange(n) / n
    return norm(o * np.where(u < shape, (u / shape) ** 2, np.exp(-(u - shape) * 7)))


def brown(d, lo, hi):
    return norm(filt(rng.standard_normal((int(d * SR), 2)), "bandpass", (lo, hi)))


def bed(a, b, x, db, fade=.12):
    n = int((b - a) * SR)
    e = np.clip(np.minimum(np.arange(n) / (fade * SR), (n - np.arange(n)) / (fade * SR)), 0, 1)[:, None]
    i = int(a * SR)
    n = min(n, N - i)
    out[i:i + n] += (x[:n] * e[:n]) * 10 ** (db / 20)


S = {s[0]: s[1] for s in B.SHOTS}
# rooms
bed(0, B.T_AIR, brown(B.T_AIR + 1, 60, 340), -33)
bed(0, S["fall"], brown(S["fall"] + 1, 1800, 5200), -52)
bed(B.T_LAND, S["row"] + .1, brown(3, 60, 300), -36)
bed(S["row"] - .15, S["morning"] + .1, brown(8, 90, 900), -36, .3)
bed(S["morning"] - .1, S["brand"] + .1, brown(6, 100, 1200), -37, .2)
bed(S["brand"] - .1, B.DUR, brown(9, 90, 900), -36, .3)
hum = np.sin(2 * np.pi * 50 * tt(w(17))) + .4 * np.sin(2 * np.pi * 150 * tt(w(17)))
put(0, hum * np.clip((w(17) + .1 - tt(w(17))) / .3, 0, 1), -47, -.3)
# buzzes that drive the phone
for (t0, d, *_), hard, db in zip(B.HOPS, (.8, 1, .6, 1.1, .7), (-17, -15, -20, -14, -19)):
    put(max(t0, 0), buzz(d + min(t0, 0), hard), db, .15)
    put(max(t0, 0) + d, tap(420, .09), -25, .2)
for t0, d, *_ in B.GOLD_HOPS:
    put(t0, buzz(d, .35), -20, .1)
put(B.GOLD_HOPS[1][0] + .30, thud(120, .2, .6), -20, .2)                                   # it meets the book
# messages
put(.03, thud(95, .3, .5), -17)
put(w(8), thud(70, .4, .4), -22)
for a, b in ((9, 10), (11, 12)):
    put(w(a) - .02, thud(58, .5, .5), -11)
    put(w(b) - .02, thud(74, .4, .6), -13)
for k in range(5):
    put(w(13) + .02 + k * .16, tap(1500 + 90 * (k % 2), .04), -33)
for k, i in enumerate((14, 15, 17)):
    put(w(i) - .05, thud((92, 82, 60)[k], .4, .5), (-17, -18, -13)[k])
# the lamp dies
for dt, db in ((.03, -27), (.21, -31), (.42, -26)):
    put(w(17) + dt, tap(2600, .03), db, -.4)
# over the edge
sc = filt(rng.standard_normal(int(.45 * SR)), "bandpass", (500, 1900)) * np.linspace(.1, 1, int(.45 * SR)) ** 2
put(B.T_AIR - .43, norm(sc) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 37 * tt(.45)))), -23, .2)
fl = B.T_LAND - B.T_AIR
put(B.T_AIR - .05, air(fl + .10, 900, 150, .9), -15)
for k in range(4):                                                                           # it turns: the air beats
    put(B.T_AIR + .08 + k * fl / 4.6, air(.16, 420 - 60 * k, 220, .5), -19, .3 - .15 * k)
put(B.T_LAND - .005, thud(46, .75, .35), -4.5)
put(B.T_LAND, norm(filt(rng.standard_normal(int(.2 * SR)), "lowpass", 900) * np.exp(-tt(.2) * 26)), -14)
put(B.T_LAND + .20, thud(80, .25, .7), -16, .1)
put(B.T_LAND + .31, thud(100, .2, .7), -23, .15)
x = tt(.34)
put(B.T_LAND + .70, np.sin(2 * np.pi * (620 * x - 640 * x * x)) * np.exp(-x * 9), -27)
# sun comes in
put(S["row"] - .95, air(1.1, 260, 1700, .85), -29)
# office: screens wake, letters land as four rising bars
for k in range(4):
    put(w(23) - .12 + k * .28, tap(1100 + 120 * k, .05), -26, -.5 + .3 * k)
    put(w(26) - .03 + k * .075, note((392, 494, 587, 784)[k], .9), -19, -.5 + .33 * k)
    put(w(26) - .03 + k * .075, thud(90, .2, .6), -24, -.5 + .33 * k)
put(w(28) - .04, thud(88, .3, .5), -18)
put(w(29) - .04, thud(78, .3, .5), -18)
put(w(31) - .10, air(.22, 500, 1600, .6), -25)
put(w(31) + .06, thud(100, .3, .5), -18)
for k, at in enumerate((w(31) + .12, w(31) + .36)):
    put(at, tap(1900 + 260 * k, .05), -23, .2)
put(w(32) - .02, note(587, .8), -24)
put(w(32) + .10, note(784, 1.0), -24)


# morning: two birds far outside the window
def bird(f, n, seed):
    r = np.random.default_rng(seed)
    o = np.zeros(int(1.3 * SR))
    p = 0
    for _ in range(n):
        d = r.uniform(.05, .10)
        t = tt(d)
        g = f * r.uniform(.9, 1.15)
        y = np.sin(2 * np.pi * (g * t + r.uniform(-3000, 4200) * t * t)) * np.sin(np.pi * t / d) ** 2
        o[int(p * SR):int(p * SR) + len(y)] += y
        p += d + r.uniform(.03, .09)
    return norm(filt(o, "bandpass", (1800, 7000)))


put(S["morning"] + .05, bird(3500, 6, 1), -31, .7)
put(S["morning"] + .75, bird(4200, 4, 2), -34, .4)
put(S["again"] + 1.1, bird(3700, 5, 5), -35, .7)
for i, f in ((36, 659), (37, 784)):
    put(w(i) - .04, note(f, 1.0), -17, -.1)
    put(w(i) - .04, note(f * 1.5, .9), -23, .2)
for k, i in enumerate((38, 39, 40)):
    put(w(i) - .04, thud((98, 92, 84)[k], .3, .5), -18)
put(w(40), note(988, 1.0), -24)
# offer
put(w(41) - .06, thud(96, .3, .5), -19)
put(w(43) - .08, thud(64, .5, .4), -12)
put(w(43) - .06, note(392, 1.2), -19)
put(w(43) - .06, note(587, 1.2), -22, .2)
for k, i in enumerate((46, 48, 49)):
    put(w(i) - .04, thud((98, 90, 80)[k], .3, .5), -17)
put(w(50) - .08, thud(96, .3, .5), -17)
put(w(52) - .08, thud(90, .3, .5), -17)
put(w(54) - .04, thud(66, .5, .4), -18)
for k, f in enumerate((392, 494, 587, 784)):
    put(w(54) - .02 + k * .09, note(f, 1.3), -25 - k * .6, -.3 + .2 * k)
put(w(54, True) + .50, note(784, .8), -23)
for i in range(4):                                                                           # replies keep arriving behind
    for j in range(4):
        at = S["end"] + .25 + j * .72 + i * .21
        if at < B.DUR - .3:
            put(at, tap(1500 + 130 * i, .05), -31, -.4 + .25 * i)

# ---------------------------------------------------------------- mix
ROOT = B.ROOT
sys.path.insert(0, str(ROOT / "tools"))
from mix import VOICE_CHAIN  # noqa: E402

raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / "studio/public/vo/203-hinglish-chat-story/vo.wav"), "-af", "aresample=48000,aformat=channel_layouts=stereo," + VOICE_CHAIN,
                      "-f", "f32le", "-"], check=True, capture_output=True).stdout
v = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
voice = np.zeros((N, 2))
i = int(B.VO_AT * SR)
voice[i:i + len(v)] = v[:N - i]
on = voice[np.abs(voice).max(1) > .02]
voice *= 10 ** (-17.0 / 20) / np.sqrt(np.mean(on ** 2))
# effects give way while she speaks
env = np.sqrt(filt(voice.mean(1) ** 2, "lowpass", 8, 1).clip(0))
duck = 1 / (1 + (env / .045) ** 2 * .9)
duck = np.minimum(signal.lfilter([.0006], [1, -.9994], duck), 1)[:, None]
mid = filt(out, "highpass", 200, 1)
fx = (out - mid) * (.35 + .65 * duck) + mid * duck
m = voice + fx
fo = int(.35 * SR)
m[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
sf.write(sys.argv[1] + ".pre.wav", m * .5, SR, subtype="FLOAT")
sp = np.abs(voice).max(1) > .02
for n, s in B.WORDS and [(x["text"], x) for x in B.WORDS]:
    a, b = int((s["start"] + B.VO_AT) * SR), int((s["end"] + B.VO_AT) * SR)
    r = 10 * np.log10(np.mean(voice[a:b] ** 2) / max(1e-12, np.mean(fx[a:b] ** 2)))
    if r < 9:
        print(f"voice only {r:.1f} dB over effects at {n} {a / SR:.2f}s")
chain = "alimiter=limit=0.60:attack=2:release=60:level=false"
import json as js  # noqa: E402,E401
p = subprocess.run(["ffmpeg", "-hide_banner", "-i", sys.argv[1] + ".pre.wav", "-af", "volume=6dB," + chain + ",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
d = js.loads(p[p.rindex("{"):])
gain = -14 - float(d["input_i"])
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", sys.argv[1] + ".pre.wav", "-af", f"volume={6 + gain:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false,aresample=48000", "-ar", "48000", "-c:a", "pcm_s24le", sys.argv[1]], check=True)
q = subprocess.run(["ffmpeg", "-hide_banner", "-i", sys.argv[1], "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print([x.strip() for x in q[q.rindex("Summary"):].splitlines() if "I:" in x or "Peak:" in x or "LRA:" in x])
