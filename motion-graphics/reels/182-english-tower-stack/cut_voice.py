"""Cuts the recorded voice of reel 138 down to this film. Only real recorded words, cut inside the digital silences between phrases."""
import json, pathlib
import numpy as np, soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "studio/public/vo/138-english-chain-reaction"
DST = ROOT / "studio/public/vo" / pathlib.Path(__file__).resolve().parent.name
# film start, source start, source end
CUT = [
    (0.36, 0.00, 1.04),    # One push.
    (1.74, 1.53, 2.90),    # That's all it takes.
    (3.32, 2.94, 4.95),    # You hit send on the whole list.
    (5.52, 5.45, 6.91),    # From your main domain.
    (7.32, 9.20, 11.13),   # Your emails land in spam.
    (9.62, 14.45, 17.01),  # Then your invoices land in spam too.
    (14.20, 21.58, 24.39), # Separate domains, just for cold email.
    (17.24, 28.47, 31.17), # The main domain sits safely off to the side.
    (20.32, 0.00, 1.04),   # One push. (the same recording, on purpose)
    (22.70, 33.40, 34.25), # a reply.
    (23.84, 36.94, 39.49), # Start free at mailinfra.co
    (26.47, 39.62, 41.58), # You only pay once it's working.
]
LEN = 28.95
a, sr = sf.read(SRC / "vo.wav")
words = json.load(open(SRC / "words.json"))
next(w for w in words if w["text"] == "side.")["start"] = 30.70        # the list of reel 138 has it late: measured in the sound
next(w for w in words if w["text"] == "too.")["end"] = 16.83
out = np.zeros((int(LEN * sr),) + a.shape[1:])
nw, takes = [], []
for n, (t, s, e) in enumerate(CUT):
    seg = a[int(s * sr):int(e * sr)].copy()
    k = int(.006 * sr); r = np.linspace(0, 1, k)
    if seg.ndim > 1: r = r[:, None]
    seg[:k] *= r; seg[-k:] *= r[::-1]
    i = int(t * sr); out[i:i + len(seg)] += seg
    env = np.abs(a if a.ndim == 1 else a.max(1))
    for w in words:
        if s - .01 <= w["start"] < e and w["start"] >= s - .01:
            st = max(w["start"], s); en = min(w["end"], e)
            nw.append({"text": w["text"], "start": round(st - s + t, 3), "end": round(en - s + t, 3), "line": n})
    takes.append({"line": n, "start": t, "length": round(e - s, 3), "from": [s, e], "source": SRC.name})
sf.write(DST / "vo.wav", out, sr, subtype="PCM_16")
json.dump(nw, open(DST / "words.json", "w"), indent=1); json.dump(takes, open(DST / "takes.json", "w"), indent=1)
for i, w in enumerate(nw): print(i, w["line"], w["start"], w["end"], w["text"])
