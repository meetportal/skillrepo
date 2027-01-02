"""Level of a voice for every film frame, 0 to 1, for a pulse of kind "voice".

.venv/bin/python tools/voice_level.py studio/public/vo/<id> --out studio/src/v4/reel<NN>/level.json

In film.ts: import level from "./level.json"; pulse: [{ from: 0, to: level.length, every: 30, kind: "voice", level, amount: 0.07 }]
It rises at once and falls slowly, so that the orb follows the syllables and does not shiver."""
import argparse
import json
import pathlib
import subprocess

import numpy as np

p = argparse.ArgumentParser()
p.add_argument("vo", type=pathlib.Path)
p.add_argument("--out", type=pathlib.Path, required=True)
a = p.parse_args()
R = 24000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(a.vo / "vo.wav"), "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
n = R // 30
e = np.array([np.sqrt((x[i:i + n] ** 2).mean() + 1e-12) for i in range(0, len(x) - n, n)])
v = np.clip((20 * np.log10(e / np.percentile(e, 97)) + 26) / 26, 0, 1)
out, s = [], 0.0
for q in v:
    s = s + (q - s) * (.7 if q > s else .24)
    out.append(round(float(s), 3))
a.out.write_text(json.dumps(out) + "\n")
print(a.out, len(out), "frames, mean", round(float(np.mean(out)), 2))
