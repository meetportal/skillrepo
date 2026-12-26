"""Sound of a voice-notes film, made from what happens in it: python tools/vnote_sound.py <id>  ->  out/vnote/<id>/mix.wav, sound.json

Voice in front. Under it: the place (street, gas flame), the hum of the tubes that follows their light, glass that chimes when a word forms and
clinks when a tube falls, lamps that die, cars, a blow under a verdict, air when the camera flies. Nothing is recorded, everything is computed."""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf
from scipy import signal

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import vnote_core as vc  # noqa: E402

SR = 48000
db = lambda x: 10 ** (x / 20)  # noqa: E731


def noise(n, rng, tilt=0.0):
    x = rng.normal(size=n)
    if tilt:
        X = np.fft.rfft(x)
        f = np.fft.rfftfreq(n, 1 / SR)
        X *= np.maximum(f, 25) ** (-tilt / 2)
        x = np.fft.irfft(X, n)
    return x / (x.std() + 1e-9)


def band(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def glass(rng, f0, secs=0.5, bright=1.0):
    """one struck glass tube"""
    t = np.arange(int(secs * SR)) / SR
    y = np.zeros(len(t))
    for r, a, d in ((1, 1, 9), (2.74, 0.55 * bright, 15), (5.4, 0.3 * bright, 26), (8.9, 0.14 * bright, 40)):
        f = f0 * r * (1 + 0.004 * rng.normal())
        if f < 18000:
            y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t * d)
    y[: int(0.0015 * SR)] *= np.linspace(0, 1, int(0.0015 * SR))
    return y * (0.8 + 0.2 * rng.uniform())


class Mix:
    def __init__(self, n):
        self.b = {k: np.zeros((n, 2)) for k in ("place", "tubes", "events")}
        self.n, self.log = n, []

    def put(self, bus, t, y, level, pan=0.0, what=None):
        i = int(t * SR)
        if i < 0:
            y, i = y[-i:], 0
        y = y[: max(0, self.n - i)]
        if not len(y):
            return
        a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        s = np.stack([y * np.cos(a), y * np.sin(a)], -1) * db(level) * 1.414
        self.b[bus][i:i + len(y)] += s
        if what:
            self.log.append({"t": round(t, 3), "what": what, "db": level})


def curve(ts, vs, n):
    return np.interp(np.arange(n) / SR, ts, vs)


def main():
    rid = sys.argv[1]
    spec = vc.load_spec(rid)
    so = spec.get("sound", {})
    N = int(round(spec["duration"] * SR))
    rng = np.random.default_rng(8)
    M = Mix(N)
    # ---- voice
    x, r = sf.read(vc.ROOT / "studio/public/vo" / rid / "vo.wav")
    x = x if x.ndim == 1 else x.mean(1)
    if r != SR:
        x = signal.resample_poly(x, SR, r)
    x = signal.sosfilt(signal.butter(2, 85, "high", fs=SR, output="sos"), x)
    v = np.zeros(N)
    i0 = int(spec.get("vo_at", 0) * SR)
    v[i0:i0 + len(x)] = x[: N - i0]
    pw = np.sqrt(signal.sosfiltfilt(signal.butter(1, 12, fs=SR, output="sos"), v ** 2).clip(0) + 1e-12)
    pk = np.percentile(pw[pw > db(-45)], 45)
    g = np.minimum(1, (pk / np.maximum(pw, pk)) ** 0.55)     # gentle compression, a little over 2:1
    v = v * g
    v *= db(-17) / np.sqrt((v[pw > db(-40)] ** 2).mean())
    top = signal.sosfiltfilt(signal.butter(1, 60, fs=SR, output="sos"), np.maximum.reduce([np.roll(np.abs(v), k) for k in range(-96, 97, 12)])).clip(1e-6)
    v = v * np.minimum(1, (0.42 / top) ** 0.8)               # and the sharpest peaks held, ahead of time
    talk = np.clip(signal.sosfiltfilt(signal.butter(1, 3, fs=SR, output="sos"), (pw > db(-42)).astype(float)), 0, 1)

    # ---- what the lamps do
    T = np.arange(0, spec["duration"] + 0.01, 0.02)
    lamp = [vc.lamps_at(spec, t, ["bulbs", "bulbs2", "stove", "street", "sky"]) for t in T]
    L = {k: np.array([l[k].mean() for l in lamp]) for k in lamp[0]}
    views = np.array([vc.shot_at(spec, min(spec["f_end"] - 1, int(t * 30)))["view"] for t in T])
    near = np.array([spec["views"][w].get("street", 0.5) for w in views])

    # ---- the place
    place = so.get("place", "street")
    if place == "street":
        a = noise(N, rng, 1.5)
        lo = signal.sosfilt(signal.butter(2, 420, fs=SR, output="sos"), a)
        hi = band(noise(N, rng, 0.6), 500, 2600)
        swell = 0.75 + 0.25 * np.sin(np.arange(N) / SR * 0.9) * np.sin(np.arange(N) / SR * 0.37 + 1)
        g = curve(T, (0.35 + 0.65 * L["street"]) * (0.7 + 0.6 * near), N)
        M.put("place", 0, lo * swell * g, -41, -0.25)
        M.put("place", 0, np.roll(lo, SR // 3) * swell * g, -41, 0.25)
        M.put("place", 0, hi * swell * g, -55, 0.1)
        flame = band(noise(N, rng, 0.3), 1400, 7500) * (0.8 + 0.2 * np.abs(signal.sosfilt(signal.butter(1, 14, fs=SR, output="sos"), noise(N, rng))))
        M.put("place", 0, flame * curve(T, np.minimum(L["stove"], 1.4) * (0.5 + 1.0 * np.isin(views, so.get("flame_views", ["simple", "warm"]))), N), -52, 0.35)
        bub = np.zeros(N)                                    # milk tea simmering
        t = 0.2
        while t < spec["duration"]:
            f = rng.uniform(260, 620)
            q = np.arange(int(0.05 * SR)) / SR
            y = np.sin(2 * np.pi * (f * q + 1900 * q * q)) * np.exp(-q * 70)
            k = int(t * SR)
            bub[k:k + len(y)] += y[: max(0, N - k)] * rng.uniform(0.3, 1)
            t += rng.exponential(0.045)
        M.put("place", 0, bub * curve(T, L["stove"] * (0.35 + 0.9 * np.isin(views, so.get("flame_views", ["simple", "warm"]))), N), -44, 0.3)
    elif place == "rain":
        a = band(noise(N, rng, 0.9), 300, 9000)
        dry = vc.when(spec, so["until"]) if "until" in so else 1e9     # the rain stops here
        g = curve(T, (0.7 + 0.3 * near) * np.clip(1 - (T - dry) / 0.7, 0.05, 1), N)
        M.put("place", 0, a * g, -46, -0.3)
        M.put("place", 0, np.roll(a, 9001) * g, -46, 0.3)
        t = 0.0
        while t < spec["duration"]:
            M.put("place", t, glass(rng, rng.uniform(700, 1900), 0.06, 0.4), rng.uniform(-58, -46), rng.uniform(-0.8, 0.8))
            t += rng.exponential(0.06 if t < dry else 0.8)
        t = dry + 1.6
        while t < spec["duration"] - 0.5:                    # a few birds far away once it is dry
            f0 = rng.uniform(2600, 3900)
            for i in range(rng.integers(2, 5)):
                q = np.arange(int(0.09 * SR)) / SR
                y = np.sin(2 * np.pi * (f0 * q + rng.uniform(-9000, 9000) * q * q)) * np.sin(np.pi * q / 0.09) ** 2
                M.put("place", t + 0.13 * i, y, -47, rng.uniform(-0.7, 0.7))
            t += rng.uniform(0.7, 1.5)
    else:
        M.put("place", 0, signal.sosfilt(signal.butter(2, 500, fs=SR, output="sos"), noise(N, rng, 1.4)), -50)

    # ---- hum of the tubes follows their light; a word that forms chimes
    E = np.zeros(len(T))
    ev = []
    for k, t in enumerate(T):
        shot = vc.shot_at(spec, min(spec["f_end"] - 1, int(t * 30)))
        q = vc.tubes_at(spec, t, vc.view_names(spec, shot["view"]), ev if k % 2 == 0 else None)
        if len(q["r"]):
            E[k] = (q["c"].mean(1) * np.linalg.norm(q["b"] - q["a"], axis=1)).sum()
    E = E / (np.percentile(E, 90) + 1e-9)
    tt = np.arange(N) / SR
    hum = sum(a * np.sin(2 * np.pi * f * tt + p) for f, a, p in ((100, 1, 0), (200, 0.5, 1), (300, 0.42, 2), (500, 0.22, 0.4), (700, 0.14, 1.2), (1100, 0.06, 2.2)))
    hum *= 1 + 0.12 * noise(N, rng, 1.8)
    M.put("tubes", 0, hum * curve(T, np.clip(E, 0, 1.3) ** 0.8, N), -44)
    scale = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24]
    for s in spec.get("says", []):
        if s.get("enter", "wave") == "set" or s["_at"] < 0.05:
            continue
        n = int(np.clip(vc.columns(s) / 4, 6, 16))
        bad = s.get("color") in ("red",)
        base = 1180 if not bad else 830
        lead = s["_lead"]
        for i in range(n):
            q = i / (n - 1)
            t = s["_at"] - lead * 0.75 * (1 - q)
            st = scale[int(q * (len(scale) - 1))] * (-0.5 if bad else 1)
            M.put("tubes", t, glass(rng, base * 2 ** (st / 12), 0.35, 0.7), -38 + 5 * q, np.clip((i / n - 0.5) * 1.3, -1, 1))
        M.put("tubes", s["_at"], glass(rng, base * 2 ** ((scale[-1] if not bad else -14) / 12), 0.9, 0.8), -31, 0, f"word {s['name']} stands")
        for b in s.get("bites", []):
            t = b["_at"]
            y = band(noise(int(0.09 * SR), rng), 900, 6500) * np.exp(-np.arange(int(0.09 * SR)) / SR * 48)
            M.put("events", t, y, -31, b["x"] - 0.5, f"bite of {s['name']}")
            for _ in range(5):
                M.put("events", t + rng.uniform(0, 0.09), glass(rng, rng.uniform(1500, 4200), 0.22, 1.2), rng.uniform(-37, -31), b["x"] - 0.5)
    for c in so.get("chimes", []):                           # a word made by the film's own layer rings like the others
        t0, n = vc.when(spec, c["at"]), c.get("n", 12)
        for i in range(n):
            M.put("tubes", t0 + c.get("secs", 0.4) * i / n, glass(rng, c.get("base", 1180) * 2 ** (scale[min(i, 10)] / 12), 0.6, 0.6), -36 + 5 * i / n, (-1) ** i * 0.5 * i / n, "chime" if i == 0 else None)
    seen = set()
    fell = 0
    for t, what, size, xx in sorted(ev):
        k = (round(t, 2), round(xx, 3))
        if k in seen or not 0 <= t < spec["duration"]:
            continue
        seen.add(k)
        fell += 1
        M.put("events", t, glass(rng, 1300 * (0.25 / max(0.05, size)) ** 0.5 * rng.uniform(0.85, 1.2), 0.3, 1.0), -39 + 8 * min(1, size), np.clip(xx * 2.5, -1, 1))
    M.log.append({"what": f"{fell} tubes hit the table"})

    # ---- blows, lamps, cars, phone, flights
    for h in spec.get("hits", []):
        k = h.get("kick", 0.4)
        q = np.arange(int(0.7 * SR)) / SR
        y = np.sin(2 * np.pi * (46 * q + 34 * (1 - np.exp(-q * 22)) / 22 * 6)) * np.exp(-q * 7)
        y += 0.25 * band(noise(len(q), rng), 60, 260) * np.exp(-q * 24)
        M.put("events", h["_at"], y, -27 + 9 * min(1, k), 0, "blow")
    for e in spec.get("light", []):
        if e["_at"] <= 0.05 or e.get("secs", 0.4) <= 0.01:
            continue
        now, was = vc.lamps_at(spec, e["_at"] + e.get("secs", 0.4) + 0.01, e["set"].keys()), vc.lamps_at(spec, e["_at"], e["set"].keys())
        d = sum(float(now[k].mean() - was[k].mean()) for k in e["set"])
        if e.get("how") == "fail" or d < -0.8:
            for i in range(3):
                y = band(noise(int(0.03 * SR), rng), 1500, 9000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 160)
                M.put("events", e["_at"] + 0.09 * i * rng.uniform(0.7, 1.3), y, -33 - 3 * i, 0.3 * (-1) ** i, "lamps die" if i == 0 else None)
        if "stove" in e["set"] and now["stove"].mean() - was["stove"].mean() > 0.5:
            q = np.arange(int(0.55 * SR)) / SR
            y = band(noise(len(q), rng, 1.0), 70, 1500) * (1 - np.exp(-q * 60)) * np.exp(-q * 9)
            M.put("events", e["_at"], y, -24, 0.1, "flame catches")
            M.put("events", e["_at"] - 0.05, band(noise(int(0.02 * SR), rng), 2500, 9000) * np.exp(-np.arange(int(0.02 * SR)) / SR * 220), -30, 0.1)
    for c in spec.get("cars", []):
        d = c.get("secs", 1.6)
        q = np.arange(int(d * SR)) / SR / d
        e = np.exp(-((q - 0.5) / 0.17) ** 2)
        f = 95 * (1.06 - 0.12 / (1 + np.exp(-(q - 0.5) * 22)))
        y = 0.7 * band(noise(len(q), rng, 0.8), 180, 2400) * e + 0.5 * signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * e * 0.5
        y = signal.sosfilt(signal.butter(2, 1500, fs=SR, output="sos"), y)
        a, b = c.get("track", [-9, 9])
        i = int(len(q) / 2)
        for part, pan in ((slice(0, i), -0.5 if a < b else 0.5), (slice(i, None), 0.5 if a < b else -0.5)):
            z = np.zeros(len(q))
            w = np.clip((0.5 - q) / 0.2 + 0.5, 0, 1) if part.start == 0 else np.clip((q - 0.5) / 0.2 + 0.5, 0, 1)
            z = y * w
            M.put("events", c["_at"], z, -36, pan, "something drives by" if part.start == 0 else None)
    for e in spec.get("phone", []):
        if e["kind"] == "note" and 0 <= e["_at"] < spec["duration"]:
            for i, f in enumerate((1318.5, 1975.5)):
                M.put("events", e["_at"] + 0.02 + 0.11 * i, glass(rng, f, 0.8, 0.25), -24, 0, "phone rings" if i == 0 else None)
            q = np.arange(int(0.24 * SR)) / SR
            M.put("events", e["_at"], signal.square(2 * np.pi * 148 * q) * 0.2 * np.exp(-((q - 0.12) / 0.09) ** 4), -34)
    for s in spec["shots"]:
        ts = np.arange(s["_t0"], s["_t1"], 1 / 30)
        P = np.array([vc.cam_at(spec, s, t)[0].pos for t in ts])
        sp = np.r_[0, np.linalg.norm(np.diff(P, axis=0), axis=1) * 30] if len(P) > 1 else np.zeros(1)
        if sp.max() > 0.45:
            n = int((s["_t1"] - s["_t0"]) * SR)
            e = np.interp(np.arange(n) / SR, ts - s["_t0"], np.clip(sp / 1.2, 0, 1) ** 1.3)
            y = band(noise(n, rng, 0.8), 220, 1900) * e
            M.put("events", s["_t0"], y, -33, 0, "air of the flight")

    # ---- everything steps back for the voice, more so in the range of speech
    duck = {"place": 0.55, "tubes": 0.40, "events": 0.45}
    bed = np.zeros((N, 2))
    for k, b in M.b.items():
        g = 1 - (1 - duck[k]) * talk
        mid = band(b.T, 700, 4200, 1).T
        bed += (b - 0.45 * talk[:, None] * mid) * g[:, None] * db({'place': 6, 'tubes': 7, 'events': 6}[k] + so.get('gain', {}).get(k, 0))
    # a small room for the effects
    ir = np.stack([noise(int(0.35 * SR), rng), noise(int(0.35 * SR), rng)], -1) * np.exp(-np.arange(int(0.35 * SR)) / SR * 16)[:, None]
    wet = np.stack([signal.fftconvolve(signal.sosfilt(signal.butter(1, 3800, fs=SR, output="sos"), bed[:, i]), ir[:, i])[:N] for i in range(2)], -1)
    bed = bed + wet * 0.010
    out = bed + v[:, None]
    f = int(0.10 * SR)
    out[-f:] *= np.linspace(1, 0, f)[:, None] ** 0.7
    sp = pw > db(-40)
    rep = {"voice_rms_db": round(20 * np.log10(np.sqrt((v[sp] ** 2).mean())), 1), "bed_under_voice_db": round(20 * np.log10(np.sqrt((bed[sp] ** 2).mean() + 1e-12)), 1),
           "bed_alone_db": round(20 * np.log10(np.sqrt((bed[~sp] ** 2).mean() + 1e-12)), 1), "peak_db": round(20 * np.log10(np.abs(out).max()), 1), "events": M.log}
    # the voice above everything, measured in windows of a tenth of a second where someone speaks
    h = SR // 10
    k = N // h
    vv, bb = (np.sqrt((y[: k * h].reshape(k, h, -1) ** 2).mean((1, 2)) + 1e-12) for y in (v[:, None], bed))
    s = vv > db(-32)
    m = 20 * np.log10(vv[s] / bb[s])
    rep["voice_over_bed_db"] = {"median": round(float(np.median(m)), 1), "lowest tenth": round(float(np.percentile(m, 10)), 1)}
    d = vc.OUT / rid
    d.mkdir(parents=True, exist_ok=True)
    if np.abs(out).max() > 0.98:
        out *= 0.98 / np.abs(out).max()
    sf.write(d / "mix.wav", out, SR, subtype="PCM_24")
    (d / "sound.json").write_text(json.dumps(rep, indent=1))
    print({k: v for k, v in rep.items() if k != "events"}, len(M.log), "events")


if __name__ == "__main__":
    main()
