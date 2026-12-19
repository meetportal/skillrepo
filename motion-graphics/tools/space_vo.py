import argparse
import json
import pathlib
import subprocess

import numpy as np

SR = 48000
ENDS = (".", "?", "!", ":", "।")


def decode(path: pathlib.Path) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()



def quietest(audio: np.ndarray, end: float, start: float) -> int:
    a = int(min(end, start) * SR)
    b = int(max(end, start, end + 0.02) * SR)
    hop = int(0.005 * SR)
    best, best_rms = (a + b) // 2, float("inf")
    for i in range(a, max(a + 1, b - hop), hop):
        rms = float(np.sqrt(np.mean(audio[i:i + hop] ** 2))) if i + hop <= len(audio) else float("inf")
        if rms < best_rms:
            best, best_rms = i + hop // 2, rms
    return best

def main() -> None:
    parser = argparse.ArgumentParser(description="Insert pauses at sentence ends of a voice-over, cutting only between words, and shift the word timings")
    parser.add_argument("vo", type=pathlib.Path)
    parser.add_argument("--words", type=pathlib.Path, required=True)
    parser.add_argument("--gap", type=float, default=0.4)
    parser.add_argument("--out-vo", type=pathlib.Path, required=True)
    parser.add_argument("--out-words", type=pathlib.Path, required=True)
    args = parser.parse_args()
    audio = decode(args.vo)
    words = json.loads(args.words.read_text())
    pieces, shifted, last, shift = [], [], 0, 0.0
    for i, w in enumerate(words):
        shifted.append({"text": w["text"], "start": round(w["start"] + shift, 3), "end": round(w["end"] + shift, 3)})
        nxt = words[i + 1] if i + 1 < len(words) else None
        if nxt and w["text"].endswith(ENDS):
            cut = quietest(audio, w["end"], nxt["start"])
            piece = audio[last:cut].copy()
            fade = min(len(piece), int(0.005 * SR))
            piece[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
            if pieces:
                piece[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
            pieces.append(piece)
            pieces.append(np.zeros(int(args.gap * SR), np.float32))
            last = cut
            shift += args.gap
    tail = audio[last:].copy()
    fade = min(len(tail), int(0.005 * SR))
    tail[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
    pieces.append(tail)
    out = np.concatenate(pieces)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(args.out_vo)],
        input=out.tobytes(), check=True,
    )
    args.out_words.write_text(json.dumps(shifted, ensure_ascii=False, indent=1))
    print(f"{len(pieces) // 2} pauses, {len(out) / SR:.2f} s")


if __name__ == "__main__":
    main()
