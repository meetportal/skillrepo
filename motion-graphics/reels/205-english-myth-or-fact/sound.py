"""Sound of the test hall, made from the events of the film. Nothing sampled: steel, wax, ceramic, chain, hiss, paper, room."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")); ID = "205-english-myth-or-fact"; SR = 48000; DUR = 28.93; N = int(SR * DUR)
rng = np.random.default_rng(1); BUS = {k: np.zeros((N + SR * 3, 2)) for k in ("fx", "room")}
T = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def noise(d): return rng.normal(0, 1, int(d * SR))
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-t / d)
def put(x, t, db=0, pan=0., bus="fx"):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20); i = max(0, int(t * SR)); p = (pan + 1) * np.pi / 4; BUS[bus][i:i + len(x)] += np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.2
def modal(fs, d, dec, seed=0): t = T(d); r = np.random.default_rng(seed); return sum(np.sin(2 * np.pi * f * t + r.uniform(0, 6)) * np.exp(-t * (1 + i * .5) / dec) / (1 + i * .35) for i, f in enumerate(fs))
def boom(f=58, d=.7): t = T(d); return np.sin(2 * np.pi * (f * t + f * .9 * .05 * (1 - np.exp(-t / .05)))) * env(t, .002, d / 4)
def clang(base=210, d=1.4, seed=1): r = np.random.default_rng(seed); return modal([base * k * r.uniform(.98, 1.02) for k in (1, 1.59, 2.14, 2.83, 3.61, 4.7, 6.1)], d, d / 3.2, seed) + bp(noise(d), 1500, 6000) * env(T(d), .001, .02) * 1.2
def crunch(d=.35, lo=300, hi=3500, grains=60, seed=2):
    r = np.random.default_rng(seed); x = np.zeros(int((d + .1) * SR))
    for _ in range(grains): n = int(r.uniform(.003, .02) * SR); i = int(r.beta(1, 2.5) * d * SR); x[i:i + n] += r.normal(0, 1, n) * np.exp(-np.arange(n) / (n / 4)) * r.uniform(.3, 1)
    return bp(x, lo, hi)
def hiss(d, lo=1800, hi=9000): t = T(d); return bp(noise(d), lo, hi) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / (d * .6)).clip(0)
def motor(d, f0, f1):
    t = T(d); f = f0 + (f1 - f0) * t / d; ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(5.02 * ph) + bp(noise(d), 200, 900) * .4) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .07).clip(0)
def creak(d, seed=3): r = np.random.default_rng(seed); t = T(d); f = 95 + 60 * t / d + 14 * np.sin(2 * np.pi * 3 * t); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return bp(s + noise(d) * .2, 380, 2600) * np.sin(np.pi * t / d) ** .7
def whoosh(d, lo=250, hi=2200): t = T(d); return bp(noise(d), lo, hi) * np.sin(np.pi * (t / d) ** 1.6) ** 2
def tick(f=900, d=.09): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, .001, .012) + bp(noise(d), 1500, 7000) * env(t, .0005, .004) * .6
def paper(d=.12): return bp(noise(d), 1800, 8500) * env(T(d), .006, d / 4)
def squeak(f=1100, up=1.3, d=.09): t = T(d); return np.sin(2 * np.pi * f * (t + (up - 1) * t * t / d / 2)) * np.sin(np.pi * t / d) ** 2
def bell(f, d=1.3): return modal([f, f * 2.0, f * 3.01, f * 4.2], d, d / 3.5, 5)
def spark(d=.6, seed=1): r = np.random.default_rng(seed); x = np.zeros(int(d * SR)); [x.__setitem__(slice(i, i + 40), x[i:i + 40] + r.normal(0, 1, len(x[i:i + 40]))) for i in (r.beta(1, 3, 130) * (d - .01) * SR).astype(int)]; return bp(x, 3500, 12000)
def crowd(t, n=7, f=950, up=1.4, span=.25, db=-25): [put(squeak(f * rng.uniform(.8, 1.4), up, rng.uniform(.06, .12)), t + rng.uniform(0, span), db - rng.uniform(0, 5), rng.uniform(-.8, .8)) for _ in range(n)]
# hook
for b in (.34, 1.11, 1.86, 2.58): put(motor(.22, 62, 50), b - .2, -23); put(hiss(.35), b, -27); put(clang(140, .6, 3), b, -21); put(boom(60, .4), b, -17)
crowd(1.45, 5, 800, .8); put(creak(.75, 4), 3.15, -20)
# crush
put(boom(50, .9), 4.02, -5); put(crunch(.35, 180, 2600, 80), 4.02, -9); put(clang(95, 1.2, 5), 4.03, -14); put(np.sin(2 * np.pi * 112 * T(.42)) * np.sign(np.sin(2 * np.pi * 56 * T(.42))) * env(T(.42), .005, .3), 4.10, -20)
for i in range(6): put(crunch(.05, 200, 1500, 4, i), 4.22 + i * .045, -24 - i, rng.uniform(-.6, .6))
put(crunch(.07, 150, 1300, 8, 9) + 0, 4.72, -13); put(squeak(700, .6, .14), 4.80, -21); crowd(4.9, 5, 1100, 1.2)
# monday
for i in range(6): put(clang(520 + 45 * i, .35, i) * .6 + np.pad(boom(110, .3), (0, int(.35 * SR) - int(.3 * SR))), 5.22 + i * .09, -14, -.5 + i * .2)
put(creak(.4, 8), 6.45, -24); put(whoosh(.6, 120, 900), 6.50, -15); put(boom(62, .8), 7.02, -6); put(crunch(.7, 1500, 9000, 170, 4), 7.02, -10); put(clang(180, 1.3, 9), 7.02, -13)
for i in range(16): put(clang(1500 * rng.uniform(.8, 1.9), .18, i), 7.15 + rng.uniform(0, 1.0), -25 - rng.uniform(0, 8), rng.uniform(-.8, .8))
crowd(7.12, 6, 900, .7)
# links
put(motor(1.1, 46, 58), 8.3, -24); put(clang(420, .6, 6), 8.62, -18); put(spark(.35, 9), 8.62, -25); put(clang(300, .7, 5), 10.24, -14); put(spark(.5, 8), 10.24, -21); put(clang(330, .9, 7), 9.44, -13); put(spark(.5, 2), 9.44, -22); put(creak(.75, 6), 9.85, -19)
put(clang(260, 1.7, 8), 10.74, -8); put(boom(70, .6), 10.74, -9); put(spark(.9, 3), 10.74, -17); [put(clang(700, .2, i), 10.95 + i * .07, -24 - i * 2) for i in range(5)]
# flight and slam: the hall holds its breath
put(whoosh(2.3, 120, 1100), 11.45, -23); put(motor(1.3, 40, 64), 12.4, -28); put(hiss(.25), 13.85, -25)
put(boom(44, 1.2), 14.27, -3); put(clang(392, 2.6, 11), 14.27, -9); put(clang(130, 1.8, 12), 14.27, -9); put(spark(1.0, 5), 14.27, -17); put(crunch(.6, 700, 6000, 110, 6), 14.36, -12)
put(bell(659, 1.6), 14.50, -17); put(bell(988, 1.8), 14.62, -17); crowd(14.8, 12, 1000, 1.5, .5, -23)
for i in range(6): put(bell(330 * 2 ** ([0, 2, 4, 7, 9, 12][i] / 12), .5), 15.45 + i * .05, -26)
# separate, warm, pace
put(motor(.55, 70, 92), 16.98, -21); [put(clang(300 + 60 * i, .4, i) , 17.52 + i * .04, -18, -.5 + i * .5) for i in range(3)]; crowd(17.6, 4, 1200, 1.3)
x = T(1.6); put((sum(np.sin(2 * np.pi * f * x) for f in (98, 147, 196.5)) + bp(noise(1.6), 300, 1200) * .5) * np.sin(np.pi * x / 1.6) ** 1.5, 18.45, -22); [put(tick(2400, .03), 18.6 + i * .19 + rng.uniform(0, .06), -30) for i in range(7)]
for i in range(5):
    for k in range(-2, 5):
        t = 19.9 + (k + .82 - i * .5) / 1.55
        if 19.95 < t < 21.2: put(paper(.08) + 0, t, -22, -.5 + i * .25); put(boom(150, .1), t, -23, -.5 + i * .25)
# reading
put(paper(.3), 21.38, -16); put(whoosh(.45, 700, 4000), 21.58, -20); put(bell(784, 1.2), 22.02, -18); put(bell(1175, 1.4), 22.12, -20); crowd(22.0, 8, 1100, 1.5, .5, -24)
# brand and offer
for h, d in ((23.02, -10), (24.40, -9), (25.30, -10), (27.02, -8)):
    put(whoosh(.22, 200, 1500), h - .22, d - 9); put(boom(54, .7), h, d); put(clang(155, 1., int(h * 7)), h, d - 5); put(spark(.45, int(h)), h, d - 12); put(hiss(.9, 2500, 9000), h + .1, d - 17)
for f, t in ((659, 27.45), (830, 27.52), (988, 27.60), (1318, 27.70)): put(bell(f, 1.5), t, -23)
crowd(27.4, 12, 1050, 1.5, .8, -25)
# room: a big hall, ventilators, a far beat of machines
n = noise(DUR + 1); r = bp(n, 60, 380) * .8 + bp(noise(DUR + 1), 900, 2400) * .06; t = T(DUR + 1); r *= 1 + .15 * np.sin(2 * np.pi * .23 * t)
hush = 1 - .85 * np.clip((t - 13.7) / .25, 0, 1) * (t < 14.27) ; put(r * hush, 0, -36, 0, "room")
ir = rng.normal(0, 1, (int(1.3 * SR), 2)) * np.exp(-T(1.3) / .28)[:, None]; ir = sosfilt(butter(1, [250, 4200], "bandpass", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); fx = BUS["fx"]
wet = np.stack([fftconvolve(fx[:, c], ir[:, c])[:len(fx)] for c in (0, 1)], 1); fx = fx + .22 * wet
vo, sr = sf.read(f"{ROOT}/studio/public/vo/{ID}/vo.wav"); vo = np.pad(vo, (0, len(fx) - len(vo))); e = np.abs(vo); k = int(.012 * SR); e = np.convolve(e, np.ones(k) / k, "same"); a = np.clip(e / .03, 0, 1)
g = np.zeros(len(a)); y = 0.                                                 # effects step back while somebody speaks
for i in range(0, len(a), 48): tgt = a[i:i + 48].max(); y += (tgt - y) * (.12 if tgt > y else .012); g[i:i + 48] = y
fx *= 10 ** (-10 * g / 20)[:, None]
voice = np.stack([vo + .035 * fftconvolve(vo, ir[:, c])[:len(vo)] for c in (0, 1)], 1); bed = fx * .95 + BUS["room"]; m = (voice * 1.5 + bed)[:N]; m[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]
sp = a[:N] > .5; print("voice over effects while speaking: %.1f dB" % (10 * np.log10((voice[:N][sp] ** 2 * 2.25).mean() / (bed[:N][sp] ** 2).mean())))
th = .70; pk = np.abs(m).max(1); w = int(.004 * SR); from scipy.ndimage import maximum_filter1d, uniform_filter1d
def limit(m, th): q = maximum_filter1d(np.abs(m).max(1), w * 2 + 1); return m * uniform_filter1d(np.minimum(1, th / (q + 1e-9)), w)[:, None]
gain = 1.; import subprocess, re
out = f"{ROOT}/out/verdict/205/mix.wav"
for _ in range(4):
    x = limit(m * gain, .79); sf.write(out, x, SR, subtype="PCM_24"); q = subprocess.run(["ffmpeg", "-nostats", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", q)[-1]); P = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", q)[-1]); print("loudness", I, "peak", P); gain *= 10 ** ((-14 - I) / 20)
