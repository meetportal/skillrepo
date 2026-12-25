"""The rooms in which the wooden towers stand: nursery-morning, veranda-tiles, table-night, and the parts to build another.
Real metres, floor z = 0, the blocks stand around the origin. az 0 is the camera side (negative y), plus is to the right, as in the camera plan; 180 is behind the blocks.
Walls and other backdrops are seen by the lens only: they throw no shadow and no bounce, so the light comes straight in and the picture stays clean at 24 samples.

python tools/tower_places.py <base> out.png [az el across lens f]     a look at a set with a few plain cubes
   more: size=360x640 samples=24 threads=2 state='{"sun":{"az":60,"el":14}}' at=0,0,0.05 wood=0"""
import json
import math
import sys

import numpy as np

import bpy
from mathutils import Matrix, Vector

import tower_setup as ts

U = 0.045
OAK_ROWS = np.array([0, 80, 162, 238, 316, 396, 476, 563, 645, 715, 787, 864, 943, 1024]) / 1024     # where the boards of the scan oak_wood_planks meet


WALNUT_ROWS = np.array([0.04, 0.236, 0.364, 0.48, 0.636, 0.76, 0.91])


def aim(az, el):
    """unit vector from the blocks towards a light"""
    a, e = math.radians(az), math.radians(el)
    return Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))


# ---------------------------------------------------------------- pictures made here: wear, tiles, rug, sky
def cloud(n, power, seed, lo=0):
    """a cloudy field that repeats without a seam, 0 to 1"""
    r = np.random.default_rng(seed)
    f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.rfftfreq(n)[None]) * n
    f[0, 0] = 1
    a = np.fft.irfft2(np.fft.rfft2(r.normal(size=(n, n))) * f ** -power * (f > lo), s=(n, n))
    a = (a - a.mean()) / a.std()
    return np.clip(a / 5 + 0.5, 0, 1)


def made(name, paint):
    """a picture made once and kept in cache/made"""
    p = ts.CACHE / "made" / f"{name}.png"
    if not p.exists():
        from PIL import Image
        p.parent.mkdir(parents=True, exist_ok=True)
        t = p.with_suffix(".part.png")
        Image.fromarray((np.clip(paint(), 0, 1) * 255 + 0.5).astype("uint8")).save(t)
        t.replace(p)
    return p


def wear_map():
    """red: blotches of use, green: scratches, blue: dust and specks"""
    from PIL import Image, ImageDraw, ImageFilter
    n, r = 2048, np.random.default_rng(5)
    s = Image.new("L", (n, n), 0)
    d = ImageDraw.Draw(s)
    for i in range(420):
        x, y, a = r.uniform(0, n), r.uniform(0, n), r.normal(0.3, 0.5) if i % 3 else r.uniform(0, 3.14)
        ln, bend, g = r.gamma(1.6, 60), r.normal(0, 0.12), int(r.uniform(40, 230) * r.uniform(0.3, 1))
        q = [(x + ln * k * math.cos(a + bend * k), y + ln * k * math.sin(a + bend * k)) for k in np.linspace(0, 1, 6)]
        for ox in (-n, 0, n):
            for oy in (-n, 0, n):
                d.line([(u + ox, v + oy) for u, v in q], fill=g, width=1 if r.random() < 0.85 else 2)
    s = np.asarray(s.filter(ImageFilter.GaussianBlur(0.6)), float) / 255 * (0.35 + 0.65 * cloud(n, 1.2, 3))
    dust = np.clip((cloud(n, 0.35, 8) - 0.70) * 6, 0, 1) * 0.8 + 0.35 * cloud(n, 1.0, 9)
    return np.stack([np.clip((cloud(n, 1.55, 6) - 0.5) * 1.7 + 0.5, 0, 1), s * 1.6, dust], -1)


TILE = {"cream": (0.60, 0.54, 0.43), "red": (0.40, 0.20, 0.155), "ochre": (0.545, 0.41, 0.245), "green": (0.225, 0.27, 0.23)}      # as the eye sees them, sRGB


def tile_map():
    """our own cement tile, 20 cm: a ring that closes over four tiles, a rosette of eight leaves, a small star. Four casts, each poured a little differently"""
    n, out = 1024, np.zeros((2048, 2048, 3))
    for c in range(4):
        q = np.random.default_rng(40 + c)
        g = (np.arange(n) + 0.5) / n * 2 - 1
        x, y = np.meshgrid(g, g)
        x, y = x + 0.030 * (cloud(n, 1.7, 50 + c) - 0.5), y + 0.030 * (cloud(n, 1.7, 60 + c) - 0.5)      # pigment runs a little under the stencil
        soft = 0.006
        cov = lambda d: np.clip(0.5 - d / soft, 0, 1)[..., None]       # noqa: E731   d < 0 is inside
        img = np.ones((n, n, 3)) * TILE["cream"] * (0.93 + 0.14 * cloud(n, 1.3, 90 + c))[..., None]

        def put(d, k):
            nonlocal img
            col = np.array(TILE[k]) * (1 + q.normal(0, 0.05)) * (1 + 0.16 * (cloud(n, 1.1, int(q.integers(1e6))) - 0.5))[..., None]
            img = img * (1 - cov(d)) + col * cov(d)
        ax, ay = np.abs(x), np.abs(y)
        corner = np.hypot(ax - 1, ay - 1)
        ang, rad = np.arctan2(y, x), np.hypot(x, y)
        put(corner - 0.70, "green")
        put(corner - 0.615, "cream")
        put(corner - 0.565, "ochre")
        put(corner - 0.355, "cream")
        cx, cy = 1 - ax, 1 - ay                                       # a quarter flower in the corner: whole again where four tiles meet
        ca = np.arctan2(cy, cx)
        put(corner - 0.25 * np.abs(np.cos(2 * ca)) ** 0.6 - 0.04, "red")
        put(corner - 0.075, "ochre")
        for k in range(8):                                            # leaves
            a = k * math.pi / 4
            u, v = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a)
            ln, wd = (0.47, 0.115) if k % 2 else (0.80, 0.135)
            t = np.clip((u - 0.13) / (ln - 0.13), 0, 1)
            leaf = np.where((u > 0.12) & (u < ln), np.abs(v) - wd * np.sin(math.pi * t ** 0.75), 1)
            put(leaf, "green" if k % 2 else "red")
            put(np.where((u > 0.2) & (u < ln - 0.1), np.abs(v) - 0.013 * np.sin(math.pi * t), 1), "cream")
        put(rad - 0.135, "ochre")
        put(rad - 0.075 - 0.028 * np.cos(8 * ang), "green")
        edge = np.maximum(ax, ay)
        put(0.978 - edge, "cream")
        img *= (0.90 + 0.20 * cloud(n, 0.75, 70 + c))[..., None]                                   # cement is never one colour
        out[(c // 2) * n:(c // 2 + 1) * n, (c % 2) * n:(c % 2 + 1) * n] = img
    return out


def rug_map():
    """a flat woven cotton rug: bands of faded indigo, clay and cream with small steps, threads visible"""
    h, w = 1400, 900
    r = np.random.default_rng(2)
    ink = [np.array(c) for c in ((0.70, 0.64, 0.53), (0.17, 0.23, 0.33), (0.53, 0.24, 0.16), (0.62, 0.45, 0.22))]
    y, x = np.mgrid[0:h, 0:w]
    img = np.ones((h, w, 3)) * ink[0]
    at = 0
    for k, b in enumerate([70, 24, 130, 24, 60, 200, 60, 24, 130, 24, 70] * 2):
        band = (y >= at) & (y < at + b)
        z = ((x // 25) % 8 - 3.5)
        step = np.abs(z) * b / 9 > np.abs(y - at - b / 2)
        c = ink[(1, 0, 2, 0, 1, 3, 1, 0, 2, 0, 1)[k % 11]]
        img[band] = c
        if b > 100:
            img[band & step] = ink[(0, 1)[k % 2]]
        at += b
    thread = 0.80 + 0.2 * np.abs(np.sin(x * math.pi / 5)) * (0.6 + 0.4 * np.abs(np.sin(y * math.pi / 3 + (x // 5) % 2 * math.pi / 2)))
    return img * thread[..., None] * (0.86 + 0.28 * r.random((h, 1, 1))) * (0.85 + 0.3 * cloud(1400, 1.4, 4)[:h, :w, None])


# ---------------------------------------------------------------- shader nodes in short
class Nodes:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.b = self.t.nodes["Principled BSDF"]

    def new(self, kind, **k):
        n = self.t.nodes.new("ShaderNode" + kind)
        for a, v in k.items():
            setattr(n, a, v)
        return n

    def link(self, a, b):
        if hasattr(a, "links"):
            self.t.links.new(a, b)
        elif hasattr(b.default_value, "__len__"):
            b.default_value = (*a, 1)[:len(b.default_value)] if hasattr(a, "__len__") else (a,) * len(b.default_value)
        else:
            b.default_value = a

    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        n = self.new("Math", operation=op, use_clamp=clamp)
        for v, s in zip((a, b, c), n.inputs):
            self.link(v, s)
        return n.outputs[0]

    def mix(self, f, a, b, how="MIX"):
        n = self.new("Mix", data_type="RGBA", blend_type=how)
        for v, s in ((f, "Factor"), (a, "A"), (b, "B")):
            self.link(v, next(i for i in n.inputs if i.name == s and i.type == ("VALUE" if s == "Factor" else "RGBA")))
        return next(o for o in n.outputs if o.type == "RGBA")

    def ramp(self, v, a, b, x=0.0, y=1.0):
        n = self.new("MapRange")
        for s, k in zip(n.inputs, (v, a, b, x, y)):
            self.link(k, s)
        return n.outputs[0]

    def uv(self, size=1.0, turn=0.0, shift=(0, 0), layer="UVMap"):
        """uv maps are laid out in metres; `size` is what one picture covers"""
        n = self.new("UVMap", uv_map=layer)
        if size == 1 and not turn and shift == (0, 0):
            return n.outputs[0]
        s = size if hasattr(size, "__len__") else (size, size)
        mp = self.new("Mapping")
        mp.inputs["Scale"].default_value = (1 / s[0], 1 / s[1], 1)
        mp.inputs["Rotation"].default_value = (0, 0, turn)
        mp.inputs["Location"].default_value = (*shift, 0)
        self.link(n.outputs[0], mp.inputs[0])
        return mp.outputs[0]

    def image(self, path, vec, data=False):
        t = self.new("TexImage")
        t.image = bpy.data.images.load(str(path), check_existing=True)
        if data:
            t.image.colorspace_settings.name = "Non-Color"
        self.link(vec, t.inputs[0])
        return t.outputs[0]

    def split(self, c):
        n = self.new("SeparateColor")
        self.link(c, n.inputs[0])
        return n.outputs

    def attr(self, name):
        return self.new("Attribute", attribute_name=name)

    def normal(self, colour, strength, layer="UVMap"):
        n = self.new("NormalMap", uv_map=layer)
        self.link(colour, n.inputs["Color"])
        n.inputs["Strength"].default_value = strength
        return n.outputs[0]

    def bump(self, h, mm, normal=None):
        n = self.new("Bump")
        n.inputs["Distance"].default_value = mm / 1000
        self.link(h, n.inputs["Height"])
        if normal is not None:
            self.link(normal, n.inputs["Normal"])
        return n.outputs[0]

    def done(self, colour=None, rough=None, normal=None, metal=None, spec=None):
        for v, k in ((colour, "Base Color"), (rough, "Roughness"), (normal, "Normal"), (metal, "Metallic"), (spec, "Specular IOR Level")):
            if v is not None:
                self.link(v, self.b.inputs[k])
        return self.m


class Place:
    def __init__(self, seed=7):
        self.rng = np.random.default_rng(seed)
        self.coll = bpy.data.collections.new("place")
        bpy.context.scene.collection.children.link(self.coll)
        self.solids, self.gobos, self.lights, self.objs = [], [], {}, []       # lights: group -> [(datablock, property, base value)]
        self.sun_ob, self.state0, self.look, self.changed = None, {}, {"exposure": 0.0, "contrast": 1.0, "saturation": 1.0, "white": [1.0, 1.0, 1.0]}, set()
        self.world = None

    # ---- materials
    def mat(self, name, colour, rough=0.5, metal=0.0, spec=0.5):
        return Nodes(name).done(colour, rough, metal=metal, spec=spec)

    def emit(self, name, colour, power, group="lamp"):
        """a surface that shines, counted to a group of lights"""
        N = Nodes(name)
        N.t.nodes.remove(N.b)
        e = N.new("Emission")
        e.inputs[0].default_value, e.inputs[1].default_value = (*colour, 1), power
        N.link(e.outputs[0], N.t.nodes["Material Output"].inputs[0])
        self.lights.setdefault(group, []).append((e.inputs[1], "default_value", power))
        N.m.cycles.emission_sampling = "NONE"        # only looked at: the light itself comes from lamps
        return N.m

    def glow(self, name, low, high, power, group="lamp", clear=False):
        """a sheet that shines, from one colour at the bottom to another at the top. clear: it adds its light to what is behind it"""
        m = self.emit(name, low, power, group)
        t = m.node_tree
        e, x, r, g = next(n for n in t.nodes if n.type == "EMISSION"), t.nodes.new("ShaderNodeTexCoord"), t.nodes.new("ShaderNodeValToRGB"), t.nodes.new("ShaderNodeSeparateXYZ")
        for k, c in zip(r.color_ramp.elements, (low, high)):
            k.color = (*c, 1)
        t.links.new(x.outputs["Generated"], g.inputs[0])
        t.links.new(g.outputs["Z"], r.inputs[0])
        t.links.new(r.outputs[0], e.inputs[0])
        if clear:
            a, c = t.nodes.new("ShaderNodeAddShader"), t.nodes.new("ShaderNodeBsdfTransparent")
            t.links.new(e.outputs[0], a.inputs[0])
            t.links.new(c.outputs[0], a.inputs[1])
            t.links.new(a.outputs[0], t.nodes["Material Output"].inputs[0])
        return m

    def paint(self, rgb, rough=0.5, wear=0.3, name="paint", bump=0.15):
        """painted wood or metal, handled: uneven sheen, small marks"""
        N = Nodes(name)
        w = N.split(N.image(made("wear", wear_map), N.uv(0.9), True))
        c = N.mix(N.math("MULTIPLY", w[1], 0.5 * wear), N.mix(N.math("MULTIPLY", w[0], 0.7 * wear), rgb, [x * 0.62 for x in rgb]), [min(1, x * 1.3 + 0.05) for x in rgb])
        return N.done(c, N.math("ADD", rough - 0.12 * wear, N.math("MULTIPLY", w[0], 0.3 * wear)), N.bump(w[0], bump))

    def scan(self, tex, size=2.0, wear=0.3, tint=(1, 1, 1), rough=1.0, normal=0.8, value=1.0, grey=0.0, mix=True, spec=0.5):
        """a Poly Haven surface that was lived on; size: metres one picture covers. A second, turned copy is blended in by blotches so that no repeat shows"""
        d = ts.fetch("tex", tex)
        N = Nodes(tex)
        uv = N.uv(size)
        w = N.split(N.image(made("wear", wear_map), N.uv(1.9, 0.5), True))
        c = N.image(d / f"{tex}_diff.jpg", uv)
        if mix:
            c = N.mix(N.ramp(w[0], 0.42, 0.58), c, N.image(d / f"{tex}_diff.jpg", N.uv(size * 1.31, 1.9)))
        if grey:
            h = N.new("HueSaturation")
            h.inputs["Saturation"].default_value = 1 - grey
            N.link(c, h.inputs["Color"])
            c = h.outputs[0]
        c = N.mix(1.0, c, [x * value for x in tint], "MULTIPLY")
        c = N.mix(N.ramp(w[0], 0.25, 0.75, 0.75 * wear, 0), c, N.mix(1.0, c, (0.42, 0.38, 0.33), "MULTIPLY"))
        r = N.math("MULTIPLY_ADD", N.split(N.image(d / f"{tex}_rough.jpg", uv, True))[1], rough, N.math("MULTIPLY", N.math("SUBTRACT", w[0], 0.5), 0.35 * wear), True)
        return N.done(c, r, N.normal(N.image(d / f"{tex}_nor.jpg", uv, True), normal), spec=spec)

    def wood(self, tint=(1, 1, 1), tex="oak_veneer_02", rough=0.5, wear=0.3, size=1.0):
        """planed wood; the grain follows the longest side of a box"""
        return self.scan(tex, size, wear, tint, rough / 0.5, 0.5, mix=False)

    # ---- shapes
    def mesh(self, name, v, f, mat, uv=None, smooth=False, tone=None, at=(0, 0, 0), turn=0.0, uv2=None):
        """uv: one pair per corner of every face, in metres"""
        me = bpy.data.meshes.new(name)
        me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(int(i) for i in q) for q in f])
        for k, u in (("UVMap", uv), ("Floor", uv2)):
            if u is not None:
                me.uv_layers.new(name=k).data.foreach_set("uv", np.asarray(u, "f").ravel())
        if tone is not None:
            me.attributes.new("tone", "FLOAT_COLOR", "FACE").data.foreach_set("color", np.asarray(tone, "f").ravel())
        me.materials.append(mat)
        if smooth:
            me.shade_smooth()
            me.set_sharp_from_angle(angle=math.radians(40))
        o = bpy.data.objects.new(name, me)
        o.location, o.rotation_euler = at, (0, 0, math.radians(turn))
        self.coll.objects.link(o)
        self.objs.append(o)
        return o

    def backdrop(self, o, bounce=False):
        """seen by the lens and in reflections only"""
        o.visible_shadow, o.visible_diffuse = False, bounce
        return o

    def box(self, name, centre, size, material, bevel=0.003, turn=0.0, tilt=(0, 0)):
        """a box with softened edges; the picture on it is laid out in metres with the grain along the longest side"""
        s = np.array(size, float)
        b = min(bevel, s.min() * 0.45)
        sg = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)
        v, f = [], []
        idx = {}
        for i, c in enumerate(sg):
            for a in range(3):          # three points per corner, one in each face
                p = c * s / 2 - np.where(np.arange(3) == a, 0, c * b)
                idx[i, a] = len(v)
                v.append(p)
        far = lambda i, a: i ^ (4 >> a)         # noqa: E731   the corner across axis a
        for a in range(3):
            o1, o2 = [k for k in range(3) if k != a]
            for i in range(8):
                if sg[i][o1] < 0 and sg[i][o2] < 0:
                    f.append([idx[i, a], idx[far(i, o1), a], idx[far(far(i, o1), o2), a], idx[far(i, o2), a]])
                if sg[i][a] < 0:
                    f.append([idx[i, o1], idx[far(i, a), o1], idx[far(i, a), o2], idx[i, o2]])
        f += [[idx[i, 0], idx[i, 1], idx[i, 2]] for i in range(8)]
        v = np.array(v)
        long, off, uv = int(np.argmax(s)), self.rng.uniform(0, 3, 2), []
        for k, q in enumerate(f):
            n = np.cross(v[q[1]] - v[q[0]], v[q[2]] - v[q[0]])
            if n @ v[q].mean(0) < 0:
                f[k] = q = q[::-1]
            a = int(np.argmax(np.abs(n)))
            ax = [k for k in range(3) if k != a]
            ax = ax if long not in ax else [long] + [k for k in ax if k != long]
            uv += [(v[i][ax[0]] + off[0], v[i][ax[1]] + off[1] + a * 0.7) for i in q]
        if any(tilt):
            v = v @ np.array(Matrix.Rotation(math.radians(tilt[0]), 3, "X") @ Matrix.Rotation(math.radians(tilt[1]), 3, "Y")).T
        return self.mesh(name, v, f, material, uv, at=centre, turn=turn)

    def lathe(self, name, profile, at, material, n=48, smooth=True, scale=1.0):
        """profile: points (radius, height) from the bottom up, or round and back inside for a hollow thing"""
        p = np.array(profile, float) * scale
        d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
        a = np.arange(n) * 2 * math.pi / n
        v = [(r * math.cos(t), r * math.sin(t), z) for r, z in p for t in a]
        f, uv, R = [], [], p[:, 0].max()
        for i in range(len(p) - 1):
            for j in range(n):
                k = (j + 1) % n
                f.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
                t0, t1 = j * 2 * math.pi / n * R, (j + 1) * 2 * math.pi / n * R
                uv += [(t0, d[i]), (t1, d[i]), (t1, d[i + 1]), (t0, d[i + 1])]
        return self.mesh(name, v, f, material, uv, smooth, at=at)

    def path(self, name, points, r, mat, n=12):
        """a round rod along points"""
        p, v = [Vector(q) for q in points], []
        for i, q in enumerate(p):
            d = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
            a = d.orthogonal().normalized() if i == 0 else (a - d * a.dot(d)).normalized()
            v += [q + (a * math.cos(t) + d.cross(a) * math.sin(t)) * r for t in np.arange(n) * 2 * math.pi / n]
        f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(p) - 1) for j in range(n)]
        uv = [(i * r * 6, k * 0.05) for q in f for i, k in ((0, 0), (1, 0), (1, 1), (0, 1))]
        f, uv = f + [tuple(range(n))[::-1], tuple(range((len(p) - 1) * n, len(p) * n))], uv + [(0, 0)] * (2 * n)
        return self.mesh(name, v, f, mat, uv, True)

    def tube(self, name, a, b, r, mat, n=14):
        return self.path(name, [a, b], r, mat, n)

    def sheet(self, name, centre, w, h, mat, turn=0.0, up=True, uvshift=(0, 0)):
        """a flat sheet, standing (up) or lying"""
        v = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)] if up else [(-w / 2, -h / 2, 0), (w / 2, -h / 2, 0), (w / 2, h / 2, 0), (-w / 2, h / 2, 0)]
        uv = [(x + uvshift[0], (z if up else y) + uvshift[1]) for x, y, z in v]
        return self.mesh(name, v, [(0, 1, 2, 3)], mat, uv, at=centre, turn=turn)

    def boards(self, x0, x1, y0, y1, material, rows, scale, along="y", trim=False, gap=0.0016, chamfer=0.0011, step=0.0005, lengths=(0.9, 2.4), name="boards", tone=0.10):
        """real boards with real gaps. rows: where the boards of the scan meet (0 to 1), scale: metres the scan covers"""
        r, (a0, a1, c0, c1) = self.rng, (y0, y1, x0, x1) if along == "y" else (x0, x1, y0, y1)
        v, f, uv, uv2, tn = [], [], [], [], []
        c, k = c0, 0
        while c < c1 - 1e-6:
            j = int(r.integers(len(rows) - 1))
            w = (rows[j + 1] - rows[j]) * scale
            w = min(w, c1 - c) if trim else w           # trim: boards of one length with straight ends, a table top
            a = a0 if trim else a0 - r.uniform(0, lengths[0])
            while a < a1 - 1e-6:
                ln = a1 - a0 if trim else r.uniform(*lengths)
                z = -abs(r.normal(0, step))
                tl = r.normal(0, step * 0.5, 2)
                g, h = gap * r.uniform(0.5, 1.7) / 2, chamfer
                u0, base = r.uniform(0, 5), len(v)
                flip = r.random() < 0.5
                for e, zz in ((0, -0.014), (0, -h), (h, 0)):
                    for p, q in ((a + g / 2 + e, c + g + e), (a + ln - g / 2 - e, c + g + e), (a + ln - g / 2 - e, c + w - g - e), (a + g / 2 + e, c + w - g - e)):
                        zt = min(0, z + tl[0] * (q - c) / w + tl[1] * (p - a) / ln) + zz
                        v.append((q, p, zt) if along == "y" else (p, q, zt))
                faces = [(8, 9, 10, 11)] + [(m + o, m + (o + 1) % 4, m + 4 + (o + 1) % 4, m + 4 + o) for m in (0, 4) for o in range(4)]
                t = 1 + r.normal(0, tone)
                col = (t * (1 + r.normal(0, tone * 0.25)), t, t * (1 + r.normal(0, tone * 0.35)), 1)
                for q in faces:
                    q = [base + i for i in q]
                    if along == "y":
                        q = q[::-1]
                    f.append(q)
                    for i in q:
                        p, s = (v[i][1], v[i][0]) if along == "y" else (v[i][0], v[i][1])
                        s = (s - c) if not flip else w - (s - c)
                        uv.append((p + u0, (1 - rows[j + 1]) * scale + s))
                        uv2.append(v[i][:2])
                    tn.append(col)
                a += ln
            c, k = c + w, k + 1
        o = self.mesh(name, v, f, material, uv, tone=tn, uv2=uv2)
        under = self.sheet(name + " under", ((x0 + x1) / 2, (y0 + y1) / 2, -0.0135), x1 - x0 + 0.4, y1 - y0 + 0.4, self.mat("gap", (0.012, 0.009, 0.007), 1), up=False)
        return o, under

    def board_mat(self, tex, size, tint=(1, 1, 1), wear=0.5, rough=0.42, normal=0.7, grey=0.2, name=None, spec=0.5):
        """worn, oiled boards: paths where the oil is gone, dark dirt, scratches that catch the light"""
        d = ts.fetch("tex", tex)
        N = Nodes(name or tex + " boards")
        uv = N.uv(size)
        w = N.split(N.image(made("wear", wear_map), N.uv(1.7, 0.4, layer="Floor"), True))
        s = N.split(N.image(made("wear", wear_map), N.uv(0.83, 1.4, (0.3, 0.1), "Floor"), True))
        c = N.mix(1.0, N.image(d / f"{tex}_diff.jpg", uv), tint, "MULTIPLY")
        c = N.mix(1.0, c, N.attr("tone").outputs["Color"], "MULTIPLY")
        h = N.new("HueSaturation")
        h.inputs["Saturation"].default_value, h.inputs["Value"].default_value = 1 - grey, 1.25
        N.link(c, h.inputs["Color"])
        c = N.mix(N.ramp(w[0], 0.50, 0.85, 0, wear), c, h.outputs[0])
        c = N.mix(N.ramp(s[0], 0.58, 0.05, 0, wear), c, N.mix(1.0, c, (0.42, 0.35, 0.29), "MULTIPLY"))
        c = N.mix(N.math("MULTIPLY", s[1], 0.75 * wear), c, (0.62, 0.52, 0.40))
        c = N.mix(N.math("MULTIPLY", s[2], 0.10 * wear), c, (0.55, 0.52, 0.48))
        r = N.math("ADD", N.ramp(w[0], 0.3, 0.8, rough - 0.10, rough + 0.22 * wear), N.math("MULTIPLY", N.math("ADD", s[1], s[2]), 0.18))
        return N.done(c, r, N.normal(N.image(d / f"{tex}_nor.jpg", uv, True), normal), spec=spec)

    # ---- floor and walls
    def floor(self, scan="oak", size=None, wear=0.5, tint=(1, 1, 1), area=(-3, 3, -2.6, 2.6)):
        """'oak': real boards with gaps; 'tiles': our cement tiles; else a Poly Haven name or a material"""
        x0, x1, y0, y1 = area
        for o in [o for o in self.objs if o.get("floor")]:       # a new floor takes the place of the old one
            self.objs.remove(o)
            bpy.data.objects.remove(o)
        if scan == "oak":
            t = [a * b for a, b in zip((0.60, 0.53, 0.41), tint)]
            new = self.boards(x0, x1, y0, y1, self.board_mat("oak_wood_planks", 1.2, t, wear), OAK_ROWS, 1.2)
        elif scan == "tiles":
            new = self.tiles(x0, x1, y0, y1, wear, tint)
        else:
            m = self.scan(scan, size or 2.0, wear, tint) if isinstance(scan, str) else scan
            new = [self.sheet("floor", ((x0 + x1) / 2, (y0 + y1) / 2, 0), x1 - x0, y1 - y0, m, up=False)]
        for o in new:
            o["floor"] = 1
        return new[0]

    def tiles(self, x0, x1, y0, y1, wear=0.5, tint=(1, 1, 1), s=0.20):
        """cement tiles laid by hand: each a hair higher, lower or turned, thin joints"""
        r, v, f, uv, uv2, tn = self.rng, [], [], [], [], []
        g, e = 0.0011, 0.0009
        for i in range(math.floor(x0 / s), math.ceil(x1 / s)):
            for j in range(math.floor(y0 / s), math.ceil(y1 / s)):
                c, base = np.array([(i + 0.5) * s, (j + 0.5) * s]) + 0.043, len(v)      # the origin lies off the joints
                cast, z, sl, a = int(r.integers(4)), -abs(r.normal(0, 0.0003)), r.normal(0, 0.0012, 2), r.normal(0, 0.0012)
                R = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]])
                for off, zz in ((0, -0.006), (0, -e), (e, 0)):
                    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                        p = np.array((sx, sy)) * (s / 2 - g / 2 - off)
                        v.append((*(c + R @ p), min(0, z + p @ sl) + zz))
                q = int(r.integers(4))
                t = 1 + r.normal(0, 0.085)
                col = (t * (1 + r.normal(0, 0.02)), t, t * (1 + r.normal(0, 0.025)), 1)
                for k in [(8, 9, 10, 11)] + [(m + o, m + (o + 1) % 4, m + 4 + (o + 1) % 4, m + 4 + o) for m in (0, 4) for o in range(4)]:
                    f.append([base + n for n in k])
                    for n in k:
                        p = np.linalg.matrix_power(np.array([[0, -1], [1, 0]]), q) @ (np.array(v[base + n][:2]) - c) / s
                        uv.append(((cast % 2 + 0.5 + p[0] * 0.995) / 2, (1 - cast // 2 + 0.5 + p[1] * 0.995) / 2))
                        uv2.append(v[base + n][:2])
                    tn.append(col)
        N = Nodes("cement tiles")
        w = N.split(N.image(made("wear", wear_map), N.uv(1.45, 0.4, layer="Floor"), True))
        k = N.split(N.image(made("wear", wear_map), N.uv(0.61, 2.0, (0.2, 0.4), "Floor"), True))
        c = N.mix(1.0, N.image(made("tile", tile_map), N.uv()), N.attr("tone").outputs["Color"], "MULTIPLY")
        c = N.mix(1.0, c, tint, "MULTIPLY")
        h = N.new("HueSaturation")
        h.inputs["Saturation"].default_value, h.inputs["Value"].default_value = 0.72, 1.22
        N.link(c, h.inputs["Color"])
        c = N.mix(N.ramp(w[0], 0.5, 0.85, 0, wear), c, h.outputs[0])                                               # trodden pale
        c = N.mix(N.ramp(k[0], 0.56, 0.15, 0, wear), c, N.mix(1.0, c, (0.44, 0.34, 0.25), "MULTIPLY"))       # old dirt
        c = N.mix(N.math("MULTIPLY", N.math("ADD", k[1], N.math("MULTIPLY", k[2], 0.5)), 0.5 * wear), c, (0.62, 0.56, 0.47))
        ro = N.math("ADD", N.ramp(w[0], 0.2, 0.8, 0.30, 0.55), N.math("MULTIPLY", N.math("ADD", k[2], k[1]), 0.2))
        m = N.done(c, ro, N.bump(N.math("ADD", N.math("MULTIPLY", k[0], 0.7), N.math("MULTIPLY", k[1], -0.25)), 0.6), spec=0.45)
        o = self.mesh("tiles", v, f, m, uv, tone=tn, uv2=uv2)
        return o, self.sheet("joints", ((x0 + x1) / 2, (y0 + y1) / 2, -0.0016), x1 - x0 + 0.4, y1 - y0 + 0.4, self.mat("joint", (0.16, 0.125, 0.095), 1), up=False)

    def wall(self, y=None, x=None, material=None, height=2.8, length=7.0, z=0.0):
        """a wall behind (y=) or at the side (x=), a pure backdrop: light goes through it"""
        at, turn = ((0, y, z + height / 2), 0) if y is not None else ((x, 0, z + height / 2), -90 if x > 0 else 90)
        return self.backdrop(self.sheet("wall", at, length, height, material or self.paint((0.55, 0.6, 0.58), 0.8), turn, uvshift=(self.rng.uniform(0, 3), height / 2)))

    # ---- things
    def model(self, name, at, turn=0.0, scale=1.0, tint=None, only=None, tilt=(0, 0), solid=False, rough=None):
        """a Poly Haven object; tint multiplies its colour, `only` keeps the parts with that piece in their name, `solid` lets blocks hit it"""
        d = ts.fetch("model", name)
        old = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(d / f"{name}.gltf"))
        new = [o for o in bpy.data.objects if o not in old]
        if only:
            for o in [o for o in new if o.type == "MESH" and only not in o.name]:
                new.remove(o)
                bpy.data.objects.remove(o)
        e = bpy.data.objects.new(name, None)
        self.coll.objects.link(e)
        e.location, e.scale, e.rotation_euler = at, (scale,) * 3, (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(turn))
        for o in new:
            for c in list(o.users_collection):
                c.objects.unlink(o)
            self.coll.objects.link(o)
            if o.parent is None:
                o.parent = e
            if o.type != "MESH":
                continue
            self.objs.append(o)
            for sl in o.material_slots if tint or rough else ():
                m = sl.material = sl.material.copy()
                b = next((n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
                if b and tint:
                    x = m.node_tree.nodes.new("ShaderNodeMix")
                    x.data_type, x.blend_type = "RGBA", "MULTIPLY"
                    a, c = [i for i in x.inputs if i.type == "RGBA"]
                    x.inputs["Factor"].default_value, c.default_value = 1, (*tint, 1)
                    k = b.inputs["Base Color"]
                    if k.links:
                        m.node_tree.links.new(k.links[0].from_socket, a)
                    else:
                        a.default_value = k.default_value
                    m.node_tree.links.new(next(o for o in x.outputs if o.type == "RGBA"), k)
                if b and rough:
                    for q in list(b.inputs["Roughness"].links):
                        m.node_tree.links.remove(q)
                    b.inputs["Roughness"].default_value = rough
        if solid:
            bpy.context.view_layer.update()
            p = np.array([o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box])
            self.solid((p.min(0) + p.max(0)) / 2, (p.max(0) - p.min(0)) / 2)
        return e

    def solid(self, centre, half):
        """something the falling blocks can hit, metres"""
        self.solids.append((tuple(map(float, centre)), tuple(map(float, half))))

    def books(self, at, sizes, turn=0.0, lying=False, colours=((0.20, 0.27, 0.32), (0.42, 0.13, 0.09), (0.55, 0.46, 0.30), (0.16, 0.24, 0.17), (0.50, 0.33, 0.12))):
        """plain cloth bound books, no titles. sizes: (thickness, depth, height) each"""
        page, p, a = self.mat("pages", (0.62, 0.54, 0.41), 0.9), np.array(at, float), math.radians(turn)
        for i, (t, d, h) in enumerate(sizes):
            c = self.paint(colours[(i * 2 + len(sizes)) % len(colours)], 0.75, 0.5, "cloth")
            put = lambda n, o, s, m: self.box(n, tuple(p + np.array([o[0] * math.cos(a) - o[1] * math.sin(a), o[0] * math.sin(a) + o[1] * math.cos(a), o[2]])), s, m, 0.001, turn + (self.rng.normal(0, 3) if lying and n == "book" else 0))      # noqa: E731
            if lying:
                put("book", (0, 0, t / 2), (h, d, t * 0.98), c)
                put("pages", (0, -0.004, t / 2), (h - 0.006, d + 0.002, t - 0.006), page)
                p[2] += t
            else:
                put("book", (t / 2, 0, h / 2), (t * 0.97, d, h), c)
                put("pages", (t / 2, 0.003, h / 2 + 0.002), (t - 0.006, d - 0.008, h), page)
                p[:2] += t * math.cos(a), t * math.sin(a)

    def cubes(self, where, colours=None, material=None):
        """loose toy blocks as set dressing: (x, y, z, turn) each"""
        for i, (x, y, z, t) in enumerate(where):
            m = material or self.wood((1.0, 0.93, 0.80)) if not colours or colours[i % len(colours)] is None else self.paint(colours[i % len(colours)], 0.5, 0.5, "toy paint")
            self.box("loose block", (x, y, z), (U, U, U), m, 0.0022, t)

    # ---- light
    def sky(self, sky=None, strength=1.0, lobes=(), ground=(0.04, 0.03, 0.02), group="sky"):
        """light from all around. sky: a Poly Haven hdri name, or a colour; lobes: soft bright areas (az, el, width in degrees, colour)"""
        w = bpy.data.worlds.new("sky")
        w.use_nodes = True
        t, b = w.node_tree, w.node_tree.nodes["Background"]
        if isinstance(sky, str):
            im = bpy.data.images.load(str(ts.fetch("hdri", sky) / f"{sky}.hdr"), check_existing=True)
        else:
            h, n = 128, 256
            phi, th = -((np.arange(n) + 0.5) / n - 0.5) * 2 * math.pi, ((np.arange(h) + 0.5) / h - 0.5) * math.pi
            d = np.stack([np.cos(th)[:, None] * np.cos(phi), np.cos(th)[:, None] * np.sin(phi), np.repeat(np.sin(th)[:, None], n, 1)], -1)
            up = np.clip(d[..., 2:] * 3 + 0.5, 0, 1)
            px = np.array(sky if sky is not None else (0.1, 0.1, 0.1)) * up + np.array(ground) * (1 - up)
            for az, el, wd, col in lobes:
                a = np.degrees(np.arccos(np.clip(d @ np.array(aim(az, el)), -1, 1)))[..., None]
                px = px + np.array(col) * np.exp(-(a / wd) ** 2 * 1.4) * np.clip(d[..., 2:] * 4 + 0.6, 0, 1)
            im = bpy.data.images.new("sky", n, h, float_buffer=True)
            im.colorspace_settings.name = "Linear Rec.709"
            im.pixels.foreach_set(np.concatenate([px, np.ones((h, n, 1))], -1).astype("f").ravel())
            im.pack()
        e = t.nodes.new("ShaderNodeTexEnvironment")
        e.image = im
        t.links.new(e.outputs[0], b.inputs[0])
        b.inputs[1].default_value = strength
        w.cycles.sampling_method, w.cycles.sample_map_resolution = "MANUAL", 256       # the automatic map costs over a second per frame
        self.lights[group] = [g for g in self.lights.get(group, []) if g[0] != "world"] + [(b.inputs[1], "default_value", strength)]
        self.state0.setdefault(group, 1)
        self.world = bpy.context.scene.world = w
        return w

    def sun(self, az=60, el=14, power=4.0, colour=(1, 0.8, 0.6), soft=0.7):
        """soft: width of the sun in degrees (0.53 is the real one)"""
        d = bpy.data.lights.new("sun", "SUN")
        d.energy, d.color, d.angle = power, colour, math.radians(soft)
        self.sun_ob = o = bpy.data.objects.new("sun", d)
        self.coll.objects.link(o)
        self.lights["sun"] = [(d, "energy", power)]
        self.state0["sun"] = {"az": az, "el": el, "power": 1, "colour": list(colour)}
        self.point_sun(az, el)
        return o

    def point_sun(self, az, el):
        self.sun_ob.rotation_euler = (math.radians(90 - el), 0, math.radians(az))
        self.changed |= {(self.sun_ob, "rotation_euler")}
        for g, dist, target, turn in self.gobos:
            a = math.radians(az)
            g.location = (target[0] + math.sin(a) * dist, target[1] - math.cos(a) * dist, target[2] + dist * math.tan(math.radians(el)))
            g.rotation_euler = (0, 0, a + math.radians(turn))
            self.changed |= {(g, "location"), (g, "rotation_euler")}

    def gobo(self, o, dist, target=(0, 0, 0), turn=0.0):
        """an object that only throws a shadow and always stands in front of the sun"""
        o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
        self.gobos.append((o, dist, target, turn))
        if self.sun_ob:
            s = self.state0["sun"]
            self.point_sun(s["az"], s["el"])
        return o

    def window(self, panes=(2, 3), pane=(0.42, 0.40), bar=0.035, post=0.09, sashes=2, dist=2.4, target=(0, 0, 0), around=1.6, turn=0.0, seat=0.0):
        """a real window frame between sun and floor. panes: across and up in each sash; target: the point on the floor the middle of the window shines at"""
        w1, h1 = panes[0] * pane[0] + (panes[0] - 1) * bar, panes[1] * pane[1] + (panes[1] - 1) * bar
        W = sashes * w1 + (sashes - 1) * post
        bars = [(0, h1 / 2 + around / 2 + seat, W + 2 * around, around), (0, -h1 / 2 - around / 2 + seat, W + 2 * around, around)] + [(k * (W / 2 + around / 2), seat, around, h1) for k in (-1, 1)]
        for s in range(sashes):
            x0 = -W / 2 + s * (w1 + post)
            if s:
                bars.append((x0 - post / 2, seat, post, h1))
            bars += [(x0 + k * (pane[0] + bar) - bar / 2, seat, bar, h1) for k in range(1, panes[0])]
            bars += [(x0 + w1 / 2, seat - h1 / 2 + k * (pane[1] + bar) - bar / 2, w1, bar) for k in range(1, panes[1])]
        v, f = [], []
        for x, z, w, h in bars:
            b = len(v)
            v += [(x + i * w / 2, y, z + k * h / 2) for y in (-0.02, 0.02) for i, k in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            f += [[b + i for i in q] for q in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0))]
        return self.gobo(self.mesh("window", v, f, self.mat("window frame", (0.5, 0.5, 0.5), 0.8)), dist, target, turn)

    def leaves(self, n=7, length=0.7, leaf=0.085, spread=0.5, dist=1.6, target=(0, 0, 0), turn=0.0, seed=3):
        """the shadow of a branch outside the picture: n twigs hang from one point, small leaves on both sides"""
        r, v, f = np.random.default_rng(seed), [], []
        for t in range(n):
            a, ln, bend = r.normal(0, spread) + math.pi, length * r.uniform(0.6, 1.1), r.normal(0, 0.7)
            p, y = np.array([r.normal(0, 0.05), length * 0.55]), r.normal(0, 0.06)
            for k in range(18):
                d = np.array([math.sin(a + bend * k / 18), math.cos(a + bend * k / 18)])
                q, o, b = p + d * ln / 18, np.array([d[1], -d[0]]) * 0.0022, len(v)
                v += [(*(z2[0:1]), y, z2[1]) for z2 in (p - o, p + o, q + o, q - o)]
                f.append([b, b + 1, b + 2, b + 3])
                if k > 2:
                    side = 1 if k % 2 else -1
                    e = d * math.cos(0.9) + np.array([d[1], -d[0]]) * side * math.sin(0.9) + r.normal(0, 0.2, 2)
                    w, L, b = np.array([e[1], -e[0]]) * r.uniform(0.3, 1), leaf * r.uniform(0.6, 1.2) * (1 - 0.4 * k / 18), len(v)
                    v += [((p + e * L * u + w * L * s)[0], y, (p + e * L * u + w * L * s)[1]) for u, s in ((0, 0), (0.25, 0.17), (0.6, 0.18), (1, 0), (0.6, -0.18), (0.25, -0.17))]
                    f.append([b + i for i in range(6)])
                p = q
        return self.gobo(self.mesh("leaves", v, f, self.mat("leaf", (0.05, 0.1, 0.03), 0.6)), dist, target, turn)

    def shade(self, name, centre, size):
        """a roof or a pillar outside the picture that stays in its place and only throws its shadow"""
        o = self.box(name, centre, size, self.mat(name, (0.3, 0.3, 0.3)), 0.001)
        o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
        return o

    def lamp(self, name, at, to=(0, 0, 0), size=0.05, watts=8, colour=(1, 0.7, 0.4), group=None, spread=170):
        """a small round light with a direction; it is a group of its own under its name"""
        d = bpy.data.lights.new(name, "AREA")
        d.shape, d.size, d.energy, d.color, d.spread = "DISK", size, watts, colour, math.radians(spread)
        o = bpy.data.objects.new(name, d)
        o.location, o.rotation_euler = at, (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
        self.coll.objects.link(o)
        self.lights.setdefault(group or name, []).append((d, "energy", watts))
        self.state0.setdefault(group or name, 1)
        return o

    def apply(self, state):
        """a number is the strength against the set's own value; the sun, and any lamp, also take {"power", "colour"}, the sun "az", "el", "soft" """
        for g, s in state.items():
            if g not in self.lights:
                raise SystemExit(f"light: this place has no '{g}', only {', '.join(self.lights)}")
            s = s if isinstance(s, dict) else {"power": s}
            for d, prop, base in self.lights[g]:
                if "power" in s:
                    setattr(d, prop, base * s["power"])
                    self.changed.add((d, prop))
                if "colour" in s and hasattr(d, "color"):
                    d.color = s["colour"]
                    self.changed.add((d, "color"))
            if g == "sun":
                if "az" in s or "el" in s:
                    e = self.sun_ob.rotation_euler
                    self.point_sun(s.get("az", math.degrees(e.z)), s.get("el", 90 - math.degrees(e.x)))
                if "soft" in s:
                    self.sun_ob.data.angle = math.radians(s["soft"])

    def key(self, frame):
        """write what apply has changed as keys; between keys the light moves evenly"""
        bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
        for d, prop in self.changed:
            d.keyframe_insert(prop, frame=frame)

    def finish(self):
        self.apply(self.state0)
        bpy.context.view_layer.update()
        return self


# ---------------------------------------------------------------- the three sets
def nursery(P, spec):
    """an old oak floor on a clear winter morning; the basket the blocks came from still stands by the wall"""
    P.sun(64, 17, 9.0, (1.0, 0.76, 0.50), 0.55)
    P.sky((0.17, 0.21, 0.27), 1.0, [(-65, 38, 50, (0.75, 1.0, 1.40)), (170, 60, 50, (0.12, 0.13, 0.15))], (0.07, 0.05, 0.035))
    P.window((2, 4), sashes=3, post=0.16, target=(0.33, 0.68, 0), seat=0.2)
    P.floor(spec.get("floor", "oak"), wear=spec.get("wear", 0.85))
    wall = P.scan("plastered_wall_04", 3.2, 0.12, spec.get("wall", (0.95, 1.12, 1.02)), 1.0, 0.4, mix=False)
    white = P.paint((0.66, 0.65, 0.58), 0.45, 0.5, "skirting")
    P.wall(y=1.75, material=wall)
    for x in (-2.3, 2.3):
        P.wall(x=x, material=wall)
    for c, w, t in (((0, 1.735, 0.07), 4.6, 0), ((-2.285, 0, 0.07), 3.6, 90), ((2.285, 0, 0.07), 3.6, 90)):
        P.backdrop(P.box("skirting", c, (w, 0.022, 0.14), white, 0.006, t))
    # left: the basket, a chair, blocks that missed it
    P.model("wicker_basket_01", (-0.54, 0.86, 0), 24, 0.95, tint=(1.5, 1.25, 1.0), solid=True)
    P.cubes([(x + 0.18, y + 0.06, z, t) for x, y, z, t in ((-0.80, 0.80, 0.045, 20), (-0.735, 0.83, 0.05, 62), (-0.66, 0.79, 0.046, 5), (-0.77, 0.755, 0.075, 40), (-0.70, 0.82, 0.092, 15), (-0.62, 0.85, 0.05, 33), (-0.47, 0.70, U / 2, 28))],
            [None, (0.55, 0.10, 0.06), None, (0.10, 0.20, 0.42), None, (0.62, 0.40, 0.06), None])
    P.model("painted_wooden_chair_01", (-1.22, 1.05, 0), 48, 1.0, tint=(0.42, 0.50, 0.44))
    rug = Nodes("rug")
    k = rug.image(made("rug", rug_map), rug.uv((0.9, 1.4)))
    P.box("rug", (1.35, 0.55, 0.003), (1.4, 0.9, 0.007), rug.done(k, 0.95, rug.bump(k, 1.0), spec=0.15), 0.003, 98)
    # right: a low shelf with books and a wooden elephant that watches
    P.model("painted_wooden_shelves", (0.66, 1.70, 0), 0, 1.0, tint=(1.6, 1.7, 1.7))
    P.books((0.49, 1.52, 0.461), [(0.022, 0.15, 0.20), (0.03, 0.16, 0.22), (0.014, 0.14, 0.18), (0.026, 0.15, 0.21), (0.018, 0.15, 0.19), (0.032, 0.16, 0.215)])
    P.books((0.60, 1.52, 0.738), [(0.028, 0.15, 0.21), (0.02, 0.14, 0.19), (0.016, 0.13, 0.17)], 8, True)
    P.model("rubber_duck_toy", (0.77, 1.51, 0.738), 25, 0.55, tint=(0.8, 0.7, 0.6))
    P.model("carved_wooden_elephant", (0.44, 1.02, 0), 205, 1.1, solid=True)


def veranda(P, spec):
    """an inner veranda in the south of India at noon: cement tiles, lime wash over an oxide dado, a bench wall to sit on"""
    P.sun(48, 52, 4.8, (1.0, 0.90, 0.74), 0.55)
    P.sky((0.34, 0.46, 0.66), 0.55, [(-60, 50, 50, (0.45, 0.65, 1.0)), (150, 10, 45, (0.90, 0.60, 0.34)), (0, 5, 45, (1.15, 0.80, 0.50))], (0.34, 0.23, 0.14))
    P.leaves(11, 1.1, 0.10, 0.75, 1.6, (-0.62, 0.30, 0))
    P.leaves(9, 1.1, 0.10, 0.6, 1.9, (0.85, -0.50, 0), seed=8)
    P.shade("pillar", (0.52, -1.36, 1.2), (0.15, 0.15, 2.4))          # its shadow walks over the floor like the hand of a sundial
    P.shade("roof", (0, 1.9, 2.4), (6, 4.4, 0.1))
    P.floor(spec.get("floor", "tiles"), wear=spec.get("wear", 0.8))
    lime = P.scan("painted_plaster_wall", 2.0, 0.6, spec.get("wall", (1.75, 1.48, 1.10)), 1.0, 1.0)
    oxide = P.paint((0.21, 0.058, 0.036), 0.42, 0.8, "red oxide", 0.5)
    P.wall(y=1.62, material=lime)
    for x in (-2.2, 2.4):
        P.wall(x=x, material=lime)
        P.backdrop(P.box("dado", (x * 0.996, 0, 0.21), (3.6, 0.02, 0.42), oxide, 0.004, 90))
    P.box("bench", (-0.2, 1.42, 0.17), (4.4, 0.44, 0.34), oxide, 0.022)
    # on and before the bench
    P.model("brass_pot_01", (-0.40, 1.42, 0.34), 30, 0.8)
    green, n = P.paint((0.085, 0.175, 0.15), 0.6, 0.9, "old green"), len(P.objs)          # a shuttered window, closed against the noon
    P.sheet("dark behind", (0.895, 1.612, 1.0), 0.84, 0.84, P.mat("dark", (0.012, 0.012, 0.011), 1))
    for x in (0.70, 1.09):
        for k in (-1, 1):
            P.box("stile", (x + k * 0.165, 1.585, 1.00), (0.05, 0.035, 0.80), green)
        for z in (0.63, 1.00, 1.37):
            P.box("rail", (x, 1.585, z), (0.28, 0.034, 0.06), green)
        for z in [*np.arange(0.68, 0.97, 0.034), *np.arange(1.05, 1.34, 0.034)]:
            P.box("slat", (x, 1.588, z), (0.28, 0.006, 0.038), green, 0.001, tilt=(-35, 0))
    for c, s in (((0.895, 1.59, 1.44), (0.92, 0.07, 0.08)), ((0.895, 1.58, 0.565), (0.96, 0.10, 0.05)), ((0.475, 1.59, 1.0), (0.05, 0.07, 0.84)), ((1.315, 1.59, 1.0), (0.05, 0.07, 0.84))):
        P.box("frame", c, s, green, 0.004)
    for o in P.objs[n:]:
        P.backdrop(o)
    steel = Nodes("steel")
    n = steel.split(steel.image(made("wear", wear_map), steel.uv((0.02, 1.2)), True))
    steel = steel.done((0.72, 0.71, 0.69), steel.ramp(n[0], 0.2, 0.8, 0.16, 0.34), steel.bump(n[0], 0.05), metal=1.0)
    cup = [(0, 0.002), (0.0255, 0.002), (0.0275, 0.0), (0.0290, 0.003), (0.0300, 0.012), (0.0335, 0.060), (0.0360, 0.088), (0.0385, 0.0915), (0.0390, 0.0925), (0.0380, 0.0930), (0.0350, 0.0885), (0.0325, 0.060), (0.0290, 0.012), (0.0, 0.006)]
    bowl = [(0, 0.002), (0.030, 0.002), (0.032, 0.0), (0.036, 0.004), (0.046, 0.016), (0.050, 0.038), (0.051, 0.046), (0.060, 0.049), (0.0605, 0.050), (0.050, 0.0478), (0.0485, 0.038), (0.044, 0.018), (0.034, 0.007), (0, 0.005)]
    P.lathe("davara", bowl, (0.36, 0.72, 0), steel)
    P.lathe("tumbler", cup, (0.36, 0.72, 0.0052), steel)
    P.solid((0.36, 0.72, 0.05), (0.055, 0.055, 0.05))
    P.model("wooden_stool_02", (0.80, 1.00, 0), 28, 1.15, solid=True)
    P.model("potted_plant_02", (-0.98, 0.86, 0), 200, 0.75)


def table(P, spec):
    """a walnut table long after midnight: one lamp, the town far behind the window, everything else asleep"""
    at = (0.68, -0.13)
    P.lamp("lamp", (*at, 0.36), (0.02, 0.05, 0.0), 0.10, 13, (1, 0.60, 0.28))
    P.sky((0.060, 0.078, 0.120), 1.0, [(195, 25, 45, (0.06, 0.09, 0.17)), (-70, 30, 50, (0.02, 0.03, 0.055))], (0.012, 0.007, 0.004))
    P.lamp("window light", (-1.0, 3.0, 1.15), (0, 0, 0), 1.5, 150, (1.0, 0.52, 0.42), "dawn")
    P.lamp("morning", (-2.0, -0.6, 1.4), (0, 0, 0), 1.6, 75, (0.88, 0.74, 0.95), "dawn")
    P.state0["dawn"] = 0
    floor = spec.get("floor", "walnut")
    if floor == "walnut":
        P.boards(-1.0, 1.0, -1.4, 0.98, P.board_mat("walnut_veneer_02", 1.0, (0.40, 0.28, 0.21), spec.get("wear", 0.45), 0.34, 0.5, name="walnut"), WALNUT_ROWS, 1.0, "x", True, 0.0001, 0.0005, 0.00004, name="table top", tone=0.13)
    else:
        P.floor(floor, area=(-1, 1, -1.4, 0.98))
    # the lamp itself, seen when the camera looks to the right
    brass, dark = P.mat("old brass", (0.40, 0.27, 0.11), 0.35, 1.0), P.paint((0.035, 0.05, 0.055), 0.35, 0.5, "glaze")
    P.lathe("lamp foot", [(0, 0.022), (0.02, 0.022), (0.075, 0.012), (0.08, 0.004), (0.078, 0.0)][::-1] + [(0.008, 0.03), (0.006, 0.06), (0.006, 0.42), (0, 0.42)], (*at, 0), brass)
    P.backdrop(P.lathe("lamp shade", [(0.150, 0.33), (0.085, 0.50)], (*at, 0), P.emit("shade", (1, 0.50, 0.19), 3.2)))
    # what lies on the far end of the table
    paper = P.mat("paper", (0.60, 0.57, 0.50), 0.85)
    for i in range(9):
        P.box("sheets", (0.36 + P.rng.normal(0, 0.004), 0.80 + P.rng.normal(0, 0.004), 0.0015 + 0.003 * i), (0.21, 0.297, 0.0027), paper, 0.0002, 64 + P.rng.normal(0, 2.5))
    P.tube("pencil", (0.29, 0.74, 0.0312), (0.43, 0.83, 0.0312), 0.0038, P.paint((0.42, 0.10, 0.05), 0.35, 0.4, "pencil"), 6)
    P.lathe("mug", [(0, 0.004), (0.030, 0.003), (0.034, 0.0), (0.039, 0.006), (0.041, 0.03), (0.041, 0.092), (0.0395, 0.095), (0.0378, 0.092), (0.0375, 0.03), (0.034, 0.010), (0, 0.009)], (-0.44, 0.72, 0), dark)
    P.path("mug ear", [(-0.44 - 0.039 - 0.028 * math.sin(a), 0.72 - 0.012 * math.sin(a), 0.050 + 0.029 * math.cos(a)) for a in np.linspace(0.05, math.pi - 0.05, 12)], 0.0052, dark)
    P.lathe("jar", [(0, 0.004), (0.036, 0.0), (0.040, 0.004), (0.040, 0.10), (0.037, 0.10), (0.037, 0.008), (0, 0.008)], (-0.24, 0.86, 0), P.paint((0.20, 0.24, 0.22), 0.4, 0.6, "jar"))
    for i, c in enumerate(((0.50, 0.30, 0.05), (0.42, 0.08, 0.05), (0.08, 0.16, 0.28), (0.12, 0.22, 0.12), (0.45, 0.36, 0.22))):
        a = i * 1.35 + 0.4
        P.tube("pencil", (-0.24 - 0.02 * math.cos(a), 0.86 - 0.02 * math.sin(a), 0.012), (-0.24 + 0.034 * math.cos(a), 0.86 + 0.034 * math.sin(a), 0.165 + 0.012 * (i % 3)), 0.0038, P.paint(c, 0.4, 0.4, "pencil"), 6)
    # the room: a dark wall with a window, the town behind it
    night = P.paint((0.30, 0.27, 0.26), 0.9, 0.3, "room")
    P.wall(y=3.3, material=night, height=4, z=-0.75)
    for x in (-3.0, 3.0):
        P.wall(x=x, material=night, height=4, z=-0.75)
    P.backdrop(P.sheet("door ajar", (2.98, 1.72, 0.55), 0.055, 2.3, P.glow("door ajar", (1.0, 0.50, 0.20), (0.9, 0.42, 0.16), 1.1, "town"), -90))        # someone left a light on in the next room
    P.backdrop(P.box("door", (2.97, 2.17, 0.55), (0.84, 0.04, 2.3), P.paint((0.20, 0.19, 0.17), 0.5, 0.4, "door"), 0.006, 90))
    shelf = P.paint((0.16, 0.13, 0.11), 0.6, 0.4, "shelf")
    P.backdrop(P.box("shelf", (-2.86, 1.75, 0.35), (1.3, 0.26, 0.03), shelf, 0.003, 90))
    n = len(P.objs)
    P.books((-2.86, 1.28, 0.365), [(0.03, 0.17, 0.23), (0.022, 0.15, 0.20), (0.04, 0.18, 0.25), (0.028, 0.16, 0.21), (0.03, 0.17, 0.24), (0.018, 0.14, 0.19), (0.035, 0.17, 0.22)], 90)
    P.books((-2.86, 2.0, 0.365), [(0.035, 0.17, 0.24), (0.028, 0.16, 0.22), (0.03, 0.15, 0.20)], 90, True)
    for o in P.objs[n:]:
        P.backdrop(o)
    x0, x1, z0, z1, y = -1.35, 0.25, 0.10, 1.95, 3.27
    P.backdrop(P.sheet("night sky", ((x0 + x1) / 2, y, (z0 + z1) / 2), x1 - x0, z1 - z0, P.glow("night sky", (0.020, 0.032, 0.062), (0.007, 0.012, 0.030), 1.0, "town")))
    P.backdrop(P.sheet("dawn sky", ((x0 + x1) / 2, y - 0.01, (z0 + z1) / 2), x1 - x0, z1 - z0, P.glow("dawn sky", (1.0, 0.46, 0.30), (0.30, 0.34, 0.62), 1.6, "dawn", True)))
    r = np.random.default_rng(12)
    for k, (c, w, n) in enumerate((((1.0, 0.42, 0.10), 3.5, 17), ((0.55, 0.75, 1.0), 2.5, 9), ((1.0, 0.68, 0.32), 5, 9), ((1.0, 0.08, 0.04), 3, 3), ((0.10, 0.8, 0.45), 1.6, 2))):
        v, f = [], []
        for _ in range(n):
            cx, cz, q, b = r.uniform(x0 + 0.03, x1 - 0.03), z0 + 0.10 + abs(r.normal(0, 0.36)), r.uniform(0.006, 0.013), len(v)
            v += [(cx + q * math.cos(t), y - 0.02, cz + q * math.sin(t)) for t in np.arange(10) * math.pi / 5]
            f.append(range(b, b + 10))
        P.backdrop(P.mesh("town", v, f, P.emit("town", c, w, "town")))
    frame = P.paint((0.05, 0.05, 0.052), 0.5, 0.3, "frame")
    for c, s in (((x0, 0), (0.09, z1 - z0 + 0.09)), ((x1, 0), (0.09, z1 - z0 + 0.09)), (((x0 + x1) / 2, 0), (0.07, z1 - z0)), (((x0 + x1) / 2, z0), (x1 - x0 + 0.2, 0.09)), (((x0 + x1) / 2, z1), (x1 - x0 + 0.1, 0.09)), (((x0 + x1) / 2, 0.98), (x1 - x0, 0.045))):
        P.backdrop(P.box("frame", (c[0], y - 0.05, c[1] or (z0 + z1) / 2), (s[0], 0.06, s[1]), frame, 0.006))


SETS = {"nursery-morning": nursery, "veranda-tiles": veranda, "table-night": table}


def base(name, spec=None):
    """one of the three sets. spec may hold seed, floor, wear, wall (tint), exposure, state"""
    spec = dict(spec or {})
    P = Place(spec.get("seed", 7))
    if name not in SETS:
        raise SystemExit(f"place: no base '{name}'; there are {', '.join(SETS)}")
    SETS[name](P, spec)
    P.look["exposure"] += spec.get("exposure", 0)
    for g, s in spec.get("state", {}).items():
        P.state0[g] = {**P.state0[g], **s} if isinstance(s, dict) and isinstance(P.state0.get(g), dict) else s
    return P.finish()


# ---------------------------------------------------------------- looking at a set
def look(name, out, az=0.0, el=6.0, across=0.42, lens=40.0, f=2.8, **o):
    import time
    bpy.ops.wm.read_factory_settings(use_empty=True)
    t0, sc = time.time(), bpy.context.scene
    P = base(name)
    if o.get("state"):
        P.apply(json.loads(o["state"]))
    if o.get("wood", "1") != "0":
        w, red = P.wood((1.0, 0.92, 0.78)), P.paint((0.50, 0.035, 0.025), 0.4, 0.5, "red")
        for i, (x, y, z, t) in enumerate([(-0.06, 0.02, 0.5, 8), (-0.055, 0.022, 1.5, 3), (-0.063, 0.018, 2.5, 14), (-0.057, 0.02, 3.5, 6), (0.03, -0.03, 0.5, 35), (0.10, 0.05, 0.5, -20), (0.098, 0.055, 1.5, -12), (-0.15, -0.05, 0.5, 60), (0.17, -0.09, 0.5, 15)]):
            P.box("cube", (x, y, z * U), (U, U, U), red if i in (3, 4) else w, 0.002, t)
    W, H = map(int, o.get("size", "360x640").split("x"))
    at = Vector([float(v) for v in o.get("at", "0,0,0.07").split(",")])
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(c)
    sc.camera, c.data.sensor_fit, c.data.sensor_width, c.data.lens = c, "HORIZONTAL", 24, lens
    dist = across * lens / 24
    c.location = at + aim(az, el) * dist
    c.location.z = max(0.012, c.location.z)
    c.rotation_euler = (at - c.location).to_track_quat("-Z", "Y").to_euler()
    c.data.clip_start = 0.01
    c.data.dof.use_dof, c.data.dof.focus_distance, c.data.dof.aperture_fstop = True, dist, f
    r, cy = sc.render, sc.cycles
    r.engine, r.resolution_x, r.resolution_y, r.filepath = "CYCLES", W, H, out
    r.threads_mode, r.threads = "FIXED", int(o.get("threads", 2))
    r.image_settings.file_format, r.image_settings.color_mode, r.filepath = "OPEN_EXR", "RGB", out + ".exr"
    cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = "CPU", int(o.get("samples", 24)), True, 0.03
    cy.use_denoising, cy.denoiser, cy.denoising_input_passes, cy.denoising_prefilter = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL", "FAST"
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces, cy.caustics_reflective, cy.caustics_refractive, cy.sample_clamp_indirect = 4, 3, 2, 0, False, False, 4
    t1 = time.time()
    bpy.ops.render.render(write_still=True)
    from PIL import Image
    import tower_grade as tg
    L = {**tg.LOOK, **P.look}
    L["exposure"] += float(o.get("ev", 0))
    Image.fromarray((tg.grade(tg.read(out + ".exr"), L, 0) * 255).astype("uint8")).save(out)
    ts.pathlib.Path(out + ".exr").unlink()
    print(f"built {t1 - t0:.1f} s, rendered {time.time() - t1:.1f} s, {sum(len(q.data.polygons) for q in P.objs)} faces, solids {len(P.solids)}")


if __name__ == "__main__":
    pos = [a for a in sys.argv[1:] if "=" not in a]
    if len(pos) < 2:
        raise SystemExit(__doc__)
    look(pos[0], str(ts.pathlib.Path(pos[1]).resolve()), *map(float, pos[2:7]), **dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a))
