"""Cut a voice track from recorded tracks of one speaker: whole sentences or clean phrases, natural pauses, no clipped breaths.
reels/<id>/voice.json: {"lead": 0, "phrases": [{"from": "<reel id>", "words": [first, last], "gap": 0.3, "gain": 0}]}
"tempo": 1.04 speaks 4 percent faster at the same pitch (more than 1.06 is heard).
Word numbers are those of studio/public/vo/<from>/words.json, both included; gap is the pause after the phrase in seconds.
Cut points are looked for in the quiet between words. Writes studio/public/vo/<id>/{vo.wav,words.json,takes.json}.
  python tools/stage_voice.py <id>          python tools/stage_voice.py --words <reel id>   (lists word numbers)"""
import json
import pathlib
import subprocess
import sys

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[1]
VO = ROOT / "studio/public/vo"


def load(rid):
    x, sr = sf.read(VO / rid / "vo.wav")
    return (x if x.ndim == 1 else x.mean(1)), sr, json.loads((VO / rid / "words.json").read_text())


def quiet_edge(x, sr, a, b, first):
    """between a and b: the last moment that is still quiet before speech (first) or the first quiet one after it"""
    h = int(sr * 0.005)
    ia, ib = int(max(a, 0) * sr), int(min(b, len(x) / sr) * sr)
    r = np.array([np.sqrt((x[i:i + h] ** 2).mean() + 1e-12) for i in range(ia, max(ib - h, ia + h), h)])
    loud = np.where(r > max(r.max() * 0.03, 10 ** (-48 / 20)))[0]
    if not len(loud):
        return b if first else a
    return (ia + (loud[0] - 7) * h) / sr if first else (ia + (loud[-1] + 13) * h) / sr


def main():
    if sys.argv[1] == "--words":
        for i, w in enumerate(load(sys.argv[2])[2]):
            print(i, w["text"], w["start"], w["end"])
        return
    rid = sys.argv[1]
    plan = json.loads((ROOT / "reels" / rid / "voice.json").read_text())
    out, words, takes, sr = [], [], [], None
    names = {json.loads((ROOT / "reels" / p["from"] / "script.json").read_text()).get("voice_name") for p in plan["phrases"]}
    if len(names) > 1:
        raise SystemExit(f"more than one speaker: {names}")
    t = float(plan.get("lead", 0))
    for n, p in enumerate(plan["phrases"]):
        x, s, w = load(p["from"])
        if sr and s != sr:
            raise SystemExit("sample rates differ")
        if sr is None:
            sr = s
            out.append(np.zeros(int(t * sr)))
        i, j = p["words"]
        before = w[i - 1]["end"] - 0.25 if i else 0
        after = w[j + 1]["start"] + 0.12 if j + 1 < len(w) else len(x) / sr
        a = max(quiet_edge(x, sr, max(w[i]["start"] - 0.12, before), w[i]["end"], True), 0)
        b = quiet_edge(x, sr, w[j]["start"], min(w[j]["end"], after), False)
        c = x[int(a * sr):int(b * sr)] * 10 ** (p.get("gain", 0) / 20)
        f = int(0.005 * sr)
        c[:f] *= np.linspace(0, 1, f)
        c[-f:] *= np.linspace(1, 0, f)
        t0 = sum(map(len, out)) / sr
        for k in range(i, j + 1):
            words.append({"text": w[k]["text"], "start": round(max(w[k]["start"] - a, 0) + t0, 3), "end": round(min(w[k]["end"], b) - a + t0, 3), "line": n})
        takes.append({"line": n, "from": p["from"], "words": [i, j], "start": round(t0, 3), "length": round(len(c) / sr, 3), "gap_after": p.get("gap", 0)})
        out += [c, np.zeros(int(p.get("gap", 0) * sr))]
    y = np.concatenate(out)
    k = float(plan.get("tempo", 1))
    if k != 1:
        raw = np.asarray(y, "f4").tobytes()
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={k}", "-f", "f32le", "-"], input=raw, capture_output=True, check=True)
        y = np.frombuffer(r.stdout, "f4")
        for q in words + takes:
            for n in ("start", "end", "length", "gap_after"):
                if n in q:
                    q[n] = round(q[n] / k, 3)
    d = VO / rid
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", y, sr, subtype="PCM_16")
    (d / "words.json").write_text(json.dumps(words, indent=1, ensure_ascii=False))
    (d / "takes.json").write_text(json.dumps(takes, indent=1))
    for q in takes:
        print(q["line"], q["start"], round(q["start"] + q["length"], 2), " ".join(k["text"] for k in words if k["line"] == q["line"]))
    print("length", round(len(y) / sr, 2))


if __name__ == "__main__":
    main()
