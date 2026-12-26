"""Bakes the falling of a chat-story: every actor with an act {"how": "physics"} is thrown at that moment and lands by real physics,
on the table, the phones and each other, pushed by doors and slabs that move. Writes out/chat/<id>/sim.json. Run it after changing such an act."""
import json
import pathlib
import subprocess
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import chat_core as cc  # noqa: E402

DT, KEEP = 1 / 480, 4


def quat(R):
    """x y z w of a turn matrix"""
    K = np.array([[R[0, 0] - R[1, 1] - R[2, 2], 0, 0, 0], [R[0, 1] + R[1, 0], R[1, 1] - R[0, 0] - R[2, 2], 0, 0], [R[0, 2] + R[2, 0], R[1, 2] + R[2, 1], R[2, 2] - R[0, 0] - R[1, 1], 0],
                  [R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1], R[0, 0] + R[1, 1] + R[2, 2]]]) / 3
    w, v = np.linalg.eigh(K)
    return v[:, -1].tolist()


def shape(a):
    """boxes of an actor in its own space: half sizes and middles, metres"""
    k = a.get("big", 1.0)
    if a["prop"] == "slab":
        w, h, d = a.get("size", [0.06, 0.03, 0.008])
        return [{"half": [w / 2, h / 2, d / 2], "at": [0, 0, d / 2]}]
    if a["prop"] == "envelope":
        return [{"half": [0.025 * k, 0.0016 * k, 0.017 * k], "at": [0, 0, 0.017 * k]}]
    if a["prop"] == "vault":
        r, d = a.get("r", 0.040), a.get("d", 0.012)
        return [{"half": [r, d * 0.6, r], "at": [r, d * 0.3, r]}]
    if a["prop"] == "gate":
        r, d = a.get("r", 0.040), a.get("d", 0.022)
        out = []
        for i in range(12):
            q = 2 * np.pi * i / 12
            out.append({"half": [r * 0.09, d / 2, r * 0.30], "at": [1.09 * r * np.cos(q), d / 2, r + 1.09 * r * np.sin(q)], "q": quat(cc.ry(-q))})
        return out
    if "half" in a:
        return [{"half": a["half"], "at": a.get("mid", [0, 0, a["half"][2]])}]
    return []


def main():
    s = cc.load(sys.argv[1])
    cast = cc.expand(s)
    res = {"bodies": {}, "hits": []}
    groups = {}
    for n, a in cast.items():
        for e in cc.acts_of(s, n, a):
            if e.get("how") == "physics":
                groups.setdefault((a["room"], cc.when(s, e["at"])), []).append((n, a, e))
    d = cc.OUT / s["id"]
    d.mkdir(parents=True, exist_ok=True)
    for (room, t0), G in groups.items():
        slow = G[0][2].get("slow", 1.0)
        secs = G[0][2].get("last", 3.4)
        steps = int(secs * slow / DT)
        names = {n for n, _, _ in G}
        bodies, movers = [], []
        for n, a, e in G:
            m = cc.pose_matrix(s, n, a, t0 - 1e-4)
            c = shape(a)[0]
            r = lambda k: cc.h01(n, k) * 2 - 1  # noqa: B023, E731
            pu = np.array(e.get("push", [0, 0, 0]), float)
            wild = e.get("wild", 0.45) * np.linalg.norm(pu)
            bodies.append({"p": (m @ [*c["at"], 1])[:3].tolist(), "q": quat(m[:3, :3]), "half": c["half"], "v": (pu + wild * np.array([r("a"), r("b") * 0.6, r("c") * 0.5])).tolist(),
                           "w": [e.get("spin", 14) * r("d"), e.get("spin", 14) * r("e") * 0.6, e.get("spin", 14) * r("f")]})
        for n, a in cast.items():
            if a["room"] != room or n in names or not shape(a) or ("until" in a and cc.when(s, a["until"]) <= t0) or ("from" in a and cc.when(s, a["from"]) > t0):
                continue
            ms = [cc.pose_matrix(s, n, a, t0 + i * DT / slow) for i in range(steps + 1)]
            movers.append({"p": [m[:3, 3].round(6).tolist() for m in ms], "q": [np.round(quat(m[:3, :3]), 6).tolist() for m in ms], "parts": shape(a)})
        fixed = [{"half": [1.0, 1.0, 0.05], "p": [0, 0, -0.05], "q": [0, 0, 0, 1]}]
        for p in s["phones"].values():
            if p["room"] == room:
                m = cc.phone_matrix(p, t0)
                fixed.append({"half": [cc.PW / 2, cc.PH / 2, cc.PD / 2], "p": (m @ [0, 0, cc.PD / 2, 1])[:3].tolist(), "q": quat(m[:3, :3])})
        job = {"node": str(cc.OUT / "node"), "dt": DT, "steps": steps, "keep": KEEP, "gravity": 9.81, "bodies": bodies, "movers": movers, "fixed": fixed, "out": str(d / "sim_out.json")}
        (d / "sim_job.json").write_text(json.dumps(job))
        subprocess.run(["node", str(cc.ROOT / "tools/chat_sim.mjs"), str(d / "sim_job.json")], check=True)
        o = json.loads((d / "sim_out.json").read_text())
        for (n, a, _), b in zip(G, o["out"]):
            c = np.array(shape(a)[0]["at"])
            res["bodies"][n] = {"t0": t0, "fps": slow / (DT * KEEP), "p": [(np.array(p) - cc.quat_mat(q) @ c).round(6).tolist() for p, q in zip(b["p"], b["q"])], "q": b["q"]}
        res["hits"] += [{"t": round(t0 + h["i"] * DT / slow, 4), "body": G[h["body"]][0], "force": h["force"]} for h in o["hits"]]
        still = max(np.linalg.norm(np.array(b["p"][-1]) - np.array(b["p"][-20])) for b in o["out"])
        print(f"{room} at {t0:.2f}s: {len(bodies)} thrown, {len(o['hits'])} knocks, moving at the end {still * 1000:.1f} mm")
    (d / "sim.json").write_text(json.dumps(res))


if __name__ == "__main__":
    main()
