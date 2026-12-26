"""Cut the voice of this film from recorded tracks of the same speaker. Whole phrases only."""
import json, pathlib, numpy as np, soundfile as sf
R = pathlib.Path(__file__).resolve().parents[2]; VO = R / "studio/public/vo"; OUT = VO / "211-hinglish-tier-list"
A, B = "76-hinglish-myth-or-fact", "163-hinglish-terminal"
# source, from, to, pause before
CUT = [(A, 12.47, 15.42, .22), (B, 16.80, 17.72, .26), (A, 20.33, 23.15, .42), (A, 23.84, 25.76, .24), (A, 26.31, 29.78, .34),
       (A, 32.23, 36.12, .62), (A, 38.00, 39.80, .36), (A, 40.65, 43.38, .42), (A, 43.60, 47.0, .22)]
FIX = {25.76: 25.56, 39.87: 39.2}   # word times of the source that lag behind the sound
TAIL = 1.05
def quiet(x, sr, t, w=.07):
    """nearest quietest 8 ms to t, so no breath or consonant is cut"""
    n = int(.008 * sr); c = [(float((x[i:i + n] ** 2).mean()), i) for i in range(int((t - w) * sr), int((t + w) * sr), n // 2) if i >= 0 and i + n <= len(x)]
    return min(c)[1] / sr if c else t
def main():
    src = {k: sf.read(VO / k / "vo.wav") for k in (A, B)}; wd = {k: json.load(open(VO / k / "words.json")) for k in (A, B)}
    lv = {}
    for k in src: x = src[k][0]; lv[k] = np.sqrt((x[np.abs(x) > .02] ** 2).mean())
    sr = 48000; out = np.zeros(int(60 * sr)); t = 0; words = []; takes = []
    for n, (k, a, b, gap) in enumerate(CUT):
        x = src[k][0]; a, b = quiet(x, sr, a), (quiet(x, sr, b) if b < len(x) / sr - .1 else len(x) / sr)
        y = x[int(a * sr):int(b * sr)].copy() * lv[A] / lv[k]; f = int(.005 * sr); y[:f] *= np.linspace(0, 1, f); g = int(.03 * sr); y[-g:] *= np.linspace(1, 0, g)
        t += gap; i = int(t * sr); out[i:i + len(y)] += y
        for w in wd[k]:
            if w["start"] >= a - .08 and FIX.get(round(w["start"], 2), w["start"]) < b - .1:
                w = dict(w, start=FIX.get(round(w["start"], 2), w["start"])); words.append(dict(text=w["text"], start=round(w["start"] - a + t, 3), end=round(min(w["end"], b) - a + t, 3), line=n))
        takes.append(dict(source=k, start=round(a, 3), end=round(b, 3), at=round(t, 3), edge_db=[round(20 * np.log10(np.abs(x[int(c * sr):int(c * sr) + 384]).max() + 1e-6)) for c in (a, b - .009)])); t += len(y) / sr
    out = out[:int((t + TAIL) * sr)]; OUT.mkdir(exist_ok=True); sf.write(OUT / "vo.wav", out, sr, subtype="PCM_16")
    json.dump(words, open(OUT / "words.json", "w"), indent=1); json.dump(dict(voice="Yashraj", cuts=takes), open(OUT / "takes.json", "w"), indent=1)
    print("length", len(out) / sr); [print(q) for q in takes]; print(" ".join(f"{i}:{w['text']}[{w['start']:.2f}-{w['end']:.2f}]" for i, w in enumerate(words)))
main()
