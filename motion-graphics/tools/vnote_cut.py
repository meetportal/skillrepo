"""Cut a new voice track from recorded ones: python tools/vnote_cut.py <id>

Reads studio/public/vo/<id>/takes.json: {"tail": 0.8, "takes": [{"track": "67-...", "line": 0, "at": 0.3, "text": "optional: a part of the line", "gain": 0}]}
A take is one whole line of a track, or the words `from_word`..`to_word` (counted inside the line). The cut points are moved into the
silence around the words, so breaths and endings stay whole, and faded over 5 ms. Writes vo.wav and words.json next to it."""
import json
import pathlib
import sys

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = ROOT / "studio/public/vo"
HOP = 0.005


def level(x, r):
    h = int(r * HOP)
    n = len(x) // h
    return 20 * np.log10(np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1)) + 1e-7)


def edge(db, t, way, limit, floor=-45):
    """from t go outwards until 50 ms are quiet; never past the neighbour's word"""
    i, end = int(t / HOP), int(limit / HOP)
    while 0 < i < len(db) and (i - end) * way < 0:
        seg = db[i:i + 10] if way > 0 else db[max(0, i - 10):i]
        if len(seg) == 0 or seg.max() < floor:
            break
        i += way
    return i * HOP


def main():
    vid = sys.argv[1]
    spec = json.loads((VO / vid / "takes.json").read_text())
    out, words, rate, end = None, [], None, 0
    parts = []
    for n, t in enumerate(spec["takes"]):
        x, r = sf.read(VO / t["track"] / "vo.wav")
        x = x if x.ndim == 1 else x.mean(1)
        rate = rate or r
        assert r == rate, "tracks differ in sample rate"
        w = json.loads((VO / t["track"] / "words.json").read_text())
        line = [i for i, v in enumerate(w) if v["line"] == t["line"]]
        pick = line[t.get("from_word", 0): t.get("to_word", len(line) - 1) + 1]
        db = level(x, r)
        # the timing of last words often runs into the pause: start looking for the end from the middle of the last word
        a0, b0 = w[pick[0]]["start"], w[pick[-1]]
        nxt = w[pick[-1] + 1]["start"] if pick[-1] + 1 < len(w) else len(x) / r
        prv = w[pick[0] - 1]["end"] - 0.25 if pick[0] else 0
        loud = np.where(db[int(a0 / HOP):int(min(b0["end"], nxt) / HOP)] > -38)[0]
        a = edge(db, a0 + loud[0] * HOP, -1, prv)
        b = edge(db, a0 + (loud[-1] + 1) * HOP, 1, nxt)
        if "end" in t:
            b = min(b, t["end"])
        a, b = max(0, a - 0.02), min(len(x) / r, b + 0.03)
        s = x[int(a * r):int(b * r)] * 10 ** (t.get("gain", 0) / 20)
        k = int(0.005 * r)
        s[:k] *= np.linspace(0, 1, k)
        s[-k:] *= np.linspace(1, 0, k)
        at = t["at"] - 0.02
        if at < end - 1e-3:
            raise SystemExit(f"take {n} starts at {at:.2f} but the one before ends at {end:.2f}")
        end = at + b - a
        parts.append((at, s))
        for i in pick:
            words.append({"text": t.get("show", {}).get(w[i]["text"], w[i]["text"]), "start": round(max(at, w[i]["start"] - a + at), 3), "end": round(min(end, w[i]["end"] - a + at), 3), "line": n})
        print(f"{n:2d} {at:6.2f} {end:6.2f}  {' '.join(w[i]['text'] for i in pick)}")
    out = np.zeros(int((end + spec.get("tail", 0.8)) * rate))
    for at, s in parts:
        i = int(at * rate)
        out[i:i + len(s)] += s
    sf.write(VO / vid / "vo.wav", out, rate, subtype="PCM_16")
    (VO / vid / "words.json").write_text(json.dumps(words, indent=1, ensure_ascii=False))
    print("length", round(len(out) / rate, 2))


if __name__ == "__main__":
    main()
