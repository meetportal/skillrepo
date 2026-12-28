"""A shorter cut of a voice-over that already exists: pick runs of words, set the pause after each, get vo.wav and words.json.

python3 tools/vo_recut.py <source id> <new id> 4-10:0.3 11-13:0.4 ...      (word indexes of the source's words.json, both included : pause in seconds)
"""
import json
import pathlib
import subprocess
import sys
import wave

import numpy as np

VO = pathlib.Path(__file__).resolve().parent.parent / "studio/public/vo"


def main():
    src, new, *runs = sys.argv[1:]
    words = json.loads((VO / src / "words.json").read_text())
    rate = 48000
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(VO / src / "vo.wav"), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    x = np.frombuffer(raw, np.float32) * 32767
    level = np.sqrt(np.convolve(x * x, np.ones(rate // 100) / (rate // 100), "same"))

    def quiet(a, b):
        """The quietest moment between two times, so a cut never lands on a sound."""
        a, b = max(0, int(a * rate)), min(len(x), int(b * rate))
        return a + int(np.argmin(level[a:b])) if b > a else a

    out, timed, at = [], [], 0
    for run in runs:
        span, pause = run.split(":")
        i, j = map(int, span.split("-"))
        a = quiet((words[i - 1]["end"] - .12) if i else 0, words[i]["start"] + .02) if i else 0
        b = quiet(words[j]["end"] - .06, words[j + 1]["start"] + .03) if j + 1 < len(words) else len(x)
        piece = x[a:b].copy()
        # trailing silence of the source is replaced by the pause asked for
        loud = np.flatnonzero(level[a:b] > 90)
        piece = piece[: min(len(piece), loud[-1] + int(.09 * rate))] if len(loud) else piece
        n = int(.006 * rate)
        piece[:n] *= np.linspace(0, 1, n)
        piece[-3 * n:] *= np.linspace(1, 0, 3 * n)
        for w in words[i:j + 1]:
            end = min(w["end"] - a / rate, len(piece) / rate)
            timed.append({**w, "start": round(at / rate + max(0, w["start"] - a / rate), 3), "end": round(at / rate + end, 3)})
        gap = np.zeros(int(float(pause) * rate), np.float32)
        out += [piece, gap]
        at += len(piece) + len(gap)
    y = np.concatenate(out)
    (VO / new).mkdir(parents=True, exist_ok=True)
    with wave.open(str(VO / new / "vo.wav"), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate)
        w.writeframes(y.clip(-32768, 32767).astype(np.int16).tobytes())
    (VO / new / "words.json").write_text(json.dumps(timed, indent=1, ensure_ascii=False) + "\n")
    for k, w in enumerate(timed):
        print(k, w["text"], round(w["start"] * 30), end=" | ")
    print(f"\n{len(y) / rate:.2f} s")


if __name__ == "__main__":
    main()
