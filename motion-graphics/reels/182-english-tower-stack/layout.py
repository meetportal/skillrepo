"""The two cities of the film as lists of blocks (u), and the search for the start that ends best.
  python layout.py night 0 200      tries the starts 0..199 on four cores and prints the best falls"""
import json, math, os, pathlib, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import tower_core as tc  # noqa: E402

LEG, FOOT = float(os.environ.get("LEG", .62)), float(os.environ.get("FOOT", .65))      # depth of what a street tower and the main tower stand on
DIM = {"cube": (1, 1, 1), "brick": (2, 1, 1), "plank": (3, 1, .5), "roof": (2, 1, 1), "long": (4, 1, .5), "leg": (1, LEG, 1.5), "leg2": (1, LEG, 2), "foot": (1, FOOT, 2), "base": (1, 1, 2), "sign": (4, 1, 1), "inv": (2, 1, 2), "tag": (2.9, 1, 1.15)}
KIND = {"leg": "brick", "leg2": "brick", "foot": "brick", "base": "brick", "sign": "long", "inv": "brick", "tag": "brick"}        # what the engine calls them
T = [["leg . leg", "plank", "cube . cube", "plank", "cube cube", "roof"], ["leg2 . leg2", "plank", "cube cube", "brick", "cube"], ["leg . leg", "plank", "brick", "cube . cube", "plank", "brick"],
     ["leg2 . leg2", "plank", "cube . cube", "plank", "brick"], ["leg . leg", "plank", "cube cube", "cube . cube", "plank", "roof"]]
MAIN = ["foot . . foot", "sign", "cube cube cube", "long", "inv", "plank", "cube . cube", "plank", "inv", "roof"]
Y0 = 11.5                                   # where the first tower of the street stands


def put(stacks, seed):
    rng, out = np.random.default_rng(seed), []
    for s in stacks:
        z, m, (x0, y0), turn = 0.004, s.get("mess", .4), s["at"], math.radians(s.get("turn", 0))
        for li, layer in enumerate(s["layers"]):
            names = layer.split()
            w = sum(.5 if n == "." else DIM[n][0] for n in names)
            x, tall, k = -w / 2, 0, 0
            for n in names:
                if n == ".":
                    x += .5
                    continue
                d = DIM[n]
                jx, jy = rng.uniform(-.09, .09, 2) * m
                r = rng.uniform(-5, 5) * m
                px, py = x + d[0] / 2 + jx, jy
                x += d[0]
                out.append({"id": f"{s['name']}_{li}_{k}", "shape": KIND.get(n, n), "size": [round(d[0] * .985, 4), round(d[1] * .985, 4), d[2]],
                            "at": [round(x0 + px * math.cos(turn) - py * math.sin(turn), 4), round(y0 + px * math.sin(turn) + py * math.cos(turn), 4), round(z + d[2] / 2, 4)],
                            "turn": round(math.degrees(turn) + r, 3), "kind": n})
                tall, k = max(tall, d[2]), k + 1
            z += tall + .004
    return out


SEND = {"id": "SEND", "shape": "brick", "size": [2, .7, 4], "at": [0, Y0 + 3, 2.004], "turn": 0, "kind": "send"}
PUSH = {"do": "knock", "block": "SEND", "push": [0, -4.6, .8], "spin": [2.3, 0, 0]}


def night(seed):
    gap, side, last = 3.1, 2.55, 3.0
    S = [dict(name="gate", at=[0, Y0], layers=["leg2 . . leg2", "long", "cube . . cube", "long", "cube cube", "brick"])]
    for i, (a, b) in enumerate([(0, 1), (3, 2), (1, 4), (2, 3), (1, 0)]):
        y = Y0 - gap * (i + 1) + .2
        S.append(dict(name=f"L{i}", at=[-side + .25 * math.sin(i * 2.1), y + .25 * math.cos(i * 3)], turn=5 * math.sin(i * 1.7), mess=.6, layers=T[a]))
        S.append(dict(name=f"R{i}", at=[side + .25 * math.sin(i * 1.3), y - .4 + .25 * math.cos(i * 2)], turn=-5 * math.sin(i * 2.3), mess=.6, layers=T[b]))
    S.append(dict(name="main", at=[0, Y0 - gap * 5 - last], mess=.2, layers=MAIN))
    return [SEND] + put(S, seed), [{"t": .1, **PUSH}], 4.2


def dawn(seed):
    small = {"a": ["leg2 . leg2", "plank", "cube cube", "roof"], "b": ["cube . cube", "plank", "brick"], "c": ["brick", "cube . cube", "plank", "brick"], "d": ["cube cube", "brick", "tag"], "e": ["brick", "cube . cube", "plank", "tag"]}
    S = [dict(name=n, at=[x, y], turn=t, mess=.35, layers=small[k]) for n, x, y, t, k in [
        ("A", 0, Y0, 0, "a"), ("G1a", -1.7, -1.4, 16, "c"), ("G1b", 2.4, -2.4, -8, "b"), ("G1c", .3, -5.6, 6, "d"),
        ("G2a", -6.6, 3.6, 8, "e"), ("G2b", -8.4, 6.8, -12, "b"), ("G2c", -5.0, 6.9, 14, "c"), ("G3a", -5.6, -7.9, -10, "b"), ("G3b", -3.3, -11.4, 9, "e")]]
    S.append(dict(name="main", at=[9.5, -6.5], turn=-14, mess=.05, layers=["base . . base", *MAIN[1:]]))
    B = [SEND] + put(S, seed)
    top = next(b for b in B if b["id"] == "G1b_2_0")
    B.append({"id": "REPLY", "shape": "brick", "size": [3.2, 1.1, 1.3], "at": [top["at"][0], top["at"][1], top["at"][2] + .5 + .66], "turn": top["turn"], "kind": "reply"})
    low = lambda t, b, h=11: {"t": t, "do": "lower", "block": b, "from": h, "secs": .5, "height": .35}  # noqa: E731
    return B, [low(.1, "G1c_2_0"), low(.5, "G2a_3_0"), low(.9, "G3b_3_0"), {"t": 1.8, **PUSH}, low(3.6, "REPLY")], 5.0


def job(jobs, full=False, out=""):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump({"node": str(tc.OUT / "node"), "seeds": jobs, "full": full, "out": str(out)}, f)
    p = subprocess.run(["node", str(ROOT / "tools/tower_sim.mjs"), f.name], capture_output=True, text=True)
    pathlib.Path(f.name).unlink()
    if p.returncode:
        raise SystemExit(p.stderr[-800:])
    return [json.loads(x) for x in p.stdout.splitlines()]


def plan(name, seed):
    B, E, secs = globals()[name](seed)
    ids = [b["id"] for b in B]
    waits = {e["block"] for e in E if e["do"] == "lower"}
    return {"seed": seed, "secs": secs, "blocks": [{"id": b["id"], "shape": b["shape"], "size": b["size"], "pos": b["at"], "quat": tc.qz(b["turn"]), "wait": b["id"] in waits, "cause": b["id"] == "SEND"} for b in B],
            "events": [{**e, "i": ids.index(e["block"])} for e in E], "settled": False, "solids": [], "floor_friction": .5, "floor_bounce": .3}, ids


def word(r, blocks, text="SPAM"):
    b = np.array(r["end"])
    size, shapes = np.array([x["size"] for x in blocks]), ["cube" if min(x["size"]) > .9 and max(x["size"]) < 1.1 else "x" for x in blocks]
    best = (99,)
    for az in range(-30, 31, 10):
        for x in (-2, 0, 2):
            for y in (-12, -9, -6):
                cam = tc.Cam({"look": np.array([x, y, .6]), "az": az, "el": 52, "lens": 55., "across": 9., "px": np.array([540, 800.]), "roll": 0, "focus": np.zeros(3)})
                c, L = tc.find_word(text, cam, b[:, :3], b[:, 3:], size, shapes, set())
                if L and c + abs(az) / 200 < best[0]:
                    best = (round(c + abs(az) / 200, 2), az, [blocks[a["i"]]["id"] for a in L])
    return best


def times(j, ids, out):
    """solve one start fully -> (result, second each tower first moves, share of it that ends elsewhere)"""
    job([j], True, out)
    r = json.loads(pathlib.Path(f"{out}.json").read_text())
    P = np.fromfile(f"{out}.bin", np.float32).reshape(-1, len(ids), 7)
    d = np.linalg.norm(P[::4, :, :3] - P[0, :, :3], axis=2)
    t = {}
    for k in dict.fromkeys(i.split("_")[0] for i in ids):
        w = [n for n, i in enumerate(ids) if i.split("_")[0] == k]
        far = d[:, w].max(1) > .15
        t[k] = (round(float(np.argmax(far)) / 120, 2) if far.any() else None, round(float((d[-1, w] > 1).mean()), 2))
    return r, t


def one(a):
    name, s, tmp = a
    j, ids = plan(name, s)
    r, t = times(j, ids, f"{tmp}/{name}{s}")
    if name == "dawn":
        still = max(v[1] for k, v in t.items() if k not in ("SEND", "A", "REPLY", "G1c", "G2a", "G3b")) == 0 and all(t[k][0] is None for k in t if k not in ("SEND", "A", "REPLY", "G1c", "G2a", "G3b"))
        return (0 if still else 9, s, r["rest"], {k: v for k, v in t.items() if v[0] is not None})
    street = [v for k, v in t.items() if k not in ("SEND", "main")]
    stood = [k for k, v in t.items() if v[0] is None or v[1] < .4]
    if stood or t["main"][1] < .9:
        return (99, s, "stands", stood)
    late = max(v[0] for v in street) - t["main"][0]
    w = word(r, j["blocks"])
    return (round(w[0] + 6 * max(0, late), 2), s, w, r["rest"], t)


def main():
    from concurrent.futures import ProcessPoolExecutor
    name, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    with tempfile.TemporaryDirectory() as tmp, ProcessPoolExecutor(4) as ex:
        out = sorted(ex.map(one, [(name, s, tmp) for s in range(a, b)]), key=lambda o: o[:2])
    print(sum(o[0] < 50 for o in out), "of", b - a, "fall as a whole")
    for o in out[:5]:
        print(*o)


if __name__ == "__main__":
    main()
