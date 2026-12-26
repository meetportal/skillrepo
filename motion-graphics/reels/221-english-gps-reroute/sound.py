"""Sound of film B, all made here from noise and tones, tied to the events of the picture. usage: python sound.py vo.wav out.wav"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 28.6; N = int(SR * DUR); VO = .2; g = np.random.default_rng(7); T = np.arange(N) / SR
mix = np.zeros((N, 2))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def env(*k): a = np.array(k, float); return np.interp(T, a[:, 0], a[:, 1])
def put(x, t, gain, pan=0.):
    i = int(t * SR); x = x[:max(0, N - i)]; mix[i:i + len(x), 0] += x * gain * np.cos((pan + 1) * np.pi / 4) * 1.41; mix[i:i + len(x), 1] += x * gain * np.sin((pan + 1) * np.pi / 4) * 1.41
def bed(x, e, w=.0): mix[:, 0] += x * e; mix[:, 1] += (np.roll(x, 331) if w else x) * e
noise = lambda n=N: g.standard_normal(n)
def norm(x): return x / (np.abs(x).max() + 1e-9)
# desert wind, warmer air at the oasis
bed(norm(bp(noise(), 180, 900)) * (.7 + .3 * np.sin(T * .9)), env((0, .05), (7, .05), (9, .09), (12.4, .11), (13.4, .10), (15.8, .04), (28, .035), (28.6, 0)), 1)
# engines: a phase that follows the revs
def engine(rev, e, dirt, lo=900):
    ph = 2 * np.pi * np.cumsum(rev) / SR; x = sum(np.sin(ph * h + h) / h ** .8 for h in (1, 2, 3, 4, 6)) + dirt * np.sin(ph * .5) + .5 * dirt * lp(noise(), 400) * 6 * (1 + np.sin(ph))
    bed(lp(np.tanh(x * .7), lo), e, 1)
engine(env((0, 78), (2.5, 88), (2.62, 40), (5.3, 34), (6.45, 34), (6.8, 80), (7.36, 96), (8.7, 118), (9.0, 60), (9.6, 30), (9.9, 24), (28.6, 24)),
       env((0, .10), (2.5, .11), (2.7, .03), (5.3, .035), (6.4, .05), (6.8, .13), (8.7, .13), (9.05, .06), (9.7, .03), (10.0, 0), (28.6, 0)), 1.2)
engine(env((0, 60), (16, 60), (18.6, 68), (20.4, 62), (24, 70), (28.6, 62)), env((0, 0), (16.0, 0), (16.3, .035), (20.4, .03), (28, .02), (28.6, 0)), .3, 500)
# tyres on the road, skid at the wall
bed(norm(bp(noise(), 300, 2200)), env((0, .05), (2.5, .05), (2.7, 0), (6.4, 0), (6.8, .08), (8.7, .09), (9.0, .05), (9.7, 0), (16.1, 0), (16.4, .015), (28, .012), (28.6, 0)), 1)
n = int(.62 * SR); k = np.arange(n) / SR; put(norm(bp(noise(n), 900, 2600, 3) + .5 * np.sin(2 * np.pi * (930 - 330 * k) * k)) * np.minimum(k / .04, 1) * np.exp(-k * 3.2), 8.96, .075, .25)
# paper: a flutter is a short burst of torn noise
def paper(t, gain, pan, l=.09): n = int(l * SR); k = np.arange(n) / n; put(norm(bp(noise(n), 1500, 7500)) * np.sin(np.pi * k) ** 2 * (.5 + .5 * np.sin(k * 40)), t, gain, pan)
for t in np.r_[g.uniform(.0, 2.6, 9), g.uniform(7.4, 8.9, 20), g.uniform(9.05, 10.2, 42), g.uniform(10.2, 12.4, 26), g.uniform(20.6, 22.0, 10)]: paper(t, g.uniform(.012, .035), g.uniform(-.8, .8), g.uniform(.05, .14))
def hit(t, f, gain, d=6., nz=.4):
    n = int(1.6 * SR); k = np.arange(n) / SR; put(np.sin(2 * np.pi * (f * k + f * .5 * (1 - np.exp(-k * 18)) / 18)) * np.exp(-k * d) + nz * norm(lp(noise(n), 700)) * np.exp(-k * 22), t, gain)
hit(9.12, 46, .30, 3.2); hit(10.64, 74, .17, 9); paper(10.63, .10, 0, .16); hit(12.44, 41, .20, 2.4, .15)
# route light: red falls, blue rises
def sweep(t, f0, f1, l, gain): n = int(l * SR); k = np.arange(n) / n; f = f0 * (f1 / f0) ** k; ph = 2 * np.pi * np.cumsum(f) / SR; put((np.sin(ph) + .3 * np.sin(2 * ph)) * np.sin(np.pi * k) ** .7, t, gain)
sweep(2.80, 420, 250, .75, .028); sweep(3.70, 330, 660, .85, .032); sweep(16.2, 330, 520, .8, .022)
hit(26.44, 120, .10, 14, .5)
for i in range(4):  # indicator
    for o, f in ((0, 1900), (.2, 1450)): n = int(.018 * SR); k = np.arange(n) / SR; put(np.sin(2 * np.pi * f * k) * np.exp(-k * 260), 5.37 + i / 2.6 + o, .05, -.2)
# the rewind: a reversed roar that climbs, small tape slips, then it snaps into place
n = int(2.15 * SR); k = np.arange(n) / n; r = norm(lp(noise(n), 5000) * 1.); out = np.zeros(n); B = 40
for b in range(B):
    s = slice(n * b // B, n * (b + 1) // B + 400); c = 300 + 2200 * np.sin(np.pi * (b / B) ** .8) ** 1.2; seg = bp(r[s], c * .6, c * 1.5); w = np.ones(len(seg)); w[:400] = np.linspace(0, 1, 400); w[-400:] = np.linspace(1, 0, 400); out[s] += seg * w
put(norm(out) * np.sin(np.pi * k) ** .8, 13.44, .17)
f = 90 + 260 * np.sin(np.pi * k) ** 2 * (1 + .06 * np.sin(k * 90)); put(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 900) * np.sin(np.pi * k) * (.6 + .4 * np.sign(np.sin(k * 170))), 13.44, .045)
for t in g.uniform(13.5, 14.3, 16): n = int(.12 * SR); q = np.arange(n) / n; put(norm(bp(noise(n), 1500, 7000)) * q ** 3, t, .03, g.uniform(-.7, .7))
hit(15.58, 95, .13, 10, .3)
# birds and light at the oasis, two bells for the reply
for t in (20.8, 21.35, 23.6, 24.9, 26.4, 27.5):
    for j in range(3): n = int(.07 * SR); q = np.arange(n) / n; f = 3300 + 900 * np.sin(np.pi * q) + 200 * j; put(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * q) ** 2, t + j * .1, .010, g.uniform(-.7, .7))
def bell(t, f, gain): n = int(1.8 * SR); q = np.arange(n) / SR; put(sum(a * np.sin(2 * np.pi * f * m * q) * np.exp(-q * d) for m, a, d in ((1, 1, 3), (2.01, .35, 5), (3.02, .15, 8))) * np.minimum(q / .004, 1), t, gain)
bell(22.13, 659.3, .055); bell(22.27, 987.8, .05); bell(26.6, 659.3, .022); bell(27.9, 987.8, .025)
for t in (23.1, 24.32, 25.9): n = int(.5 * SR); q = np.arange(n) / n; put(norm(bp(noise(n), 400, 2600)) * np.sin(np.pi * q ** .6) ** 2, t - .2, .05)
pad = sum(np.sin(2 * np.pi * f * T + p) + .4 * np.sin(2 * np.pi * f * 1.003 * T) for f, p in ((164.8, 0), (246.9, 1), (329.6, 2), (415.3, 3))); bed(lp(pad, 900), env((0, 0), (15.8, 0), (18, .006), (22.2, .010), (27.8, .011), (28.6, 0)), 1)
# a little open air round the effects, then the voice on top with the bed ducked
ir = noise(int(.5 * SR)) * np.exp(-np.arange(int(.5 * SR)) / SR * 11); ir = lp(ir, 3500); ir /= np.sqrt((ir ** 2).sum()); mix = mix + .16 * np.stack([fftconvolve(mix[:, i], np.roll(ir, i * 97))[:N] for i in (0, 1)], 1)
v, sr = sf.read(sys.argv[1]); assert sr == SR; vo = np.zeros(N); a = int(VO * SR); vo[a:a + len(v)] = v[:N - a]
vo = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), vo); lv = np.sqrt(np.maximum(lp(vo ** 2, 6, 1), 0)); duck = 1 - .5 * np.clip(lv / .05, 0, 1)
bedm = mix * duck[:, None]; m = bedm + vo[:, None] * 1.15; m[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None]
s = lv > .03; print('voice over effects while speaking, dB:', round(20 * np.log10(np.sqrt((vo[s] ** 2).mean()) * 1.15 / np.sqrt((bedm[s] ** 2).mean())), 1), 'peak', np.abs(m).max())
sf.write(sys.argv[2], m * .8 / max(.8, np.abs(m).max()), SR, 'PCM_24')
