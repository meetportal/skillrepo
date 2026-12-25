"""Shortens pauses of a voice track, never words or breaths: python tools/stitch/tighten.py <from> <to> --remove 1.8 [--keep 0.22]

Only stretches that are truly silent (below --floor dB) are shortened, longest first, each down to --keep seconds at least.
Writes studio/public/vo/<to>/vo.wav and words.json."""
import argparse
import json
import pathlib

import numpy as np
import soundfile as sf

VO = pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--remove", type=float, default=0)
    ap.add_argument("--keep", type=float, default=.22)
    ap.add_argument("--floor", type=float, default=-52)
    a = ap.parse_args()
    x, sr = sf.read(VO / a.src / "vo.wav", always_2d=True)
    words = json.loads((VO / a.src / "words.json").read_text())
    h = int(sr * .01)
    n = len(x) // h
    db = 20 * np.log10(np.sqrt((x[:n * h].mean(1).reshape(n, h) ** 2).mean(1)) + 1e-9)
    quiet, runs, s = np.r_[db < a.floor, False], [], None
    for i, q in enumerate(quiet):
        if q and s is None:
            s = i
        if not q and s is not None:
            if (i - s) * .01 > a.keep and i < n - 2:
                runs.append([s * .01, i * .01])
            s = None
    print("silences", [(round(p, 2), round(q - p, 2)) for p, q in runs])
    left = {i: q - p for i, (p, q) in enumerate(runs)}
    gone = 0
    while gone < a.remove - 1e-6:                                       # shave the longest one a little at a time
        i = max(left, key=left.get)
        if left[i] <= a.keep:
            print(f"only {gone:.2f} s of silence can go")
            break
        left[i] -= .01
        gone += .01
    cuts = [((p + q) / 2 - (q - p - left[i]) / 2, q - p - left[i]) for i, (p, q) in enumerate(runs) if q - p - left[i] > .005]
    parts, last, f = [], 0, int(.008 * sr)
    for at, d in cuts:
        i, j = int(at * sr), int((at + d) * sr)
        seg = x[last:i].copy()
        if parts:
            seg[:f] *= np.linspace(0, 1, f)[:, None]
        seg[-f:] *= np.linspace(1, 0, f)[:, None]
        parts.append(seg)
        last = j
    seg = x[last:].copy()
    seg[:f] *= np.linspace(0, 1, f)[:, None] if parts else 1
    parts.append(seg)
    y = np.concatenate(parts)

    def move(t):
        return t - sum(min(d, max(0, t - at)) for at, d in cuts)
    for w in words:
        w["start"], w["end"] = round(max(0, move(w["start"])), 3), round(move(w["end"]), 3)
    d = VO / a.dst
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", y, sr, subtype="PCM_16")
    (d / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0))
    print(f"{len(x) / sr:.2f} s -> {len(y) / sr:.2f} s in {len(cuts)} cuts")


if __name__ == "__main__":
    main()
