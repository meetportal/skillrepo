"""Cuts the voice of this film from two recordings of the same voice: whole phrases only, silence between them set by the picture."""
import json
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[2]
VO = ROOT / "studio/public/vo"
SR = 48000
A, B = "43-english-tower-stack", "92-english-search-bar"
# (recording, from, to, start in the film)
CUT = [
    (A, 0.000, 3.000, 0.30),
    (A, 3.380, 5.690, 3.75),
    (A, 5.990, 7.692, 7.30),
    (A, 7.694, 9.200, 10.20),
    (A, 9.480, 10.700, 12.60),
    (A, 10.990, 13.200, 14.20),
    (A, 13.660, 14.860, 16.50),
    (A, 14.860, 15.740, 17.90),
    (A, 15.750, 17.370, 19.00),
    (A, 17.590, 19.950, 20.75),
    (B, 33.290, 36.110, 23.40),
    (B, 36.120, 37.870, 26.40),
]
LENGTH = 28.6
LEVEL_B = -0.3     # dB: the second recording speaks this much louder


def main():
    out = np.zeros(int(LENGTH * SR))
    words, takes = [], []
    src = {d: sf.read(VO / d / "vo.wav")[0] for d in (A, B)}
    ws = {d: json.loads((VO / d / "words.json").read_text()) for d in (A, B)}
    for i, (d, a, b, at) in enumerate(CUT):
        x = src[d][int(a * SR):int(b * SR)].copy()
        n = int(0.006 * SR)
        x[:n] *= np.linspace(0, 1, n)
        x[-n:] *= np.linspace(1, 0, n)
        x *= 10 ** (LEVEL_B / 20) if d == B else 1
        j = int(at * SR)
        x = x[: len(out) - j]
        assert not np.abs(out[j:j + len(x)]).any(), i
        out[j:j + len(x)] = x
        # word times of the first file run a little late at the end of a line: keep them inside the cut
        for w in ws[d]:
            m = (w["start"] + w["end"]) / 2
            if a <= m < b:
                words.append({"text": w["text"], "start": round(max(0, w["start"] - a) + at, 3), "end": round(min(w["end"], b) - a + at, 3), "line": i})
        takes.append({"line": i, "source": d, "from": a, "to": b, "start": at, "length": round(b - a, 3)})
    o = VO / "180-english-tower-stack"
    sf.write(o / "vo.wav", out, SR, subtype="PCM_24")
    (o / "words.json").write_text(json.dumps(words, indent=0))
    (o / "takes.json").write_text(json.dumps(takes, indent=1))
    for i in range(len(CUT)):
        print(i, CUT[i][3], " ".join(f"{w['text']}@{w['start'] * 30:.0f}" for w in words if w["line"] == i))


main()
