import json
import pathlib
import subprocess

import numpy as np

SR = 48000
GAPS = {4: 0.28, 7: 0.45, 14: 0.45, 38: 0.28, 40: 0.28, 42: 0.45}

root = pathlib.Path(__file__).resolve().parent
vo_dir = root / "../../studio/public/vo/07-hinglish-paper-zine"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(vo_dir / "vo.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
audio = np.frombuffer(raw, np.float32).copy()
words = json.loads((vo_dir / "words_raw.json").read_text())
pieces, shifted, last, shift = [], [], 0, 0.0
fade = int(0.005 * SR)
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
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(vo_dir / "vo.wav")], input=out.tobytes(), check=True)
(vo_dir / "words.json").write_text(json.dumps(shifted, ensure_ascii=False, indent=1))
print(f"{len(GAPS)} pauses, {len(out) / SR:.2f} s")
