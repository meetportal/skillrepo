"""Bridge: the Blender-built hall as numbers for the skill's raster renderer (tools/stage_gl.py).
A Node is one object: local place, parent, material. Films move nodes with set(); shards come with a baked track."""
import math, os, sys
import numpy as np, cv2, bpy
from mathutils import Euler
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "..", "..", "tools")] + ([os.environ["STAGE_GL"]] if os.environ.get("STAGE_GL") else [])
import stage_gl as gl
import world as W
# one bad pixel becomes a white star through the lens: keep numbers that are no numbers out of the picture
if "isnan(L)" not in gl.FS: gl.FS = gl.FS.replace(" col=vec4(min(L,vec3(60.))", " if(any(isnan(L))||any(isinf(L)))L=dif*.2+emi;\n col=vec4(clamp(L,vec3(0.),vec3(40.))")
assert "isnan(L)" in gl.FS

SCANS = ["hangar_concrete_floor", "long_white_tiles", "concrete_wall_004", "oak_veneer_01", "blue_metal_plate", "green_metal_rust", "white_rough_plaster"]
# colour, rough, metal, coat, sheen, type, scan, tiles per metre, bump
MATS = {
    "enamel": ((.012, .135, .155), .30, 0, .6, 0, 0, "green_metal_rust", .55, .10), "enamel2": ((.03, .22, .24), .35, 0, .5, 0, 0, "green_metal_rust", .7, .1),
    "chrome": ((.78, .79, .80), .13, 1, 0, 0, 0), "steel": ((.50, .50, .50), .32, 1, 0, 0, 0, "blue_metal_plate", .6, .1), "dark": ((.035, .037, .04), .45, .5, 0, 0, 0),
    "brass": ((.95, .60, .20), .19, 1, .2, 0, 0), "red": ((.70, .020, .012), .34, 0, .5, 0, 0), "cream": ((.86, .80, .68), .5, 0, 0, 0, 0),
    "paper": ((.90, .83, .70), .75, 0, 0, 0, 0), "paper2": ((.72, .60, .43), .78, 0, 0, 0, 0), "yellow": ((.90, .43, .015), .38, 0, .4, 0, 0, "green_metal_rust", .9, .1), "black": ((.012, .012, .013), .3, 0, .5, 0, 0),
    "eye": ((.006, .006, .007), .07, 0, 1, 0, 0), "wood": ((.52, .33, .17), .5, 0, .15, 0, 0, "oak_veneer_01", .8, .1), "blue": ((.02, .13, .50), .14, 0, 1, 0, 0), "raw": ((.84, .77, .66), .9, 0, 0, 0, 0),
    "rubber": ((.03, .03, .032), .8, 0, 0, 0, 0), "floorm": ((.36, .335, .30), .42, 0, .35, 0, 4, "hangar_concrete_floor", .24, .5), "tiles": ((.72, .74, .68), .25, 0, .35, 0, 0, "long_white_tiles", .6, .6),
    "upper": ((.60, .54, .44), .8, 0, 0, 0, 0, "concrete_wall_004", .22, .3), "white": ((.9, .88, .84), .4, 0, .3, 0, 0), "hot": ((.25, .2, .18), .5, .6, 0, 0, 0)}


def euler(r): return np.array(Euler(r).to_matrix())


class Node:
    __slots__ = ("name", "mesh", "parent", "loc", "rot", "scale", "mat", "emit", "track", "hide", "color", "q", "print_", "rough")

    def __init__(s, name, mesh=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), mat="steel"):
        s.name, s.mesh, s.parent, s.mat = name, mesh, parent, mat
        s.loc, s.rot, s.scale = np.array(loc, float), np.array(rot, float), np.array(scale, float)
        s.emit, s.track, s.hide, s.color, s.q, s.print_, s.rough = (0, 0, 0), None, False, None, (0, 0, 0, 0), -1, None

    def local(s):
        m = np.eye(4); m[:3, :3] = euler(s.rot) * s.scale; m[:3, 3] = s.loc; return m


def mesh_arrays(me, only=None):
    me.calc_loop_triangles(); n = len(me.loops); vi = np.empty(n, "i4"); me.loops.foreach_get("vertex_index", vi)
    co = np.empty(len(me.vertices) * 3, "f4"); me.vertices.foreach_get("co", co); nr = np.empty(n * 3, "f4"); me.corner_normals.foreach_get("vector", nr)
    t = np.empty(len(me.loop_triangles) * 3, "i4"); me.loop_triangles.foreach_get("loops", t)
    pos, nrm = co.reshape(-1, 3)[vi], nr.reshape(-1, 3); uv = np.full((n, 2), -1, "f4")
    if me.uv_layers: u = np.empty(n * 2, "f4"); me.uv_layers[0].data.foreach_get("uv", u); uv = u.reshape(-1, 2)
    if only is not None:
        ti = np.empty(len(me.loop_triangles), "i4"); me.loop_triangles.foreach_get("material_index", ti); t = t.reshape(-1, 3)[ti == only].reshape(-1)
    tr = t.reshape(-1, 3); fn = np.cross(pos[tr[:, 1]] - pos[tr[:, 0]], pos[tr[:, 2]] - pos[tr[:, 0]]); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-10; tr, fn = tr[ok], fn[ok] / ar[ok, None]; t = tr.reshape(-1)
    bad = np.linalg.norm(nrm, axis=1) < .5; bad = bad | ~np.isfinite(nrm).all(1); vf = np.zeros_like(nrm); vf[t] = np.repeat(fn, 3, 0); nrm = np.where(bad[:, None], vf, nrm)
    key = np.round(np.hstack([pos, nrm, uv]), 5); u_, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    idx = inv.reshape(-1)[t]; used, idx = np.unique(idx, return_inverse=True); f = first[used]
    return dict(pos=pos[f], nrm=nrm[f], uv=uv[f], idx=idx.reshape(-1).astype("i4"))


class Stage:
    """Everything in the Blender scene becomes nodes; the material name chooses the look."""
    def __init__(s, prints=()):
        s.nodes, s.by, s.meshes, s.prints, s.dyn, s.simtime = [], {}, {}, list(prints), {}, lambda t: t
        s.take()

    def take(s):
        bpy.context.view_layer.update(); obs = [o for o in bpy.context.scene.objects if o.type in ("MESH", "EMPTY") and o.name not in s.by]; new = []
        for o in obs:
            n = Node(o.name, None, None, o.location, o.rotation_euler, o.scale); s.nodes.append(n); s.by[o.name] = n; new.append(n)
            if o.type == "MESH":
                if o.data.name not in s.meshes: s.meshes[o.data.name] = mesh_arrays(o.data)
                k = len({p.material_index for p in o.data.polygons})
                if k > 1:
                    for mi in range(k):
                        a = mesh_arrays(o.data, mi)
                        if len(a["idx"]): c = Node(f"{o.name}~{mi}", f"{o.data.name}~{mi}", n, mat=o.data.materials[mi].name); s.meshes[c.mesh] = a; s.nodes.append(c); s.by[c.name] = c
                    del s.meshes[o.data.name]; continue
                n.mesh = o.data.name; m = o.material_slots[0].material if o.material_slots else None; n.mat = m.name if m else "steel"
        for o in obs:
            if o.parent: s.by[o.name].parent = s.by[o.parent.name]
        return new

    def pick(s, pre): return [n for n in s.nodes if n.name.startswith(pre)]

    def pack(s):
        names = list(s.meshes); by = {k: [] for k in names}; k = 0; s.order = []
        for n in s.nodes:
            if n.mesh: by[n.mesh].append(n)
        draws = []
        for m in names:
            if not by[m]: continue
            d = dict(s.meshes[m]); d["objs"] = list(range(k, k + len(by[m]))); d["shadow"] = by[m][0].name != "floor"; d["name"] = m; d["type"] = int((MATS.get(by[m][0].mat) or MATS["steel"])[5]); s.order += by[m]; k += len(by[m]); draws.append(d)
        T, N = [], []
        for t in SCANS:
            def im(x, f=1):
                p = f"{W.CACHE}/tex/{t}_{x}.jpg"; i = cv2.imread(p, f); return cv2.resize(i, (1024, 1024), interpolation=cv2.INTER_AREA)
            c = im("diff").astype("f4")[..., ::-1]; c = c / c.mean((0, 1)) * 127; r = im("rough", 0).astype("f4"); r = r / r.mean() * 127
            T.append(np.dstack([c, r]).clip(0, 255).astype("u1")); nn = im("nor")[..., ::-1]; N.append(np.dstack([nn, np.full((1024, 1024), 255, "u1")]))
        P = np.stack(s.prints) if s.prints else np.zeros((1, 8, 8, 4), "u1")
        return dict(count=k, draws=draws, tex=np.stack(T), nrm=np.stack(N), prints=P)

    def rows(s, t):
        out = np.zeros((len(s.order), gl.ROWS, 4), "f4"); cache = {}
        def world(n):
            if n.name in cache: return cache[n.name]
            if n.track is not None:
                a, fps, M = n.track; x = min(max((s.simtime(t) - a) * fps, 0), len(M) - 1.001); i = int(x); f = x - i; m = np.eye(4); m[:3] = M[i] * (1 - f) + M[i + 1] * f; m[:3, :3] *= n.scale
            else: m = n.local()
            if n.parent: m = world(n.parent) @ m
            cache[n.name] = m; return m
        for i, n in enumerate(s.order):
            m = world(n); h = n.hide; p = n.parent
            while p is not None and not h: h = p.hide; p = p.parent
            if h: m = np.eye(4) * 1e-6; m[2, 3] = -50
            out[i, :3] = m[:3]; q = MATS.get(n.mat) or MATS["steel"]; c = n.color or q[0]
            out[i, 3] = (*c, n.rough or q[1]); out[i, 4] = (q[2], q[3], q[4], q[5]); out[i, 5] = (*n.emit, n.print_); out[i, 6] = (SCANS.index(q[6]), q[7], q[8], 0) if len(q) > 6 else (-1, 1, 0, 0); out[i, 7] = n.q
        return out


class Camera(gl.Renderer):
    """The skill's renderer plus meshes whose points change every frame (soft wax)."""
    def __init__(s, stage, w=1080, h=1920, shadow=1536):
        s.stage, s.live = stage, {}; super().__init__(stage.pack(), w, h, shadow)

    def _shapes(s, O):
        super()._shapes(O); c = s.c
        for m, v in zip(s.pack["draws"], s.vaos):
            if m["name"] not in s.stage.dyn: continue
            vb = c.buffer(np.hstack([m["pos"], m["nrm"], m["uv"]]).astype("f4").tobytes(), dynamic=True); ib = c.buffer(m["idx"].astype("i4").tobytes()); s.live[m["name"]] = vb; v["r"] *= 2.2
            for key, mode, ob in ((0, 0, "ob"), (1, 1, "ob"), (2, 2, "ob"), ("pre", -1, "ob"), ("sh", -1, "os")):
                p = s.progs[m["type"], mode]; f, n = [], []
                for a, k in (("in_pos", 3), ("in_nrm", 3), ("in_uv", 2)): f.append(f"{k}f" if a in p else f"{k * 4}x"); n += [a] if a in p else []
                v[key] = c.vertex_array(p, [(vb, " ".join(f), *n), (v[ob], "1f/i", "in_obj")], ib)

    def shot(s, t, pose, camera, lights, room, haze=.0, passes=24, shutter=.5 / 30, focus=(0, 0, 2), room_size=7., probe=(0, -1.6, 2.2)):
        """pose(t) moves the nodes; camera(t) -> dict(at,to,fov (vertical),focus,aperture)."""
        def objects(u): pose(t + (u - .5) * shutter); return s.stage.rows(t + (u - .5) * shutter)
        pose(t)
        for name, vb in s.live.items():
            p, n = s.stage.dyn[name]["fn"](t); vb.write(np.hstack([p, n, s.stage.meshes[name]["uv"]]).astype("f4").tobytes())
        f = dict(objects=objects, camera=lambda u: camera(t + (u - .5) * shutter), lights=lights, room=room, haze=haze, clock=t, shutter=shutter, probe=probe, box=((-7, -9, 0), (7, 5, 7)), focus=focus, room_size=room_size)
        img, fog = s.frame(f, passes); img = img[..., :3] + cv2.resize(cv2.GaussianBlur(fog, (0, 0), 1.2), (s.w, s.h), interpolation=cv2.INTER_CUBIC); return img


def tone(x, exposure=1., bloom=.06, sat=1.08, vig=.16, seed=0):
    """Film curve (hue-steady), glow of bright parts, vignette, fine grain."""
    h, w = x.shape[:2]; x = np.maximum(x * exposure, 0)
    b = cv2.resize(np.minimum(x, 12), (w // 4, h // 4), interpolation=cv2.INTER_AREA); b = np.maximum(b - .8, 0)
    g = sum(cv2.GaussianBlur(b, (0, 0), r) for r in (3, 9, 28)) / 3; x = x + cv2.resize(g, (w, h)) * bloom * 5
    a = np.array([[.82, .13, .05], [.07, .86, .07], [.05, .13, .82]], "f4"); y = x @ a.T
    y = y * (2.51 * y + .03) / (y * (2.43 * y + .59) + .14); y = np.clip(y, 0, 1) ** (1 / 2.2)
    l = y.mean(-1, keepdims=True); y = l + (y - l) * sat * 1.12
    yy, xx = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]; y = y * (1 - vig * np.clip((xx ** 2 * .7 + yy ** 2 * .8), 0, 1.4) ** 1.5)[..., None]
    y = y + np.random.default_rng(seed).normal(0, .008, (h, w, 1)); return (np.clip(y, 0, 1) * 255 + .5).astype("u1")
