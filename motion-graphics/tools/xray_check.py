"""Judges the plan of an x-ray film against the rules, before anything is rendered. --events writes what the sound and qa steps need. --look: a small still of every shot."""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import xray_core as xc  # noqa: E402
import xray_props as xp  # noqa: E402

SAFE = (70, 270, 1010, 1300)


def box_of(f, th, t):
    """picture box of a thing: x0, y0, x1, y1"""
    pts = []
    for p in xp.cached(th.prop, th.args, f):
        v = p["v"]
        lo, hi = v.min(0), v.max(0)
        c = np.array([[x, y, z, 1] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ th.world(t).T
        pts += [xc.project(f.camera(int(round(t * 30))), q[:3]) for q in c]
    a = np.array(pts)
    return a[:, 0].min(), a[:, 1].min(), a[:, 0].max(), a[:, 1].max()


def view(f, s, t):
    c = f.camera(int(t * 30))
    d = c["look"] - c["eye"]
    n = np.linalg.norm(d)
    return np.degrees(np.arctan2(d[0], d[1])), np.degrees(np.arcsin(d[2] / n)), 2 * n * np.tan(np.radians(c["fov"] / 2))


def check(f):
    bad, note = [], []
    n = f.duration
    if not 24 <= n < 30:
        bad.append(f"length {n:.1f} s, must be 24 to 29")
    sp = f.spans()
    if len(sp) < 8:
        bad.append(f"only {len(sp)} shots, at least 8")
    kinds, prev, seen = {}, None, []
    for s, a, b in sp:
        sec = (b - a) / 30
        if sec > 0.25 * n:
            bad.append(f"shot {s['name']} fills {sec / n:.0%} of the film, at most 25 %")
        if s["kind"] != "xray" and not (s["scene"] and s["scene"].place):
            bad.append(f"shot {s['name']} is real but its scene has no place")
        az, el, wide = view(f, s, (a + b) / 60)
        kinds[s["kind"]] = kinds.get(s["kind"], 0) + sec
        new = all(abs(az - q[0]) > 18 or abs(el - q[1]) > 14 or max(wide, q[2]) / min(wide, q[2]) > 1.45 or s["kind"] != q[3] for q in seen)
        if prev and s["kind"] == prev[3] and abs(az - prev[0]) < 12 and max(wide, prev[2]) / min(wide, prev[2]) < 1.25:
            note.append(f"cut into {s['name']} hardly changes the picture (angle {abs(az - prev[0]):.0f}, width x{max(wide, prev[2]) / min(wide, prev[2]):.2f})")
        if new:
            seen.append((az, el, wide, s["kind"]))
        prev = (az, el, wide, s["kind"])
    if len(seen) < 6:
        bad.append(f"only {len(seen)} clearly different framings, at least 6")
    if kinds.get("xray", 0) > 0.8 * n:
        note.append("more than 80 % x-ray: the viewer forgets that there is a real thing")
    moves = [s["name"] for s, a, b in sp if len(s["cam"].keys) > 1 and np.linalg.norm(f.camera(b - 1)["eye"] - f.camera(a)["eye"]) > 0.35 * np.linalg.norm(f.camera(a)["look"] - f.camera(a)["eye"])]
    if not moves:
        bad.append("no real camera move")
    groups = {}
    for k in f.keys:
        if re.search(r"\d", k["text"]):
            bad.append(f"digit on screen: {k['text']}")
        t = min(max(k["at"], 0) + 0.1, k["until"] - 0.04)
        s, a, b = f.shot_at(int(t * 30))
        if k["until"] - k["at"] < 0.55:
            bad.append(f"{k['text']} can be read for only {k['until'] - k['at']:.2f} s")
        for q in (t, min(k["until"], b / 30) - 0.05):
            x = k["box"] or box_of(f, k["thing"], q)
            groups.setdefault((k["text"], round(k["at"], 2), q == t), []).append(x)
    big = 0
    for (txt, at, first), xs in groups.items():
        x = np.array(xs)
        x0, y0, x1, y1 = x[:, 0].min(), x[:, 1].min(), x[:, 2].max(), x[:, 3].max()
        h = float(np.median(x[:, 3] - x[:, 1]))
        big += h >= 195
        if x0 < SAFE[0] - 6 or x1 > SAFE[2] + 6 or y0 < SAFE[1] - 6 or y1 > SAFE[3] + 6:
            bad.append(f"{txt} at {at:.1f} s leaves the safe area: x {x0:.0f}-{x1:.0f}, y {y0:.0f}-{y1:.0f}")
        if h < 60:
            bad.append(f"{txt} at {at:.1f} s is only {h:.0f} px high")
        elif h < 195 and first:
            note.append(f"{txt} is {h:.0f} px high (key words: 200)")
    if f.words:
        end = f.word(len(f.words) - 1, end=True)
        if end > n - 0.3:
            bad.append(f"the voice ends at {end:.2f}, the film at {n:.2f}")
        gaps = [k["at"] for k in f.keys]
        for i in range(int(n)):
            if not any(k["at"] - 3.2 < i < k["until"] + 0.1 for k in f.keys):
                note.append(f"nothing to read around second {i}: fine only if the picture tells it")
                break
        del gaps
    ev = sorted(e["at"] for e in f.events)
    if not ev or ev[0] > 0.8:
        bad.append("nothing happens before 0.8 s")
    for s, a, b in sp:
        if isinstance(s.get("mood"), list) and b - a < 20:
            note.append(f"{s['name']}: mood change in a very short shot, mind strobing")
    print(f"{f.id}: {n:.1f} s, {len(sp)} shots, {len(seen)} framings, real {n - kinds.get('xray', 0):.1f} s, moves: {', '.join(moves)}")
    for x in note:
        print("  note:", x)
    for x in bad:
        print("  PROBLEM:", x)
    print("no problems" if not bad else f"{len(bad)} problem(s)")
    return not bad


def write_events(f):
    d = xc.OUT / f.id
    d.mkdir(parents=True, exist_ok=True)
    ev = [e for e in f.events if e["at"] < f.duration]
    (d / "events.json").write_text(json.dumps(dict(id=f.id, duration=f.duration, vo_at=f.vo_at, room=f.rooms or [dict(at=0, level=1.0, kind="hall")], events=ev), indent=1))
    (d / "shots.json").write_text(json.dumps([dict([("id", s["name"]), ("from", a), ("to", b), ("name", s["name"])]) for s, a, b in f.spans()], indent=1))
    print("events", len(ev))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id")
    ap.add_argument("--events", action="store_true")
    ap.add_argument("--look", nargs="?", const="")
    a = ap.parse_args()
    f = xc.load(a.id)
    if a.look is not None:
        fr = xc.frames_arg(a.look, round(f.duration * 30)) if a.look else [int(x + (y - x) * 0.7) for _, x, y in f.spans()]
        kind = {i: f.shot_at(i)[0]["kind"] for i in fr}
        d = xc.OUT / a.id / "look"
        x = [str(i) for i in fr if kind[i] == "xray"]
        r = [f"f{i}" for i in fr if kind[i] != "xray"]
        if x:
            subprocess.run([sys.executable, "tools/xray_film.py", a.id, "--frames", ",".join(x), "--out", str(d), "--scale", "0.5", "--subs", "4"], cwd=xc.ROOT, check=True)
        if r:
            subprocess.run([sys.executable, "tools/xray_trace.py", a.id, "--look", ",".join(r)], cwd=xc.ROOT, check=True)
        print(d)
        return
    write_events(f)
    if not a.events and not check(f):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
