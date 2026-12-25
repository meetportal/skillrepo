"""Cut the voice of reel 85 to this film: whole phrases only, silence between them set anew. Writes vo.wav, words.json, takes.json."""
import json
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC, DST = ROOT / "studio/public/vo/85-hinglish-slot-machine", ROOT / "studio/public/vo/164-hinglish-split-flap"
# line in the source, speech from, to (seconds in the source), pause after it in the film
PARTS = [(0, 0.00, 1.68, .33), (1, 2.27, 3.10, .17), (1, 3.30, 4.08, .17), (1, 4.23, 5.36, .92), (2, 6.18, 6.88, .42), (3, 7.38, 7.90, .42), (3, 8.33, 8.94, .64),
         (5, 12.42, 14.46, .32), (6, 14.97, 16.50, .52), (7, 17.10, 18.35, .30), (7, 18.77, 19.88, .50), (8, 21.89, 22.84, .30), (8, 23.28, 23.94, .85),
         (9, 25.47, 26.25, .30), (9, 26.41, 27.24, .55), (10, 27.81, 29.23, .32), (11, 29.61, 30.61, .26), (11, 30.99, 32.80, 0)]
x, sr = sf.read(SRC / "vo.wav")
words = json.loads((SRC / "words.json").read_text())
out, takes, new, t = [], [], [], 0.0
fi, fo = int(.008 * sr), int(.030 * sr)
for i, (line, a, b, gap) in enumerate(PARTS):
    s = x[int(a * sr):int(b * sr)].copy()
    s[:fi] *= np.linspace(0, 1, fi)
    s[-fo:] *= np.linspace(1, 0, fo) ** 1.5
    out += [s, np.zeros(int(round(gap * sr)))]
    for w in words:
        if w["line"] == line and a - .06 <= w["start"] < b - .05:
            new.append({"text": w["text"], "start": round(max(0, w["start"] - a) + t, 3), "end": round(min(w["end"], b) - a + t, 3), "line": i})
    takes.append({"line": i, "source_line": line, "from": a, "start": round(t, 3), "length": round(b - a, 3), "gap_after": gap})
    t += b - a + gap
DST.mkdir(parents=True, exist_ok=True)
sf.write(DST / "vo.wav", np.concatenate(out), sr, subtype="PCM_16")
(DST / "words.json").write_text(json.dumps(new, indent=1))
(DST / "takes.json").write_text(json.dumps(takes, indent=1))
print(f"{t:.2f} s")
for i, w in enumerate(new):
    print(i, w["text"], w["start"], w["end"])
