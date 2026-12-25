"""Shorten a finished voice-over without voicing it again: keep the spans you name, set the pause after each, move the word timings along.

.venv/bin/python tools/voice_cut.py <from reel id> <to reel id> cut.json      cut.json: [[from second, to second, pause after], ...]
Spans start and end inside silences. Cuts get short fades, so no click is left."""
import json
import pathlib
import subprocess
import sys
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent / "studio/public/vo"
src, dst, plan = ROOT / sys.argv[1], ROOT / sys.argv[2], json.loads(pathlib.Path(sys.argv[3]).read_text())
rate = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src / "vo.wav"), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], check=True, capture_output=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64)
words = json.loads((src / "words.json").read_text())
out, new, at = [], [], 0.0
for a, b, pause in plan:
    part = x[round(a * rate): round(b * rate)].copy()
    k = min(round(0.012 * rate), len(part) // 2)
    part[:k] *= np.linspace(0, 1, k)
    part[-k:] *= np.linspace(1, 0, k)
    out += [part, np.zeros(round(pause * rate))]
    for q in words:
        if a <= (q["start"] + min(q["end"], q["start"] + 0.12)) / 2 < b:
            new.append({**q, "start": round(at + max(q["start"], a) - a, 3), "end": round(at + min(q["end"], b) - a, 3)})
    at += len(part) / rate + round(pause * rate) / rate
dst.mkdir(parents=True, exist_ok=True)
pcm = (np.clip(np.concatenate(out), -1, 1) * 8388607).round().astype("<i4")
with wave.open(str(dst / "vo.wav"), "wb") as w:
    w.setnchannels(1), w.setsampwidth(3), w.setframerate(rate)
    w.writeframes(pcm.view(np.uint8).reshape(-1, 4)[:, :3].tobytes())
(dst / "words.json").write_text(json.dumps(new, indent=1))
print(f"{len(words)} words, {len(x) / rate:.1f} s -> {len(new)} words, {at:.1f} s")
