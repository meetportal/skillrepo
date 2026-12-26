"""Cuts the voice of this film from recorded takes of one speaker (Jade): whole phrases, trimmed at silence, 5 ms fades.
python reels/202-english-chat-story/cut.py"""
import json
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
VO = ROOT / "studio/public/vo"
ID = pathlib.Path(__file__).resolve().parent.name
A, B = "132-english-heist-plan", "130-english-swipe-match"
# source, from, to, pause after, line, gain dB
CUT = [(A, 0.03, 0.48, 0.12, 0, 0), (A, 0.71, 1.46, 0.24, 0, 0),
       (A, 2.02, 3.68, 0.14, 1, 0), (A, 3.95, 5.66, 0.26, 1, 0),
       (A, 6.33, 6.98, 0.16, 2, 0), (A, 7.36, 8.93, 0.20, 2, 0), (A, 10.17, 11.40, 0.24, 2, 0),
       (A, 12.03, 12.86, 0.30, 3, 0), (A, 13.52, 15.40, 0.32, 4, 0), (A, 18.01, 18.74, 0.24, 5, 0),
       (B, 19.71, 20.96, 0.10, 6, 0), (B, 21.12, 22.24, 0.22, 6, 0),
       (A, 22.78, 24.38, 0.28, 7, 0), (A, 29.12, 30.99, 0.28, 8, 0),
       (A, 31.68, 32.44, 0.26, 9, 0), (A, 33.08, 34.17, 0.34, 10, 0), (A, 37.16, 39.67, 0.14, 11, 0), (A, 39.92, 41.80, 0.0, 12, 0)]

src, words = {}, {}
for s in (A, B):
    x, sr = sf.read(VO / s / "vo.wav")
    src[s] = x if x.ndim == 1 else x.mean(1)
    words[s] = json.loads((VO / s / "words.json").read_text())
out, W, T, t = [], [], [], 0.0
for s, a, b, gap, line, g in CUT:
    x = src[s][int(a * sr):int(b * sr)] * 10 ** (g / 20)
    k = int(0.005 * sr)
    x[:k] *= np.linspace(0, 1, k)
    x[-k:] *= np.linspace(1, 0, k)
    ws = [w for w in words[s] if a - 0.08 <= w["start"] and (w["start"] + min(w["end"], w["start"] + 0.2)) / 2 < b]
    for w in ws:
        W.append({"text": w["text"], "start": round(max(0, w["start"] - a) + t, 3), "end": round(min(w["end"], b) - a + t, 3), "line": line})
    T.append({"line": line, "source": s, "from": a, "to": b, "start": round(t, 3), "text": " ".join(w["text"] for w in ws)})
    out += [x, np.zeros(int(gap * sr))]
    t += len(x) / sr + int(gap * sr) / sr
d = VO / ID
d.mkdir(exist_ok=True, parents=True)
y = np.concatenate(out)
sf.write(d / "vo.wav", y, sr, subtype="PCM_16")
(d / "words.json").write_text(json.dumps(W, indent=0))
(d / "takes.json").write_text(json.dumps(T, indent=1))
print(round(len(y) / sr, 2), "s")
for c in T:
    x = src[c["source"]][int(c["from"] * sr):int(c["to"] * sr)]
    k = int(0.02 * sr)
    r = lambda q: 20 * np.log10(np.sqrt((q ** 2).mean()) + 1e-7)
    print(f'{c["start"]:6.2f} {c["text"]:46s} rms {r(x):.1f}  head {r(x[:k]):.0f} tail {r(x[-k:]):.0f}')
