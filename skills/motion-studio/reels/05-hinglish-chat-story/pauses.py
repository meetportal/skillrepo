import json
import pathlib
import subprocess

import numpy as np

SR = 48000
EXTRA = {15: 0.35, 21: 0.3, 43: 0.25}

root = pathlib.Path(__file__).resolve().parent
vo_dir = root / "../../studio/public/vo/05-hinglish-chat-story"
raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(vo_dir / "vo_base.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
audio = np.frombuffer(raw, np.float32).copy()
words = json.loads((vo_dir / "words_base.json").read_text())
gaps = dict(EXTRA)
pieces, shifted, last, shift = [], [], 0, 0.0
fade = int(0.005 * SR)
for i, w in enumerate(words):
    shifted.append({"text": w["text"], "start": round(w["start"] + shift, 3), "end": round(w["end"] + shift, 3)})
    if i in gaps and i + 1 < len(words):
        cut = int(((w["end"] + words[i + 1]["start"]) / 2) * SR)
        piece = audio[last:cut].copy()
        piece[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
        if pieces:
            piece[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
        pieces += [piece, np.zeros(int(gaps[i] * SR), np.float32)]
        last = cut
        shift += gaps[i]
tail = audio[last:].copy()
tail[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
pieces.append(tail)
out = np.concatenate(pieces)
subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(vo_dir / "vo.wav")], input=out.tobytes(), check=True)
(vo_dir / "words.json").write_text(json.dumps(shifted, ensure_ascii=False, indent=1))
print(f"{len(gaps)} pauses, {len(out) / SR:.2f} s")
