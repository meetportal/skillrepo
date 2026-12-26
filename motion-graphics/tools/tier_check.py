"""Judges a plan before anything is rendered: length, views, framings, words, safe area, digits, blows against words, light.
  python tools/tier_check.py <id>      ends with "no problems" or a list. Word sizes need one `look` first (it draws the prints)"""
import json
import math
import re
import sys

import numpy as np

import tier_core as tc
import tier_machine_cam as cam

BANNED = re.compile(r"\b(poppins|lora|gmail|outlook|instantly|smartlead|lemlist|mailchimp|google|microsoft)\b", re.I)
WALK = {"crush": 1, "plate": .7, "land_metal": .8}


def texts(film):
    m = film.spec.get("machine", {})
    out = [("sign", s) for s in m.get("sign", [])] + [("tag", m.get("tag", "")), ("dial", m.get("dial", {}).get("text", ""))]
    out += [(f"shutter {s['tier']}", s.get("text", "")) for s in film.spec.get("shutters", [])]
    for n, it in film.items.items():
        for k in ("text", "small"):
            t = it.get(k)
            if t:
                out.append((n, " ".join(t) if isinstance(t, list) else t))
        for e in it.get("letters", []):
            out.append((n, e))
    return [(a, b) for a, b in out if b]


def words_seen(film, s, f):
    """printed words in the frame -> [(where, text, cap height px, x0, x1, y0, y1)]"""
    v = film.camera(s, f)
    t = f / tc.FPS
    P = film.out.parent / "prints"
    out = []

    def add(where, text, meta, centre, w, h):
        p = P / f"{meta}.json"
        if not p.exists():
            return
        q = json.loads(p.read_text())
        x, y, z = centre
        cw, ch, cy = q["w"] * w, q["cap"] * h, z + (0.5 - q["cy"]) * h
        bh = q.get("block", q["cap"]) * h
        c = cam.project(v, [(x - cw / 2, y, cy), (x + cw / 2, y, cy), (x, y, cy - bh / 2), (x, y, cy + bh / 2)])
        out.append((where, text, abs(c[2, 1] - c[3, 1]) * ch / max(bh, 1e-6), c[0, 0], c[1, 0], c[3, 1], c[2, 1]))
    for n, it in film.items.items():
        if not it.get("text") or n.startswith("paper") or not film.visible(n, t):
            continue
        p = film.pose(n, t)
        if abs(p[3]) > 35 or p[6] < 0.9:
            continue
        w, d, h = it.get("size", {"envelope": (0.52, 0.05, 0.36), "calendar": (0.46, 0.10, 0.42), "mailbox": (0.56, 0.32, 0.42), "letter": (0.24, 0.007, 0.17), "crate": (0.46, 0.34, 0.38)}.get(it["kind"], (0.4, 0.1, 0.3)))
        if it["kind"] in ("envelope", "calendar", "letter", "crate"):
            w, h = it.get("size", (w, h))[:2]
        key = n if it["kind"] != "letter" else f"{n}-{it['text']}{it.get('colour', '')}"
        hh = (h - w * 0 - d / 2) * 2 + math.pi * d / 2 if it["kind"] == "mailbox" else h
        add(n, it["text"], key, (p[0], p[1] - d / 2, p[2] + (hh / 2 if it["kind"] == "mailbox" else h / 2)), w, hh)
    for sh in film.spec.get("shutters", []):
        n = f"shutter.{sh['tier']}"
        if sh.get("text") and film.visible(n, t) and film.pose(n, t)[6] < 0.1:
            add(n, sh["text"], f"shutter-{sh['tier']}", (0, -0.05, tc.Z[sh["tier"]] + tc.PITCH / 2 - 0.04), 1.525, tc.PITCH - 0.088)
    return out


def check(film):
    bad, S = [], film.spec
    short = film.duration < 20                            # a test or a single scene: the rules for whole films do not apply
    if short:
        print("under 20 s: taken as a test scene, length, number of shots and framings are not judged")
    elif not 24 <= film.duration <= 29:
        bad.append(f"length {film.duration:.2f} s, it must be 24 to 29")
    shots = film.shots
    if len(shots) < 8 and not short:
        bad.append(f"{len(shots)} shots, at least 8")
    share = {}
    for s in shots:
        share[s["view"]] = share.get(s["view"], 0) + s["f1"] - s["f0"]
    for k, n in share.items():
        if n > 0.25 * film.frames and not short:
            bad.append(f"view '{k}' takes {100 * n / film.frames:.0f} percent of the film, at most 25")
    fr = []
    for s in shots:
        for f in {s["f0"], s["f1"] - 1} if s.get("trace") else {s["f0"]}:
            v = film.camera(s, f)
            fr.append((v["across"], v.get("az", 0), v.get("el", 0), s["view"]))
    kinds = []
    for a in fr:
        if all(max(a[0] / b[0], b[0] / a[0]) > 1.35 or abs(a[1] - b[1]) > 20 or abs(a[2] - b[2]) > 14 for b in kinds):
            kinds.append(a)
    if len(kinds) < 6 and not short:
        bad.append(f"only {len(kinds)} clearly different framings, at least 6")
    for a, b in zip(shots, shots[1:]):
        p, q = film.camera(a, a["f1"] - 1), film.camera(b, b["f0"])
        same = max(p["across"] / q["across"], q["across"] / p["across"]) < 1.25 and abs(p.get("az", 0) - q.get("az", 0)) < 15 and abs(p.get("el", 0) - q.get("el", 0)) < 12 and math.dist(p["at"][-1:], q["at"][-1:]) < 0.3
        joined = max(abs(p["across"] - q["across"]), abs(p.get("az", 0) - q.get("az", 0)) / 50) < 0.02
        if same and not joined:
            bad.append(f"cut at {b['f0'] / tc.FPS:.2f} s ({a['view']} to {b['view']}): both pictures are framed alike")
    tr = sum(s["f1"] - s["f0"] for s in shots if s.get("trace"))
    if not tr:
        bad.append("no true camera move: give one shot a view with a path and \"trace\": true")
    if tr > 150:
        bad.append(f"{tr} traced frames cost {tr * 20 / 60:.0f} min, at most 150")
    st = [film.pose(n, 0.0) if film.visible(n, 0) else None for n in film.x]
    if not any(film.visible(n, 0.8) and (p is None or np.abs(film.pose(n, x) - p).max() > 0.004) for n, p in zip(film.x, st) for x in (0.4, 0.6, 0.8)):
        bad.append("nothing moves before 0.8 s")
    for where, t in texts(film):
        if re.search(r"\d", t):
            bad.append(f"digits on screen: '{t}' ({where})")
        if BANNED.search(t):
            bad.append(f"a name that may not appear: '{t}' ({where})")
    # words
    best = 0
    print("the largest word of each shot (cap height in pixels):")
    for s in shots:
        seen = {}
        for f in range(s["f0"], s["f1"], 3):
            for w, t, px, x0, x1, y0, y1 in words_seen(film, s, f):
                inside = x0 >= 66 and x1 <= 1014 and y0 >= 262 and y1 <= 1308
                k = seen.setdefault(w, [t, 0, 0, 0, (x0, x1, y0, y1)])
                k[1] += 1
                k[2] = max(k[2], px)
                k[3] += inside
                if not inside:
                    k[4] = (x0, x1, y0, y1)
        line = "; ".join(f"{v[0]} {v[2]:.0f}{'' if v[3] >= 0.8 * v[1] else ' OUTSIDE x %d-%d y %d-%d' % v[4]}" for w, v in sorted(seen.items(), key=lambda k: -k[1][2])[:3])
        best += any(v[2] >= 190 for v in seen.values())
        print(f"  {s['f0'] / 30:6.2f}  {s['view']:9s} {line}")
        if s.get("offer") or s is shots[-1]:
            for w, v in seen.items():
                if w.startswith("shutter") and v[3] < 0.8 * v[1]:
                    bad.append(f"offer words '{v[0]}' leave the safe area: x {v[4][0]:.0f} to {v[4][1]:.0f}, y {v[4][2]:.0f} to {v[4][3]:.0f}")
    # blows against words
    W = [(w["start"] + film.vo_at, w["end"] + film.vo_at, w["text"]) for w in film.words]
    for e in film.events:
        if e["kind"] in ("land_box", "land_paper", "land_metal", "plate", "crush") and e.get("near", 0.5) > 0.5 and W:
            a = min(W, key=lambda w: abs(w[0] - e["t"]))
            d = e["t"] - a[0]
            hole = all(not (w[0] - 0.02 < e["t"] < w[1]) for w in W)
            print(f"  {e['t']:6.2f} {e['kind']:11s} {d * 30:+5.1f} frames from '{a[2]}'" + ("  in a gap" if hole else ""))
    ends = [e["t"] for e in film.events if e["kind"] == "plate"]
    if ends and film.duration - max(ends) < 1.2:
        bad.append(f"the offer is complete for {film.duration - max(ends):.2f} s, at least 1.2")
    if film.words and film.words[-1]["end"] + film.vo_at > film.duration + 0.05:
        bad.append("the voice is cut at the end")
    # light: strong changes
    tt = np.arange(0, film.duration, 1 / 30)
    b = np.array([sum(film.weights(t).get(k, 0) * g for k, g in (("key", 1.0), ("red", 0.5), ("gold", 0.6), ("fill", 0.35), ("sky", 0.25), ("heat", 0.4))) for t in tt])
    cuts = {s["f0"] for s in shots}
    ch, last = [], b[0]
    for i, x in enumerate(b):
        if abs(math.log((x + 0.15) / (last + 0.15))) > 0.35:
            if not ch or i - ch[-1] > 3:
                ch.append(i)
            last = x
    for i in ch:
        if sum(i <= j < i + 30 for j in ch) > 2:
            bad.append(f"more than two strong changes of light in the second after {i / 30:.2f} s")
            break
    print(f"{film.duration:.2f} s, {len(shots)} shots, {len(kinds)} framings, longest view {max(share, key=share.get)} {100 * max(share.values()) / film.frames:.0f} percent, {tr} traced frames, strong changes of the whole light {len(ch)} (never more than two in a second)")
    print("\n".join("!! " + x for x in bad) if bad else "no problems")
    return bad


if __name__ == "__main__":
    sys.exit(1 if check(tc.Film(sys.argv[1])) else 0)
