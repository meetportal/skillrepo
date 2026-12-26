"""Cut a new voice track out of recorded ones, from a small plan: reels/<id>/voice.json. Nothing is generated.

    python tools/cast_voice.py <reel id>            cut, write, check
    python tools/cast_voice.py <reel id> --look     only show what would be cut

Plan:
    {"title": "...", "source": "108-english-sports-broadcast", "lead": 0.05, "tail": 0.1,
     "say": {"mailinfra.co": "M EY L IH N F R AH D AA T K OW"},          sounds of words no dictionary has (ARPAbet)
     "lines": [{"text": "Oh no. They're using their main domain.",       must stand word for word in the source
                "gap": 0.55,                                              silence you hear after it, last sound to first sound
                "source": "46-...",                                       another track of the SAME voice, if needed
                "tighten": {"no.": 0.30},                                 shorten the silence after this word, never below what is there
                "onset": {"roll...": 27.12},                              a word start read off the spectrogram (time in the source), where the ear of the tool is unsure
                "db": 0, "nth": 0}]}                                      level; which one, if the text occurs more than once

words.json of a source is only roughly right, so every word is found again in the sound: pocketsphinx (pip install pocketsphinx, model
included, English) lays the known text on the waveform, then stops (p, t, k, b, d, g) are moved from their silence to their burst.
Without pocketsphinx the old times are used, moved to the nearest rise, and the tool says so.
Writes studio/public/vo/<id>/{vo.wav,words.json,takes.json} and reels/<id>/script.json, then aligns the new wav again and compares."""
import argparse
import json
import pathlib
import re

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = pathlib.Path(__file__).resolve().parents[1]
VO, REELS = ROOT / "studio/public/vo", ROOT / "reels"
HOP = 0.005
FADE = 0.005
EDGE = 32          # dB under the loudest 10 ms of a line: here a listener's word ends
TAIL = 60          # and here nothing is left of its ring
norm = lambda w: re.sub(r"[^a-z0-9.']", "", w.lower()).strip(".")  # noqa: E731


def level(x, sr):
    """dBFS of 10 ms windows, one every HOP, centred"""
    h, w = int(HOP * sr), int(0.010 * sr)
    c = np.concatenate([[0], np.cumsum(np.pad(x, (w // 2, w)) ** 2)])
    i = np.arange(0, len(x), h)
    return 10 * np.log10((c[i + w] - c[i]) / w + 1e-12)


class Track:
    def __init__(self, name, say):
        self.name, self.say = name, say
        self.x, self.sr = sf.read(VO / name / "vo.wav")
        self.x = self.x if self.x.ndim == 1 else self.x.mean(1)
        self.words = json.loads((VO / name / "words.json").read_text())
        takes = VO / name / "takes.json"
        self.takes = {t["line"]: t for t in json.loads(takes.read_text())} if takes.exists() else {}
        f = REELS / name / "script.json"
        self.script = json.loads(f.read_text()) if f.exists() else {}
        self.e = level(self.x, self.sr)
        self.done = {}

    def find(self, text, nth=0):
        want, have = [norm(w) for w in text.split()], [norm(w["text"]) for w in self.words]
        hits = [i for i in range(len(have) - len(want) + 1) if have[i:i + len(want)] == want]
        if len(hits) <= nth:
            raise SystemExit(f"'{text}' is not in {self.name} word for word")
        return hits[nth], hits[nth] + len(want) - 1

    def at(self, t):
        return self.e[int(np.clip(round(t / HOP), 0, len(self.e) - 1))]

    def line(self, k):
        """true (start, end) of every word of source line k -> {index: (start, end)}"""
        if k in self.done:
            return self.done[k]
        idx = [i for i, w in enumerate(self.words) if w["line"] == k]
        old = [(self.words[i]["start"], self.words[i]["end"]) for i in idx]
        t = self.takes.get(k)
        a = max(0.0, (t["start"] if t else old[0][0]) - 0.06)
        b = min(len(self.x) / self.sr, (t["start"] + t["length"] if t else old[-1][1]) + 0.04)
        seg = align(self.x[int(a * self.sr):int(b * self.sr)], self.sr, [self.words[i]["text"] for i in idx], self.say)
        rough = [(a + s, a + e) for s, e in seg] if seg else old
        i0, i1 = int(a / HOP), int(b / HOP)
        top = self.e[i0:i1].max()
        out = []
        for n, (s, e) in enumerate(rough):
            w, u = norm(self.words[idx[n]]["text"]), s
            stop = w[0] in "ptkcbdgq" and w[:2] not in ("ch", "ce", "ci", "kn")
            p, q = int(max(a, s - (0.04 if stop or n == 0 else 0.01), out[-1][0] + 0.04 if out else a) / HOP), int(min(s + 0.13, e - 0.02) / HOP)
            z = self.e[p:q]
            m = int(z.argmin()) if len(z) else 0
            if len(z) and z[m] < top - (11 if stop else EDGE):     # a closure or a pause: the word starts where the sound comes back
                line = max(z[m] + 5, top - 24)
                up = np.flatnonzero(z[m:] > line)
                u = (p + m + up[0]) * HOP if len(up) else s
            elif n == 0:                                  # already running: back to its beginning
                while u > a and self.at(u) > top - EDGE:
                    u -= HOP
            out.append([u, e])
        for j, w in enumerate(out):                       # end: the last loud moment before the next word
            stop = out[j + 1][0] if j + 1 < len(out) else b
            z = self.e[int(max(w[0], stop - 0.08) / HOP):int(stop / HOP)]
            u = stop - HOP * (len(z) - int(z.argmin()) if len(z) and z.min() < top - EDGE else 1)      # not the rise of the next word
            while u > w[0] + 0.05 and self.at(u) < top - EDGE:
                u -= HOP
            w[1] = max(w[0] + 0.03, min(stop, u + HOP))
        self.done[k] = {i: tuple(w) for i, w in zip(idx, out)}
        return self.done[k]

    def cut(self, i, j):
        """samples to take for words i..j: a little air before the first sound, the ring after the last -> (from, first sound, last sound, to)"""
        a, b = self.line(self.words[i]["line"])[i][0], self.line(self.words[j]["line"])[j][1]
        top = self.e[int(a / HOP):int(b / HOP)].max()
        lo = self.line(self.words[i]["line"]).get(i - 1, (0, 0))[1]
        hi = self.line(self.words[j]["line"]).get(j + 1, (1e9, 0))[0]
        s = max(a - 0.045, (a + lo) / 2 if a - lo < 0.09 else a - 0.045, 0)
        e = b
        while e < min(b + 0.45, hi - 0.07, len(self.x) / self.sr - HOP) and self.at(e) > top - TAIL:
            e += HOP
        return s, a, b, e


def align(x, sr, words, say):
    """[(start, end)] of the known words in x, or None without pocketsphinx"""
    try:
        from pocketsphinx import Decoder
    except ImportError:
        return None
    y = signal.resample_poly(x, 16000, sr)
    y = (np.clip(y, -1, 1) * 32000 + np.random.default_rng(0).normal(0, 6, len(y))).astype(np.int16)      # digital silence upsets the features
    d = Decoder(samprate=16000, bestpath=False, loglevel="FATAL")
    for w, p in say.items():
        d.add_word(norm(w), p, True)
    miss = [w for w in words if d.lookup_word(norm(w)) is None]
    if miss:
        raise SystemExit(f"no sounds known for {miss}: add them to \"say\" in voice.json")
    d.set_align_text(" ".join(norm(w) for w in words))
    d.start_utt()
    d.process_raw(y.tobytes(), full_utt=True)
    d.end_utt()
    out = [(s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word[0] not in "<[("]
    return out if len(out) == len(words) else None


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("id")
    ap.add_argument("--look", action="store_true")
    o = ap.parse_args()
    plan = json.loads((REELS / o.id / "voice.json").read_text())
    say, tracks, parts = plan.get("say", {}), {}, []
    for n, L in enumerate(plan["lines"]):
        name = L.get("source", plan["source"])
        T = tracks.setdefault(name, None) or Track(name, say)
        tracks[name] = T
        i, j = T.find(L["text"], L.get("nth", 0))
        s, a, b, e = T.cut(i, j)
        W = {k: w for q in {T.words[i]["line"], T.words[j]["line"]} for k, w in T.line(q).items() if i <= k <= j}
        for w, t in L.get("onset", {}).items():
            k = next(k for k in W if norm(T.words[k]["text"]) == norm(w))
            W[k] = (t, W[k][1])
            if k - 1 in W:
                W[k - 1] = (W[k - 1][0], min(W[k - 1][1], t))
        cuts = []                              # silences to shorten: (from, to) in source time, only where it is really quiet
        for k in range(i, j):
            want = next((v for w, v in L.get("tighten", {}).items() if norm(w) == norm(T.words[k]["text"])), None)
            p, q = W[k][1], W[k + 1][0]
            if want is not None and q - p > want + 0.02:
                c, h = q - 0.03 - (q - p - want), q - 0.03
                if T.e[int(c / HOP):int(h / HOP)].max() > T.e[int(a / HOP):int(b / HOP)].max() - 38:
                    print(f"  !! {T.words[k]['text']}: the pause is not quiet enough to shorten")
                    continue
                cuts.append((c, h))
        parts.append(dict(T=T, L=L, W=W, s=s, a=a, b=b, e=e, cuts=cuts, line=T.words[i]["line"]))
    if len({T.script.get("voice_name") for T in tracks.values()}) > 1:
        print("  !! the sources are not one speaker")
    sr = parts[0]["T"].sr
    pos, words, takes, placed = plan.get("lead", 0.05), [], [], []
    for n, p in enumerate(parts):
        T, at = p["T"], pos - (p["a"] - p["s"])          # where the first sample goes
        edges = [p["s"], *[t for c in p["cuts"] for t in c], p["e"]]
        q, shift = at, []
        for a, b in zip(edges[::2], edges[1::2]):
            x = T.x[int(round(a * sr)):int(round(b * sr))].copy() * 10 ** (p["L"].get("db", 0) / 20)
            m = int(FADE * sr)
            x[:m] *= np.linspace(0, 1, m)
            x[-m:] *= np.linspace(1, 0, m)
            placed.append((q, x))
            shift.append((a, b, q - a))
            q += b - a
        move = lambda t: next((t + d for a, b, d in shift if t <= b), t + shift[-1][2])  # noqa: B023,E731
        for k, (a, b) in p["W"].items():
            words.append({"text": T.words[k]["text"], "start": round(move(a), 3), "end": round(move(b), 3), "line": n})
        first, last, gap = pos, move(p["b"]), p["L"].get("gap", 0.35) if n + 1 < len(parts) else 0.0
        takes.append({"line": n, "take": T.takes.get(p["line"], {}).get("take", 1), "start": round(first, 3), "length": round(last - first, 3), "gap_after": gap,
                      "source": T.name, "from": round(p["s"], 3), "to": round(p["e"], 3)})
        print(f"{n:2d}  {first:6.2f} to {last:6.2f}  gap {gap:.2f}  {p['L']['text']}   [{T.name} {p['s']:.2f} to {p['e']:.2f}]")
        pos = last + gap
    end = max(max(q + len(x) / sr for q, x in placed), pos + plan.get("tail", 0.1))
    print(f"track {end:.2f} s")
    if o.look:
        return
    out = np.zeros(int(round(end * sr)) + 1)
    for q, x in placed:
        i = int(round(q * sr))
        x, i = x[max(0, -i):], max(0, i)
        out[i:i + len(x)] += x[:len(out) - i]
    out = out[:int(round(end * sr))]
    d = VO / o.id
    d.mkdir(parents=True, exist_ok=True)
    sf.write(d / "vo.wav", out, sr, subtype="PCM_24")
    (d / "words.json").write_text(json.dumps(words, indent=1))
    (d / "takes.json").write_text(json.dumps(takes, indent=1))
    S = parts[0]["T"].script
    old = {norm(L["text"].split("=")[0]): L["text"] for p in parts for L in p["T"].script.get("lines", [])}
    (REELS / o.id / "script.json").write_text(json.dumps({"title": plan.get("title", S.get("title", o.id)), "language": S.get("language", ""), **{k: S[k] for k in ("voice_id", "voice_name", "model_id", "voice_settings") if k in S},
                                                          "takes": S.get("takes", 1), "lines": [{"text": old.get(norm(p["L"]["text"]), p["L"]["text"]), "gap_after": t["gap_after"]} for p, t in zip(parts, takes)]}, indent=1, ensure_ascii=False) + "\n")
    check(o.id, say, {(n, norm(w)) for n, L in enumerate(plan["lines"]) for w in L.get("onset", {})})


def check(name, say, hand=()):
    """hear the new file with fresh ears: align it again, compare every onset; look at the pauses"""
    N, worst, bad = Track(name, say), (0, ""), []
    if align(N.x[:N.sr], N.sr, [], {}) is None:
        print("!! pocketsphinx is missing: word times are only as good as those of the source")
    for t in N.takes.values():
        for i, (s, e) in N.line(t["line"]).items():
            w = N.words[i]
            d = s - w["start"]
            if (t["line"], norm(w["text"])) in hand:
                print(f"  {w['text']} {w['start']:.2f} set by hand (the tool hears {s:.2f})")
                continue
            worst = max(worst, (abs(d), w["text"]))
            if abs(d) > 0.03:
                bad.append(f"{w['text']} {w['start']:.2f} against {s:.2f}")
    print(f"check: {len(N.words)} words aligned again, worst onset {worst[0] * 1000:.0f} ms ({worst[1]}); peak {20 * np.log10(np.abs(N.x).max()):.1f} dBFS")
    for b in bad:
        print("  !!", b)
    jump = np.abs(np.diff(N.x))
    for t in N.takes.values():
        for q in (t["start"] - 0.045, t["start"] + t["length"]):
            i = int(max(0, q) * N.sr)
            if jump[max(0, i - 200):i + 200].max(initial=0) > 0.2:
                print(f"  !! click near {q:.2f}")


if __name__ == "__main__":
    main()
