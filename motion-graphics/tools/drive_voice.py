"""Cut a voice for a film out of recorded lines: drive_voice.py reels/<id>/voice.json
voice.json: {"id": "<film id>", "clips": [{"from": "<reel id>", "words": [first, last], "gap": 0.3, "pause": 0.35}]}
`gap` = silence after the clip, `pause` = longest silence kept inside it. Cuts fall into real silence, 5 ms fades, level matched."""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = ROOT / "studio/public/vo"


def env(x, sr):
    n = int(sr * .01)
    e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, "same"))
    return 20 * np.log10(e + 1e-6)


def main():
    d = json.loads(pathlib.Path(sys.argv[1]).read_text())
    out, words, takes, t, sr0 = [], [], [], 0.0, None
    for n, c in enumerate(d["clips"]):
        x, sr = sf.read(VO / c["from"] / "vo.wav")
        x = x.mean(1) if x.ndim > 1 else x
        sr0 = sr0 or sr
        assert sr == sr0
        w = json.loads((VO / c["from"] / "words.json").read_text())
        w = w["words"] if isinstance(w, dict) else w
        a, b = c["words"]
        lo = (w[a - 1]["end"] + w[a]["start"]) / 2 if a else 0
        hi = (w[b]["end"] + w[b + 1]["start"]) / 2 if b + 1 < len(w) else len(x) / sr
        lo, hi = max(lo, w[a]["start"] - .12), min(hi + .1, w[b]["end"] + .25, w[b + 1]["start"] - .01 if b + 1 < len(w) else 1e9)
        i0, i1 = int(lo * sr), min(int(hi * sr), len(x))
        y = x[i0:i1]
        e = env(y, sr)
        th = max(np.percentile(e, 95) - 38, -58)
        on = np.flatnonzero(e > th)
        s, q = max(on[0] - int(.03 * sr), 0), min(on[-1] + int(.07 * sr), len(y))
        # pieces: long inner silences shortened to `pause`
        quiet = e[s:q] <= th
        edge = np.flatnonzero(np.diff(np.r_[0, quiet.astype(int), 0]))
        cuts, keep = [], c.get("pause", 9)
        for p0, p1 in zip(edge[::2], edge[1::2]):
            L = (p1 - p0) / sr
            if L > keep:
                m, h = (p0 + p1) // 2 + s, int((L - keep) / 2 * sr)
                cuts.append((m - h, m + h))
        segs, p = [], s
        for c0, c1 in cuts:
            segs.append((p, c0))
            p = c1
        segs.append((p, q))
        parts, at, f = [], 0, int(.005 * sr)
        maps = []
        for u, v in segs:
            z = y[u:v].copy()
            z[:f] *= np.linspace(0, 1, f)
            z[-f:] *= np.linspace(1, 0, f)
            parts.append(z)
            maps.append((u + i0, v + i0, at))
            at += v - u
        z = np.concatenate(parts)
        lv = np.sqrt(np.mean(z[np.abs(z) > .01] ** 2))
        z *= np.clip(.12 / lv, .6, 1.6)

        def m(sec):
            i = sec * sr
            for u, v, o in maps:
                if i < u:
                    return o / sr
                if i <= v:
                    return (o + i - u) / sr
            return at / sr
        for k in range(a, b + 1):
            words.append({"text": w[k]["text"], "start": round(t + m(w[k]["start"]), 3), "end": round(t + m(w[k]["end"]), 3), "line": n})
        takes.append({"line": n, "from": c["from"], "words": c["words"], "start": round(t, 3), "length": round(len(z) / sr, 3), "gap_after": c.get("gap", .3)})
        out += [z, np.zeros(int(c.get("gap", .3) * sr))]
        t += (len(z) + int(c.get("gap", .3) * sr)) / sr
    o = VO / d["id"]
    o.mkdir(parents=True, exist_ok=True)
    y = np.concatenate(out)
    y *= min(1, .89 / np.abs(y).max())
    sf.write(o / "vo.wav", y, sr0, subtype="PCM_16")
    (o / "words.json").write_text(json.dumps(words, indent=1))
    (o / "takes.json").write_text(json.dumps(takes, indent=1))
    print(f"{t:.2f} s")
    for i, q in enumerate(words):
        print(i, q["line"], f'{q["start"]:.2f}-{q["end"]:.2f}', q["text"])


if __name__ == "__main__":
    main()
