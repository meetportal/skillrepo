"""Before the pictures: when every word lands, how long it can be read, how large it is and whether it stays inside x 70-1010, y 270-1300."""
import json
import pathlib
import sys

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[1] / "tools")]
import flap_core as fc  # noqa: E402
import plan  # noqa: E402
from camera import RCam  # noqa: E402

SOL = plan.solve()
CAP = plan.THEME["flap"]["cap"] * (fc.FL + fc.R0)


def box(s, f, word):
    path = "path" in s
    v = plan.path_view(s, f) if path else plan.VIEWS[s["view"]]
    cam = RCam(v)
    cs = [i for i, c in enumerate(word) if c != " "]
    P = []
    for c in cs:
        x, _ = fc.cell_centre(c, 0, 5, 1)
        P += [(x + a * fc.FW * 0.40, 0, b * CAP) for a in (-1, 1) for b in (-1, 1)]
    q, _ = cam.project(np.array(P))
    if not path:
        n = s["f1"] - s["f0"] - 1
        za, zb = s.get("zoom", (1, 1))
        a, b = s.get("zoom_f", (0, n))
        z = za + (zb - za) * plan.ease((f - s["f0"] - a) / max(1, b - a), "out" if "zoom_f" in s else "linear")
        px = np.array(v.get("px", [540, 800]))
        q = px + (q - px) * z
    size = min(np.linalg.norm(q[4 * i] - q[4 * i + 1]) for i in range(len(cs)))
    return q.min(0), q.max(0), size


bad = []
hold = [(r["to"], a["at"]) for r, a in zip(plan.RUNS, SOL["lands"])]
for i, (word, at) in enumerate(hold):
    f0 = int(np.ceil(at * 30))
    first = plan.N if i + 1 == len(hold) else int(min(f["t0"] for m in SOL["mods"] for f in m["flaps"] if at < f["t0"]) * 30)
    out, good = {}, 0
    for f in range(f0, first):
        s = plan.shot_of(f)
        p, q, z = box(s, f, word)
        ok = p[0] >= 69 and q[0] <= 1011 and p[1] >= 269 and q[1] <= 1301
        good += ok and z >= 48
        o = out.setdefault(s["id"], [9e9, 0, 9e9, 9e9, 0, 0])
        out[s["id"]] = [min(o[0], z), max(o[1], z), min(o[2], p[0]), min(o[3], p[1]), max(o[4], q[0]), max(o[5], q[1])]
    print(f"{word:6s} lands f{at * 30:5.0f}, stands to f{first}, readable {good} frames")
    for k, o in out.items():
        print(f"        {k:9s} letters {o[0]:3.0f}-{o[1]:3.0f} px, x {o[2]:4.0f}-{o[4]:4.0f}, y {o[3]:4.0f}-{o[5]:4.0f}")
    if good < 36:
        bad.append(f"{word} readable only {good} frames")
for r, l in zip(plan.RUNS, SOL["lands"]):
    now = [plan.shown(m, l["at"] + 0.13) for m in SOL["mods"]]
    if any("".join(x[k][0] for x in now) != r["to"] for k in (0, 1)):
        bad.append(f"the board does not show {r['to']!r} after its landing: {''.join(x[0][0] for x in now)!r}")
shares = {}
for s in plan.SHOTS:
    k = s.get("view", "path:" + "-".join(s.get("path", [])))
    shares[k] = shares.get(k, 0) + s["f1"] - s["f0"]
print("shares", {k: f"{100 * v / plan.N:.0f}%" for k, v in shares.items()})
(HERE / "shots.json").write_text(json.dumps([{"id": s["id"], "from": s["f0"], "to": s["f1"], "what": s["what"]} for s in plan.SHOTS], indent=1))
print("problems:", bad or "none")
