"""The sound of a live match on television, built from a list of events. No samples, no music, everything is synthesised.

    python tools/cast_sound.py <reel id> [--spec]        --spec also writes spectrogram pages (spec.png)

Reads   out/cast/<id>/events.json   {"duration": 28.4, "vo_at": 0.3, "vo": "<other voice id, optional>", "clear": 9, "events": [...]}
Writes  out/cast/<id>/mix.wav (48 kHz stereo, about -14 LUFS, true peak <= -1 dBTP), stem_voice.wav, stem_effects.wav, sound.json (report)

An event: {"t": s, "kind": "...", "gain": dB, "speed": 0..2, "pan": -1..1, "secs": s, "size": 1}. Only t and kind are needed.
"speed" below 1 is slow motion: lower and longer (with "secs" given the length stays, only the sound gets deeper).
"near": dB turns the hall down (-) or up (+) for this event, "env" is a list of [seconds after t, value].

crowd    room    air of a hall full of people who keep still; secs; env in dB       murmur  people talking low; secs
         gasp    sharp breath in, then a low "ooh"                                  groan   a long falling "ohh"
         hush    a few "shh"; everything the crowd does drops by 9 dB x size for secs
         cheer   the hall goes up: voices, roar, hands; secs is the whole length    applause  hands only; secs
table    cue     leather tip on the ball            click   two balls, size = speed of the hit (0.1 soft kiss .. 1 break)
         cushion ball into the rubber               roll    ball on cloth; secs; env = speed 0..1       slide  the cue through the hand; secs
         rattle  ball in the jaws of the pocket     drop    into the leather net                        rail   back along the wooden return; secs
machine  relay   big lamp: clack and thunk          led     tick of a changing LED wall                 pen    marker on the replay screen; secs
         wipe    replay stinger, t = the frame the picture is covered                rewind  film shuttling backwards; secs
verdict  low     short low blow                     lift    air that opens in tune, t = start; secs     whistle  referee
kite     wind    gusts; secs; env in dB             string  line that hums and cuts; secs; env = tension 0..1           flutter  paper in the wind; secs

t is the moment of contact for everything that hits; the start for everything that lasts. The voice is the nearest thing: effects make
room under it, word by word, until the voice stands at least `clear` dB above everything else."""
import argparse
import json
import math
import pathlib
import re
import subprocess
import sys
import tempfile
from fractions import Fraction

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import mix  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
SR, LOW = 48000, 24000            # LOW: rate at which voices are sung
HALL = 1.8                        # s to fade by 60 dB in the middle of the spectrum

# kind: (maker's level in dBFS: loudest 30 ms of a hit, loudest 300 ms of anything long; dry share dB; hall share dB; default secs)
KINDS = {
    "room": (-45, -9, 0, 6), "murmur": (-35, -7, 0, 3), "gasp": (-25, -5, -1, None), "groan": (-24, -5, -1, None), "hush": (-37, -4, -3, 1.6),
    "cheer": (-19.5, -4, -1, 4.5), "applause": (-24, -4, -1, 3.5), "whistle": (-27, -8, -2, 0.5),
    "cue": (-25, 0, -13, None), "click": (-27, 0, -10, None), "cushion": (-22, 0, -15, None), "roll": (-37, 0, -22, 1.5), "slide": (-39, 0, -24, 0.5),
    "rattle": (-23, 0, -14, None), "drop": (-21, 0, -14, None), "rail": (-30, 0, -15, 1.4),
    "relay": (-21, 0, -6, None), "led": (-34, 0, -20, None), "pen": (-37, 0, -26, 0.6), "wipe": (-24, 0, -14, 0.9), "rewind": (-28, 0, -20, 0.9),
    "low": (-19, 0, -12, None), "lift": (-29, 0, -6, 1.8), "wind": (-32, 0, -20, 4), "string": (-34, 0, -20, 2), "flutter": (-32, 0, -20, 1.5),
}
CROWD = ("room", "murmur", "gasp", "groan", "hush", "cheer", "applause")
LONG = ("room", "murmur", "gasp", "groan", "hush", "cheer", "applause", "roll", "slide", "rail", "pen", "wipe", "rewind", "lift", "wind", "string", "flutter")
BED = ("room", "murmur", "applause", "wind")            # what a hush pulls down


# ---------------------------------------------------------------- building blocks

def db(x):
    return 10 ** (np.asarray(x, float) / 20)


def lev(x):
    return 10 * math.log10(float(np.mean(np.square(x))) + 1e-12) if np.size(x) else -120.0


def top(x, secs):
    """level of the loudest `secs` of a sound"""
    p = (x ** 2).mean(1) if x.ndim == 2 else x ** 2
    w = min(len(p), max(1, int(secs * SR)))
    c = np.concatenate([[0], np.cumsum(p)])
    return 10 * math.log10((c[w:] - c[:-w]).max() / w + 1e-15)


def ease(t, a, b):
    u = np.clip((t - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def bump(f, f0, octaves, gain):
    """a hill of `gain` dB around f0"""
    return gain * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / f0) / octaves) ** 2)


def tilt(f, lo, hi, s_lo=12, s_hi=9):
    """flat between lo and hi, falling by s dB per octave outside"""
    f = np.maximum(f, 5)
    return -s_lo * np.maximum(0, np.log2(lo / f)) - s_hi * np.maximum(0, np.log2(f / hi))


def air(rng, secs, gain, ch=1):
    """noise painted in time and frequency: gain(t, f) -> dB"""
    n, h = int(secs * SR), 256
    N = 1024
    out = []
    for _ in range(ch):
        f, t, S = signal.stft(rng.standard_normal(n + 2 * N), SR, nperseg=N, noverlap=N - h)
        S = S * db(np.maximum(-90, gain(np.clip(t - N / SR, 0, secs)[None], f[:, None])))
        out.append(signal.istft(S, SR, nperseg=N, noverlap=N - h)[1][N:N + n])
    return out[0] if ch == 1 else np.stack(out, 1)


def modes(rng, secs, tones, loose=0.04):
    """a struck body: [(Hz, s to 1/e, share)]"""
    t = np.arange(int(secs * SR)) / SR
    return sum(a * rng.uniform(0.8, 1.2) * np.sin(2 * np.pi * f * rng.uniform(1 - loose, 1 + loose) * t) * np.exp(-t / tau) for f, tau, a in tones)


def unit(x):
    return x / (np.abs(x).max() + 1e-12)


def touch(x, ms):
    """bodies give way: the longer the touch the duller the blow"""
    m = max(3, int(ms * SR / 1000))
    p = np.sin(np.pi * np.arange(1, m + 1) / (m + 1)) ** 1.5
    return signal.fftconvolve(x, p / p.sum())[:len(x)]


def burst(rng, secs, lo, hi, tau, order=2):
    n = int(secs * SR)
    x = signal.sosfilt(signal.butter(order, [lo, min(hi, 22000)], "band", fs=SR, output="sos"), rng.standard_normal(n))
    t = np.arange(n) / SR
    return x / (x.std() + 1e-9) * np.exp(-t / tau) * np.minimum(1, t / 0.0004)


def join(parts, tail=0.0):
    """[(start, sound, gain)] -> one sound"""
    out = np.zeros(int(max(a * SR + len(x) for a, x, _ in parts)) + int(tail * SR) + 1)
    for a, x, g in parts:
        i = int(a * SR)
        out[i:i + len(x)] += x * g
    return out


def curve(env, t, rest):
    """list of [s, value] at the times t"""
    if not env:
        return np.full(np.shape(t), rest, float) if np.isscalar(rest) else rest
    a = np.array(env, float)
    return np.interp(t, a[:, 0], a[:, 1])


def wander(rng, secs, rate, depth, n=None):
    """slow random drift around 0"""
    m = max(4, int(secs * rate) + 4)
    n = n or int(secs * SR)
    k = signal.resample_poly(rng.standard_normal(m), 8, 1)
    return depth * np.interp(np.linspace(0, m - 3, n), np.arange(len(k)) / 8, k)


# ---------------------------------------------------------------- people

VOWEL = {"a": (760, 1250, 2600), "e": (530, 1750, 2500), "o": (460, 860, 2450), "u": (330, 800, 2300), "er": (490, 1350, 1700), "i": (310, 2150, 2900), "ae": (680, 1650, 2450)}


def sing(rng, f0, F, amp, tilt_db=-9, breath=0.12):
    """one throat. f0, F (m x 3) and amp are given 100 times a second -> mono at LOW"""
    m = len(f0)
    n = m * LOW // 100
    c, u = np.arange(m) / 100, np.arange(n, dtype=np.float32) / LOW
    ph = 2 * np.pi * np.cumsum(np.interp(u, c, f0)) / LOW
    f0, F = f0[:, None], F[:, None, :]
    k = np.arange(1, int(min(6500, LOW * 0.45) / f0.min()) + 1)
    f = k[None] * f0
    bw = np.array([90, 110, 170]) * rng.uniform(0.9, 1.4)
    g = np.ones_like(f)
    for i in range(3):                                   # three resonances in a row, as in a mouth
        c0 = F[..., i]
        g = g * c0 ** 2 / np.sqrt((c0 ** 2 - f ** 2) ** 2 + (bw[i] * f) ** 2)
    g = g * db(tilt_db * np.log2(k))[None] * (f < 0.45 * LOW)
    x = np.zeros(n, np.float32)
    for j, q in enumerate(k):
        if g[:, j].max() > 1e-4 * g.max():
            x += (np.interp(u, c, g[:, j]) * np.sin(q * ph + rng.uniform(0, 6.28))).astype(np.float32)
    x /= x.std() + 1e-9
    if breath:
        z = rng.standard_normal(n)
        y = sum(signal.sosfilt(signal.butter(1, [0.8 * q, 1.25 * q], "band", fs=LOW, output="sos"), z) * a for q, a in zip(F.mean((0, 1)), (1, 0.8, 0.6)))
        x = x + breath * y / y.std()
    return x * np.interp(u, c, amp)


def drift(rng, m, depth):
    """an unsteady hand on the pitch"""
    x = np.cumsum(rng.standard_normal(m))
    x = signal.lfilter([0.06], [1, -0.94], x - np.linspace(x[0], x[-1], m))
    return 1 + depth * x / (np.abs(x).max() + 1e-9) + rng.normal(0, 0.004, m)


def far(x, hz=5200):
    """air and heads between us and them"""
    return signal.resample_poly(signal.sosfilt(signal.butter(1, hz, "low", fs=LOW, output="sos"), x), SR // LOW, 1)


def talk(rng):
    """somebody says something low to the neighbour; you hear that it is speech, never a word"""
    secs = rng.uniform(1.2, 3.4)
    m = int(secs * 100)
    base = rng.choice([rng.uniform(90, 135), rng.uniform(165, 225)])
    amp, F, noise = np.zeros(m), np.zeros((m, 3)), []
    i, prev = 0, np.array(VOWEL["er"], float)
    while i < m:
        d = int(rng.uniform(11, 30))
        v = np.array(VOWEL[rng.choice(list(VOWEL))]) * rng.uniform(0.92, 1.1)
        j = min(m, i + d)
        u = np.linspace(0, 1, d)[:j - i]
        F[i:j] = prev + (v - prev) * ease(u, 0, 0.45)[:, None]
        amp[i:j] = np.sin(np.pi * u) ** 0.6 * rng.uniform(0.35, 1) * (0.12 if rng.random() < 0.12 else 1)
        if rng.random() < 0.35:
            noise.append((i / 100, rng.uniform(0.03, 0.09), rng.uniform(0.1, 0.35)))
        prev, i = v, j
    fall = np.linspace(1.1, 0.88, m) * drift(rng, m, 0.09)
    x = sing(rng, base * fall, F, amp * np.minimum(1, np.linspace(6, 0, m)), -9, 0.10)
    for a, d, g in noise:
        k, q = int(a * LOW), int(d * LOW)
        z = signal.sosfilt(signal.butter(2, [2200, 7000], "band", fs=LOW, output="sos"), rng.standard_normal(q)) * np.hanning(q)
        x[k:k + q] += (g * z / (z.std() + 1e-9) * 0.5)[:max(0, len(x) - k)]
    return far(x, 3800)


def seat(rng, people, secs):
    """spread sounds over the hall: [(start, mono)] -> stereo, every one from its own seat"""
    out = np.zeros((int(secs * SR), 2))
    for a, x in people:
        i, p = int(max(0, a) * SR), rng.uniform(-1, 1)
        for c, s in enumerate((-p, p)):
            j = i + int(0.0004 * SR * max(0, -s))
            y = x[:max(0, len(out) - j)]
            out[j:j + len(y), c] += y * math.sqrt(0.5 + 0.38 * s)
    return out


def babble(rng, secs, crowd):
    bank = [talk(rng) for _ in range(min(44, int(6 + crowd * secs / 5)))]
    many = []
    for _ in range(int(crowd * secs / 2)):
        x = bank[rng.integers(len(bank))]
        many.append((rng.uniform(-1.5, secs), x * rng.uniform(0.25, 1) ** 1.5))
    many = [(a, x) if a >= 0 else (0, x[int(-a * SR):] * np.minimum(1, np.arange(max(0, len(x) - int(-a * SR))) / 2400)) for a, x in many]
    return seat(rng, [(a, x) for a, x in many if len(x)], secs)


def cough(rng):
    parts, a = [], 0.0
    for g in (1, 0.6)[:rng.integers(1, 3)]:
        d = rng.uniform(0.12, 0.2)
        parts.append((a, air(rng, d, lambda t, f: bump(f, 620, 0.4, 22) + bump(f, 1500, 0.35, 17) + bump(f, 2700, 0.4, 12) + tilt(f, 300, 3000, 12, 8) - 90 * t / d), g))
        a += d + rng.uniform(0.06, 0.14)
    x = join(parts)
    return x / (np.abs(x).max() + 1e-9)


def choir(rng, count, secs, make):
    """`count` people who do the same thing, each in an own way: make(rng, i) -> (start, f0, F, amp, tilt, breath)"""
    who = []
    for i in range(count):
        a, f0, F, amp, tl, br = make(rng, i)
        who.append((a, far(sing(rng, f0, F, amp, tl, br)) * rng.uniform(0.3, 1.0)))
    return seat(rng, who, secs)


def hands(rng, count, secs, rise=0.35, fall=0.55, keep=1.0):
    """single claps, thousands of them. Everybody has an own pair of hands, an own beat and an own moment to stop"""
    n, B = int(secs * SR), 40
    kinds = []
    for _ in range(B):
        cup = rng.uniform(750, 2300)                     # cupped hands sound low, flat ones high
        x = burst(rng, 0.05, cup * 0.72, cup * 1.45, rng.uniform(0.0025, 0.007), 1) + 0.55 * burst(rng, 0.05, 2000, 9000, rng.uniform(0.0012, 0.003), 1)
        x += 0.45 * np.roll(x, int(rng.uniform(0.6, 2.2) * SR / 1000)) * (np.arange(len(x)) > 110)       # palms, then fingers
        kinds.append(x / math.sqrt((x ** 2).sum()))
    trains = np.zeros((B, 2, n))
    for _ in range(count):
        b, p, g = rng.integers(B), rng.uniform(-0.9, 0.9), rng.uniform(0.2, 1) ** 2.2             # a few sit close to a microphone
        t = abs(rng.normal(0, rise)) + rng.uniform(0, 0.2)
        stop = secs * (1 - fall * rng.uniform(0, 1) ** 1.3) * keep
        beat, k = 1 / rng.uniform(3.3, 5.2), 0
        while t < min(stop, secs - 0.06):
            a = g * min(1, 0.5 + 0.2 * k) * min(1, 0.25 + (stop - t) / 0.9) * rng.uniform(0.7, 1.15)
            i = int(t * SR)
            trains[b, 0, i] += a * math.sqrt(0.5 - 0.42 * p)
            trains[b, 1, min(n - 1, i + 8)] += a * math.sqrt(0.5 + 0.42 * p)
            t += beat * rng.normal(1, 0.045)
            k += 1
    x = sum(signal.fftconvolve(trains[b], kinds[b][None], axes=1)[:, :n] for b in range(B)).T
    return signal.sosfilt(signal.butter(1, 7500, "low", fs=SR, output="sos"), x, axis=0)


# ---------------------------------------------------------------- the kinds. Each: (rng, secs, size, event) -> mono or stereo; the hit is at 0 unless an offset is returned

def room(rng, secs, size, e):
    x = air(rng, secs, lambda t, f: tilt(f, 110, 420, 9, 6.5) + bump(f, 210, 0.7, 4), 2)      # ventilation, clothes, breath
    x = x / x.std() * (1 + wander(rng, secs, 0.35, 0.10))[:len(x), None]
    y = babble(rng, secs, 9 * size)
    x += db(-7) * y / (y.std() + 1e-9)
    t = rng.uniform(1.5, 4.5)
    few = []
    while t < secs - 1:                                  # somebody coughs far away, a seat gives, a coat moves
        k = rng.random()
        z = cough(rng) * 1.7 if k < 0.35 else modes(rng, 0.12, ((190, 0.02, 1), (410, 0.012, 0.6), (930, 0.006, 0.3))) * 1.3 if k < 0.6 else \
            1.1 * air(rng, 0.5, lambda t, f: tilt(f, 1500, 4500, 9, 9) - 30 * np.abs(t - 0.2) / 0.2) * 3
        few.append((t, z / (np.abs(z).max() + 1e-9) * rng.uniform(1.0, 2.6)))
        t += rng.uniform(2.2, 6)
    x += seat(rng, few, secs)
    t = np.arange(len(x)) / SR
    return x * db(curve(e.get("env"), t, 0.0))[:, None] * (ease(t, 0, 0.05) * ease(secs - t, 0, 0.35))[:, None]


def murmur(rng, secs, size, e):
    x = babble(rng, secs, 26 * size)
    t = np.arange(len(x)) / SR
    d = min(0.5, secs / 4)
    return x * db(curve(e.get("env"), t, 0.0))[:, None] * (ease(t, 0, d) * ease(secs - t, 0, 1.6 * d))[:, None]


def pitch(rng, low=(105, 165), high=(190, 270), women=0.45):
    return rng.uniform(*high) if rng.random() < women else rng.uniform(*low)


def gasp(rng, secs, size, e):
    parts = []
    for _ in range(int(34 * size)):                      # air pulled in through an open mouth: rises, stops dead
        d, r = rng.uniform(0.20, 0.38), rng.uniform(0.85, 1.2)
        x = air(rng, d, lambda t, f: bump(f, 950 * r, 0.35, 14) + bump(f, 1900 * r * (1 + 0.25 * t / d), 0.3, 15) + bump(f, 3500 * r, 0.35, 9) + tilt(f, 700, 4200, 9, 10))
        t = np.arange(len(x)) / SR
        parts.append((abs(rng.normal(0, 0.07)), x / x.std() * ease(t, 0, d * 0.7) * ease(d - t, 0, 0.045) * rng.uniform(0.3, 1)))
    a = seat(rng, parts, 2.4)

    def ooh(rng, i):
        m = int(rng.uniform(45, 105))
        u = np.linspace(0, 1, m)
        f = pitch(rng) * (1.10 - 0.26 * u) * drift(rng, m, 0.02)
        F = np.array(VOWEL["o"]) * (1 - u[:, None]) + np.array(VOWEL["u"]) * u[:, None]
        return 0.30 + abs(rng.normal(0, 0.10)), f, F * rng.uniform(0.92, 1.1), ease(u, 0, 0.18) * (1 - u) ** 0.8, -11, 0.25
    b = choir(rng, int(30 * size), 2.4, ooh)
    return a / top_rms(a) * 0.8 + b / top_rms(b)


def top_rms(x):
    return float(db(top(x, 0.12)))


def groan(rng, secs, size, e):
    def ohh(rng, i):
        m = int(rng.uniform(80, 190))
        u = np.linspace(0, 1, m)
        f = pitch(rng, (100, 170), (185, 290)) * (1.18 - 0.42 * u ** 0.8) * drift(rng, m, 0.03)
        v = np.array(VOWEL[rng.choice(["o", "o", "a", "er"])], float)
        F = v + (np.array(VOWEL["u"]) - v) * ease(u, 0.45, 1)[:, None]
        return abs(rng.normal(0.02, 0.15)), f, F * rng.uniform(0.92, 1.12), ease(u, 0, 0.14) * (1 - u) ** 0.7, -8.5, 0.22
    x = choir(rng, int(52 * size), 3.0, ohh)
    y = air(rng, 3.0, lambda t, f: bump(f, 480, 0.6, 12) + tilt(f, 260, 900, 9, 9) - 26 * np.maximum(0, t - 0.4) / 1.6 - 40 * np.exp(-t / 0.07), 2)
    return x / top_rms(x) + 0.22 * y / top_rms(y)


def hush(rng, secs, size, e):
    parts = []
    for _ in range(4):
        d, r = rng.uniform(0.35, 0.75), rng.uniform(0.85, 1.15)
        x = air(rng, d, lambda t, f: bump(f, 2700 * r, 0.32, 16) + bump(f, 5200 * r, 0.3, 11) + tilt(f, 1900, 6000, 14, 10))
        t = np.arange(len(x)) / SR
        parts.append((rng.uniform(0, 0.55), x / x.std() * ease(t, 0, 0.12) * (1 - t / d) ** 1.2 * rng.uniform(0.35, 1)))
    return seat(rng, parts, 1.8)


def cheer(rng, secs, size, e):
    """up in half a second, a second wave behind it, then hands carry it down"""
    def shout(rng, i):
        first = i % 3 != 2
        d = min(rng.uniform(0.7, 1.9) if first else rng.uniform(0.35, 1.1), secs * 0.8)
        m = int(d * 100)
        u = np.linspace(0, 1, m)
        woo = rng.random() < 0.3
        base = pitch(rng, (170, 300), (320, 520), 0.42)
        arc = 0.82 + 0.34 * np.sin(np.pi * np.clip(u * rng.uniform(0.8, 1.2), 0, 1)) - 0.12 * u
        a, b = ("u", "u") if woo else (rng.choice(["e", "ae", "a"]), "a")
        F = np.array(VOWEL[a]) + (np.array(VOWEL[b], float) - np.array(VOWEL[a])) * ease(u, 0, 0.35)[:, None]
        start = abs(rng.normal(0, 0.26)) if first else rng.uniform(0.4, max(0.5, secs * 0.62))
        amp = ease(u, 0, 0.12) * ease(1 - u, 0, 0.45) * (1 if start < 1.2 else math.exp(-(start - 1.2) / (0.32 * secs)))
        return start, base * arc * drift(rng, m, 0.03), F * rng.uniform(0.95, 1.18), amp, (-7 if woo else -4.5), 0.30
    v = choir(rng, int(88 * size), secs, shout)
    roar = air(rng, secs, lambda t, f: bump(f, 820, 0.75, 11) + tilt(f, 330, 2400, 10, 8)
               - 34 * np.exp(-t / 0.16) - 30 * np.maximum(0, t - 0.28 * secs) / secs, 2)
    roar *= (1 + wander(rng, secs, 3, 0.10))[:len(roar), None]
    h = hands(rng, int(260 * size), secs, 0.45, 0.62)
    x = v / top_rms(v) + 0.50 * roar / top_rms(roar) + 0.62 * h / top_rms(h)
    t = np.arange(len(x)) / SR
    return x * ease(secs - t, 0, min(1.2, secs / 3))[:, None]


def applause(rng, secs, size, e):
    x = hands(rng, int(190 * size), secs, 0.3, 0.7)
    r = air(rng, secs, lambda t, f: tilt(f, 500, 2500, 9, 9) - 25 * np.exp(-t / 0.2) - 28 * t / secs, 2)
    return x / top_rms(x) + 0.12 * r / top_rms(r)


def whistle(rng, secs, size, e):
    t = np.arange(int(secs * SR)) / SR
    pea = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(34 + 5 * wander(rng, secs, 6, 1)[:len(t)]) / SR)
    blow = ease(t, 0, 0.03) * ease(secs - t, 0, 0.05)
    x = 0
    for f, a in ((2380, 1), (2640, 0.8), (3010, 0.5)):
        x = x + a * np.sin(2 * np.pi * np.cumsum(f * (1 + 0.018 * pea + 0.01 * blow + 0.002 * rng.standard_normal(len(t)))) / SR)
    return (x * (0.35 + 0.65 * pea) + 0.5 * burst(rng, secs, 1800, 6000, 9)) * blow


def cue(rng, secs, size, e):
    s = max(0.1, size)
    x = modes(rng, 0.22, ((205, 0.012, 0.30), (365, 0.012, 0.5), (640, 0.0095, 0.95), (1040, 0.0065, 1.1), (1650, 0.0042, 0.9), (2450, 0.0028, 0.6)))
    x = unit(touch(x, 0.62 / s ** 0.3))                  # leather: soft, so the top is rounded off
    x[:480] += 0.30 * unit(touch(burst(rng, 0.01, 1500, 6500, 0.0012), 0.12))
    dust = air(rng, 0.22, lambda t, f: tilt(f, 2500, 6500, 10, 9) - 60 * t / 0.12)
    x += 0.010 * dust / dust.std() * ease(np.arange(len(x)) / SR, 0, 0.004)
    return join([(0, x, 1), (0.004, unit(touch(modes(rng, 0.2, ((98, 0.03, 1), (142, 0.024, 0.6))), 3)), 0.16)])       # the table under it


def ball(rng, v):
    """Two hard balls: they ring far above hearing. What you hear is the push itself, 0.2 ms, thrown back by slate and cloth"""
    n = int(0.09 * SR)
    ms = 0.24 * max(0.05, v) ** -0.2
    q = 4                                                # finer clock, the pulse is only ten samples long
    m = int(ms * SR * q / 1000)
    p = np.zeros(n * q)
    p[:m] = np.sin(np.pi * np.arange(m) / m) ** 1.5
    p = np.gradient(p)
    for d, g in ((0.00031, 0.55), (0.00068, -0.35), (0.00121, 0.22), (0.0021, 0.15)):
        k = int(d * rng.uniform(0.9, 1.1) * SR * q)
        p[k:k + m] += g * p[:m]
    x = signal.resample_poly(p, 1, q)[:n]
    x = unit(x) + 0.75 * unit(touch(modes(rng, 0.09, ((1250, 0.0034, 0.5), (2150, 0.0026, 1), (3300, 0.0019, 0.9), (4700, 0.0013, 0.6))), 0.12))
    return x + 0.12 * min(1.5, v) ** 0.5 * unit(touch(modes(rng, 0.09, ((165, 0.012, 1), (262, 0.009, 0.8))), 1.5))


def click(rng, secs, size, e):
    return ball(rng, size)


def cushion(rng, secs, size, e):
    x = touch(modes(rng, 0.3, ((74, 0.040, 0.8), (112, 0.034, 1), (168, 0.022, 0.75), (262, 0.014, 0.5), (415, 0.009, 0.3))), 5.5 / max(0.2, size) ** 0.2)
    x, wood = unit(x), unit(touch(modes(rng, 0.29, ((320, 0.012, 1), (540, 0.007, 0.6), (870, 0.004, 0.3))), 1.2))
    c = air(rng, 0.3, lambda t, f: tilt(f, 350, 1100, 8, 9) - 60 * t / 0.05)
    return join([(0, x, 1), (0.003, wood, 0.30), (0, unit(c), 0.10)])


def rolling(rng, secs, v, body, turns):
    """a ball that rolls: v = speed 0..1 at every sample; body(t, f) paints the surface; turns = revolutions a second at full speed"""
    x = air(rng, secs, body)
    v = v[:len(x)]
    ph = 2 * np.pi * np.cumsum(turns * v) / SR
    grain = np.interp(np.cumsum(v) / SR * 60, np.arange(int(secs * 60) + 4), rng.standard_normal(int(secs * 60) + 4))      # weave and lint, fixed to the way, not to time
    return x / x.std() * v ** 1.2 * (1 + 0.10 * np.sin(ph) + 0.20 * grain)


def roll(rng, secs, size, e):
    t = np.arange(int(secs * SR)) / SR
    v = np.clip(curve(e.get("env"), t, 1 - 0.7 * (t / secs)), 0, 1.5)
    w = lambda q: np.clip(np.interp(q, t, v), 0.02, 1.5)  # noqa: E731
    x = rolling(rng, secs, v, lambda q, f: tilt(f, 85, 190 + 260 * w(q), 9, 7) + bump(f, 130, 0.35, 4) + bump(f, 2300, 0.8, 9) * w(q), 4.5)
    return x * (ease(t, 0, 0.04) * ease(secs - t, 0, 0.06))[:len(x)]


def slide(rng, secs, size, e):
    t = np.arange(int(secs * SR)) / SR
    v = np.clip(curve(e.get("env"), t, np.sin(np.pi * (t / secs) ** 0.8) ** 1.5), 0, 1.5)
    w = lambda q: np.clip(np.interp(q, t, v), 0.02, 1.5)  # noqa: E731
    return rolling(rng, secs, v, lambda q, f: tilt(f, 500 + 500 * w(q), 1500 + 1800 * w(q), 7, 9) + bump(f, 420, 0.25, 6), 0)


def jaw(rng, v):
    x = touch(modes(rng, 0.12, ((205, 0.018, 0.7), (390, 0.013, 1), (720, 0.009, 0.8), (1240, 0.005, 0.5)), 0.07), 1.1)
    return unit(x) + 0.35 * unit(touch(burst(rng, 0.12, 1500, 5200, 0.0018), 0.15))


def rattle(rng, secs, size, e):
    t, gap, g, parts = 0.0, 0.092, 1.0, []
    for i in range(int(6 + 3 * size)):                   # left jaw, right jaw, faster and weaker
        parts.append((t, jaw(rng, g), g * rng.uniform(0.75, 1.1)))
        t += gap * rng.uniform(0.85, 1.15)
        gap, g = gap * 0.80, g * 0.80
    return join(parts, 0.05)


def drop(rng, secs, size, e):
    thud = touch(modes(rng, 0.35, ((68, 0.045, 1), (103, 0.034, 0.9), (171, 0.02, 0.6), (290, 0.011, 0.3))), 4)
    thud /= np.abs(thud).max()
    skin = air(rng, 0.45, lambda t, f: bump(f, 700, 0.6, 10) + tilt(f, 350, 1800, 9, 10) - 40 * t / 0.16)               # leather gives, the net stretches
    creak = air(rng, 0.45, lambda t, f: bump(f, 1300 + 500 * t, 0.25, 12) + tilt(f, 800, 2600, 12, 12) - 30 * np.abs(t - 0.17) / 0.1)
    return join([(0, jaw(rng, 0.5), 0.30), (0.055, thud, 1), (0.055, skin / np.abs(skin).max(), 0.20), (0.07, creak / np.abs(creak).max(), 0.05),
                 (0.19, touch(thud, 5), 0.30), (0.285, touch(thud, 6), 0.11)])


def rail(rng, secs, size, e):
    t = np.arange(int(secs * SR)) / SR
    v = np.clip(curve(e.get("env"), t, 0.55 + 0.45 * np.sin(np.pi * np.clip(t / secs, 0, 1) ** 0.7)), 0, 1.5)
    x = rolling(rng, secs, v, lambda q, f: tilt(f, 170, 700, 9, 9) + bump(f, 265, 0.16, 10) + bump(f, 520, 0.14, 9) + bump(f, 940, 0.15, 7), 6)
    x = x / x.std() * (ease(t, 0, 0.08) * ease(secs - t, 0, 0.03))[:len(x)]
    parts, q = [(0, x, 0.16)], 0.12
    while q < secs - 0.15:                               # joints of the wood
        parts.append((q, jaw(rng, 0.3), rng.uniform(0.10, 0.28)))
        q += rng.uniform(0.16, 0.34)
    return join(parts + [(secs, jaw(rng, 1), 0.8), (secs + 0.004, ball(rng, 0.3), 0.35), (secs + 0.11, jaw(rng, 0.4), 0.22)])


def relay(rng, secs, size, e):
    iron = touch(modes(rng, 0.16, ((410, 0.012, 0.8), (890, 0.009, 0.9), (1480, 0.006, 0.8), (2350, 0.004, 0.6), (3700, 0.0025, 0.35)), 0.06), 0.35)
    iron /= np.abs(iron).max()
    thunk = touch(modes(rng, 0.7, ((49, 0.09, 1), (73, 0.075, 0.9), (118, 0.04, 0.5))), 6)
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    hum = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in ((100, 1, 0), (200, 0.6, 1), (300, 0.35, 2), (400, 0.2, 0.4), (700, 0.08, 1))) * ease(t, 0, 0.06) * np.exp(-t / 0.28)
    return join([(0, iron, 0.55), (0.013, iron[::1] * 0.6, 0.55), (0.006, thunk / np.abs(thunk).max(), 1.0 * size), (0.02, hum, 0.035)])


def led(rng, secs, size, e):
    x = touch(modes(rng, 0.09, ((1750, 0.0018, 1), (2900, 0.0012, 0.7), (640, 0.004, 0.6))), 0.2)
    b = touch(modes(rng, 0.09, ((120, 0.018, 1), (240, 0.012, 0.5))), 3)
    return x / np.abs(x).max() + 0.35 * b / np.abs(b).max()


def pen(rng, secs, size, e):
    t = np.arange(int(secs * SR)) / SR
    v = np.clip(curve(e.get("env"), t, 0.45 + 0.55 * np.abs(np.sin(2 * np.pi * (1.3 / max(0.4, secs)) * t + 0.5))), 0, 1.5)
    x = rolling(rng, secs, v, lambda q, f: tilt(f, 900, 2600, 9, 9) + bump(f, 1900, 0.3, 6), 0)
    f = 1150 * (1 + 0.10 * v + 0.05 * wander(rng, secs, 9, 1)[:len(t)])                 # felt on glass speaks now and then
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.clip(wander(rng, secs, 7, 1)[:len(t)] - 0.5, 0, 1) * v
    x = (x / x.std() + 0.22 * sq) * (ease(t, 0, 0.012) * ease(secs - t, 0, 0.03))
    return join([(0, touch(burst(rng, 0.03, 400, 2500, 0.004), 0.5), 1.2), (0.004, x, 0.5)])


def wipe(rng, secs, size, e):
    """a soft body of air goes past from left to right; a little weight, no tone"""
    m = 0.55 * secs
    c = lambda t: 380 * 2 ** (2.3 * np.exp(-0.5 * ((t - m) / (0.17 * secs)) ** 2))  # noqa: E731
    g = lambda t: -52 * np.abs((t - m) / secs) ** 1.05 * np.where(t < m, 1.9, 2.1)  # noqa: E731
    x = air(rng, secs, lambda t, f: bump(f, c(t), 0.75, 24) + tilt(f, 160, 3800, 12, 10) + g(t), 2)
    t = np.arange(len(x)) / SR
    p = ease(t, m - 0.28 * secs, m + 0.28 * secs) * 1.3 - 0.65
    x = x / np.abs(x).max() * np.stack([np.sqrt(0.5 - 0.5 * p), np.sqrt(0.5 + 0.5 * p)], 1) * (ease(t, 0, 0.1) * ease(secs - t, 0, 0.15))[:, None]
    b = join([(m, touch(modes(rng, 0.35, ((56, 0.07, 1), (88, 0.05, 0.5))), 9), 1), (secs, np.zeros(1), 1)])[:len(x)]
    b = np.pad(b, (0, len(x) - len(b)))
    return x + 0.12 * (b / np.abs(b).max())[:, None], m


def rewind(rng, secs, size, e):
    """a reel of film pulled back through the gate: teeth that hurry, smeared light on the sound track, a soft stop"""
    t = np.arange(int(secs * SR)) / SR
    v = np.sin(np.pi * np.clip(t / secs, 0, 1) ** 0.75) ** 1.2 * (1 + wander(rng, secs, 6, 0.12)[:len(t)])      # never a steady speed: that would buzz like a tone
    ph = np.cumsum(9 + 34 * v) / SR
    parts = []
    tooth = [touch(burst(rng, 0.02, 900, 5200, 0.0016), 0.25) + 0.7 * touch(modes(rng, 0.02, ((620, 0.004, 1), (1150, 0.003, 0.7)), 0.08), 0.4) for _ in range(8)]
    for i in np.flatnonzero(np.diff(np.floor(ph))):
        parts.append((i / SR + rng.uniform(0, 0.007), tooth[rng.integers(8)], (0.35 + 0.65 * v[i]) * rng.uniform(0.5, 1)))
    w = lambda q: np.interp(q, t, v)  # noqa: E731
    s = air(rng, secs, lambda q, f: bump(f, 500 * 2 ** (1.7 * w(q)), 0.3, 16) + bump(f, 1150 * 2 ** (1.5 * w(q)), 0.25, 12) + tilt(f, 350, 3600, 9, 10) + 18 * w(q) - 18)
    sw = wander(rng, secs, 11, 1)[:len(s)]
    s = s / np.abs(s).max() * np.clip(0.65 + 0.4 * sw, 0.1, 1.3)                         # voices of the tape, too fast to be words
    return join([(0, s * ease(secs - t, 0, 0.03), 1.0)] + [(a, x, 0.55 * g) for a, x, g in parts] + [(secs - 0.02, jaw(rng, 0.4), 0.45)])


def low(rng, secs, size, e):
    t = np.arange(int(0.75 * SR)) / SR
    x = np.sin(2 * np.pi * np.cumsum(46 + 30 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.15) * np.minimum(1, t / 0.0025)
    y = touch(modes(rng, 0.75, ((97, 0.06, 1), (143, 0.04, 0.7), (231, 0.02, 0.4))), 3)             # so that a telephone hears it too
    return x + 0.55 * y / np.abs(y).max() + 0.05 * np.pad(burst(rng, 0.1, 150, 900, 0.02), (0, len(x) - int(0.1 * SR)))


def lift(rng, secs, size, e):
    """air that finds a chord (fifths and a ninth over A) and lets go of it"""
    tones = [(220, -2, 0), (330, 0, 0.06), (440, -2, 0.12), (494, -8, 0.2), (660, -5, 0.24), (880, -8, 0.32), (1320, -14, 0.4)]
    g = lambda t: 26 * ease(t, 0, 0.55 * secs) - 26 - 34 * ease(t, 0.6 * secs, secs)  # noqa: E731
    x = air(rng, secs, lambda t, f: tilt(f, 500, 1200 + 3200 * ease(t, 0, 0.6 * secs), 8, 10) + g(t), 2)
    x = x / x.std() * 0.45
    n = len(x)
    t = np.arange(n) / SR
    for f, a, w in tones:
        for c in range(2):                               # narrow noise, not a tone: it breathes like many bows
            z = signal.sosfilt(signal.butter(1, [f * 0.993, f * 1.007], "band", fs=SR, output="sos"), rng.standard_normal(n + SR // 4))[SR // 4:]
            x[:, c] += z / z.std() * db(a) * 0.5 * ease(t, w * secs, (w + 0.38) * secs) * ease(secs - t, 0, 0.45 * secs)
    return x


def wind(rng, secs, size, e):
    t = np.arange(int(secs * SR)) / SR
    g = np.clip(0.5 + wander(rng, secs, 0.7, 0.28)[:len(t)] + wander(rng, secs, 2.2, 0.10)[:len(t)], 0.05, 1.3)
    w = lambda q: np.interp(q, t, g)  # noqa: E731
    x = air(rng, secs, lambda q, f: tilt(f, 90, 220 + 500 * w(q), 9, 7) + bump(f, 330 + 330 * w(q), 0.22, 9) * w(q) + 20 * w(q) - 14, 2)
    return x * db(curve(e.get("env"), t, 0.0))[:len(x), None] * (ease(t, 0, 0.3) * ease(secs - t, 0, 0.4))[:len(x), None]


def string(rng, secs, size, e):
    """a thin line under tension: the wind makes it sing, unsteadily; tension moves the note"""
    t = np.arange(int(secs * SR)) / SR
    v = np.clip(curve(e.get("env"), t, 0.6), 0, 1.5)
    f = (240 + 330 * v) * (1 + 0.012 * wander(rng, secs, 5, 1)[:len(t)])
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = 0
    for k, a in ((1, 1), (2, 0.7), (3, 0.5), (4, 0.22), (5, 0.16), (7, 0.07)):
        x = x + a * np.sin(k * ph + 0.9 * wander(rng, secs, 14, 1)[:len(t)]) * np.clip(0.55 + 0.4 * wander(rng, secs, 4 + k, 1)[:len(t)], 0, 1.4)
    c = air(rng, secs, lambda q, f: bump(f, 1500 + 2600 * np.interp(q, t, v), 0.4, 14) + tilt(f, 900, 6500, 9, 9))       # it cuts the air
    x = x / x.std() * 0.5 + 0.8 * c / c.std() * v[:len(c)] * (0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(9 + 8 * v) / SR))
    return x * (0.25 + 0.75 * v) * ease(t, 0, 0.12) * ease(secs - t, 0, 0.15)


def flutter(rng, secs, size, e):
    parts, t = [], 0.01
    leaf = [touch(air(rng, 0.07, lambda q, f: bump(f, rng.uniform(900, 2100), 0.5, 9) + tilt(f, 450, 4200, 9, 8) - 45 * q / 0.05), 0.12) for _ in range(12)]
    slow = wander(rng, secs + 1, 2.2, 0.35)
    while t < secs - 0.08:
        s = float(np.clip(0.6 + slow[int(t * SR)], 0.12, 1.2))
        x = leaf[rng.integers(12)]
        parts.append((t, x / np.abs(x).max(), s * rng.uniform(0.5, 1)))
        if rng.random() < 0.3:                           # the edge snaps over
            parts.append((t + rng.uniform(0.004, 0.012), burst(rng, 0.02, 1800, 8000, 0.0012), 0.16 * s))
        t += 1 / (8 + 12 * s) * rng.uniform(0.75, 1.3)
    x = join(parts + [(secs - 0.01, np.zeros(480), 1)])
    b = air(rng, len(x) / SR, lambda q, f: tilt(f, 140, 500, 9, 9))[:len(x)]
    y = np.pad(b / b.std(), (0, len(x) - len(b)))
    return x + 0.05 * y * np.interp(np.arange(len(x)), np.arange(len(slow)), 0.6 + slow)


MAKE = {k: globals()[k] for k in KINDS}


# ---------------------------------------------------------------- hall, voice, mix

def hall(rng, secs=HALL):
    """impulse of a big dark arena: a gap, a few hard walls, then a tail whose top dies first"""
    n = int(secs * 1.25 * SR)
    t = np.arange(n) / SR
    out = []
    for _ in range(2):
        x = np.zeros(n)
        for lo, hi, rt, g in ((60, 250, 1.10, 0.85), (250, 1000, 1.0, 1.0), (1000, 2800, 0.78, 0.62), (2800, 7500, 0.45, 0.26)):
            z = signal.sosfilt(signal.butter(2, [lo, hi], "band", fs=SR, output="sos"), rng.standard_normal(n))
            x += g * z * np.exp(-6.91 * t / (secs * rt))
        x *= np.clip((t - 0.020) / 0.045, 0, 1) ** 0.8
        H = np.abs(np.fft.rfft(x)) ** 2
        x /= math.sqrt(H[int(250 * n / SR):int(1000 * n / SR)].mean())                       # a steady voice is as loud after the hall as before
        for d, g in ((0.023, 0.16), (0.031, 0.13), (0.044, 0.13), (0.059, 0.10), (0.077, 0.08)):
            k = int(d * rng.uniform(0.88, 1.14) * SR)
            x[k:k + 40] += g * rng.choice((-1, 1)) * np.hanning(40) / math.sqrt(15)
        out.append(x)
    return np.stack(out, 1)


def stretch(x, k):
    """play back at k times the speed: slow motion is lower and longer"""
    if abs(k - 1) < 0.01:
        return x
    r = Fraction(1 / k).limit_denominator(60)
    return signal.resample_poly(x, r.numerator, r.denominator, axis=0)


def render(e, i):
    """one event -> (start, stereo, dry gain, hall gain)"""
    kind = e["kind"]
    level, dry, wet, secs = KINDS[kind]
    rng = np.random.default_rng([sum(map(ord, kind)), i, 216])
    size, speed = float(e.get("size", 1)), float(np.clip(e.get("speed", 1), 0.1, 2))
    k = speed ** 0.6
    secs = float(e.get("secs") or secs or 1)
    x = MAKE[kind](rng, secs * k if e.get("secs") else secs, size, {**e, "env": [[a * k, v] for a, v in e["env"]]} if e.get("env") else e)
    x, off = x if isinstance(x, tuple) else (x, 0.0)
    x = signal.sosfilt(signal.butter(2, 32, "high", fs=SR, output="sos"), stretch(np.asarray(x, float), k), axis=0)
    x = x * db(level - top(x, 0.3 if kind in LONG else 0.03) + (16 if kind == "click" else 8) * math.log10(max(size, 0.03)) + e.get("gain", 0))
    m = min(len(x) // 4, 480)
    x[-m:] = (x[-m:].T * np.linspace(1, 0, m)).T
    p = float(np.clip(e.get("pan", 0), -1, 1))
    if x.ndim == 1:
        a = (0.8 * p + 1) * math.pi / 4
        x = np.stack([x * math.cos(a), x * math.sin(a)], 1) * math.sqrt(2)
    elif p:
        x = x * np.array([min(1, 1 - 0.7 * p), min(1, 1 + 0.7 * p)])
    slow = 4 * (1 - min(1, k))                           # time stands: a little more hall
    return float(e["t"]) - off / k, x, float(db(dry)), float(db(wet + slow + e.get("near", 0)))


def voice(path, n, at):
    out = np.zeros((n, 2))
    if not path.exists():
        return out
    with tempfile.TemporaryDirectory() as td:
        f = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-threads", "1", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(f)], check=True)
        x = sf.read(f)[0]
    i = int(round(at * SR))
    x = x[max(0, -i):][:n - max(0, i)]
    out[max(0, i):max(0, i) + len(x)] = x
    return out


def duck(fx, v, W, clear):
    """gain curve that keeps the effects `clear` dB under every word. It holds between words of one sentence, so the crowd does not pump"""
    n, step = len(fx), 48
    m = n // step + 1
    t = np.arange(m) * step / SR
    cut = lambda x, a, b: x[int(a * SR):int(b * SR)]  # noqa: E731
    lv = np.array([lev(cut(v, a, b)) for a, b in W])
    need = np.zeros(len(W))

    def line():
        g = np.zeros(m)
        for k, ((a, b), d) in enumerate(zip(W, need)):
            g = np.minimum(g, d * np.minimum(ease(t, a - 0.12, a - 0.01), 1 - ease(t, b + 0.03, b + 0.42)))
            if k + 1 < len(W) and W[k + 1][0] - b < 0.30:
                q = (t >= b) & (t <= W[k + 1][0])
                g[q] = np.minimum(g[q], max(d, need[k + 1]))
        return db(np.interp(np.arange(n) / step, np.arange(m), g))
    for _ in range(6):
        y = fx * line()[:, None]
        for k, (a, b) in enumerate(W):
            z = cut(y, a, b)
            over = max(lev(z) - (lv[k] - clear), max(lev(q) for q in np.array_split(z, max(1, len(z) // 2880))) - (lv[k] - clear + 7))     # nor may 60 ms of it come close
            if over > -0.05:
                need[k] -= over + 0.2
    return line(), need


def loudness(path):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-threads", "1", "-i", str(path), "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"], check=True, capture_output=True, text=True).stderr
    s = p[p.rindex("Summary:"):]
    return tuple(float(re.search(r, s).group(1)) for r in (r"I:\s+(-?[\d.]+|-inf) LUFS", r"Peak:\s+(-?[\d.]+|-inf) dBFS", r"LRA:\s+(-?[\d.]+) LU"))


def master(src, dst, want=-14.0, peak=-1.0):
    """bring the mix to `want` LUFS with a true peak under `peak`, gently -> (gain dB, LUFS, dBTP, LRA)"""
    gain, lim = want - loudness(src)[0], peak - 0.5
    for _ in range(8):
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-threads", "1", "-i", str(src), "-af", f"volume={gain:.3f}dB,aresample=192000,alimiter=limit={10 ** (lim / 20):.5f}:attack=3:release=70:level=false:latency=1,aresample=48000",
                        "-c:a", "pcm_s24le", str(dst)], check=True)
        i, tp, lra = loudness(dst)
        if tp > peak:
            lim -= tp - peak + 0.1
        elif abs(i - want) > 0.15:
            gain += want - i
        else:
            break
    return gain, i, tp, lra


def picture(x, path, words=(), secs=7.5):
    """spectrograms, 50 Hz to 16 kHz on a log scale, `secs` a row, seconds and words printed"""
    import cv2
    m = np.pad(x.mean(1) if x.ndim == 2 else x, (1024, 1024))                             # so that a window stands in the middle of its time
    f, t, S = signal.spectrogram(m, SR, nperseg=2048, noverlap=2048 - 240)
    S = S[:, :len(x) // 240 + 1]
    fy = np.geomspace(16000, 50, 260)
    S = 10 * np.log10(S[np.clip(np.round(fy / f[1]).astype(int), 1, len(f) - 1)] + 1e-14)
    S = np.clip((S + 115) / 85, 0, 1)
    rows, per = [], int(secs * SR / 240)
    for r in range(math.ceil(S.shape[1] / per)):
        z = S[:, r * per:(r + 1) * per]
        z = np.pad(z, ((0, 0), (0, per - z.shape[1])))
        im = np.vstack([cv2.applyColorMap((cv2.resize(z, (1800, 260)) * 255).astype("uint8"), cv2.COLORMAP_INFERNO), np.zeros((34, 1800, 3), "uint8")])
        for hz in (100, 1000, 5000):
            cv2.putText(im, f"{hz}", (2, int(np.abs(fy - hz).argmin()) + 4), 0, 0.35, (200, 200, 200), 1)
        for s in range(int(secs) + 1):
            cv2.putText(im, f"{r * secs + s:.1f}", (int(s / secs * 1800), 274), 0, 0.4, (120, 220, 120), 1)
        for label, a in words:
            if r * secs <= a < (r + 1) * secs:
                cv2.putText(im, label, (int((a / secs - r) * 1800), 290), 0, 0.4, (255, 255, 255), 1)
        rows.append(im)
    cv2.imwrite(str(path), np.vstack(rows))


def build(name, spec=False):
    out = ROOT / "out/cast" / name
    S = json.loads((out / "events.json").read_text())
    n, at, clear = int(round(S["duration"] * SR)), S.get("vo_at", 0.0), S.get("clear", 9)
    ev = sorted(S["events"], key=lambda e: e["t"])
    for e in ev:
        if e.get("kind") not in KINDS:
            raise SystemExit(f"kind '{e.get('kind')}' is not known. There are: {', '.join(KINDS)}")
    dry, wet, hushed = np.zeros((n, 2)), np.zeros((n, 2)), np.ones(n)
    t = np.arange(n) / SR
    for e in ev:
        if e["kind"] == "hush":
            a, b = e["t"], e["t"] + (e.get("secs") or KINDS["hush"][3])
            hushed *= 1 - (1 - db(-9 * e.get("size", 1))) * ease(t, a + 0.1, a + 0.8) * (1 - ease(t, b, b + 1.2))
    for i, e in enumerate(ev):
        s, x, d, w = render(e, i)
        k = int(round(s * SR))
        x, k = x[max(0, -k):], max(0, k)
        x = x[:max(0, n - k)]
        if e["kind"] in BED:
            x = x * hushed[k:k + len(x), None]
        dry[k:k + len(x)] += x * d
        wet[k:k + len(x)] += (0.75 * x + 0.25 * x[:, ::-1]) * w
    ir = hall(np.random.default_rng(7))
    fx = dry + np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:n] for c in range(2)], 1)
    fx = np.where(np.abs(fx) > 0.45, np.sign(fx) * (0.45 + 0.35 * np.tanh((np.abs(fx) - 0.45) / 0.35)), fx)
    vid = ROOT / "studio/public/vo" / S.get("vo", name)
    v = voice(vid / "vo.wav", n, at)
    words = json.loads((vid / "words.json").read_text()) if (vid / "words.json").exists() else []
    W = [(w["text"], max(0.0, w["start"] + at), min(n / SR, w["end"] + at)) for w in words]
    W = [w for w in W if w[2] - w[1] > 0.03]
    need = []
    if W:
        g, need = duck(fx, v, [w[1:] for w in W], clear)
        fx = fx * g[:, None]
    else:
        print("!! no words.json: nothing makes room for a voice")
    fx[-int(0.10 * SR):] *= np.linspace(1, 0, int(0.10 * SR))[:, None]
    with tempfile.TemporaryDirectory() as td:
        raw = pathlib.Path(td) / "raw.wav"
        sf.write(raw, v + fx, SR, subtype="FLOAT")
        gain, I, tp, lra = master(raw, out / "mix.wav")
    for f, x in (("stem_voice", v), ("stem_effects", fx)):
        sf.write(out / f"{f}.wav", x * db(gain), SR, subtype="FLOAT")
    # ---- report: measured on the finished stems
    rows = [{"word": w, "t": round(a, 2), "clear": round(lev(v[int(a * SR):int(b * SR)]) - lev(fx[int(a * SR):int(b * SR)]), 1), "ducked": round(float(d), 1)} for (w, a, b), d in zip(W, need)]
    heard = [{"t": e["t"], "kind": e["kind"], "level": round(top(fx[int(max(0, e["t"] - 0.02) * SR):int((e["t"] + 0.35) * SR)], 0.05) + gain, 1) if e["t"] < n / SR else None} for e in ev]
    rep = {"seconds": n / SR, "lufs": I, "true_peak": tp, "lra": lra, "master_gain": round(gain, 2), "words": rows, "events": heard}
    (out / "sound.json").write_text(json.dumps(rep, indent=1))
    print(f"{out / 'mix.wav'}: {n / SR:.2f} s, {I:.1f} LUFS, {tp:.1f} dBTP, LRA {lra:.1f}; {len(ev)} events, gain {gain:+.1f} dB")
    if rows:
        bad = min(rows, key=lambda r: r["clear"])
        print(f"voice over effects: worst word '{bad['word']}' at {bad['t']} s with {bad['clear']} dB, middle {np.median([r['clear'] for r in rows]):.0f} dB")
        for r in rows:
            if r["clear"] < 8:
                print(f"  !! {r['word']} at {r['t']} s only {r['clear']} dB")
        for r in rows:
            if r["ducked"] < -12:
                print(f"  note: effects drop {-r['ducked']} dB under '{r['word']}' at {r['t']} s. Move the event or turn it down, or it will not be heard")
    if spec:
        picture(fx * db(gain), out / "spec_effects.png", [(e["kind"], e["t"]) for e in ev])
        picture(sf.read(out / "mix.wav")[0], out / "spec_mix.png", [(w, a) for w, a, _ in W])
    return rep


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("id")
    ap.add_argument("--spec", action="store_true")
    o = ap.parse_args()
    build(o.id, o.spec)
