"""Judge a film's plan before anything is traced: cast_check.py <id> [--part] (part: skip the rules for a whole film). Rules of motion-build plus what went wrong in the first broadcast films."""
import json
import math
import re
import sys

import numpy as np

import cast_core as cc
import cast_gfx as gfx


def main(rid, part=False):
    F = cc.Film(rid); bad, note = [], []; S = F.shots
    if not 24 <= F.duration < 30: bad.append(f"length {F.duration} s, wanted 24 to 29")
    if F.words and F.vo_at + F.words[-1]["end"] > F.duration - .3: bad.append("the voice runs into the end")
    if len(S) < 8: bad.append(f"only {len(S)} shots")
    if not any(s["mode"] == "dolly" for s in S): bad.append("no camera that really travels (mode dolly)")
    fr = []
    for s in S:
        L = s["t1"] - s["t0"]; c = F.cam(s, (s["t0"] + s["t1"]) / 2); d = -c.B[:, 2]; fr.append((s["name"], c.at, d, c.F / max(.05, c.focus)))
        if L > F.duration * .25: bad.append(f"{s['name']}: {L:.1f} s, more than a quarter of the film")
        if L < .5: note.append(f"{s['name']}: only {L:.2f} s")
        for a, b in s.get("clock", []): F.t(a)
        for r in s.get("reads", []):                       # words in the world: {"text", "at": centre, "h": height of the capitals in m, "w": width}
            t = F.t(r["when"]) if "when" in r else s["t1"] - .1; q = F.cam(s, t); p = q.px(r["at"])[0]; k = q.F / p[2]; h, w = r["h"] * k, r.get("w", 0) * k; x0, x1, y0, y1 = p[0] - w / 2, p[0] + w / 2, p[1] - h / 2, p[1] + h / 2
            if h < 150: bad.append(f"{s['name']}: {r['text']} is only {h:.0f} px high")
            elif h < 195: note.append(f"{s['name']}: {r['text']} {h:.0f} px high")
            if x0 < 65 or x1 > 1015 or y0 < 262 or y1 > 1305: bad.append(f"{s['name']}: {r['text']} leaves the safe area: x {x0:.0f}-{x1:.0f}, y {y0:.0f}-{y1:.0f}")
    n = 0; kinds = []
    for name, at, d, z in fr:                              # another framing = other direction by 25 degrees, other size by 1.6, or another place
        if all(math.degrees(math.acos(min(1, float(d @ q[2])))) > 25 or max(z / q[3], q[3] / z) > 1.6 for q in kinds): kinds.append((name, at, d, z))
    if len(kinds) < 6: bad.append(f"only {len(kinds)} different framings: {[k[0] for k in kinds]}")
    for a, b in zip(fr, fr[1:]):
        if math.degrees(math.acos(min(1, float(a[2] @ b[2])))) < 20 and max(a[3] / b[3], b[3] / a[3]) < 1.5 and np.linalg.norm(a[1] - b[1]) < 1: bad.append(f"{a[0]} and {b[0]} follow each other with nearly the same picture")
    texts = []
    for g in F.d.get("graphics", []):
        F.t(g["at"]); L = g.get("text"); L = L if isinstance(L, list) else [L] if L else []; texts += L
        if g["kind"] == "slab":
            for l in L:
                w = gfx.word(l, g.get("size", 200), (0, 0, 0), 3).shape[1]
                if g.get("size", 200) * min(1, 850 / w) < 150: bad.append(f"slab {l}: {g.get('size', 200) * min(1, 850 / w):.0f} px high, use two lines")
            if g.get("y", 1290) > 1300 or g.get("y", 1290) - len(L) * g.get("size", 200) * 1.48 < 262: bad.append(f"slab {L} leaves y 270 to 1300")
        if "until" in g and g["kind"] in ("slab", "tag") and F.t(g["until"]) - F.t(g["at"]) < .7: note.append(f"{L}: on screen only {F.t(g['until']) - F.t(g['at']):.2f} s")
    src_ = (F.dir / "place.py").read_text() if (F.dir / "place.py").exists() else ""
    for q in {q for s in S for q in F.states_of(s)}:
        if src_ and f'"{q}": {{' not in src_: bad.append(f"light state {q} is not written in place.py")
    for q in set(re.findall(r'"(?:band|ring|big)": "(\w+)"', src_)):
        if f'"{q}":' not in src_: bad.append(f"screen picture {q} is missing in place.py")
    if F.play and hasattr(F.play, "sounds"):
        try: F.play.sounds(F)
        except Exception as e: bad.append(f"play.py sounds() fails: {type(e).__name__} {e} (it names shots and words of the starter)")
    if F.play and hasattr(F.play, "live"):                 # a slab must not lie on the thing everybody looks at
        for g in F.d.get("graphics", []):
            if g["kind"] != "slab": continue
            t = F.t(g["at"]) + .3; s = F.shot_at(t); o = [q for q in (F.play.live(F, s, t) if s.get("live", True) else []) if "ball" in q]
            if o:
                q = F.cam(s, t).px(o[0]["at"])[0]; L = g["text"] if isinstance(g["text"], list) else [g["text"]]
                if g.get("y", 1290) - len(L) * g.get("size", 200) * 1.5 < q[1] < g.get("y", 1290) and 0 < q[0] < 1080: note.append(f"{s['name']}: the slab {L} lies on the ball at {t:.1f} s")
    texts += [r["text"] for s in S for r in s.get("reads", [])]; src = (F.dir / "place.py").read_text() if (F.dir / "place.py").exists() else ""
    for t in texts + re.findall(r'(?:band|ring|write)\("([^"]+)"', src):
        if re.search(r"\d", t): bad.append(f"digit on screen: {t}")
    L = F.lights
    jumps = [l["t"] for l in L if l["t"] > 0] + [s["t0"] for s, p in zip(S[1:], S) if s.get("light") != p.get("light")]
    for t in jumps:
        if sum(t <= q < t + 1 for q in jumps) > 2: note.append(f"more than two light changes in the second after {t:.1f}: check with flashes.py")
    if part: bad = [b for b in bad if not re.match(r"length|only \d+ (shots|different)|no camera|.*quarter of the film", b)]
    print(f"{rid}: {F.duration} s, {len(S)} shots, {len(kinds)} framings")
    for s in S: print(f"  {s['t0']:6.2f} {s['t1'] - s['t0']:5.2f} s  {s['name']:10s} {s['mode']:7s} {'+'.join(F.states_of(s)):16s} {s.get('what', '')}  | {' '.join(w['text'] for w in F.words if s['t0'] <= w['start'] + F.vo_at < s['t1'])}")
    for b in bad: print("PROBLEM ", b)
    for b in note: print("look    ", b)
    print("no problems" if not bad else f"{len(bad)} problems"); return len(bad)


if __name__ == "__main__": sys.exit(1 if main(sys.argv[1], "--part" in sys.argv) else 0)
