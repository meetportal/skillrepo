"""render.py <shot> plate|back|act [from-to|list|all] [scale] [spp]     frames are film frames; finished ones are kept"""
import sys, os, time, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from world import *; import world; from cast import Cast; import shots; from play import *
OUT = pathlib.Path(os.environ.get("CAST_OUT", "/opt/cast/217"))
def frames(s, spec="all"):
    a, b = round(s.t0 * FPS), round(s.t1 * FPS)
    if spec == "all": return list(range(a, b))
    out = []
    for q in spec.split(","):
        if "-" in q: x, y = q.split("-"); out += range(int(x), int(y) + 1)
        else: out.append(int(q))
    return [f for f in out if a <= f < b]
def main(name, layer, spec="all", scale=1.0, spp=None):
    """A layer written as act- or back- is worked from its last frame to the first, so two processes can share one shot."""
    back = layer.endswith("-"); layer = layer.rstrip("-")
    s = shots.BY[name]; scale = float(scale); tag = "" if scale == 1 else f"_{int(scale * 100)}"; d = OUT / (name + tag); d.mkdir(parents=True, exist_ok=True); reset(); c = camera(); fr = frames(s, spec)
    if layer == "back" and spec == "all": fr = [f for i, f in enumerate(fr) if i % 3 == 0 or f == fr[-1]]          # develop.py makes the two between from depth
    todo = [f for f in fr if not (d / f"{layer}_{f:04d}.exr").exists()] if layer != "plate" else [round((s.t0 + s.t1) / 2 * FPS)]
    if not todo or (layer == "plate" and (d / "plate.exr").exists()): return
    if back: todo = todo[::-1]
    if layer in ("plate", "back"):
        if layer == "plate" or layer == "back": city(s.seed, keep=s.keep, night=s.night)
        sky(**s.sky); s.sunp and sun(**s.sunp); w = 1080 * (s.wide if layer == "plate" else 1); h = 1920 * (s.wide if layer == "plate" else 1)
        engine(int(w), int(h), int(spp or (s.spp if layer == "plate" else 10)), True, False, scale * (.5 if layer == "back" else 1), True)
        for f in todo:
            if layer == "back" and (d / f"back_{f:04d}.exr").exists(): continue
            t = f / FPS; t0 = time.time(); k = s.cam(t); at = s.town(t); aim(c, at, at + k["to"] - k["at"], k["mm"], s.town_f, None, k["roll"], s.wide if layer == "plate" else 1)
            shoot(d / ("plate.exr" if layer == "plate" else f"back_{f:04d}.exr"), 0); print(name, layer, f, round(time.time() - t0, 1), flush=True)
        return
    sky(**dict(s.sky, name='small_' + s.sky['name'])); s.sunp and sun(**s.sunp); A = s.act(Cast(s)); clean = name in ("hook", "bhai", "firki", "ustaad", "reply", "train", "macro"); engine(1080, 1920, int(spp or (10 if clean else dict(macro=32, offer=18, name=20).get(name, 24))), clean, True, scale); q = bpy.context.scene.cycles; q.max_bounces = 3; q.diffuse_bounces = 1; q.glossy_bounces = 1; q.transmission_bounces = 2; q.adaptive_threshold = .05; q.denoising_prefilter = 'FAST'; q.denoising_quality = 'BALANCED'
    for f in todo:
        if (d / f"act_{f:04d}.exr").exists(): continue
        t = f / FPS; t0 = time.time(); k = s.cam(t); EYE.update(at=k['at'], f=1080 * k['mm'] / 24); [a.pose(t) for a in A]
        fo = None
        if s.act_f: fp = TRAIN.at(12.2 - 13.4 * s.u(t)) if isinstance(s.focus, str) else np.array(s.focus); fo = float(np.dot(fp - k["at"], (k["to"] - k["at"]) / np.linalg.norm(k["to"] - k["at"])))
        aim(c, k["at"], k["to"], k["mm"], s.act_f, fo, k["roll"]); shoot(d / f"act_{f:04d}.exr", s.blur); print(name, f, round(time.time() - t0, 1), flush=True)
if __name__ == "__main__": main(*sys.argv[1:])
