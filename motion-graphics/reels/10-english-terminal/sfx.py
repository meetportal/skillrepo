import json
import pathlib
import wave

import numpy as np

SR = 48000
FPS = 30
root = pathlib.Path(__file__).resolve().parent
sfx_dir = root / "../../studio/public/sfx"
events = json.loads((root / "events.json").read_text())
rng = np.random.default_rng(10)


def write(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.max(np.abs(x)) or 1.0
    x = x / peak * 0.89
    data = (x * 32767).astype("<i2")
    with wave.open(str(sfx_dir / f"10-{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def env(n, attack, decay):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-5), 0, 1)
    return a * np.exp(-t / decay)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def highpass(x, cutoff):
    return x - lowpass(x, cutoff)


def bandnoise(n, lo, hi):
    return highpass(lowpass(rng.standard_normal(n), hi), lo)


def key(space=False, strength=1.0):
    n = int(SR * 0.09)
    t = np.arange(n) / SR
    pitch = rng.uniform(0.85, 1.2)
    click = bandnoise(n, 2500 * pitch, 9000) * env(n, 0.0003, 0.004)
    body = np.sin(2 * np.pi * (380 if space else 620) * pitch * t) * env(n, 0.0008, 0.018 if space else 0.011)
    thock = bandnoise(n, 120, 900) * env(n, 0.0005, 0.02 if space else 0.012)
    bottom = np.zeros(n)
    off = int(SR * rng.uniform(0.022, 0.034))
    bottom[off:] = (bandnoise(n - off, 1800, 6000) * env(n - off, 0.0002, 0.003))[: n - off] * 0.5
    return (click * 0.7 + body * (0.5 if space else 0.3) + thock * (0.9 if space else 0.6) + bottom) * strength


def track(duration_s, items):
    out = np.zeros(int(SR * duration_s))
    for frame, sound, gain in items:
        a = int(frame / FPS * SR + rng.integers(0, int(SR * 0.006)))
        b = min(len(out), a + len(sound))
        out[a:b] += sound[: b - a] * gain
    return out


def keys_track():
    items = [(k["f"], key(space=k["ch"] == " "), rng.uniform(0.75, 1.0)) for k in events["keys"]]
    items += [(f, key(strength=0.35), 0.5) for f in events["chatter"]]
    return lowpass(track(events["end"] / FPS + 1, items), 7000)


def ret():
    n = int(SR * 0.35)
    t = np.arange(n) / SR
    thunk = np.sin(2 * np.pi * (140 * np.exp(-t * 18) + 70) * t) * env(n, 0.001, 0.07)
    clack = bandnoise(n, 900, 7000) * env(n, 0.0003, 0.012)
    rattle = np.zeros(n)
    off = int(SR * 0.045)
    rattle[off:] = bandnoise(n - off, 1500, 5000) * env(n - off, 0.0003, 0.008) * 0.5
    return thunk * 1.1 + clack * 0.8 + rattle


def tone(freqs, length, decay, attack=0.002, detune=0.0):
    n = int(SR * length)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for i, f in enumerate(freqs):
        x += np.sin(2 * np.pi * f * (1 + detune * i) * t) / (i + 1)
    return x * env(n, attack, decay)


def chime():
    a = tone([1318.5, 2637, 3955], 0.9, 0.22)
    b = tone([1975.5, 3951, 5926], 0.9, 0.3)
    out = np.zeros(int(SR * 1.1))
    out[: len(a)] += a
    off = int(SR * 0.075)
    out[off : off + len(b)] += b * 0.9
    return out


def tick(freq=2600):
    n = int(SR * 0.06)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * env(n, 0.0005, 0.012) + bandnoise(n, 3000, 9000) * env(n, 0.0002, 0.003) * 0.3


def error_blip():
    n = int(SR * 0.22)
    t = np.arange(n) / SR
    f = 320 * np.exp(-t * 2.5)
    sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return lowpass(sq, 1800) * env(n, 0.002, 0.06) * 0.8


def slam(dark=True):
    n = int(SR * 1.2)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (90 * np.exp(-t * 9) + 38) * t) * env(n, 0.002, 0.35)
    hit = bandnoise(n, 200, 5000) * env(n, 0.0005, 0.05)
    if dark:
        buzz = lowpass(np.sign(np.sin(2 * np.pi * 55 * t)) + 0.5 * np.sign(np.sin(2 * np.pi * 82.5 * t)), 900) * env(n, 0.004, 0.22) * 0.35
        return sub * 1.2 + hit * 0.7 + buzz
    shimmer = tone([659.3, 987.8, 1318.5, 1975.5], 1.2, 0.45, attack=0.004)
    return sub * 0.9 + hit * 0.4 + shimmer * 0.6


def whoosh(length, lo, hi, rise=True):
    n = int(SR * length)
    t = np.arange(n) / SR
    shape = np.sin(np.pi * np.clip(t / length, 0, 1)) ** (1.6 if rise else 1.2)
    noise = rng.standard_normal(n)
    sweep = np.linspace(lo, hi, n) if rise else np.linspace(hi, lo, n)
    out = np.zeros(n)
    block = 1024
    for s in range(0, n, block):
        seg = noise[s : s + block]
        c = sweep[s]
        out[s : s + block] = highpass(lowpass(seg, c * 1.6), c * 0.5)
    return out * shape


def swell():
    n = int(SR * 0.7)
    t = np.arange(n) / SR
    w = whoosh(0.7, 400, 6000)
    pad = tone([523.3, 659.3, 784, 1046.5], 0.7, 2.0, attack=0.4)
    fade = np.clip(t / 0.55, 0, 1) ** 2
    return w * 0.6 + pad * fade * 0.5


write("keys", keys_track())
write("return", ret())
write("chime", chime())
write("tick", tick())
write("tick-hi", tick(3400))
write("error", error_blip())
write("spam", slam(True))
write("green", slam(False))
write("rack", whoosh(0.45, 300, 2200))
write("whip", whoosh(0.32, 800, 9000))
write("swell", swell())

cues = []


def add(frame, name, db, length=None):
    cue = {"t": round(frame / FPS, 3), "name": f"10-{name}", "db": db}
    if length:
        cue["len"] = length
    cues.append(cue)


add(0, "keys", -31)
for f in events["returns"]:
    add(f, "return", -14)
for f in events["errors"]:
    add(f, "error", -21)
add(events["spam"], "spam", -11)
cues.append({"t": round(events["spam"] / FPS, 3), "name": "impact", "db": -15})
add(events["green"], "green", -13)
add(events["rackIn"] - 4, "rack", -19)
add(events["rackOut"] - 2, "rack", -20)
add(events["whip"], "whip", -16)
for f in events["lines"]:
    add(f, "tick", -25)
for f in events["domains"] + events["records"]:
    add(f, "tick-hi", -24)
for f in events["panes"]:
    add(f, "tick", -24)
for k, f in enumerate(events["warm"]):
    add(f, "chime", -27 + k)
for f in events["safe"]:
    add(f, "tick-hi", -22)
for i, f in enumerate(events["summary"]):
    add(f, "tick-hi", -24 + i * 0.4)
add(events["summary"][-1] + 2, "chime", -19)
add(events["wipe"] - 2, "swell", -17)
(root / "cues.json").write_text(json.dumps(cues, indent=1))
print(len(cues), "cues")
