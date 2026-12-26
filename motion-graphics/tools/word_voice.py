"""Cut a voice track from whole phrases of recorded ones: reels/<id>/cut.json -> studio/public/vo/<id>/{vo.wav,words.json,takes.json}.
cut.json: {"at": 0.0, "tail": 1.0, "pieces": [{"from": "89-english-word-guess", "words": [4, 10], "gap": 0.3}, ...]}; gap = silence heard after the piece."""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main(i):
    spec = json.loads((ROOT / f"reels/{i}/cut.json").read_text()); SR = 48000
    out, words, takes, t = [], [], [], 0.0; ref = None
    for n, p in enumerate(spec["pieces"]):
        d = ROOT / "studio/public/vo" / p["from"]; x, sr = sf.read(d / "vo.wav"); x = x.mean(1) if x.ndim > 1 else x
        if sr != SR:
            x = resample_poly(x, SR, sr)
        w = json.loads((d / "words.json").read_text()); a, b = p["words"]
        # the piece ends in the quietest spot between its last word and the next one, never inside sound
        rms = lambda s: float(np.sqrt((x[int(s * SR):int((s + 0.012) * SR)] ** 2).mean() + 1e-12))  # noqa: E731
        lo = max(0, w[a]["start"] - 0.16) if a else 0; lo = max(lo, w[a - 1]["end"] - 0.16) if a else 0
        t0 = min(np.arange(lo, w[a]["start"] + 0.03, 0.006), key=lambda s: (rms(s) > 0.004, -s if rms(s) <= 0.004 else rms(s)))
        hi = w[b + 1]["start"] + 0.06 if b + 1 < len(w) else len(x) / SR - 0.02
        cand = np.arange(max(w[b]["start"] + 0.12, w[b]["end"] - 0.45), hi, 0.006); quiet = [s for s in cand if all(rms(s + k) < 0.0045 for k in (0, 0.012, 0.024, 0.036))]
        t1 = quiet[0] + 0.03 if quiet else min(cand, key=rms)
        y = x[int(t0 * SR):int(t1 * SR)].copy(); k = int(0.005 * SR); y[:k] *= np.linspace(0, 1, k); k2 = int(0.012 * SR); y[-k2:] *= np.linspace(1, 0, k2)
        r = np.sqrt((y[np.abs(y) > 0.02] ** 2).mean()); ref = ref or r; y *= np.clip(ref / r, 0.8, 1.25)
        for q in w[a:b + 1]:
            words.append({"text": q["text"], "start": round(max(0, q["start"] - t0) + t, 3), "end": round(min(t1, q["end"]) - t0 + t, 3), "line": n})
        takes.append({"line": n, "from": p["from"], "source": [round(float(t0), 3), round(float(t1), 3)], "start": round(t, 3), "length": round(len(y) / SR, 3), "gap_after": p.get("gap", 0.3), "quiet_end": bool(quiet)})
        g = int(p.get("gap", 0.3) * SR); out += [y, np.zeros(g)]; t += (len(y) + g) / SR
    o = ROOT / "studio/public/vo" / i; o.mkdir(parents=True, exist_ok=True)
    sf.write(o / "vo.wav", np.concatenate(out), SR, subtype="PCM_16")
    (o / "words.json").write_text(json.dumps(words, indent=1)); (o / "takes.json").write_text(json.dumps(takes, indent=1))
    for k in takes:
        print(k, " ".join(q["text"] for q in words if q["line"] == k["line"]))
    print("length", round(t, 2))


main(sys.argv[1])
