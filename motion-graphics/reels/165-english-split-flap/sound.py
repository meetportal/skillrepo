"""Sound of the picture wall: one small click for every flap at the moment it lands (over a hundred thousand), the air they push, the shutting
gate, lamps, steps, a large concrete room, and the voice on top. No samples, no music. Writes mix.wav for the finish step."""
import json
import math
import pathlib
import sys

import numpy as np
import soundfile as sf
from scipy import signal

import hall
import story
import wall_core as wc

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "tools"))
import flap_sound as fs  # noqa: E402

SR, db = fs.SR, fs.db
N = int(story.END * SR)
rng = np.random.default_rng(11)


def main():
    w, shots = story.build(), story.shots()
    r, c, k = np.nonzero(np.arange(w.t0.shape[2])[None, None] <= w.k[..., None])
    ok = k > 0
    r, c, k = r[ok], c[ok], k[ok]
    t = w.t0[r, c, k] + wc.FALL
    last = k == w.k[r, c]
    x, z = story.GX[r, c], wc.ZT - (r + .5) * wc.P
    sel = (t > 0) & (t < story.END - .02)
    t, x, z, last = t[sel], x[sel], z[sel], last[sel]
    # how close is the camera, on which side does the flap lie
    si = np.searchsorted([s["t"] for s in shots], t, side="right") - 1
    cam = np.zeros((len(t), 6))
    for i, s in enumerate(shots):
        m = si == i
        if m.any(): cam[m] = np.array([story.track([(a, [q or 0 for q in b]) for a, b in s["keys"]], v)[:6] for v in np.linspace(s["t"], s["t"] + 2, 2)]).mean(0)
    d = np.stack([x - cam[:, 0], -cam[:, 1], z - cam[:, 2]], 1)
    f = np.stack([cam[:, 3] - cam[:, 0], cam[:, 4] - cam[:, 1]], 1); f /= np.linalg.norm(f, axis=1)[:, None]
    dist = np.linalg.norm(d, axis=1)
    side = (d[:, 0] * f[:, 1] - d[:, 1] * f[:, 0]) / dist
    dens = np.histogram(t, bins=int(story.END * 50), range=(0, story.END))[0]
    dens = np.convolve(dens, np.ones(5) / 5, "same")[np.minimum((t * 50).astype(int), int(story.END * 50) - 1)]
    g = 1 / (dist + 2.0) ** .8 * rng.lognormal(0, .35, len(t)) * (1 + dens / 25) ** -.30
    pan = np.clip(side * 1.3, -.85, .85)
    a = (pan + 1) * math.pi / 4
    dry = np.zeros((N, 2))
    V = 36
    var = rng.integers(0, V, len(t))
    i = (t * SR).astype(int)
    for v in range(V):
        y = fs.click(rng, .62 + .30 * v / V)
        y = signal.sosfilt(signal.butter(1, 7000, "low", fs=SR, output="sos"), y)
        m = var == v
        for ch, gg in ((0, np.cos(a)), (1, np.sin(a))):
            tr = np.zeros(N); np.add.at(tr, i[m], (g * gg)[m])
            dry[:, ch] += signal.oaconvolve(tr, y)[:N]
    dry *= .33
    # the air a wave of flaps pushes: soft low wind that follows the number of flaps
    e = np.histogram(t, bins=N // 480, range=(0, story.END))[0].astype(float)
    e = np.interp(np.arange(N), np.arange(len(e)) * 480 + 240, signal.sosfiltfilt(signal.butter(1, 4, fs=100, output="sos"), e).clip(0)) ** .5
    air = np.stack([signal.sosfilt(signal.butter(2, [70, 620], "band", fs=SR, output="sos"), rng.standard_normal(N)) for _ in range(2)], 1)
    dry += air * e[:, None] * .0105
    extra = np.zeros((N, 2))

    def put(y, at, gain):
        j = int(at * SR); y = y[:N - j]; extra[j:j + len(y)] += (y * gain)[:, None]

    n = int(1.6 * SR)
    tt = np.arange(n) / SR
    shut = story.at("filter.") + .08
    thump = np.sin(2 * math.pi * (44 * tt + 26 * .09 * (1 - np.exp(-tt / .09)))) * np.exp(-tt / .34) + .5 * fs.damped(88, .16, n) + .22 * fs.damped(141, .10, n)
    thump += .25 * signal.sosfilt(signal.butter(2, 900, "low", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-tt / .03)
    thump *= np.minimum(1, tt / .002)
    put(thump, shut, .42)
    relay = fs.click(rng, 1.6, True)
    for at, q in ((shut + .30, .10), (story.at("Before") - .15, .10), (story.at("checks.") + .1, .10), (story.at("checks.") + .5, .07)): put(relay, at, q)
    go, p0 = story.at("You", 1) - .4, 0
    for q in np.arange(go, story.END, 1 / 200):              # steps: each time a foot comes down
        p = int(story.man(q)["walk"] / math.pi + .5)
        if p > p0:
            p0 = p
            s = fs.damped(118, .022, 4800) + .5 * fs.damped(410, .008, 4800) + .35 * signal.sosfilt(signal.butter(2, 2600, "low", fs=SR, output="sos"), rng.standard_normal(4800)) * np.exp(-np.arange(4800) / SR / .006)
            put(s, q, .050)
    for at in (shut + .28, shut + .52): put(fs.damped(110, .025, 4800) + .4 * fs.damped(380, .008, 4800), at, .045)
    ir = fs.hall(2.3, rng, 3000)
    wet = dry * .34 + extra * .55
    echo = np.stack([signal.fftconvolve(wet[:, q] + .35 * wet[:, 1 - q], ir[:, q])[:N] for q in range(2)], 1)
    tone = fs.room_tone(N, {"air": .9, "hum": .12}, rng)
    board = dry + extra + echo + tone
    v = fs.voice(hall.ROOT / "studio/public/vo/165-english-split-flap/vo.wav", N, story.VO_AT)
    # the voice comes first
    low = lambda y, q: signal.sosfiltfilt(signal.butter(1, q, fs=SR, output="sos"), (y ** 2).mean(1)).clip(1e-12) ** .5  # noqa: E731
    vl, bl = low(v, 2.5), low(board, 6)
    clear, talk = 10.0, np.clip((vl - .006) / .010, 0, 1)
    keep = signal.sosfiltfilt(signal.butter(1, 6, fs=SR, output="sos"), 1 - talk * (1 - np.clip(vl * db(-clear) / bl, .08, 1))).clip(.05, 1)[:, None]
    b = board * keep
    out = v + b
    q = int(.45 * SR); out[-q:] *= np.linspace(1, 0, q)[:, None] ** 1.3
    pk = np.abs(out).max()
    if pk > .97: out *= .97 / pk
    sf.write(hall.OUT / "mix.wav", out, SR, subtype="PCM_24")
    sf.write(hall.OUT / "board.wav", board / max(1, np.abs(board).max()), SR, subtype="PCM_24")
    rms = lambda y: 20 * math.log10(np.sqrt((y ** 2).mean()) + 1e-9)  # noqa: E731
    gaps = []
    for l in sorted({q["line"] for q in story.WORDS}):
        ws = [q for q in story.WORDS if q["line"] == l]
        i0, i1 = int((ws[0]["start"] + story.VO_AT) * SR), int((ws[-1]["end"] + story.VO_AT) * SR)
        gaps.append(round(rms(v[i0:i1]) - rms(b[i0:i1]), 1))
    print(json.dumps({"clicks": len(t), "voice_over_wall_db_per_line": gaps, "voice_rms": round(rms(v), 1), "wall_rms": round(rms(b), 1)}))
    sec = [round(rms(board[j * SR // 2:(j + 1) * SR // 2]), 0) for j in range(int(story.END * 2))]
    print("wall level per half second", sec)


if __name__ == "__main__":
    main()
