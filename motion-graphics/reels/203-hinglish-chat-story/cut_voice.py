"""Cut the voice of this film from the recorded track of reel 160 (same speaker, same session). Whole phrases only."""
import json
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / "studio/public/vo/160-hinglish-lock-screen", ROOT / "studio/public/vo/203-hinglish-chat-story"
# (first speech, last speech in the source, silence before it here)
PHRASES = [(3.80, 5.59, 0), (6.02, 7.10, .30), (10.58, 11.66, .38), (12.15, 13.27, .36), (13.91, 14.43, .50), (14.93, 16.15, .42),
           (16.83, 18.07, .50), (23.21, 25.45, 1.45), (30.36, 31.06, .38), (31.53, 32.95, .36), (33.69, 34.37, .50),
           (36.83, 37.37, .40), (37.77, 38.32, .34), (38.86, 39.59, .38), (40.27, 42.20, .45), (42.78, 43.82, .38), (44.41, 45.08, .42), (45.40, 46.30, .28)]

a, sr = sf.read(SRC / "vo.wav")
a = a if a.ndim == 1 else a.mean(1)
src_words = json.loads((SRC / "words.json").read_text())
pre, post, fade = .05, .12, int(.005 * sr)
out, words, takes, t = np.zeros(int(40 * sr)), [], [], pre
for n, (s, e, gap) in enumerate(PHRASES):
    t += gap
    nxt = min([p[0] for p in PHRASES if p[0] > e] + [len(a) / sr])
    x = a[int((s - pre) * sr):int(min(e + post, nxt - pre) * sr)].copy()
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    i = int((t - pre) * sr)
    out[i:i + len(x)] += x
    for w in src_words:
        if s - .15 < (w["start"] + min(w["end"], e)) / 2 < e + .05 and w["start"] < e - .05:
            words.append({"text": w["text"], "start": round(max(w["start"], s) - s + t, 3), "end": round(min(w["end"], e) - s + t, 3), "line": n})
    takes.append({"line": n, "from": "160-hinglish-lock-screen", "source": [s, e], "start": round(t, 3), "length": round(e - s, 3)})
    t += e - s
out = out[:int((t + post) * sr)]
sf.write(OUT / "vo.wav", out, sr, subtype="PCM_16")
(OUT / "words.json").write_text(json.dumps(words, indent=1))
(OUT / "takes.json").write_text(json.dumps(takes, indent=1))
print(round(t, 2))
for i, w in enumerate(words):
    print(i, w["line"], w["text"], w["start"], w["end"])
