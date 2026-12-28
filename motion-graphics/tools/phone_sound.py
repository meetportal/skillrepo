"""The sounds a phone on a desk makes: the motor against the wood (hard and soft), the same run backwards, the click of the side key, a sticky note, the room.

.venv/bin/python tools/phone_sound.py <reel id> --room room.mp3
Writes 16-phone-*.wav (synthesised) into studio/public/sfx. With takes from tools/sfx_gen.py tools/sfx_phone.json --out out/phone/sounds
it also writes r6-phone-*.wav, cut from those takes to the pulses the picture shows, and a room that is a morning or an evening, shot by shot."""
import argparse
import pathlib
import runpy
import subprocess
import wave

import numpy as np

SR = 48000
SFX = pathlib.Path(__file__).resolve().parent.parent / "studio/public/sfx"
rng = np.random.default_rng(16)


def band(x, lo, hi, order=4):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / (1 + (lo / np.maximum(f, 1)) ** order) ** 0.5 / (1 + (f / hi) ** order) ** 0.5, len(x))


def peak(x, hz, q, gain):
    """A resonance: the desk top, the case."""
    f = np.maximum(np.fft.rfftfreq(len(x), 1 / SR), 1)
    return np.fft.irfft(np.fft.rfft(x) * (1 + gain / (1 + (q * (f / hz - hz / f)) ** 2)), len(x))


def pulse(seconds, power):
    n = int((seconds + 0.16) * SR)
    t = np.arange(n) / SR
    spin = np.clip(t / 0.045, 0, 1) ** 0.7 * np.where(t < seconds, 1, np.exp(-(t - seconds) / 0.035))  # the weight takes time to get going and to stop
    speed = 168 * (0.62 + 0.38 * spin) * (1 + 0.012 * np.sin(2 * np.pi * 5.3 * t) + 0.01 * np.cumsum(rng.standard_normal(n)) / np.sqrt(n))
    turn = 2 * np.pi * np.cumsum(speed) / SR
    hum = np.sin(turn) + 0.55 * np.sin(2 * turn + 0.6) + 0.30 * np.sin(3 * turn + 1.9) + 0.16 * np.sin(5 * turn)
    knock = np.maximum(0, np.sin(turn + 0.8)) ** 14 * (0.75 + 0.25 * np.sin(2 * np.pi * 23 * t + 1))  # once per turn the case hits the wood
    rattle = band(rng.standard_normal(n), 900, 6200) * knock
    x = (0.34 * hum + power * 2.3 * rattle + power * 0.9 * band(knock - knock.mean(), 90, 1500)) * spin
    return peak(peak(x, 212, 5, 1.6), 640, 4, 1.1 * power)


def join(parts, gap):
    return np.concatenate([np.concatenate([p, np.zeros(int(gap * SR))]) for p in parts])


def save(name, x, level=0.7):
    x = x / np.abs(x).max() * level
    x[-400:] *= np.linspace(1, 0, 400)
    late = np.concatenate([np.zeros(11), x[:-11]])  # two microphones, a hand apart
    pcm = (np.stack([x, 0.92 * late + 0.08 * x], 1) * 32767).astype("<i2")
    with wave.open(str(SFX / f"{name}.wav"), "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes(pcm.tobytes())


TAKES = SFX.parents[2] / "out/phone/sounds"


def take(name):
    with wave.open(str(TAKES / f"{name}.wav")) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, w.getnchannels()).mean(1) / 32768


def loud(x):
    """The parts of a take where the motor really runs."""
    n = SR // 50
    level = np.array([np.sqrt(np.mean(x[i : i + n] ** 2)) for i in range(0, len(x) - n, n)])
    keep = np.repeat(level > 0.5 * np.median(level[level > 0.1 * level.max()]), n)
    return x[: len(keep)][keep]


def near(x, wet=0.16):
    """A small furnished room around a close sound."""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    tail = band(rng.standard_normal(n), 250, 4200, 2) * np.exp(-t / 0.045)
    for ms, g in ((3.1, 5.0), (7.4, 3.2), (11.9, 2.2), (19.0, 1.4)):
        tail[int(ms * SR / 1000)] += g
    tail /= np.sqrt((tail**2).sum())
    m = len(x) + n
    return np.pad(x, (0, n)) + wet * np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(tail, m), m)


def cut(source, at, seconds, attack=0.028, stop=0.05):
    """One pulse out of a long take, starting and stopping the way a motor does."""
    n = int((seconds + 0.13) * SR)
    t = np.arange(n) / SR
    x = source[int(at * (len(source) - n - 1)) :][:n].copy()
    return x * np.clip(t / attack, 0, 1) ** 0.8 * np.where(t < seconds, 1, np.exp(-(t - seconds) / stop * 2.2))


def recorded():
    """Two pulses, 11 frames apart, as in tools/phone_comp.py. A phone speaker plays little below 300 Hz, so the rattle carries it."""
    hum = [loud(take(f"16-src-vibrate-{i}")) for i in (1, 2, 3)]
    soft = [loud(take(f"16-src-vibrate-soft-{i}")) for i in (1, 2)]

    def two(source, at, power, rattle):
        out = np.zeros(int(0.9 * SR))
        for k, start in enumerate((0, 11 / 30)):
            p = cut(source / np.abs(source).max(), (at + 0.41 * k) % 1, 0.215)
            p = p + 5.0 * band(p, 700, 7000) + rattle * band(pulse(0.215, 1.0), 500, 7000)[: len(p)]
            out[int(start * SR) :][: len(p)] += p * power * (1 - 0.08 * k)
        return out

    for i, (h, at) in enumerate(((0, 0.10), (2, 0.35), (1, 0.62), (2, 0.80)), 1):
        save(f"r6-phone-buzz-{i}", near(two(hum[h], at, 1.0, 0.30)))
    for i, (h, at) in enumerate(((0, 0.15), (1, 0.45), (0, 0.70)), 1):
        save(f"r6-phone-buzz-soft-{i}", near(0.5 * two(soft[h], at, 1.0, 0.04) + 0.5 * two(hum[i % 3], at, 1.0, 0.08)), 0.5)
    save("r6-phone-back", near(cut(hum[0], 0.3, 0.17) + 4 * band(cut(hum[0], 0.3, 0.17), 700, 7000), 0.1)[::-1], 0.6)
    for name, source, level in (("lock", "16-src-lock-3", 0.6), ("note", "16-src-note-1", 0.6)):
        save(f"r6-phone-{name}", near(take(source)), level)


def rooms(film):
    """Morning or evening, whichever the shot is in; the change comes with the cut, as it does in a real edit."""
    n = int(film["END"] / 30 * SR)

    def bed(name):
        x = band(take(name), 45, 12000)
        x = x / np.sqrt(np.mean(x**2))
        k, out = SR * 2, x
        while len(out) < n:
            u = np.linspace(0, 1, k)
            out = np.concatenate([out[:-k], out[-k:] * np.sqrt(1 - u) + x[:k] * np.sqrt(u), x[k:]])
        return out[:n]

    dusk = np.zeros(film["END"] + 1)
    for s in film["SHOTS"]:
        if s.light == "five":
            dusk[s.first : s.last] = 1
        elif s.lights:
            dusk[s.first : s.last] = np.clip(1 - 1.6 * np.arange(s.last - s.first) / (s.last - s.first), 0, 1)
    d = np.convolve(np.interp(np.arange(n) / SR * 30, np.arange(len(dusk)), dusk), np.ones(960) / 960, "same").clip(0, 1)
    return (bed("16-src-room-day-1") * np.sqrt(1 - d) + 0.8 * bed("16-src-room-dusk-1") * np.sqrt(d)) * 0.06


def main():
    p = argparse.ArgumentParser()
    p.add_argument("reel")
    p.add_argument("--room", type=pathlib.Path, required=True)
    a = p.parse_args()
    film = runpy.run_path(str(SFX.parents[2] / "reels" / a.reel / "film.py"))
    hard = join([pulse(0.21, 1.0), pulse(0.23, 0.95)], 0.0)
    save("16-phone-buzz-1", hard)
    save("16-phone-buzz-2", join([pulse(0.21, 0.9), pulse(0.22, 1.0)], 0.0))
    save("16-phone-buzz-soft", join([pulse(0.17, 0.35), pulse(0.17, 0.3)], 0.02), 0.5)
    save("16-phone-back", pulse(0.16, 0.9)[::-1], 0.6)
    k = int(0.09 * SR)
    t = np.arange(k) / SR
    click = band(rng.standard_normal(k), 1200, 5200) * (np.exp(-t / 0.0022) + 0.5 * np.exp(-np.abs(t - 0.021) / 0.0016)) + 0.5 * np.sin(2 * np.pi * 320 * t) * np.exp(-t / 0.008)
    save("16-phone-lock", click, 0.6)
    n = int(film["END"] / 30 * SR)
    t = np.arange(n) / SR
    air = band(rng.standard_normal(n), 60, 900, 2) * 1.0 + band(rng.standard_normal(n), 1500, 7000, 2) * 0.10
    street = band(rng.standard_normal(n), 40, 220, 4) * (1 + 0.5 * np.sin(2 * np.pi * 0.07 * t) + 0.3 * np.sin(2 * np.pi * 0.19 * t + 2)) * 1.6
    room = air + street
    room *= 0.06 / np.sqrt(np.mean(room**2))
    if (TAKES / "16-src-vibrate-1.wav").exists():
        recorded()
        room = rooms(film)
    pcm = (np.clip(room, -1, 1) * 32767).astype("<i2")
    a.room.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "160k", str(a.room)], input=pcm.tobytes(), check=True)
    print("phone sounds and", a.room)


main()
