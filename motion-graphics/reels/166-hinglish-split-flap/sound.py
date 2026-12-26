"""Sound of reel 166: every flap at its landing time, relays under the lamps, a buzzer and a bell in the pauses of the voice, the studio around it.
All synthesised, no music. Writes mix.wav, board.wav, landings.json."""
import json
import math
import pathlib
import sys

import numpy as np
import soundfile as sf
from scipy import signal

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path[:0] = [str(HERE), str(ROOT / "tools")]
import flap_sound as fs  # noqa: E402
import plan  # noqa: E402

SR, F, FPS = 48000, plan.F, 30
OUT = ROOT / "out/flap/166-hinglish-split-flap"
db = lambda x: 10 ** (x / 20)  # noqa: E731
N = int(plan.N / FPS * SR)
rng = np.random.default_rng(16)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))
S0 = plan.S0
# how close each shot is: level in dB, echo in dB
NEAR = {"a_hook": (-3, -11), "b_push": (-3, -11), "c_copy": (0, -14), "d_hang": (4, -19), "e_myth": (0, -13), "f_seats": (-7, -7), "g_inbox": (1, -15), "h_list": (-1, -12), "i_myth": (-2, -11),
        "j_fact": (0, -13), "k_alag": (0, -14), "l_warm": (4, -18), "m_wait": (-3, -9), "n_reply": (0, -12), "o_name": (0, -14), "p_run": (3, -16), "q_free": (0, -13), "r_end": (-2, -11)}


def put(x, t, g, pan=0.0, send=-14):
    i = int(round(t * SR))
    if i < 0 or i >= N:
        return
    x = x[:N - i]
    a = (pan + 1) * math.pi / 4
    st = np.stack([x * math.cos(a), x * math.sin(a)], 1) * db(g) * 1.414
    dry[i:i + len(x)] += st
    wet[i:i + len(x)] += (st + 0.5 * st[:, ::-1]) * db(send)


def band(n, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], "band", fs=SR, output="sos"), rng.standard_normal(n))


def slow_play(x, k):
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)


def relay(size=1.0):
    """a big switch in a lamp dimmer: two contacts and a spring"""
    n = int(0.16 * SR)
    x = 0.9 * fs.damped(210 / size, 0.018, n) + 0.5 * fs.damped(640 / size, 0.010, n) + 0.35 * fs.damped(1900, 0.005, n)
    x[:240] += 0.5 * rng.standard_normal(240) * np.exp(-np.arange(240) / 50)
    j = int(0.021 * SR)
    x[j:] += 0.45 * x[:-j]
    return x


def thump():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * math.pi * (52 * t + 1.1 * (1 - np.exp(-t * 26)))) * np.exp(-t / 0.12) + 0.25 * fs.damped(118, 0.06, n)


def buzzer(secs):
    """the wrong answer: a mains reed in a tin box, two rough notes that disagree"""
    n = int(secs * SR)
    t = np.arange(n) / SR
    x = sum(signal.sawtooth(2 * math.pi * f * t + p, 0.42) * a for f, p, a in ((100, 0, 1.0), (106.5, 1, 0.8), (200, 2, 0.35)))
    x = signal.sosfilt(signal.butter(2, [160, 2300], "band", fs=SR, output="sos"), np.tanh(1.6 * x))
    return x * np.clip(t / 0.012, 0, 1) * np.clip((secs - t) / 0.05, 0, 1)


def bell():
    """a counter bell: inharmonic partials"""
    n = int(1.5 * SR)
    return sum(a * fs.damped(f, tau, n, p) for f, tau, a, p in ((2093, 0.42, 1.0, 0), (2101, 0.38, 0.6, 1), (4390, 0.20, 0.45, 2), (6920, 0.10, 0.25, 0.5), (1046, 0.25, 0.18, 1.5))) * np.clip(np.arange(n) / 30, 0, 1)


def squeak(secs, f0, f1):
    """a dry hinge or a seat that moves"""
    n = int(secs * SR)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * (t / secs) ** 1.5 + 26 * np.sin(2 * math.pi * 23 * t)
    x = signal.sawtooth(2 * math.pi * np.cumsum(f) / SR, 0.5) * (0.55 + 0.45 * np.sign(np.sin(2 * math.pi * 61 * t)))
    return signal.sosfilt(signal.butter(2, [500, 4200], "band", fs=SR, output="sos"), x) * np.sin(np.pi * t / secs) ** 0.7


def paper(secs, rate):
    """letters turning in the air"""
    n = int(secs * SR)
    x = np.zeros(n)
    for _ in range(int(secs * rate)):
        k = int(rng.uniform(0.015, 0.05) * SR)
        i = rng.integers(0, max(1, n - k))
        x[i:i + k] += band(k, 1500, 7500, 1) * np.hanning(k) * rng.uniform(0.3, 1)
    return x


# ---- flaps
SOL = plan.solve()
clicks = [slow_play(fs.click(rng), 0.80) for _ in range(30)]          # big flaps speak lower
lasts = [slow_play(fs.click(rng, 1.12, True), 0.74) for _ in range(10)]
airs = [fs.whiff(rng) for _ in range(8)]
log = []
for c, m in enumerate(SOL["mods"]):
    pitch = 0.95 + 0.11 * plan.h01("p", c)
    for f in m["flaps"]:
        t = f["t1"]
        if not 0 <= t < N / SR:
            continue
        near, send = NEAR[plan.shot_of(int(t * FPS + 1e-6))["id"]]
        x = lasts[rng.integers(len(lasts))] if f["last"] else clicks[rng.integers(len(clicks))]
        put(slow_play(x, pitch * rng.uniform(0.97, 1.03)), t, -17 + near + rng.normal(0, 1.2) + (4 if f["last"] else 0), (c - 2) * 0.22, send)
        put(airs[rng.integers(len(airs))], t - 0.06, -30 + near, (c - 2) * 0.22, send)
        log.append(round(t, 4))
        if f.get("stick"):                       # it hangs: the hinge ticks, then nothing
            for k in range(7):
                q = f["t0"] + 0.10 + 0.055 * k * (1 + 0.14 * k)
                if q < t - 0.12:
                    put(slow_play(clicks[k % 30], 1.35), q, -33 + near - 1.2 * k, (c - 2) * 0.22, send)
            put(squeak(0.22, 520, 700), f["t0"] + 0.10, -39 + near, (c - 2) * 0.2, send)
for l in SOL["lands"][1:]:
    near, send = NEAR[plan.shot_of(int(l["at"] * FPS + 1e-6) - 1)["id"]]
    n = int(0.24 * SR)
    put(0.8 * fs.damped(82, 0.05, n) + 0.5 * fs.damped(164, 0.034, n) + 0.16 * fs.damped(470, 0.014, n), l["at"], -15 + near, 0, send)

# ---- light and verdicts
T = lambda f: f / FPS  # noqa: E731
for a in (F["myth1"], F["myth2"]):
    put(thump(), T(a) + 0.005, -12, 0, -16)
    for k in range(3):
        put(relay(1.15), T(a) + 0.02 + 0.045 * k, -17 - 2 * k, (-0.5, 0.5, 0)[k], -10)
put(buzzer(0.44), T(F["myth1"]) + 0.52, -21, 0, -12)
put(buzzer(0.26), T(F["myth2"]) + 0.55, -22, 0, -12)
put(buzzer(0.26), T(F["myth2"]) + 0.86, -23, 0, -12)
for a in (F["fact"], F["reply"]):
    put(thump(), T(a) + 0.005, -13, 0, -14)
    for k in range(5):
        put(relay(0.9), T(a) + 0.01 + 0.06 * k, -18 - k, (-0.7, 0.7, -0.35, 0.35, 0)[k], -9)
put(bell(), T(F["fact"]) + 0.80, -23, 0.25, -10)
put(bell(), T(F["reply"]) + 0.36, -22, 0.25, -10)
put(bell(), T(F["reply"]) + 0.52, -22, 0.25, -10)
put(relay(1.0), T(S0["f_seats"]) + 0.08, -22, 0.3, -7)
put(relay(1.0), T(S0["m_wait"]) + 0.02, -21, -0.3, -7)
for k in range(2):                               # the domes on the desks
    a = (F["myth0"], F["fact0"])[k]
    put(relay(0.75), T(a), -22, (-0.45, 0.45)[k], -12)
for k in range(12):                              # the name, letter after letter
    put(slow_play(relay(0.6), 1.25), T(F["brand"] + 1.9 * k + 1), -27, -0.5 + k / 11, -13)

# ---- microphone, camera, seat, card, letters
for a, g in ((F["myth1"] + 2, -27), (F["myth2"] - 5, -28)):
    n = int(0.26 * SR)
    put(band(n, 250, 1500) * np.hanning(n) ** 1.3, T(a), g, -0.3, -13)
    put(squeak(0.20, 900, 640), T(a) + 0.22, g - 10, -0.4, -11)
put(squeak(0.30, 340, 430), T(S0["f_seats"]) + 0.12, -31, 0.35, -7)
for k in range(5):
    put(slow_play(relay(1.3), 0.9), T(F["myth2"] + 3) + 0.075 * k, -26 - 3 * k, 0.6, -12)
n = int(0.12 * SR)
put(band(n, 300, 2400) * np.linspace(0.2, 1, n), T(F["paise"]) + 0.28, -27, 0, -13)
put(slow_play(relay(1.4), 0.8), T(F["paise"]) + 0.55, -19, 0, -13)
put(slow_play(relay(1.4), 0.9), T(F["paise"]) + 0.72, -27, 0, -13)
L = N / SR - T(F["reply"]) - 0.3
p = paper(L, 16) * np.clip(1.25 - np.linspace(0, 1, int(L * SR)), 0.5, 1)
put(p, T(F["reply"]) + 0.3, -27, 0, -13)

# ---- the studio around it
ir = fs.hall(0.85, rng, 3000)
echo = np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:N] for c in range(2)], 1)
tone = fs.room_tone(N, {"hum": 0.8, "air": 0.8}, rng)
hush = [(T(S0["d_hang"] + 10), T(F["myth1"]) - 0.01), (T(F["reply"] - 15), T(F["reply"]) - 0.01)]
tone *= fs.ramp_gain(N, hush, -14)[:, None]
machine = dry + echo + tone
v = fs.voice(ROOT / "studio/public/vo/166-hinglish-split-flap/vo.wav", N, plan.VO_AT)
sos = lambda f: signal.butter(1, f, fs=SR, output="sos")  # noqa: E731
env = signal.sosfiltfilt(sos(5), np.abs(v).mean(1))
duck = db(-5 * np.clip(env / 0.035, 0, 1))[:, None]
soft = lambda x, f: signal.sosfiltfilt(sos(f), (x ** 2).mean(1)).clip(1e-12) ** 0.5  # noqa: E731
vl, bl = soft(v, 2.5), soft(machine * duck, 6)
room = np.clip(vl * db(-8) / bl, 0.08, 1)
speaking = np.clip((vl - 0.006) / 0.010, 0, 1)
keep = signal.sosfiltfilt(sos(6), 1 - speaking * (1 - room)).clip(0.05, 1)[:, None]
b = machine * duck * keep
out = v + b
e = int(0.30 * SR)
out[-e:] *= np.linspace(1, 0, e)[:, None] ** 1.5
pk = np.abs(out).max()
if pk > 0.97:
    out *= 0.97 / pk
OUT.mkdir(parents=True, exist_ok=True)
sf.write(OUT / "mix.wav", out, SR, subtype="PCM_24")
sf.write(OUT / "board.wav", machine / max(1, np.abs(machine).max()), SR, subtype="PCM_24")
(OUT / "landings.json").write_text(json.dumps(sorted(log)))
rms = lambda x: 20 * math.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
gaps = []
for l in sorted({w["line"] for w in plan.WORDS}):
    ws = [w for w in plan.WORDS if w["line"] == l]
    i, j = (int((x + plan.VO_AT) * SR) for x in (ws[0]["start"], ws[-1]["end"]))
    gaps.append(round(rms(v[i:j]) - rms(b[i:j]), 1))
print(json.dumps({"voice_over_machine_db_per_line": gaps, "flaps": len(log), "voice_rms": round(rms(v), 1), "machine_rms": round(rms(b), 1), "peak_before_limit": round(20 * math.log10(pk), 1)}))
