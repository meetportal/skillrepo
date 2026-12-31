"""Read a voice so that a line can speak it: loudness, three bands, voiced, pitch, onsets and word starts, small enough to commit.

.venv/bin/python tools/voice_data.py studio/public/vo/<id>            reads vo.wav and words.json, writes voice.json beside them
.venv/bin/python tools/voice_data.py studio/public/vo/<id> --who 0,1,4=a 2,3,5=b     which lines of words.json belong to which speaker
.venv/bin/python tools/voice_data.py --mix out/v4/<NN>_mix_hum.wav --out studio/src/v4/reel<NN>/voice.json     a film without a voice: its hums drive the line; two speakers: --mix a=.._hum_a.wav b=.._hum_b.wav

If words.json carries "who" in its words, that is used. 120 values a second, whole numbers 0 to 99. The film renders without the recording."""
import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfiltfilt

R, FPS, PER = 24000, 30, 4
HOP = R // (FPS * PER)
p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("folder", type=pathlib.Path, nargs="?")
p.add_argument("--mix", nargs="*", default=[], help="one wav, or one for each speaker: a=x.wav b=y.wav")
p.add_argument("--out", type=pathlib.Path)
p.add_argument("--who", nargs="*", default=[])
p.add_argument("--also", nargs="*", default=[], help="a second speaker who only hums, beside the recording: b=out/v4/<NN>_mix_hum.wav; only b before the first mix, a silent one")
p.add_argument("--floor", type=float, default=-38, help="dB under the loud parts that count as silence")
a = p.parse_args()
if not a.folder and not (a.mix and a.out):
    raise SystemExit("give a folder with vo.wav and words.json, or --mix <wav> with --out <voice.json>")
sources = {k: pathlib.Path(v) for k, v in (q.split("=", 1) if "=" in q else ("a", q) for q in a.mix)} or {"": a.folder / "vo.wav"}
for wav in sources.values():
    if not wav.exists():
        raise SystemExit(f"{wav} is missing: put the voice there, or use --mix with the file flow_sound.py wrote")


def load(wav):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], check=True, capture_output=True).stdout, np.float32).astype(float)


if len(sources) > 1:   # one file for each speaker: read each alone, then put the tracks together
    whole = None
    for who, wav in sources.items():
        part = a.out.with_name(f"_{who}.json")
        subprocess.run([sys.executable, __file__, "--mix", str(wav), "--out", str(part), "--floor", str(a.floor)], check=True, capture_output=True)
        d = json.loads(part.read_text()); part.unlink()
        whole = whole or {**d, "tracks": {}}
        whole["tracks"][who] = d["tracks"]["a"]
    a.out.write_text(json.dumps(whole, separators=(",", ":")))
    print(f"{a.out}: {whole['frames']} frames, speakers {', '.join(sources)}")
    raise SystemExit
x = load(next(iter(sources.values())))
n = int(np.ceil(len(x) / HOP / PER)) * PER
x = np.pad(x, (0, n * HOP + R - len(x)))


def level(y, win=3):
    e = np.array([np.sqrt((y[max(0, (i - win // 2) * HOP):(i + win - win // 2) * HOP] ** 2).mean() + 1e-12) for i in range(n)])
    return 20 * np.log10(e)


def scale(db, top, floor=a.floor):
    return np.clip((db - top - floor) / -floor, 0, 1) ** 1.6


band = lambda lo, hi: sosfiltfilt(butter(3, [lo, hi], "band", fs=R, output="sos"), x)
raw = level(x)
top = np.percentile(raw[raw > raw.max() - 30], 85)
tracks = {"loud": scale(raw, top)}
for name, lo, hi in (("low", 90, 500), ("mid", 500, 2200), ("high", 2600, 9000)):
    b = level(band(lo, hi))
    tracks[name] = scale(b, np.percentile(b[b > b.max() - 30], 85)) * (tracks["loud"] > .01)
# pitch by autocorrelation: 70 to 400 Hz, one value a frame, held through unvoiced sounds
pitch, voiced, last = [], [], 0.0
low = band(70, 900)
for i in range(n // PER):
    w = low[i * PER * HOP:i * PER * HOP + 960] * np.hanning(960)
    c = np.fft.irfft(np.abs(np.fft.rfft(w, 2048)) ** 2)[:R // 70]
    k = R // 400 + int(np.argmax(c[R // 400:]))
    ok = c[k] > .42 * c[0] and tracks["loud"][i * PER] > .12
    last = R / k if ok else last
    voiced.append(int(ok)), pitch.append(last)
on = np.array(pitch)[np.array(voiced, bool)] if any(voiced) else np.array([100., 200.])
lo, hi = np.percentile(on, 5), np.percentile(on, 95)
pitch = np.clip(np.log(np.maximum(pitch, 1) / lo) / max(.1, np.log(hi / lo)), 0, 1)


def starts(words):
    """The steepest rise in level near the listed time: the rule of voice_onsets.py."""
    hop = R // 100
    e = np.array([10 * np.log10((x[i:i + hop * 2] ** 2).mean() + 1e-9) for i in range(0, len(x) - 2 * hop, hop)])
    line, prev, out = None, -1, []
    for w in words:
        k, first = round(w["start"] * 100), w["line"] != line
        line = w["line"]
        a0, b0 = max(prev + 6, k - (12 if first else 6)), min(len(e) - 5, k + (26 if first else 16))
        best, i = max((e[i + 1:i + 5].mean() - e[max(0, i - 4):i + 1].mean() - abs(i - k) * .25, i) for i in range(a0, max(a0 + 1, b0)))
        prev = i if best > 6 else max(k, prev + 6)
        out.append(round(prev * FPS / 100))
    return out


words = []
if a.folder and (a.folder / "words.json").exists():
    src = json.loads((a.folder / "words.json").read_text())
    who = {int(k): q.split("=")[1] for q in a.who for k in q.split("=")[0].split(",")}
    for w, f in zip(src, starts(src)):
        words.append({"t": w["text"], "f": f, "to": max(f + 1, round(w["end"] * FPS)), "line": w["line"], "who": w.get("who") or who.get(w["line"], "a")})
speakers = sorted({w["who"] for w in words}) or ["a"]
out = {"fps": FPS, "per": PER, "frames": n // PER, "words": words, "tracks": {}}
num = lambda v: [int(round(q * 99)) for q in v]
for s in speakers:
    gate = np.ones(n)
    if len(speakers) > 1:   # each speaker hears only the lines that are theirs
        gate[:] = 0
        for ln in {w["line"] for w in words if w["who"] == s}:
            ws = [w for w in words if w["line"] == ln]
            nxt = [w["f"] for w in words if w["f"] > ws[-1]["f"] and w["line"] != ln]
            gate[max(0, (ws[0]["f"] - 2) * PER):min(n, min([ws[-1]["to"] + 8] + [q - 2 for q in nxt]) * PER)] = 1
    t = {k: num(v * gate) for k, v in tracks.items()}
    t["pitch"] = num(pitch)
    t["voiced"] = [v * int(gate[i * PER]) for i, v in enumerate(voiced)]
    e = np.convolve(tracks["loud"] * gate, np.ones(3) / 3, "same")
    hits, last = [], -99
    for i in range(6, n - 4):
        if e[i + 3] - e[i - 5] > .3 and i - last > 14:
            hits.append(round(i / PER)); last = i
    t["onsets"] = hits
    out["tracks"][s] = t
for q in a.also:   # a hummed voice next to the recorded one
    who, _, wav = q.partition("=")
    if not wav:
        out["tracks"][who] = {k: [0] * len(v) if k != "onsets" else [] for k, v in out["tracks"][speakers[0]].items()}; speakers.append(who)
        continue
    part = pathlib.Path(wav).with_suffix(".part.json")
    subprocess.run([sys.executable, __file__, "--mix", wav, "--out", str(part), "--floor", str(a.floor)], check=True, capture_output=True)
    d = json.loads(part.read_text()); part.unlink()
    out["tracks"][who] = d["tracks"]["a"]; out["frames"] = max(out["frames"], d["frames"]); speakers.append(who)
dest = a.out or a.folder / "voice.json"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print(f"{dest}: {out['frames']} frames, speakers {', '.join(speakers)}, {dest.stat().st_size // 1024} KB")
for ln in sorted({w["line"] for w in words}):
    print(f"  {ln} {next(w['who'] for w in words if w['line'] == ln)}: " + "  ".join(f"{w['t']} {w['f']}" for w in words if w["line"] == ln))
