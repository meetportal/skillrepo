"""Read a film plan before any picture is made: when each word lands, how long it can be read, how big it is in the frame, and every
problem the solver sees. Also writes shots.json for tools/qa.py and a map of all landings."""
import argparse
import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import flap_core as fc  # noqa: E402

SAFE = (70, 270, 1010, 1300)


def boxes(spec, cam, h):
    """where a thing on the board lies in the picture: corners, and the height of its letters in pixels (0 for a picture)"""
    B = spec["board"]
    k = spec["theme"]["flap"]["cap"] * (fc.FL + fc.R0)
    pts = []
    if h["kind"] == "text":
        cs = [c for c, ch in enumerate(h["text"]) if ch != " " and c not in B.get("status", [])]
        if not cs:
            return None
        for c in (cs[0], cs[-1]):
            x, z = fc.cell_centre(c, h["row"], B["cols"], B["rows"])
            pts += [(x + s * fc.FW * 0.43, 0, z + q * k) for s in (-1, 1) for q in (-1, 1)]
    else:
        c0, r0, n, m = h["area"]
        x0, z0 = fc.cell_centre(c0, r0, B["cols"], B["rows"])
        x1, z1 = fc.cell_centre(c0 + n - 1, r0 + m - 1, B["cols"], B["rows"])
        a, b = x0 - fc.FW / 2, x1 + fc.FW / 2
        if h["kind"] == "big":           # letters keep a little air at both ends of their area
            inset = 0.06 * (b - a) / max(1, len(h["label"]))
            a, b = a + inset, b - inset
        hh = (z0 - z1 + fc.PH) / 2 * (0.86 if h["kind"] == "big" else 1)
        zc = (z0 + z1) / 2
        pts = [(x, 0, zc + q * hh) for x in (a, b) for q in (-1, 1)]
    q, zz = cam.project(np.array(pts))
    if zz.min() < 0.02:
        return None
    return q.min(0), q.max(0), float(min(np.linalg.norm(q[0] - q[1]), np.linalg.norm(q[-1] - q[-2])))


def main():
    ap = argparse.ArgumentParser(description="Check the plan of a split-flap film")
    ap.add_argument("id")
    a = ap.parse_args()
    spec = fc.load_spec(a.id)
    sol = fc.solve(spec)
    shots = fc.shots(spec, sol)
    bad = fc.check(spec, sol)
    from flap_film import move_at
    B = spec["board"]
    n = shots[-1]["f1"]

    def cam_at(s, f):
        v = spec["views"][s["view"]]
        if "path" in v:
            v = fc.path_view(v, fc.ride(s, v, f / 30))
        return fc.Cam(v, B["cols"], B["rows"], move=move_at(s, f / 30)), v

    print(f'{a.id}: {n} frames, {spec["duration"]} s, board {B["cols"]} x {B["rows"]}, ' + (f'voice ends {spec["words"][-1]["end"] + spec["vo_at"]:.2f}' if spec["words"] else "no voice"))
    print("\nshots")
    time_in = {}
    for s in shots:
        v = spec["views"][s["view"]]
        time_in[s["view"]] = time_in.get(s["view"], 0) + s["f1"] - s["f0"]
        print(f'  {s["f0"]:4d}-{s["f1"]:4d}  {(s["f1"] - s["f0"]) / 30:5.2f} s  {s["view"]:10s} {"path " if "path" in v else "     "} {s.get("what", "")}')
        for m in spec.get("movers", []):
            t0 = fc.when(spec, m["at"])
            if t0 < s["f1"] / 30 and t0 + m["secs"] > s["f0"] / 30:
                print(f'               {m["name"]} drives through this shot: every frame of the hall is rendered')
    print("\non the board")
    big = 0
    said = set()
    for h in sorted(sol["holds"], key=lambda x: (x["at"], x["row"])):
        if not h["text"].strip() or h["kind"] == "fill":
            continue
        f0, f1 = max(0, int(np.ceil(h["at"] * 30))), min(n, int(h["until"] * 30))
        good, cap, where = 0, 0, set()
        for s in shots:
            lo, hi = max(f0, s["f0"]), min(f1, s["f1"])
            ok, cut = 0, 0
            for f in range(lo, hi, 3):
                b = boxes(spec, cam_at(s, f)[0], h)
                if b is None:
                    break
                p, q, px = b
                inside = p[0] >= SAFE[0] - 1 and q[0] <= SAFE[2] + 1 and p[1] >= SAFE[1] - 1 and q[1] <= SAFE[3] + 1
                if inside and px >= 48 or h["kind"] == "picture" and p[0] > 0 and q[0] < fc.W:
                    ok += 3
                    cap = max(cap, px)
                elif h["kind"] != "picture" and (p[0] < 0 < q[0] or p[0] < fc.W < q[0]) and q[1] > 200 and p[1] < 1500 and px > 60:
                    cut += 3
            if ok:
                where.add(s["view"])
            good += min(ok, max(0, hi - lo))
            if cut > 20 and hi - lo - cut < 6 and s["f1"] - s["f0"] > 24 and not s.get("crop") and "path" not in spec["views"][s["view"]]:
                bad.append(f'shot at frame {s["f0"]} ({s["view"]}): "{h["label"]}" is cut by the border of the picture for {cut} frames; frame whole letters, or say "crop": true if a detail is meant')
        run = f'{h["flaps"]:4d} flaps in {h["run"]:.2f} s at {h["rate"]:.0f}/s' if h["run"] else "set"
        print(f'  row {h["row"]:2d}  {h["label"]:16s} lands {h["at"]:6.2f} (f{h["at"] * 30:5.0f})  stands to {h["until"]:5.2f}  seen whole {good:3d} frames, {"letters" if h["kind"] != "picture" else "picture"} {cap:4.0f} px in {",".join(sorted(where)) or "no view"}  {run}')
        if h["kind"] != "picture":
            big = max(big, cap)
        need = 15 if h["kind"] == "picture" or h["at"] <= 0 else 36
        key = (h["label"], h["row"])
        if good < need and key not in said and not (h["run"] == 0 and good == 0 and h["kind"] == "picture"):
            bad.append(f'"{h["label"]}" (row {h["row"]}) is seen whole for only {good} frames inside the safe area (needs {need})')
        said.add(key)
    if spec["words"] and spec["words"][-1]["end"] + spec["vo_at"] > spec["duration"] - 0.4:
        bad.append("the voice ends less than 0.4 s before the film")
    for h in spec.get("hush", []):
        t = fc.when(spec, h["at"])
        k = [f for m in sol["mods"].values() for f in m["flaps"] if t - h.get("secs", 0.5) < f["t1"] < t - 0.02]
        if k:
            bad.append(f"{len(k)} flaps land in the silence before {t:.2f} s")
    for s in shots:                      # a close shot must look at modules that are turning
        cam, v = cam_at(s, (s["f0"] + s["f1"]) // 2)
        if v["across"] > 5 or B["cols"] < 5 or "path" in spec["views"][s["view"]]:
            continue
        k = 0
        for (r, c), m in sol["mods"].items():
            x, z = fc.cell_centre(c, r, B["cols"], B["rows"])
            q, _ = cam.project(np.array([x, 0, z]))
            if 120 < q[0] < 960 and 250 < q[1] < 1500:
                k += sum(s["f0"] / 30 <= f["t1"] < s["f1"] / 30 for f in m["flaps"])
        if k < 4:
            bad.append(f'shot at frame {s["f0"]} ({s["view"]}) is close but only {k} flaps land in its middle')
    # taste
    for h in sol["holds"]:
        if h["kind"] == "big" and h["area"][2] < 14 and h["area"][2] % len(h["label"]) and len(h["label"]) < h["area"][2]:
            print(f'  note: "{h["label"]}" has {len(h["label"])} letters on {h["area"][2]} columns; with {len(h["label"])} or {2 * len(h["label"])} columns the gaps fall in the same place of every letter')
    rows = {h["row"] for h in sol["holds"] if h["kind"] == "text" and h["text"].strip()}
    if B["rows"] > 5 and len(rows) > 5:
        bad.append(f"{len(rows)} rows carry words; at most 4 or 5 can be taken in")
    if 0 < big < 200:
        bad.append(f"the largest letters are only {big:.0f} px high; a key word needs 200")
    for v, k in time_in.items():
        if k > 0.4 * n and len(shots) > 3:
            bad.append(f'view "{v}" fills {100 * k / n:.0f} % of the film; no view more than a third')
    if not any("path" in spec["views"][s["view"]] for s in shots):
        bad.append("no true camera move (a view with a path) in the film")
    lands = np.array([f["t1"] for m in sol["mods"].values() for f in m["flaps"] if f["t1"] > 0] + [fc.when(spec, e["at"]) + e.get("secs", 0.5) * x for e in spec.get("light", []) for x in (0, 1)] + [fc.when(spec, e["at"]) + e["secs"] * x for k in ("people", "movers", "beams") for e in spec.get(k, []) for x in (0, 0.5, 1)] + [0.0, spec["duration"]])
    lands = np.sort(lands[(lands >= 0) & (lands <= spec["duration"])])
    for x, y in zip(lands, lands[1:]):
        if y - x > 1.7 and not any("path" in spec["views"][s["view"]] and s["f0"] / 30 < y - 0.4 and s["f1"] / 30 > x + 0.4 for s in shots):
            bad.append(f"nothing happens from {x:.1f} to {y:.1f} s: no flap, light, person or camera flight")
    last = [L for L in spec.get("light", [])]
    names = {l["name"] for l in spec["theme"]["lights"]} | {"house", "sky"}
    pl = fc.ROOT / "reels" / a.id / "place.py"
    for e in last:
        for x in list(e.get("set", {})) + ([e["lamp"]] if "lamp" in e else []):
            if x not in names and not (pl.exists() and f'"{x}"' in pl.read_text()):
                bad.append(f'light: no lamp is called "{x}" (there are {", ".join(sorted(names))})')
    words = sorted({w for h in sol["holds"] if h["kind"] in ("text", "big") for w in h["label"].replace(".", " ").split() if w.isupper()})
    if any(ch.isdigit() for h in sol["holds"] if h["kind"] in ("text", "big") for ch in h["label"]):
        bad.append("a digit on the board")
    print("\nspell-check these:", " ".join(words))
    (fc.ROOT / "reels" / a.id / "shots.json").write_text(json.dumps([{"id": f'{i}-{s["view"]}', "from": s["f0"], "to": s["f1"], "what": s.get("what", "")} for i, s in enumerate(shots)], indent=1))
    print("\nproblems:" if bad else "\nno problems")
    for b in dict.fromkeys(bad):
        print("  -", b)


if __name__ == "__main__":
    main()
