"""The sound of a stage film: every event of an act makes its own synthesised sound, nothing is stock. Voice on top, room below.
film.json "sound": {"gain": {"slam": 1.2}, "add": [{"at", "kind", "gain", "secs"}], "room": 1}; `clear_db`: how far everything stays under the voice (8)."""
import sys

import numpy as np
import scipy.signal as ss
import soundfile as sf

import stage_core as sc

SR = 48000
RNG = np.random.default_rng(11)
OUT = sc.ROOT / "out/stage"


def tt(secs):
    return np.arange(int(secs * SR)) / SR


def noise(secs, lo=20, hi=18000, seed=None):
    n = (np.random.default_rng(seed) if seed is not None else RNG).normal(size=int(secs * SR))
    return ss.sosfilt(ss.butter(2, [lo, min(hi, SR / 2 - 100)], "band", fs=SR, output="sos"), n)


def env(t, a, d):
    return np.minimum(t / a, 1) * np.exp(-np.maximum(t - a, 0) / d)


def modes(secs, fr, dec, amp):
    t = tt(secs)
    return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / d) for i, (f, d, a) in enumerate(zip(fr, dec, amp)))


def thump(f0, f1, secs, d):
    t = tt(secs)
    return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 26)) / SR) * env(t, 0.002, d)


def s_slam(e):
    t = tt(2.0)
    return 1.0 * thump(120, 38, 2.0, 0.30) + 0.35 * noise(2.0, 60, 900) * env(t, 0.002, 0.09) + 0.18 * noise(2.0, 900, 6000) * env(t, 0.001, 0.035) + 0.14 * modes(2.0, [211, 367, 552, 803], [0.5, 0.35, 0.25, 0.15], [1, 0.7, 0.5, 0.3])


def s_sign(e):
    a = np.zeros(int(0.7 * SR))
    for k, (at, g) in enumerate([(0.0, 0.35), (0.05, 0.3), (0.10, 0.4), (0.16, 1.0)]):
        q = modes(0.4, [640 + 60 * k, 1210, 1980], [0.05, 0.035, 0.02], [1, 0.6, 0.4]) + 0.5 * thump(190, 90, 0.4, 0.05)
        i = int(at * SR)
        a[i:i + len(q)] += g * q[:len(a) - i]
    return 0.5 * a, 0.16


def s_letter(e):
    k = 1 + 0.12 * RNG.uniform(-1, 1)
    return 0.55 * thump(170 * k, 72 * k, 0.5, 0.07) + 0.12 * modes(0.5, [420 * k, 930 * k, 1530 * k], [0.05, 0.035, 0.02], [1, 0.6, 0.4])


def s_air(secs, lo, hi, peak=0.5, seed=None):
    t = tt(secs) / secs
    n = noise(secs, lo, hi, seed)
    return n * np.sin(np.pi * np.clip(t, 0, 1) ** (np.log(0.5) / np.log(peak))) ** 2


def s_rise(e):
    return 0.22 * s_air(0.45, 300, 2600, 0.6) + 0.25 * np.pad(thump(150, 80, 0.3, 0.05), (int(0.33 * SR), 0))[:int(0.63 * SR)][:int(0.45 * SR)]


def s_pop(e):
    n = max(int(e.get("secs", 0.5) / 0.05), 3)
    a = np.zeros(int((e.get("secs", 0.5) + 0.3) * SR))
    for k in range(min(n, 12)):
        f = 420 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][k] / 12)
        q = modes(0.25, [f, 2.01 * f], [0.07, 0.03], [1, 0.3])
        i = int(k * 0.05 * SR)
        a[i:i + len(q)] += 0.13 * q[:len(a) - i]
    return a


def s_shred(e):
    t = tt(0.9)
    am = 0.5 + 0.5 * ss.square(2 * np.pi * 47 * t, 0.4)
    return 0.42 * noise(0.9, 700, 7000) * env(t, 0.02, 0.22) * (0.35 + 0.65 * am) + 0.25 * noise(0.9, 120, 500) * env(t, 0.03, 0.2) + 0.12 * ss.sawtooth(2 * np.pi * (70 + 60 * np.exp(-t * 5)) * t) * env(t, 0.03, 0.25)


def s_flood(e):
    secs = e["secs"] + 0.1
    a = np.zeros(int((secs + 0.3) * SR))
    for x in np.sort(RNG.beta(2.2, 1.6, 230)) * secs:
        q = noise(0.07, RNG.uniform(500, 1500), RNG.uniform(3000, 9000)) * env(tt(0.07), 0.002, 0.014) * RNG.uniform(0.2, 1)
        i = int(x * SR)
        a[i:i + len(q)] += 0.14 * q
    t = tt(secs + 0.3)[:len(a)]
    return a + 0.05 * noise(secs + 0.3, 200, 1800)[:len(a)] * np.clip(t / secs, 0, 1) ** 1.5 * (t < secs)


def s_trapdoor(e):
    q = 0.6 * modes(1.0, [92, 171, 263, 398], [0.25, 0.18, 0.12, 0.08], [1, 0.8, 0.6, 0.4]) + 0.4 * noise(1.0, 200, 3000) * env(tt(1.0), 0.001, 0.03)
    return q + 0.5 * np.roll(np.pad(q, (0, 0)), int(0.13 * SR)) * (tt(1.0) > 0.13)


def s_rope(e):
    t = tt(0.6)
    return 0.20 * noise(0.6, 350, 2200) * env(t, 0.05, 0.18) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t * (1 + t))) + 0.22 * modes(0.6, [110, 221], [0.12, 0.07], [1, 0.4])


def s_fall(e):
    t = tt(1.0)
    f = 820 * np.exp(-t * 1.6)
    return 0.12 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.05, 0.5) * np.clip((1.0 - t) * 6, 0, 1) + 0.16 * s_air(1.0, 250, 1500, 0.75)


def s_house(e):
    k = 1 + 0.15 * RNG.uniform(-1, 1)
    return 0.4 * thump(200 * k, 95 * k, 0.6, 0.06) + 0.10 * modes(0.6, [523 * k, 1046 * k], [0.18, 0.1], [1, 0.4])


def chord(secs, fs, a, d):
    t = tt(secs)
    return sum(np.sin(2 * np.pi * f * t + i * 1.7) * (1 + 0.15 * np.sin(2 * np.pi * (4.3 + i * 0.3) * t)) / (1 + i * 0.35) for i, f in enumerate(fs)) * np.minimum(t / a, 1) ** 1.5 * np.clip((secs - t) / d, 0, 1) ** 1.5


def s_warm(e):
    s = e["secs"] + 0.8
    return 0.035 * chord(s, [130.8, 196, 261.6, 329.6, 392], e["secs"] * 0.8, 0.8)


def s_gate(e):
    t = tt(1.9)
    return 0.05 * chord(1.9, [130.8, 196, 261.6, 392, 523.3, 659.3], 0.5, 0.9) + 0.35 * thump(110, 55, 1.9, 0.14) + 0.20 * s_air(1.9, 200, 1400, 0.55) + 0.04 * noise(1.9, 300, 700) * env(t, 0.2, 0.3) * (0.5 + 0.5 * np.sin(2 * np.pi * 19 * t))


def s_confetti(e):
    a = np.zeros(int(1.3 * SR))
    q = 0.5 * noise(0.25, 300, 5000) * env(tt(0.25), 0.002, 0.03)
    a[:len(q)] += q
    for x in RNG.uniform(0.05, 1.1, 60):
        q = noise(0.03, 4000, 12000) * env(tt(0.03), 0.001, 0.006) * 0.10
        i = int(x * SR)
        a[i:i + len(q)] += q
    return a


def crowd(kind, secs):
    """paper people: many small rustles, and a soft oh made of filtered noise"""
    a = np.zeros(int((secs + 0.6) * SR))
    n = {"jump": 34, "duck": 26, "gasp": 16}[kind]
    for x in RNG.uniform(0, secs if kind == "jump" else 0.25, int(n * (secs if kind == "jump" else 1))):
        q = noise(0.10, 700, 5000) * env(tt(0.10), 0.012, 0.022) * RNG.uniform(0.3, 1)
        i = int(x * SR)
        a[i:i + len(q)] += 0.10 * q[:len(a) - i]
    if kind != "jump":
        t = tt(0.55)
        n_ = RNG.normal(size=len(t))
        v = sum(ss.sosfilt(ss.butter(2, [f * 0.92, f * 1.08], "band", fs=SR, output="sos"), n_) * g for f, g in ((430, 1.0), (820, 0.7), (2400, 0.25)))
        a[:len(t)] += 0.30 * v * np.sin(np.pi * tt(0.55) / 0.55) ** 1.5
    return a


KINDS = {
    "slam": s_slam, "sign": s_sign, "letter": s_letter, "rise": s_rise, "pop": s_pop, "shred": s_shred, "flood": s_flood, "trapdoor": s_trapdoor, "rope": s_rope,
    "fall": s_fall, "house": s_house, "warm": s_warm, "gate": s_gate, "confetti": s_confetti,
    "topple": lambda e: 0.6 * s_letter(e), "lift": lambda e: 0.2 * s_air(0.8, 200, 1200, 0.3),
    "lid": lambda e: 0.10 * modes(0.12, [1450, 2300], [0.014, 0.01], [1, 0.6]) + 0.08 * thump(300, 160, 0.12, 0.02),
    "whoosh": lambda e: 0.45 * s_air(e.get("secs", 0.8), 180, 2400, 0.6), "riser": lambda e: 0.30 * noise(e.get("secs", 1.0), 150, 3000) * np.linspace(0, 1, int(e.get("secs", 1.0) * SR)) ** 3,
    "drum": lambda e: 0.7 * thump(140, 62, 0.8, 0.16), "hum": lambda e: 0.05 * chord(e.get("secs", 1.2), [98, 196.5, 294, 392.5], 0.08, 0.25),
    "crowd_jump": lambda e: crowd("jump", e["secs"]), "crowd_duck": lambda e: crowd("duck", e["secs"]), "crowd_gasp": lambda e: crowd("gasp", e["secs"]),
}


def main():
    f = sc.Film(sys.argv[1]).load(build=True)
    N = int(f.duration * SR)
    q = f.spec.get("sound", {})
    fx = np.zeros((N + SR * 3, 2))
    ev = f.events() + [{**e, "t": f.t(e["at"]), "gain": e.get("gain", 1.0)} for e in q.get("add", [])]
    for e in ev:
        if e["kind"] not in KINDS:
            print("no sound for", e["kind"])
            continue
        s = KINDS[e["kind"]](e)
        pre = 0.0
        if isinstance(s, tuple):
            s, pre = s
        i = max(int((e["t"] - pre) * SR), 0)
        g = e["gain"] * q.get("gain", {}).get(e["kind"], 1.0)
        pan = np.clip(e.get("pan", RNG.uniform(-0.25, 0.25) if e["kind"] in ("letter", "house") else 0), -1, 1)
        s = s[:len(fx) - i] * g
        fx[i:i + len(s), 0] += s * np.sqrt((1 - pan) / 2) * 1.414
        fx[i:i + len(s), 1] += s * np.sqrt((1 + pan) / 2) * 1.414
    # one hall for everything
    t = tt(1.3)
    wet = np.zeros_like(fx)
    for c in range(2):
        ir = np.random.default_rng(50 + c).normal(size=len(t)) * np.exp(-t / 0.26) * np.minimum(t / 0.012, 1)
        ir = ss.sosfilt(ss.butter(1, [180, 4200], "band", fs=SR, output="sos"), ir)
        ir /= np.sqrt((ir ** 2).sum())
        wet[:, c] = ss.fftconvolve(fx[:, c], ir)[:len(fx)]
    fx = (fx + 0.30 * wet)[:N]
    # room: air of a hall, soft hum of lamps
    room = np.stack([noise(f.duration + 0.1, 60, 900, 90 + c)[:N] for c in range(2)], 1) * 0.0035
    hum = 0.0022 * np.sin(2 * np.pi * 100 * np.arange(N) / SR) * np.array([f.lamp("bulbs", x) for x in np.arange(0, f.duration, 0.05)]).repeat(int(SR * 0.05))[:N] if N else 0
    room = (room + np.resize(hum, N)[:, None]) * q.get("room", 1.0)
    # voice
    v = np.zeros(N)
    if f.vo.exists():
        x, sr = sf.read(f.vo)
        x = x if x.ndim == 1 else x.mean(1)
        if sr != SR:
            x = ss.resample_poly(x, SR, sr)
        x = ss.sosfilt(ss.butter(2, 75, "high", fs=SR, output="sos"), x)
        lev = np.sqrt(ss.fftconvolve(x ** 2, np.hanning(2400) / np.hanning(2400).sum(), "same") + 1e-9)
        ref = np.percentile(lev, 90)
        x = x * np.where(lev > ref, (ref / lev) ** 0.5, 1) * np.where(lev < ref, np.clip(ref / lev, 1, 6) ** 0.28, 1)
        x *= 0.16 / np.sqrt(np.mean(x[lev > ref * 0.3] ** 2))
        i = int(f.vo_at * SR)
        x = x[:N - i]
        v[i:i + len(x)] = x
    # effects step back while somebody speaks, and always stay clear_db under the voice
    w = np.hanning(4800) / np.hanning(4800).sum()
    lv = np.sqrt(np.maximum(ss.fftconvolve(v ** 2, w, "same"), 0))
    lf = np.sqrt(np.maximum(ss.fftconvolve((fx ** 2).mean(1), w, "same"), 0)) + 1e-9
    top = np.where(lv > 0.02, np.maximum(lv, 0.05) * 10 ** (-float(q.get("clear_db", 8)) / 20), 0.20)
    top = np.minimum(top, ss.fftconvolve(top, np.hanning(5760) / np.hanning(5760).sum(), "same") * 1.6)
    g = np.minimum(1, top / lf)
    g = ss.fftconvolve(g, np.hanning(960) / np.hanning(960).sum(), "same")
    fx *= g[:, None]
    mix = fx + room + v[:, None]
    fade = np.clip((N - np.arange(N)) / (0.12 * SR), 0, 1)
    mix *= fade[:, None]
    d = OUT / f.id
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "mix.wav", mix / max(np.abs(mix).max() / 0.98, 1), SR, subtype="PCM_24")
    sp = lv > 0.05
    lf2 = np.sqrt(np.maximum(ss.fftconvolve((fx ** 2).mean(1), w, "same"), 0)) + 1e-6
    r = 20 * np.log10(lv[sp] / lf2[sp])
    print(f"{len(ev)} sounds; no voice" if not sp.any() else f"{len(ev)} sounds; voice above effects while it speaks: median {np.median(r):.1f} dB, closest 2 percent {np.percentile(r, 2):.1f} dB")


if __name__ == "__main__":
    main()
