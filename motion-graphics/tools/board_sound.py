"""The sound of a marker-board film. Nothing is sampled and there is no music: the pen is computed from the real speed of every stroke
(out/board/<id>/strokes.json, written by the picture engine), events come from "sound" in film.json, the voice sits on top.

"sound": [{"at": 11.5, "kind": "snap", "db": 0, "pan": 0.2, ...}]   at = seconds, {"word": 4, "end": true, "plus": 0.1} or {"line": 2}
  kind     options                    what
  spark                               one electric snap                 snap                  a wire breaks, with a low blow
  crackle  secs                       irregular sparks, denser at end   powerdown  secs       a building loses its power
  hum      secs, from, to (dB swell)  mains hum, "rise" in semitones    lift       secs       current comes back, warm hum opening up
  relay                               one lamp switch                   relays     secs count rows of lamps, "way" up or down
  thump                               verdict                           cap                   marker cap clicks off
  ding                                small glass note, "note" semitones pops      secs count  soft bubbles
  whoosh   secs                       the camera passes something       squeak paper wind (secs)
"hush": [{"at", "secs"}] empties the room before a moment.  "room": {"kind": "loft-night" | "day-office" | "city-day"}
"surface": {"kind": "glass" | "whiteboard" | "paper"} gives the pen its voice.  "pen_db", "events_db", "clear_db" (7), "duck_db" (-5).
Under words everything stays clear_db below the voice, except hits (snap, thump, or "hit": true): put those into a pause, or just before a word.
"""
import argparse
import json
import math
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import mix  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
SR = 48000


def db(x):
    return 10 ** (x / 20)


try:
    from board_core import load_spec, when
except ImportError:
    def load_spec(i):
        s = json.loads((ROOT / "reels" / i / "film.json").read_text())
        p = ROOT / "studio/public/vo" / i / "words.json"
        s["voice"] = json.loads(p.read_text()) if p.exists() else []
        return s

    def when(spec, x):
        if isinstance(x, (int, float)):
            return float(x)
        w = spec["voice"][x["word"]] if "word" in x else next(q for q in spec["voice"] if q["line"] == x["line"])
        return w["end" if x.get("end") else "start"] + spec.get("vo_at", 0) + x.get("plus", 0)


def noise(rng, n):
    return rng.standard_normal(n)


def band(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def low(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "low", fs=SR, output="sos"), x)


def high(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "high", fs=SR, output="sos"), x)


def T(secs):
    return np.arange(int(secs * SR)) / SR


def damped(f, tau, n, ph=0.0):
    t = np.arange(n) / SR
    return np.sin(2 * math.pi * f * t + ph) * np.exp(-t / tau)


def unit(x):
    return x / (np.abs(x).max() + 1e-9)


# ---- events. Each returns a mono array with a peak near 1, and where in it the moment lies (seconds)

def spark(rng, e=None):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    x = high(noise(rng, n), 2200) * np.exp(-t / 0.0022)
    for _ in range(rng.integers(4, 8)):                  # the arc re-strikes a few times
        j, k = int(rng.uniform(0.004, 0.085) * SR), int(0.012 * SR)
        x[j:j + k] += high(noise(rng, k), 2800) * np.exp(-np.arange(k) / SR / 0.0014) * rng.uniform(0.2, 0.7)
    x += 0.5 * damped(420, 0.006, n) + 0.3 * damped(1300, 0.004, n)
    return unit(x), 0


def crackle(rng, e):
    d = e.get("secs", 1.0)
    x = np.zeros(int((d + 0.2) * SR))
    t = 0.0
    while t < d:
        p = t / d
        s, _ = spark(rng)
        s = s * rng.uniform(0.12, 0.45) * (0.5 + 0.9 * p)
        i = int(t * SR)
        s = s[: len(x) - i]
        x[i:i + len(s)] += s
        t += rng.exponential(0.16 - 0.10 * p) + 0.012
    f = band(noise(rng, len(x)), 1800, 6000) * np.linspace(0.01, 0.05, len(x))
    return unit(x + f * (x.std() * 6)), 0


def mains(t, f, rng, bright=1.0):
    """a transformer: even harmonics of the mains, slightly unsteady"""
    ph = 2 * math.pi * np.cumsum(f * np.ones(len(t))) / SR
    wob = 1 + 0.12 * np.sin(2 * math.pi * 5.3 * t + 1) + 0.08 * np.sin(2 * math.pi * 0.9 * t)
    x = sum(a * np.sin(k * ph + p) for k, a, p in ((1, 0.35, 0), (2, 1.0, 0.4), (3, 0.18, 1.0), (4, 0.55, 2.0), (6, 0.30 * bright, 0.3), (8, 0.18 * bright, 1.4), (12, 0.10 * bright, 0.2)))
    return x * wob


def hum(rng, e):
    d = e.get("secs", 2.0)
    t = T(d)
    p = t / d
    f = 55 * 2 ** (e.get("rise", 0) * p ** 1.6 / 12)
    x = np.tanh(1.6 * mains(t, f, rng, 0.4 + 1.4 * p if e.get("rise", 0) else 1)) * db(e.get("from", -12) + (e.get("to", 0) - e.get("from", -12)) * p)
    return unit(x) * np.minimum(1, t / 0.12) * np.minimum(1, (d - t) / e.get("out", 0.03)), 0


def thump(rng, e=None):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 46 + 38 * np.exp(-t / 0.035)
    x = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14) + 0.45 * damped(118, 0.055, n) + 0.25 * damped(243, 0.03, n)
    return unit((x + 0.4 * low(noise(rng, n), 900) * np.exp(-t / 0.018)) * np.minimum(1, t / 0.001)), 0


def snap(rng, e=None):
    """the wire breaks: a hard crack, the free end whips, the case takes the blow"""
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = 1.0 * high(noise(rng, n), 900) * np.exp(-t / 0.0035)
    x += 0.5 * np.sin(2 * math.pi * np.cumsum(180 + 900 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.05)
    s, _ = spark(rng)
    x[: len(s)] += 0.6 * s
    b, _ = thump(rng)
    return unit(unit(x) + 0.75 * b[:n]), 0


def powerdown(rng, e):
    """fans, lamps and transformers of a whole house run down"""
    d = e.get("secs", 1.6)
    t = T(d)
    p = t / d
    f = 58 * 2 ** (-2.4 * p ** 0.8)
    x = np.tanh(1.8 * mains(t, f, rng, 1.6 * (1 - p))) * (1 - p) ** 1.3
    w = 620 * 2 ** (-3.2 * p ** 0.7)
    x += 0.16 * np.sin(2 * math.pi * np.cumsum(w) / SR) * (1 - p) ** 2.2
    x += 0.10 * low(noise(rng, len(t)), 700) * (1 - p) ** 2 * 4
    return unit(x) * np.minimum(1, t / 0.004), 0


def relay(rng, e=None):
    n = int(0.11 * SR)
    x = 0.8 * damped(2050 * rng.uniform(0.92, 1.08), 0.004, n) + 0.6 * damped(840 * rng.uniform(0.95, 1.05), 0.010, n) + 0.6 * damped(178, 0.024, n)
    j = int(0.011 * SR)
    x[j:] += 0.5 * damped(3100, 0.003, n - j)
    return unit(x), 0


def relays(rng, e):
    d, c = e.get("secs", 1.0), int(e.get("count", 6))
    x = np.zeros(int((d + 0.4) * SR))
    down = e.get("way", "down") == "down"
    for k in range(c):
        t = d * k / max(1, c - 1)
        r, _ = relay(rng)
        pitch = (1.12 - 0.35 * k / c) if down else (0.85 + 0.35 * k / c)
        r = np.interp(np.arange(0, len(r) - 1, pitch), np.arange(len(r)), r)
        i = int(t * SR)
        x[i:i + len(r)] += r * rng.uniform(0.75, 1)
        b = 0.5 * damped(96 * pitch, 0.05, int(0.2 * SR))
        x[i:i + len(b)] += b
    return unit(x), 0


def lift(rng, e):
    """the current comes back: hum on open fifths, filter opening, no melody"""
    d = e.get("secs", 2.2)
    t = T(d)
    p = np.clip(t / (0.55 * d), 0, 1)
    x = np.zeros(len(t))
    for f, a, s in ((55, 0.8, 0), (110, 1, 0.05), (165, 0.5, 0.15), (220, 0.42, 0.25), (330, 0.26, 0.4), (440, 0.14, 0.55), (660, 0.07, 0.7)):
        on = np.clip((p - s) / 0.35, 0, 1) ** 1.5
        for det in (-0.35, 0.3):
            x += a * on * np.sin(2 * math.pi * (f + det) * t + rng.uniform(0, 6.28)) * (1 + 0.1 * np.sin(2 * math.pi * (3 + f / 200) * t))
    air = band(noise(rng, len(t)), 1500, 5000) * p ** 2 * 0.05
    env = np.minimum(1, t / 0.15) * np.clip((d - t) / (0.4 * d), 0, 1) ** 1.4
    return unit((x + air) * env), 0


def cap(rng, e=None):
    n = int(0.16 * SR)
    x = 0.7 * damped(1450, 0.006, n) + 0.6 * damped(2900, 0.003, n) + 0.5 * damped(520, 0.011, n)
    j = int(0.028 * SR)
    x[j:] += 0.45 * damped(980, 0.008, n - j) + 0.2 * high(noise(rng, n - j), 3000) * np.exp(-np.arange(n - j) / SR / 0.004)
    return unit(x), 0


def ding(rng, e):
    n = int(1.1 * SR)
    f = 1174.7 * 2 ** (e.get("note", 0) / 12)
    x = sum(a * damped(f * r, tau, n) for r, a, tau in ((1, 1, 0.26), (2.01, 0.28, 0.13), (2.76, 0.22, 0.08), (5.4, 0.12, 0.03)))
    x += 0.25 * high(noise(rng, n), 4000) * np.exp(-np.arange(n) / SR / 0.0015)
    return unit(x * np.minimum(1, np.arange(n) / SR / 0.0008)), 0


def pops(rng, e):
    d, c = e.get("secs", 0.5), int(e.get("count", 5))
    x = np.zeros(int((d + 0.2) * SR))
    for k in range(c):
        n = int(0.07 * SR)
        t = np.arange(n) / SR
        f = rng.uniform(420, 640) * (1 + 0.9 * np.minimum(1, t / 0.02)) * (1 + 0.05 * k)
        q = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.014) * np.minimum(1, t / 0.001)
        i = int(d * k / max(1, c) * SR + rng.uniform(0, 0.02) * SR)
        x[i:i + n] += q[: len(x) - i] * rng.uniform(0.7, 1)
    return unit(x), 0


def whoosh(rng, e):
    d = e.get("secs", 0.8)
    t = T(d)
    p = t / d
    x = noise(rng, len(t))
    f = 350 + 1500 * np.exp(-((p - 0.5) / 0.2) ** 2)
    y = sum(band(x, c * 0.7, c * 1.4, 1) * np.exp(-(np.log2(f / c) / 0.6) ** 2) for c in (300, 500, 800, 1250, 2000))
    y = y / y.std() + 0.8 * low(x, 160) / low(x, 160).std()
    return unit(y * np.exp(-((p - 0.5) / 0.19) ** 2)), d / 2       # "at" is the moment of the passage


def squeak(rng, e):
    d = e.get("secs", 0.16)
    t = T(d)
    p = t / d
    f = (1500 + 700 * np.sin(math.pi * p) + 60 * np.sin(2 * math.pi * 38 * t)) * e.get("pitch", 1)
    ph = 2 * math.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)
    return unit(x * np.sin(math.pi * p) ** 0.7 * (1 + 0.6 * low(noise(rng, len(t)), 300) * 6)), 0


def paper(rng, e):
    d = e.get("secs", 0.4)
    t = T(d)
    g = np.abs(low(noise(rng, len(t)), 28)) * 14
    x = band(noise(rng, len(t)), 900, 7500) * (0.2 + g ** 2)
    return unit(x * np.sin(math.pi * np.clip(t / d, 0, 1)) ** 0.6), 0


def wind(rng, e):
    d = e.get("secs", 3.0)
    t = T(d)
    x = band(noise(rng, len(t)), 180, 900) * (1 + 0.6 * np.sin(2 * math.pi * 0.31 * t + 2) + 0.3 * np.sin(2 * math.pi * 0.83 * t))
    return unit(x * np.sin(math.pi * t / d) ** 0.8), 0


EVENTS = {"spark": (spark, -15, -12), "crackle": (crackle, -15, -14), "hum": (hum, -22, -20), "snap": (snap, -7, -9), "powerdown": (powerdown, -12, -12),
          "relay": (relay, -16, -7), "relays": (relays, -14, -7), "lift": (lift, -17, -12), "thump": (thump, -10, -14), "cap": (cap, -19, -14), "ding": (ding, -24, -8),
          "pops": (pops, -23, -12), "whoosh": (whoosh, -20, -20), "squeak": (squeak, -27, -14), "paper": (paper, -22, -16), "wind": (wind, -26, -20)}      # function, level, echo

PENS = {"glass": dict(lo=700, hi=5200, ring=2350, squeak=1.0, tap=(2600, 720), air=0.22, db=0),
        "whiteboard": dict(lo=500, hi=4200, ring=1650, squeak=0.8, tap=(1500, 260), air=0.30, db=0),
        "paper": dict(lo=900, hi=7000, ring=0, squeak=0.0, tap=(900, 180), air=0.9, db=-2)}


def pen(rng, s, P):
    """a wet felt tip: it sticks and lets go hundreds of times a second. Faster means louder, brighter and a quicker grip; a sudden change of speed chirps"""
    d = max(0.03, s["t1"] - s["t0"])
    n = int((d + 0.09) * SR)
    t = np.arange(n) / SR
    sp = np.asarray(s.get("speed") or [0.5], float)
    v = np.interp(t, np.linspace(0, d, len(sp)), sp, right=0.0)
    v = signal.sosfiltfilt(signal.butter(1, 18, fs=SR, output="sos"), v, padlen=min(n - 1, 300)).clip(0)
    k = np.clip(v / 0.8, 0, 3)                            # 0.8 m/s is a brisk stroke
    kind = s.get("kind", "pen")
    x = noise(rng, n)
    if kind == "drip":
        return low(x, 500) * 0.02 * np.minimum(1, k), 0.0
    if kind == "wipe":                                    # cloth: broad, soft, with the grain of the hand
        y = band(x, 250, 2600, 1)
        y = y / y.std() * np.minimum(1.3, k) ** 0.7 * (0.8 + 0.2 * np.sin(2 * math.pi * 11 * t))
        return y * 0.16, 0.0
    wide = np.clip(s.get("width", 0.01) / 0.012, 0.4, 3)
    rate = (95 + 150 * np.minimum(k, 2)) * wide ** -0.3   # grips per second
    ph = np.cumsum(rate * (1 + 0.35 * unit(low(noise(rng, n), 60)))) / SR
    grip = (1 - (ph % 1)) ** 2.2                          # a saw: sudden release, slow grip
    dull, clear = band(x, P["lo"], P["lo"] * 2.4, 1), band(x, P["lo"] * 2.2, P["hi"], 1)
    b = np.clip(k / 1.6, 0, 1)
    y = (dull / dull.std() * (1 - 0.6 * b) + clear / clear.std() * (0.25 + 0.75 * b)) * (0.45 + grip)
    y += P["air"] * x * 0.6
    y *= np.minimum(1.5, k) ** 0.75 * wide ** 0.25
    if P["ring"]:                                         # chirps where the tip turns
        dv = np.abs(np.gradient(v, 1 / SR))
        dv = signal.sosfiltfilt(signal.butter(1, 25, fs=SR, output="sos"), dv, padlen=min(n - 1, 300))
        c = np.clip(dv / 12 - 0.55, 0, 1) * np.minimum(1, k * 2)
        f = P["ring"] * (0.75 + 0.35 * np.minimum(k, 1.5)) * rng.uniform(0.9, 1.1)
        q = 2 * math.pi * np.cumsum(f * (1 + 0.02 * np.sin(2 * math.pi * 31 * t))) / SR
        y += P["squeak"] * 1.1 * c * (np.sin(q) + 0.35 * np.sin(2 * q)) * (0.5 + grip)
    y *= np.clip((d - t) / 0.012, 0, 1) * np.minimum(1, t / 0.004) * 0.16
    a, b_ = P["tap"]                                      # touch-down
    tap = 0.22 * damped(a, 0.003, n) + 0.30 * damped(b_, 0.010, n)
    return y + tap * min(1.0, 0.4 + float(sp[: max(1, len(sp) // 6)].mean())), 0.0


def hall(seconds, rng, bright=3800):
    n = int(seconds * 1.15 * SR)
    t = np.arange(n) / SR
    out = []
    for _ in range(2):
        x = high(low(noise(rng, n) * np.exp(-6.9 * t / seconds), bright, 1), 180)
        x[: int(0.018 * SR)] = 0
        x /= np.sqrt((x ** 2).sum())
        for d, a in ((0.009, 0.30), (0.017, 0.24), (0.027, 0.20), (0.041, 0.13)):
            x[int((d + rng.uniform(0, 0.003)) * SR)] += a * rng.choice((-1, 1))
        out.append(x)
    return np.stack(out, 1)


ROOMS = {"loft-night": dict(air=-54, hum=-60, street=-55, echo=0.9, echo_db=0), "day-office": dict(air=-53, hum=-60, street=-62, echo=0.5, echo_db=-3), "city-day": dict(air=-56, hum=-80, street=-46, echo=0.6, echo_db=-5)}


def room_tone(n, kind, rng):
    R = ROOMS[kind]
    t = np.arange(n) / SR
    two = lambda f: np.stack([f(noise(rng, n)) for _ in range(2)], 1)  # noqa: E731
    norm = lambda x: x / x.std()  # noqa: E731
    x = norm(two(lambda q: low(q, 420, 1) + 0.05 * band(q, 900, 5000, 1))) * db(R["air"])
    x += (sum(a * np.sin(2 * math.pi * f * t + p) for f, a, p in ((50, 0.5, 0), (100, 1.0, 1), (150, 0.25, 2), (200, 0.35, 0.4))) * db(R["hum"]))[:, None]
    street = norm(two(lambda q: band(q, 60, 340, 1)))     # far traffic comes and goes
    x += street * (0.6 + 0.4 * np.sin(2 * math.pi * 0.09 * t + 0.6) * np.sin(2 * math.pi * 0.047 * t))[:, None] * db(R["street"])
    if kind == "city-day":                                # a few birds, far off
        for a in np.arange(0.8, n / SR - 0.6, 2.9):
            a += rng.uniform(-0.5, 0.5)
            for j in range(rng.integers(2, 5)):
                m = int(0.055 * SR)
                q = np.arange(m) / m
                c = np.sin(2 * math.pi * np.cumsum(3300 + 900 * np.sin(math.pi * q) + 200 * j) / SR) * np.sin(math.pi * q) ** 2 * db(-50)
                i = int((a + 0.1 * j) * SR)
                if 0 <= i < n - m:
                    x[i:i + m] += c[:, None] * [0.4, 1.0]
    return x


def voice(path, n, at):
    with tempfile.TemporaryDirectory() as td:
        out = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-threads", "1", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(out)], check=True)
        x, _ = sf.read(out)
    o = np.zeros((n, 2))
    i = int(at * SR)
    x = x[: n - i]
    o[i:i + len(x)] = x
    return o


def main():
    ap = argparse.ArgumentParser(description="Sound of a marker-board film")
    ap.add_argument("id")
    a = ap.parse_args()
    spec = load_spec(a.id)
    d = ROOT / "out/board" / a.id
    d.mkdir(parents=True, exist_ok=True)
    n = int(spec["duration"] * SR)
    rng = np.random.default_rng(9)
    sfc = spec.get("surface", {})
    P = PENS[(sfc.get("kind") if isinstance(sfc, dict) else sfc) or "whiteboard"]
    room = spec.get("room", {})
    kind = (room.get("kind") if isinstance(room, dict) else room) or "day-office"
    kind = kind if kind in ROOMS else "loft-night"
    dry, wet, pens, hits = (np.zeros((n, 2)) for _ in range(4))

    def put(bus, x, t, g, pan, send):
        i = int(round(t * SR))
        if i < 0:
            x, pan, i = x[-i:], pan[-i:] if np.ndim(pan) else pan, 0
        x = x[: max(0, n - i)]
        if not len(x):
            return
        q = (np.asarray(pan)[: len(x)] if np.ndim(pan) else pan) + 1
        q = q * math.pi / 4
        st = np.stack([x * np.cos(q), x * np.sin(q)], 1) * g * 1.414
        bus[i:i + len(x)] += st
        wet[i:i + len(x)] += (st + 0.5 * st[:, ::-1]) * send

    sp = d / "strokes.json"
    strokes = json.loads(sp.read_text()) if sp.exists() else []
    for s in strokes:
        x, _ = pen(rng, s, P)
        p = np.atleast_1d(np.asarray(s.get("pan", 0), float))
        p = np.interp(np.linspace(0, 1, len(x)), np.linspace(0, 1, len(p)), p) if len(p) > 1 else float(p[0])
        near = float(np.mean(s.get("near", 0.5)))
        put(pens, x, s["t0"], db(P["db"] + spec.get("pen_db", 0) - 11 + 14 * near), np.clip(p, -0.85, 0.85), db(-13 - 5 * near))
    pk = 0.20                                             # many pens at once never add up to a roar
    pens = np.where(np.abs(pens) > pk, np.sign(pens) * (pk + 0.15 * np.tanh((np.abs(pens) - pk) / 0.15)), pens)
    marks = []
    for e in spec.get("sound", []):
        f, lev, send = EVENTS[e["kind"]]
        t = when(spec, e["at"])
        x, mid = f(rng, e)
        pan = e.get("pan", 0)
        pan = np.linspace(pan[0], pan[1], len(x)) if isinstance(pan, list) else pan
        put(hits if e.get("hit", e["kind"] in ("snap", "thump")) else dry, x, t - mid, db(lev + e.get("db", 0) + spec.get("events_db", 0)), pan, db(send))
        marks.append((round(t, 3), e["kind"]))
    R = ROOMS[kind]
    ir = hall(R["echo"], rng)
    echo = np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:n] for c in range(2)], 1) * db(R["echo_db"])
    tone = room_tone(n, kind, rng)
    ts = np.arange(n) / SR
    g = np.ones(n)
    for h in spec.get("hush", []):
        t1 = when(spec, h["at"])
        t0 = t1 - h.get("secs", 0.5)
        g *= 1 - (1 - db(-22)) * np.clip((ts - t0) / 0.07, 0, 1) * np.clip((t1 - ts) / 0.02, 0, 1)
    fx = dry + echo + pens + tone
    pk = 0.55
    fx = np.where(np.abs(fx) > pk, np.sign(fx) * (pk + 0.35 * np.tanh((np.abs(fx) - pk) / 0.35)), fx)
    vo = ROOT / "studio/public/vo" / a.id / "vo.wav"
    v = voice(vo, n, spec.get("vo_at", 0)) if vo.exists() else np.zeros((n, 2))
    env = signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), np.abs(v).mean(1))
    duck = db(spec.get("duck_db", -5) * np.clip(env / 0.035, 0, 1))
    soft = lambda x, f: signal.sosfiltfilt(signal.butter(1, f, fs=SR, output="sos"), (x ** 2).mean(1)).clip(1e-12) ** 0.5  # noqa: E731
    vl, bl = soft(v, 2.5), soft(fx * (duck * g)[:, None], 6)
    space = np.clip(vl * db(-spec.get("clear_db", 7)) / bl, 0.08, 1)      # the voice comes first
    speaking = np.clip((vl - 0.006) / 0.010, 0, 1)
    keep = signal.sosfiltfilt(signal.butter(1, 6, fs=SR, output="sos"), 1 - speaking * (1 - space)).clip(0.05, 1)
    fx = fx * (duck * g * keep)[:, None]
    fx = fx + hits * (g * (1 - 0.35 * speaking))[:, None]                 # blows may touch the voice, or they are gone
    out = v + fx
    fade = int(0.35 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    out *= min(1, 0.97 / np.abs(out).max())
    sf.write(d / "mix.wav", out, SR, subtype="PCM_24")
    sf.write(d / "effects.wav", fx, SR, subtype="PCM_24")
    rms = lambda x: 20 * math.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
    lines, words = {}, spec["voice"]
    for l in sorted({w["line"] for w in words}):
        ws = [w for w in words if w["line"] == l]
        said = np.zeros(n, bool)                          # only while words sound: a blow in a pause is meant to be loud
        for w in ws:
            said[int((w["start"] + spec.get("vo_at", 0)) * SR):int((w["end"] + spec.get("vo_at", 0)) * SR)] = True
        if said.any():
            lines[l] = round(rms(v[said]) - rms(fx[said]), 1)
    rep = {"voice_over_effects_db_per_line": lines, "worst_line": min(lines.values(), default=None), "strokes": len(strokes), "events": marks, "voice_rms_db": round(rms(v), 1), "effects_rms_db": round(rms(fx), 1), "pen_rms_db": round(rms(pens), 1),
           "effects_peak_db": round(20 * math.log10(np.abs(fx).max() + 1e-9), 1), "effects_level_at_event_db": [round(rms(fx[int(max(0, t) * SR):int(max(0, t) * SR) + SR // 8] + 1e-9), 1) for t, _ in marks if 0 <= t < n / SR - 0.13]}
    (d / "sound.json").write_text(json.dumps(rep, indent=1))
    print(json.dumps(rep))


if __name__ == "__main__":
    main()
