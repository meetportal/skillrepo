import json
import pathlib
import subprocess
import sys

import numpy as np

SR = 48000
GAPS = {2: 0.15, 8: 0.4, 9: 0.1, 14: 0.2, 19: 0.4, 20: 0.08, 22: 0.2, 26: 0.4, 27: 0.5, 28: 0.06, 39: 0.12}

folder = pathlib.Path(sys.argv[1])
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(folder / "vo.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
audio = np.frombuffer(raw, np.float32).copy()
words = json.loads((folder / "words_raw.json").read_text())
pieces, shifted, last, shift = [], [], 0, 0.0
fade = int(0.006 * SR)
for i, w in enumerate(words):
    shifted.append({"text": w["text"], "start": round(w["start"] + shift, 3), "end": round(w["end"] + shift, 3)})
    if i in GAPS and i + 1 < len(words):
        cut = int(((w["end"] + words[i + 1]["start"]) / 2) * SR)
        piece = audio[last:cut].copy()
        piece[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        if pieces:
            piece[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
        pieces += [piece, np.zeros(int(GAPS[i] * SR), np.float32)]
        last = cut
        shift += GAPS[i]
tail = audio[last:].copy()
tail[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
pieces.append(tail)
out = np.concatenate(pieces)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(folder / "vo.wav")], input=out.tobytes(), check=True)
(folder / "words.json").write_text(json.dumps(shifted, ensure_ascii=False, indent=1))
print(f"{len(out) / SR:.2f} s")
