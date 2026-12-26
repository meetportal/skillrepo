"""Judges the plan of a pixel film without rendering it: python tools/pixel_check.py <id>"""
import re, sys
import numpy as np
import pixel_film as R

X0, X1, Y0, Y1 = 70, 1010, 270, 1300


def main(rid):
    F = R.load(rid)
    spans, end = R.spans(F), round(F.SECONDS * 30)
    bad, note = [], []
    say = lambda ok, text, hard=True: None if ok else (bad if hard else note).append(text)
    say(24 <= F.SECONDS <= 29.0, f"length {F.SECONDS} s, wanted 24 to 29")
    say(len(spans) >= 8, f"only {len(spans)} shots, wanted 8 or more")
    views = {}
    for h, a, b in spans:
        views[h.get("view", h["name"])] = views.get(h.get("view", h["name"]), 0) + b - a
    say(len(views) >= 6, f"only {len(views)} different views")
    for v, n in views.items():
        say(n <= end * 0.25, f"view '{v}' fills {n / end:.0%} of the film, at most 25%")
    say(any(h.get("move") for h, _, _ in spans), "no shot is marked move=True: one real camera move is needed")
    say(any(h.get("signature") for h, _, _ in spans), "no shot is marked signature=True")
    say(any(0.05 < e[0] < 0.8 for e in F.SOUND) if F.SOUND else True, "no event before 0.8 s")
    said = [(re.sub(r"[^a-z.]", "", w["text"].lower()).strip("."), w["start"], w["end"]) for w in F.WORDS]
    print(f"{'shot':10} {'from':>6} {'to':>6}  {'word':16} {'high':>4} {'wide':>4}  box                     reads   spoken")
    for h, a, b in spans:
        track = {}
        for i in range(a, b, 2):
            S = R.stage(F, i / 30)
            box = {}
            for k, x0, y0, x1, y1 in S.word_boxes():
                o = box.get(k, (9e9, 9e9, -9e9, -9e9))
                box[k] = (min(o[0], x0), min(o[1], y0), max(o[2], x1), max(o[3], y1))
            for k, q in box.items():
                track.setdefault(k, []).append((i, q))
        if not track:
            print(f"{h['name']:10} {a / 30:6.2f} {b / 30:6.2f}  (no words)")
        for k, seq in track.items():
            say(not re.search(r"\d", k), f"{h['name']}: '{k}' has a digit")
            ok = [(i, q) for i, q in seq if q[0] >= X0 - 6 and q[2] <= X1 + 6 and q[1] >= Y0 - 6 and q[3] <= Y1 + 6]
            use = ok or seq
            i0, _ = use[0]
            _, q = use[len(use) // 2]
            tall, wide = q[3] - q[1], q[2] - q[0]
            first = re.sub(r"[^a-z.]", "", k.lower().split()[0]).strip(".")
            hit = min((s for w, s, e in said if w == first), key=lambda s: abs(s - i0 / 30), default=None)
            print(f"{h['name']:10} {a / 30:6.2f} {b / 30:6.2f}  {k:16} {tall:4.0f} {wide:4.0f}  x {q[0]:4.0f}-{q[2]:4.0f} y {q[1]:4.0f}-{q[3]:4.0f}  {i0 / 30:5.2f}  {'' if hit is None else f'{hit:5.2f}'}")
            say(ok, f"{h['name']}: '{k}' never stands whole inside x {X0} to {X1}, y {Y0} to {Y1}", not h.get("loose"))
            say(tall >= 190 or wide >= 800, f"{h['name']}: '{k}' is only {tall:.0f} px high", False)
            held = len(ok) * 2 / 30
            say(held >= 0.4 or not ok, f"{h['name']}: '{k}' can be read for only {held:.2f} s", False)
            if hit is not None:
                say(-0.25 <= i0 / 30 - hit <= 0.30, f"{h['name']}: '{k}' reads at {i0 / 30:.2f}, spoken at {hit:.2f}", False)
    print("\n" + ("\n".join("PROBLEM " + t for t in bad) or "no problems"))
    print("\n".join("look at " + t for t in note))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
