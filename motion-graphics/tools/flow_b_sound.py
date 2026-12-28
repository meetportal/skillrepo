"""Every sound of reel 233, made from nothing: wood knocks, bolts, air, and a held chord that opens with the door.
usage: python3 tools/flow_b_sound.py <timing.ts> <out.wav>   (writes a 48 kHz stereo mix at -14 LUFS, needs numpy, scipy, ffmpeg)"""
import re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.io import wavfile

SR, FPS = 48000, 30
T = {k: int(v) for k, v in re.findall(r"(\w+): (\d+)", open(sys.argv[1]).read())}
N = int(T["end"] / FPS * SR)
rng = np.random.default_rng(233)
dry, wet, bed = (np.zeros((N, 2)) for _ in range(3))


def lp(x, hz, o=2): return sosfilt(butter(o, hz, "low", fs=SR, output="sos"), x, axis=0)
def hp(x, hz, o=2): return sosfilt(butter(o, hz, "high", fs=SR, output="sos"), x, axis=0)
def t(sec): return np.arange(int(sec * SR)) / SR
def db(v): return 10 ** (v / 20)


def put(x, frame, level=0.0, pan=0.0, room=0.0, shift=0):
    """Peak-normalised sound with its contact on the frame. `shift` = samples of run-up before contact."""
    x = x / (np.abs(x).max() + 1e-9) * db(level)
    a = int(frame / FPS * SR) - shift
    s = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
    if a < 0: s, a = s[-a:], 0
    s = s[: max(0, N - a)]
    dry[a:a + len(s)] += s
    wet[a:a + len(s)] += s * room


def modes(freqs, decays, amps, sec):
    x = t(sec)
    return sum(a * np.exp(-x / d) * np.sin(2 * np.pi * f * x) for f, d, a in zip(freqs, decays, amps))


def knock(pitch=1.0, soft=False):
    """A knuckle on a solid door: a short dull contact, then the panel rings for a tenth of a second. Tuned to D."""
    f = np.array([146.8, 220, 331, 467, 702, 1130]) * pitch
    x = modes(f, [.085, .06, .042, .03, .018, .009], [1, .75, .6, .42, .25, .16 if not soft else .04], .5)
    n = lp(rng.normal(size=len(x)), 900 if soft else 2600) * np.exp(-t(.5) / .0035)
    return x + n * (1.2 if soft else 2.6)


def thud(f0=73.4, sec=.6):
    x = t(sec)
    ph = 2 * np.pi * np.cumsum(f0 * (1 + .7 * np.exp(-x / .018))) / SR
    return np.sin(ph) * np.exp(-x / .11) + .5 * lp(rng.normal(size=len(x)), 500) * np.exp(-x / .02)


def key(p=1.0):
    x = t(.06)
    return hp(rng.normal(size=len(x)), 1800) * np.exp(-x / .003) + .5 * np.sin(2 * np.pi * 587 * p * x) * np.exp(-x / .009)


def click():
    a = key(1.5)
    y = np.zeros(int(.11 * SR)); y[:len(a)] += a; b = key(2) * .45; k = int(.055 * SR); y[k:k + len(b)] += b[:len(y) - k]
    return y


def air(sec, lo, hi, peak=.7, power=2.0):
    n = rng.normal(size=int(sec * SR)); x = np.linspace(0, 1, len(n))
    env = np.where(x < peak, (x / peak) ** power, np.clip((1 - x) / (1 - peak), 0, 1) ** 1.5)
    out = np.zeros(len(n)); parts = 24
    for i in range(parts):  # the band climbs with the move
        c = lo * (hi / lo) ** (i / (parts - 1)); w = np.exp(-((x * (parts - 1) - i) / 1.2) ** 2)
        out += sosfilt(butter(2, [c * .75, min(c * 1.35, 20000)], "band", fs=SR, output="sos"), n) * w
    return out * env


def bolt(p):
    """Steel sliding ten frames, then the stop."""
    s = int(10 / FPS * SR); x = np.linspace(0, 1, s)
    slide = sosfilt(butter(2, [700, 3600], "band", fs=SR, output="sos"), rng.normal(size=s)) * x ** 1.6 * (1 + .35 * np.sin(2 * np.pi * 46 * x ** 2)) * .5
    hit = modes(np.array([293.7, 587, 1174.7, 1913, 2790]) * p, [.07, .06, .045, .03, .02], [.8, .7, .4, .25, .15], .7) + 1.3 * np.pad(thud(98 * p, .5), (0, int(.2 * SR)))
    hit += 1.5 * lp(rng.normal(size=len(hit)), 5000) * np.exp(-t(.7) / .003)
    return np.concatenate([slide / np.abs(slide).max() * .22, hit / np.abs(hit).max()]), s


def bell(f, sec=1.6):
    return modes([f, 2 * f, 3.01 * f, 5.4 * f], [.55, .3, .14, .05], [1, .3, .1, .05], sec) * np.minimum(1, t(sec) / .004)


# --- outside the door
put(knock(), T["knockA"], -1, .25, .5); put(knock(1.03), T["knockB"], 0, .3, .5)
put(air(.55, 300, 1300, .75), T["cardIn"], -21, .3, .2, shift=int(.1 * SR))
put(thud(82), T["cardIn"] + 11, -13, -.2, .25)
for i in (0, 3, 6, 10): put(key(1 + .02 * i), T["wrote"] + i * 1.2, -24 - (i % 3) * 1.5, -.25)
put(air(.3, 500, 2200, .5), T["good"], -23, .2, .2); put(thud(110, .4), T["good"] + 4, -14, 0, .2)
put(air(.42, 500, 3000, .7), T["wroteOut"] + 8, -18, -.4, .3, shift=int(.3 * SR))
put(knock(1.5, True), T["tapA"], -17, .1, .75); put(knock(1.53, True), T["tapB"], -19, .1, .75)
for i in (0, 5): put(key(.8), T["wasnt"] + i, -24, -.2)
put(thud(98, .4), T["words"] + 4, -14, -.1, .2); put(knock(1.2, True), T["words"] + 14, -15, .5, .2)
put(air(.62, 160, 1500, .88, 2.6), T["inside"], -14, 0, .3, shift=int(.55 * SR))
# --- inside: the same knocks through the wood
muf = lambda p: lp(np.pad(knock(p, True), (0, 9000)), 260, 4)
put(muf(1.0), T["lensKnockA"], -8, .1, .5); put(muf(1.03), T["lensKnockB"], -7, .1, .5)
put(bell(293.7, 1.0), T["lens"] + 3, -24, 0, .6)
put(thud(87, .5), T["stranger"] + 2, -15, 0, .3)
put(air(.5, 200, 520, .6), T["lean"] + 6, -25, 0, .2, shift=int(.25 * SR))
put(air(.24, 900, 2400, .92), T["coverShut"], -23, .4, .2, shift=int(.22 * SR))
put(thud(61, .7) + .5 * np.pad(knock(.7), (0, int(.2 * SR))), T["coverShut"], -3, 0, .5)
# --- the introduction
put(air(.5, 300, 1200, .4), T["cardUp"], -22, 0, .2)
for i in (0, 5, 9, 13): put(key(1 + .02 * i), T["so"] + i, -24 - (i % 2) * 2, -.25)
put(thud(110, .4), T["you"] + 2, -15, -.2, .2); put(click(), T["youClick"], -10, -.1, .15); put(bell(440), T["youClick"], -21, -.1, .6)
put(air(.5, 350, 1500, .5), T["morph"] + 7, -22, 0, .2, shift=int(.25 * SR))
for i in (1, 2): put(thud(120 + 12 * i, .25), T["bolts"] + i * 5 + 5, -20, -.3, .2)
for h, p, n in (("boltA", 1, 293.7), ("boltB", 1.122, 370), ("boltC", 1.26, 440)):
    b, s = bolt(p); put(b, T[h], -3, .3, .35, shift=s); put(bell(n * 2), T[h], -22, .3, .7)
put(air(.4, 600, 2600, .6), T["boltsOut"] + 7, -21, -.5, .3, shift=int(.22 * SR))
# --- the second time
put(knock(), T["doorKnockA"], -1, .1, .5); put(knock(1.03), T["doorKnockB"], 0, .1, .5)
latch = np.concatenate([key(.7), np.zeros(1500), key(.5) * 1.4]); put(latch, T["door"], -13, .3, .4)
put(air(1.5, 140, 1800, .55, 1.6), T["door"] + 22, -13, 0, .6, shift=int(.8 * SR))
for i, n in enumerate((293.7, 440, 587.3, 740)): put(bell(n, 2.4), T["itsYou"] + i * 2.25, -17 - i, -.3 + .2 * i, .9)
put(air(.35, 500, 2000, .6), T["ohOut"] + 6, -24, 0, .3, shift=int(.2 * SR))
put(thud(98, .4), T["name"] + 5, -15, 0, .3)
put(knock(), T["dotA"], -2, -.15, .5); put(knock(1.03), T["dotB"], -1, .1, .5)
put(bell(880, 1.4), T["dotA"], -26, -.15, .8); put(bell(1174.7, 1.6), T["dotB"], -25, .1, .8)
put(thud(120, .3), T["free"] + 3, -18, 0, .2); put(key(1), T["pay"], -26); put(key(1.1), T["url"], -26)
put(click(), T["freeClick"], -9, .2, .2)
for i, n in enumerate((293.7, 440, 740)): put(bell(n, 2.0), T["freeClick"] + i * 1.5, -20 - i, .1 * i, .9)

# --- bed: a held D. Outside thin and shut, inside dull, after the door the whole chord
x = np.arange(N) / SR
def curve(points): return np.interp(x * FPS, [p[0] for p in points], [p[1] for p in points])
def voice(f, det=.0012):
    y = np.zeros((N, 2))
    for c, s in ((0, -1), (1, 1)):
        for h in range(1, 9): y[:, c] += np.sin(2 * np.pi * f * h * (1 + s * det) * x + rng.uniform(0, 6.28)) / h ** 1.7
    return y * (1 + .12 * np.sin(2 * np.pi * x / 7.2 + f))[:, None]
low = voice(73.4) + .6 * voice(146.8)
mid = voice(220) + .7 * voice(293.7)
top = voice(370) + .8 * voice(440) + .5 * voice(659.3)
B, C, D = T["cardIn"], T["inside"], T["coverShut"]
lo_g = curve([(0, .8), (B, .9), (B + 10, .32), (T["noAnswer"], .22), (T["noAnswerOut"], .22), (T["zoom"], .4), (C, .9), (D - 1, .9), (D + 3, .12), (T["so"], .35), (T["boltsOut"], .6), (T["doorKnockA"] - 6, .06), (T["door"], .06), (T["doorOpen"], .7), (T["end"] - 60, .45), (T["end"], .0)])
mi_g = curve([(0, .28), (B, .3), (B + 10, .05), (T["youClick"], .03), (T["boltA"], .1), (T["boltB"], .18), (T["boltC"], .28), (T["boltsOut"], .28), (T["doorKnockA"] - 6, .02), (T["door"], .02), (T["doorOpen"], .5), (T["end"] - 60, .36), (T["end"], 0)])
to_g = curve([(0, 0), (T["door"], 0), (T["doorOpen"], .4), (T["ohOut"], .25), (T["dotB"], .18), (T["end"] - 60, .18), (T["end"], 0)])
bed = lp(low, 420) * lo_g[:, None] + lp(mid, 900) * mi_g[:, None] + lp(top, 2400) * to_g[:, None]
bed *= db(-21) / np.sqrt((bed[int(T["doorOpen"] / FPS * SR):int(T["ohOut"] / FPS * SR)] ** 2).mean())
bed += lp(hp(rng.normal(size=(N, 2)), 120), 1400) * db(-62)

# one small room for everything
ir = rng.normal(size=(int(.9 * SR), 2)) * np.exp(-t(.9) / .16)[:, None]
ir = lp(hp(ir, 250), 4200); ir[: int(.008 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
rev = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1) * .55
out = dry * .8 + rev + bed
fade = np.minimum(1, (N - np.arange(N)) / (.25 * SR))[:, None]
out = hp(out, 32) * fade
# gentle limiter: knocks are peaky, the ear hears their body
def limit(y, ceil):
    pk = np.abs(y).max(1); w = int(.004 * SR)
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    g = np.minimum(1, ceil / (maximum_filter1d(pk, 2 * w + 1) + 1e-9))
    return y * uniform_filter1d(g, w)[:, None]
def loud(y):
    wavfile.write("/tmp/flow_b_m.wav", SR, y.astype(np.float32))
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", "/tmp/flow_b_m.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr[-700:]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", r)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", r)[1])
g = 1.0
for _ in range(5):
    y = limit(out * g, db(-2.4)); I, tp = loud(y); g *= db(-14 - I)
    if abs(I + 14) < .15: break
wavfile.write(sys.argv[2], SR, (y * 32767).astype(np.int16))
print("LUFS", I, "true peak", tp)
if len(sys.argv) > 3:  # level per half beat, to read the shape
    for a in range(0, T["end"], 15):
        s = y[int(a / FPS * SR):int((a + 15) / FPS * SR)]; print(a, round(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9), 1), end=" | ")
