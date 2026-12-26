"""Synthesised sound for pixel game films. sound.json -> wav, or --test <dir> for one wav per name plus a table."""
import json
import pathlib
import sys
import zlib

import numpy as np

SR = 48000
PEAK = 10 ** (-6 / 20)


# ---- building blocks: every filter is causal (complex response, zero padded), so attacks stay sharp

def T(secs):
    return np.arange(int(secs * SR)) / SR


def spectral(x, response):
    size = 1 << int(np.ceil(np.log2(len(x) + SR // 4)))
    f = np.fft.rfftfreq(size, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, size, axis=0).T * response(f), size).T[:len(x)]


def lp(x, fc, order=2):
    return spectral(x, lambda f: 1 / (1 + 1j * f / fc) ** order)


def hp(x, fc, order=2):
    return spectral(x, lambda f: (1j * f / fc / (1 + 1j * f / fc)) ** order)


def reso(x, fc, q=3):
    return spectral(x, lambda f: (1j * f / fc / q) / (1 - (f / fc) ** 2 + 1j * f / fc / q))


def sweep(x, freqs, q=1.2, win=1024):
    """Band-pass whose centre follows `freqs`, a list of points spread evenly over the sound."""
    hop, pad = win // 4, np.pad(x, (win, 2 * win))
    n = (len(pad) - win) // hop
    w = np.hanning(win + 1)[:-1]
    fr = np.stack([pad[i * hop:i * hop + win] for i in range(n)]) * w
    at = np.clip((np.arange(n) * hop - win / 2) / max(1, len(x)), 0, 1)
    fc = np.exp(np.interp(at, np.linspace(0, 1, len(freqs)), np.log(freqs)))[:, None]
    f = np.fft.rfftfreq(win, 1 / SR)[None]
    H = 1 / np.sqrt(1 + (q * (f / fc - fc / np.maximum(f, 1))) ** 2)
    fr = np.fft.irfft(np.fft.rfft(fr) * H, win) * w / 1.5
    out = np.zeros(len(pad))
    for i in range(n):
        out[i * hop:i * hop + win] += fr[i]
    return out[win:win + len(x)]


def glide(t, a, b, tau):
    return b + (a - b) * np.exp(-t / tau)


def phase(f, t):
    return 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR


def osc(t, f, weights):
    f = np.broadcast_to(np.asarray(f, float), t.shape)
    ph, out = phase(f, t), np.zeros(len(t))
    for k, a in weights:
        if np.any(np.abs(a) > 1e-4) and k * f.min() < 17000:
            out += a * np.sin(k * ph) * np.clip((18000 - k * f) / 3000, 0, 1)
    return out


def sine(t, f):
    return np.sin(phase(f, t))


def tri(t, f):
    return osc(t, f, [(k, (-1) ** (k // 2) * 0.81 / k ** 2) for k in range(1, 16, 2)])


def pulse(t, f, duty=0.25, harmonics=28):
    return osc(t, f, [(k, 1.27 / k * np.sin(np.pi * k * duty)) for k in range(1, harmonics)])


def noise(r, t):
    return r.uniform(-1, 1, len(t))


def crush(r, t, rate=9000, levels=8):
    """Sample-and-hold noise with few levels: the noise channel of an old console."""
    idx = (t * rate).astype(int)
    return np.round(r.uniform(-1, 1, idx[-1] + 1) * levels)[idx] / levels


def env(t, tau, attack=0.0008):
    return np.exp(-t / tau) * np.clip(t / attack, 0, 1)


def arc(t, peak=0.5, sharp=1.6):
    """Zero at both ends, one at `peak` (share of the length)."""
    u = t / (t[-1] + 1 / SR)
    return np.sin(np.pi / 2 * np.where(u < peak, u / peak, (1 - u) / (1 - peak))) ** sharp


def drive(x, amount=1.5):
    return np.tanh(x * amount) / np.tanh(amount)


def small_speaker(x, amount):
    """Overtones of the low end above 180 Hz, so that weight survives a phone speaker."""
    level = np.abs(x).max()
    return x * (1 - 0.35 * min(1, amount)) + amount * level * lp(hp(np.tanh(5 * x / level), 230), 2600)


def at(length, *parts):
    """Sum of (second, sound) pairs, mono or stereo."""
    out = np.zeros((int(length * SR), 2))
    for start, x in parts:
        i = int(start * SR)
        x = (x if x.ndim == 2 else x[:, None])[:max(0, len(out) - i)]
        out[i:i + len(x)] += x
    return out


def place(x, pan):
    a = (pan + 1) * np.pi / 4
    return x[:, None] * np.array([np.cos(a), np.sin(a)]) * np.sqrt(2)


def room(r, x, secs=0.35, mix=0.2, dark=3000):
    """Convolved tail: a few early reflections and decaying stereo noise."""
    x = x if x.ndim == 2 else np.repeat(x[:, None], 2, 1)
    t = T(secs * 1.6)
    ir = r.normal(0, 1, (len(t), 2)) * (np.exp(-t * 5 / secs) * np.clip((t - 0.006) / 0.012, 0, 1))[:, None]
    ir = lp(ir, dark)
    ir /= np.sqrt((ir ** 2).sum(0))
    for d in r.uniform(0.007, 0.034, 5):
        ir[int(d * SR), r.integers(2)] += 0.3
    n = len(x) + len(ir)
    size = 1 << int(np.ceil(np.log2(n)))
    wet = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[:n]
    out = hp(wet, 160) * mix
    out[:len(x)] += x
    return out


def thump(secs, a, b, bend, tau, heat=1.6):
    t = T(secs)
    return drive(sine(t, glide(t, a, b, bend)) * env(t, tau, 0.002), heat)


def flutter(r, bright=1.0):
    """One sheet of paper: a crisp edge followed by a few flaps."""
    t = T(r.uniform(0.025, 0.09))
    x = reso(noise(r, t), bright * r.uniform(1500, 5200), 1.1) + 0.3 * crush(r, t, 14000)
    return x * arc(t, r.uniform(0.08, 0.4)) * (0.45 + 0.55 * np.cos(2 * np.pi * r.uniform(25, 60) * t + r.uniform(0, 6)) ** 2)


def sheets(r, secs, count, when, bright=1.0, spread=0.9):
    bank = [flutter(r, bright) for _ in range(28)]
    out = np.zeros((int((secs + 0.1) * SR), 2))
    for s in np.clip(when(r, count), 0, 1) * secs:
        g = place(bank[r.integers(28)], r.uniform(-spread, spread)) * r.uniform(0.2, 1) ** 1.5
        i = int(s * SR)
        out[i:i + len(g)] += g[:len(out) - i]
    return out


def debris(r, secs, count, lo=300, hi=2200):
    out = np.zeros((int((secs + 0.1) * SR), 2))
    for s in r.beta(1, 2.6, count) * secs:
        t = T(0.05)
        g = (reso(noise(r, t), r.uniform(lo, hi), 4) * 2 + 0.2 * crush(r, t, 6000)) * env(t, r.uniform(0.004, 0.014))
        i = int(s * SR)
        g = place(g, r.uniform(-0.8, 0.8)) * r.uniform(0.2, 1) * (1 - 0.7 * s / secs)
        out[i:i + len(g)] += g[:len(out) - i]
    return out


def blob(r, f, secs=0.16):
    t = T(secs)
    return sine(t, f * (1 + 1.3 * (t / secs) ** 1.5)) * arc(t, 0.18)


def metal(t, base, tau, r, count=8):
    ratios = np.array([1, 1.63, 2.41, 3.17, 4.39, 5.74, 7.12, 9.3])[:count]
    return sum(sine(t, base * k * r.uniform(0.99, 1.01)) * env(t, tau / (1 + 0.35 * i)) / (1 + 0.5 * i) for i, k in enumerate(ratios))


def wander(r, t, rate, low=0.0):
    """Slow random curve between `low` and 1."""
    k = max(4, int(t[-1] * rate) + 4)
    return np.interp(t * rate, np.arange(k), lp_points(r.uniform(low, 1, k)))


def lp_points(v):
    return np.convolve(np.r_[v[0], v, v[-1]], [0.25, 0.5, 0.25], "valid")


# ---- sounds: fn(r = random generator, p = pitch factor, secs = asked length)

def step(r, p, secs):
    t = T(0.12)
    x = 0.9 * tri(t, glide(t, 210 * p, 85 * p, 0.018)) * env(t, 0.028) + 0.5 * lp(crush(r, t, 7000 * p), 2600) * env(t, 0.012)
    return room(r, small_speaker(x, 0.5), 0.14, 0.12)


def step_soft(r, p, secs):
    t = T(0.12)
    x = tri(t, glide(t, 140 * p, 70 * p, 0.02)) * env(t, 0.03, 0.004) + 0.5 * lp(noise(r, t), 900) * env(t, 0.02, 0.004)
    return room(r, small_speaker(x, 0.6), 0.12, 0.08, 1500)


def hop(r, p, secs):
    t = T(0.2)
    f = 230 * p * 2 ** (1.5 * (t / 0.2) ** 0.7)
    x = lp(0.4 * pulse(t, f, 0.25), 3200) * env(t, 0.075, 0.003) + 0.6 * tri(t, f) * env(t, 0.08, 0.003)
    x += 0.35 * sweep(noise(r, t), [700, 2600], 1.5) * arc(t, 0.3) + 0.5 * thump(0.2, 150 * p, 70 * p, 0.02, 0.03)
    return room(r, x, 0.2, 0.12)


def land(r, p, secs):
    t = T(0.3)
    x = thump(0.3, 170 * p, 48 * p, 0.03, 0.075) + 0.6 * lp(noise(r, t), 1100) * env(t, 0.04) + 0.3 * lp(crush(r, t, 8000), 3800) * env(t, 0.014)
    return room(r, small_speaker(at(0.35, (0, x), (0.02, 0.5 * debris(r, 0.18, 9))), 0.5), 0.25, 0.15)


def pop(r, p, secs):
    t = T(0.16)
    x = 0.7 * tri(t, 290 * p * 2 ** (np.clip(t / 0.06, 0, 1))) * env(t, 0.038, 0.002) + 0.6 * thump(0.16, 150 * p, 65 * p, 0.02, 0.04)
    return room(r, x + 0.25 * lp(crush(r, t, 9000), 3000) * env(t, 0.01), 0.18, 0.12)


def dash(r, p, secs):
    t = T(0.36)
    x = 1.3 * sweep(noise(r, t), [500 * p, 4200 * p, 1500 * p, 600 * p], 1.6) * arc(t, 0.22)
    x += 0.35 * lp(pulse(t, glide(t, 620 * p, 130 * p, 0.09), 0.125), 2600) * env(t, 0.09, 0.006) + 0.5 * thump(0.36, 130 * p, 50 * p, 0.04, 0.07)
    return room(r, x, 0.25, 0.15)


def whoosh(r, p, secs):
    t = T(secs or 0.5)
    x = [sweep(noise(r, t), [350 * p, 2300 * p, 500 * p], 1.8) * arc(t, k, 2) for k in (0.42, 0.52)]
    return room(r, np.stack(x, 1) + 0.15 * (lp(crush(r, t, 5000), 1800) * arc(t, 0.47, 3))[:, None], 0.25, 0.15)


def whoosh_big(r, p, secs):
    t = T(secs or 1.0)
    x = [sweep(noise(r, t), [160 * p, 500 * p, 1900 * p, 260 * p], 1.4) * arc(t, k, 2.2) for k in (0.52, 0.6)]
    low = 0.7 * sine(t, glide(t, 48 * p, 85 * p, 0.35)) * arc(t, 0.6, 2) + 0.5 * lp(noise(r, t), 160) * 3 * arc(t, 0.55, 2)
    return room(r, np.stack(x, 1) * 1.4 + low[:, None], 0.5, 0.2)


def swarm(r, p, secs):
    secs = secs or 2.0
    t = T(secs + 0.1)
    x = sheets(r, secs, int(260 * secs), lambda r, n: r.beta(1.5, 1.4, n), p)
    air = np.stack([sweep(noise(r, t), [500, 1500, 2100, 700], 1.3) * wander(r, t, 9, 0.3) for _ in range(2)], 1)
    n = min(len(x), len(air))
    low = lp(noise(r, t), 190) * 2 * wander(r, t, 14, 0.2)
    return drive((x[:n] * 0.7 + air[:n] * 0.9 + low[:n, None]) * arc(t[:n], 0.45, 0.8)[:, None], 1.2)


def paper(r, p, secs):
    parts = [(k, flutter(r, p) * g) for k, g in ((0, 1), (r.uniform(0.04, 0.07), 0.7), (r.uniform(0.1, 0.15), 0.45))]
    t = T(0.24)
    return room(r, at(0.3, *parts, (0, 0.5 * lp(noise(r, t), 700) * arc(t, 0.2))), 0.15, 0.1, 5000)


def paper_burst(r, p, secs):
    t = T(0.4)
    x = at(0.95, (0, 1.2 * sheets(r, 0.8, 110, lambda r, n: r.beta(0.8, 3.2, n), p)), (0, 1.0 * thump(0.4, 170 * p, 55 * p, 0.03, 0.08)),
           (0, 0.9 * lp(noise(r, t), 2600) * env(t, 0.05)))
    return room(r, drive(x, 1.2), 0.3, 0.15, 5000)


def charge(r, p, secs):
    secs = secs or 1.6
    t = T(secs)
    u = t / secs
    f = 62 * p * 2 ** (2.6 * u ** 1.4)
    trem = 0.62 + 0.38 * np.sin(2 * np.pi * np.cumsum(5 + 22 * u ** 2) / SR)
    tone = sum(lp(pulse(t, f * d, 0.25 + 0.2 * u, 18), 900 + 500 * p) for d in (0.994, 1.006))
    x = 0.3 * tone * trem + 0.8 * tri(t, f / 1.0) + 0.7 * sweep(noise(r, t), [180, 500, 1400, 4200], 1.8) * trem + 0.12 * tri(t, f * 6) * u
    x = drive(x * (0.06 + 0.94 * u ** 1.7), 1.4) * np.clip((secs - t) / 0.03, 0, 1)
    return room(r, x, 0.3, 0.15)


def block(r, p, secs):
    t = T(1.1)
    x = 1.3 * thump(1.1, 120 * p, 33 * p, 0.05, 0.27, 2) + 1.0 * lp(noise(r, t), 520, 2) * env(t, 0.11) * 2 + 0.6 * lp(crush(r, t, 5200), 3000) * env(t, 0.02)
    x += 0.4 * metal(t, 187 * p, 0.32, r) + 0.45 * tri(t, glide(t, 330 * p, 110 * p, 0.015)) * env(t, 0.05)
    return room(r, small_speaker(drive(at(1.1, (0, x), (0.05, 0.9 * debris(r, 0.7, 34))), 1.5), 0.9), 0.9, 0.3, 1800)


def slam(r, p, secs):
    t = T(0.8)
    x = 1.3 * thump(0.8, 190 * p, 41 * p, 0.035, 0.2, 2.2) + 1.6 * lp(noise(r, t), 1000) * env(t, 0.07) + 0.6 * lp(crush(r, t, 7500), 4200) * env(t, 0.028)
    x += 0.25 * lp(pulse(t, 73.4 * p, 0.5) + pulse(t, 110.6 * p, 0.25), 1300) * env(t, 0.13)
    return room(r, small_speaker(drive(x, 1.6), 0.9), 0.6, 0.25, 2400)


def stone(r, p, secs):
    secs = secs or 1.5
    t = T(secs)
    slip = np.zeros(len(t))
    slip[np.cumsum(r.uniform(0.006, 0.03, int(secs * 60)) * SR).astype(int).clip(0, len(t) - 1)] = 1
    grit = lp(slip, 60, 1) * 260
    chans = []
    for _ in range(2):
        n = noise(r, t)
        chans.append(reso(n, 150 * p, 1.2) * 1.6 + reso(n, 430 * p, 2) * grit * 1.1 + reso(n, 1250 * p, 2) * grit ** 2 * 0.35)
    x = np.stack(chans, 1) * (wander(r, t, 7, 0.45) * np.clip(t / 0.08, 0, 1) * np.clip((secs - t) / 0.12, 0, 1))[:, None]
    x += (0.35 * sine(t, 46 * p * (1 + 0.05 * np.sin(17 * t))) * arc(t, 0.4, 0.4))[:, None]
    return room(r, small_speaker(drive(x + 0.7 * debris(r, secs, int(16 * secs))[:len(t)], 1.3), 0.5), 0.5, 0.2, 1800)


def crack(r, p, secs):
    parts = []
    for i, s in enumerate(np.r_[0, np.sort(r.uniform(0.02, 0.26, 7))]):
        t = T(0.12)
        g = 1.0 if i == 0 else r.uniform(0.25, 0.6)
        x = reso(noise(r, t), p * r.uniform(900, 2600), 1.4) * 2 * env(t, r.uniform(0.006, 0.018)) + 0.5 * crush(r, t, 12000) * env(t, 0.004)
        parts.append((s, place(g * x, r.uniform(-0.5, 0.5) * (i > 0))))
    return room(r, drive(at(0.45, *parts, (0, 0.9 * thump(0.3, 240 * p, 60 * p, 0.02, 0.05)), (0.05, 0.5 * debris(r, 0.35, 16, 700, 3500))), 1.4), 0.4, 0.2)


def eye_alarm(r, p, secs):
    parts = []
    for i in range(4):
        t = T(0.3)
        f = (146.8, 207.7)[i % 2] * p
        body = lp(pulse(t, f, 0.5) + 0.7 * pulse(t, f * 1.008, 0.25), 850, 3) + 0.9 * tri(t, f / 2)
        parts.append((i * 0.23, body * np.clip(t / 0.012, 0, 1) * np.clip((0.3 - t) / 0.09, 0, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 31 * t)) * (1 - 0.1 * i)))
    t = T(1.05)
    return room(r, drive(at(1.05, *parts, (0, 0.35 * sine(t, 55 * p) * arc(t, 0.2, 0.7))), 1.2), 0.6, 0.25, 1600)


def eye_calm(r, p, secs):
    parts = []
    for start, f, g in ((0, 261.6, 0.6), (0, 174.6, 0.7), (0.32, 130.8, 0.8), (0.32, 196, 0.7), (0.38, 246.9, 0.5), (0.44, 329.6, 0.55), (0.52, 493.9, 0.25)):
        t = T(0.75 if start == 0 else 1.7 - start)
        v = f * p * (1 + 0.003 * np.sin(2 * np.pi * 4.5 * t))
        parts.append((start, g * (tri(t, v) + 0.12 * lp(pulse(t, v * 1.003, 0.5), 900)) * arc(t, 0.14, 1.2)))
    return room(r, at(1.75, *parts), 0.9, 0.3, 2600)


def punch(r, p, secs):
    t = T(0.3)
    x = 1.3 * thump(0.3, 230 * p, 52 * p, 0.022, 0.07, 2) + 1.2 * lp(noise(r, t), 1700) * env(t, 0.03) + 0.55 * lp(crush(r, t, 8500), 4500) * env(t, 0.014)
    x += 0.4 * lp(pulse(t, glide(t, 520 * p, 120 * p, 0.02), 0.5), 2200) * env(t, 0.035)
    return room(r, small_speaker(drive(x, 1.7), 0.6), 0.25, 0.18)


def fall(r, p, secs):
    secs = secs or 1.2
    t = T(secs)
    shake = 1 + 0.12 * np.sin(2 * np.pi * 9 * t)
    x = [sweep(noise(r, t), [2600 * p, 1500 * p, 700 * p, 260 * p], 2) * wander(r, t, 12, 0.6) * 1.4 for _ in range(2)]
    f = 820 * p * 2 ** (-2.7 * (t / secs)) * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))
    tone = 0.32 * tri(t, f) + 0.08 * lp(pulse(t, f, 0.25), 2000) + 0.3 * lp(noise(r, t), 170) * 2
    return room(r, (np.stack(x, 1) + tone[:, None]) * (shake * arc(t, 0.35, 0.8))[:, None], 0.35, 0.15)


def splash(r, p, secs):
    t = T(0.8)
    x = 1.1 * thump(0.8, 130 * p, 38 * p, 0.06, 0.14, 1.8) + 2.0 * lp(noise(r, t), 480) * env(t, 0.13, 0.006) + 1.3 * sweep(noise(r, t), [1300, 700, 350, 250], 1.8) * env(t, 0.16, 0.01)
    blobs = [(s, place(blob(r, p * r.uniform(70, 230), r.uniform(0.07, 0.2)) * r.uniform(0.2, 0.55), r.uniform(-0.7, 0.7))) for s in 0.05 + r.beta(1, 1.8, 16) * 0.75]
    return room(r, small_speaker(drive(at(1.05, (0, x), *blobs), 1.3), 0.5), 0.35, 0.15, 1400)


def bubble(r, p, secs):
    parts = [(s, blob(r, p * f, 0.13) * g) for s, f, g in ((0, 150, 1), (r.uniform(0.09, 0.13), 205, 0.6), (r.uniform(0.18, 0.24), 270, 0.35))]
    t = T(0.03)
    return room(r, at(0.42, *parts, (0.12, 0.25 * lp(noise(r, t), 1500) * env(t, 0.006))), 0.2, 0.15, 1500)


def sink(r, p, secs):
    secs = secs or 1.1
    t = T(secs)
    x = tri(t, 185 * p * 2 ** (-1.9 * t / secs) * (1 + 0.09 * np.sin(2 * np.pi * (4 * t + 3 * t ** 2)))) * arc(t, 0.12, 0.9)
    x += 1.6 * lp(noise(r, t), 330) * arc(t, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t))
    blobs = [(s * (secs - 0.2), place(blob(r, p * r.uniform(80, 200)) * r.uniform(0.3, 0.6), r.uniform(-0.5, 0.5))) for s in np.sort(r.uniform(0.25, 1, 7))]
    return room(r, small_speaker(at(secs, (0, x), *blobs), 0.4), 0.3, 0.15, 1300)


def title(r, p, secs):
    t = T(1.15)
    chord = sum(g * lp(pulse(t, f * p * d, 0.25, 22), 2600) for f, g in ((146.8, 0.5), (220, 0.4), (293.7, 0.4), (440, 0.22)) for d in (0.997, 1.004))
    x = 0.45 * chord * env(t, 0.3, 0.003) + 1.2 * thump(1.15, 180 * p, 36.7 * p, 0.04, 0.24, 2) + 1.2 * lp(noise(r, t), 1500) * env(t, 0.05)
    x += 0.4 * hp(crush(r, t, 15000), 2500) * env(t, 0.13) + 0.3 * tri(t, 587.3 * p) * env(t, 0.25)
    return room(r, small_speaker(drive(x, 1.4), 0.4), 0.7, 0.25, 3200)


def chime(r, p, secs):
    def bell(f, tau):
        t = T(0.8)
        return (tri(t, f) + 0.3 * sine(t, 2.01 * f) * np.exp(-t * 6) + 0.12 * pulse(t, f, 0.125) * np.exp(-t * 20)) * env(t, tau, 0.002)
    return room(r, at(0.95, (0, 0.8 * bell(659.3 * p, 0.14)), (0.095, bell(987.8 * p, 0.2)), (0, 0.4 * thump(0.2, 220 * p, 110 * p, 0.02, 0.04))), 0.5, 0.25, 5000)


def perfect(r, p, secs):
    parts = []
    for i, f in enumerate((523.3, 659.3, 784, 1046.5, 1318.5, 1568)):
        t = T(0.42 if i == 5 else 0.2)
        x = (0.35 * lp(pulse(t, f * p, 0.25), 5500) + 0.65 * tri(t, f * p) + 0.2 * tri(t, f * p / 2)) * env(t, 0.13 if i == 5 else 0.06, 0.002)
        parts.append((i * 0.058, place(x, (i - 2.5) * 0.18)))
    t = T(0.4)
    parts += [(0, 0.45 * thump(0.25, 260 * p, 130.8 * p, 0.02, 0.07)), (0.29, 0.1 * hp(crush(r, t, 16000), 5000) * env(t, 0.09))]
    return room(r, at(0.72, *parts), 0.16, 0.22, 6000)


def confetti(r, p, secs):
    t = T(0.2)
    pips = [(s, place(tri(T(0.09), p * f) * env(T(0.09), 0.022, 0.002) * 0.3, r.uniform(-0.8, 0.8)))
            for s, f in zip(np.sort(r.uniform(0.08, 0.85, 12)), r.choice([1046.5, 1318.5, 1568, 2093, 2637], 12))]
    x = at(1.15, (0, 0.8 * thump(0.2, 260 * p, 80 * p, 0.02, 0.045)), (0, 0.9 * lp(noise(r, t), 3500) * env(t, 0.02)),
           (0.03, 0.55 * sheets(r, 1.0, 90, lambda r, n: r.beta(1, 2.2, n), 1.15 * p)), *pips)
    return room(r, x, 0.35, 0.18, 6000)


def button(r, p, secs):
    t = T(0.25)
    down = 1.1 * thump(0.25, 210 * p, 68 * p, 0.02, 0.06, 1.8) + 0.9 * lp(noise(r, t), 2200) * env(t, 0.012) + 0.3 * metal(t, 540 * p, 0.035, r, 5)
    up = 0.35 * reso(noise(r, t), 2400 * p, 1.5) * 2 * env(t, 0.007) + 0.25 * tri(t, 310 * p) * env(t, 0.02)
    click = 0.35 * lp(crush(r, t, 14000), 5000) * env(t, 0.004)
    return room(r, drive(at(0.4, (0, click), (0.016, down), (0.15, up)), 1.3), 0.22, 0.15, 3500)


def sign(r, p, secs):
    t = T(0.45)
    x = 1.2 * thump(0.45, 165 * p, 58 * p, 0.03, 0.1, 1.9) + 1.1 * lp(noise(r, t), 1300) * env(t, 0.035) + 0.28 * metal(t, 262 * p, 0.12, r, 6)
    x += 0.22 * lp(pulse(t, 196 * p, 0.25), 2200) * env(t, 0.07) + 0.3 * lp(crush(r, t, 9000), 4000) * env(t, 0.012)
    return room(r, small_speaker(drive(x, 1.4), 0.6), 0.4, 0.2, 2600)


def unfurl(r, p, secs):
    secs = secs or 0.75
    t = T(secs)
    u = t / secs
    flap = 0.3 + 0.7 * np.abs(np.sin(np.pi * np.cumsum(17 - 9 * u) / SR)) ** 1.5
    x = [sweep(noise(r, t), [500 * p, 1300 * p, 1900 * p, 800 * p], 1.2) * flap * arc(t, 0.55, 0.9) * 1.3 for _ in range(2)]
    s = T(0.16)
    snap = 1.1 * lp(noise(r, s), 2400) * env(s, 0.022) + 0.9 * thump(0.16, 150 * p, 62 * p, 0.02, 0.05)
    return room(r, at(secs + 0.1, (0, 1.5 * np.stack(x, 1)), (secs * 0.72, 0.8 * snap)), 0.3, 0.15)


def coin(r, p, secs):
    def note(f, secs, tau):
        t = T(secs)
        return (0.35 * lp(pulse(t, f * p, 0.5), 6000) + 0.65 * tri(t, f * p) + 0.15 * sine(t, f * p * 2.76) * np.exp(-t * 25)) * env(t, tau, 0.0015) * np.clip((secs - t) / 0.008, 0, 1)
    return room(r, at(0.6, (0, 0.8 * note(987.8, 0.08, 0.2)), (0.072, note(1318.5, 0.5, 0.13)), (0, 0.3 * thump(0.15, 300, 150, 0.02, 0.03))), 0.25, 0.15, 6000)


def gate(r, p, secs):
    secs = secs or 2.4
    t = T(secs)
    creak = reso(pulse(t, p * (58 + 26 * wander(r, t, 5)), 0.08, 40), 520 * p, 4) * arc(t, 0.35, 1.2) * wander(r, t, 8, 0.1)
    rumble = lp(noise(r, t), 130) * 3 * arc(t, 0.5, 0.5)
    clanks = [(s, place(0.4 * metal(T(0.3), p * r.uniform(290, 420), 0.07, r, 6) + 0.5 * thump(0.3, 150, 70, 0.02, 0.05), r.uniform(-0.6, 0.6)))
              for s in np.arange(0.12, secs - 0.5, 0.21) + r.uniform(-0.02, 0.02, len(np.arange(0.12, secs - 0.5, 0.21)))]
    return room(r, drive(at(secs + 0.7, (0, 0.7 * stone(r, p, secs)), (0, 0.4 * creak + 0.7 * rumble), *clanks, (secs - 0.25, 0.8 * block(r, 0.95 * p, None))), 1.2), 0.8, 0.2, 1800)


def thunder(r, p, secs):
    secs = secs or 2.8
    t = T(secs)
    roll = np.stack([lp(noise(r, t), 150 * p) * 4 + reso(noise(r, t), 70 * p, 1) * 2 for _ in range(2)], 1)
    x = roll * (wander(r, t, 8, 0.15) ** 1.4 * np.exp(-t / (secs * 0.33)) * np.clip(t / 0.03, 0, 1))[:, None] * 1.4
    s = T(0.5)
    strike = 1.9 * sweep(noise(r, s), [3200, 1300, 500, 300], 0.9) * env(s, 0.14) * (0.4 + 0.6 * wander(r, s, 45, 0))
    return room(r, small_speaker(drive(at(secs, (0, x), (0, strike), (0, 0.9 * thump(0.8, 90, 30, 0.08, 0.25))), 1.4), 1.0), 1.3, 0.3, 1200)


def day(r, p, secs):
    secs = secs or 2.4
    parts = []
    for i, f in enumerate((130.8, 196, 261.6, 329.6, 392, 587.3)):
        t = T(secs * (1 - 0.08 * i))
        v = f * p * (1 + 0.003 * np.sin(2 * np.pi * 4 * t + i))
        parts.append((secs * 0.08 * i, place((tri(t, v) + 0.5 * tri(t, v * 1.004)) * arc(t, 0.5, 1.4) / (1 + 0.3 * i), (-1) ** i * 0.1 * i)))
    t = T(secs)
    parts.append((0, 0.4 * sweep(noise(r, t), [400, 1500, 4500, 3000], 1.5) * arc(t, 0.6, 2)))
    return room(r, at(secs, *parts), 0.9, 0.3, 4000)


# ---- beds

def two(fn):
    return np.stack([fn(), fn()], 1)


def bed_wind(r, t):
    return two(lambda: lp(noise(r, t), 420) * wander(r, t, 0.9, 0.35) * 2 + reso(noise(r, t), 620, 4) * wander(r, t, 0.6, 0) ** 2 * 1.2)


def bed_storm(r, t):
    rain = two(lambda: hp(lp(noise(r, t), 5200), 700) * wander(r, t, 1.2, 0.75) + 0.5 * lp(noise(r, t), 500))
    drops = np.zeros((len(t), 2))
    k = int(t[-1] * 90)
    drops[r.integers(0, len(t), k), r.integers(0, 2, k)] = r.uniform(3, 14, k)
    parts = [(s, 0.5 * lp(thunder(r, 0.8, 3.2), 260)) for s in np.arange(r.uniform(0.6, 1.6), t[-1], 6.5)]
    return drive(0.8 * rain + 0.5 * reso(drops, 2600, 2) + at(len(t) / SR, *parts)[:len(t)], 1.6)


def bed_tar(r, t):
    k = max(3, int(t[-1] * 5))
    parts = [(s, place(blob(r, r.uniform(55, 150), r.uniform(0.12, 0.3)) * r.uniform(0.25, 0.8), r.uniform(-0.8, 0.8))) for s in r.uniform(0, t[-1], k)]
    return at(t[-1] + 0.5, *parts)[:len(t)] + two(lambda: lp(noise(r, t), 130) * 2.2 * wander(r, t, 2, 0.4))


def bed_dawn(r, t):
    parts, s = [], r.uniform(0.3, 0.8)
    while s < t[-1] - 0.5:
        f, pan, g = r.uniform(2300, 3500), r.uniform(-0.8, 0.8), r.uniform(0.15, 0.4)
        for i in range(r.integers(2, 5)):
            u = T(r.uniform(0.05, 0.1))
            parts.append((s + i * 0.12, place(g * sine(u, f * (1 + r.uniform(-0.18, 0.22) * u / u[-1])) * arc(u, 0.3), pan)))
        s += r.uniform(1.1, 2.8)
    return room(r, at(len(t) / SR, *parts), 0.8, 0.35, 5000)[:len(t)] + two(lambda: lp(noise(r, t), 900) * 0.9 * wander(r, t, 0.7, 0.5))


def bed_drone(r, t):
    return small_speaker(two(lambda: sum(g * tri(t, f * r.uniform(0.997, 1.003)) * wander(r, t, 0.7, 0.5) for f, g in ((55, 1), (82.4, 0.5), (110, 0.35), (116.5, 0.16)))
               + lp(noise(r, t), 200) * 1.2 * wander(r, t, 0.5, 0.2)), 0.4)


def bed_warm(r, t):
    return two(lambda: sum(g * tri(t, f * r.uniform(0.998, 1.002)) * wander(r, t, 0.6, 0.55)
                           for f, g in ((130.8, 0.8), (196, 0.7), (261.6, 0.6), (329.6, 0.5), (493.9, 0.22), (587.3, 0.16))))


SOUNDS = {f.__name__: f for f in (
    step, hop, land, dash, whoosh, whoosh_big, swarm, paper, paper_burst, charge, block, slam, stone, crack, eye_alarm, eye_calm, punch, fall, splash,
    bubble, sink, title, pop, chime, perfect, confetti, button, sign, unfurl, coin, gate, thunder, day, step_soft)}
BEDS = {k[4:]: f for k, f in list(globals().items()) if k.startswith("bed_")}


# ---- assembly

def seeded(name, index):
    return np.random.default_rng([zlib.crc32(name.encode()), index])


def ends(x, fade_in, fade_out):
    x = x.copy()
    for n, part, ramp in ((int(fade_in * SR), slice(None), 1), (int(fade_out * SR), slice(None, None, -1), 1)):
        n = min(n, len(x))
        x[part][:n] *= (0.5 - 0.5 * np.cos(np.pi * np.arange(n) / n))[:, None]
    return x


def sound(name, index=0, pitch=0.0, secs=None):
    """One event at -6 dBFS peak. `index` counts earlier uses of the name and varies pitch, grain and level a little."""
    if name not in SOUNDS:
        raise SystemExit(f"unknown sound {name!r}; known: {', '.join(SOUNDS)}")
    vary = seeded(name + "/vary", index).uniform(-1, 1, 2) * (index > 0)
    x = SOUNDS[name](seeded(name, index), 2 ** ((pitch + 0.45 * vary[0]) / 12), secs)
    x = hp(x if x.ndim == 2 else np.repeat(x[:, None], 2, 1), 22, 1)
    loud = np.abs(x).max(1)
    x = ends(x[:np.nonzero(loud > loud.max() * 0.0012)[0][-1] + 1], 0.0008, min(0.06, 0.15 * len(x) / SR))
    return x * PEAK / np.abs(x).max() * 10 ** (-0.6 * abs(vary[1]) / 20)


def bed(name, secs, fade=0.5, index=0):
    if name not in BEDS:
        raise SystemExit(f"unknown bed {name!r}; known: {', '.join(BEDS)}")
    x = hp(BEDS[name](seeded("bed/" + name, index), T(secs)), 25, 1)
    fade = max(0.02, min(fade, secs / 2))
    x = ends(x, fade, fade)
    return x * PEAK / np.abs(x).max()


def render(events, seconds, beds=(), sr=SR):
    out, seen = np.zeros((int(round(seconds * SR)), 2)), {}

    def add(x, start, db, pan=0.0):
        i = int(round(start * SR))
        x = x[max(0, -i):] * 10 ** (db / 20) * np.sqrt(2) * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)])
        i = max(0, i)
        x = x[:max(0, len(out) - i)]
        out[i:i + len(x)] += x

    for e in sorted(events, key=lambda e: e["t"]):
        k = seen[e["name"]] = seen.get(e["name"], -1) + 1
        add(sound(e["name"], k, e.get("pitch", 0), e.get("secs")), e["t"], e.get("db", 0), e.get("pan", 0))
    for k, b in enumerate(beds):
        a, z = b.get("from", 0), min(b.get("to", seconds), seconds)
        if z > a:
            add(bed(b["name"], z - a, b.get("fade", 0.5), k), a, b.get("db", -30))
    n = min(len(out), int(0.02 * SR))
    if n:
        out[-n:] *= np.linspace(1, 0, n)[:, None]
    if sr != SR:
        from math import gcd
        from scipy.signal import resample_poly
        g = gcd(int(sr), SR)
        out = resample_poly(out, sr // g, SR // g, axis=0)
    return out.astype(np.float32)


# ---- contact check

def facts(x):
    m = x.mean(1)
    spec = np.abs(np.fft.rfft(m)) ** 2
    hop = SR // 200
    level = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop * 2) ** 2).mean(1))
    run = gap = 0
    for quiet in level < 10 ** (-56 / 20):
        gap = max(gap, 0 if quiet else run)
        run = run + 1 if quiet else 0
    phone = hp(m, 250, 3)[:len(level) * hop].reshape(-1, hop)
    phone = np.convolve((phone ** 2).mean(1), np.ones(10) / 10).max()
    start, end = np.abs(x[:4]).max(), np.abs(x[-4:]).max()
    row = {"secs": len(x) / SR, "peak": 20 * np.log10(np.abs(x).max()), "rms": 20 * np.log10(np.sqrt((x ** 2).mean())), "peak_at": np.abs(x).max(1).argmax() / SR,
           "centroid": (spec * np.fft.rfftfreq(len(m), 1 / SR)).sum() / spec.sum(), "phone": 10 * np.log10(phone), "gap": gap * hop / SR, "tail": run * hop / SR, "dc": np.abs(x.mean(0)).max(), "start": start, "end": end}
    bad = [w for w, b in (("PEAK", abs(row["peak"] + 6) > 0.1), ("GAP", row["gap"] > 0.12), ("THIN", row["phone"] < -27), ("DC", row["dc"] > 0.002), ("CLICK", max(start, end) > 0.003)) if b]
    return row, bad


def test(folder):
    """phone = loudest 50 ms above 250 Hz, gap = longest silence inside the sound (-56 dBFS), tail = quiet decay at its end."""
    import soundfile as sf
    folder = pathlib.Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    print(f"{'name':13}{'secs':>6}{'peak':>7}{'rms':>7}{'peak@':>7}{'centroid':>9}{'phone':>7}{'gap':>6}{'tail':>6}{'dc':>9}{'start':>8}{'end':>8}")
    failed = 0
    for name, x in [(n, sound(n)) for n in SOUNDS] + [("bed_" + n, bed(n, 8)) for n in BEDS]:
        x = x.astype(np.float32)
        sf.write(folder / f"{name}.wav", x, SR, subtype="PCM_24")
        v, bad = facts(x)
        bad = [w for w in bad if not (w == "THIN" and name.startswith(("bed_", "step_soft")))]
        failed += bool(bad)
        print(f"{name:13}{v['secs']:6.2f}{v['peak']:7.1f}{v['rms']:7.1f}{v['peak_at']:7.2f}{v['centroid']:9.0f}{v['phone']:7.1f}{v['gap']:6.2f}{v['tail']:6.2f}{v['dc']:9.5f}{v['start']:8.4f}{v['end']:8.4f}  {' '.join(bad) or 'ok'}")
    print(f"{len(SOUNDS) + len(BEDS)} sounds, {failed} with problems, in {folder}")
    return failed


def main():
    if len(sys.argv) != 3:
        raise SystemExit("usage: pixel_sound.py <sound.json> <out.wav>  |  pixel_sound.py --test <folder>")
    if sys.argv[1] == "--test":
        raise SystemExit(1 if test(sys.argv[2]) else 0)
    import soundfile as sf
    plan = json.loads(pathlib.Path(sys.argv[1]).read_text())
    x = render(plan["events"], plan["seconds"], plan.get("beds", []))
    pathlib.Path(sys.argv[2]).parent.mkdir(parents=True, exist_ok=True)
    sf.write(sys.argv[2], x, SR, subtype="FLOAT")
    print(f"{sys.argv[2]}: {len(x) / SR:.2f} s, {len(plan['events'])} events, peak {20 * np.log10(max(np.abs(x).max(), 1e-9)):.1f} dBFS (float, not clipped)")


if __name__ == "__main__":
    main()
