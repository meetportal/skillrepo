"""Cuts the voice of this film from recorded tracks of one speaker. Run from motion-graphics/."""
import json, sys
import numpy as np, soundfile as sf
ID = "213-english-slot-machine"
P, C = "151-english-poker-table", "138-english-chain-reaction"
# track, first word, last word (indices in that track's words.json by line), silence after
CUTS = [
    (P, 0, None, None, .34), (P, 1, None, None, .34), (C, 0, None, None, .95),
    (P, 4, None, None, .60), (C, 7, None, None, .34),
    (P, 6, None, None, .36), (P, 7, 2, None, .80),
    (P, 10, 0, 2, .62), (P, 12, None, None, .22), (P, 13, None, None, 0),
]
RMS = -20.0
def rms_db(x):
    e = np.sqrt(np.convolve(x**2, np.ones(480)/480, "same")); return 20*np.log10(e+1e-9)
out, words, takes, t = [], [], [], 0.0
for n, (src, line, a, b, gap) in enumerate(CUTS):
    x, sr = sf.read(f"studio/public/vo/{src}/vo.wav")
    allw = json.load(open(f"studio/public/vo/{src}/words.json"))
    ws = [w for w in allw if w["line"] == line]; k0 = allw.index(ws[0])
    pick = ws[a:b]; i0 = k0 + ws.index(pick[0]); i1 = i0 + len(pick) - 1
    lo = allw[i0-1]["end"] - .12 if i0 else 0.0
    hi = allw[i1+1]["start"] + .10 if i1+1 < len(allw) else len(x)/sr
    env = rms_db(x); L = env[int(pick[0]["start"]*sr):int(pick[-1]["end"]*sr)].max()
    thr = L - 42
    # walk outwards from inside the words to the first real silence
    s = int((pick[0]["start"]+.03)*sr)
    while s > max(0, lo*sr) and env[s-120:s].max(initial=-200) > thr: s -= 120
    e = int((pick[-1]["end"]-.25)*sr)
    while e < hi*sr and env[e:e+1200].max(initial=-200) > thr: e += 120
    s = max(0, s - int(.03*sr)); e = min(len(x), e + int(.05*sr))
    y = x[s:e].copy(); v = env[s:e]; y *= 10**((RMS - 20*np.log10(np.sqrt(np.mean(y[v > L-25]**2))))/20)
    f = int(.005*sr); y[:f] *= np.linspace(0,1,f); y[-f:] *= np.linspace(1,0,f)
    takes.append({"line": n, "source": src, "from": round(s/sr,3), "to": round(e/sr,3), "start": round(t,3), "edge_db": [round(float(env[s+f]-L),1), round(float(env[e-f]-L),1)]})
    for w in pick:
        words.append({"text": w["text"], "start": round(max(w["start"]-s/sr,0)+t,3), "end": round(min(w["end"],e/sr)-s/sr+t,3), "line": n})
    out += [y, np.zeros(int(gap*sr))]; t += len(y)/sr + gap
y = np.concatenate(out); d = f"studio/public/vo/{ID}/"
sf.write(d+"vo.wav", y, sr, subtype="PCM_24")
json.dump(words, open(d+"words.json","w"), indent=1); json.dump(takes, open(d+"takes.json","w"), indent=1)
print(round(len(y)/sr,2), "s, peak", round(float(abs(y).max()),2))
for k in takes: print(k, " ".join(w["text"] for w in words if w["line"]==k["line"]))
