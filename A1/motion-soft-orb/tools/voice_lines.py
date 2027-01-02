"""Build a voice track from lines already recorded for other reels, one speaker, without voicing anything again.

.venv/bin/python tools/voice_lines.py reels/<id>/voice-cut.json --out studio/public/vo/<id>
voice-cut.json: {"voice": "Brian", "lead": 0.2, "lines": [["123-english-swiss-grid", 0.0, 2.75, 0.3], ...]}   [from reel, from second, to second, pause after]
Every span is snapped to the quietest moment within 60 ms, every source is brought to the same speech level, cuts have 5 ms fades,
and pauses carry the quiet room of the recording instead of digital silence.
"tempo": 1.05 in the plan speaks a little quicker at the same pitch (0.95 to 1.07; seconds in "lines" stay those of the recording).
"frames": [2, 38, ...] gives the film frame each line starts on, for a voice that speaks on the beats; the pauses in "lines" are then not used."""
import argparse
import json
import pathlib
import subprocess
import wave

import numpy as np

p = argparse.ArgumentParser()
p.add_argument("plan", type=pathlib.Path)
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()
VO = pathlib.Path(__file__).resolve().parent.parent / "studio/public/vo"
R = 48000
plan = json.loads(a.plan.read_text())
cache = {}
TEMPO = float(plan.get("tempo", 1))
if not 0.95 <= TEMPO <= 1.07:
    raise SystemExit("tempo must lie between 0.95 and 1.07")


def load(reel):
    if reel not in cache:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(VO / reel / "vo.wav"), "-af", f"atempo={TEMPO}", "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], check=True, capture_output=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64)
        e = np.sqrt(np.convolve(x**2, np.ones(960) / 960, "same"))
        speech = e[e > 10 ** (-45 / 20)]
        cache[reel] = (x * (10 ** (-23 / 20) / np.sqrt((speech**2).mean())), [{**w, "start": w["start"] / TEMPO, "end": w["end"] / TEMPO} for w in json.loads((VO / reel / "words.json").read_text())])
    return cache[reel]


def quiet(x, t):
    k, r, n = round(t * R), round(0.06 * R), 240
    lo, hi = max(0, k - r), min(len(x) - n, k + r)
    best = min(range(lo, max(lo + 1, hi), 48), key=lambda i: float((x[i:i + n] ** 2).sum()) * (1 + abs(i - k) / r))
    return best + n // 2


out, words, at = [np.zeros(round(plan.get("lead", 0) * R))], [], plan.get("lead", 0)
starts = plan.get("frames")
if starts:
    at, out = starts[0] / 30, [np.zeros(round(starts[0] / 30 * R))]
for n, (reel, t0, t1, pause) in enumerate(plan["lines"]):
    x, ws = load(reel)
    i0, i1 = quiet(x, t0 / TEMPO), quiet(x, t1 / TEMPO)
    part = x[i0:i1].copy()
    k = round(0.005 * R)
    part[:k] *= np.linspace(0, 1, k)
    part[-k:] *= np.linspace(1, 0, k)
    for w in ws:
        mid = (w["start"] + min(w["end"], w["start"] + 0.12)) / 2
        if i0 / R <= mid < i1 / R:
            end = min(w["end"], i1 / R)
            words.append({"text": w.get("text") or w.get("word"), "start": round(at + max(0, w["start"] - i0 / R), 3), "end": round(at + end - i0 / R, 3), "line": n})
    if starts and n + 1 < len(starts):
        pause = starts[n + 1] / 30 - at - len(part) / R
        if pause < .02:
            raise SystemExit(f"line {n} is {len(part) / R * 30:.0f} frames long and has only {starts[n + 1] - at * 30:.0f} before the next one")
    out += [part, np.zeros(round(pause * R))]
    at += len(part) / R + round(pause * R) / R
y = np.concatenate(out)
rng = np.random.default_rng(3)
y += 10 ** (-78 / 20) * rng.standard_normal(len(y))
a.out.mkdir(parents=True, exist_ok=True)
pcm = (np.clip(y, -1, 1) * 8388607).round().astype("<i4")
with wave.open(str(a.out / "vo.wav"), "wb") as w:
    w.setnchannels(1), w.setsampwidth(3), w.setframerate(R)
    w.writeframes(pcm.view(np.uint8).reshape(-1, 4)[:, :3].tobytes())
(a.out / "words.json").write_text(json.dumps(words, indent=1))
print(f"{len(y) / R:.2f} s, peak {20 * np.log10(np.abs(y).max()):.1f} dB")
for n in range(len(plan["lines"])):
    l = [w for w in words if w["line"] == n]
    print(n, f'{l[0]["start"]:.2f} f{round(l[0]["start"] * 30)}', " ".join(w["text"] for w in l))
