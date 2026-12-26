"""People for a crowd, a player, a referee: MakeHuman body, clothes, hair and skin (CC0), read from plain data files, dressed, posed and
handed to Blender as meshes. No rig in the scene: a pose is numbers, the skinning is numpy, so a figure can move in every frame.

    P = Person("seat14", outfit="male_casualsuit04", hair="short02", skin="young_african_male", dye=(0.1,0.1,0.14))
    verts = P.pose(watch=0.4, hands_head=0.6)          # mix of named poses, metres, z up, facing -y, hips near z 0 (shift up by the lowest z)
    obj = P.to_blender(verts)                          # an object with the parts as material slots; P.update(obj, verts) later

Body axes inside this file: x = the figure's left, y = up, z = forward, unit 1 dm (MakeHuman)."""
import functools
import gzip
import json
import math
import os
import pathlib

import numpy as np

DATA = pathlib.Path(os.environ.get("CAST_PEOPLE", "/opt/assets/ara/ara3d-data/package/assets"))
BODY = 13380                                               # vertices after this are MakeHuman's helper cage
TYPES = {"Uint32Array": "<u4", "Uint16Array": "<u2", "Uint8Array": "u1", "Float32Array": "<f4"}


@functools.lru_cache(None)
def pack(name):
    b = gzip.decompress((DATA / name).read_bytes())
    n = int.from_bytes(b[4:8], "little")
    head = json.loads(b[8:8 + n])
    base = 8 + n
    arr = {a["name"]: np.frombuffer(b, TYPES[a["type"]], a["length"], base + a["offset"]) for a in head["arrays"]}
    return head["meta"], arr


@functools.lru_cache(None)
def catalog():
    return json.loads((DATA / "catalog.json").read_text())


@functools.lru_cache(None)
def target(name):
    m, a = pack("targets.pack")
    o, n, s = m["targets"][name]
    q = [(a[c + "lo"][o:o + n].astype(np.int64) | (a[c + "hi"][o:o + n].astype(np.int64) << 8)) for c in "xyz"]
    v = np.stack([np.cumsum(np.where(c > 32767, c - 65536, c)) for c in q], 1) * s                 # places and indices are both stored as steps
    return np.cumsum(a["idx"][o:o + n].astype(np.int64)), v.astype(np.float32)


@functools.lru_cache(None)
def skeleton():
    m, a = pack("base.pack")
    names = [b["name"] for b in m["bones"]]
    order, left = [], list(m["bones"])
    while left:
        for b in list(left):
            if not b["parent"] or b["parent"] in order:
                order.append(b["name"]); left.remove(b)
    w = np.zeros((BODY, len(names)), np.float32)
    off = a["wOff"]
    for v in range(BODY):
        w[v, a["wBone"][off[v]:off[v + 1]]] = a["wVal"][off[v]:off[v + 1]]
    # the clothes cage has weights too
    W = np.zeros((m["vertexCount"], len(names)), np.float32)
    rows = np.repeat(np.arange(m["vertexCount"]), np.diff(off.astype(np.int64)))
    W[rows, a["wBone"]] = a["wVal"]
    W /= np.maximum(W.sum(1, keepdims=True), 1e-6)
    return names, {b["name"]: b for b in m["bones"]}, order, m["joints"], W


def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return {"x": np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), "y": np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]),
            "z": np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[axis]


def turn(a, b):
    """smallest rotation that takes direction a to b"""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), float(a @ b)
    if c < -0.9999:
        return rot("x", 180)
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


# A pose: spine/neck/head bends in degrees (x forward, y to the left, z sideways), the pelvis, and where hands and feet go.
# hand targets are relative to the HEAD joint (or "hip"), in dm of a 17 dm person, side mirrored for the right hand. curl = fingers
POSES = {
    "stand":      dict(spine=(2, 0, 0), head=(4, 0, 0), hand=("hip", (2.9, -1.2, 0.6)), elbow=(1, 0, -0.6), curl=25),
    "watch":      dict(spine=(8, 0, 0), head=(-2, 0, 0), hand=("hip", (1.0, 0.6, 4.6)), elbow=(1, -0.6, -0.3), curl=30, sit=1),
    "lean":       dict(spine=(24, 0, 0), head=(-14, 0, 0), hand=("hip", (0.7, 1.4, 5.2)), elbow=(1, -0.5, 0.2), curl=45, sit=1),
    "chin":       dict(spine=(22, 0, 0), head=(2, 0, 0), hand=("head", (0.5, -0.5, 1.5)), elbow=(0.5, -1, 0.3), curl=60, sit=1),
    "arms_fold":  dict(spine=(3, 0, 0), head=(3, 0, 0), hand=("hip", (-1.2, 3.4, 2.0)), elbow=(1, -0.6, 0.3), curl=25, sit=1),
    "hands_head": dict(spine=(6, 0, 0), head=(12, 0, 0), hand=("head", (0.55, 1.75, 0.25)), elbow=(1, 0.35, 0.2), curl=20),
    "cover":      dict(spine=(16, 0, 0), head=(20, 0, 0), hand=("head", (1.05, 0.25, 1.45)), elbow=(0.9, -0.9, 0.4), curl=12, sit=1),
    "cheer":      dict(spine=(-7, 0, 0), head=(-12, 0, 0), hand=("head", (3.2, 5.2, 0.6)), elbow=(1, 0.1, 0.2), curl=70),
    "cheer2":     dict(spine=(-3, 8, 0), head=(-8, 0, 0), hand=("head", (1.6, 5.9, 0.9)), elbow=(1, 0.2, 0.4), curl=95),
    "clap":       dict(spine=(2, 0, 0), head=(-3, 0, 0), hand=("head", (1.05, -2.6, 3.0)), elbow=(1, -0.9, -0.1), curl=5),
    "clap2":      dict(spine=(2, 0, 0), head=(-3, 0, 0), hand=("head", (2.0, -2.3, 2.8)), elbow=(1, -0.9, -0.1), curl=5),
}


class Person:
    def __init__(self, name, outfit="male_casualsuit04", hair="short02", skin="young_caucasian_male", shoes="shoes01", dye=None, build=None, dress=None, tall=0.5):
        self.name = name
        self.skin, self.dye, self.dress = skin, dye, dress
        age, eth, gen = skin.replace("2", "").split("_")
        self.female = gen == "female"
        meta, a = pack("base.pack")
        P = a["positions"].reshape(-1, 3).astype(np.float32).copy()
        ag = {"middleage": (("young", 0.5), ("old", 0.5)), "young": (("young", 1.0),), "old": (("old", 1.0),)}[age]
        build = build or "averagemuscle-averageweight"
        for A, k in ag:
            for t in (f"macrodetails/{eth}-{gen}-{A}", f"macrodetails/universal-{gen}-{A}-{build}"):
                if t in pack("targets.pack")[0]["targets"]:
                    i, v = target(t); np.add.at(P, i, v * k)
            t = f"macrodetails/height/{gen}-{A}-averagemuscle-averageweight-{'max' if tall > 0.5 else 'min'}height"
            if t in pack("targets.pack")[0]["targets"]:
                i, v = target(t); np.add.at(P, i, v * k * abs(tall - 0.5) * 2)
        self.P = P
        names, bones, order, joints, W = skeleton()
        self.names, self.bones, self.order = names, bones, order
        J = lambda n: P[np.asarray(joints[n])].mean(0)
        self.head = {b: J(bones[b]["head"]) for b in names}
        self.tail = {b: J(bones[b]["tail"]) for b in names}
        self.scale = (P[:BODY, 1].max() - P[:BODY, 1].min()) / 17.0
        # parts: (kind, vertices, weights, faces (list of size,verts,uvs), uv, material)
        self.parts = []
        hide = np.zeros(len(P), bool)
        cat = catalog()
        wear = [("outfits", "outfit", outfit), ("shoes", "shoes", shoes), ("hair", "hair", hair)]
        wear += [("eyebrows", "eyebrows", "eyebrow001"), ("eyeMesh", "eyes", "low-poly")]
        for group, kind, ident in wear:
            if not ident:
                continue
            f = DATA / f"proxies/{kind}_{ident}.pack"
            if not f.exists():
                continue
            m, q = pack(f"proxies/{kind}_{ident}.pack")
            r, w = q["refs"].reshape(-1, 3).astype(np.int64), q["weights"].reshape(-1, 3)
            s = np.array([abs(P[int(e[0]), k] - P[int(e[1]), k]) / e[2] if e else 1.0 for k, e in enumerate(m.get("scale") or [None] * 3)], np.float32)
            v = (P[r] * w[..., None]).sum(1) + q["offsets"].reshape(-1, 3) * s
            sw = np.maximum((W[r] * w[..., None]).sum(1), 0)
            sw /= np.maximum(sw.sum(1, keepdims=True), 1e-6)
            self.parts.append([kind, v, sw, q, m.get("material", {}), None])
            hide[q["deleteVerts"]] = True
        fv, fu = a["faceVerts"].reshape(-1, 4), a["faceUVs"].reshape(-1, 4)
        keep = (fv < BODY).all(1) & ~hide[fv].all(1)
        body = {"faceSizes": np.full(int(keep.sum()), 4, np.uint8), "faceVerts": fv[keep].ravel(), "faceUVs": fu[keep].ravel(), "uvs": a["uvs"]}
        self.parts.insert(0, ["skin", P[:BODY], W[:BODY], body, {"diffuse": f"skin_{skin}.jpg", "alpha": "opaque", "roughness": 0.5}, None])

    # ---- posing
    def solve(self, p):
        """pose numbers -> 4x4-like (R, t) of every bone"""
        H, T, sc = self.head, self.tail, self.scale
        sit = p.get("sit", 0.0)
        R, X = {}, {}
        rootpos = H["root"] + np.array([p.get("shift", (0, 0, 0))]).ravel() * sc
        bend = {}
        sx, sy, sz = p["spine"]
        for b in ("spine05", "spine04", "spine03", "spine02", "spine01"):
            bend[b] = rot("y", sy / 5) @ rot("z", sz / 5) @ rot("x", sx / 5)
        hx, hy, hz = p["head"]
        for b in ("neck01", "neck02", "neck03", "head"):
            bend[b] = rot("y", hy / 4) @ rot("z", hz / 4) @ rot("x", hx / 4)
        curl = p.get("curl", 20)

        def place(b, extra=None):
            par = self.bones[b]["parent"]
            if par:
                R[b] = R[par] @ (bend.get(b, np.eye(3)))
                X[b] = X[par] + R[par] @ (H[b] - H[par])
            else:
                R[b] = rot("y", p.get("yaw", 0)) @ rot("x", p.get("tilt", 0))
                X[b] = rootpos

        done = set()

        def limb(up, low, end, goal, pole, side):
            """two bones: upper and lower chain with a goal for the end joint"""
            chain = [b for b in self.order if b in up + low + end]
            place(up[0])
            S = X[up[0]]
            l1 = np.linalg.norm(H[low[0]] - H[up[0]]); l2 = np.linalg.norm(H[end[0]] - H[low[0]])
            d = goal - S; L = np.linalg.norm(d); L2 = min(L, (l1 + l2) * 0.985); d = d / max(L, 1e-6)
            ca = (l1 * l1 + L2 * L2 - l2 * l2) / (2 * l1 * L2); ca = min(1, max(-1, ca)); sa = math.sqrt(1 - ca * ca)
            q = pole - (pole @ d) * d; q /= max(np.linalg.norm(q), 1e-6)
            E = S + l1 * (ca * d + sa * q); G = S + L2 * d
            base = R[up[0]]
            R[up[0]] = turn(base @ (H[low[0]] - H[up[0]]), E - S) @ base
            for b in up[1:]:
                place(b)
            place(low[0]); base = R[low[0]]
            R[low[0]] = turn(base @ (H[end[0]] - H[low[0]]), G - E) @ base
            for b in low[1:] + end:
                place(b)
            done.update(chain)

        arm = ("clavicle", "shoulder", "upperarm", "lowerarm", "wrist", "finger", "metacarpal")
        for b in sorted(self.order, key=lambda b: b.startswith(arm)):          # the hands look for the head, so the head comes first
            if b in done:
                continue
            m = b.rsplit(".", 1)
            side = m[1] if len(m) > 1 else ""
            if m[0] == "upperarm01":
                s = 1 if side == "L" else -1
                ref, h = p["hand" + side] if "hand" + side in p else p["hand"]
                e = np.array(p.get("elbow" + side, p.get("elbow", (1, -0.5, 0))), float) * (s, 1, 1)
                if ref == "head":
                    goal = X["head"] + R["head"] @ (np.array(h) * (s, 1, 1) * sc)
                elif ref == "hip":
                    goal = X["root"] + np.array(h) * (s, 1, 1) * sc
                else:
                    goal = np.array(h, float)              # absolute, already in the figure's own axes
                limb(["upperarm01." + side, "upperarm02." + side], ["lowerarm01." + side, "lowerarm02." + side], ["wrist." + side], goal, R["spine01"] @ e, side)
            elif m[0] == "upperleg01":
                s = 1 if side == "L" else -1
                foot = H["foot." + side].copy()
                goal = foot * (1 - sit) + sit * (X["upperleg01." + side] if "upperleg01." + side in X else H["upperleg01." + side] + rootpos - H["root"])
                hip = H["upperleg01." + side] + rootpos - H["root"]
                l1 = np.linalg.norm(H["lowerleg01." + side] - H["upperleg01." + side]); l2 = np.linalg.norm(foot - H["lowerleg01." + side])
                seat = hip + np.array([s * 0.5 * sc, -l2 * 0.98, l1 * 0.95])
                goal = foot * (1 - sit) + seat * sit
                if "foot" + side in p:
                    goal = np.array(p["foot" + side], float)
                limb(["upperleg01." + side, "upperleg02." + side], ["lowerleg01." + side, "lowerleg02." + side], ["foot." + side], goal, np.array([0.15 * s, 0.25, 1.0]), side)
                R["foot." + side] = np.eye(3)
            else:
                if m[0].startswith("finger") and side:
                    s = 1 if side == "L" else -1
                    n = m[0][6]
                    k = curl * (0.45 if n == "1" else 1.0)
                    a = H["wrist." + side] - H["lowerarm01." + side]
                    ax = np.cross(a, [0, 0, 1.0]); ax /= np.linalg.norm(ax)       # curl towards the palm
                    c, sn = math.cos(math.radians(k)), math.sin(math.radians(k) * 1.0)
                    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
                    bend[b] = np.eye(3) + sn * K + (1 - c) * K @ K
                place(b)
        return R, X

    def pose(self, mix=None, **named):
        """mix of named poses (weights are normalised) or a pose dict -> list of vertex arrays, one per part, in metres, z up"""
        if mix is None:
            tot = sum(named.values()) or 1
            ps = [(POSES[k], v / tot) for k, v in named.items() if v > 0]
            sols = [(self.solve(q), k) for q, k in ps]
        else:
            sols = [(self.solve(mix), 1.0)]
        out = []
        n = len(self.names)
        M = np.zeros((n, 3, 4), np.float32)
        for (R, X), k in sols:
            for i, b in enumerate(self.names):
                M[i, :, :3] += k * R[b]
                M[i, :, 3] += k * (X[b] - R[b] @ self.head[b])
        for i in range(n):                                  # blending rotations shrinks them: make them rotations again
            if len(sols) > 1:
                u, _, vt = np.linalg.svd(M[i, :, :3]); r = u @ vt
                c = sum(k * X[self.names[i]] for (R, X), k in sols)
                M[i, :, :3] = r; M[i, :, 3] = c - r @ self.head[self.names[i]]
        for part in self.parts:
            _, v, w = part[:3]
            if part[5] is None:
                part[5] = [(np.nonzero(w[:, b] > 1e-4)[0], b) for b in range(n) if (w[:, b] > 1e-4).any()]
            r = np.zeros_like(v)
            for idx, b in part[5]:
                r[idx] += w[idx, b, None] * (v[idx] @ M[b, :, :3].T + M[b, :, 3])
            out.append(np.stack([r[:, 0], -r[:, 2], r[:, 1]], 1) * 0.1)
        return out

    # ---- Blender
    def to_blender(self, verts, collection=None):
        import bpy
        off, V, L, S, U, MI = 0, [], [], [], [], []
        mats = []
        for (kind, _, _, q, mat, _), v in zip(self.parts, verts):
            sz = q["faceSizes"].astype(np.int64)
            use = (np.arange(4)[None] < sz[:, None]).ravel()          # stored four wide, triangles leave the last one empty
            V.append(v); L.append(q["faceVerts"].astype(np.int64)[use] + off); S.append(sz)
            U.append(q["uvs"].reshape(-1, 2)[q["faceUVs"].astype(np.int64)[use]])
            MI.append(np.full(len(q["faceSizes"]), len(mats))); off += len(v)
            mats.append(material(kind, mat, self))
        V, L, S, U, MI = (np.concatenate(x) for x in (V, L, S, U, MI))
        me = bpy.data.meshes.new(self.name)
        me.vertices.add(len(V)); me.vertices.foreach_set("co", V.astype(np.float32).ravel())
        me.loops.add(len(L)); me.loops.foreach_set("vertex_index", L.astype(np.int32))
        me.polygons.add(len(S)); me.polygons.foreach_set("loop_start", np.concatenate([[0], np.cumsum(S)[:-1]]).astype(np.int32))
        for m in mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", MI.astype(np.int32))
        me.polygons.foreach_set("use_smooth", np.ones(len(S), bool))
        me.uv_layers.new(name="uv").data.foreach_set("uv", U.astype(np.float32).ravel())
        me.update(); me.validate()
        o = bpy.data.objects.new(self.name, me)
        (collection or bpy.context.scene.collection).objects.link(o)
        return o

    def update(self, obj, verts):
        V = np.concatenate(verts).astype(np.float32)
        obj.data.vertices.foreach_set("co", V.ravel()); obj.data.update()


# the data's own mark is printed on four shirts: (centre u, v from the top, radius, where clean cloth is)
MARKS = {"outfit_male_casualsuit02": (.560, .172, .075, (0, .15)), "outfit_male_casualsuit04": (.563, .172, .075, (0, .15)),
         "outfit_female_casualsuit01": (.795, .226, .090, (-.17, 0)), "outfit_female_casualsuit02": (.795, .226, .090, (-.17, 0))}


def clean(f):
    """path of a cloth picture without the printed mark"""
    k = next((k for k in MARKS if f.startswith(k)), None)
    if not k: return DATA / "textures" / f
    out = pathlib.Path("/tmp/cast_cloth") / f
    if not out.exists():
        from PIL import Image, ImageDraw, ImageFilter
        out.parent.mkdir(exist_ok=True); im = Image.open(DATA / "textures" / f).convert("RGB"); W, H = im.size; u, v, r, (du, dv) = MARKS[k]; m = Image.new("L", im.size); ImageDraw.Draw(m).ellipse(((u - r) * W, (v - r) * H, (u + r) * W, (v + r) * H), fill=255)
        moved = Image.new("RGB", im.size); moved.paste(im, (-round(du * W), -round(dv * H))); im.paste(moved, (0, 0), m.filter(ImageFilter.GaussianBlur(W * .006))); im.save(out, quality=95)
    return out


def material(kind, mat, person):
    import bpy
    dye = person.dye if kind == "outfit" else None
    f = mat.get("diffuse")
    if kind == "eyes":
        f, mat = "eyes_brown.png", {"alpha": "opaque"}
    if dye is not None:                                    # a grey cloth picture times our own colour
        d = f.rsplit(".", 1); g = f"{d[0]}_dye.{d[1]}"
        f = g if (DATA / "textures" / g).exists() else f
    key = f"p_{kind}_{f}_{dye}"
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    m = bpy.data.materials.new(key)
    m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.42 if kind == "skin" else 0.35 if kind in ("eyes", "shoes") else 0.8
    b.inputs["Specular IOR Level"].default_value = 0.35 if kind == "skin" else 0.25
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(str(clean(f)), check_existing=True)
    c = t.outputs["Color"]
    if dye is not None:
        x = nt.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1
        x.inputs[7].default_value = (*[2.2 * q for q in dye], 1); nt.links.new(c, x.inputs[6]); c = x.outputs[2]
    nt.links.new(c, b.inputs["Base Color"])
    if mat.get("alpha") != "opaque" or kind in ("hair", "eyebrows"):
        nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    if kind == "skin":
        b.inputs["Subsurface Weight"].default_value = 0.12; b.inputs["Subsurface Radius"].default_value = (0.02, 0.008, 0.004); b.inputs["Subsurface Scale"].default_value = 0.4
    return m


MEN = ["male_casualsuit01", "male_casualsuit02", "male_casualsuit03", "male_casualsuit04", "male_casualsuit05", "male_casualsuit06", "male_elegantsuit01", "toigo_male_double-breasted_suit"]
WOMEN = ["female_casualsuit01", "female_casualsuit02", "female_elegantsuit01", "toigo_female_suit"]
HAIR_M = ["short01", "short02", "short03", "short04", "afro01"]
HAIR_F = ["bob01", "bob02", "long01", "ponytail01", "braid01", "toigo_blunt_bob", "rehmanpolanski_hair_bun_brown", "toigo_inverted_bob"]


def cast(n, seed=1, dyes=None):
    """n different people for a crowd"""
    rng = np.random.default_rng(seed)
    dyes = dyes or [(0.03, 0.035, 0.05), (0.09, 0.02, 0.02), (0.02, 0.05, 0.09), (0.16, 0.14, 0.12), (0.05, 0.06, 0.04), (0.10, 0.06, 0.03), (0.22, 0.22, 0.24), (0.04, 0.02, 0.06)]
    out = []
    for i in range(n):
        g = "female" if i % 2 else "male"
        out.append(Person(f"fan{i:02d}", outfit=(WOMEN if i % 2 else MEN)[rng.integers(4 if i % 2 else 8)], hair=(HAIR_F if i % 2 else HAIR_M)[(i // 2) % (8 if i % 2 else 5)],
                          skin=f"{['young', 'middleage', 'old', 'young'][rng.integers(4)]}_{['african', 'asian', 'caucasian'][i % 3]}_{g}",
                          dye=dyes[i % len(dyes)], tall=float(rng.uniform(0.36, 0.72)),
                          build=["averagemuscle-averageweight", "averagemuscle-maxweight", "averagemuscle-minweight"][rng.choice(3, p=[0.55, 0.3, 0.15])]))
    return out
