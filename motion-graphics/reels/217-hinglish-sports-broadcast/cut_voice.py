"""Cuts the voice of reel 217 from the recorded lines of reel 155 (whole sentences only)."""
import json, pathlib
import numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo"
SRC, OUT = R / "155-hinglish-kite-fight", R / "217-hinglish-sports-broadcast"
# source line, first word, last word (indexes in that line), from, to in the source, silence before
CUT = [(0, 0, 2, 0.000, 1.42, 0.12), (1, 0, 4, 4.150, 5.76, 0.14), (1, 5, 10, 6.030, 8.20, 0.10), (2, 0, 5, 8.810, 11.20, 0.13),
       (3, 0, 2, 11.600, 13.48, 0.18), (4, 0, 3, 13.970, 16.08, 0.68), (6, 0, 3, 19.680, 20.94, 0.26),
       (7, 2, 7, 22.880, 25.52, 0.18), (8, 3, 5, 27.530, 28.68, 0.20), (10, 0, 4, 33.050, 35.64, 0.26),
       (11, 0, 4, 36.020, 38.20, 0.20), (12, 0, 8, 38.740, 42.08, 0.14)]
x, sr = sf.read(SRC / "vo.wav")
x = x.mean(1) if x.ndim > 1 else x
words = json.load(open(SRC / "words.json"))
out, W, T, t = [], [], [], 0.0
for n, (line, a, b, s, e, gap) in enumerate(CUT):
    seg = x[int(s * sr):int(e * sr)].copy()
    loud = seg[np.abs(seg) > 0.02]
    gain = 10 ** (np.clip(-13.5 - 20 * np.log10(np.sqrt((loud ** 2).mean())) , -3, 3) / 20)
    seg *= gain
    f = int(0.005 * sr); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    out += [np.zeros(int(gap * sr)), seg]; t += int(gap * sr) / sr
    for w in [w for w in words if w["line"] == line][a:b + 1]:
        W.append({"text": w["text"], "start": round(w["start"] - s + t, 3), "end": round(min(w["end"], e) - s + t, 3), "line": n})
    T.append({"line": n, "from": "155-hinglish-kite-fight", "source_start": s, "source_end": e, "start": round(t, 3), "gain_db": round(20 * float(np.log10(gain)), 1)})
    t += len(seg) / sr
y = np.concatenate(out + [np.zeros(int(0.05 * sr))])
y *= min(1, 0.89 / np.abs(y).max())
sf.write(OUT / "vo.wav", y, sr, subtype="PCM_16")
json.dump(W, open(OUT / "words.json", "w"), indent=1); json.dump(T, open(OUT / "takes.json", "w"), indent=1)
print(len(y) / sr)
for i, w in enumerate(W): print(i, w["line"], w["text"], w["start"], w["end"])
