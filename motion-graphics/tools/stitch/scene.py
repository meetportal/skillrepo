"""The real things in a stitched film: thread, cloth, hoop, spools, needles, light and lens. One unit is one centimetre; the cloth lies at z = 0."""
import math
import pathlib

import bpy
import cv2
import numpy as np
from mathutils import Matrix, Vector

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = ROOT / "out/stitch/cache"


def reset(w=1080, h=1920, samples=12, threads=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device, c.samples = "CPU", samples
    c.use_adaptive_sampling, c.adaptive_threshold, c.adaptive_min_samples = True, .05, 8
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.denoising_input_passes, c.denoising_prefilter, c.denoising_quality = "RGB_ALBEDO_NORMAL", "FAST", "FAST"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 3, 1, 1, 2, 4
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 4
    c.blur_glossy = 1
    s.render.use_persistent_data = True
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100
    s.render.fps = 30
    if threads:
        s.render.threads_mode, s.render.threads = "FIXED", threads
    s.view_settings.view_transform, s.view_settings.look = "AgX", "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_depth = "8"
    s.render.image_settings.compression = 15
    return s


def image(path, data=False):
    i = bpy.data.images.load(str(pathlib.Path(path).resolve()), check_existing=True)
    if data:
        i.colorspace_settings.name = "Non-Color"
    return i


class Nodes:
    """short hand for material nodes"""

    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.b = self.t.nodes["Principled BSDF"]

    def add(self, kind, _set=None, **inputs):
        n = self.t.nodes.new(kind)
        for k, v in (_set or {}).items():
            setattr(n, k, v)
        for k, v in inputs.items():
            self.put(n, k, v)
        return n

    def put(self, n, k, v):
        i = n.inputs[int(k[1:])] if k[0] == "i" and k[1:].isdigit() else n.inputs[k.replace("_", " ")]
        if isinstance(v, bpy.types.NodeSocket):
            self.t.links.new(v, i)
        else:
            i.default_value = v

    def math(self, op, a, b=0.0):
        return self.add("ShaderNodeMath", {"operation": op}, i0=a, i1=b).outputs[0]

    def mix(self, a, b, f, how="MIX"):
        n = self.add("ShaderNodeMix", {"data_type": "RGBA", "blend_type": how})
        self.put(n, "Factor", f)
        for sock, v in ((n.inputs[6], a), (n.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, sock)
            else:
                sock.default_value = (*v, 1) if len(v) == 3 else v
        return n.outputs[2]

    def set(self, **k):
        for a, v in k.items():
            if isinstance(v, tuple) and len(v) == 3 and "Color" in a.replace("_", " "):
                v = (*v, 1)
            self.put(self.b, a, v)
        return self

    def bump(self, height, strength, dist, normal=None):
        n = self.add("ShaderNodeBump", None, Strength=strength, Distance=dist, Height=height)
        if normal is not None:
            self.put(n, "Normal", normal)
        self.put(self.b, "Normal", n.outputs[0])
        return n.outputs[0]


def plain(name, rgb, rough=.5, metal=0.0, coat=0.0, noise=0.0):
    n = Nodes(name).set(Base_Color=tuple(rgb), Roughness=rough, Metallic=metal, Coat_Weight=coat)
    if noise:
        t = n.add("ShaderNodeTexNoise", None, Scale=9.0, Detail=6.0)
        n.put(n.b, "Roughness", n.math("ADD", rough - noise / 2, n.math("MULTIPLY", t.outputs[0], noise)))
    return n.m


def scan(name, tex, scale=1.0, rot=0.0, tint=(1, 1, 1), sat=1.0, coat=0.0, bump=1.0, rough=None):
    """a scanned surface laid out by object position, `scale` cm per repeat"""
    n = Nodes(name)
    c = n.add("ShaderNodeTexCoord")
    k = n.add("ShaderNodeMapping", None, Scale=(1 / scale,) * 3, Rotation=(0, 0, math.radians(rot)))
    n.t.links.new(c.outputs["Object"], k.inputs[0])

    def t(kind, data):
        x = n.add("ShaderNodeTexImage", {"image": image(CACHE / "tex" / f"{tex}_{kind}.jpg", data)})
        n.t.links.new(k.outputs[0], x.inputs[0])
        return x.outputs[0]
    h = n.add("ShaderNodeHueSaturation", None, Saturation=sat)
    n.put(h, "Color", t("diff", False))
    n.set(Base_Color=n.mix(h.outputs[0], tint, 1.0, "MULTIPLY"), Roughness=t("rough", True) if rough is None else rough, Coat_Weight=coat, Coat_Roughness=.25)
    nm = n.add("ShaderNodeNormalMap", None, Strength=bump)
    n.put(nm, "Color", t("nor", True))
    n.put(n.b, "Normal", nm.outputs[0])
    return n.m


# ---- cloth

def weave_maps(threads=96, px=32, seed=4, slub=1.0):
    """a linen weave drawn thread by thread: height, shade; tiles without a seam"""
    d = CACHE / "weave"
    d.mkdir(parents=True, exist_ok=True)
    tag = f"{threads}_{px}_{seed}_{slub}"
    if (d / f"{tag}_nor.png").exists():
        return d / f"{tag}_shade.png", d / f"{tag}_nor.png"
    rng = np.random.default_rng(seed)
    n = threads * px
    x = (np.arange(n) + .5) / px

    def wave(count, amp, freqs):
        out = np.zeros((count, n))
        for f in freqs:
            out += np.sin(2 * np.pi * (f * np.arange(n)[None] / n + rng.random((count, 1)))) * rng.normal(0, 1, (count, 1)) / math.sqrt(len(freqs))
        return out * amp

    def layer(kind):
        wob, wid = wave(threads, .10, (1, 2, 3, 5, 9)), .43 + wave(threads, .035 * slub, (2, 5, 11, 17)) + rng.normal(0, .025, (threads, 1))
        fat = np.zeros((threads, n))                                  # slubs: here and there a thread swells
        for _ in range(int(threads * .5 * slub)):
            i, c, l = rng.integers(threads), rng.random() * n, rng.uniform(1.5, 5) * px
            dd = np.abs((np.arange(n) - c + n / 2) % n - n / 2)
            fat[i] += .16 * np.exp(-(dd / l) ** 2)
        wid = (wid + fat).clip(.32, .62)
        H, S = np.full((n, n), -1.0, np.float32), np.zeros((n, n), np.float32)
        tone = rng.normal(1, .055, threads)
        fibre = cv2.GaussianBlur(rng.normal(0, 1, (n, n)).astype(np.float32), (0, 0), sigmaX=1.1, sigmaY=9, borderType=cv2.BORDER_WRAP if False else cv2.BORDER_REFLECT)
        fibre /= fibre.std()
        for i in range(threads):
            c = i + .5 + wob[i]
            lo = (i - 1) * px
            idx = np.arange(lo, lo + 3 * px)
            u = (((idx + .5) / px)[None] - c[:, None]) / wid[i][:, None]
            prof = np.sqrt(np.clip(1 - u ** 2, 0, 1))
            up = np.cos(np.pi * (x - .5) + np.pi * i) * (1 if kind else -1)
            z = .55 * prof + .38 * up[:, None] + fat[i][:, None] * .5
            z = np.where(np.abs(u) < 1, z, -1)
            j = idx % n
            better = z > H[:, j]
            H[:, j] = np.where(better, z, H[:, j])
            S[:, j] = np.where(better, tone[i] * (.62 + .38 * prof), S[:, j])
        return H + .035 * fibre, S * (1 + .05 * fibre)

    a, sa = layer(0)
    b, sb = layer(1)
    b, sb = b.T, sb.T
    H, S = np.maximum(a, b), np.where(a > b, sa, sb)
    S = np.where(H < -.6, .10, S * (.72 + .28 * np.clip(H / .8, 0, 1)))
    H = np.clip(H, -.45, 1.2)
    gx, gy = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * px / 2 * .42, (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * px / 2 * .42
    nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
    nor = np.dstack([-gx * nz, gy * nz, nz]) * .5 + .5                 # row 0 is the top of the picture
    cv2.imwrite(str(d / f"{tag}_nor.png"), (nor[..., ::-1] * 255).clip(0, 255).astype(np.uint8))
    cv2.imwrite(str(d / f"{tag}_shade.png"), (np.clip(S / 1.15, 0, 1) * 255).astype(np.uint8))
    return d / f"{tag}_shade.png", d / f"{tag}_nor.png"


def linen(name, rgb, pitch=.07, bump=.8, gloss=0.0, stripes=()):
    """woven cloth; pitch is cm per thread. gloss > 0 for silk and satin. stripes: (axis, place, width, rgb), woven in"""
    shade, nor = weave_maps()
    n = Nodes(name)
    uv = n.add("ShaderNodeUVMap")
    k = n.add("ShaderNodeMapping", None, Scale=(1 / (96 * pitch),) * 3)
    n.t.links.new(uv.outputs[0], k.inputs[0])
    s = n.add("ShaderNodeTexImage", {"image": image(shade, True)})
    m = n.add("ShaderNodeTexImage", {"image": image(nor, True)})
    n.t.links.new(k.outputs[0], s.inputs[0])
    n.t.links.new(k.outputs[0], m.inputs[0])
    dye = tuple(1.2 * c for c in rgb)
    if stripes:
        sep = n.add("ShaderNodeSeparateXYZ")
        n.t.links.new(uv.outputs[0], sep.inputs[0])
        for axis, place, wide, c in stripes:
            on = n.add("ShaderNodeMath", {"operation": "COMPARE"}, i0=sep.outputs["xy".index(axis)], i1=float(place), i2=wide / 2)
            dye = n.mix(dye, tuple(1.2 * x for x in c), on.outputs[0])
    col = n.mix(s.outputs[0], dye, 1.0, "MULTIPLY")
    nm = n.add("ShaderNodeNormalMap", None, Strength=bump)
    n.put(nm, "Color", m.outputs[0])
    if gloss:
        n.set(Base_Color=col, Roughness=.5, Specular_IOR_Level=gloss)
        n.put(n.b, "Normal", nm.outputs[0])
        return n.m
    d = n.add("ShaderNodeBsdfDiffuse", None, Color=col, Roughness=.6, Normal=nm.outputs[0])
    n.t.links.new(d.outputs[0], n.t.nodes["Material Output"].inputs["Surface"])
    return n.m


def mesh(name, verts, quads, mat=None, uv=None, smooth=True, link=True):
    me = bpy.data.meshes.new(name)
    v, q = np.asarray(verts, np.float32), np.asarray(quads, np.int32)
    me.vertices.add(len(v))
    me.vertices.foreach_set("co", v.ravel())
    me.loops.add(q.size)
    me.loops.foreach_set("vertex_index", q.ravel())
    me.polygons.add(len(q))
    me.polygons.foreach_set("loop_start", np.arange(0, q.size, q.shape[1], dtype=np.int32))
    if uv is not None:
        me.uv_layers.new().data.foreach_set("uv", np.asarray(uv, np.float32).ravel())
    me.update(calc_edges=True)
    if smooth:
        me.polygons.foreach_set("use_smooth", np.ones(len(q), bool))
    if mat:
        me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    if link:
        bpy.context.collection.objects.link(o)
    return o


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


class Cloth:
    """linen held in an oval hoop (rx, ry), or a flat cloth without one. z(x, y) is its surface, used by everything that lies on it"""

    def __init__(self, mat, rx=8.7, ry=12.6, size=(29, 40), table=-1.25, hoop=True, seed=2, step=.2, folds=.7, waves=.05, lip=.09, trim=None):
        self.rx, self.ry, self.table, self.hoop, self.folds, self.waves = rx, ry, table, hoop, folds, waves
        self.lip = lip
        self.rng = np.random.default_rng(seed)
        self.ph = self.rng.uniform(0, 6.28, 24)
        self.dents = []
        nx, ny = int(size[0] / step) + 1, int(size[1] / step) + 1
        X, Y = np.meshgrid(np.linspace(-size[0] / 2, size[0] / 2, nx), np.linspace(-size[1] / 2, size[1] / 2, ny))
        X = X + .30 * np.sin(Y * .31 + 1) * smooth((np.abs(X) - size[0] / 2 + 5) / 5)
        self.X, self.Y = X.ravel(), Y.ravel()
        i = np.arange(nx * ny).reshape(ny, nx)
        q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        if trim is not None:                                          # cloth cut off just outside the hoop
            q = q[(self.edge(self.X, self.Y) < trim)[q].all(1)]
        uv = np.c_[self.X, self.Y][q.ravel()]
        self.o = mesh("cloth", np.c_[self.X, self.Y, self.z(self.X, self.Y)], q, mat, uv)

    def edge(self, x, y):
        """distance outside the hoop, about cm; negative inside"""
        r = np.hypot(x / self.rx, y / self.ry)
        return (r - 1) * (self.rx * self.ry) / np.sqrt((self.ry * x / (np.hypot(x, y) + 1e-6)) ** 2 + (self.rx * y / (np.hypot(x, y) + 1e-6)) ** 2 + 1e-9)

    def z(self, x, y):
        x, y = np.asarray(x, float), np.asarray(y, float)
        p = self.ph
        soft = np.sin(x * .41 + y * .13 + p[0]) * np.sin(y * .29 - x * .11 + p[1]) + .6 * np.sin(x * .83 - y * .47 + p[2]) * np.sin(y * .61 + p[3])
        z = self.waves * soft
        if self.hoop:
            e, th = self.edge(x, y), np.arctan2(y / self.ry, x / self.rx)
            pull = .035 * np.sin(th * 46 + 2 * np.sin(th * 5 + p[4])) * np.exp(-((e + .5) / .9) ** 2)
            f = sum(np.sin(th * k + p[5 + i] + e * .12 * (i - 1)) * a for i, (k, a) in enumerate(((5, .5), (9, .42), (14, .3), (23, .16))))
            down = smooth((e - .55) / 2.6)
            pull = pull + self.lip * np.exp(-((e + .24) / .2) ** 4)
            fold = self.folds * (.55 * np.maximum(f, -.35) + .2) * smooth((e - .6) / 1.6) * np.exp(-np.maximum(e - 2.5, 0) / 7)
            z = np.where(e < .55, (z + pull) * (1 - smooth((e + .08) / .5)), 0) + down * (self.table + .06) + fold * .8
            z = np.maximum(z, self.table + .04)
        for cx, cy, d, r in self.dents:
            z = z - d * np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / r ** 2)
        return z

    def update(self):
        v = np.c_[self.X, self.Y, self.z(self.X, self.Y)].astype(np.float32)
        self.o.data.vertices.foreach_set("co", v.ravel())
        self.o.data.update()


def lathe(name, prof, mat, n=64, link=True):
    """prof: [(radius, z)] turned round the z axis"""
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    v = np.array([(r * math.cos(t), r * math.sin(t), z) for r, z in prof for t in a])
    q = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(prof) - 1) for j in range(n)]
    uv = v[np.array(q).ravel()]                                      # grain runs across the top and down the sides
    return mesh(name, v, q, mat, np.c_[uv[:, 1] * 6 + uv[:, 2] * 2, uv[:, 0] * 1.3 + uv[:, 2] * .2], link=link)


def tube_mesh(pts, r, k=8):
    """verts and quads of a tube along pts (n, 3), radius number or (n,)"""
    p = np.asarray(pts, float)
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-12
    ref = np.zeros(3)
    ref[np.argmin(np.abs(t).max(0))] = 1
    n = np.cross(t[0], ref)
    N = [n / np.linalg.norm(n)]
    for i in range(1, len(p)):
        n = N[-1] - t[i] * (N[-1] @ t[i])
        N.append(n / (np.linalg.norm(n) + 1e-12))
    N = np.array(N)
    B = np.cross(t, N)
    a = np.linspace(0, 2 * np.pi, k, endpoint=False)
    r = np.broadcast_to(r, len(p))[:, None, None]
    v = p[:, None] + r * (N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None])
    return v.reshape(-1, 3)


def tube_quads(n, k):
    i = np.arange((n - 1))[:, None] * k + np.arange(k)[None]
    j = np.arange((n - 1))[:, None] * k + (np.arange(k)[None] + 1) % k
    return np.stack([i, j, j + k, i + k], -1).reshape(-1, 4)


def tube_uv(n, k, length, m=1):
    """u runs along the thread in cm, v round it in turns"""
    u = np.linspace(0, 1, n)
    q = np.zeros((n - 1, k, 4, 2), np.float32)
    q[..., 0, 0] = q[..., 1, 0] = u[:-1, None]
    q[..., 2, 0] = q[..., 3, 0] = u[1:, None]
    q[..., 0, 1] = q[..., 3, 1] = np.arange(k)[None] / k
    q[..., 1, 1] = q[..., 2, 1] = (np.arange(k)[None] + 1) / k
    q = np.broadcast_to(q.reshape(1, -1, 2), (m, (n - 1) * k * 4, 2)).copy()
    q[..., 0] *= np.broadcast_to(length, m)[:, None]
    return q.reshape(-1, 2)


def twist_map(plies=2, turns=6, px=1536, py=192, seed=1):
    """the surface of a twisted thread unrolled: along it (u, `turns` twists) and round it (v). Red is height, green is shade"""
    d = CACHE / "weave"
    d.mkdir(parents=True, exist_ok=True)
    f = d / f"twist_{plies}_{turns}.png"
    if f.exists():
        return f
    rng = np.random.default_rng(seed)
    u, v = np.meshgrid((np.arange(px) + .5) / px, (np.arange(py) + .5) / py)
    ph = plies * v + turns * plies * u
    ply = np.abs(np.sin(np.pi * ph)) ** .55
    fib = np.zeros_like(u)
    for _ in range(46):                                               # fine fibres run with the twist, a little out of true
        k, w = int(rng.integers(7, 30)), int(rng.integers(-9, 10))
        fib += np.sin(2 * np.pi * (k * (v + turns * u) + w * u + rng.random())) * rng.normal()
    fib /= fib.std()
    h = .72 * ply + .28 * (.5 + .22 * fib)
    c = np.clip(.42 + .50 * ply + .085 * fib, 0, 1)
    im = np.dstack([np.zeros_like(h), c, h])
    cv2.imwrite(str(f), (im[::-1] * 255).clip(0, 255).astype(np.uint8))
    return f


def thread_mat(name, rough=.55, pitch=.30, attr=True, rgb=None, relief=.035, silk=0.0, turns=6):
    """twisted cotton, or silk (silk=1): plies, grooves and fibres come from the thread's own coordinates"""
    n = Nodes(name)
    uv = n.add("ShaderNodeUVMap")
    k = n.add("ShaderNodeMapping", None, Scale=(1 / (pitch * turns), 1, 1))
    n.t.links.new(uv.outputs[0], k.inputs[0])
    t = n.add("ShaderNodeTexImage", {"image": image(twist_map(turns=turns), True)})
    n.t.links.new(k.outputs[0], t.inputs[0])
    sep = n.add("ShaderNodeSeparateColor")
    n.t.links.new(t.outputs[0], sep.inputs[0])
    if attr:
        col = n.add("ShaderNodeAttribute", {"attribute_name": "rgb"}).outputs["Color"]
    else:
        col = n.add("ShaderNodeRGB").outputs[0]
        col.default_value = (*rgb, 1)
    g = n.math("MULTIPLY", sep.outputs[1], 1.18)
    grey = n.add("ShaderNodeCombineColor", None, Red=g, Green=g, Blue=g).outputs[0]
    n.set(Base_Color=n.mix(col, grey, 1.0, "MULTIPLY"), Roughness=rough - .22 * silk, Specular_IOR_Level=.35 + .5 * silk)
    n.bump(sep.outputs[0], .9, relief)
    return n.m


class Sewn:
    """all stitches of one piece as a single mesh, with pin holes and loose fibres. `draw(grow, lift)`: grown share and height factor per stitch"""

    def __init__(self, name, st, mat, cloth_z, m=11, k=7, back=False, fuzz=3, holes=None, dive=2.4):
        self.dive = dive
        self.st, self.m, self.k, self.cz = st, m, k, cloth_z
        n = len(st)
        self.rng = np.random.default_rng(n)
        self.len = np.hypot(*(st.a - st.b).T)
        self.u = np.linspace(0, 1, m)
        self.ang = np.linspace(0, 2 * np.pi, k, endpoint=False)
        self.bow = self.rng.normal(0, 1, n)
        self.sign = -1 if back else 1
        self.fz = fuzz
        q = [(tube_quads(m, k)[None] + (np.arange(n) * m * k)[:, None, None]).reshape(-1, 4)]
        uv = tube_uv(m, k, self.len, n)
        uv.reshape(n, -1, 2)[..., 0] += self.rng.random(n)[:, None] * 5
        uv = [uv]
        self.nf = n * fuzz
        if fuzz:                                                      # a fibre is two thin quads leaving the thread
            g = self.rng
            self.fi = np.repeat(np.arange(n), fuzz)
            self.ft, self.fa = g.integers(2, m - 2, self.nf), g.uniform(.15, np.pi - .15, self.nf)
            self.fl, self.fd, self.fw = g.gamma(2.2, .032, self.nf), g.normal(0, .9, self.nf), g.uniform(.0016, .0032, self.nf)
            off = n * m * k
            e = np.arange(self.nf)[:, None] * 6 + off
            q.append(np.concatenate([e + [0, 1, 3, 2], e + [2, 3, 5, 4]], 1).reshape(-1, 4))
            uv.append(np.full((self.nf * 8, 2), .13, np.float32))
        self.o = mesh(name, self.verts(np.ones(n), np.ones(n)), np.vstack(q), mat, np.vstack(uv))
        col = self.o.data.attributes.new("rgb", "FLOAT_COLOR", "POINT")
        c = [np.repeat(np.c_[st.rgb, np.ones(n)], m * k, 0)]
        if fuzz:
            c.append(np.repeat(np.c_[np.clip(st.rgb[self.fi] * 1.25 + .03, 0, 1), np.ones(self.nf)], 6, 0))
        col.data.foreach_set("color", np.vstack(c).astype(np.float32).ravel())
        self.last = None
        self.h = None
        if holes:
            p = np.vstack([st.a, st.b])
            hx = np.linspace(0, 2 * np.pi, 7)[:-1]
            rr = (st.r * .85).clip(.03, .06)
            self.hc = np.c_[p, cloth_z(p[:, 0], p[:, 1]) + .012 * self.sign]
            self.hd = np.c_[np.cos(hx), np.sin(hx), np.zeros(6)][None] * np.r_[rr, rr][:, None, None]
            self.h = mesh(name + " holes", np.zeros((n * 12, 3)), np.arange(n * 12).reshape(-1, 6), holes)

    def path(self, grow, lift):
        st, u = self.st, self.u[None] * np.clip(grow, 0, 1)[:, None]
        d = st.b - st.a
        ln = self.len[:, None] + 1e-6
        side = np.c_[-d[:, 1], d[:, 0]] / ln
        xy = st.a[:, None] + d[:, None] * u[..., None] + side[:, None] * (self.bow[:, None] * (.014 + .05 * (np.maximum(lift, 1) - 1)[:, None]) * np.sin(np.pi * u) * np.minimum(ln, 1))[..., None]
        arch = 1 - np.abs(2 * u - 1) ** 3.0
        z = arch * (st.h * lift)[:, None] + st.base[:, None] * smooth(arch * 2.2) - (1 - smooth(arch * 3.2)) * (st.r[:, None] * self.dive) + st.r[:, None] * .25
        return np.dstack([xy, self.sign * z + self.cz(xy[..., 0], xy[..., 1])])

    def verts(self, grow, lift):
        p = self.path(grow, lift)
        t = np.gradient(p, axis=1)
        t /= np.linalg.norm(t, axis=2, keepdims=True) + 1e-9
        s = np.dstack([-t[..., 1], t[..., 0], np.zeros(t.shape[:2])])
        s /= np.linalg.norm(s, axis=2, keepdims=True) + 1e-9
        w = np.cross(t, s)
        out = p[:, :, None] + self.st.r[:, None, None, None] * (s[:, :, None] * np.cos(self.ang)[:, None] + w[:, :, None] * np.sin(self.ang)[:, None])
        gone = grow <= .01
        out[gone] = (0, 0, -.7 * self.sign)
        out = [out.reshape(-1, 3)]
        if self.fz:
            i, j = self.fi, self.ft
            up = s[i, j] * np.cos(self.fa)[:, None] + w[i, j] * np.sin(self.fa)[:, None]
            o0 = p[i, j] + up * (self.st.r[i] * .9)[:, None]
            dr = up + t[i, j] * self.fd[:, None]
            dr /= np.linalg.norm(dr, axis=1)[:, None]
            wd = np.cross(dr, t[i, j] + up * .31)
            wd = wd / (np.linalg.norm(wd, axis=1)[:, None] + 1e-9) * self.fw[:, None]
            o1 = o0 + dr * (self.fl * .55)[:, None]
            o2 = o1 + (dr * .6 + t[i, j] * np.sign(self.fd)[:, None] * .7) * (self.fl * .5)[:, None]
            f = np.stack([o0 - wd, o0 + wd, o1 - wd, o1 + wd, o2 - wd * .3, o2 + wd * .3], 1)
            f[gone[i]] = (0, 0, -.7 * self.sign)
            out.append(f.reshape(-1, 3))
        return np.vstack(out).astype(np.float32)

    def draw(self, grow, lift, used=None):
        """used: stitches that have been through the cloth by now, they leave pin holes. Never remembered from earlier frames, which another process may have rendered"""
        key = (grow.tobytes(), lift.tobytes(), None if used is None else used.tobytes())
        if key == self.last:
            return
        self.last = key
        self.o.data.vertices.foreach_set("co", self.verts(grow, lift).ravel())
        self.o.data.update()
        if self.h:
            u = grow > .01 if used is None else used
            on = np.r_[u, u]
            v = self.hc[:, None] + self.hd
            v[~on] = (0, 0, -.7 * self.sign)
            self.h.data.vertices.foreach_set("co", v.astype(np.float32).ravel())
            self.h.data.update()


class Strand:
    """one loose thread whose path changes every frame"""

    def __init__(self, name, mat, rgb, r=.05, n=90, k=8, length=22):
        self.n, self.k, self.r = n, k, r
        self.o = mesh(name, np.zeros((n * k, 3)), tube_quads(n, k), mat, tube_uv(n, k, length))
        col = self.o.data.attributes.new("rgb", "FLOAT_COLOR", "POINT")
        col.data.foreach_set("color", np.tile((*rgb, 1), n * k).astype(np.float32))

    def tint(self, rgb):
        self.o.data.attributes["rgb"].data.foreach_set("color", np.tile((*rgb, 1), self.n * self.k).astype(np.float32))

    def draw(self, pts, r=None):
        p = np.asarray(pts, float)
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        q = np.linspace(0, d[-1], self.n)
        p = np.c_[[np.interp(q, d, p[:, i]) for i in range(3)]].T
        self.o.data.vertices.foreach_set("co", tube_mesh(p, r or self.r, self.k).astype(np.float32).ravel())
        self.o.data.update()
        self.o.hide_render = False

    def hide(self):
        self.o.hide_render = True


def spline(pts, n=90):
    """a smooth curve through points"""
    from scipy.interpolate import CubicSpline
    p = np.asarray(pts, float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1) ** .5)]
    return CubicSpline(d, p, axis=0)(np.linspace(0, d[-1], n))


def spool(name, rgb, mat_thread, wood, r=1.15, h=3.0, thread=.06, full=1.0, seed=0):
    """a wooden reel wound with real thread; returns its parent object"""
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    f, c, t = r * 1.28, r * .34, .32
    def flange(z0, z1):                                               # doubled points keep the edges crisp
        return [(f * .90, z0), (f * .95, z0 + .01), (f, z0 + .07), (f, z0 + .10), (f, z1 - .10), (f, z1 - .07), (f * .95, z1 - .01), (f * .90, z1)]
    top = 2 * t + h
    prof = [(c, 0)] + flange(0, t) + [(r * .56, t), (r * .55, t + .02), (r * .55, t + h - .02), (r * .56, t + h)] + flange(t + h, top) + [(c * 1.15, top), (c * 1.05, top - .02), (c, top - .10), (c, .1), (c, 0)]
    body = lathe(name + " reel", prof, wood)
    body.parent = root
    paper, ink = plain("reel paper", (.72, .64, .48), .8), plain(f"reel ink {tuple(rgb)}", tuple(rgb), .7)
    for k, (r0, r1, dz, m) in enumerate(((c * 1.5, f * .74, .012, paper), (f * .60, f * .68, .016, ink))):   # a paper label, no words on it
        lb = lathe(name + f" label{k}", [(r0, top + dz), (r1, top + dz)], m, 48)
        lb.parent = root
    rng = np.random.default_rng(seed)
    turns, rad = int((h - .1) / (thread * 1.7)), r * (.62 + .38 * full)
    for layer, (rr, tilt) in enumerate(((rad - thread, 0), (rad, .05))):
        th = np.linspace(0, turns * 2 * np.pi, turns * 34)
        z = t + .08 + (h - .16) * th / th[-1]
        if layer:
            z = t + .08 + (h - .16) * (.5 - .5 * np.cos(np.pi * th / th[-1] * 1.0)) + tilt * np.sin(th * 1.02 + seed)
        z = np.clip(z, t + .05, t + h - .05)
        bulge = 1 + .035 * np.sin(np.pi * (z - t) / h) + .008 * np.interp(th, np.linspace(0, th[-1], turns), rng.normal(0, 1, turns))
        p = np.c_[rr * bulge * np.cos(th), rr * bulge * np.sin(th), z]
        n = len(p)
        w = mesh(name + f" wind{layer}", tube_mesh(p, thread, 7), tube_quads(n, 7), mat_thread, tube_uv(n, 7, turns * 2 * np.pi * r))
        a = w.data.attributes.new("rgb", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.tile((*rgb, 1), n * 7).astype(np.float32))
        w.parent = root
    root["top"] = top
    root["wind"] = rad
    return root


def hoop(cloth, wood, brass, thick=.46, tall=1.25):
    """the outer ring: bent wood, split at the top where a brass screw pulls it tight; the inner ring is under the cloth"""
    root = bpy.data.objects.new("hoop", None)
    bpy.context.collection.objects.link(root)
    n, gap = 220, .020
    a = np.linspace(np.pi / 2 + gap, np.pi * 2.5 - gap, n)
    z0, z1, rnd = cloth.table + .05, .25, .10
    prof = [(.07, z0), (.07, z1 - rnd), (.07 + rnd * .3, z1 - rnd * .3), (.07 + rnd, z1), (.07 + thick - rnd, z1), (.07 + thick - rnd * .3, z1 - rnd * .3), (.07 + thick, z1 - rnd), (.07 + thick, z0), (.07, z0)]
    m, v = len(prof), []
    nx, ny = np.cos(a) / cloth.rx, np.sin(a) / cloth.ry
    ln = np.hypot(nx, ny)
    wob = .018 * np.sin(a * 7 + 1) + .012 * np.sin(a * 17)
    for o, z in prof:
        v.append(np.c_[cloth.rx * np.cos(a) + (o + wob) * nx / ln, cloth.ry * np.sin(a) + (o + wob) * ny / ln, np.full(n, z)])
    q = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(m - 1) for j in range(n - 1)]
    along, over = np.r_[0, np.cumsum(np.hypot(*np.diff(v[0][:, :2], axis=0).T))], np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(prof), axis=0).T))]
    uv = [(along[j + e], over[i + p]) for i in range(m - 1) for j in range(n - 1) for e, p in ((0, 0), (1, 0), (1, 1), (0, 1))]
    caps = [tuple(i * n for i in range(m - 1)), tuple(i * n + n - 1 for i in range(m - 1))[::-1]]
    ring_o = mesh("hoop ring", np.vstack(v), q, wood, uv)
    for c in caps:
        w = mesh("hoop end", [np.vstack(v)[k] for k in c], [tuple(range(len(c)))], wood, [(0, 0)] * len(c))
        w.parent = root
    ring_o.parent = root
    y, half = cloth.ry + .07, math.sin(gap) * cloth.rx
    for sx in (-1, 1):
        for (w, d, h), at in (((.95, .10, .62), (sx * (half + .55), y + thick + .04, -.14)), ((.12, .78, .62), (sx * (half + .10), y + thick + .36, -.14))):
            b = bpy.data.objects.new("lug", box_mesh(w, d, h, brass, .03))
            b.location = at
            bpy.context.collection.objects.link(b)
            b.parent = root
    r = [(.0, -1.05), (.10, -1.05)] + [(.10 + .018 * (i % 2), -1.0 + i * .05) for i in range(34)] + [(.12, .72), (.33, .74), (.36, .78)] + [(.36, 1.2), (.32, 1.26), (0, 1.26)]
    sc = lathe("screw", r, brass, 28)
    sc.rotation_euler, sc.location = (0, math.pi / 2, 0), (0, y + thick + .42, -.10)
    sc.parent = root
    return root


def box_mesh(w, d, h, mat, bevel=.05):
    import bmesh
    me = bpy.data.meshes.new("box")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=3, affect="EDGES", profile=.6)
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    me.materials.append(mat)
    return me


def hoop_wood(name, tex="oak_veneer_01", tint=(1, .84, .64), rough=.5):
    n = Nodes(name)
    uv = n.add("ShaderNodeUVMap")
    k = n.add("ShaderNodeMapping", None, Scale=(.045, .22, 1), Rotation=(0, 0, math.pi / 2))
    n.t.links.new(uv.outputs[0], k.inputs[0])
    d = n.add("ShaderNodeTexImage", {"image": image(CACHE / "tex" / f"{tex}_diff.jpg")})
    n.t.links.new(k.outputs[0], d.inputs[0])
    c = n.add("ShaderNodeBrightContrast", None, Contrast=.16, Bright=.0, Color=n.mix(d.outputs[0], tint, 1.0, "MULTIPLY"))
    n.set(Base_Color=c.outputs[0], Roughness=rough)
    n.bump(d.outputs[0], .5, .05)
    return n.m


def needle(name, steel, length=4.2, r=.085, gold=None):
    """point at the origin, eye at +z"""
    z = np.r_[np.linspace(0, .25, 8) ** 1.0, np.linspace(.3, .82, 6), np.linspace(.85, 1, 8)] * length
    q = z / length
    rad = r * np.where(q < .25, (q / .25) ** .62, 1) * np.where(q > .82, 1 + .35 * np.sin((q - .82) / .18 * math.pi), 1)
    rad[-1] = r * .3
    o = lathe(name, list(zip(rad.clip(.002), z)), steel, 20)
    e = lathe(name + " eye", [(0, 0), (1, 0), (1, 1), (0, 1)], gold or plain("eye", (.01, .01, .01), .6), 16)
    e.scale = (r * .5, .20, r * 2.05)
    e.rotation_euler = (math.pi / 2, 0, 0)
    e.rotation_euler = (0, math.pi / 2, 0)
    e.scale = (.17, r * .42, r * 2.1)
    e.location = (-r * 1.05, 0, length * .92)
    e.parent = o
    return o


def inner_ring(cloth, wood, depth=1.0):
    """the ring under the cloth, seen when the hoop is turned over"""
    n = 200
    a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    nx, ny = np.cos(a) / cloth.rx, np.sin(a) / cloth.ry
    ln, v = np.hypot(nx, ny), []
    prof = [(-.44, -.12), (-.44, -depth + .08), (-.36, -depth), (-.08, -depth), (0, -depth + .08), (0, -.12)]
    for o, z in prof:
        v.append(np.c_[cloth.rx * np.cos(a) + o * nx / ln, cloth.ry * np.sin(a) + o * ny / ln, np.full(n, z)])
    m = len(prof)
    q = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]
    per = np.arange(n + 1) / n * 66
    uv = [(per[j + e], (i + p) * .3) for i in range(m - 1) for j in range(n) for e, p in ((0, 0), (1, 0), (1, 1), (0, 1))]
    return mesh("inner ring", np.vstack(v), q, wood, uv)


def slab(name, outline, z0, z1, mat, bevel=.05, seg=2):
    """a flat outline with thickness and soft edges"""
    import bmesh
    bm = bmesh.new()
    f = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in outline])
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=[e for e in r["geom"] if isinstance(e, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ed = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < 1e-6]
    if bevel:
        bmesh.ops.bevel(bm, geom=ed, offset=bevel, segments=seg, affect="EDGES", profile=.5)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return o


class Shears:
    """tailor's shears, about 22 cm, pivot at the origin, blades towards +y. `open` is the angle between the blades in degrees"""

    def __init__(self, steel, grip, brass, size=1.0):
        self.root = bpy.data.objects.new("shears", None)
        bpy.context.collection.objects.link(self.root)
        self.half = []
        for k in (1, -1):
            h = bpy.data.objects.new("half", None)
            bpy.context.collection.objects.link(h)
            h.parent = self.root
            blade = [(-.10, 11.6), (.02, 11.75), (.42, 9.0), (.78, 5.0), (.98, 1.6), (.92, -.2), (.70, -1.9), (.10, -2.4), (-.52, -1.7), (-.62, .2), (-.36, 1.2), (-.30, 3.0)]
            b = slab("blade", [(x * k, y) for x, y in blade][::k], .02 if k > 0 else -.24, .24 if k > 0 else -.02, steel, .035)
            b.parent = h
            bev = slab("edge", [(x * k, y) for x, y in ((-.10, 11.5), (.10, 10.9), (.12, 3.0), (-.29, 3.0))][::k], (.235 if k > 0 else -.02), (.25 if k > 0 else -.015), steel, 0)
            bev.parent = h
            cx, cy, rx, ry = -1.75 * k, -7.2, (1.25 if k > 0 else 1.45), (2.0 if k > 0 else 2.75)
            a = np.linspace(0, 2 * np.pi, 60)
            tilt = math.radians(14 * k)
            ox, oy = rx * np.cos(a), ry * np.sin(a)
            loop = np.c_[cx + ox * math.cos(tilt) - oy * math.sin(tilt), cy + ox * math.sin(tilt) + oy * math.cos(tilt), np.zeros(60)]
            g = mesh("bow", tube_mesh(loop, .42 + .10 * np.cos(a - 1.2), 14), tube_quads(60, 14), grip)
            g.parent = h
            arm = spline([(.05 * k, -1.2, 0), (-.30 * k, -2.8, 0), (-.62 * k, -4.2, 0), (-1.0 * k, -5.5, 0)], 24)
            m = mesh("arm", tube_mesh(arm, np.linspace(.62, .44, 24), 14), tube_quads(24, 14), grip)
            m.parent = h
            self.half.append(h)
        p = lathe("pivot", [(0, -.36), (.42, -.36), (.46, -.30), (.46, .30), (.42, .36), (.10, .40), (0, .40)], brass, 32)
        p.parent = self.root
        self.size = size

    def pose(self, m, opening):
        self.root.matrix_world = m @ Matrix.Scale(self.size, 4)
        for h, k in zip(self.half, (1, -1)):
            h.rotation_euler = (0, 0, math.radians(-k * opening / 2))


def world(hdri, strength=1.0, turn=0, sat=.8, tint=(1, 1, 1), peak=30):
    """the light of a real room. The scan is baked small and tinted beforehand: a large one doubles the render time"""
    f = CACHE / "hdri" / f"baked_{hdri}_{turn}_{sat}_{'_'.join(map(str, tint))}_{peak}.hdr"
    if not f.exists():
        im = cv2.imread(str(CACHE / "hdri" / f"{hdri}.hdr"), cv2.IMREAD_UNCHANGED)[..., :3]
        im = cv2.resize(np.minimum(im, peak), (512, 256), interpolation=cv2.INTER_AREA)
        im = np.roll(im, int(turn / 360 * 512), 1)
        g = im.mean(2, keepdims=True)
        cv2.imwrite(str(f), ((g + (im - g) * sat) * np.array(tint[::-1])).clip(0).astype(np.float32))
    w = bpy.data.worlds.new("room")
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    e = t.nodes.new("ShaderNodeTexEnvironment")
    e.image = image(f)
    t.links.new(e.outputs[0], t.nodes["Background"].inputs[0])
    t.nodes["Background"].inputs[1].default_value = strength
    w.cycles.sampling_method, w.cycles.sample_map_resolution = "MANUAL", 256
    return w


def area(name, at, to, size, power, rgb=(1, 1, 1), spread=180):
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.size_y = "RECTANGLE", *(size if isinstance(size, (tuple, list)) else (size, size))
    d.energy, d.color, d.spread = power, rgb, math.radians(spread)
    o = bpy.data.objects.new(name, d)
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    return o


def sun(name, energy, az, el, rgb=(1, .88, .70), soft=1.6, panes=None, shift=(0, 0)):
    """low sun; `panes` (width, height, bar) in cm puts a window frame in its way, `shift` slides that frame"""
    d = bpy.data.lights.new(name, "SUN")
    d.energy, d.angle, d.color = energy, math.radians(soft), rgb
    o = bpy.data.objects.new(name, d)
    a, e = math.radians(az), math.radians(el)
    v = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
    o.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    if panes:
        w, h, b = panes
        side = v.cross(Vector((0, 0, 1))).normalized()
        up = side.cross(v).normalized()
        c = v * 120 + side * shift[0] + up * shift[1]
        m = plain("window frame", (0, 0, 0), 1)
        far = 200
        for cx, cy, bw, bh in ((0, 0, b, 2 * h + b), (0, 0, 2 * w + b, b), (-(w + far / 2), 0, far, 2 * far), (w + far / 2, 0, far, 2 * far), (0, h + far / 2, 2 * far, far), (0, -(h + far / 2), 2 * far, far)):
            p = [c + side * (cx + i * bw / 2) + up * (cy + j * bh / 2) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            q = mesh("pane", p, [(0, 1, 2, 3)], m, smooth=False)
            q.visible_camera = q.visible_glossy = q.visible_diffuse = False
    return o


class Camera:
    def __init__(self, sensor=36):
        d = bpy.data.cameras.new("cam")
        self.o = bpy.data.objects.new("cam", d)
        bpy.context.collection.objects.link(self.o)
        bpy.context.scene.camera = self.o
        d.sensor_fit, d.sensor_width = "HORIZONTAL", sensor
        d.clip_start, d.clip_end = .1, 2000
        d.dof.use_dof = True

    def look(self, at, across, az=0, el=90, roll=0, lens=70, fstop=5.6, focus=None):
        """aim at a point; `across` is the width in cm that fills the frame there; az 0 looks from the bottom edge, el 90 straight down"""
        d = self.o.data
        d.lens = lens
        dist = across * lens / d.sensor_width
        a, e = math.radians(az), math.radians(min(el, 89.9))
        v = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        at = Vector(at if len(at) == 3 else (*at, 0))
        self.o.location = at + v * dist
        up = Vector((-math.sin(a), math.cos(a), 0)) if e > 0 else Vector((math.sin(a), -math.cos(a), 0))
        z = v.normalized()
        x = up.cross(z).normalized()
        y = z.cross(x)
        m = Matrix((x, y, z)).transposed()
        self.o.rotation_euler = (m @ Matrix.Rotation(math.radians(roll), 3, "Z")).to_euler()
        f = Vector(focus if focus is not None else at)
        d.dof.focus_distance = max(.5, (self.o.location - f).dot(v))
        # one unit is a centimetre, Blender reads metres: the aperture has to grow with it
        d.dof.aperture_fstop = fstop / 10
        return self


def model(name, k, at, rot=0, height=None):
    """a Poly Haven object standing at a point, scaled to a height in cm"""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(CACHE / "models" / k / f"{k}.gltf"))
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(root)
    bpy.context.view_layer.update()
    pts = np.array([o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box])
    s = height / np.ptp(pts[:, 2]) if height else 100
    for o in new:
        if o.parent is None:
            o.parent = root
    root.scale = (s,) * 3
    c = (pts.min(0) + pts.max(0)) / 2 * s
    root.rotation_euler[2] = math.radians(rot)
    off = Matrix.Rotation(math.radians(rot), 3, "Z") @ Vector((c[0], c[1], pts[:, 2].min() * s))
    root.location = Vector(at) - off
    return root


def render(path):
    s = bpy.context.scene
    s.render.filepath = str(pathlib.Path(path).resolve())
    bpy.ops.render.render(write_still=True)


def pin(name, steel, head, length=3.0):
    """a dressmaker's pin with a glass head, point at the origin"""
    o = lathe(name, [(0, 0), (.022, .3), (.026, length)], steel, 10)
    a = np.linspace(-math.pi / 2, math.pi / 2, 12)
    b = lathe(name + " head", [(.19 * math.cos(t), length + .19 * math.sin(t)) for t in a], head, 24)
    b.parent = o
    return o


def button(name, mat, r=.8):
    o = lathe(name, [(0, .10), (r * .55, .10), (r * .72, .20), (r * .9, .24), (r, .16), (r * .96, .02), (0, 0)], mat, 40)
    dark = plain("button hole", (.02, .015, .01), .9)
    for x, y in ((-.17, -.17), (.17, -.17), (.17, .17), (-.17, .17)):
        h = lathe("hole", [(0, .108), (r * .10, .108)], dark, 14)
        h.location = (x * r, y * r, 0)
        h.parent = o
    return o


def tape(name, pts, rgb, dark, width=1.5):
    """a measuring tape lying along pts, with marks and no figures"""
    p = spline([(*q, 0) if len(q) == 2 else q for q in pts], 240)
    t = np.gradient(p, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None]
    s = np.c_[-t[:, 1], t[:, 0], np.zeros(len(p))] * width / 2
    v = np.vstack([p - s, p + s])
    n = len(p)
    q = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    o = mesh(name, v, q, plain(name, rgb, .45))
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    mv, mq = [], []
    for k, x in enumerate(np.arange(.3, d[-1] - .1, .5)):
        c = np.array([np.interp(x, d, p[:, i]) for i in range(3)]) + (0, 0, .015)
        tt = np.array([np.interp(x, d, t[:, i]) for i in range(3)])
        ss = np.array([-tt[1], tt[0], 0])
        l = .75 if k % 2 == 0 else .4
        for side in (1, -1):
            a, b = c + ss * side * width / 2, c + ss * side * (width / 2 - l * .7)
            m = len(mv)
            mv += [a - tt * .035, a + tt * .035, b + tt * .035, b - tt * .035]
            mq.append((m, m + 1, m + 2, m + 3))
    mesh(name + " marks", mv, mq, plain(name + " ink", dark, .6)).parent = o
    return o
