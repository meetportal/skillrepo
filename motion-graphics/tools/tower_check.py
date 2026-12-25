"""Judges the plan of a tower film before anything is rendered: python tools/tower_check.py <id>. Its list is a to-do list."""
import re
import sys

import numpy as np

import tower_core as tc


def blur_px(cam, p):
    """diameter of the blur disc of a point, in pixels"""
    z = float(cam.project(p)[2]) * tc.U * 1000
    s, f = cam.focus_dist * tc.U * 1000, cam.lens
    return f * f / cam.f / max(1.0, s - f) * abs(z - s) / z / tc.SENSOR * tc.W


def overlap(k, t):
    """how deep two boxes stick in each other at a take second -> (u, names)"""
    p, q = k.pose(t)
    R, h, worst = tc.rotm(q), k.size / 2, (0.0, "")
    box = [i for i, s in enumerate(k.shapes) if s in ("cube", "half", "brick", "plank", "long") and k.seen(i, t) and i not in {e["i"] for e in k.events if e["do"] in ("set", "lower")}]
    for n, a in enumerate(box):
        for b in box[n + 1:]:
            d = p[b] - p[a]
            if d @ d > (np.linalg.norm(h[a]) + np.linalg.norm(h[b])) ** 2:
                continue
            ax = np.concatenate([R[a].T, R[b].T, np.cross(R[a].T[:, None], R[b].T[None]).reshape(-1, 3)])
            n1 = np.linalg.norm(ax, axis=1)
            ax = ax[n1 > 1e-3] / n1[n1 > 1e-3, None]
            m = float((np.abs(ax @ R[a]) @ h[a] + np.abs(ax @ R[b]) @ h[b] - np.abs(ax @ d)).min())
            if m > worst[0]:
                worst = (m, f"{k.names[a]} and {k.names[b]}")
    return worst


def check(film):
    bad, say = [], []
    S = film.spec
    for w in S.get("words", []):
        if re.search(r"\d", w.get("text", "")):
            bad.append(f"digits on a block: {w['text']}")
    # ---- shots
    total = film.duration
    share = {}
    row = []
    for i, s in enumerate(film.shots):
        a, m, b = (film.camera(t, True) for t in (s["t0"] + 1e-3, (s["t0"] + s["t1"]) / 2, s["t1"] - 1.01 / tc.FPS))
        row.append((s, a, m, b))
        share[s["view"]] = share.get(s["view"], 0) + s["t1"] - s["t0"]
        say.append(f"  {s['t0']:6.2f} - {s['t1']:6.2f}  {s['view']:<12} width {a.across:5.1f} -> {b.across:5.1f} u   az {a.az:4.0f} -> {b.az:4.0f}   el {a.el:3.0f} -> {b.el:3.0f}   take {film.run_at(s['t0'])['take']}  {s.get('what', '')}")
        if s["t1"] - s["t0"] < 0.5:
            bad.append(f"shot at {s['t0']:.2f} lasts only {s['t1'] - s['t0']:.2f} s")
        for t in np.linspace(s["t0"] + 1e-3, s["t1"] - 0.04, 9):
            c = film.camera(t)
            if c.eye[2] < 0.12:
                bad.append(f"shot at {s['t0']:.2f} ({s['view']}): the camera is in the floor at {t:.2f} s (height {c.eye[2]:.2f} u); raise el")
                break
            k, st, _ = film.at(t)
            p, q = k.pose(st)
            loc = np.einsum("nij,ni->nj", tc.rotm(q), c.eye - p)
            i = np.nonzero((np.abs(loc) < k.size / 2 + 0.25).all(1))[0]
            if len(i):
                bad.append(f"shot at {s['t0']:.2f} ({s['view']}): the camera is inside block {k.names[i[0]]} at {t:.2f} s")
                break
    for v, d in share.items():
        if d > 0.25 * total and total > 8:
            bad.append(f"view {v} fills {100 * d / total:.0f} % of the film (at most 25)")
    if total > 15 and len(share) < 6:
        bad.append(f"only {len(share)} different views; a film of {total:.0f} s wants at least 6")
    for (s0, _, _, a), (s1, b, _, _) in zip(row, row[1:]):
        r = max(a.across / b.across, b.across / a.across)
        turn = np.degrees(np.arccos(np.clip(a.fwd @ b.fwd, -1, 1)))
        far = np.linalg.norm(a.look - b.look) / min(a.across, b.across)
        if r < 1.6 and turn < 25 and far < 1.0 and film.run_at(s0["t1"] - 0.02) is film.run_at(s1["t0"]):
            bad.append(f"cut at {s1['t0']:.2f}: {s0['view']} and {s1['view']} are nearly the same picture (size x{r:.2f}, turn {turn:.0f} degrees); it will look like a jump")
    # ---- words
    for p in film.paint:
        shown = [f for f in range(film.frames) if film.at(f / tc.FPS)[0].name == p["take"]]
        ok = []
        k = film.take(p["take"])
        for f in shown:
            t = f / tc.FPS
            _, st, v = film.at(t)
            if film.shot_at(t)["view"] != p["view"]:
                continue
            pos, q = k.pose(st)
            c = film.camera(t)
            box, px, blur = [], [], 0
            for a in p["letters"]:
                i = k.index(a["block"])
                M = tc.rotm(q[i])
                mid = pos[i] + M @ (tc.NORMAL[a["face"]] * k.size[i] / 2)
                if (M @ tc.NORMAL[a["face"]]) @ (c.eye - mid) < 0:
                    px.append(0)
                    continue
                up = M @ [tc.UP[a["face"]], -tc.RIGHT[a["face"]], -tc.UP[a["face"]], tc.RIGHT[a["face"]]][a["turn"]]
                px.append(np.linalg.norm(c.project(mid + up * 0.4 * k.size[i])[:2] - c.project(mid - up * 0.4 * k.size[i])[:2]))
                box.append(c.project(mid)[:2])
                blur = max(blur, blur_px(c, mid))
            if min(px) > 60:
                ok.append((t, min(px), np.array(box), blur, abs(v)))
        if not ok:
            bad.append(f"word {p['text']}: never readable in view {p['view']} of take {p['take']}")
            continue
        still = [o for o in ok if o[4] < 0.02 or np.ptp([x[2].mean(0) for x in ok if abs(x[0] - o[0]) < 0.1], axis=0).max() < 12]
        early = []                                                # is the word given away before the picture that is made for it?
        t1 = min(o[0] for o in ok)
        for f in range(0, int(t1 * tc.FPS), 3):
            t = f / tc.FPS
            k2, st, _ = film.at(t)
            if any(w.get("text") == p["text"] and w.get("blocks") for w in S["words"]) or not all(a["block"] in k2.names for a in p["letters"]):
                continue
            pos, q = k2.pose(st)
            c, n = film.camera(t, True), 0
            for a in p["letters"]:
                i = k2.index(a["block"])
                M = tc.rotm(q[i])
                mid = pos[i] + M @ (tc.NORMAL[a["face"]] * k2.size[i] / 2)
                x, y, z = c.project(mid)
                n += bool((M @ tc.NORMAL[a["face"]]) @ (c.eye - mid) > 0.3 * z and 0 < x < tc.W and 0 < y < tc.H and c.lens / tc.SENSOR * tc.W / z > 60)
            if n >= len(p["letters"]) - 1:
                early.append(t)
        if len(early) > 2:
            bad.append(f"word {p['text']} can already be seen from {early[0]:.1f} s to {early[-1]:.1f} s, before its own picture: cut away earlier or turn that camera")
        best = max(ok, key=lambda o: o[1])
        last = ok[-1]
        lo, hi = last[2].min(0) - last[1] * 0.55, last[2].max(0) + last[1] * 0.55
        say.append(f"  {p['text']}: letters {last[1]:.0f} px (largest {best[1]:.0f}), x {lo[0]:.0f} to {hi[0]:.0f}, y {lo[1]:.0f} to {hi[1]:.0f}, held {len(still) / tc.FPS:.1f} s, blur {last[3]:.1f} px, order cost {p['cost']}")
        aim = min(200, 540 / len(p["letters"]))                   # what one cube per letter allows inside the safe width
        sun = {}
        for e in S.get("light", []):
            if film.when(e["at"]) <= last[0] and isinstance(e["set"].get("sun"), dict):
                sun.update(e["set"]["sun"])
        if "az" in sun and "el" in sun:
            pos, q = k.pose(film.at(last[0])[1])
            x, y = np.radians(sun["az"]), np.radians(sun["el"])
            far = 500 * np.array([np.sin(x) * np.cos(y), -np.cos(x) * np.cos(y), np.sin(y)])
            R, g = tc.rotm(q), np.linspace(-0.36, 0.36, 7)
            dark = []
            for a in p["letters"]:
                i, f = k.index(a["block"]), a["face"]
                mid = pos[i] + R[i] @ (tc.NORMAL[f] * k.size[i] / 2 * 1.01)
                pts = mid + (g[:, None, None] * (R[i] @ tc.RIGHT[f]) + g[None, :, None] * (R[i] @ tc.UP[f])).reshape(-1, 3) * k.size[i][0]
                h = float(tc.blocked(pts[None], np.array([i]), far, pos, R, k.size)[0]) if (R[i] @ tc.NORMAL[f]) @ far > 0 else 1.0
                if h > 0.15:
                    dark.append(f"{a['char']} {100 * h:.0f} %")
            if 0 < len(dark) and len(dark) < len(p["letters"]) + 1:
                bad.append(f"word {p['text']}: in the shadow of blocks at sun az {sun['az']}, el {sun['el']}: {', '.join(dark)}; move the sun for this shot")
        if best[1] < 0.95 * aim:
            bad.append(f"word {p['text']}: letters are only {best[1]:.0f} px high (aim at {aim:.0f}): raise `wide` (up to 940) if the safe width is not full, else cubes that lie nearer to each other (more seeds, more cubes)")
        if lo[0] < 65 or hi[0] > 1015 or lo[1] < 265 or hi[1] > 1305:
            bad.append(f"word {p['text']} leaves the safe area x 70 to 1010, y 270 to 1300")
        if len(still) < tc.FPS:
            bad.append(f"word {p['text']} stands still for only {len(still) / tc.FPS:.1f} s (at least 1)")
        if last[3] > 4:
            bad.append(f"word {p['text']} is out of focus ({last[3]:.0f} px of blur): raise f")
        if p["cost"] > 1.5:
            bad.append(f"word {p['text']} lies badly (cost {p['cost']}): more seeds or cubes")
    # ---- the clock
    starts = np.array([w["start"] + film.vo_at for w in film.words] or [1e9])
    for r in film.runs:
        t0 = r["x"][0]
        k = film.take(r["take"])
        for e, (t, s, v) in zip([e for e in S["clock"]], r["keys"]):
            pass
        sp = [film.at(t, r)[2] for t in np.arange(t0, min(r["until"], film.duration), 0.05)]
        say.append(f"  from {t0:5.2f}: take {r['take']}, " + ("a still picture" if max(map(abs, sp)) < 0.01 else f"speed {min(sp):.2f} to {max(sp):.2f}"))
        for t in np.arange(t0, min(r["until"], film.duration), 1 / tc.FPS):
            _, st, v = film.at(t, r)
            p0, p1 = k.pose(st)[0], k.pose(st + 1 / 480)[0]
            u = np.linalg.norm(p1 - p0, axis=1).max() * 480
            if u > 8 and abs(v) > 0.75 and 0 <= k.info["moved"] <= st and not S["takes"][k.name].get("from"):
                i = int(np.clip(np.searchsorted(r["x"], t, "right") - 1, 0, max(0, len(r["x"]) - 2)))
                d = abs(r["y"][min(i + 1, len(r["y"]) - 1)] - r["y"][i])
                bad.append(f"at {t:.2f} s the fall runs at {abs(v):.2f} of life, too quick to see (0.2 to 0.5): the two clock entries around it hold {d:.2f} s of the take, give them about {d / 0.4:.1f} s of film, or cut and start a new run later in the take")
                break
    for e in S["clock"]:
        m = e["show"]["moment"] if isinstance(e["show"], dict) else e["show"]
        if isinstance(m, str) and m.endswith((".hit", ".floor", "first-floor", "break")) and film.words:
            t = film.when(e["at"])
            d = starts - t
            i = int(np.abs(d).argmin())
            say.append(f"  {m} is shown at {t:.2f}, word '{film.words[i]['text']}' starts at {starts[i]:.2f} ({-d[i] * tc.FPS:+.1f} frames)")
            if abs(d[i]) * tc.FPS > 2:
                bad.append(f"{m} at {t:.2f} s is {-d[i] * tc.FPS:+.1f} frames away from the nearest word ('{film.words[i]['text']}')")
    for name in {r["take"] for r in film.runs}:
        k = film.take(name)
        deep = max((overlap(k, t) for t in np.linspace(0, k.secs, 9)), key=lambda x: x[0])
        if deep[0] > 0.05:
            bad.append(f"take {name}: {deep[1]} stick {deep[0]:.2f} u in each other")
    # ---- dead stretches
    mv = []
    for f in range(0, film.frames - 3, 3):
        t = f / tc.FPS
        k, st, _ = film.at(t)
        k2, s2, _ = film.at(t + 0.1)
        c, d = film.camera(t, True), film.camera(t + 0.1, True)
        if k is not k2 or film.shot_at(t) is not film.shot_at(t + 0.1):
            mv.append(99)
            continue
        a, b = c.project(k.pose(st)[0]), d.project(k.pose(s2)[0])
        see = (np.abs(a[:, 0] - 540) < 600) & (np.abs(a[:, 1] - 960) < 1000)
        e = np.linalg.norm(a - b, axis=1)[see] if see.any() else [0]
        mv.append(float(np.max(e)))
    mv, run = np.array(mv), 0
    for i, x in enumerate(mv):
        run = run + 1 if x < 2.0 else 0
        if run == 25:
            bad.append(f"nothing moves for 2.5 s from {i / 10 - 2.4:.1f} s: a push, a light change or an event")
    if not film.words:
        say.append("  no words.json: times against the voice are not checked")
    elif film.duration < film.words[-1]["end"] + film.vo_at + 0.5:
        bad.append("the film ends less than half a second after the last word")
    return say, bad


if __name__ == "__main__":
    F = tc.Film(sys.argv[1])
    say, bad = check(F)
    print("\n".join(say))
    print(f"\n{len(bad)} problems" if bad else "\nno problems")
    for b in bad:
        print(" -", b)
