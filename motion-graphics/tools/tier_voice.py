"""Cuts a new voice track out of recorded ones: whole sentences or clean phrases, 5 ms fades, one speaker, the gaps you choose.
  python tools/tier_voice.py <id>      reads reels/<id>/voice.json, writes studio/public/vo/<id>/vo.wav, words.json, takes.json
voice.json: {"pieces": [{"from": "<track>", "cut": [a, b], "text": "...", "gap": 0.3}]}   seconds in the old track; gap = silence after
  python tools/tier_voice.py --spans <track>     the spoken stretches of a track, to choose cuts from"""
import json
import pathlib
import re
import sys

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parent.parent
VO = ROOT / "studio/public/vo"


def load(name):
    x, sr = sf.read(VO / name / "vo.wav")
    return (x.mean(1) if x.ndim > 1 else x), sr


def envelope(x, sr):
    h = sr // 100
    return 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-6)


def spans(x, sr, floor=-45, join=0.12):
    out, s = [], None
    for i, v in enumerate(np.r_[envelope(x, sr) > floor, False]):
        if v and s is None:
            s = i
        if not v and s is not None:
            if out and s / 100 - out[-1][1] < join:
                out[-1][1] = i / 100
            elif i - s > 3:
                out.append([s / 100, i / 100])
            s = None
    return out


def main(rid):
    plan = json.loads((ROOT / "reels" / rid / "voice.json").read_text())
    speakers = {p["from"]: json.loads((ROOT / "reels" / p["from"] / "script.json").read_text()).get("voice_name", "?") for p in plan["pieces"]}
    if len({v.split()[0] for v in speakers.values()}) > 1:
        raise SystemExit(f"more than one speaker: {speakers}")
    tracks, out, words, takes = {}, [], [], []
    t, ref = plan.get("lead_in", 0.0), None
    for i, p in enumerate(plan["pieces"]):
        if p["from"] not in tracks:
            tracks[p["from"]] = load(p["from"])
        x, sr = tracks[p["from"]]
        e = envelope(x, sr)
        level = e[e > -35].mean()
        ref = level if ref is None else ref
        a, b = (int(round(s * sr)) for s in p["cut"])
        y = x[a:b].copy() * 10 ** ((ref - level) / 20)
        for name, s in (("start", y[:sr // 200]), ("end", y[-sr // 200:])):
            if 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-6) > -38:
                print(f"!! piece {i} '{p['text']}' is loud at its {name}: the cut goes through a sound")
        n = sr // 200
        y[:n] *= np.linspace(0, 1, n)
        y[-n:] *= np.linspace(1, 0, n)
        old = json.loads((VO / p["from"] / "words.json").read_text())
        mine = p["text"].split()
        plain = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())  # noqa: E731
        cand = [w for w in old if w["end"] > p["cut"][0] - 0.1 and w["start"] < p["cut"][1] + 0.1]
        k = next((k for k in range(len(cand)) if [plain(w["text"]) for w in cand[k:k + len(mine)]] == [plain(m) for m in mine]), None)
        if k is None:
            raise SystemExit(f"piece {i}: '{p['text']}' is not what is said there: {[w['text'] for w in cand]}")
        for w, m in zip(cand[k:], mine):
            s = max(0, w["start"] - p["cut"][0])
            words.append({"text": m, "start": round(t + s, 3), "end": round(t + min(w["end"] - p["cut"][0], len(y) / sr), 3), "line": i})
        takes.append({"line": i, "text": p["text"], "from": p["from"], "cut": p["cut"], "start": round(t, 3), "length": round(len(y) / sr, 3), "gap_after": p["gap"]})
        out += [y, np.zeros(int(round(p["gap"] * sr)))]
        t += (len(y) + len(out[-1])) / sr
    track = np.concatenate([np.zeros(int(plan.get("lead_in", 0) * sr)), *out])
    d = VO / rid
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", track, sr, subtype="PCM_16")
    (d / "words.json").write_text(json.dumps(words, indent=1))
    (d / "takes.json").write_text(json.dumps(takes, indent=1))
    print(f"{len(track) / sr:.2f} s, {len(words)} words, peak {20 * np.log10(abs(track).max()):.1f} dB")
    for k in takes:
        print(f"  {k['line']:2d}  {k['start']:6.2f} to {k['start'] + k['length']:6.2f}  {k['text']}")


if __name__ == "__main__":
    if sys.argv[1] == "--spans":
        print("  ".join(f"{a:.2f}-{b:.2f}" for a, b in spans(*load(sys.argv[2]))))
    else:
        main(sys.argv[1])
