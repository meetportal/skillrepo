"""The sound of a stitched film, made from its storyboard: python tools/stitch/sound.py <reel>

Every sound is synthesised here: needles through tight cloth, thread drawn and torn out, shears, reels, the hoop as a small
drum, and a quiet bed of plucked thread. Writes out/stitch/<reel>/mix.wav and prints the levels."""
import json
import math
import sys

import numpy as np
import soundfile as sf
from scipy import signal

import core

SR = 48000
rng = np.random.default_rng(11)


def db(x):
    return 10 ** (x / 20)


def band(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, min(hi, SR / 2.1)], "band", fs=SR, output="sos"), x)


def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / d)


def punch(pitch=1.0, hard=1.0):
    """a needle goes through cloth stretched like a drum skin, and the thread follows"""
    n = int(.11 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (190 * pitch * t + 5 * (1 - np.exp(-t * 60)))) * env(n, .0008, .016)
    tick = band(rng.normal(0, 1, n), 2200, 7000) * env(n, .0003, .0035) * .55 * hard
    draw = band(rng.normal(0, 1, n), 900 * pitch, 3400 * pitch) * np.r_[np.zeros(int(.018 * SR)), env(n - int(.018 * SR), .012, .022)] * .22
    return body * .8 + tick + draw


def thump(f=92, d=.13):
    """the hoop itself, tapped"""
    n = int(.5 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f * t + 1.6 * (1 - np.exp(-t * 38)))) * env(n, .001, d) + .35 * np.sin(2 * np.pi * f * 2.31 * t) * env(n, .001, d * .4) + band(rng.normal(0, 1, n), 300, 1500) * env(n, .0005, .010) * .4)


def pluck(f, d=2.2, bright=.5, pos=.18):
    """Karplus-Strong: a tight thread, plucked"""
    n, p = int(d * SR), SR / f
    m = int(p)
    ex = rng.uniform(-1, 1, m)
    ex = np.convolve(np.r_[ex, ex], np.ones(3) / 3, "same")[:m]
    ex = ex - np.roll(ex, int(m * pos))
    b = np.zeros(n)
    b[:m] = ex
    damp = .994 - .010 * (f / 900)
    a = np.zeros(m + 2)
    a[0] = 1
    s, frac = .5 - .28 * bright, p - m
    a[m] = -damp * (1 - s) * (1 - frac * .5)
    a[m + 1] = -damp * (s + (1 - s) * frac * .5)
    y = signal.lfilter([1], a, b)
    y *= np.minimum(1, np.linspace(0, 40, n)) * np.minimum(1, np.linspace(n / (.25 * SR), 0, n))
    return y / (np.abs(y).max() + 1e-9)


def snip(big=1.0):
    """two steel blades slide along each other and close"""
    n = int(.42 * SR)
    t = np.arange(n) / SR
    k = int(.085 * SR)
    slide = band(rng.normal(0, 1, n), 2600, 9500) * np.r_[np.linspace(0, 1, k) ** 2.2, np.zeros(n - k)] * .55
    ring = sum(np.sin(2 * np.pi * f * t + p) * a for f, a, p in ((2380, .5, 0), (3710, .4, 1), (5290, .3, 2), (7640, .16, 3))) * env(n, .0006, .045)
    clack = (band(rng.normal(0, 1, n), 700, 5200) * env(n, .0004, .010) * 1.3 + np.sin(2 * np.pi * 240 * t) * env(n, .001, .03) * .6)
    y = slide.copy()
    y[k:] += ((ring * .55 + clack) * big)[:n - k]
    return y


def rip(d, grains, up=True):
    """thread torn out of cloth: a run of small pops that speeds up, over a dry hiss, and the end whips free"""
    n = int((d + .3) * SR)
    y = np.zeros(n)
    k = max(8, int(grains))
    u = np.linspace(0, 1, k)
    at = d * (np.interp(u, .25 * u + .75 * u ** 1.9, u) if up else u)
    for i, a in enumerate(at):
        g = punch(1.25 + .9 * u[i] + rng.uniform(-.08, .08), 1.5)[:int(.035 * SR)] * (.35 + .5 * u[i]) * rng.uniform(.7, 1.1)
        j = int(a * SR)
        y[j:j + len(g)] += g[:max(0, n - j)]
    m = int(d * SR)
    sweep = rng.normal(0, 1, m)
    lo, hi = band(sweep, 700, 2200), band(sweep, 2200, 7500)
    x = np.linspace(0, 1, m)
    y[:m] += (lo * (1 - x) + hi * x) * (x ** 1.2) * .34 * np.minimum(1, (1 - x) * 30)
    w = int(.16 * SR)
    y[m:m + w] += band(rng.normal(0, 1, w), 1200, 8000) * env(w, .008, .03) * .9
    return y


def whoosh(d, lo=180, hi=1500):
    n = int(d * SR)
    x = np.linspace(0, 1, n)
    a = rng.normal(0, 1, n)
    return (band(a, lo, hi) * np.sin(np.pi * x) ** 2 + band(a, hi, hi * 3) * np.sin(np.pi * x) ** 6 * .35)


def na(f=310):
    n = int(.5 * SR)
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * k * t) * a * env(n, .001, d) for k, a, d in ((1, .5, .10), (2.0, 1, .16), (3.01, .5, .09), (4.02, .25, .05))) + band(rng.normal(0, 1, n), 1500, 6000) * env(n, .0004, .006) * .7


def ge(f=82, bend=1.35):
    n = int(.55 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f * (1 + (bend - 1) * np.minimum(t / .14, 1))) / SR) * env(n, .003, .16) + band(rng.normal(0, 1, n), 120, 600) * env(n, .001, .012) * .5


class Track:
    def __init__(self, seconds):
        self.n = int(seconds * SR)
        self.x = np.zeros((self.n + SR * 3, 2))

    def add(self, y, t, level=-20.0, pan=0.0):
        i = int(round(t * SR))
        if i < 0:
            y, i = y[-i:], 0
        y = y[:max(0, len(self.x) - i)]
        a = (pan * .7 + 1) * math.pi / 4
        self.x[i:i + len(y), 0] += y * db(level) * math.cos(a) * 1.414
        self.x[i:i + len(y), 1] += y * db(level) * math.sin(a) * 1.414


def room(x, wet=.10, size=.32):
    """a small furnished room"""
    n = int(size * 3 * SR)
    t = np.arange(n) / SR
    out = x.copy()
    for c in (0, 1):
        ir = band(rng.normal(0, 1, n), 200, 5200) * np.exp(-t / size * 4.6)
        ir[:int(.006 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum())
        out[:, c] += signal.fftconvolve(x[:, c], ir)[:len(x)] * wet
    return out


SCALES = {"major": [0, 2, 4, 7, 9], "minor": [0, 3, 5, 7, 10], "bhairavi": [0, 1, 3, 5, 7, 8, 10], "desh": [0, 2, 4, 5, 7, 9, 10]}


def bed(film, m):
    """plucked thread and a small drum. mood: tense (few low notes), still (nothing), warm (a flowing figure)"""
    tr = Track(film.duration)
    beat = 60 / m["bpm"] / 2
    moods = [(film.t(k["t"]), k["to"]) for k in m["mood"]]
    root = m.get("root", 146.83)
    r = np.random.default_rng(m.get("seed", 5))
    count = int(film.duration / beat) + 1
    fig = r.integers(0, 5, 16)
    for i in range(count):
        t = i * beat
        if t > film.duration - .2:
            break
        mood = [q for a, q in moods if a <= t + 1e-6][-1]
        bar, s = i // 8, i % 8
        if mood == "still":
            continue
        if mood == "tense":
            sc = SCALES[m.get("dark", "minor")]
            if s in (0, 3, 6):
                deg = sc[(bar + s) % 3]
                tr.add(pluck(root / 2 * 2 ** (deg / 12), 1.1, .25), t, -13, -.2)
            if s in (0, 5):
                tr.add(thump(70, .10), t, -15)
            continue
        sc = SCALES[m.get("light", "major")]
        chord = [0, 3, 1, 4][bar % 4] if len(sc) == 5 else [0, 3, 4, 2][bar % 4]
        k = chord + fig[(i + 5 * (bar % 2)) % 16]
        f = root * 2 ** ((sc[k % len(sc)] + 12 * (k // len(sc))) / 12)
        tr.add(pluck(f * (2 if s in (2, 6) else 1), 1.6, .55), t + r.uniform(-.004, .004), -14 if s % 2 == 0 else -18, .35 if s % 2 else -.3)
        if s == 0:
            tr.add(pluck(root / 2 * 2 ** (sc[chord % len(sc)] / 12), 2.4, .3), t, -11)
        if m.get("kit") == "tabla":                                    # dha ge na ti  na ke dhi na
            if s in (0, 1, 6):
                tr.add(ge(84 if s != 1 else 92), t, -12 if s == 0 else -17)
            if s in (0, 2, 4, 6, 7):
                tr.add(na(root * 2), t, -17 if s in (0, 4) else -21, .15)
            if s in (3, 5):
                tr.add(punch(1.8, .8), t, -20, .2)
        else:
            if s in (0, 4, 7):
                tr.add(thump(88 if s == 0 else 100), t, -13 if s == 0 else -18)
            if s in (2, 6):
                tr.add(punch(1.5, .9), t, -16, .25)
    end = pluck(root, 3, .4) + pluck(root * 1.5, 3, .4) * .7 + pluck(root * 2, 3, .5) * .6
    last = (int(film.t(m["end"]) / beat) + 1) * beat if "end" in m else film.duration - 1.6
    keep = int(last * SR)
    tr.x[keep:] *= np.linspace(1, 0, len(tr.x) - keep)[:, None] ** 8
    tr.add(end / np.abs(end).max(), last, -8)
    return tr.x


def main():
    film = core.Film(sys.argv[1])
    d = film.d
    v, sr = sf.read(core.ROOT / "studio/public/vo" / d.get("voice", film.id) / "vo.wav", always_2d=True)
    assert sr == SR
    n = int(film.duration * SR)
    voice = np.zeros(n)
    at = int(film.vo_at * SR)
    mono = signal.sosfiltfilt(signal.butter(2, 75, "high", fs=SR, output="sos"), v.mean(1))[:n - at]
    voice[at:at + len(mono)] = mono
    voice *= db(-20) / np.sqrt((voice[np.abs(voice) > .01] ** 2).mean())
    fx, log = Track(film.duration), []

    def hit(kind, t, y, level, pan=0.0):
        if 0 <= t < film.duration:
            fx.add(y, t, level, pan)
            log.append((round(t, 2), kind))
    for i, s in enumerate(film.shots):
        S = d["sets"][s["set"]]
        a, b = s["t0"], s["t1"]
        busy = np.zeros(int(film.duration * 30) + 60)
        for p in S.get("pieces", []):
            if "shots" in p and i not in p["shots"]:
                continue
            pan = float(np.clip(p.get("at", (0, 0))[0] / 12, -.5, .5))
            if "sew" in p:
                t0, t1 = (film.t(x) for x in p["sew"])
                word = p["make"] == "word"
                rate = p.get("leaps", 2.4) * (1 if p.get("lanes") == "one" else 2.2) if p.get("needle") else 0
                rate = max(rate, 15 if word and not p.get("lanes") == "one" else 6 if not rate else rate)
                step, t = 1 / rate, max(t0, a)
                lv = -21 if word else -27
                while t < min(t1, b):
                    k = int(t * 30)
                    if busy[k] < 2:                                    # never more than two needles in one frame
                        hit("needle", t, punch(rng.uniform(.88, 1.16) * (.9 if p.get("messy") else 1.05), 1.3 if p.get("messy") else .9), lv + rng.uniform(-2.5, 1), pan + rng.uniform(-.2, .2))
                        busy[k] += 1
                    t += step * rng.uniform(.8, 1.2) * (.8 if p.get("messy") else 1)
                if word and a <= t1 < b:
                    bad = bool(p.get("messy"))
                    hit("word lands", t1, thump(74 if bad else 104, .20 if bad else .12), -10 if bad else -14, pan * .4)
                    if bad:
                        hit("word lands", t1, punch(.6, 2), -13)
            if "pull" in p:
                t0, t1 = (film.t(x) for x in p["pull"])
                if a <= t0 < b and (p.get("pull_how") != "together" or not any(x[1] == "thread torn" and abs(x[0] - t0) < .1 for x in log)):
                    hit("thread torn", t0, rip(min(t1, b + .2) - t0, 34 * (t1 - t0)), -13, pan)
        for p in S.get("props", []):
            if p["kind"] == "shears":
                ks = [(film.t(k["t"]), k["open"]) for k in p.get("keys", []) if "open" in k]
                for (t0, o0), (t1, o1) in zip(ks, ks[1:]):
                    if a - .05 <= t1 < b and o0 - o1 > 9 and t1 - t0 < .8:
                        hit("snip", t1 - .085, snip(min(1.2, (o0 - o1) / 22)), -11 if o0 - o1 > 18 else -16, .15)
            if "cut" in p and a - .05 <= film.t(p["cut"]) < b and not any(x[1] == "thread cut" and abs(x[0] - film.t(p["cut"])) < .1 for x in log):
                for f in (196, 233, 311):
                    hit("thread cut", film.t(p["cut"]) + rng.uniform(0, .02), pluck(f, .7, .9), -19)
            for q in p.get("pluck", []):
                if a - .05 <= film.t(q) < b and not any(x[1] == "thread plucked" and abs(x[0] - film.t(q)) < .06 for x in log):
                    hit("thread plucked", film.t(q), pluck(rng.choice([147, 165, 196, 220]), .9, .8), -22)
            if "spin" in p:
                t0, t1 = max(a, film.t(p["spin"][0])), min(b, film.t(p["spin"][1]))
                if t1 > t0 and not any(x[1] == "reel turns" and abs(x[0] - t0) < .2 for x in log):
                    m = int((t1 - t0) * SR)
                    tt = np.arange(m) / SR
                    y = band(rng.normal(0, 1, m), 240, 1100) * (.55 + .45 * np.sin(2 * np.pi * 7 * tt)) * np.minimum(1, np.minimum(tt * 12, (t1 - t0 - tt) * 12))
                    hit("reel turns", t0, y, -33)
        if S.get("turn"):
            ts = [film.t(k["t"]) for k in S["turn"]]
            if a <= ts[0] < b:
                hit("cloth turns", ts[0] - .05, whoosh(ts[-1] - ts[0] + .15), -14)
                hit("hoop set down", ts[-1], thump(82, .18), -11)
    for c in d.get("sounds", []):                                      # extra cues by hand: {"t", "make", "db"}
        hit(c["make"], film.t(c["t"]), {"snip": snip, "thump": thump, "punch": punch}[c["make"]](), c.get("db", -14))
    effects = room(fx.x, .16)[:n]
    music = room(bed(film, d["music"]), .22, .5)[:n] * db(d["music"].get("db", 0)) if "music" in d else np.zeros((n, 2))
    pink = signal.lfilter([.05, -.096, .051, -.0044], [1, -2.495, 2.017, -.522], rng.normal(0, 1, (n, 2)), axis=0)
    air = band(pink[:, 0], 90, 3000)[:, None] * db(-62) / (np.std(pink) + 1e-9) * np.ones((1, 2))
    # the voice stays on top: everything else steps back while it speaks, most of all in its own range
    e = signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), np.abs(voice))
    talk = np.clip(e / (np.percentile(e, 80) + 1e-9), 0, 1)[:, None]
    mid = signal.sosfiltfilt(signal.butter(2, [600, 4200], "band", fs=SR, output="sos"), music, axis=0)
    music = (music - mid * .55 * talk) * (1 - .60 * talk)
    effects = effects * db(-2.5) * (1 - .60 * talk)
    out = voice[:, None] * np.ones((1, 2)) + effects + music + air
    fade = int(.30 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.2
    film.out.mkdir(parents=True, exist_ok=True)
    pk = np.abs(out).max()
    sf.write(film.out / "mix.wav", out / max(1, pk / .97), SR, subtype="PCM_24")
    (film.out / "sounds.json").write_text(json.dumps(log))
    lv = lambda x: 20 * math.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
    gaps = []
    for ln in sorted({w.get("line", 0) for w in film.words}):
        ws = [w for w in film.words if w.get("line", 0) == ln]
        i, j = (int((x + film.vo_at) * SR) for x in (ws[0]["start"], ws[-1]["end"]))
        gaps.append(round(lv(voice[i:j]) - lv((effects + music)[i:j].mean(1)), 1))
    kinds = {}
    for _, k in log:
        kinds[k] = kinds.get(k, 0) + 1
    print(json.dumps({"voice_above_rest_db_per_line": gaps, "voice_db": round(lv(voice), 1), "effects_db": round(lv(effects), 1), "music_db": round(lv(music), 1), "peak": round(float(pk), 2), "events": kinds}))


if __name__ == "__main__":
    main()
