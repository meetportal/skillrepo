"""The sound of a split-flap film: one synthesised click for every flap at the moment it lands, a clack when a row settles, a hall around it,
the voice on top. No samples, no music. Everything comes from the same solver as the picture, so sound and picture cannot drift apart."""
import argparse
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
import flap_core as fc  # noqa: E402
import mix  # noqa: E402

SR = 48000
db = lambda x: 10 ** (x / 20)  # noqa: E731


def damped(f, tau, n, ph=0.0):
    t = np.arange(n) / SR
    return np.sin(2 * math.pi * f * t + ph) * np.exp(-t / tau)


def click(rng, size=1.0, last=False):
    """a thin plastic plate hitting the pack: a contact tick, a few short plate tones, a little of the case behind it"""
    n = int(0.10 * SR)
    t = np.arange(n) / SR
    k = rng.uniform(0.93, 1.07) / size
    tick = signal.lfilter(*signal.butter(2, 2600 / (SR / 2), "high"), rng.standard_normal(n)) * np.exp(-t / rng.uniform(0.0006, 0.0011))
    x = 0.55 * tick
    for f, tau, a in ((980, 0.007, 0.35), (1720, 0.0060, 0.55), (2680, 0.0045, 0.50), (4150, 0.0030, 0.34), (6300, 0.0018, 0.20)):
        x += a * rng.uniform(0.55, 1.2) * damped(f * k * rng.uniform(0.96, 1.05), tau * rng.uniform(0.8, 1.3), n, rng.uniform(0, 6.28))
    x += 0.30 * damped(235 * k, 0.016, n)
    if last:
        x = x * 1.15 + 0.75 * damped(152 * k, 0.030, n) + 0.35 * damped(415 * k, 0.012, n)
        j = int(rng.uniform(0.048, 0.062) * SR)
        x[j:] += 0.26 * x[:-j]
    return x * np.minimum(1, t / 0.00015)


def whiff(rng):
    """the air a falling flap pushes away"""
    n = int(0.05 * SR)
    x = signal.sosfilt(signal.butter(2, [700, 3400], "band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * np.hanning(n) ** 1.5


def thump(rng):
    """the whole case takes a blow: for a verdict. Short, low, no tail of a film trailer"""
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = 47 + 34 * np.exp(-t / 0.035)
    x = 1.0 * np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13) + 0.45 * damped(118, 0.055, n) + 0.22 * damped(243, 0.03, n)
    k = signal.sosfilt(signal.butter(2, 900, "low", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.018)
    return (x + 0.5 * k) * np.minimum(1, t / 0.001)


def relay(rng):
    """a lamp switch: two small metal contacts"""
    n = int(0.09 * SR)
    x = 0.8 * damped(2150 * rng.uniform(0.94, 1.06), 0.004, n) + 0.6 * damped(870, 0.010, n) + 0.5 * damped(196, 0.022, n)
    j = int(0.011 * SR)
    x[j:] += 0.5 * damped(3100, 0.003, n - j)
    return x


def buzz(rng, up):
    """the choke of a lamp that dies (up False) or comes on"""
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    x = signal.sosfilt(signal.butter(2, [90, 1400], "band", fs=SR, output="sos"), signal.square(2 * math.pi * 100 * t, 0.2))
    e = np.exp(-t / 0.16) * (1 + 0.6 * np.sin(2 * math.pi * 23 * t)) if not up else np.minimum(1, t / 0.05) * np.exp(-t / 0.22)
    return x * e


def step(rng):
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    return signal.sosfilt(signal.butter(2, 2200, "low", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.006) + 0.7 * damped(170, 0.012, n)


def drive_by(kind, secs, rng):
    """something heavy passing: swells, moves from one side to the other"""
    n = int(secs * SR)
    t = np.arange(n) / SR
    env = np.exp(-(((t / secs) - 0.5) / 0.24) ** 2)
    lo = signal.sosfilt(signal.butter(2, [45, 260] if kind == "train" else [70, 700], "band", fs=SR, output="sos"), rng.standard_normal(n))
    x = lo / lo.std() * 0.5
    if kind == "train":                                  # wheels over the joints of the rail
        for a in np.arange(0.2, secs, 0.62):
            for d in (0, 0.13):
                i = int((a + d) * SR)
                k = damped(92, 0.05, int(0.2 * SR)) + 0.5 * damped(330, 0.012, int(0.2 * SR))
                k = k[: max(0, n - i)]
                x[i:i + len(k)] += 2.0 * k
    return x * env


def hall(seconds, rng, bright=3800):
    """echo of the place: a few early walls, then a soft tail"""
    n = int(seconds * 1.15 * SR)
    t = np.arange(n) / SR
    out = []
    for ch in range(2):
        x = rng.standard_normal(n) * np.exp(-6.9 * t / seconds)
        x = signal.sosfilt(signal.butter(1, bright, "low", fs=SR, output="sos"), x)
        x = signal.sosfilt(signal.butter(2, 180, "high", fs=SR, output="sos"), x)
        x[: int(0.024 * SR)] = 0
        x /= np.sqrt((x ** 2).sum())
        for d, a in ((0.013, 0.30), (0.021, 0.24), (0.034, 0.20), (0.047, 0.15)):
            x[int((d + rng.uniform(0, 0.004)) * SR)] += a * (1 if rng.random() < 0.5 else -1)
        out.append(x)
    return np.stack(out, 1)


def room_tone(n, R, rng, fan=None):
    t = np.arange(n) / SR
    air = np.stack([signal.sosfilt(signal.butter(1, 420, "low", fs=SR, output="sos"), rng.standard_normal(n)) for _ in range(2)], 1)
    air += 0.05 * np.stack([signal.sosfilt(signal.butter(1, [900, 5000], "band", fs=SR, output="sos"), rng.standard_normal(n)) for _ in range(2)], 1)
    air *= (1 + 0.25 * np.sin(2 * math.pi * 0.11 * t + 1))[:, None]
    hum = sum(a * np.sin(2 * math.pi * f * t + p) for f, a, p in ((50, 0.5, 0), (100, 1.0, 1), (150, 0.25, 2), (200, 0.35, 0.4)))
    x = R.get("air", 0.8) * air / air.std() * db(-54) + (R.get("hum", 0.4) * hum * db(-60))[:, None]
    if fan:
        f = fan.get("turns", 0.35) * fan.get("blades", 3)
        x += (signal.sosfilt(signal.butter(2, [120, 900], "band", fs=SR, output="sos"), rng.standard_normal(n)) * (0.5 + 0.5 * np.sin(2 * math.pi * f * t)) ** 2 * db(-46))[:, None]
    return x


def board_track(spec, sol, shots, n):
    rng = np.random.default_rng(5)
    dry, wet = np.zeros((n, 2)), np.zeros((n, 2))
    B = spec["board"]
    clicks = [click(rng) for _ in range(40)]
    lasts = [click(rng, 1.12, True) for _ in range(12)]
    airs = [whiff(rng) for _ in range(10)]
    log = []

    def seen(t):
        """the camera at a moment: near or far, left or right"""
        s = next((s for s in reversed(shots) if s["f0"] / fc.FPS <= t + 1e-6), shots[0])
        v = spec["views"][s["view"]]
        if "path" in v:
            v = fc.path_view(v, round(fc.ride(s, v, t), 2))
        k = (s["view"], v["across"], v["az"] if "az" in v else 0)
        if k not in cams:
            cams[k] = fc.Cam(v, B["cols"], B["rows"])
        return cams[k], v
    cams = {}
    # a hundred flaps at once are not a hundred times as loud
    every = np.sort([f["t1"] for m in sol["mods"].values() for f in m["flaps"]])
    crowd = lambda t: np.searchsorted(every, t + 0.03) - np.searchsorted(every, t - 0.03)  # noqa: E731
    most = 14                                             # of a crowd only so many are drawn one by one

    def put(x, t, g, pan, send):
        i = int(round(t * SR))
        if i < 0 or i >= n:
            return
        x = x[: n - i]
        a = (pan + 1) * math.pi / 4
        st = np.stack([x * math.cos(a), x * math.sin(a)], 1) * g * 1.414
        dry[i:i + len(x)] += st
        wet[i:i + len(x)] += st * send + st[:, ::-1] * send * 0.5

    for (r, c), m in sol["mods"].items():
        pitch = 0.94 + 0.13 * fc.h01("p", r, c)          # every module has its own voice
        for j, f in enumerate(m["flaps"]):
            t = f["t1"]
            if not 0 <= t < n / SR:
                continue
            log.append(round(t, 4))
            many = crowd(t)
            if many > 4 * most and rng.random() > 4 * most / many:
                continue
            cam, v = seen(t)
            p, z = cam.project(np.array([*fc.cell_centre(c, r, B["cols"], B["rows"])]).take([0, 0, 1]) * [1, 0, 1])
            u = float((p[0] - fc.W / 2) / fc.W)
            off = max(0.0, abs(u) - 0.5) + max(0.0, abs(float(p[1]) - fc.H / 2) / fc.H - 0.5)
            near = -8.0 * math.log10(v["across"] / 5) - 14 * min(off, 1.0)
            lev = -21 + near + rng.normal(0, 1.7) + (3.0 if f["last"] else 0) - 6.5 * math.log10(max(1.0, min(many, 4 * most) / 6)) + (2.0 if f.get("beat") else 0)
            send = db(-15 + 7 * math.log10(v["across"] / 5) + spec["theme"]["room"].get("echo_db", -17) + 17)
            x = lasts[rng.integers(len(lasts))] if f["last"] else clicks[rng.integers(len(clicks))]
            k = pitch * rng.uniform(0.97, 1.03)
            x = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
            put(x, t, db(lev), float(np.clip(u * 1.5, -0.85, 0.85)), send)
            if v["across"] < 5:
                put(airs[rng.integers(len(airs))], t - 0.052, db(lev - 13), float(np.clip(u * 1.5, -0.85, 0.85)), 0)
    for h in sol["holds"]:                               # the whole row comes to rest: the case answers
        if h["run"] > 0 and 0 < h["at"] < n / SR - 0.4:
            _, v = seen(h["at"])
            m = int(0.22 * SR)
            x = 0.8 * damped(96, 0.045, m) + 0.5 * damped(188, 0.030, m) + 0.18 * damped(530, 0.012, m)
            put(x, h["at"], db(-17 - 8 * math.log10(v["across"] / 5)), 0, db(-9))
    beat = spec.get("beat")
    if beat:                                             # flaps that fall together on the grid strike the case together: the pulse
        G = 60 / beat["bpm"] / beat.get("grid", 4)
        when_ = {}
        for h in sol["holds"]:
            if h["run"] > 0 and fc.when(spec, beat.get("from", 0)) <= h["at"] <= fc.when(spec, beat.get("to", 1e9)):
                for q in h["cells"]:
                    for f in sol["mods"][q]["flaps"]:
                        if h["start"] - 0.01 <= f["t0"] and f["t1"] <= h["at"] + 0.01:
                            k = (h["id"], round((h["at"] - f["t1"]) / G * 2))
                            when_.setdefault(k, [h["at"] - k[1] * G / 2, 0])[1] += 1
        for (_, j), (t, c) in when_.items():
            if c < 2 or not 0 < t < n / SR - 0.3:
                continue
            m = int(0.18 * SR)
            strong = 0 if j % 8 == 0 else -4 if j % 4 == 0 else -8 if j % 2 == 0 else -13
            f0 = 132 if j % 8 == 0 else 176 if j % 4 == 0 else 236
            put(damped(f0, 0.035, m) + 0.45 * damped(f0 * 2.7, 0.012, m) + 0.2 * damped(1450, 0.004, m), t, db(-15 + strong + 3 * math.log10(min(c, 40))), 0.25 * (-1) ** j, db(-10))
    for e in spec.get("hits", []):
        t = fc.when(spec, e["at"])
        g = db(e.get("db", 0))
        if e["kind"] == "low":
            put(thump(rng), t, g * db(-12), 0, db(-14))
        elif e["kind"] == "lamp":
            put(relay(rng), t, g * db(-14), -0.3, db(-5))
            put(buzz(rng, False), t + 0.02, g * db(-36), -0.3, db(-12))
        elif e["kind"] == "lift":
            for j, d in enumerate((0, 0.13, 0.22, 0.40)):
                put(relay(rng), t + d, g * db(-16 - j), (-0.5, 0.4, -0.1, 0.6)[j], db(-4))
            put(buzz(rng, True), t + 0.05, g * db(-38), 0, db(-12))
    for e in spec.get("people", []):                     # heels on stone, far below everything else
        t0, d = fc.when(spec, e["at"]), 1 if e.get("way", "right") == "right" else -1
        for j, t in enumerate(np.arange(0.1, e["secs"], 0.52)):
            p = t / e["secs"]
            put(step(rng), t0 + t, db(-33 + 6 * math.sin(math.pi * p)), d * (2 * p - 1) * 0.8, db(-3))
    for e in spec.get("movers", []):
        kind = e.get("sound", "train" if "train" in e["name"] or "coach" in e["name"] else "plane" if "plane" in e["name"] else None)
        if kind:
            i = int(fc.when(spec, e["at"]) * SR)
            x = drive_by(kind, e["secs"], rng)
            i0 = max(0, i)
            x = x[i0 - i: i0 - i + n - i0]
            pan = np.linspace(-0.7, 0.7, len(x)) * (-1 if e.get("pan") == "left" else 1)
            a = (pan + 1) * math.pi / 4
            st = np.stack([x * np.cos(a), x * np.sin(a)], 1) * db(-25 + e.get("db", 0))
            dry[i0:i0 + len(x)] += st
            wet[i0:i0 + len(x)] += st * 0.25
    for m in sol["mods"].values():                       # the flap that sticks: a dry tick where it catches
        for f in m["flaps"]:
            if f["hold"]:
                put(clicks[3] * 0.6, f["t0"] + 0.085, db(-24), 0, db(-14))
    return dry, wet, sorted(log)


def voice(path, n, at):
    with tempfile.TemporaryDirectory() as td:
        out = pathlib.Path(td) / "v.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-af", f"aresample=48000,aformat=channel_layouts=stereo,{mix.VOICE_CHAIN}", "-c:a", "pcm_f32le", str(out)], check=True)
        x, _ = sf.read(out)
    o = np.zeros((n, 2))
    i = int(at * SR)
    x = x[: n - i]
    o[i:i + len(x)] = x
    return o


def ramp_gain(n, spans, depth, fade=0.07):
    g = np.ones(n)
    t = np.arange(n) / SR
    for a, b in spans:
        k = np.clip((t - a) / fade, 0, 1) * np.clip((b - t) / 0.03, 0, 1)
        g *= 1 - (1 - db(depth)) * k
    return g


def main():
    ap = argparse.ArgumentParser(description="Sound of a split-flap film from its landing times")
    ap.add_argument("id")
    a = ap.parse_args()
    spec = fc.load_spec(a.id)
    sol = fc.solve(spec)
    shots = fc.shots(spec, sol)
    n = int(spec["duration"] * SR)
    rng = np.random.default_rng(9)
    R = spec["theme"]["room"]
    dry, wet, log = board_track(spec, sol, shots, n)
    ir = hall(R.get("echo", 1.4), rng)
    echo = np.stack([signal.fftconvolve(wet[:, c], ir[:, c])[:n] for c in range(2)], 1)
    tone = room_tone(n, R, rng, spec["theme"].get("fan"))
    if spec.get("rain"):                                 # a quiet bed of rain on a roof
        r = spec["rain"]
        x = np.stack([signal.sosfilt(signal.butter(2, [900, 7000], "band", fs=SR, output="sos"), rng.standard_normal(n)) for _ in range(2)], 1)
        t = np.arange(n) / SR
        k = np.clip((t - fc.when(spec, r.get("from", -9))) / 1.0, 0, 1) * np.clip((fc.when(spec, r.get("until", 1e6)) - t) / 1.5 + 1, 0, 1)
        tone += x / x.std() * (db(-47) * r.get("amount", 0.5) ** 0.5 * k)[:, None]
    # the room follows the lamps: when the house goes dark its hum stops
    ts = np.arange(0, spec["duration"] + 0.1, 0.1)
    lit = np.array([float(np.mean(fc.light_at(spec, t).get("house", np.ones(3)))) for t in ts]).clip(0, 1.3)
    tone *= (0.30 + 0.70 * np.interp(np.arange(n) / SR, ts, lit))[:, None]
    spans = [(fc.when(spec, h["at"]) - h.get("secs", 0.5), fc.when(spec, h["at"])) for h in spec.get("hush", [])]
    g = ramp_gain(n, spans, -20)[:, None]
    board = (dry + echo) * db(spec.get("board_db", 0)) + tone
    pk = 0.5
    board = np.where(np.abs(board) > pk, np.sign(board) * (pk + 0.4 * np.tanh((np.abs(board) - pk) / 0.4)), board)      # a crowd of flaps never strikes through
    vo = fc.ROOT / "studio/public/vo" / a.id / "vo.wav"
    v = voice(vo, n, spec["vo_at"]) if vo.exists() else np.zeros((n, 2))
    env = signal.sosfiltfilt(signal.butter(1, 5, fs=SR, output="sos"), np.abs(v).mean(1))
    duck = db(spec.get("duck_db", -5) * np.clip(env / 0.035, 0, 1))[:, None]
    # the voice comes first: while someone speaks, even a full clatter stays `clear_db` below the words
    soft = lambda x, f: signal.sosfiltfilt(signal.butter(1, f, fs=SR, output="sos"), (x ** 2).mean(1)).clip(1e-12) ** 0.5  # noqa: E731
    vl, bl = soft(v, 2.5), soft(board * duck * g, 6)
    room = np.clip(vl * db(-spec.get("clear_db", 7)) / bl, 0.08, 1)
    speaking = np.clip((vl - 0.006) / 0.010, 0, 1)
    keep = signal.sosfiltfilt(signal.butter(1, 6, fs=SR, output="sos"), 1 - speaking * (1 - room)).clip(0.05, 1)[:, None]
    out = v + board * duck * g * keep
    fade = int(0.35 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.5
    d = fc.ROOT / "out/flap" / a.id
    d.mkdir(parents=True, exist_ok=True)
    pk = np.abs(out).max()
    if pk > 0.97:
        out *= 0.97 / pk
    sf.write(d / "mix.wav", out, SR, subtype="PCM_24")
    sf.write(d / "board.wav", board / max(1, np.abs(board).max()), SR, subtype="PCM_24")
    (d / "landings.json").write_text(json.dumps(log))
    lufs = lambda x: 20 * math.log10(np.sqrt((x ** 2).mean()) + 1e-9)  # noqa: E731
    gaps = []
    for l in sorted({w["line"] for w in spec["words"]}):
        ws = [w for w in spec["words"] if w["line"] == l]
        i, j = int((ws[0]["start"] + spec["vo_at"]) * SR), int((ws[-1]["end"] + spec["vo_at"]) * SR)
        gaps.append(round(lufs(v[i:j]) - lufs((board * duck * g * keep)[i:j]), 1))
    print(json.dumps({"voice_over_board_db_per_line": gaps, "clicks": len(log), "voice_rms_db": round(lufs(v), 1), "board_rms_db": round(lufs(board), 1), "board_peak_db": round(20 * math.log10(np.abs(board).max()), 1), "hush": spans}))


if __name__ == "__main__":
    main()
