"""Cuts the voice of this film from the recorded track of reel 77 (Jade). Whole sentences only."""
import json, pathlib, numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2]
SRC, DST = R/"studio/public/vo/77-english-glass-words", R/"studio/public/vo/201-english-voice-notes"
x, sr = sf.read(SRC/"vo.wav"); W = json.load(open(SRC/"words.json"))
# (first second, last second, source line, pause before it)
T = [(0.02,1.32,0,.10),(1.72,2.86,0,.10),(3.04,4.40,0,.06),
     (13.68,15.34,5,.50),(15.86,17.98,6,.16),(18.52,20.98,7,.20),(21.62,22.95,8,.30),(23.14,26.62,8,.20),
     (27.19,28.22,9,.26),(28.57,29.82,10,.14),(30.36,31.08,11,.28),(31.70,33.58,12,.50),
     (36.24,38.74,14,.32),(38.92,40.88,15,.16)]
out, words, takes, t = [], [], [], 0.0
f = int(.005*sr)
for a,b,l,gap in T:
    out.append(np.zeros(int(gap*sr))); t += int(gap*sr)/sr
    s = x[int(a*sr):int(b*sr)].copy(); s[:f] *= np.linspace(0,1,f); s[-f:] *= np.linspace(1,0,f)
    for w in W:
        if w["line"]==l and a-.05 <= w["start"] and w["start"] < b-.05:
            words.append({"text":w["text"],"start":round(max(0,w["start"]-a)+t,3),"end":round(min(w["end"],b)-a+t,3),"line":l})
    takes.append({"source":SRC.name,"from":a,"to":b,"at":round(t,3),"line":l}); out.append(s); t += len(s)/sr
lines = {}
for w in words: w["line"] = lines.setdefault(w["line"], len(lines))
y = np.concatenate(out); DST.mkdir(exist_ok=True)
sf.write(DST/"vo.wav", y, sr, subtype="PCM_16")
json.dump(words, open(DST/"words.json","w"), indent=0); json.dump(takes, open(DST/"takes.json","w"), indent=1)
print(round(t,2)); [print(i, w["text"], w["start"], w["end"], w["line"]) for i,w in enumerate(words)]
