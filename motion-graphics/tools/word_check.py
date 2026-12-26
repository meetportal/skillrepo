"""Judge a plan before the real render: every word at its size and place, views, framings, digits, sync. python word_check.py <id>"""
import json
import re
import sys

import numpy as np

import word_core as wc
from word_film import Film

SAFE = (70, 270, 1010, 1300)


def looks(F, f, S=(270, 480)):
    """readable words of a frame: [(text, cap px, box, visible share)], hidden ones are found with a small depth picture"""
    A = F.frame(f); cam = F.camera(f); names = F.tr.ids; inst = [i for i in A.inst if i[0] in names]
    B = F.tr.render(inst, A.rows[:1], np.stack([cam, cam]), S, 1, (0.02,) * 3, A.env); dep = B[4]; out = []
    for name, P, *_ in inst:
        for text, C, n in F.S.parts[name].labels:
            Q = (C @ P[0].T)[:, :3]; N = P[0][:3, :3] @ n; mid = Q.mean(0); view = mid - cam[:3]
            if np.dot(view, cam[9:12]) < 0.05 or np.dot(N, view) / np.linalg.norm(N) / np.linalg.norm(view) > -0.35:
                continue
            q, z = wc.project(cam, Q)
            if z.min() < 0.02 or q[:, 0].max() < 0 or q[:, 0].min() > wc.W or q[:, 1].max() < 0 or q[:, 1].min() > wc.H or (q[1] - q[0])[0] * (q[3] - q[0])[1] - (q[1] - q[0])[1] * (q[3] - q[0])[0] > 0:
                continue
            ok = tot = 0
            for u in np.linspace(0.08, 0.92, 9):
                for v in (0.25, 0.5, 0.75):
                    w = (Q[0] * (1 - u) + Q[1] * u) * (1 - v) + (Q[3] * (1 - u) + Q[2] * u) * v; p, _ = wc.project(cam, w); x, y = int(p[0, 0] / wc.W * S[0]), int(p[0, 1] / wc.H * S[1]); tot += 1
                    if 0 <= x < S[0] and 0 <= y < S[1] and dep[y, x] > np.linalg.norm(w - cam[:3]) - 0.035:
                        ok += 1
            out.append((text, float(np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2, (q[:, 0].min(), q[:, 1].min(), q[:, 0].max(), q[:, 1].max()), ok / tot, F.S.parts[name], tuple(np.round(mid, 2))))
    return out


def join(L):
    """tiles that stand side by side are one word"""
    T = [x for x in L if len(x[0]) == 1]; W = [x[:4] for x in L if len(x[0]) > 1]; rows = {}
    for x in T:
        rows.setdefault(round(x[5][2] / 0.03), []).append(x)
    for r in rows.values():
        r.sort(key=lambda x: x[2][0])
        if len(r) > 1:
            W.append(("".join(x[0] for x in r), float(np.median([x[1] for x in r])), (min(x[2][0] for x in r), min(x[2][1] for x in r), max(x[2][2] for x in r), max(x[2][3] for x in r)), float(np.mean([x[3] for x in r]))))
    return W


def main(i):
    F = Film(i); bad = []; step = 3; seen = {}; t = {}
    print(f"{i}: {F.n} frames, {F.n / 30:.1f} s, voice ends {F.vo_at + F.words[-1]['end']:.2f}" if F.words else i)
    if not 24 <= F.n / 30 < 30:
        bad.append(f"the film is {F.n / 30:.1f} s; it must be 24 to 29")
    if F.words and F.vo_at + F.words[-1]["end"] > F.n / 30 - 0.5:
        bad.append("less than half a second after the voice")
    poses = []; full = {g["word"] for b in F.S.boards.values() for g in b.guesses}
    for s in F.shots:
        a, b = s["f0"], s["f1"]; c0, c1 = F.camera(a, s), F.camera(b - 1, s); poses.append((c0 + F.camera((a + b) // 2, s) + c1) / 3); mv = np.linalg.norm(c1[:3] - c0[:3]); best = {}
        for f in range(a, b, step):
            for text, px, q, vis in join(looks(F, f)):
                if vis < 0.72:
                    continue
                inside = q[0] >= SAFE[0] - 2 and q[2] <= SAFE[2] + 2 and q[1] >= SAFE[1] - 2 and q[3] <= SAFE[3] + 2; cut = q[0] < -8 or q[2] > wc.W + 8
                e = best.setdefault(text, [0, 0, 0, 0]); e[0] += step; e[1] += step * inside; e[2] = max(e[2], px); e[3] += step * cut
        print(f"\n{a:4d}-{b:4d} {(b - a) / 30:5.2f} s  camera travels {mv:.2f} m  {s.get('what', '')}")
        for text, (n, ins, px, cut) in sorted(best.items(), key=lambda x: -x[1][2]):
            if text in {"".join(h) for w in full for h in [w[p:q] for p in range(len(w)) for q in range(p, len(w) + 1)]} - full or n <= 3 and text not in full and " " not in text:
                continue
            print(f"      {text:16s} {px:4.0f} px  whole and safe {ins:3d} of {n:3d} frames" + (f", cut by the edge {cut}" if cut else "")); k = seen.setdefault(text, [0, 0]); k[0] = max(k[0], ins); k[1] = max(k[1], px if ins else 0)
            if cut > 12 and cut > 0.6 * (b - a) and px > 60 and not s.get("crop"):
                bad.append(f'shot at {a} ({s.get("what", "")}): "{text}" is cut by the edge for {cut} frames; frame it whole, leave it out, or say "crop": true')
            if re.search(r"\d", text):
                bad.append(f'a digit: "{text}"')
        if b - a < 9:
            bad.append(f"shot at {a} is only {b - a} frames long")
        if (b - a) / F.n > 0.25 and s is not F.shots[-1]:
            bad.append(f"shot at {a} fills more than a quarter of the film")
    kinds = []        # framings: far apart in place, height, or size
    for p, s in zip(poses, F.shots):
        for k in kinds:
            if np.linalg.norm(p[:3] - k[0][:3]) < 0.55 and np.dot(p[9:12], k[0][9:12]) > 0.94:
                k[1] += s["f1"] - s["f0"]; break
        else:
            kinds.append([p, s["f1"] - s["f0"]])
    print(f"\n{len(F.shots)} shots, {len(kinds)} different framings; the longest framing fills {100 * max(k[1] for k in kinds) / F.n:.0f} %")
    if len(F.shots) < 8:
        bad.append("fewer than 8 shots")
    if len(kinds) < 6:
        bad.append(f"only {len(kinds)} different framings")
    if max(k[1] for k in kinds) > 0.25 * F.n:
        bad.append("one framing fills more than a quarter of the film")
    for b in F.S.boards.values():
        bad += b.clashes()
        for g in b.guesses:
            if g["set"]:
                continue
            n, px = seen.get(g["word"], (0, 0)); new = [c for c in range(len(g["word"])) if c not in g["skip"]]; at = max(g["land"][c] for c in new); tn = [g["turn"][c] for c in new if g["turn"][c]]; print(f'  {g["word"]:8s} lands {min(g["land"][c] for c in new):.2f} to {at:.2f}' + (f', turns {tn[0]:.2f} to {tn[-1] + b.TURN:.2f}' if tn else "") + f', {"/".join(g["marks"])}, best {px:.0f} px, {n} frames')
            if n < 15:
                bad.append(f'"{g["word"]}" is whole and safe for only {n} frames in its best shot')
            if px < 150:
                bad.append(f'"{g["word"]}" letters are only {px:.0f} px high')
    (F.dir / "shots.json").write_text(json.dumps([{"id": f"{k}-{re.sub('[^a-z]+', '-', s.get('what', '').lower())}", "from": s["f0"], "to": s["f1"], "what": s.get("what", "")} for k, s in enumerate(F.shots)], indent=1))
    print("\nwords on screen, check the spelling:", ", ".join(sorted(k for k in seen if len(k) > 1)))
    if F.n < 400:       # a test scene is not measured like a film
        bad = [b for b in bad if not re.search("the film is|fewer than|only . different|a quarter", b)]
    print("\nproblems:\n  - " + "\n  - ".join(bad) if bad else "\nno problems")


if __name__ == "__main__":
    main(sys.argv[1])
