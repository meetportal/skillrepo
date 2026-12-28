"""The sound of a neon sign, made from the same light levels as the picture: rain, the hum of the transformers, a chord that every lit tube adds a note to, and the ticks, snaps and sparks of tubes that catch or die.

out/neon/venv/bin/python tools/neon_sound.py <reel id>      writes studio/public/music/<id>/bed.wav and fx.wav and reels/<id>/cues.json
"""
import json
import pathlib
import runpy
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = pathlib.Path(__file__).resolve().parent.parent
RATE, FPS = 48000, 30


def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=RATE, output="sos"), x)


def main():
    reel = sys.argv[1]
    film = runpy.run_path(str(ROOT / "reels" / reel / "film.py"))
    end, n = film["END"], int(film["END"] / FPS * RATE)
    t, rng = np.arange(n) / RATE, np.random.default_rng(3)
    frames = np.arange(end)
    curve = lambda v: np.interp(t * FPS, frames, v)
    shots = film["SHOTS"]
    cta = next(s.start for s in shots if s.view == "cta")
    names = lambda f: film["LETTERS"] + ["rim", "crown", "replies"] if f < cta else ["mail", "start", "free", "pill", "url", "pay"]
    lum = {}
    for g in film["LETTERS"] + ["rim", "crown", "replies", "e0", "e1", "e2", "mail", "start", "free", "pill", "url", "pay"]:
        mine = [film["tube"](g, f) if (g in names(f) or (g[0] == "e" and f < cta)) else 0.0 for f in frames]
        lum[g] = np.array(mine)

    # the bed: rain on the street, a hum that follows the light, a soft chord
    rain = band(rng.standard_normal((2, n)), 500, 7500, 1) * .020 + band(rng.standard_normal((2, n)), 90, 420, 1) * .012
    drops = np.zeros((2, n + RATE))
    for _ in range(int(n / RATE * 34)):
        a, k = rng.integers(0, n), int(rng.uniform(.004, .016) * RATE)
        s = np.sin(2 * np.pi * rng.uniform(900, 3600) * np.arange(k) / RATE) * np.exp(-np.arange(k) / k * 5) * rng.uniform(.004, .03) ** 1.1
        pan = rng.uniform(.2, .8)
        drops[0, a:a + k] += s * (1 - pan)
        drops[1, a:a + k] += s * pan
    body = sum(lum[g] * k for g, k in [*((g, 1 / 14) for g in film["LETTERS"]), ("rim", .3), ("crown", .15), ("mail", .3), ("start", .5), ("free", .4), ("pill", .2), ("url", .1), ("pay", .1)])
    sick = np.array([1.0 if film["FAIL2"] <= f < film["FIX"] else 0.0 for f in frames])
    level, bad = curve(np.convolve(body, np.ones(2) / 2, "same")), curve(sick)
    base = 2 * np.pi * 60 * t
    hum = sum(a * np.sin(base * k + p) for k, a, p in ((1, .20, 0), (2, 1.0, .4), (3, .16, 1), (4, .42, 2), (6, .24, .7), (8, .14, 2.2), (10, .08, .1)))
    rasp = np.tanh(3.2 * np.sin(base * 2)) * .5 + .5 * np.sign(np.sin(base * 2 + .6)) * np.abs(np.sin(base)) ** 6
    buzz = band(rasp, 180, 5200, 1) * (.75 + .5 * curve(rng.random(end)))
    mono = hum * .030 * np.minimum(level, 1.5) + buzz * .050 * bad * curve(sum(lum[g] for g in film["KEEP"]) / 4)
    # one note for each letter: the sign is a chord, and it loses its notes
    chord = np.zeros((2, n))
    scale = [110, 164.81, 220, 277.18, 329.63, 440, 554.37, 659.26]
    voices = {**{g: scale[i % 8] for i, g in enumerate(film["LETTERS"])}, "rim": 55, "crown": 880, "mail": 220, "start": 110, "free": 164.81, "pill": 554.37, "url": 659.26, "pay": 440}
    slow = np.exp(-np.arange(45) / 9)
    for i, (g, hz) in enumerate(voices.items()):
        amp = curve(np.convolve(lum[g], slow / slow.sum())[:end])
        for side in (0, 1):
            chord[side] += amp * np.sin(2 * np.pi * hz * (1 + (.0011 if side else -.0011)) * t + i + .5 * np.sin(2 * np.pi * .19 * t + i)) * (110 / hz) ** .55
    bed = rain + drops[:, :n] + mono + chord * .0105

    # single events
    fx = np.zeros((2, n + 3 * RATE))

    def put(f, s, gain, pan=.5):
        a = max(0, int(f / FPS * RATE))
        fx[0, a:a + len(s)] += s * gain * (1 - pan) * 2
        fx[1, a:a + len(s)] += s * gain * pan * 2

    def tick(seed, hz=2600):  # glass and gas catching
        r = np.random.default_rng(seed)
        k = np.arange(int(.07 * RATE)) / RATE
        return (r.standard_normal(len(k)) * np.exp(-k * 420) * .8 + np.sin(2 * np.pi * hz * r.uniform(.85, 1.2) * k) * np.exp(-k * 90) * .35)

    def snap(seed, long=.32):  # an arc
        r = np.random.default_rng(seed)
        k = np.arange(int(long * RATE)) / RATE
        grit = (r.random(len(k)) < .012 * np.exp(-k * 9)) * r.standard_normal(len(k)) * 5
        return band(grit + r.standard_normal(len(k)) * np.exp(-k * 60), 700, 9000, 1) + np.sin(2 * np.pi * (70 - 60 * k) * k) * np.exp(-k * 22) * .7

    def bell(hz):  # an envelope lights: struck glass
        k = np.arange(int(1.5 * RATE)) / RATE
        return sum(a * np.sin(2 * np.pi * hz * m * k) * np.exp(-k * d) for m, a, d in ((1, 1, 3.4), (2.01, .5, 5), (2.76, .28, 8), (5.4, .12, 16))) * np.minimum(1, k * 900)

    def relay():  # a breaker thrown home
        r, k = np.random.default_rng(8), np.arange(int(.12 * RATE)) / RATE
        return band(r.standard_normal(len(k)) * np.exp(-k * 110), 300, 4200, 1) * 1.5 + np.sin(2 * np.pi * 120 * k) * np.exp(-k * 45)

    for i, (g, v) in enumerate(lum.items()):
        up = [f for f in range(1, end) if v[f] > .5 >= v[f - 1] and v[max(0, f - 9):f].max(initial=0) < .5]
        down = [f for f in range(1, end) if v[f] < .2 <= v[f - 1] and v[f:f + 9].max(initial=0) < .3]
        for f in up:
            if f < film["WARM"] - 4 or g not in film["LETTERS"]:
                put(f, tick(i * 7 + f), .15, .3 + .4 * (i % 5) / 4)
        for f in down:
            if f < cta - 1:
                put(f - 2, tick(i * 5 + f, 1500), .16, .3 + .4 * (i % 3) / 2)
    put(0, snap(1, .5), .16)
    for k, f in enumerate((film["FAIL"], film["FAIL2"])):
        put(f, snap(20 + k, .5), .34, .42 + .1 * k)
    for k, f in enumerate(film["ARCS"]):
        put(f, snap(40 + k), .26, .56)
    for k, f in enumerate(film["LAMPS"]):
        put(f, relay(), .20, .3 + .2 * k)
    for f, hz, gain in film["BELLS"]:
        put(f, bell(hz), gain, .58)
    room = np.exp(-np.arange(int(.9 * RATE)) / RATE * 6.5) * np.random.default_rng(5).standard_normal((2, int(.9 * RATE)))
    room = band(room, 300, 4500, 1) / np.sqrt((room ** 2).sum(1, keepdims=True))
    dry = fx[:, :n]
    fx = dry + .30 * np.stack([fftconvolve(dry[s], room[s])[:n] for s in (0, 1)])

    folder = ROOT / "studio/public/music" / reel
    folder.mkdir(parents=True, exist_ok=True)
    from scipy.io import wavfile
    for name, x in (("bed", bed), ("fx", fx)):
        x = x * np.minimum(1, (n - np.arange(n)) / (.25 * RATE))
        print(name, "peak", round(float(np.abs(x).max()), 3), "rms", round(float(x.std()), 4))
        wavfile.write(folder / f"{name}.wav", RATE, (np.tanh(x.T) * 32000).astype(np.int16))
    (ROOT / "reels" / reel / "cues.json").write_text(json.dumps([{"t": 0, "name": f"../music/{reel}/fx", "db": -3, "len": round(n / RATE, 3)}], indent=1) + "\n")
    (ROOT / "reels" / reel / "shots.json").write_text(json.dumps([{"id": f"{i + 1}_{s.view}", "from": s.start, "to": s.end, "what": s.view} for i, s in enumerate(shots)], indent=1) + "\n")


if __name__ == "__main__":
    main()
