"""Judge a voice-notes plan before anything is rendered: python tools/vnote_check.py <id>
Prints the shots with what stands in them, then every problem: views, framings, word size and place, digits, timing against the words, light, the offer."""
import json
import math
import pathlib
import re
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import vnote_core as vc  # noqa: E402

SAFE = (70, 1010, 270, 1300)


def box(cam, s):
    o, X, U, N = vc.frame_of(s)
    w, h = s["size"]
    P = np.array([o + X * a * w / 2 + U * b * h for a in (-1, 1) for b in (0, 1)])
    uv, z = cam.project(P)
    if (z <= 0.02).any():
        return None
    left, right = (np.linalg.norm(uv[1] - uv[0]), np.linalg.norm(uv[3] - uv[2]))
    return uv[:, 0].min(), uv[:, 0].max(), uv[:, 1].min(), uv[:, 1].max(), (left + right) / 2


def main():
    rid = sys.argv[1]
    spec = vc.load_spec(rid)
    end, words, bad, warn = spec["duration"], spec["_words"], [], []
    says = {s["name"]: s for s in spec.get("says", [])}
    if not 24 <= end <= 29:
        bad.append(f"length {end} s, wanted 24 to 29")
    if words and spec.get("vo_at", 0) + words[-1]["end"] > end - 0.4:
        bad.append("the voice ends less than 0.4 s before the film")
    shots, share, poses = spec["shots"], {}, []
    print(f"{'from':>6} {'to':>6}  view       words")
    for s in shots:
        a, b, v = s["_t0"], s["_t1"], s["view"]
        share[v] = share.get(v, 0) + b - a
        cam, _ = vc.cam_at(spec, s, (a + b) / 2)
        poses.append((v, cam))
        L = []
        for n in vc.view_names(spec, v):
            q = says.get(n)
            if not q or q["_at"] > b or q["_until"] < a + 0.1:
                continue
            t0, t1 = max(a, q["_at"]), min(b, q["_until"])
            if t1 - t0 < 0.08:
                continue
            w = q.get("word") or q.get("picture")
            hs = []
            for t in np.linspace(t0, max(t0, t1 - 0.04), 5):
                B = box(vc.cam_at(spec, s, t)[0], q)
                if B is None:
                    bad.append(f"{w} at {t:.2f}: behind the camera")
                    break
                hs.append(B)
                if not q.get("free") and (B[0] < SAFE[0] or B[1] > SAFE[1] or B[2] < SAFE[2] or B[3] > SAFE[3]):
                    bad.append(f"{w} at {t:.2f}: leaves the safe area, x {B[0]:.0f}-{B[1]:.0f}, y {B[2]:.0f}-{B[3]:.0f}")
                    break
            if hs:
                L.append(f"{w} {np.mean([h[4] for h in hs]):.0f}px {t1 - t0:.1f}s")
                if t1 - t0 < 0.45 and q["_at"] >= a:
                    warn.append(f"{w}: only {t1 - t0:.2f} s to read in view {v}")
        big = [float(re.search(r" (\d+)px", x)[1]) for x in L]
        if big and max(big) < 190:
            warn.append(f"view {v} at {a:.1f}: no word is 200 px high (largest {max(big):.0f})")
        print(f"{a:6.2f} {b:6.2f}  {v:10s} {', '.join(L)}")
    if len(shots) < 8:
        bad.append(f"{len(shots)} shots, wanted 8 or more")
    for v, x in share.items():
        if x > 0.25 * end:
            bad.append(f"view {v} holds {x / end:.0%} of the film, limit 25 %")
    # framings that really differ: distance by 1.6, or direction by 22 degrees
    kinds = []
    for v, c in poses:
        for d in kinds:
            ang = math.degrees(math.acos(np.clip(c.R[2] @ d.R[2], -1, 1)))
            q = (c.dist * math.tan(math.radians(c.fov / 2))) / (d.dist * math.tan(math.radians(d.fov / 2)))
            if ang < 22 and 1 / 1.6 < q < 1.6 and np.linalg.norm(c.pos - d.pos) < 0.45:
                break
        else:
            kinds.append(c)
    print(f"{len(shots)} shots, {len(share)} views, {len(kinds)} clearly different framings")
    if len(kinds) < 6:
        bad.append(f"only {len(kinds)} clearly different framings, wanted 6")
    for (v, c), (u, d) in zip(poses, poses[1:]):
        ang = math.degrees(math.acos(np.clip(c.R[2] @ d.R[2], -1, 1)))
        q = c.dist / d.dist
        if v != u and ang < 9 and 0.75 < q < 1.33:
            warn.append(f"{v} and {u} follow each other and look alike ({ang:.0f} degrees apart): a jump")
    if max((vc.path_length(spec["views"][s["view"]]) * abs(s.get("ride", [0, 1])[1] - s.get("ride", [0, 1])[0]) for s in shots), default=0) < 0.45:
        bad.append("no real camera move: one view needs a path of half a metre or more")
    # words on their word
    for s in says.values():
        w = re.sub(r"[^A-Z]", "", s.get("word", "").upper())
        near = [i for i, x in enumerate(words) if w and re.sub(r"[^A-Z]", "", x["text"].upper()) and re.sub(r"[^A-Z]", "", x["text"].upper()) in (w, w[:-2] if w.endswith("CO") else w)]
        if near:
            d = min((s["_at"] - words[i]["start"] - spec.get("vo_at", 0) for i in near), key=abs)
            L = words[near[0]]["end"] - words[near[0]]["start"]
            if (d < -0.12 or d > L + 0.1) and s["_at"] > 0.1:
                warn.append(f"{s['word']} stands {d:+.2f} s from its spoken word")
    text = json.dumps([s.get("word", "") for s in says.values()] + [e.get("text", "") + e.get("title", "") for e in spec.get("phone", [])] + list(map(str, spec.get("chat", {}).values())), ensure_ascii=False)
    if re.search(r"\d", re.sub(r"\([\d, ]+\)|\[[\d, .]+\]", "", " ".join(s.get("word", "") for s in says.values()) + " ".join(e.get("text", "") + e.get("title", "") for e in spec.get("phone", [])))):
        bad.append("digits on screen")
    first = [s["_at"] for s in says.values() if 0 < s["_at"]] + [s["_until"] for s in says.values()] + [s["_t0"] for s in shots[1:]] + [e["_at"] for e in spec.get("cars", [])]
    if not says or min(s["_at"] for s in says.values()) > 0.05:
        warn.append("frame zero has no word or picture standing (\"at\": 0, \"enter\": \"set\")")
    # the offer
    last = [s for s in says.values() if s["_until"] >= end and s["_t"] is None] if False else [s for s in says.values() if s["_until"] >= end - 0.05]
    T = " ".join(s.get("word", "") for s in last).upper()
    if "MAILINFRA.CO" not in T:
        bad.append("the last picture does not show MAILINFRA.CO")
    if not re.search("FREE", T):
        bad.append("the last picture does not say FREE")
    if last and end - max(s["_at"] for s in last) < 1.2:
        bad.append(f"the offer is complete for only {end - max(s['_at'] for s in last):.2f} s, wanted 1.2")
    # light: strong changes per second
    T_ = np.arange(0, end, 1 / 30)
    names = {n for e in spec.get("light", []) for n in e["set"]}
    y = np.array([sum(vc.lamps_at(spec, t, names)[n].mean() for n in names) for t in T_]) / max(1, len(names))
    jumps = [T_[i] for i in range(3, len(y)) if abs(y[i] - y[i - 3]) > 0.25 and abs(y[i - 1] - y[i - 4 if i > 3 else 0]) <= 0.25]
    for a in jumps:
        if sum(a <= b < a + 1 for b in jumps) > 2:
            bad.append(f"more than two strong light changes in the second after {a:.1f}")
            break
    # quiet stretches
    marks = sorted([s["_at"] for s in says.values()] + [s["_t0"] for s in shots] + [e["_at"] for k in ("hits", "light", "phone", "cars") for e in spec.get(k, [])] + [b["_at"] for s in says.values() for b in s.get("bites", [])] + [end])
    for a, b in zip(marks, marks[1:]):
        if b - a > 2.4 and a >= 0:
            warn.append(f"nothing new between {a:.1f} and {b:.1f} s")
    keys = sum(len(vc.view_keys(spec["views"][v])) for v in share)
    print(f"{keys} plates to make")
    for x in bad:
        print("PROBLEM", x)
    for x in warn:
        print("look at ", x)
    print("no problems" if not bad else f"{len(bad)} problems")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
