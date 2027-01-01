"""Word starts of a voice track in film frames, taken from the waveform and not from the word list.

.venv/bin/python tools/voice_onsets.py studio/public/vo/<id> [--fps 30]

The list gives the rough place; inside a window round it the steepest rise in level (a pause or a closure before the word) is the start.
Marked ~ where no clear rise was found and the list's own time stands. Look at those by hand."""
import json
import pathlib
import subprocess
import sys

import numpy as np

d = pathlib.Path(sys.argv[1])
fps = float(sys.argv[sys.argv.index("--fps") + 1]) if "--fps" in sys.argv else 30
R = 16000
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(d / "vo.wav"), "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
hop = R // 100
e = np.array([10 * np.log10((x[i:i + hop * 2] ** 2).mean() + 1e-9) for i in range(0, len(x) - 2 * hop, hop)])
words = json.loads((d / "words.json").read_text())
line, prev = None, -1
for n, w in enumerate(words):
    k = round(w["start"] * 100)
    first = w["line"] != line
    lo, hi = max(prev + 6, k - (6 if not first else 12)), min(len(e) - 4, k + (26 if first else 16))
    rise = [(e[i + 1:i + 5].mean() - e[max(0, i - 4):i + 1].mean() - abs(i - k) * .25, i) for i in range(lo, max(lo + 1, hi))]
    best, i = max(rise)
    sure = best > 6
    at = i if sure else max(k, prev + 6)
    if first:
        print(f"\nline {w['line']}: ", end="")
        line = w["line"]
    print(f"{w['text']} {'' if sure else '~'}{round(at / 100 * fps)}", end="  ")
    w["frame"] = round(at / 100 * fps)
    prev = at
on = np.flatnonzero(e > -42)
print(f"\nsound ends at {on[-1] / 100 * fps:.0f} of {len(x) / R * fps:.0f} frames")
print("pauses:", "  ".join(f"{round(a / 100 * fps)}-{round(b / 100 * fps)}" for a, b in zip(on, on[1:]) if b - a > 14))
