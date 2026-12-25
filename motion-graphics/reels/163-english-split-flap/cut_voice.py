"""Cut the voice of reel 163 out of 75-english-evidence-board: whole phrases only, in the order they were spoken, nothing re-voiced."""
import json, pathlib
import numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo"
src, dst = R / "75-english-evidence-board", R / "163-english-split-flap"
x, sr = sf.read(src / "vo.wav")
W = json.loads((src / "words.json").read_text())
# source line, first and last word, start and end of the sound (measured at -42 dB), pause after
CUT = [(0, 0, 3, 0.00, 1.41, .30), (1, 4, 9, 2.08, 4.85, .40), (2, 10, 11, 5.48, 6.40, .20), (2, 12, 13, 6.88, 7.45, .22), (3, 14, 16, 7.94, 8.97, .26),
       (4, 20, 21, 10.73, 11.74, .20), (4, 22, 23, 12.19, 12.81, .22), (5, 24, 24, 13.29, 13.80, .32), (6, 31, 38, 16.31, 18.06, .36), (7, 39, 40, 18.70, 19.53, .26),
       (8, 52, 57, 25.59, 27.05, .45), (9, 58, 62, 27.73, 28.71, .22), (9, 63, 71, 29.27, 32.42, .32), (10, 72, 74, 33.01, 33.75, .42), (10, 75, 76, 34.19, 34.84, .36),
       (12, 82, 85, 37.79, 40.17, .26), (13, 86, 89, 40.50, 41.79, .0)]
PRE, POST = .045, .15
t, out, words, takes = PRE, np.zeros(int(40 * sr)), [], []
for n, (line, a, b, s, e, gap) in enumerate(CUT):
    s0 = max(0, s - PRE)
    e0 = min(len(x) / sr, e + POST, W[b + 1]["start"] - .01 if b + 1 < len(W) and W[b + 1]["start"] > e else 1e9)
    p = x[int(s0 * sr):int(e0 * sr)].copy()
    k, m = int(.008 * sr), int(.05 * sr)
    if s > 0: p[:k] *= np.linspace(0, 1, k)
    p[-m:] *= np.linspace(1, 0, m) ** 1.5
    i = int((t - (s - s0)) * sr)
    out[i:i + len(p)] += p
    for w in W[a:b + 1]:
        words.append({"text": w["text"], "start": round(max(t, t + w["start"] - s), 3), "end": round(min(t + e - s, t + w["end"] - s), 3), "line": n})
    takes.append({"line": n, "source_line": line, "source_start": s, "start": round(t, 3), "length": round(e - s, 3), "gap_after": gap})
    end = t + e - s; t = end + gap
out = out[:int((end + .2) * sr)]
sf.write(dst / "vo.wav", out, sr, subtype="PCM_16")
(dst / "words.json").write_text(json.dumps(words, indent=1)); (dst / "takes.json").write_text(json.dumps(takes, indent=1))
for i, w in enumerate(words): print(i, w["text"], w["start"], w["end"], "L", w["line"])
