"""Sound of reel 164. Every flap, the lever, the drawers, the lamps and the tokens sound at the moment the picture shows them.
Clicks, echo, room and voice chain are those of tools/flap_sound.py; no samples, no music."""
import json
import math
import pathlib
import sys

import numpy as np
import soundfile as sf
from scipy import signal

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "tools"), str(HERE)]
import flap_core as fc  # noqa: E402
import flap_sound as fs  # noqa: E402
import place_size as G  # noqa: E402
import plan as P  # noqa: E402

SR, db, damped = fs.SR, fs.db, fs.damped
n = int(P.DUR * SR)
rng = np.random.default_rng(5)
dry, wet = np.zeros((n, 2)), np.zeros((n, 2))


def put(x, t, lev, pan=0.0, send=-14.0):
    i = int(round(t * SR))
    if i < 0 or i >= n:
        return
    x = x[: n - i]
    a = (np.clip(pan, -.85, .85) + 1) * math.pi / 4
    st = np.stack([x * math.cos(a), x * math.sin(a)], 1) * db(lev) * 1.414
    dry[i:i + len(x)] += st
    wet[i:i + len(x)] += (st + .5 * st[:, ::-1]) * db(send)


def where(p, t):
    """pan and nearness of a point in the picture of that moment"""
    c = P.camera(P.shot_of(min(P.N - 1, int(t * 30))), t)
    q = P.project(c, p)
    d = float(np.linalg.norm(np.asarray(p) - c["pos"]))
    off = max(0, abs(q[0] / 1080 - .5) - .5) + max(0, abs(q[1] / 1920 - .5) - .5)
    return (q[0] / 1080 - .5) * 1.5, -8 * math.log10(d / 2.0) - 8 * min(off, 1), -15 + 5 * math.log10(d / 2.0)


def heavy(rng, last):
    """a drum flap: a big enamelled card, lower and with more body than a letter"""
    m = int(.22 * SR)
    t = np.arange(m) / SR
    x = .5 * signal.sosfilt(signal.butter(2, 1800, "high", fs=SR, output="sos"), rng.standard_normal(m)) * np.exp(-t / .0014)
    for f, tau, a in ((310, .016, .55), (520, .013, .60), (870, .009, .50), (1480, .006, .42), (2500, .004, .25)):
        x += a * rng.uniform(.7, 1.2) * damped(f * rng.uniform(.96, 1.04), tau, m, rng.uniform(0, 6))
    x += (.95 if last else .35) * damped(118, .045 if last else .022, m)
    if last:
        x += .5 * damped(74, .075, m)
        j = int(.060 * SR)
        x[j:] += .30 * x[:-j]
    return x * np.minimum(1, t / .0002)


def metal(f, tau, m, parts=((1, 1), (2.76, .6), (5.40, .35), (8.93, .16))):
    return sum(a * damped(f * k, tau / (1 + .6 * i), m, i) for i, (k, a) in enumerate(parts))


def noise(m, lo, hi):
    return signal.sosfilt(signal.butter(2, [lo, hi], "band", fs=SR, output="sos"), rng.standard_normal(m))


# ---------------------------------------------------------------- flaps
tiles = json.loads((HERE / "tiles.json").read_text())
F = P.solve([tuple(x) for x in tiles])
pos = {k: (x, 0, z) for k, x, z in tiles}
pos |= {f"m{c}": ((c - 4) * G.MARQ["pitch"], 0, G.MARQ_Z) for c in range(9)} | {f"b{c}": ((c - 4.5) * G.BELL["pitch"], 0, G.BELL_Z) for c in range(10)}
pos |= {f"d{i}": ((i - 1) * .36, 0, G.DRUM_Z) for i in range(3)}
small, last = [fs.click(rng) for _ in range(40)], [fs.click(rng, 1.12, True) for _ in range(12)]
tick = [fs.click(rng, .80) for _ in range(30)]
airs = [fs.whiff(rng) for _ in range(10)]
log = []
for k, ev in F.ev.items():
    kind = k[0]
    pitch = .94 + .13 * fc.h01("p", k)
    for e in ev:
        t = e["t1"]
        if not 0 <= t < P.DUR:
            continue
        pan, near, send = where(pos[k], t)
        if kind == "d":
            x, lev = heavy(rng, e["last"]), -14 + (3.5 if e["last"] else 0)
            put(airs[int(rng.integers(10))], t - .07, lev - 9 + near, pan, -30)
        elif kind == "t":
            x, lev = tick[int(rng.integers(30))], -34
        else:
            x, lev = (last[int(rng.integers(12))], -20) if e["last"] else (small[int(rng.integers(40))], -23.5)
        q = pitch * rng.uniform(.97, 1.03)
        x = np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
        put(x, t, lev + near + rng.normal(0, 1.4), pan, send)
        if kind != "t":
            log.append((round(t, 3), k))
# ---------------------------------------------------------------- lever: ratchet, stop, spring
for t0, d in P.PULLS:
    m = int(.05 * SR)
    pan, near, _ = where((1.0, -.2, 1.4), t0)
    for i in range(11):                               # teeth of the ratchet, closer together as the arm speeds up
        put(metal(1500 + 40 * i, .006, m) * .5 + noise(m, 2000, 8000) * np.exp(-np.arange(m) / SR / .001) * .5, t0 + d * (i / 11) ** .62, -23 + near + .4 * i, pan)
    m = int(.5 * SR)
    put(.9 * damped(82, .07, m) + .5 * damped(164, .05, m) + .22 * metal(430, .10, m) + .3 * noise(m, 300, 3000) * np.exp(-np.arange(m) / SR / .006), t0 + d, -11 + near, pan)
    t = np.arange(m) / SR
    put(np.sin(2 * math.pi * (260 * t + 220 * t ** 2)) * np.exp(-t / .11) * (.6 + .4 * np.sin(2 * math.pi * 46 * t)), t0 + d + .12, -30 + near, pan)
    put(metal(620, .05, m) + damped(140, .04, m), t0 + d + .90, -25 + near, pan)
# drawers: a short roll and a stop
for t in P.OUT:
    m = int(.17 * SR)
    put(noise(m, 250, 2200) * np.linspace(.2, 1, m) ** 2, t - .165, -30)
    m = int(.4 * SR)
    put(damped(105, .06, m) + .5 * damped(240, .04, m) + .22 * metal(760, .07, m), t, -15)
# the verdict: the whole case thumps, a dull electric buzz falls down
m = int(.9 * SR)
t = np.arange(m) / SR
for at, lev in ((P.SPAM, -9), (P.BLOCKED, -10.5)):
    put(damped(56, .16, m) + .5 * damped(92, .10, m), at, lev, 0, -20)
    f = 116 * np.exp(-t * .55)
    ph = 2 * math.pi * np.cumsum(f) / SR
    bz = signal.sosfilt(signal.butter(2, 900, "low", fs=SR, output="sos"), np.sign(np.sin(ph)) * .5 + np.sin(ph)) * np.exp(-t / .30) * np.minimum(1, t / .01)
    put(bz, at + .02, -27, 0, -14)
# lamps die one by one, later they come back
for g in range(24):
    d = P.SPAM + .10 + 1.9 * fc.h01("die", g)
    m = int(.06 * SR)
    put(metal(3100 * rng.uniform(.9, 1.15), .012, m) + noise(m, 3000, 9000) * np.exp(-np.arange(m) / SR / .003), d + .1, -36, rng.uniform(-.8, .8), -8)
for g in range(13):
    m = int(.12 * SR)
    put(damped(170, .03, m) + .3 * noise(m, 800, 4000) * np.exp(-np.arange(m) / SR / .002), P.SPAM + .25 + .13 * g, -29, rng.uniform(-.85, .85), -4)
    put(damped(190, .02, m) + .3 * noise(m, 800, 5000) * np.exp(-np.arange(m) / SR / .002), P.MACHINE + .1 + .07 * g, -30, rng.uniform(-.85, .85), -5)
# jackpot: the bell of the machine, a real hammer on a real bell, and the tokens
m = int(1.2 * SR)
for i in range(15):
    put(metal(1318 * rng.uniform(.998, 1.002), .22, m, ((1, 1), (2.0, .5), (2.74, .45), (5.2, .25))) * (1 - .035 * i), P.JACKPOT + .06 + .075 * i, -25 - .5 * i, .15, -10)
z = np.load(HERE / "tokens.npz")
L, rate, t0 = z["loc"], float(z["rate"]), float(z["t0"])
v = np.diff(L, axis=0) * rate
a = np.linalg.norm(np.diff(v, axis=0), axis=2)
hits = [(t0 + (j + 1) / rate, i, a[j, i]) for j, i in zip(*np.where(a > .55)) if t0 + (j - 1) / rate > z["born"][i]]
rng.shuffle(hits)
seen = {}
for tt, i, q in sorted(hits):
    if tt - seen.get(i, -1) < .07:
        continue
    seen[i] = tt
    m = int(.14 * SR)
    j = min(len(L) - 1, int((tt - t0) * rate))
    pan, near, send = where(L[j, i], tt)
    put(metal(3300 * (.86 + .3 * fc.h01("tk", i)), .024, m, ((1, 1), (1.62, .7), (2.41, .5), (3.3, .3))), tt, -37 + min(9, 5 * math.log10(q + .5) * 2) + near, pan, send)
print("tokens heard", len(seen), "hits", len(hits))
# ---------------------------------------------------------------- place, voice, mix
ir = fs.hall(1.25, rng, 3400)
echo = np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:n] for c in range(2)], 1)
tone = fs.room_tone(n, {"hum": .6, "air": .8}, rng)
tt = np.arange(n) / SR
on = np.interp(tt, *zip(*[(x, .25 + .9 * P.lamps(x)["house"] * (0 if P.SPAM + 1 < x < P.MACHINE else 1)) for x in np.arange(0, P.DUR, .1)]))
machine = (dry + echo) * db(-1.0)
machine = np.tanh(machine * 1.6) / 1.6                # the loudest strokes lean on each other instead of clipping
board = machine + tone * on[:, None]
v = fs.voice(fc.ROOT / "studio/public/vo/164-hinglish-split-flap/vo.wav", n, P.VO_AT)
env = signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), np.abs(v).mean(1))
duck = db(-4.5 * np.clip(env / .035, 0, 1))[:, None]
soft = lambda x, f: signal.sosfiltfilt(signal.butter(1, f, fs=SR, output="sos"), (x ** 2).mean(1)).clip(1e-12) ** .5  # noqa: E731
vl, bl = soft(v, 2.5), soft(board * duck, 6)
room = np.clip(vl * db(-8.5) / bl, .08, 1)
speaking = np.clip((vl - .006) / .010, 0, 1)
keep = signal.sosfiltfilt(signal.butter(1, 6, fs=SR, output="sos"), 1 - speaking * (1 - room)).clip(.05, 1)[:, None]
out = v + board * duck * keep
fade = int(.30 * SR)
out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
out *= min(1, .97 / np.abs(out).max())
W = fc.ROOT / "out/flap/164-hinglish-split-flap"
sf.write(W / "mix.wav", out, SR, subtype="PCM_24")
sf.write(W / "board.wav", board / max(1, np.abs(board).max()), SR, subtype="PCM_24")
rms = lambda x: 20 * math.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
gaps = []
for l in sorted({w["line"] for w in P.WORDS}):
    ws = [w for w in P.WORDS if w["line"] == l]
    i, j = int((ws[0]["start"] + P.VO_AT) * SR), int((ws[-1]["end"] + P.VO_AT) * SR)
    gaps.append(round(rms(v[i:j]) - rms((board * duck * keep)[i:j]), 1))
print("voice over machine, dB per phrase", gaps)
print("voice", round(rms(v), 1), "machine", round(rms(board), 1), "machine peak", round(20 * math.log10(np.abs(board).max()), 1), "voice peak", round(20 * math.log10(np.abs(v).max()), 1))
for name, T in F.words and [(a, b) for a, b, _ in F.words]:
    near_ = min((abs(x - T), x) for x, _ in log)
    print(f"{name:12} planned {T:.2f} nearest landing {near_[1]:.2f}")
