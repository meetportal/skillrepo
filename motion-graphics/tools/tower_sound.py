"""The sound of a block tower film: one wooden knock for every contact the simulation solved, the floor under it, the room around it, the voice on top.
No samples, no music. The times come from the same clock as the picture (Film.hits), so sound and picture cannot drift apart."""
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
import tower_core as tc  # noqa: E402

SR = 48000
BASE = -34.5            # level (dBFS, over 20 ms) of a cube that hits a cube with 8 u/s, seen 10 u wide
# lowest tone (Hz) and its decay time (s, to 1/e) of each shape at its usual size. A plank bends: lower, and it rings on
TONE = {"cube": (1560, 0.0095), "half": (1790, 0.0085), "disc": (1850, 0.0090), "ball": (1640, 0.0100), "roof": (1360, 0.0100), "brick": (1250, 0.0110),
        "pillar": (1190, 0.0115), "arch": (960, 0.0130), "plank": (980, 0.0170), "long": (720, 0.0200)}
LUMP = ((1, 0.85), (1.38, 0.95), (1.83, 0.95), (2.36, 0.85), (3.05, 0.65), (3.80, 0.45))
BAR = ((1, 0.85), (1.62, 0.45), (2.38, 0.95), (3.30, 0.50), (4.15, 0.75), (5.90, 0.40))
# the floor: (Hz, decay s, share), how loud against the knock (dB), how much of the block's own tone stays
FLOOR = {"wood": (((84, 0.042, 0.5), (118, 0.040, 1.0), (167, 0.030, 0.8), (221, 0.022, 0.6), (345, 0.013, 0.30), (560, 0.008, 0.18)), 0.5, 0.9),
         "tile": (((310, 0.007, 0.30), (2350, 0.0045, 0.55), (3480, 0.0036, 0.8), (4900, 0.0028, 0.7), (6700, 0.0020, 0.45)), -2.0, 1.0),
         "table": (((112, 0.030, 0.8), (146, 0.027, 1.0), (181, 0.022, 0.8), (395, 0.011, 0.35), (720, 0.006, 0.18)), 1.0, 0.75)}
# the room: seconds to fade by 60 dB, how bright (Hz), how strong (dB), hum
ROOM = {"nursery-morning": ("wood", 0.38, 3400, -13, 0.0), "veranda-tiles": ("tile", 0.75, 7500, -10, 0.0), "table-night": ("table", 0.50, 1700, -13, 0.5)}


def db(x):
    return 10 ** (np.asarray(x) / 20)


def lev(x):
    return 20 * math.log10(math.sqrt(float(np.mean(np.square(x))) if np.size(x) else 0) + 1e-9)


def noise(rng, n, band, kind="band", order=2):
    x = signal.sosfilt(signal.butter(order, band, kind, fs=SR, output="sos"), rng.standard_normal(n + 2000))[2000:]
    return x / x.std()


def speed_of(h):
    """a shock that runs down a standing tower is solved as hundreds of u/s: heard, it is just a hard blow"""
    v = max(0.5, h["hit"])
    return v if v < 30 else 30 + 25 * (1 - math.exp(-(v - 30) / 60))


def loudness(h):
    """dBFS of one knock before room and voice"""
    s, w = max(h["size"], 0.1), max(h["with"], 0.1) if h["on"] == "block" else 8.0
    both = min(4.0, 2 * s * w / (s + w))                  # the lighter partner decides how much energy there is
    d = BASE + 16 * math.log10(speed_of(h) / 8) + 6 * math.log10(both) + (3 * math.log10(max(1.0, s)) if h["on"] != "block" else 8 * math.log10(max(1.0, s, w)))
    d += float(np.clip(-7 * math.log10(max(1.0, h["across"]) / 10), -5, 5)) + 3 * math.log10(min(1.0, max(0.05, abs(h["speed"]))))
    if abs(h["x"]) > 0.5:                                # outside the picture
        d -= min(12.0, 14 * (abs(h["x"]) - 0.5))
    return d - (3.5 if h["speed"] < 0 else 0)


def ring(tones, n, k, rng):
    """decaying tones, as if struck at time zero; k lowers and lengthens them (slow motion)"""
    t = np.arange(n) / SR
    return sum(a * rng.uniform(0.65, 1.25) * np.sin(2 * math.pi * f * k * t) * np.exp(-t * k ** 1.3 / tau) for f, tau, a in tones)


def body(name, shape, vol):
    """the tones of one block. The same name always gets the same voice"""
    own = np.random.default_rng(int(tc.h01("voice", name) * 2**32))
    f, tau = TONE.get(shape, TONE["cube"])
    s = (vol / float(np.prod(tc.SHAPES.get(shape, (1, 1, 1))))) ** (1 / 3)
    f, tau = f / s * own.uniform(0.92, 1.09), tau * s ** 0.8
    return [(f * r * own.uniform(0.965, 1.035), tau * r ** -0.9 * own.uniform(0.85, 1.15), a * own.uniform(0.75, 1.2)) for r, a in (BAR if shape in ("plank", "long") else LUMP)]


def knock(h, floor, rng):
    """one contact, mono, its level built in"""
    v, back = speed_of(h), h["speed"] < 0
    k = min(1.25, max(0.05, abs(h["speed"]))) ** 0.35    # slow motion: lower, longer, but still wood
    s = max(h["size"], 0.1)
    if back:
        k *= 0.88
    n = int(SR * min(0.9, (0.13 + 0.05 * s ** (1 / 3)) / k ** 1.3 + (0.12 if h["on"] != "block" or s > 4 else 0)))
    t = np.arange(n) / SR
    x = ring(body(h["block"], h["shape"], s), n, k, rng)
    if h["on"] == "block" and h["with"] > 0:             # the partner answers in its own voice
        x = x + 0.6 * ring(body(f"{h['block']}/{h['with']:.4f}", "cube", max(h["with"], 0.1)), n, k, rng)
    floor_ = FLOOR[floor]
    # wood gives a little: the harder the blow the shorter the touch, the brighter the sound
    touch = 0.00030 * min(1.6, s ** 0.2) * (v / 10) ** -0.5 / k * (0.7 if h["on"] == "floor" and floor == "tile" else 1)
    p = np.sin(np.pi * np.arange(1, max(3, int(touch * SR)) + 1) / (max(3, int(touch * SR)) + 1))
    x = signal.fftconvolve(x, p / p.sum())[:n]
    x /= math.sqrt(float((x ** 2).sum()) / (0.02 * SR))
    c = noise(rng, n, [1300 * k, min(9000, 3200 * k * (1 + v / 20))]) * np.exp(-t / (0.0011 / k)) * np.minimum(1, t / 0.0002)
    x += c * 0.9 * min(1.0, (v / 25) ** 0.5)
    if h["on"] != "block":                               # floor, or a thing of the set (taken as the floor's material)
        tones, g, own = floor_
        d = 1 + 0.22 * (tc.h01("board", *(round(q) for q in h.get("p", (0, 0)))) - 0.5)      # every spot of the floor a little different
        y = ring([(f * d, tau, a) for f, tau, a in tones], n, k ** 0.6, rng) + 0.25 * noise(rng, n, 900, "low") * np.exp(-t / 0.006)
        y *= np.minimum(1, t / (0.0012 if floor != "tile" else 0.0002))
        y /= math.sqrt(float((y ** 2).sum()) / (0.02 * SR))
        x = x * own + y * db(g + 3 * math.log10(min(9.0, max(s, 0.3))) - (6 if h["on"] == "solid" else 0))
    big = max(s, h["with"] if h["on"] == "block" else 0)
    if big > 3.5 and v > 6:                              # weight, short, so it takes no room from the rest
        f = 58 + 40 * np.exp(-t / 0.03)
        x += db(-1) * min(1.0, big / 9) * min(1, v / 25) * np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.055) * np.minimum(1, t / 0.002)
    x *= db(loudness(h))
    m = min(n // 4, 480)
    x[-m:] *= np.linspace(1, 0, m)
    return x[::-1] * np.minimum(1, t[::-1] / 0.0015) if back else x


def choose(hits):
    """Two hundred contacts in a second are not two hundred sounds: from loud to weak, a knock is kept if its neighbourhood still has room.
    -> [(time, hit)], those that fall together pulled apart by a few ms"""
    kept = []
    for h in sorted((h for h in hits if abs(h["speed"]) > 0.01), key=lambda h: -loudness(h)):
        t, g = h["t"], loudness(h)
        near = [(a, b) for a, b in kept if abs(a - t) < 0.06]
        if any(b["block"] == h["block"] for _, b in near):          # the same block again within some ms would buzz
            continue
        if any(loudness(b) - g > 15 and -0.012 < t - a < 0.045 for a, b in near):     # nobody would hear it
            continue
        top = max([loudness(b) for _, b in near], default=g)
        if len(near) >= (7 if top - g < 9 else 4) or sum(abs(a - t) < 0.0045 for a, _ in near) >= 3:
            continue
        close = sum(abs(a - t) < 0.002 for a, _ in near)
        kept.append((t + close * (0.0035 + 0.004 * tc.h01(h["block"], round(t, 4))), h))
    return sorted(kept, key=lambda k: k[0])


def low(rng):
    """an extra blow ordered by the plan: low, short, no tail of a film trailer"""
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * math.pi * np.cumsum(50 + 34 * np.exp(-t / 0.035)) / SR) * np.exp(-t / 0.11) + 0.5 * ring(((121, 0.05, 1), (242, 0.03, 0.5)), n, 1, rng)
    return (x + 0.12 * noise(rng, n, 900, "low") * np.exp(-t / 0.016)) * np.minimum(1, t / 0.0012) * db(-9)


def air(film, kept, rng):
    """the wind of a big block, from its real speed in the picture, cut off by its first strong hit -> [(start, sound, pan)]"""
    out, done = [], set()
    for t1, h in kept:
        r = film.run_at(h["t"])
        key = (r["x"][0], h["block"])
        if h["size"] < 3 or h["hit"] < 8 or h["speed"] <= 0 or key in done:
            continue
        done.add(key)
        tk, i = film.take(r["take"]), film.take(r["take"]).index(h["block"])
        ts = np.arange(max(r["x"][0], 0, h["t"] - 0.7), h["t"], 0.01)
        if len(ts) < 8:
            continue
        s = np.array([film.at(t, r)[1] for t in ts])
        v = np.array([np.linalg.norm(tk.pose(a)[0][i] - tk.pose(a - 0.004)[0][i]) / 0.004 * tk.seen(i, a - 0.004) for a in s])
        if v.max() < 5:
            continue
        n = int((h["t"] - ts[0]) * SR)
        e = np.interp(np.arange(n) / SR, ts - ts[0], (v / 20).clip(0, 1.5) ** 2 * np.linspace(0.05, 1, len(ts)) ** 1.5)
        k = abs(h["speed"]) ** 0.35
        x = noise(rng, n, [170 * k, 620 * k]) + noise(rng, n, [500 * k, 1900 * k]) * 0.5 * e
        x *= e * np.minimum(1, np.arange(n) / 2400) * np.minimum(1, np.arange(n)[::-1] / 500) * db(-46 + 5 * math.log10(h["size"]))
        out.append((ts[0], x, float(np.clip(h["x"], -0.5, 0.5))))
    return out


def echo(secs, bright, rng):
    """the room: a few near walls, then a soft tail that loses its brightness first"""
    n = int(secs * 1.1 * SR)
    t = np.arange(n) / SR
    out = []
    for _ in range(2):
        x = noise(rng, n, bright, "low", 1) * np.exp(-6.9 * t / secs) + 0.7 * noise(rng, n, bright * 1.8, "low", 1) * np.exp(-6.9 * t / (secs * 0.45))
        x = signal.sosfilt(signal.butter(2, 170, "high", fs=SR, output="sos"), x) * np.clip((t - 0.004) / 0.012, 0, 1)
        x /= math.sqrt(float((x ** 2).sum()))
        for d, a in ((0.0051, 0.30), (0.0087, 0.26), (0.0136, 0.20), (0.0192, 0.16)):
            x[int(d * rng.uniform(0.85, 1.2) * SR)] += a * rng.choice((-1, 1))
        out.append(x)
    return np.stack(out, 1)


def room_tone(n, bright, hum, level, rng):
    """air, and at night a very quiet hum. No birds: made by formula they sound like a toy"""
    t = np.arange(n) / SR
    x = np.stack([noise(rng, n, 380, "low", 1) + 0.10 * noise(rng, n, [700, bright], "band", 1) for _ in range(2)], 1)
    x *= (1 + 0.2 * np.sin(2 * math.pi * 0.09 * t + 1) + 0.1 * np.sin(2 * math.pi * 0.23 * t))[:, None]
    x += hum * sum(a * np.sin(2 * math.pi * f * t + p) for f, a, p in ((50, 0.4, 0), (100, 1.0, 1), (150, 0.2, 2), (200, 0.3, 0.4)))[:, None]
    return x / x.std() * db(level)


def voice(path, n, at):
    with tempfile.TemporaryDirectory() as td:
        f = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(f)], check=True)
        x, _ = sf.read(f)
    o, i = np.zeros((n, 2)), int(round(at * SR))
    x = x[max(0, -i):][: n - max(0, i)]
    o[max(0, i):max(0, i) + len(x)] = x
    return o


def quiet(film, sounds, n):
    """the hushes: down within 80 ms, held, back with the next sound -> gain, [(from, back)]"""
    g, spans = np.ones(n), []
    t = np.arange(n) / SR
    for h in film.spec.get("sound", {}).get("hush", []):
        a = film.when(h["at"])
        b = a + h.get("secs", 0.5)
        c = next((s for s in sounds if b - 0.03 <= s < b + 2.0), b)
        spans.append((a, c))
        g *= 1 - (1 - db(-50)) * np.clip((t - a) / 0.08, 0, 1) ** 0.5 * np.clip((c - 0.0005 - t) / 0.004, 0, 1)
    return g, spans


def duck(fx, v, words, at, clear):
    """gain that keeps the effects `clear` dB under every single word, and lets them go in the gaps between words -> gain (n)"""
    n = len(fx)
    t = np.arange(n) / SR
    W = [(max(0.0, w["start"] + at), min(n / SR, w["end"] + at)) for w in words]
    W = [(a, b) for a, b in W if b - a > 0.02]
    if not W:
        return np.ones(n)
    cut = lambda x, a, b: x[int(a * SR):int(b * SR)]  # noqa: E731
    lv = [lev(cut(v, a, b)) for a, b in W]
    lv = np.maximum(lv, np.median(lv) - 12)              # a swallowed word must not silence the room
    need = np.full(len(W), -3.0)

    def curve():
        g = np.zeros(n)
        for (a, b), d in zip(W, need):
            i, j = max(0, int((a - 0.05) * SR)), min(n, int((b + 0.16) * SR))
            u = t[i:j]
            g[i:j] = np.minimum(g[i:j], d * np.minimum(np.clip((u - a + 0.05) / 0.045, 0, 1), np.clip((b + 0.16 - u) / 0.15, 0, 1)))
        return db(g)
    for _ in range(4):
        y = fx * curve()[:, None]
        for i, (a, b) in enumerate(W):
            z = cut(y, a, b)
            m = max(1, len(z) // 2880)                   # and no single knock (60 ms) more than 10 dB above that line
            over = max(lev(z) - (lv[i] - clear), max(lev(q) for q in np.array_split(z, m)) - (lv[i] - clear + 10))
            if over > -0.1:
                need[i] -= over + 0.3
    return curve()


def build(film, say=print):
    S = film.spec.get("sound", {})
    floor, secs, bright, wet_db, hum = ROOM.get(film.place["base"], ROOM["nursery-morning"])
    floor = film.place.get("floor_sound", floor)
    if floor not in FLOOR:
        raise tc.PlanError(f"floor_sound '{floor}': one of {', '.join(FLOOR)}")
    n = int(round(film.duration * SR))
    rng = np.random.default_rng(11)
    dry, wet = np.zeros((n, 2)), np.zeros((n, 2))
    muted = [(film.when(h["at"]), film.when(h["at"]) + h.get("secs", 0.5) - 0.03) for h in S.get("hush", [])]
    kept = [k for k in choose(film.hits) if not any(a <= k[0] < b for a, b in muted)]

    def put(x, t, pan, send):
        i = int(round(t * SR))
        x, i = x[max(0, -i):], max(0, i)
        x = x[: max(0, n - i)]
        a = (float(np.clip(pan, -0.7, 0.7)) + 1) * math.pi / 4
        st = np.stack([x * math.cos(a), x * math.sin(a)], 1) * math.sqrt(2)
        dry[i:i + len(x)] += st
        wet[i:i + len(x)] += (st + 0.5 * st[:, ::-1]) * send
    for t, h in kept:
        x = knock(h, floor, rng)
        slow = -4 * math.log10(min(1.0, max(0.05, abs(h["speed"]))))
        put(x, t - (len(x) / SR if h["speed"] < 0 else 0), h["x"] * 1.3, db(wet_db + slow + float(np.clip(5 * math.log10(max(1, h["across"]) / 10), -4, 4))))
    winds = air(film, kept, rng)
    for t, x, pan in winds:
        put(x, t, pan, db(wet_db))
    extra = [(film.when(e["at"]), e) for e in S.get("hits", [])]
    for t, e in extra:
        if e.get("kind", "low") != "low":
            raise tc.PlanError(f"sound.hits: kind '{e['kind']}' is not known, only 'low'")
        put(low(rng) * db(e.get("db", 0)), t, 0, db(-14))
    ir = echo(secs, bright, rng)
    fx = (dry + np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:n] for c in range(2)], 1)) * db(S.get("gain", 0))
    fx = np.where(np.abs(fx) > 0.6, np.sign(fx) * (0.6 + 0.3 * np.tanh((np.abs(fx) - 0.6) / 0.3)), fx)      # a whole tower at once never strikes through
    fx += room_tone(n, bright, hum, S.get("room", -52), rng)
    g, spans = quiet(film, sorted([k[0] for k in kept] + [w[0] for w in winds] + [e[0] for e in extra]), n)
    fx *= g[:, None]
    clear = S.get("clear_db", 8)
    v = voice(film.vo, n, film.vo_at) if film.vo.exists() else np.zeros((n, 2))
    if film.vo.exists():
        fx *= duck(fx, v, film.words, film.vo_at, clear)[:, None]
    out = v + fx
    m = int(0.12 * SR)
    out[-m:] *= np.linspace(1, 0, m)[:, None]
    pk = float(np.abs(out).max())
    if pk > 0.97:
        out *= 0.97 / pk
    path = film.out / "mix.wav"
    sf.write(path, out, SR, subtype="PCM_24")

    # ---- the report
    T = lambda t: f"{t:.2f} s"  # noqa: E731
    say(f"{path}: {film.duration:.2f} s, floor {floor}; {len(kept)} knocks sound out of {len(film.hits)} contacts, {sum(h['speed'] < 0 for _, h in kept)} of them backwards, {len(winds)} falling block(s) with air")
    heard = lambda t, h: np.abs(fx[max(0, int((t - (0.03 if h["speed"] < 0 else 0)) * SR)):int((t + 0.03) * SR)]).max(initial=0)  # noqa: E731
    loudest = [(20 * math.log10(heard(t, h) + 1e-9), t, h) for t, h in kept]
    say("  loudest, as they stand in the mix: " + "; ".join(f"{T(t)} {h['block']} on {h['on']} {p:.0f} dB" for p, t, h in sorted(loudest, key=lambda k: -k[0])[:6]))
    say(f"  effects {lev(fx):.1f} dB rms, peak {20 * math.log10(np.abs(fx).max() + 1e-9):.1f}; mix peak {20 * math.log10(min(pk, 0.97) + 1e-9):.1f}" + (f" (turned down {20 * math.log10(pk / 0.97):.1f} dB)" if pk > 0.97 else ""))
    for a, b in spans:
        say(f"  hush {T(a)} to {T(b)}: {lev(fx[int((a + 0.1) * SR):int((b - 0.006) * SR)]):.0f} dB")
        if any(a < w["end"] + film.vo_at and w["start"] + film.vo_at < b for w in film.words):
            say("    !! somebody speaks in this hush")
    if film.vo.exists():
        bad, margins = [], []
        for w in film.words:
            i, j = max(0, int((w["start"] + film.vo_at) * SR)), int((w["end"] + film.vo_at) * SR)
            if j - i < 100 or i >= n:
                continue
            margins.append(lev(v[i:j]) - lev(fx[i:j]))
            if margins[-1] < clear:
                bad.append(f"{w['text']} {T(i / SR)} only {margins[-1]:.1f} dB")
        if margins:
            say(f"  voice {lev(v[np.abs(v).max(1) > 1e-3]):.1f} dB rms; over the effects per word: least {min(margins):.1f}, middle {np.median(margins):.1f} dB; asked for {clear}")
        else:
            say("  !! there is a voice but no words.json: nothing was ducked")
        for b in bad:
            say(f"  !! {b}")
    return path


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("python tools/tower_sound.py <id>")
    build(tc.Film(sys.argv[1]))
