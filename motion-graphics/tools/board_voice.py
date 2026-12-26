"""Cut a new voice track from recorded ones, whole phrases only.

reels/<id>/voice.json is a list, one entry per spoken line of the film:
  {"from": "120-english-blueprint", "words": [0, 8], "gap_after": 0.3, "max_pause": 0.25}   word numbers of the source, both included
  {"from": "...", "a": 1.2, "b": 3.4, "gap_after": 0.3, "text": "..."}                      or seconds of the source
gap_after is counted from the last audible sound to the first sound of the next line; max_pause shortens longer pauses inside a line.
Writes vo.wav, words.json and takes.json into studio/public/vo/<id>/.
"""
import argparse
import json
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[1]
VO = ROOT / "studio/public/vo"
HOP = 0.005
FLOOR = -46.0                                             # dB: below this nobody speaks
PRE, POST = 0.045, 0.12                                   # air kept before the first and after the last sound


def level(x, sr):
    h = int(sr * 0.012)
    e = np.convolve((x ** 2), np.ones(h) / h, "same")[:: int(sr * HOP)]
    return 10 * np.log10(e + 1e-12)


def main():
    ap = argparse.ArgumentParser(description="Cut a voice track from recorded tracks")
    ap.add_argument("id")
    a = ap.parse_args()
    cuts = json.loads((ROOT / "reels" / a.id / "voice.json").read_text())
    src, out, words, takes, problems = {}, [], [], [], []
    for c in cuts:
        if c["from"] not in src:
            x, sr = sf.read(VO / c["from"] / "vo.wav")
            x = x if x.ndim == 1 else x.mean(1)
            src[c["from"]] = (x, sr, json.loads((VO / c["from"] / "words.json").read_text()), level(x, sr))
    if len({s[1] for s in src.values()}) > 1:
        raise SystemExit("the tracks have different sample rates")
    sr = next(iter(src.values()))[1]
    fade = int(0.005 * sr)

    def soften(p):
        p = p.copy()
        r = np.linspace(0, 1, fade)
        p[:fade] *= r
        p[-fade:] *= r[::-1]
        return p

    pieces = []
    for n, c in enumerate(cuts):
        x, _, w, lv = src[c["from"]]
        if "words" in c:
            i, j = c["words"]
            ws = w[i:j + 1]
            s, e = ws[0]["start"], ws[-1]["end"]
            lo = w[i - 1]["start"] + 0.1 if i else 0.0
            hi = w[j + 1]["start"] if j + 1 < len(w) else len(x) / sr
        else:
            s, e = c["a"], c["b"]
            ws = [q for q in w if q["start"] >= s - 0.05 and q["start"] < e - 0.05]
            lo, hi = s - 0.1, e + 0.1
        on = lv > FLOOR
        k = max(0, int(s / HOP))                          # first sound at or around the first word
        while k > max(0, lo / HOP) and on[max(0, k - 12):k].any():
            k -= 1
        while k < len(on) - 1 and not on[k]:
            k += 1
        m = min(len(on) - 1, int(min(e, hi) / HOP))       # last sound; the next word must not be in it
        while m > k and not on[m]:
            m -= 1
        if hi <= e + 0.12 and "words" in c and hi < len(x) / sr:
            q0, q1 = int((ws[-1]["start"] + 0.12) / HOP), int((hi + 0.06) / HOP)
            q = q0 + int(np.argmin(lv[q0:q1]))            # the quietest spot between this word and the next
            if m > q:
                m = q
            if lv[q] > -40:
                problems.append(f"line {n}: the next word starts before this one has ended ({lv[q]:.0f} dB at the cut)")
        while True:                                       # a click or breath long after the last word is not speech
            r = m
            while r > k and on[r]:
                r -= 1
            q = r
            while q > k and not on[q]:
                q -= 1
            if q > k and (m - r) * HOP < 0.1 and (r - q) * HOP > 0.25:
                m = q
            else:
                break
        t0, t1 = k * HOP, m * HOP
        ws = [dict(q) for q in ws]
        r = None
        for z in range(k, m + 1):                         # after a pause the word starts where the sound does
            if not on[z] and r is None:
                r = z
            if on[z] and r is not None:
                if (z - r) * HOP > 0.15:
                    q = next((q for q in ws if q["start"] > r * HOP - 0.05), None)
                    if q and abs(q["start"] - z * HOP) < 0.45:
                        q["start"] = z * HOP
                r = None
        spans = [[max(0.0, t0 - PRE), min(t1 + POST, len(x) / sr, max(t1 + 0.02, hi - 0.02))]]
        mp = c.get("max_pause")
        if mp:
            r = None
            for z in range(k, m + 1):
                if not on[z] and r is None:
                    r = z
                if on[z] and r is not None:
                    if (z - r) * HOP > mp:
                        extra = (z - r) * HOP - mp
                        mid = (r + z) * HOP / 2 + 0.03    # leave the tail of a word longer than the air before the next
                        spans[-1][1] = mid - extra / 2
                        spans.append([mid + extra / 2, 0])
                    r = None
            spans[-1][1] = spans[-1][1] or min(t1 + POST, len(x) / sr, max(t1 + 0.02, hi - 0.02))
        body = x[int(t0 * sr):int(t1 * sr)]
        loud = body[np.abs(body) > 0.01]
        pieces.append(dict(c=c, n=n, ws=ws, t0=t0, t1=t1, spans=spans, rms=20 * np.log10(np.sqrt((loud ** 2).mean()))))
    # tracks are matched as wholes: the reader's own accents inside one track stay
    names = list(dict.fromkeys(p["c"]["from"] for p in pieces))
    mean = {f: np.mean([p["rms"] for p in pieces if p["c"]["from"] == f]) for f in names}
    main_track = max(names, key=lambda f: sum(p["c"]["from"] == f for p in pieces))
    near = [p["rms"] for p in pieces if p["c"]["from"] == main_track][-3:]
    gain = {f: 0.0 if f == main_track else float(np.clip(np.mean(near) - mean[f], -4, 4)) for f in names}
    speech = 0.0                                          # where the first sound of the next line falls
    total = np.zeros(int(90 * sr))
    for p in pieces:
        x, _, _, lv = src[p["c"]["from"]]
        g = 10 ** ((gain[p["c"]["from"]] + p["c"].get("db", 0)) / 20)
        lead = p["t0"] - p["spans"][0][0]
        at = speech - lead
        if at < 0:
            p["spans"][0][0] -= at
            at = 0.0
        maps = []
        for s, e in p["spans"]:
            q = soften(x[int(round(s * sr)):int(round(e * sr))]) * g
            i = int(round(at * sr))
            total[i:i + len(q)] += q
            maps.append((s, e, at))
            at += e - s
        place = lambda t: next((o + min(max(t, s), e) - s for s, e, o in maps if t <= e), maps[-1][2] + maps[-1][1] - maps[-1][0])  # noqa: E731,B023
        end = place(p["t1"])
        for z, q in enumerate(p["ws"]):
            hi = p["ws"][z + 1]["start"] if z + 1 < len(p["ws"]) else p["t1"]
            e0, e1 = int(max(q["start"], 0) / HOP), max(int(min(q["end"], hi) / HOP), int(max(q["start"], 0) / HOP) + 1)
            on = np.nonzero(lv[e0 + 1:max(e1 - 1, e0 + 2)] > FLOOR)[0] + 1
            s_, e_ = ((e0 + on[0]) * HOP, (e0 + on[-1] + 1) * HOP) if len(on) else (q["start"], q["end"])
            words.append({"text": q["text"], "start": round(place(s_), 3), "end": round(place(e_), 3), "line": p["n"]})
        takes.append({"line": p["n"], "from": p["c"]["from"], "cut": [round(p["t0"], 3), round(p["t1"], 3)], "start": round(speech, 3), "length": round(end - speech, 3), "gap_after": p["c"].get("gap_after", 0), "gain_db": round(20 * np.log10(g), 2)})
        speech = end + p["c"].get("gap_after", 0)
        stop = at
    out = total[: int(stop * sr)]
    d = VO / a.id
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", out, sr, subtype="PCM_24")
    (d / "words.json").write_text(json.dumps(words, indent=1, ensure_ascii=False))
    (d / "takes.json").write_text(json.dumps(takes, indent=1))
    for t in takes:
        print(t["line"], f'{t["start"]:6.2f} to {t["start"] + t["length"]:6.2f}', " ".join(w["text"] for w in words if w["line"] == t["line"]), t["gain_db"], "dB")
    print("speech ends", round(end, 2), "peak", round(20 * np.log10(np.abs(out).max()), 1), "dB", *problems, sep="\n")


if __name__ == "__main__":
    main()
