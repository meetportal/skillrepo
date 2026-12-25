"""quick pictures: look.py view:light:WORD,... [scale] [spp]; a view may end in + to show card and letters"""
import sys, time
import cine, plan, cv2
import numpy as np
scale = float(sys.argv[2]) if len(sys.argv) > 2 else 0.4
spp = int(sys.argv[3]) if len(sys.argv) > 3 else 8
S = cine.Scene(plan)
(cine.OUT / "look").mkdir(parents=True, exist_ok=True)
for job in sys.argv[1].split(","):
    v, l, word = job.split(":")
    ink = {"bad": plan.RED, "good": plan.GREEN}.get(l)
    for c, ch in enumerate(word.ljust(5).replace("_", " ")):
        S.rig.top[c].material_slots[0].material = S.rig.face(ch, 0, (0, c), ink)
        S.rig.bot[c].material_slots[1].material = S.rig.face(ch, 1, (0, c), ink)
        for o in S.rig.air[c]:
            o.hide_render = True
    S.S.moving["card"].location[2] = 0 if v.startswith("end") else -3
    rng = np.random.default_rng(4)
    for i, o in enumerate(S.S.env):
        o.hide_render = v not in ("end", "end_b", "sign")
        o.location = (rng.uniform(-4, 4), rng.uniform(-5, 0.5), rng.uniform(0.5, 7))
        o.rotation_euler = tuple(rng.uniform(0, 6, 3))
    S.camera(plan.VIEWS[v], None, scale)
    S.sc.frame_set(100)
    S.S.light(plan.LIGHTS[l])
    t = time.time()
    x = cine.shoot(spp)
    cv2.imwrite(str(cine.OUT / "look" / f"{v}.png"), cine.develop(x, plan.THEME, plan.VIEWS[v].get("exposure", 0))[..., ::-1])
    print(v, l, round(time.time() - t, 1), flush=True)
