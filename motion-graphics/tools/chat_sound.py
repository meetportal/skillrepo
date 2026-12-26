"""The sound of a chat-story: glass ticks, slabs that land on wood, paper that hops, a small steel door, the rooms around them, the voice on top.
No samples, no music. Every time comes from the same film file and the same moves as the picture, so sound and picture cannot drift apart.
Writes out/chat/<id>/mix.wav, effects.wav (the same without the voice) and events.json. Try it: python tools/chat_sound.py <id>

What the film file may say, next to what the picture needs:
  chat events  "quiet": true, "db": offset
  cast         "sound": slab | steel | paper | object (else taken from the prop), "db"
  acts         "mute": true, "db". `at` is the landing, as in the picture
  hits         [{"at", "kind", "db", "pan", "secs"}]: low alarm lamp lift gold reply wind car; wind and car begin at `at`
  hush         [{"at", "secs"}]: everything but the voice goes quiet for `secs` and comes back at `at`
  ambience     {room: {"tone": room | rain_car | morning | office | street, "db"}}
  duck_db (-3.5) under speech, clear_db (9) the least distance to the voice, effects_db (0)"""
import argparse
import collections
import json
import math
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf
from scipy import ndimage, signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402
import chat_ui as ui  # noqa: E402
import export  # noqa: E402
import mix  # noqa: E402

SR = 48000
CEIL = 0.50                          # no effect ever peaks above this, so one slam cannot push the whole film down
LIFT = 5                             # all effects against the voice
db = lambda x: 10 ** (x / 20)  # noqa: E731
to_db = lambda x: 20 * math.log10(max(float(x), 1e-9))  # noqa: E731
rms = lambda x: float(np.sqrt((x ** 2).mean())) if len(x) else 0.0  # noqa: E731


# ---------------------------------------------------------------- building blocks
def clock(secs):
    return np.arange(int(secs * SR)) / SR


def damped(f, tau, t, ph=0.0):
    return np.sin(2 * math.pi * f * t + ph) * np.exp(-t / tau)


def modes(t, rng, rows, k=1.0):
    """a body that rings: rows of (pitch, seconds, strength), each a little different every time"""
    return sum(a * rng.uniform(0.75, 1.15) * damped(f * k * rng.uniform(0.985, 1.015), tau, t, rng.uniform(0, 0.6)) for f, tau, a in rows)


def noise(n, rng, lo=None, hi=None, order=2):
    x = rng.standard_normal(n)
    if lo and hi:
        s = signal.butter(order, [lo, hi], "band", fs=SR, output="sos")
    else:
        s = signal.butter(order, lo or hi, "high" if lo else "low", fs=SR, output="sos")
    return signal.sosfilt(s, x)


def swept(n, rng, f, width=0.5):
    """noise whose colour moves: f is the middle pitch at every sample"""
    out, w = np.zeros(n), 1024
    x, win = rng.standard_normal(n + w), np.hanning(w)
    fr = np.fft.rfftfreq(w, 1 / SR)
    for i in range(0, n, w // 4):
        g = np.exp(-(np.log2(np.maximum(fr, 1) / f[min(i, n - 1)]) / width) ** 2)
        q = np.fft.irfft(np.fft.rfft(x[i:i + w] * win) * g) * win
        m = min(w, n - i)
        out[i:i + m] += q[:m]
    return out


def late(x, secs):
    i = int(secs * SR)
    return np.concatenate([np.zeros(i), x[: len(x) - i]]) if i < len(x) else np.zeros(len(x))


def fin(x, a=0.0002, b=0.008):
    """clean ends, loudest point at 1"""
    n = len(x)
    i, j = max(2, int(a * SR)), max(2, min(n // 2, int(b * SR)))
    x = x.copy()
    x[:i] *= np.linspace(0, 1, i)
    x[-j:] *= np.linspace(1, 0, j) ** 2
    return x / max(1e-9, np.abs(x).max())


# ---------------------------------------------------------------- the phone
def glass_tick(rng, k=1.0, part=1.0):
    """something small appears on glass: two soft contacts, the second a little higher"""
    t = clock(0.22)
    one = modes(t, rng, ((1180, 0.020, 0.8), (2360, 0.012, 0.45), (3900, 0.005, 0.18), (330, 0.014, 0.35)), k)
    two = modes(t, rng, ((1575, 0.030, 0.8), (3150, 0.014, 0.35), (430, 0.012, 0.2)), k)
    soft = np.minimum(1, t / 0.0012)
    return fin(one * soft * 0.7 + part * late(two * soft, 0.062))


def motor(rng, secs, rattle=1.0, f=165):
    """the small motor in a phone that lies on wood: a hum, and the case that chatters on the table once in every turn"""
    t = clock(secs + 0.06)
    env = np.minimum(1, t / 0.030) * np.clip((secs + 0.05 - t) / 0.05, 0, 1)
    ph = 2 * math.pi * np.cumsum(f * (1 - 0.12 * np.exp(-t / 0.03)) * (1 + 0.006 * np.sin(2 * math.pi * 7 * t))) / SR
    hum = np.sin(ph) + 0.42 * np.sin(2 * ph + 0.6) + 0.20 * np.sin(3 * ph) + 0.10 * np.sin(5 * ph)
    gate = np.clip(np.sin(ph + 0.5) - 0.72, 0, 1) / 0.28 * (0.7 + 0.3 * np.sin(2 * math.pi * 23 * t))
    chat = noise(len(t), rng, 700, 3200) * gate
    return fin((hum + rattle * 0.9 * chat / chat.std() * 0.35) * env, 0.004, 0.02)


def incoming(rng):
    x = glass_tick(rng)
    b = motor(rng, 0.11, 0.6)
    n = max(len(x), len(b) + int(0.02 * SR))
    out = np.zeros(n)
    out[: len(x)] += x
    out[int(0.02 * SR): int(0.02 * SR) + len(b)] += 0.20 * b
    return fin(out)


def whoosh(rng):
    """a message leaves: a short breath upwards behind a tick"""
    t = clock(0.30)
    n = len(t)
    x = swept(n, rng, 520 * 2 ** (2.6 * np.minimum(1, t / 0.20)), 0.55) * np.sin(math.pi * np.minimum(1, t / 0.24)) ** 1.4
    tk = glass_tick(rng, 1.12, 0.0)
    out = 0.65 * x / np.abs(x).max()
    out[: len(tk)] += 0.7 * tk
    return fin(out)


def key(rng):
    """a fingertip on glass"""
    t = clock(0.06)
    x = 0.8 * damped(235 * rng.uniform(0.92, 1.1), 0.009, t) + 0.30 * damped(1750 * rng.uniform(0.9, 1.1), 0.0035, t) + 0.5 * noise(len(t), rng, 500, 2600) * np.exp(-t / 0.0022)
    return fin(x * np.minimum(1, t / 0.0006))


def pip(rng, k=1.0):
    t = clock(0.08)
    return fin((0.6 * damped(760 * k, 0.010, t) + 0.5 * noise(len(t), rng, 800, 3000) * np.exp(-t / 0.004)) * np.minimum(1, t / 0.0015))


def photo(rng):
    t = clock(0.12)
    return fin((modes(t, rng, ((920, 0.018, 0.8), (1840, 0.008, 0.3), (260, 0.016, 0.5))) + 0.25 * noise(len(t), rng, 900, 3500) * np.exp(-t / 0.006)) * np.minimum(1, t / 0.001))


# ---------------------------------------------------------------- things that land
def bounce(x, rng, wob):
    """the picture lets it rattle: it touches again after 0.079 and 0.157 seconds"""
    return x + wob * (0.20 * late(x, 0.0785) + 0.07 * late(x, 0.157))


def dense(x):
    """the first instant is pressed together, so the weight behind it is heard, also on a small speaker"""
    return np.tanh(1.5 * x / np.abs(x).max())


def slab_hit(rng, k=1.0, wob=1.0):
    """a thick block of hard plastic on a wooden table: weight first, then the wood, a short knock of the block"""
    t = clock(0.60)
    f = (62 + 46 * np.exp(-t / 0.018)) * k
    x = 1.0 * np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.075)
    x += modes(t, rng, ((128, 0.060, 0.55), (212, 0.042, 0.50), (347, 0.034, 0.62), (560, 0.022, 0.50)), k)
    x += modes(t, rng, ((1240, 0.011, 0.36), (2080, 0.006, 0.22), (3350, 0.003, 0.10)), k ** 1.5)
    x += 0.40 * noise(len(t), rng, 250, 3600) * np.exp(-t / 0.0028)
    return fin(bounce(dense(x) * np.minimum(1, t / 0.0004), rng, wob))


def steel_hit(rng, k=1.0, wob=1.0):
    """a small safe door that shuts: a heavy body, plates that do not agree with each other, the bolt behind it"""
    t = clock(1.5)
    f = (54 + 50 * np.exp(-t / 0.022)) * k
    x = 1.15 * np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    x += modes(t, rng, ((97, 0.17, 0.55), (171, 0.20, 0.50), (263, 0.23, 0.36), (418, 0.24, 0.36), (655, 0.20, 0.27), (1093, 0.14, 0.17), (1747, 0.08, 0.09), (2830, 0.04, 0.06)), k)
    x += 0.45 * noise(len(t), rng, 180, 3000) * np.exp(-t / 0.005)
    bolt = modes(t, rng, ((740, 0.018, 0.5), (1910, 0.009, 0.35), (205, 0.03, 0.5))) + 0.3 * noise(len(t), rng, 900, 4000) * np.exp(-t / 0.003)
    return fin(bounce(dense(x) * np.minimum(1, t / 0.0004), rng, wob * 0.5) + 0.30 * late(bolt, 0.115), b=0.15)


def paper_hit(rng, k=1.0, wob=0.0):
    t = clock(0.09)
    x = 0.8 * noise(len(t), rng, 700, 4200) * np.exp(-t / rng.uniform(0.003, 0.005)) + 0.55 * damped(290 * k * rng.uniform(0.9, 1.12), 0.008, t)
    return fin(x * np.minimum(1, t / 0.0008))


def object_hit(rng, k=1.0, wob=0.5):
    t = clock(0.30)
    x = modes(t, rng, ((155, 0.032, 0.8), (310, 0.022, 0.55), (690, 0.012, 0.35), (1650, 0.005, 0.2)), k) + 0.45 * noise(len(t), rng, 300, 3400) * np.exp(-t / 0.003)
    return fin(bounce(x * np.minimum(1, t / 0.0004), rng, wob))


HIT = {"slab": (slab_hit, -9.5), "steel": (steel_hit, -8.0), "paper": (paper_hit, -25.0), "object": (object_hit, -15.0)}
HOW = {"slam": 2.5, "drop": 0.0, "fly": -4.0}


def swish(rng, secs, how, mat):
    """a thing pushed over wood: louder while it is fast, with the grain of the table in it"""
    t = clock(max(0.06, secs))
    n, e = len(t), cc.EASE["out" if how == "slide" else "inout"]
    v = np.gradient([e(q) for q in np.linspace(0, 1, 200)])
    v = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, 200), v / v.max())
    f = {"slab": 620, "steel": 420, "paper": 1900, "object": 760}[mat] * (0.55 + 0.75 * v)
    grain = np.interp(np.arange(n), np.arange(0, n + 160, 160), rng.uniform(0.35, 1, len(np.arange(0, n + 160, 160))))
    x = swept(n, rng, f, 0.9)
    lo = noise(n, rng, 90, 240)
    x = (x / x.std() + (0.45 if mat != "paper" else 0) * lo / lo.std()) * grain * v ** 0.8 * np.minimum(1, t / 0.018)
    return fin(x, 0.004, 0.02)


def air(rng, secs, low=240, high=700):
    """what a moving thing pushes away; loudest just before it arrives"""
    t = clock(secs)
    p = t / secs
    return fin(swept(len(t), rng, low + (high - low) * p, 0.8) * (p ** 2.2) * np.clip((1 - p) / 0.10, 0, 1), 0.01, 0.01)


def hinge(rng, secs, k=1.0):
    """a heavy hinge: it sticks and slips slowly, and the door moves the air"""
    t = clock(secs)
    n, p = len(t), t / secs
    v = 30 * p ** 2 * (1 - p) ** 2 / 1.875
    rate = 16 + 34 * v + 4 * np.sin(2 * math.pi * 1.7 * t)
    ph = np.cumsum(rate * (1 + 0.10 * np.interp(np.arange(n), np.arange(0, n + 900, 900), rng.standard_normal(len(np.arange(0, n + 900, 900)))))) / SR
    pulse = np.zeros(n)
    pulse[np.flatnonzero(np.diff(np.floor(ph)) > 0)] = 1
    pulse *= rng.uniform(0.5, 1, n)
    body = modes(clock(0.12), rng, ((148, 0.022, 0.9), (236, 0.018, 0.7), (415, 0.012, 0.5), (770, 0.006, 0.22)), k)
    creak = signal.fftconvolve(pulse, body)[:n] * v
    a = swept(n, rng, 170 + 260 * v, 0.9) * v
    return fin(0.8 * creak / max(1e-9, np.abs(creak).max()) + 0.55 * a / np.abs(a).max(), 0.01, 0.03)


# ---------------------------------------------------------------- the few big moments
def low(rng, e):
    t = clock(0.60)
    f = 46 + 36 * np.exp(-t / 0.035)
    x = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14) + 0.45 * damped(117, 0.055, t) + 0.42 * damped(241, 0.045, t) + 0.30 * damped(430, 0.032, t)
    return fin((dense(x) + 0.35 * noise(len(t), rng, hi=900) * np.exp(-t / 0.018)) * np.minimum(1, t / 0.001), b=0.2)


def alarm(rng, e):
    """two warm tones, the second lower: a thing that says no, once"""
    t = clock(0.80)
    out = np.zeros(len(t))
    for f, a, b in ((587.3, 0.0, 0.36), (440.0, 0.36, 0.80)):
        q = t - a
        env = np.clip(q / 0.012, 0, 1) * np.clip((b - t) / (0.03 if a == 0 else 0.20), 0, 1) * (0.55 + 0.45 * np.exp(-np.maximum(q, 0) / 0.16))
        w = sum(np.sin(2 * math.pi * f * m * q + p) * g for m, g, p in ((1, 1, 0), (2, 0.34, 0.5), (3, 0.20, 0), (4, 0.05, 1), (0.5, 0.30, 0)))
        out += w * env * (1 + 0.10 * np.sin(2 * math.pi * 11 * q))
    return fin(out, 0.004, 0.05)


def relay(rng):
    t = clock(0.10)
    x = 0.8 * damped(2050 * rng.uniform(0.94, 1.06), 0.004, t) + 0.6 * damped(870, 0.010, t) + 0.6 * damped(196, 0.022, t)
    return fin(x + 0.5 * late(damped(2900, 0.003, t), 0.011))


def lamp(rng, e):
    x, t = np.zeros(int(0.6 * SR)), clock(0.6)
    r = relay(rng)
    x[: len(r)] = r
    hum = signal.sosfilt(signal.butter(2, [90, 1200], "band", fs=SR, output="sos"), signal.square(2 * math.pi * 100 * t, 0.2))
    return fin(x + 0.10 * hum / np.abs(hum).max() * np.exp(-t / 0.13) * np.minimum(1, t / 0.01), b=0.1)


def lift(rng, e):
    t = clock(0.95)
    x = np.zeros(len(t))
    for j, d in enumerate((0, 0.12, 0.21, 0.36)):
        r, i = relay(rng), int(d * SR)
        x[i:i + len(r)] += r * (0.9 - 0.14 * j)
    a = swept(len(t), rng, 380 + 900 * np.minimum(1, t / 0.6), 0.9) * np.sin(math.pi * t / 0.95) ** 1.5
    return fin(x + 0.32 * a / np.abs(a).max(), b=0.08)


def gold(rng, e):
    """warm light: a low chord that opens and closes again"""
    s = e.get("secs", 1.2)
    t = clock(s + 0.35)
    p = np.minimum(1, t / (0.38 * s))
    env = np.sin(math.pi / 2 * p) ** 2 * np.clip((s + 0.35 - t) / (0.75 * s), 0, 1) ** 1.6
    out = np.zeros(len(t))
    for f, a in ((98.0, 0.9), (146.8, 0.75), (196.0, 0.62), (246.9, 0.42), (293.7, 0.34), (392.0, 0.18), (587.3, 0.08)):
        for c in (-1, 1):
            out += a * np.sin(2 * math.pi * f * (1 + c * 0.0011) * t + rng.uniform(0, 6.28)) * (1 if f < 240 else p ** 1.5)
    return fin(out * env + 0.03 * swept(len(t), rng, 700 + 1500 * p, 0.8) * env, 0.02, 0.10)


def reply(rng, e):
    """the one beautiful sound: two warm bells, a fifth apart, the second leans on the first"""
    t = clock(2.6)
    out = np.zeros(len(t))
    for f, d, g in ((587.33, 0.0, 0.85), (880.0, 0.150, 1.0)):
        b = np.zeros(len(t))
        for m, a, tau in ((1, 1.0, 0.70), (1.0026, 0.45, 0.62), (2.0, 0.26, 0.42), (3.01, 0.12, 0.20), (4.17, 0.05, 0.09), (0.5, 0.28, 0.55)):
            b += a * damped(f * m, tau, t)
        b += 0.05 * noise(len(t), rng, 900, 3000) * np.exp(-t / 0.004)
        out += g * late(b * np.minimum(1, t / 0.0035), d)
    return fin(out, 0.001, 0.5)


def wind(rng, e):
    t = clock(e.get("secs", 2.2))
    p = t / t[-1]
    f = 380 * 2 ** (0.9 * np.sin(2 * math.pi * 0.42 * t + 0.4) * p + 0.5 * np.sin(2 * math.pi * 1.1 * t))
    lo = noise(len(t), rng, 60, 320)
    x = swept(len(t), rng, f, 0.45)
    return fin((x / x.std() + 0.5 * lo / lo.std()) * np.sin(math.pi * p) ** 1.6, 0.02, 0.05)


def car(rng, e):
    t = clock(e.get("secs", 3.0))
    p = t / t[-1]
    env = np.exp(-((p - 0.5) / 0.20) ** 2) * np.sin(math.pi * p)
    lo, hi = noise(len(t), rng, 55, 380), swept(len(t), rng, 950 * 2 ** (-0.5 * np.tanh((p - 0.5) * 6)), 0.8)
    return fin((lo / lo.std() + 0.45 * hi / hi.std()) * env, 0.02, 0.05)


BIG = {"low": (low, -9, 0.20), "alarm": (alarm, -17, 0.25), "lamp": (lamp, -19, 0.45), "lift": (lift, -20, 0.5), "gold": (gold, -15, 0.35),
       "reply": (reply, -14, 0.5), "wind": (wind, -25, 0.1), "car": (car, -24, 0.1)}


# ---------------------------------------------------------------- rooms
ROOM = {"room": (-50, 0.45), "rain_car": (-46, 0.16), "morning": (-51, 0.35), "office": (-49, 0.50), "street": (-48, 0.22)}      # level, seconds of echo


def two(f):
    return np.stack([f(), f()], 1)


def bed(tone, n, rng, spans, hum_gain):
    """the air of a place for the whole film; `spans` are the seconds in which it is on the screen"""
    t = np.arange(n) / SR
    norm = lambda x: x / x.std()  # noqa: E731
    base = norm(two(lambda: noise(n, rng, hi=420, order=1)))
    base = signal.sosfilt(signal.butter(2, 45, "high", fs=SR, output="sos"), base, axis=0)
    hum = (sum(a * np.sin(2 * math.pi * f * t + p) for f, a, p in ((50, 0.7, 0), (100, 1.0, 1), (150, 0.22, 2), (200, 0.28, 0.4))) * hum_gain)[:, None]
    slow = (1 + 0.22 * np.sin(2 * math.pi * 0.11 * t + 1))[:, None]
    if tone == "room":
        x = base * slow + 0.45 * hum
    elif tone == "office":
        x = 0.7 * base + 0.6 * norm(two(lambda: noise(n, rng, 160, 1100, 1))) + 0.35 * hum
    elif tone == "street":
        g = 1 + 0.55 * np.sin(2 * math.pi * 0.17 * t) * np.sin(2 * math.pi * 0.071 * t + 2)
        x = norm(two(lambda: noise(n, rng, 50, 260))) * g[:, None] + 0.35 * norm(two(lambda: noise(n, rng, 300, 2200, 1))) * slow
    elif tone == "rain_car":
        x = 0.75 * norm(two(lambda: noise(n, rng, 60, 260))) + 0.38 * norm(two(lambda: noise(n, rng, 900, 6000, 1)))
        drops = np.zeros((n, 2))
        kinds = []
        for _ in range(48):                               # a drop on sheet metal over a lined roof: dull, a little drum behind it
            q = clock(0.05)
            f = rng.uniform(260, 900)
            kinds.append(fin(damped(f, rng.uniform(0.004, 0.010), q) + 0.5 * damped(f * 2.7, 0.003, q) + 0.4 * noise(len(q), rng, 800, 5000) * np.exp(-q / 0.0012)))
        m = int(n / SR * 95)
        for i, k, a, p in zip(rng.integers(0, n, m), rng.integers(0, 48, m), rng.lognormal(0, 0.75, m), rng.uniform(0.15, 0.85, m)):
            d = kinds[k][: n - i] * min(a, 5.0)
            drops[i:i + len(d), 0] += d * math.cos(p * math.pi / 2)
            drops[i:i + len(d), 1] += d * math.sin(p * math.pi / 2)
        x = x + 1.1 * norm(drops)
    elif tone == "morning":
        x = 0.7 * base * slow + 0.4 * norm(two(lambda: noise(n, rng, 500, 4200, 1))) * slow
    else:
        raise SystemExit(f"no such ambience: {tone}")
    x = x / rms(x) * db(ROOM[tone][0])
    if tone == "morning":
        total = sum(b - a for a, b in spans)
        for j in range(3 if total > 5 else 2):            # far birds, only while the morning is seen
            left = total * (0.16 + 0.31 * j)
            for a, b in spans:
                if left < b - a:
                    chirp(x, a + left, rng)
                    break
                left -= b - a
    return x


def chirp(x, at, rng):
    f0, pan = rng.uniform(3000, 3700), rng.uniform(0.2, 0.8)
    for j in range(rng.integers(2, 4)):
        t = clock(rng.uniform(0.07, 0.11))
        p = t / t[-1]
        q = np.sin(2 * math.pi * np.cumsum(f0 * (1 + 0.16 * np.sin(math.pi * p) - 0.05 * j)) / SR) * np.sin(math.pi * p) ** 2
        for d, g in ((0, 1), (0.07, 0.35), (0.13, 0.2)):
            i = int((at + j * 0.15 + d) * SR)
            m = max(0, min(len(q), len(x) - i))
            x[i:i + m] += (q[:m] * g * db(-47))[:, None] * [math.cos(pan * math.pi / 2), math.sin(pan * math.pi / 2)]


def echo(seconds, rng, bright=4200):
    """a few early walls, then a soft short tail"""
    n = int(seconds * 1.15 * SR)
    t = np.arange(n) / SR
    out = []
    for _ in range(2):
        x = rng.standard_normal(n) * np.exp(-6.9 * t / seconds)
        x = signal.sosfilt(signal.butter(1, bright, "low", fs=SR, output="sos"), x)
        x = signal.sosfilt(signal.butter(2, 160, "high", fs=SR, output="sos"), x)
        x[: int(0.007 * SR)] = 0
        x /= np.sqrt((x ** 2).sum())
        for d, a in ((0.0042, 0.34), (0.0075, 0.26), (0.0118, 0.20), (0.0171, 0.14)):
            x[int((d + rng.uniform(0, 0.001)) * SR)] += a * (1 if rng.random() < 0.5 else -1)
        out.append(x * np.clip((n - np.arange(n)) / (0.1 * n), 0, 1))
    return np.stack(out, 1)


# ---------------------------------------------------------------- what is seen
class Eye:
    """who is on the screen, how near and on which side"""

    def __init__(self, s):
        self.s, self.cams = s, {}

    def shot(self, t):
        return cc.shot_at(self.s, int(t * cc.FPS + 1e-6))

    def view(self, t):
        return self.s["views"][self.shot(t)["view"]]

    def look(self, p, room, t):
        """-> (pan -1..1, dB for distance and for being outside the picture, inside or not)"""
        if room is not None and room != self.view(t)["room"]:
            return 0.0, -10.0, False
        sh = self.shot(t)
        k = (sh["i"], round(t * cc.FPS))
        if k not in self.cams:
            self.cams[k] = cc.shot_cam(self.s, sh, t)
        q, d = self.cams[k].project(np.asarray(p, float))
        if d <= 0.004:
            return 0.0, -8.0, False
        u, v = q[0] / cc.W - 0.5, q[1] / cc.H - 0.5
        off = max(0.0, abs(u) - 0.5) + max(0.0, abs(v) - 0.5)
        near = float(np.clip(-9 * math.log10(d / 0.30), -6, 3))
        return float(np.clip(u * 1.5, -0.8, 0.8)), near - 9 * min(1.0, off), off == 0

    def named(self, t):
        v = self.view(t)
        return {q["phone"] for e in [v, *v.get("path", [])] for q in (e.get("at"), e.get("focus")) if isinstance(q, dict) and "phone" in q}

    def chat(self, name, t):
        """the best seen phone with this chat -> (pan, dB)"""
        best, who = (0.0, -10.0), self.named(t)
        for n, p in self.s["phones"].items():
            if p.get("chat") != name:
                continue
            pan, lev, inside = self.look(cc.glass(p, cc.UI_W / 2, cc.UI_H / 2), p.get("room"), t)
            if n in who or inside:
                lev = float(np.clip(lev, -4, 2)) if n in who else float(np.clip(lev, -6, 2))
                if lev > best[1]:
                    best = (pan * 0.75, lev)
        return best

    def lit(self, name, t):
        """is a phone with this chat awake (a message may be the thing that wakes it)"""
        for p in self.s["phones"].values():
            if p.get("chat") == name:
                up = "wakes" not in p or any(cc.when(self.s, a) <= t + 0.35 for a in p["wakes"])
                if up and not ("sleeps" in p and t > cc.when(self.s, p["sleeps"]) + 0.2):
                    return True
        return False


# ---------------------------------------------------------------- film file -> events
def ev(t, kind, lev, pan, make, send=0.15, lead=0.0, body=None):
    return {"t": float(t), "kind": kind, "db": float(lev), "pan": pan, "make": make, "send": send, "lead": lead, "body": body}


def chat_events(s, eye):
    out = []
    for name, c in s["chats"].items():
        if not any(p.get("chat") == name for p in s["phones"].values()):
            continue
        for i, e in enumerate(c["events"]):
            if e.get("quiet"):
                continue
            t, k, g = cc.when(s, e["at"]), e.get("kind", "text"), e.get("db", 0)

            def add(at, kind, lev, make, send=0.12):
                pan, d = eye.chat(name, at)
                out.append(ev(at, kind, lev + g + d, pan, make, send))
            if k in ("text", "card", "photo") and t >= 0 and not eye.lit(name, t):
                add(t, "buzz", -29, lambda r: motor(r, 0.16, 0.8))
            elif k in ("text", "card"):
                if e.get("from") == c.get("me", "me"):
                    add(t, "send", -22, whoosh)
                else:
                    add(t, "text", -20, incoming)
            elif k == "photo":
                add(t, "photo", -24, photo)
            elif k == "missed":
                add(t, "missed", -17, lambda r: motor(r, 0.35))
            elif not eye.lit(name, t):
                continue
            elif k == "typed":
                was = ui.typed_text(e, 0.0)
                for f in range(1, int(math.ceil(e["secs"] * 60)) + 1):
                    now = ui.typed_text(e, min(1.0, f / 60 / e["secs"]))
                    if now != was:
                        add(t + f / 60, "key", -27 + 2.5 * (cc.h01(i, f) - 0.5), key)
                    was = now
            elif k == "typing":
                add(t, "typing", -44, lambda r: pip(r, 0.7))
            elif k == "read":
                for j in range(len(e["by"])):
                    add(t + j * e.get("step", 0.16), "read", -33, lambda r, j=j: pip(r, 1 + 0.05 * j))
    return out


def material(a):
    if "sound" in a:
        return a["sound"]
    p = a["prop"]
    return "slab" if "slab" in p else "steel" if any(q in p for q in ("vault", "gate", "door")) else "paper" if "envelope" in p else "object"


def heft(a, mat):
    """a bigger thing speaks lower and louder -> (pitch, dB)"""
    if mat == "slab":
        w, h, d = a.get("size", [0.06, 0.03, 0.008])
        m = w * h * d / 1.44e-5
    else:
        m = (a.get("big", 1.0) if mat != "steel" else a.get("r", 0.04) / 0.04) ** 3
    m = float(np.clip(m * float(a.get("scale", 1)) ** 3, 0.05, 20))
    return m ** (-1 / 7), 3.2 * math.log10(m)


def act_events(s, eye):
    out, bodies = [], {}
    for name, a in cc.expand(s).items():
        mat = material(a)
        hit, base = HIT[mat]
        k, big = heft(a, mat)
        base += big + a.get("db", 0)
        pos, room = np.array(a.get("at", [0, 0, 0]), float), a.get("room")
        born = cc.when(s, a["from"]) if "from" in a else -1e9
        gone = cc.when(s, a["until"]) if "until" in a else 1e9
        for e in cc.acts_of(s, name, a):                 # the same walk through the moves as pose()
            how, d = e.get("how", "fly"), float(e.get("secs", 0.4))
            end = cc.when(s, e["at"]) + a.get("n", 0) * e.get("lag", 0.0) + (cc.h01(name, "lag") * e.get("jitter", 0) if a.get("crowd") else 0)
            st = end - d
            if how == "physics":
                bodies[name] = (a, mat, base + e.get("db", 0), k, e.get("mute", False), born, gone)
                continue
            to = np.array(e.get("to", pos), float)
            if "to" in e and "off" in a and not e.get("same"):
                to = to + np.array([*a["off"], 0]) * e.get("spread", 1.0)
            if "by" in e:
                to = pos + np.array(e["by"], float)
            p0, pos = pos, to
            if e.get("mute"):
                continue

            def add(t, kind, lev, make, send=0.2, lead=0.0, p=to):
                if not born - 0.02 <= t < gone + 0.02:
                    return
                pan, q, _ = eye.look(p, room, min(max(t, 0), s["duration"]))
                out.append(ev(t, kind, lev + e.get("db", 0) + q, pan, make, send, lead, name))
            way = float(np.linalg.norm(to - p0))
            if how in HOW:
                wob = e.get("wob", {"drop": 1.0, "slam": 1.0, "fly": 0.5}[how])
                add(end, f"{how}_{mat}", base + (HOW[how] if mat != "paper" else 0.4 * HOW[how]), lambda r, w=wob: hit(r, k, w), 0.10 if mat == "paper" else 0.22)
                if mat != "paper" and d >= 0.12 and (way > 0.03 or "rot" in e):
                    add(end, "air", base - 17, lambda r, d=d: air(r, min(0.45, d)), 0.05, min(0.45, d))
            elif how in ("slide", "push"):
                lev = {"slab": -24, "steel": -22, "paper": -34, "object": -27}[mat] + big + a.get("db", 0) + float(np.clip(8 * math.log10(max(1e-4, way / max(0.05, d)) / 0.3), -8, 5))
                add(end, "slide", lev, lambda r, d=d, how=how: swish(r, d, how, mat), 0.12, d)
                add(end - (0.12 * d if how == "slide" else 0), "stop", base - 15, lambda r: hit(r, k * 1.1, 0.0), 0.12)
            elif how == "hop":
                n = max(1, int(e.get("steps", round(np.linalg.norm(to - p0) / cc.HOPS))))
                x = np.linspace(0, 1, 1500)
                y = np.array([cc.EASE[e.get("ease", "linear")](q) for q in x])
                ph = cc.h01(name, "ph") if a.get("crowd") else 0.0
                at = [float(np.interp((j - ph) / n, y, x)) for j in range(1, n + 1) if (j - ph) / n < 0.999]
                at = [q for q in at if (1 - q) * d > 0.035] + [1.0]
                for q in at:
                    p = p0 + (to - p0) * float(np.interp(q, x, y))
                    add(st + q * d, "hop", base - 3 + 3 * (cc.h01(name, q) - 0.5) + 6 * math.log10(max(0.2, e.get("high", 0.005) / 0.005)), lambda r: hit(r, k * r.uniform(0.93, 1.08), 0.0), 0.10, p=p)
            elif how == "swing":
                add(end, "swing", (-23 if mat == "steel" else -30) + big + a.get("db", 0), lambda r, d=d: hinge(r, max(0.15, d), k), 0.3, max(0.15, d))
                add(end, "stop", base - 15, lambda r: hit(r, k * 1.15, 0.0), 0.2)
    for h in cc.sim(s).get("hits", []):
        q = bodies.get(h["body"])
        f = float(np.clip(h.get("force", 0.5), 0, 1))
        if not q or q[4] or f < 0.02 or not q[5] - 0.02 <= h["t"] < q[6]:
            continue
        a, mat, base, k, *_ = q
        t = float(h["t"])
        pan, lev, _ = eye.look(cc.pose(s, h["body"], a, t)[0], a.get("room"), min(max(t, 0), s["duration"]))
        out.append(ev(t, f"contact_{mat}", base + lev + 15 * math.log10(f), pan, lambda r, hit=HIT[mat][0], k=k: hit(r, k * r.uniform(0.96, 1.05), 0.0), 0.2, 0.0, h["body"]))
    return out


SMALL = {"hop", "key", "read", "stop", "slide", "air", "drop_paper", "fly_paper", "slam_paper", "contact_paper"}


def thin(E):
    """a crowd is not as many times as loud as one, and nobody hears more than a handful at the same moment"""
    out = []
    groups = collections.defaultdict(list)
    for e in E:
        groups[e["kind"] if e["kind"] in SMALL else "big" if e["body"] else None].append(e)
    for g, L in groups.items():
        if g is None:
            out += L
            continue
        ts = np.sort([e["t"] for e in L])
        most, free, w = (5, 1.5, 0.03) if g in SMALL else (6, 1.0, 0.045)
        for j, e in enumerate(L):
            many = int(np.searchsorted(ts, e["t"] + w) - np.searchsorted(ts, e["t"] - w))
            if many > most and cc.h01("thin", g, j, round(e["t"], 3)) > most / many:
                continue
            out.append({**e, "db": e["db"] - 8.5 * math.log10(max(1.0, min(many, most) / free))})
    return sorted(out, key=lambda e: e["t"])


# ---------------------------------------------------------------- mixing
def place(x, i, n):
    """cut a sound to the film -> (first sample, sound)"""
    if i < 0:
        x, i = x[-i:].copy(), 0
        m = min(len(x), 240)
        x[:m] *= np.linspace(0, 1, m)
    return i, x[: max(0, n - i)]


def limit(x, top):
    """turns down in time instead of cutting the wave: 12 ms ahead, slow enough to leave low notes alone"""
    w = int(0.024 * SR) | 1
    g = np.minimum(1, top / np.maximum(np.abs(x).max(1), 1e-9))
    g = ndimage.minimum_filter1d(g, w)
    k = np.hanning(w + 2)[1:-1]
    return x * ndimage.convolve1d(g, k / k.sum(), mode="nearest")[:, None]


def voice(path, n, at):
    """the voice as every film of ours has it, brought to -15 LUFS here, so the levels in this file are nearly those of the finished film"""
    with tempfile.TemporaryDirectory() as td:
        out = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(out)], check=True)
        x, _ = sf.read(out)
        x = limit(x * db(-15 - export.loudness(out)[0]), 0.80)
    o = np.zeros((n, 2))
    i, x = place(x, int(at * SR), n)
    o[i:i + len(x)] = x
    return o


def ambience(s, n):
    """every room keeps sounding from the first to the last frame; the cut only opens and closes the door, in 60 ms"""
    t = np.arange(n) / SR
    rooms, tone, out = {}, {}, np.zeros((n, 2))
    for sh in s["shots"]:
        rooms.setdefault(s["views"][sh["view"]]["room"], []).append((sh["f0"] / cc.FPS, sh["f1"] / cc.FPS))
    marks = sorted((cc.when(s, h["at"]), h["kind"]) for h in s.get("hits", []) if h["kind"] in ("lamp", "lift"))
    hum = np.ones(n)
    for a, k in marks:                                   # a lamp that is off does not hum
        x = np.clip((t - a) / 0.08, 0, 1)
        hum += ((0.12 if k == "lamp" else 1.0) - hum) * x
    level = {}
    for j, (r, spans) in enumerate(rooms.items()):
        A = {"tone": "room", "db": 0, **s.get("ambience", {}).get(r, {})}
        g = np.zeros(n)
        for a, b in spans:
            up = 1.0 if a <= 0 else np.clip((t - a + 0.03) / 0.06, 0, 1)
            dn = 1.0 if b >= n / SR - 1e-3 else np.clip((b + 0.03 - t) / 0.06, 0, 1)
            g = np.maximum(g, np.sin(math.pi / 2 * up) * np.sin(math.pi / 2 * dn))
        x = bed(A["tone"], n, np.random.default_rng(int(cc.h01("bed", r) * 1e9)), spans, hum) * db(A["db"])
        out += x * g[:, None]
        tone[r] = A["tone"]
        level[r] = round(to_db(rms(x[g > 0.99])), 1)
    return out, tone, level


def render(E, tones, eye, n):
    dry, wet = np.zeros((n, 2)), {q: np.zeros((n, 2)) for q in set(tones.values())}
    for e in E:
        rng = np.random.default_rng(int(cc.h01(e["kind"], round(e["t"], 3), e["body"]) * 1e9))
        x = e["make"](rng) * db(e["db"])
        i, x = place(x, int(round((e["t"] - e["lead"]) * SR)), n)
        if not len(x):
            continue
        pan = np.linspace(*e["pan"], len(x)) if isinstance(e["pan"], tuple) else e["pan"]
        a = (pan + 1) * math.pi / 4
        st = np.stack([x * np.cos(a), x * np.sin(a)], 1) * math.sqrt(2)
        dry[i:i + len(x)] += st
        w = wet[tones[eye.view(e["t"])["room"]]]
        w[i:i + len(x)] += st * e["send"] + st[:, ::-1] * e["send"] * 0.4
    rng = np.random.default_rng(9)
    for q in sorted(wet):
        ir = echo(ROOM[q][1], rng)
        dry += np.stack([signal.fftconvolve(wet[q][:, c], ir[:, c])[:n] for c in range(2)], 1)
    return dry


def main():
    ap = argparse.ArgumentParser(description="Sound of a chat-story from its film file")
    ap.add_argument("id")
    a = ap.parse_args()
    s = cc.load(a.id)
    n, eye = int(round(s["frames"] / cc.FPS * SR)), Eye(s)
    E = chat_events(s, eye) + act_events(s, eye)
    for h in s.get("hits", []):
        make, lev, snd = BIG[h["kind"]]
        pan = h.get("pan", 0.0)
        if h["kind"] == "car":
            pan = (0.8, -0.8) if pan == "left" else (-0.8, 0.8)
        elif isinstance(pan, str):
            pan = {"left": -0.6, "right": 0.6}[pan]
        E.append(ev(cc.when(s, h["at"]), h["kind"], lev + h.get("db", 0), pan, lambda r, h=h, make=make: make(r, h), snd))
    E = [e for e in E if 0 <= e["t"] < s["duration"]]
    planned = len(E)
    E = thin(E)
    tone, tones, level = ambience(s, n)
    fx = limit(render(E, tones, eye, n) * db(LIFT + s.get("effects_db", 0)), CEIL)
    t = np.arange(n) / SR
    hush = np.ones(n)
    spans = [(cc.when(s, h["at"]) - h.get("secs", 0.5), cc.when(s, h["at"])) for h in s.get("hush", [])]
    for p, q in spans:
        hush *= 1 - (1 - db(-22)) * np.clip((t - p) / 0.07, 0, 1) * np.clip((q - t) / 0.02, 0, 1)
    vo = cc.ROOT / "studio/public/vo" / a.id / "vo.wav"
    v = voice(vo, n, s["vo_at"]) if vo.exists() else np.zeros((n, 2))
    env = signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), np.abs(v).mean(1))
    fx = fx * (db(s.get("duck_db", -3.5) * np.clip(env / 0.035, 0, 1)) * hush)[:, None]
    # the voice comes first: while someone speaks, even a slam stays `clear_db` below the words
    soft = lambda x, f: signal.sosfiltfilt(signal.butter(1, f, fs=SR, output="sos"), (x ** 2).mean(1)).clip(1e-12) ** 0.5  # noqa: E731
    vl, bl = soft(v, 2.5), soft(fx, 6)
    room = np.clip(vl * db(-s.get("clear_db", 9)) / bl, 0.08, 1)
    speaking = np.clip((vl - 0.006) / 0.010, 0, 1)
    fx = fx * signal.sosfiltfilt(signal.butter(1, 6, fs=SR, output="sos"), 1 - speaking * (1 - room)).clip(0.05, 1)[:, None]
    under = fx + tone * hush[:, None]
    fade = int(0.35 * SR)
    end = np.ones(n)
    end[-fade:] = np.linspace(1, 0, fade) ** 1.5
    under *= end[:, None]
    out = v * end[:, None] + under
    pk = np.abs(out).max()
    if pk > 0.97:
        out *= 0.97 / pk
    d = cc.OUT / a.id
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "mix.wav", out, SR, subtype="PCM_24")
    sf.write(d / "effects.wav", under, SR, subtype="PCM_24")
    (d / "events.json").write_text(json.dumps([{"t": round(e["t"], 4), "kind": e["kind"], "db": round(e["db"] + LIFT + s.get("effects_db", 0), 1)} for e in E], indent=0))
    gaps = {}
    for l in sorted({w["line"] for w in s["words"]}):
        ws = [w for w in s["words"] if w["line"] == l]
        i, j = int((ws[0]["start"] + s["vo_at"]) * SR), int((ws[-1]["end"] + s["vo_at"]) * SR)
        if j <= n:
            gaps[l] = round(to_db(rms(v[i:j])) - to_db(rms(under[i:j])), 1)
    w = int(0.4 * SR)
    worst = min(((round(to_db(rms(v[i:i + w])) - to_db(rms(under[i:i + w])), 1), round(i / SR, 1)) for i in range(0, n - w, w // 4) if rms(v[i:i + w]) > db(-26)), default=None)
    loudest = {}
    for e in E:
        loudest[e["kind"]] = max(loudest.get(e["kind"], -99), round(e["db"] + LIFT + s.get("effects_db", 0), 1))
    print(json.dumps({"voice_over_effects_db_per_line": gaps, "closest_0.4s_db_at": worst, "too_close": [l for l, g in gaps.items() if g < 8], "counts": dict(sorted(collections.Counter(e["kind"] for e in E).items())),
                      "thinned_out": planned - len(E), "loudest_db_per_kind": loudest, "rooms_rms_db": level, "voice_rms_db": round(to_db(rms(v)), 1),
                      "effects_peak_db": round(to_db(np.abs(under).max()), 1), "mix_peak_db": round(to_db(np.abs(out).max()), 1), "hush": [[round(p, 2), round(q, 2)] for p, q in spans]}))


if __name__ == "__main__":
    main()
