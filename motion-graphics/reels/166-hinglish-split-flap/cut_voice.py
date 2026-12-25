"""Cut the voice of reel 166 out of 76-hinglish-myth-or-fact: whole phrases only, silence between them set by hand."""
import json, pathlib
import numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo"
S, D = R / "76-hinglish-myth-or-fact", R / "166-hinglish-split-flap"
x, sr = sf.read(S / "vo.wav")
W = json.loads((S / "words.json").read_text())
# source start, source end, first word, last word, silence after
CUTS = [(0.0, 3.36, 0, 8, .34), (3.74, 5.05, 9, 12, 1.30), (5.76, 6.30, 13, 13, .52), (11.47, 12.00, 23, 23, .28), (12.38, 15.30, 24, 33, 1.02),
        (16.13, 16.64, 34, 34, .76), (30.38, 31.38, 63, 66, .40), (32.24, 35.86, 67, 75, .44), (38.01, 39.04, 80, 82, .56), (39.165, 39.74, 83, 83, .64), (40.66, 43.02, 84, 90, .30), (43.61, 46.93, 91, 99, 0)]
W[82]["end"], W[83]["start"], W[83]["end"] = 38.98, 39.2, 39.7      # the word list of the source had these late
out, words, takes, t = [], [], [], 0.0
for k, (a, b, i, j, gap) in enumerate(CUTS):
    s = x[int(a * sr):int(b * sr)].copy()
    f, g = int(.012 * sr), int(.045 * sr)
    s[:f] = (s[:f].T * np.linspace(0, 1, f)).T
    s[-g:] = (s[-g:].T * np.linspace(1, 0, g) ** 1.5).T
    out += [s, np.zeros((int(gap * sr),) + s.shape[1:])]
    for w in W[i:j + 1]:
        words.append({"text": w["text"], "start": round(max(0, w["start"] - a) + t, 3), "end": round(min(b, w["end"]) - a + t, 3), "line": k})
    L = len(s) / sr
    takes.append({"line": k, "source_line": W[i]["line"], "source_start": a, "start": round(t, 3), "length": round(L, 3), "gap_after": gap})
    t += (len(s) + int(gap * sr)) / sr
D.mkdir(exist_ok=True)
sf.write(D / "vo.wav", np.concatenate(out), sr, subtype="PCM_24")
(D / "words.json").write_text(json.dumps(words, indent=1))
(D / "takes.json").write_text(json.dumps(takes, indent=1))
print(round(t, 2)); [print(n, w["text"], w["start"], w["end"], w["line"]) for n, w in enumerate(words)]
