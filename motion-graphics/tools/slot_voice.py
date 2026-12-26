"""Cut a voice track from recorded takes: reels/<id>/voice.json -> studio/public/vo/<id>/{vo.wav,words.json,takes.json}

voice.json: {"cuts": [{"from": "<track in studio/public/vo>", "words": [first, last], "in": s, "out": s, "gap": s}]}
`in` and `out` are seconds in the source, laid in true silence; `gap` is the pause after the piece."""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf

VO = pathlib.Path(__file__).resolve().parent.parent / "studio/public/vo"


def main(rid):
    plan = json.loads((VO.parents[2] / "reels" / rid / "voice.json").read_text())
    out, words, takes, t = [], [], [], 0.0
    for n, c in enumerate(plan["cuts"]):
        a, sr = sf.read(VO / c["from"] / "vo.wav")
        a = a if a.ndim == 1 else a.mean(1)
        x = a[round(c["in"] * sr):round(c["out"] * sr)].copy()
        f = int(0.005 * sr)
        for side, e in (("in", x[:f]), ("out", x[-f:])):
            lvl = 20 * np.log10(np.sqrt((e ** 2).mean()) + 1e-7)
            if lvl > -48:
                print(f"piece {n}: the cut at `{side}` is not in silence ({lvl:.0f} dB)")
        x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f)
        src = json.loads((VO / c["from"] / "words.json").read_text())
        for w in src[c["words"][0]:c["words"][1] + 1]:
            words.append({"text": w["text"], "start": round(max(w["start"], c["in"]) - c["in"] + t, 3), "end": round(min(w["end"], c["out"]) - c["in"] + t, 3), "line": n})
        takes.append({"line": n, "from": c["from"], "in": c["in"], "out": c["out"], "start": round(t, 3), "length": round(len(x) / sr, 3), "gap_after": c.get("gap", 0)})
        out += [x, np.zeros(round(c.get("gap", 0) * sr))]
        t += len(x) / sr + round(c.get("gap", 0) * sr) / sr
    d = VO / rid
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", np.concatenate(out), sr, subtype="PCM_16")
    (d / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1))
    (d / "takes.json").write_text(json.dumps(takes, indent=1))
    for i, w in enumerate(words):
        print(f"{i:3} {w['start']:6.2f} {w['end']:6.2f}  {w['text']}")
    print(f"{t:.2f} s")


if __name__ == "__main__":
    main(sys.argv[1])
