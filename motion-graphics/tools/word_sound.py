"""The sound of a word-guess film, made from its events: nothing is played that is not seen. Writes out/word/<id>/mix.wav (and fx.wav, voice.wav).
Tiles, verdicts, bolts and tumbling come by themselves; place.py may add sounds(F) -> [(seconds, kind, dB, pan -1..1, pitch)]."""
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

import word_core as wc
from word_film import Film

SR = 48000
rng = np.random.default_rng(8)


def modes(dur, parts, noise=0.0, nd=0.01, band=(800, 8000)):
    """a struck body: [(Hz, level, seconds to fall by 60 dB), ...] and a short scrape at the start"""
    t = np.arange(int(dur * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 1)) * np.exp(-6.9 * t / d) for f, a, d in parts); a = np.minimum(1, t / 0.0006)
    if noise:
        y = y + noise * sosfilt(butter(2, band, "band", fs=SR, output="sos"), rng.standard_normal(len(t))) * np.exp(-6.9 * t / nd)
    return y * a


def sweep(dur, band, up=0.5, wob=0):
    t = np.arange(int(dur * SR)) / SR; n = sosfilt(butter(2, band, "band", fs=SR, output="sos"), rng.standard_normal(len(t))); e = np.where(t < dur * up, (t / (dur * up)) ** 2, np.exp(-5 * (t - dur * up) / (dur * (1 - up))))
    return n * e * (1 + wob * np.sin(2 * np.pi * 32 * t))


def kind(k, p=1.0):
    j = lambda f: f * p * rng.uniform(0.97, 1.03)  # noqa: E731
    if k == "land":        # a heavy tile drops on brass
        return modes(0.5, [(j(150), 1.0, .16), (j(415), .55, .10), (j(1130), .40, .07), (j(2360), .22, .05), (j(3900), .10, .03)], 0.9, .018)
    if k == "turn":        # it spins in its cradle
        return sweep(0.26, (500 * p, 3800 * p), 0.55, 0.5) * 0.7
    if k == "stop":
        return modes(0.2, [(j(700), .6, .05), (j(1900), .5, .04), (j(4200), .2, .02)], 0.6, .008)
    if k == "no":          # a dull relay and a low knock
        return modes(0.6, [(j(62), 1.0, .36), (j(118), .6, .22), (j(205), .28, .12)], 0.35, .03, (150, 1200))
    if k == "near":
        return modes(0.5, [(j(330), .5, .30), (j(349), .4, .30), (j(120), .6, .16)], 0.2, .02, (200, 2000))
    if k == "yes":         # small brass bell
        return modes(1.6, [(j(880), .8, 1.1), (880 * p * 2.01, .35, .8), (880 * p * 2.98, .22, .45), (880 * p * 4.2, .10, .25)], 0.25, .006)
    if k == "bolt":
        return modes(0.35, [(j(240), .9, .10), (j(860), .6, .08), (j(2750), .4, .09), (j(5200), .15, .05)], 0.8, .012)
    if k == "trap":
        return modes(0.3, [(j(320), .7, .08), (j(1250), .5, .09), (j(3100), .3, .06)], 0.8, .02)
    if k == "clack":       # tile on tile
        return modes(0.25, [(j(520), .8, .07), (j(1420), .55, .05), (j(2900), .3, .035), (j(190), .5, .08)], 0.6, .008)
    if k == "pop":         # a bulb dies
        return modes(0.4, [(j(2600), .3, .05), (j(90), .7, .12)], 1.0, .03, (1500, 9000))
    if k == "relay":
        return modes(0.12, [(j(1500), .5, .03), (j(3300), .4, .025)], 0.7, .006)
    if k == "latch":
        return modes(0.2, [(j(900), .5, .05), (j(2300), .5, .06), (j(5600), .2, .04)], 0.5, .008)
    if k == "paper":
        return sweep(0.22, (1800 * p, 9000), 0.35, 0.3) * 0.8
    if k == "sign":        # a big plate swings round
        return np.concatenate([sweep(0.44, (120 * p, 900 * p), 0.6, 0.6), modes(0.6, [(j(82), 1.0, .28), (j(265), .6, .16), (j(910), .3, .12)], 0.6, .03)])
    if k == "stamp":
        return modes(0.5, [(j(74), 1.0, .22), (j(160), .7, .12)], 0.8, .025, (200, 3000))
    if k == "swell":       # the hall wakes up: warm, no tune
        t = np.arange(int(2.6 * SR)) / SR; e = np.minimum(1, t / 0.5) ** 1.5 * np.exp(-np.maximum(0, t - 0.6) * 1.6); return e * sum(np.sin(2 * np.pi * f * p * t + rng.uniform(0, 6)) * a for f, a in ((110, .5), (165, .4), (220.6, .35), (277.4, .22), (330.8, .22), (440.9, .10)))
    if k == "tick":
        return modes(0.08, [(j(2100), .5, .02), (j(4700), .3, .015)], 0.4, .004)
    raise SystemExit(f'no sound called "{k}"')


def events(F):
    E = []; mid = (max((b.cols for b in F.S.boards.values()), default=5) - 1) / 2
    for b in F.S.boards.values():
        for g in b.guesses:
            end = g["until"] if g["until"] is not None else 1e9; score = 0
            for c in range(len(g["word"])):
                pan = 0.35 * (c + g["col"] - mid) / max(1, mid)
                if not g["set"] and g["land"][c] < end:
                    E.append((g["land"][c], "land", -13, pan, 1 + 0.03 * c))
                if g["rattle"] is not None:
                    E.append((g["rattle"] + 0.09 * c + 0.03, "stop", -24, pan, 0.8 + 0.06 * c))
                if g["turn"][c] is not None and g["turn"][c] < end:
                    q = g["turn"][c] + b.TURN * 0.92; m = g["marks"][c]; E += [(g["turn"][c], "turn", -25, pan, 1), (q, "stop", -21, pan, 1)]
                    if m == "yes":
                        E += [(q, "yes", -23, pan, 2 ** ([0, 2, 4, 7, 12][min(score, 4)] / 12)), (q + 0.08, "bolt", -19, pan, 1)]; score += 1
                    elif m in ("no", "near"):
                        E.append((q, m, -15 if m == "no" else -22, pan, 1))
                if g["leave"] and g["leave"][c] is not None and g["leave"][c] < end:
                    E.append((g["leave"][c], "trap", -23, pan, 1 + 0.05 * c))
        for t, v, x in getattr(b, "hits", []):
            E.append((t, "clack", -24 + min(8, 3.5 * v), np.clip(x * 0.8, -0.6, 0.6), rng.uniform(0.8, 1.2)))
    if hasattr(F.place, "sounds"):
        E += [tuple(e) + (0, 1.0)[len(e) - 3:] if len(e) < 5 else tuple(e) for e in F.place.sounds(F)]
    return sorted((e for e in E if 0 <= e[0] < F.n / 30), key=lambda e: e[0])


def main(i):
    F = Film(i, tracer=False); n = int(F.n / 30 * SR); fx = np.zeros((n + SR * 3, 2)); E = events(F)
    for t, k, db, pan, p in E:
        y = kind(k, p); y = y / np.abs(y).max() * 10 ** (db / 20); a = int(t * SR); L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); fx[a:a + len(y)] += np.stack([y * L, y * R], 1)[:len(fx) - a] * 1.41
    # the hall answers: early walls and a short tail
    t = np.arange(int(1.1 * SR)) / SR; ir = rng.standard_normal((len(t), 2)) * np.exp(-6.9 * t / 0.95)[:, None]; ir = sosfilt(butter(1, (250, 5200), "band", fs=SR, output="sos"), ir, axis=0); ir[:int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
    wet = np.stack([fftconvolve(fx[:, c], ir[:, c])[:len(fx)] for c in (0, 1)], 1); fx = fx + wet * 0.32
    # room tone follows the lamps
    r = sosfilt(butter(2, (60, 900), "band", fs=SR, output="sos"), rng.standard_normal((len(fx), 2)), axis=0); r /= r.std(); hum = np.sin(2 * np.pi * 100 * np.arange(len(fx)) / SR) + 0.4 * np.sin(2 * np.pi * 200 * np.arange(len(fx)) / SR)
    lit = np.interp(np.arange(len(fx)) / SR, np.arange(0, F.n / 30 + 3, 0.1), [F.lamps(min(x, F.n / 30 - 0.01)).get("house", 1.0) for x in np.arange(0, F.n / 30 + 3, 0.1)])
    fx = fx + r * 10 ** (-56 / 20) + (hum * lit * 10 ** (-58 / 20))[:, None]
    fx = fx[:n]; vo = np.zeros(n); p = wc.ROOT / "studio/public/vo" / i / "vo.wav"
    if p.exists():
        v, sr = sf.read(p); v = v.mean(1) if v.ndim > 1 else v; assert sr == SR; v = sosfilt(butter(2, 75, "high", fs=SR, output="sos"), v); e = np.sqrt((v[np.abs(v) > 0.02] ** 2).mean()); v = v / e * 10 ** (-17 / 20); a = int(F.vo_at * SR); vo[a:a + len(v)] = v[:n - a]
    # effects step back while the voice speaks
    env = np.sqrt(np.maximum(0, sosfilt(butter(1, 9, fs=SR, output="sos"), vo ** 2))); duck = 1 - 0.42 * np.clip(env / 0.06, 0, 1); fx *= duck[:, None]
    # one huge sound eats the headroom: hold effects under a ceiling
    lim = 10 ** (-9 / 20); fx = np.tanh(fx / lim) * lim; k = int(0.12 * SR); fx[-k:] *= np.linspace(1, 0, k)[:, None]; mix = fx + vo[:, None]
    o = wc.OUT / i; o.mkdir(parents=True, exist_ok=True); sf.write(o / "mix.wav", mix, SR, subtype="PCM_24"); sf.write(o / "fx.wav", fx, SR, subtype="PCM_24"); sf.write(o / "voice.wav", vo, SR, subtype="PCM_24")
    worst = []
    for w in F.words:
        a, b = int((w["start"] + F.vo_at) * SR), int((w["end"] + F.vo_at) * SR); d = lambda x: 10 * np.log10((x[a:b] ** 2).mean() + 1e-12); worst.append((d(vo) - d(fx.mean(1)), w["text"]))  # noqa: E731
    worst.sort(); print(f"{len(E)} sounds; voice above effects per word: least " + ", ".join(f"{q:.0f} dB at {t}" for q, t in worst[:4]) + f", middle {worst[len(worst) // 2][0]:.0f} dB" if worst else f"{len(E)} sounds")
    if worst and worst[0][0] < 6:
        print("  !! effects cover a word: lower them or move the event")


if __name__ == "__main__":
    main(sys.argv[1])
