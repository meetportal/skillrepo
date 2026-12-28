"""Judge the plan of a drive film before rendering: drive_check.py <id>. Also `--words`: where every announced word stands, in px."""
import argparse
import math
import pathlib
import re
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import drive_core as dc  # noqa: E402
import drive_film as df  # noqa: E402
import drive_gl as gl  # noqa: E402

SAFE = (70, 1010, 270, 1300)


def bend(p, c, t, look_map):
    ks = c["keys"]
    k = float(dc.key(ks, t))
    if k < 1e-6:
        return p
    o, d = np.array(c["at"], float), gl.norm([*c["dir"], 0])
    a = (p - o)[:, :2] @ d[:2] - c.get("start", 0)
    q = p.copy()
    zk = c.get("zoom", .007) * min(k / max(x[1] for x in ks), 1)
    sd = np.array([d[1], -d[0]])
    m = a > 0
    sc = 1 / (1 + zk * a[m])
    b = np.log(1 + zk * a[m]) / zk
    l_ = (p[m, :2] - o[:2]) @ sd
    z = p[m, 2] * sc
    th = np.minimum(b * k, math.radians(c.get("max", 100)))
    rest, R = b - th / k, 1 / k
    al, up = (R - z) * np.sin(th) + rest * np.cos(th), R - (R - z) * np.cos(th) + rest * np.sin(th)
    q[m, :2] = o[:2] + sd * (l_ * sc)[:, None] + d[:2] * (al + c.get("start", 0))[:, None]
    q[m, 2] = up
    return q


def project(st, t, pts):
    cam, to, fov, fwd, roll = st.camera(t)
    s = st.shot
    p = np.asarray(pts, float)
    if s.get("curl"):
        p = bend(p, s["curl"], t, None)
    _, R, U, F = gl.look_mat(cam, to, roll)
    d = p - cam
    z = d @ F
    k = 960 / math.tan(math.radians(fov) / 2)
    return np.c_[540 + d @ R / z * k, 960 - d @ U / z * k], z


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--words", action="store_true")
    a = ap.parse_args()
    f = dc.Film(a.id)
    bad = []
    D = f.duration
    if not 24 <= D < 30:
        bad.append(f"film lasts {D:.1f} s, wanted 24 to 29")
    if len(f.shots) < 8:
        bad.append(f"only {len(f.shots)} shots")
    if f.words and f.words[-1]["end"] + f.vo_at > D - .5:
        bad.append("the voice ends less than half a second before the film")
    stage, frames = {}, []
    texts = set()
    for s in f.shots:
        p = s.get("place", f.spec.get("place", "own"))
        if p not in stage:
            stage[p] = df.Stage(f, p, 0)
        st = stage[p]
        st.plan(s)
        L = s["t1"] - s["t0"]
        share = L / D
        if share > .25:
            bad.append(f'{s["name"]}: {share:.0%} of the film from one view')
        if L < .55:
            bad.append(f'{s["name"]}: only {L:.2f} s')
        cams = [st.camera(L * k) for k in (.02, .5, .98)]
        # framing: distance to the subject, height, direction, lens
        c = cams[1]
        first = next(iter(st.actors.values()), None)
        sub = first.frame(L / 2)[0][:3, 3] + [0, 0, 1.2] if first and s["camera"].get("on", "world") != "world" or first and not s.get("words") else np.array(c[1])
        d = np.linalg.norm(sub - c[0]) * math.tan(math.radians(c[2]) / 2)
        el = math.degrees(math.asin(np.clip(c[3][2], -1, 1)))
        az = math.degrees(math.atan2(c[3][0], c[3][1]))
        if first and first.road:
            h = first.frame(L / 2)[0][:3, 1]
            az -= math.degrees(math.atan2(h[0], h[1]))
        frames.append((s["name"], math.log2(max(d, .1)), el, (az + 180) % 360 - 180, st.shot.get("dash") is not None, L))
        for w in s.get("words", []):
            name = w["text"]
            if name not in st.W.words:
                bad.append(f'{s["name"]}: no word "{name}" in the place')
                continue
            q, z = project(st, w["t"], st.W.words[name]["corners"])
            x0, y0, x1, y1 = *q.min(0), *q.max(0)
            if a.words:
                print(f'{s["name"]:12s} {name:14s} at {w["t"]:.2f}: x {x0:.0f}-{x1:.0f}  y {y0:.0f}-{y1:.0f}  {y1 - y0:.0f} px high')
            if (z < .2).any() or x0 < SAFE[0] or x1 > SAFE[1] or y0 < SAFE[2] or y1 > SAFE[3]:
                bad.append(f'{s["name"]}: "{name}" leaves the safe area (x {x0:.0f}-{x1:.0f}, y {y0:.0f}-{y1:.0f})')
            if y1 - y0 < w.get("min", 80):
                bad.append(f'{s["name"]}: "{name}" is {y1 - y0:.0f} px high')
        texts |= {w["text"] for w in st.W.words.values()}
        if s["i"] == 0 and np.linalg.norm(np.subtract(st.camera(0)[0], st.camera(.5)[0])) < .05 and not s.get("mail"):
            bad.append("nothing moves in the first half second")
    for t in texts:
        if re.search(r"\d", t):
            bad.append(f'digit on screen: "{t}"')
        if re.search(r"only pay once|pay once", t, re.I):
            bad.append(f'"{t}" can be read as "you only pay once"')
    # clearly different framings
    kinds = []
    for n, d, el, az, dash, L in frames:
        if not any(k[4] == dash and abs(k[1] - d) < 1 and abs(k[2] - el) < 14 and abs((k[3] - az + 180) % 360 - 180) < 25 for k in kinds):
            kinds.append((n, d, el, az, dash))
    if len(kinds) < 6:
        bad.append(f"only {len(kinds)} clearly different framings")
    for x, y in zip(frames, frames[1:]):
        if x[4] == y[4] and abs(x[1] - y[1]) < .5 and abs(x[2] - y[2]) < 8 and abs((x[3] - y[3] + 180) % 360 - 180) < 15:
            bad.append(f"{x[0]} and {y[0]} look alike: change distance, height or side")
    print(f"{len(f.shots)} shots, {D:.1f} s, framings: {', '.join(k[0] for k in kinds)}")
    for n, d, el, az, dash, L in frames:
        print(f"  {n:12s} {L:4.2f} s  half height {2 ** d:6.1f} m  tilt {el:4.0f}  side {az:4.0f}")
    print("\n".join("!! " + b for b in bad) or "no problems")
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()
