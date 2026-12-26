"""Cut a voice from recorded tracks: python tools/pixel_voice.py reels/<id>/voice.json <id>"""
import json, pathlib, sys
import numpy as np, soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[1]
SR = 48000


def main(plan, rid):
    plan = json.loads(pathlib.Path(plan).read_text())
    out, words, takes, tracks = np.zeros(int(plan["seconds"] * SR), np.float32), [], [], {}
    end = 0
    for n, c in enumerate(plan["cuts"]):
        d = ROOT / "studio/public/vo" / c["src"]
        if c["src"] not in tracks:
            x, sr = sf.read(d / "vo.wav", dtype="float32")
            assert sr == SR, d
            tracks[c["src"]] = (x if x.ndim == 1 else x.mean(1), json.loads((d / "words.json").read_text()))
        x, ws = tracks[c["src"]]
        a = x[int(c["from"] * SR):int(c["to"] * SR)].copy()
        for side, name in ((a[:480], "start"), (a[-480:], "end")):
            db = 20 * np.log10(np.sqrt(np.mean(side ** 2)) + 1e-7)
            if db > -42:
                print(f"cut {n} {name}: {db:.0f} dB, clips a sound")
        loud = np.sqrt(np.mean(a[np.abs(a) > 0.01] ** 2))
        a *= min(1.6, plan.get("rms", 0.13) / loud) if c["src"] != plan["cuts"][0]["src"] else 1
        f = int(0.005 * SR)
        a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        if c["at"] < end - 1e-3:
            print(f"cut {n} starts {end - c['at']:.2f}s before the last one ends")
        i = int(c["at"] * SR)
        out[i:i + len(a)] += a[:len(out) - i]
        end = c["at"] + c["to"] - c["from"]
        if "text" in c:
            parts = c["text"].split()
            edge = np.cumsum([0] + [len(q) + 1 for q in parts]) / sum(len(q) + 1 for q in parts) * (end - c["at"] - 0.1) + c["at"] + 0.03
            words += [{"text": q, "start": round(float(edge[i]), 3), "end": round(float(edge[i + 1]), 3), "line": n} for i, q in enumerate(parts)]
        for w in ws if "text" not in c else ():
            if w["start"] >= c["from"] - 0.06 and w["start"] < c["to"] - 0.05:
                words.append({"text": w["text"], "start": round(max(c["at"], w["start"] - c["from"] + c["at"]), 3), "end": round(min(end, w["end"] - c["from"] + c["at"]), 3), "line": n})
        takes.append({**c, "line": n, "rms_db": round(float(20 * np.log10(loud)), 1), "text": " ".join(w["text"] for w in words if w["line"] == n)})
        print(f"[{len(words) - sum(w['line'] == n for w in words)}] {c['at']:6.2f}-{end:5.2f}  gap to next {plan['cuts'][n + 1]['at'] - end if n + 1 < len(plan['cuts']) else plan['seconds'] - end:.2f}  {takes[-1]['rms_db']} dB  {takes[-1]['text']}")
    d = ROOT / "studio/public/vo" / rid
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", out, SR, subtype="PCM_16")
    (d / "words.json").write_text(json.dumps(words, indent=0)); (d / "takes.json").write_text(json.dumps(takes, indent=1))


main(*sys.argv[1:3])
