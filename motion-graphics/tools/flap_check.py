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


def boxes(spec, view, r, text, mv=None):
    B = spec["board"]
    cam = fc.Cam(spec["views"][view], B["cols"], B["rows"], move=mv)
    cs = [c for c, ch in enumerate(text) if ch != " " and c not in B.get("status", [])]
    if not cs:
        return None
    cap = spec["theme"]["flap"]["cap"] * (fc.FL + fc.R0)
    pts = []
    for c in (cs[0], cs[-1]):
        x, z = fc.cell_centre(c, r, B["cols"], B["rows"])
        pts += [(x + s * fc.FW * 0.43, 0, z + q * cap) for s in (-1, 1) for q in (-1, 1)]
    q, _ = cam.project(np.array(pts))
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
    n = shots[-1]["f1"]
    print(f'{a.id}: {n} frames, {spec["duration"]} s, voice ends {spec["words"][-1]["end"] + spec["vo_at"]:.2f}' if spec["words"] else f"{a.id}: {n} frames, no voice")
    print("\nshots")
    for s in shots:
        print(f'  {s["f0"]:4d}-{s["f1"]:4d}  {(s["f1"] - s["f0"]) / 30:5.2f} s  {s["view"]:10s} {s.get("what", "")}')
    print("\nwords on the board")
    by = {}
    for h in sorted(sol["holds"], key=lambda h: h["at"]):
        by.setdefault(h["row"], []).append(h)
    rows = []
    for r, hs in by.items():
        for i, h in enumerate(hs):
            until = hs[i + 1].get("start", hs[i + 1]["at"]) if i + 1 < len(hs) else n / 30
            rows.append((h, until))
    for h, until in sorted(rows, key=lambda x: (x[0]["at"], x[0]["row"])):
        if not h["text"].strip():
            continue
        f0, f1 = max(0, int(np.ceil(h["at"] * 30))), min(n, int(until * 30))
        good, cap, where = 0, 0, set()
        for s in shots:
            lo, hi = max(f0, s["f0"]), min(f1, s["f1"])
            if hi <= lo:
                continue
            ok = 0
            for f in range(lo, hi, 3):
                b = boxes(spec, s["view"], h["row"], h["text"], move_at(s, f / 30))
                if b is None:
                    ok = 0
                    break
                p, q, px = b
                if p[0] >= SAFE[0] - 1 and q[0] <= SAFE[2] + 1 and p[1] >= SAFE[1] - 1 and q[1] <= SAFE[3] + 1 and px >= 48:
                    ok += 3
                    cap = max(cap, px)
            if ok:
                where.add(s["view"])
            good += min(ok, hi - lo)
        run = f'{h["flaps"]:3d} flaps in {h["run"]:.2f} s at {h["rate"]:.0f}/s' if h["run"] else "set"
        print(f'  row {h["row"]}  {h["text"].rstrip():14s} lands {h["at"]:6.2f} (f{h["at"] * 30:5.0f})  stands to {until:5.2f}  readable {good:3d} frames, letters {cap:3.0f} px in {",".join(sorted(where)) or "no view"}  {run}')
        if good < 36:
            bad.append(f'row {h["row"]} "{h["text"].strip()}" can be read for only {good} frames inside the safe area (needs 36)')
    if spec["words"] and spec["words"][-1]["end"] + spec["vo_at"] > spec["duration"] - 0.4:
        bad.append("the voice ends less than 0.4 s before the film")
    for h in spec.get("hush", []):
        t = fc.when(spec, h["at"])
        k = [f for m in sol["mods"].values() for f in m["flaps"] if t - h.get("secs", 0.5) < f["t1"] < t - 0.02]
        if k:
            bad.append(f"{len(k)} flaps land in the silence before {t:.2f} s")
    B = spec["board"]
    for s in shots:                      # a close shot must look at modules that are turning
        if spec["views"][s["view"]]["across"] > 5:
            continue
        cam = fc.Cam(spec["views"][s["view"]], B["cols"], B["rows"])
        k = 0
        for (r, c), m in sol["mods"].items():
            x, z = fc.cell_centre(c, r, B["cols"], B["rows"])
            q, _ = cam.project(np.array([x, 0, z]))
            if 120 < q[0] < 960 and 250 < q[1] < 1500:
                k += sum(s["f0"] / 30 <= f["t1"] < s["f1"] / 30 for f in m["flaps"])
        if k < 4:
            bad.append(f'shot at frame {s["f0"]} ({s["view"]}) is close but only {k} flaps land in its middle')
    words = sorted({w for h in sol["holds"] for w in h["text"].replace(".", " ").split() if w.isupper()})
    print("\nspell-check these:", " ".join(words))
    (fc.ROOT / "reels" / a.id / "shots.json").write_text(json.dumps([{"id": f'{i}-{s["view"]}', "from": s["f0"], "to": s["f1"], "what": s.get("what", "")} for i, s in enumerate(shots)], indent=1))
    print("\nproblems:" if bad else "\nno problems")
    for b in bad:
        print("  -", b)


if __name__ == "__main__":
    main()
