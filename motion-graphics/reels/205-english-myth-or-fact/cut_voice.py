"""Cut film B's voice from recorded tracks of one speaker. Whole sentences only, 5 ms fades."""
import json, os, numpy as np, soundfile as sf
ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "studio/public/vo")
ID = "205-english-myth-or-fact"; DUR = 28.93
B, T, W, S = "68-english-bucket-board", "86-english-tier-list", "89-english-word-guess", "123-english-swiss-grid"
# (track, line, first word, last word, cut in, cut out, place in film)
CUTS = [(B, 0, 0, 7, 0.00, 2.42, 0.20), (B, 1, 0, 3, 2.80, 4.62, 2.80),
        (T, 2, 0, 4, 8.78, 10.25, 5.00), (T, 2, 6, 12, 11.44, 13.35, 6.42),
        (W, 3, 0, 4, 8.80, 11.95, 8.40), (W, 1, 0, 7, 2.74, 5.25, 11.50),
        (W, 5, 0, 1, 13.88, 14.85, 14.20), (S, 5, 0, 4, 14.75, 16.45, 15.20),
        (W, 8, 0, 8, 21.34, 26.00, 16.82), (S, 9, 0, 3, 28.54, 30.15, 21.30),
        (S, 10, 0, 4, 30.44, 32.15, 22.78), (S, 11, 0, 4, 32.34, 34.98, 24.22), (B, 11, 0, 5, 34.38, 36.12, 26.90)]
sr = 48000; out = np.zeros(int(DUR * sr)); words = []; takes = []
for n, (tr, ln, a, b, i, o, at) in enumerate(CUTS):
    x, r = sf.read(f"{ROOT}/{tr}/vo.wav"); assert r == sr
    x = x if x.ndim == 1 else x.mean(1); x = x[int(i * sr):int(o * sr)].copy()
    f = int(.005 * sr); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    k = int(at * sr); out[k:k + len(x)] += x
    for w in [w for w in json.load(open(f"{ROOT}/{tr}/words.json")) if w["line"] == ln][a:b]:
        words.append(dict(text=w["text"], start=round(max(w["start"], i) - i + at, 3), end=round(min(w["end"], o) - i + at, 3), line=n))
    takes.append(dict(from_track=tr, line=ln, cut=[i, o], at=at, text=" ".join(w["text"] for w in words if w["line"] == n)))
sf.write(f"{ROOT}/{ID}/vo.wav", out, sr, subtype="PCM_16")
json.dump(words, open(f"{ROOT}/{ID}/words.json", "w"), indent=0); json.dump(takes, open(f"{ROOT}/{ID}/takes.json", "w"), indent=1)
