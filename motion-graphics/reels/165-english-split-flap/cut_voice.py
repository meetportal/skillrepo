"""Cut the voice of the film from the finished recording 78-english-launch-film: whole phrases, own pauses, nothing re-voiced."""
import json, pathlib
import numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo"
x, sr = sf.read(R / "78-english-launch-film/vo.wav")
W = json.loads((R / "78-english-launch-film/words.json").read_text())
# source line, from, to (seconds in the source, silence to silence), pause after; the recording has cut off scraps at the end of
# lines 3, 4 and 8 (12.15, 14.91, 28.18 s), which stay out
SEG = [(0, 0.0, 1.56, .47), (1, 1.99, 5.17, .45), (2, 5.75, 7.02, .48), (2, 7.25, 8.05, .72), (3, 8.56, 11.70, .60), (4, 12.66, 14.52, .55),
       (8, 24.55, 25.80, .30), (8, 26.02, 27.78, .74), (9, 28.72, 29.72, .45), (10, 30.05, 32.66, .38), (11, 32.80, 34.84, 0)]
out, words, takes, t = [], [], [], 0.0
h = 240
def dip(s):                       # snap a word to the quietest spot just around its written start
    r = [(np.sqrt((x[int((s+d)*sr)-h:int((s+d)*sr)+h]**2).mean()+1e-12), d) for d in np.arange(-.13, .10, .01) if s+d > .01]
    return s + min(r)[1]
for k, (ln, a, b, gap) in enumerate(SEG):
    y = x[int(a*sr):int(b*sr)].copy()
    n = int(.012*sr); y[:n] *= np.linspace(0, 1, n); m = int(.035*sr); y[-m:] *= np.linspace(1, 0, m)
    ws = [w for w in W if w["line"] == ln and w["end"] > a + .1 and w["start"] < b]
    st = [max(a, w["start"]) if i == 0 else dip(w["start"]) for i, w in enumerate(ws)]
    for i, w in enumerate(ws):
        e = st[i+1] if i+1 < len(ws) else b - .04
        words.append({"text": w["text"], "start": round(t+st[i]-a, 3), "end": round(t+min(e, w["end"]+.05 if i+1 < len(ws) else e)-a, 3), "line": k})
    takes.append({"line": k, "source_line": ln, "from": a, "to": b, "start": round(t, 3), "length": round(b-a, 3), "gap_after": gap})
    out += [y, np.zeros(int(gap*sr))]; t += b-a+gap
# word starts read from the sound itself (hiss of s and f, closures of p, t, k), where the written times were off
FIX = {"inbox.": .85, "a": 7.41, "filter.": 7.50, "pitch,": 10.28, "it": 10.91, "checks": 11.07, "who": 11.45, "sent": 11.54, "it.": 11.85, "part": 13.47, "checks.": 13.82,
       "email.": 15.66, "road": 17.45, "takes.": 17.88, "Mailinfra.": 19.15, "Start": 20.60, "free": 20.93, "at": 21.30, "mailinfra.co": 21.50,
       "You": 23.62, "only": 23.85, "pay": 24.20, "once": 24.42, "it's": 24.78, "working.": 24.93}
for i, w in enumerate(words):
    if w["text"] in FIX and abs(FIX[w["text"]] - w["start"]) < .5:
        w["start"] = FIX[w["text"]]; w["end"] = max(w["end"], w["start"] + .2)
        if i and words[i-1]["line"] == w["line"]: words[i-1]["end"] = w["start"]
    if i and words[i-1]["end"] > w["start"]: words[i-1]["end"] = w["start"]
for w in words: w["start"], w["end"] = round(w["start"], 3), round(max(w["end"], w["start"] + .04), 3)
o = np.concatenate(out); d = R / "165-english-split-flap"
sf.write(d/"vo.wav", o, sr, subtype="PCM_24")
(d/"words.json").write_text(json.dumps(words, indent=1)); (d/"takes.json").write_text(json.dumps(takes, indent=1))
print(len(o)/sr)
for i, w in enumerate(words): print(i, w["line"], w["text"], w["start"], w["end"])
