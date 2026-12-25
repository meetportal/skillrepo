"""A television studio of the seventies, built round a verdict board of five giant flaps. Real metres, floor at zero, board centre at
(0, 0, DROP), everything under one root scaled by K into the board space of tools/flap_core.py."""
import math

import bpy
import numpy as np

import flap_core as fc
import flap_places as fp
from camera import DROP, K

rad = math.radians


class Studio(fp.Set):
    """flap_places.Set with lamp groups, curved shapes and separate moving parts"""

    def __init__(self):
        super().__init__(DROP)
        self.root.scale = (K,) * 3
        self.root.location = (0, 0, -DROP * K)
        self.groups = {}          # name -> list of (set function, full power)
        self.moving = {}
        self.of_mat = {}          # material -> lamp group, so that every object can go to its light group
        self.lamps = []

    # ---- light
    def emit(self, name, color, power, group="house"):
        m = super().emit(name, color, power)
        n = next(x for x in m.node_tree.nodes if x.type == "EMISSION")
        self.groups.setdefault(group, []).append((lambda v, n=n: setattr(n.inputs[1], "default_value", v), power))
        self.of_mat[m.name] = group
        return m

    def glass(self, name, color, power, group, body, rough=0.3, coat=0.0):
        """an emitter that is a visible thing of glass while it is dark"""
        m = self.emit(name, color, power, group)
        nt = m.node_tree
        e, o = next(q for q in nt.nodes if q.type == "EMISSION"), next(q for q in nt.nodes if q.type == "OUTPUT_MATERIAL")
        p, ad = nt.nodes.new("ShaderNodeBsdfPrincipled"), nt.nodes.new("ShaderNodeAddShader")
        p.inputs["Base Color"].default_value, p.inputs["Roughness"].default_value, p.inputs["Coat Weight"].default_value = (*body, 1), rough, coat
        nt.links.new(e.outputs[0], ad.inputs[0]); nt.links.new(p.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], o.inputs[0])
        return m

    def lamp(self, name, at, to, size, power, color, group="house", spread=180, kind="AREA", cone=40, blend=0.5):
        from mathutils import Vector
        d = bpy.data.lights.new(name, kind)
        d.color = color
        if kind == "AREA":
            d.shape, d.size, d.size_y = "RECTANGLE", size[0] * K, size[1] * K
            d.spread = rad(spread)
        else:
            d.spot_size, d.spot_blend, d.shadow_soft_size = rad(cone), blend, size[0] * K
        o = bpy.data.objects.new(name, d)
        a, b = (Vector((p[0] * K, p[1] * K, (p[2] - DROP) * K)) for p in (at, to))
        o.location = a
        o.rotation_euler = (b - a).to_track_quat("-Z", "Y").to_euler()
        o.visible_camera = False
        self.lamps.append((o, group))
        bpy.context.scene.collection.objects.link(o)
        self.groups.setdefault(group, []).append((lambda v, d=d: setattr(d, "energy", v), power * K * K))
        return o

    def light(self, w):
        for g, ls in self.groups.items():
            for f, p in ls:
                f(p * w.get(g, 0.0))

    # ---- materials
    def velvet(self, name, color, sheen=0.8, tex=None):
        m = self.mat(name, color, 0.85, 0, 0.05, 0.2)
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Roughness"].default_value = 0.35
        b.inputs["Sheen Tint"].default_value = (*[min(1, 0.25 + 2.2 * c) for c in color], 1)
        return m

    def coat(self, m, w=0.5, r=0.08):
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Coat Weight"].default_value, b.inputs["Coat Roughness"].default_value = w, r
        return m

    # ---- shapes
    def sweep(self, prof, path, mat, closed=False, smooth=True):
        """prof(i) -> list of points for every step of the path"""
        rings = [prof(p) for p in path]
        n, k = len(rings[0]), len(rings)
        v = [q for r in rings for q in r]
        f = []
        for i in range(k if closed else k - 1):
            a, b = i * n, ((i + 1) % k) * n
            f += [(a + j, b + j, b + (j + 1) % n, a + (j + 1) % n) for j in range(n)]
        if not closed:
            f += [tuple(reversed(range(n))), tuple((k - 1) * n + j for j in range(n))]
        self.add(mat, v, f, smooth)

    def ring(self, c, r0, r1, z0, z1, a0, a1, mat, n=96):
        """a slab between two radii; angles in degrees, 0 = +x, -90 = towards the viewer"""
        def prof(a):
            x, y = math.cos(a), math.sin(a)
            return [(c[0] + r0 * x, c[1] + r0 * y, z0), (c[0] + r1 * x, c[1] + r1 * y, z0), (c[0] + r1 * x, c[1] + r1 * y, z1), (c[0] + r0 * x, c[1] + r0 * y, z1)]
        self.sweep(prof, [rad(a0 + (a1 - a0) * i / n) for i in range(n + 1)], mat, smooth=True)

    def arch(self, r, w, y0, y1, zc, z0, mat, n=72):
        """a flat arch: two posts and a half round, inner radius r, width w, from depth y0 to y1"""
        path = [("p", 1, z0), ("p", 1, zc)] + [("a", rad(180 * i / n), 0) for i in range(1, n)] + [("p", -1, zc), ("p", -1, z0)]

        def prof(p):
            if p[0] == "p":
                return [(p[1] * r, y0, p[2]), (p[1] * (r + w), y0, p[2]), (p[1] * (r + w), y1, p[2]), (p[1] * r, y1, p[2])]
            c, s = math.cos(p[1]), math.sin(p[1])
            return [(r * c, y0, zc + r * s), ((r + w) * c, y0, zc + (r + w) * s), ((r + w) * c, y1, zc + (r + w) * s), (r * c, y1, zc + r * s)]
        self.sweep(prof, path, mat)

    def frame(self, c, hw, hh, w, r, y0, y1, mat, seg=8, ch=0.014):
        """a mitred picture frame with rounded outer corners and chamfered edges; hw, hh: half size of the opening"""
        path = []
        for sx, sz, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            for t in range(seg + 1):
                a = rad(a0 + 90 * t / seg)
                path.append((sx, sz, math.cos(a), math.sin(a)))

        def prof(p):
            sx, sz, x, z = p
            def at(inset, y):
                return (c[0] + sx * (hw + w - r) + (r - inset) * x, y, c[1] + sz * (hh + w - r) + (r - inset) * z)
            i = (c[0] + sx * hw, c[1] + sz * hh)
            return [(i[0], y1, i[1]), (i[0], y0 + ch, i[1]), (i[0] + sx * ch, y0, i[1] + sz * ch), at(ch, y0), at(0, y0 + ch), at(0, y1)]
        self.sweep(prof, path, mat, closed=True)

    def round_box(self, c, s, r, mat, axis="y", seg=6, rot=0.0):
        """a slab with rounded corners in the plane across `axis`, extruded along it; c centre, s full size"""
        i, j, k = {"y": (0, 2, 1), "z": (0, 1, 2), "x": (1, 2, 0)}[axis]
        hw, hh, hd = s[i] / 2, s[j] / 2, s[k] / 2
        rs = r if isinstance(r, (tuple, list)) else (r,) * 4     # corners ++ -+ -- +-
        P = []
        for (sx, sz, a0), q in zip(((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)), rs):
            q = max(q, 1e-4)
            for t in range(seg + 1):
                a = rad(a0 + 90 * t / seg)
                P.append((sx * (hw - q) + q * math.cos(a), sz * (hh - q) + q * math.sin(a)))
        ch = min(0.012, hd * 0.5)
        L = [(-hd, ch), (-hd + ch, 0), (hd - ch, 0), (hd, ch)]
        ca, sa = math.cos(rad(rot)), math.sin(rad(rot))
        v = []
        for d, inset in L:
            for (a, b) in P:
                p = [0, 0, 0]
                p[i], p[j], p[k] = a * (1 - inset / hw), b * (1 - inset / hh), d
                x, y = p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca
                v.append((c[0] + x, c[1] + y, c[2] + p[2]))
        n = len(P)
        f = [(m * n + t, m * n + (t + 1) % n, (m + 1) * n + (t + 1) % n, (m + 1) * n + t) for m in range(3) for t in range(n)]
        f += [tuple(reversed(range(n))), tuple(3 * n + t for t in range(n))]
        self.add(mat, v, f, True)

    def text(self, s, font, size, at, mat, depth=0.03, track=1.0, rot=0.0, group=None, tilt=0.0, bevel=0.0, parent=None):
        cu = bpy.data.curves.new("text", "FONT")
        cu.body, cu.size, cu.extrude, cu.align_x, cu.align_y, cu.space_character = s, size, depth, "CENTER", "CENTER", track
        cu.bevel_depth = bevel
        cu.font = bpy.data.fonts.load(str(fc.CACHE / "fonts" / f"{font}.ttf"), check_existing=True)
        cu.materials.append(mat)
        o = bpy.data.objects.new("text", cu)
        o.location, o.rotation_euler = at, (rad(90 + tilt), 0, rad(rot))
        bpy.context.scene.collection.objects.link(o)
        o.parent = parent or self.root
        self.objs.append(o)
        return o

    def split(self, name, origin=(0, 0, 0)):
        """everything added from here until `join` belongs to one moving object with its own pivot"""
        self._keep, self.parts = self.parts, {}
        self._name, self._org = name, origin

    def join(self):
        e = bpy.data.objects.new(self._name, None)
        bpy.context.scene.collection.objects.link(e)
        e.parent, e.location = self.root, self._org
        for (name, smooth), (mat, v, f) in self.parts.items():
            me = bpy.data.meshes.new(name)
            me.from_pydata([tuple(np.array(p) - self._org) for p in v], [], f)
            me.materials.append(mat)
            if smooth:
                me.shade_smooth()
                me.set_sharp_from_angle(angle=rad(40))
            o = bpy.data.objects.new(self._name + name, me)
            bpy.context.scene.collection.objects.link(o)
            o.parent = e
            self.objs.append(o)
        self.parts = self._keep
        self.moving[self._name] = e
        return e


SC = (0.0, 1.0)       # centre of the round stage
STAGE = 0.44


def build_set(strips=()):
    S = Studio()
    walnut = S.coat(S.scan("american_walnut_veneer", 1.5, (0.50, 0.255, 0.135), 0.7), 0.40, 0.14)
    parquet = S.coat(S.scan("rectangular_parquet", 1.9, (0.80, 0.50, 0.30), 0.62, 0.4), 0.45, 0.10)
    lino = S.scan("linoleum_brown", 3.2, (0.40, 0.34, 0.31), 0.62, 0.5)
    brass = S.mat("brass", (0.78, 0.50, 0.18), 0.22, 1.0, 0.08)
    steel = S.mat("steel", (0.30, 0.30, 0.31), 0.34, 1.0, 0.1)
    black = S.mat("black", (0.016, 0.015, 0.015), 0.46, 0, 0.12)
    grey = S.mat("grey", (0.17, 0.18, 0.17), 0.48, 0, 0.12)
    rubber = S.mat("rubber", (0.012, 0.012, 0.012), 0.75)
    cream = S.coat(S.mat("cream", (0.72, 0.57, 0.36), 0.34, 0, 0.08), 0.3)
    orange = S.coat(S.mat("orange", (0.74, 0.19, 0.025), 0.32, 0, 0.08), 0.4)
    mustard = S.coat(S.mat("mustard", (0.70, 0.39, 0.05), 0.34, 0, 0.08), 0.4)
    brown = S.coat(S.mat("brown", (0.115, 0.038, 0.016), 0.34, 0, 0.08), 0.4)
    carpet = S.scan("dirty_carpet", 1.1, (0.62, 0.17, 0.05), 1.0)
    velvet = S.velvet("velvet", (0.27, 0.012, 0.022))
    seatv = S.velvet("seat", (0.40, 0.055, 0.018), 0.9)
    lining = S.mat("lining", (0.02, 0.008, 0.008), 0.9)
    sx, sy = SC

    # ---- floor of the studio, scuffed linoleum with tape marks and cables
    S.quad([(-16, -20, 0), (16, -20, 0), (16, 12, 0), (-16, 12, 0)], lino)
    tape = S.mat("tape", (0.62, 0.58, 0.48), 0.7)
    for (x, y, r) in ((1.0, -5.0, 12), (-1.7, -4.6, -20), (2.3, -6.4, 40)):
        S.box((x, y, 0.002), (0.32, 0.05, 0.004), tape, r)
        S.box((x, y, 0.0025), (0.05, 0.32, 0.004), tape, r)

    # ---- round stage in two steps, orange carpet on the lower one, bulbs in its riser
    S.ring(SC, 0.01, 4.75, 0.24, STAGE, -200, 20, parquet, 120)
    S.ring(SC, 4.75, 4.83, 0.24, STAGE + 0.012, -200, 20, brass, 120)
    S.ring(SC, 4.70, 5.45, 0.0, 0.22, -200, 20, carpet, 120)
    S.ring(SC, 5.45, 5.52, 0.0, 0.235, -200, 20, brass, 120)
    glow = S.emit("riser", (1.0, 0.60, 0.26), 6.0, "strip_w")
    S.ring(SC, 4.835, 4.845, 0.235, 0.27, -200, 20, glow, 120)

    # ---- five nested arches in the colours of the time, a hidden tube behind each edge in three colours
    zc = DROP + 0.05
    cols = [cream, orange, mustard, brown, orange, brown]
    r, w = 2.02, 0.46
    for i, m in enumerate(cols):
        y0 = 0.95 + 0.34 * i
        rr = r + i * (w + 0.025)
        S.arch(rr, w, y0, y0 + 0.13, zc, STAGE, m)
        S.arch(rr - 0.004, 0.016, y0 - 0.006, y0 + 0.02, zc, STAGE, brass)
    for g, c, p in (("strip_w", (1.0, 0.55, 0.22), 7.0), ("red", (1.0, 0.012, 0.006), 22.0), ("green", (0.26, 1.0, 0.06), 20.0), ("gold", (1.0, 0.62, 0.10), 9.0)):
        e = S.emit("tube_" + g, c, p, g)
        off = {"strip_w": 0, "red": 0.03, "green": 0.06, "gold": 0.09}[g]
        for i in range(len(cols)):
            y0 = 0.95 + 0.34 * i
            rr = r + i * (w + 0.025) + w - 0.09
            S.arch(rr, 0.018, y0 + 0.16 + off, y0 + 0.18 + off, zc, STAGE, e, 60)
    # inside the arches: gold pleats
    pleat = S.velvet("pleat", (0.46, 0.22, 0.045), 0.7)
    n = 420
    X = np.linspace(-2.3, 2.3, n)
    Y = 2.65 + 0.07 * np.sin(X * 2 * math.pi / 0.26 + 0.5 * np.sin(X * 3.1))
    S.add(pleat, [(x, y, z) for z in (STAGE, 6.0) for x, y in zip(X, Y)], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], True)

    # ---- velvet all round
    def curtain(a0, a1, R, z0, z1, mat, seed):
        n = int(abs(a1 - a0) * 9)
        rng = np.random.default_rng(seed)
        ph = np.cumsum(rng.uniform(0.75, 1.25, n)) * 2 * math.pi / 26
        A = np.radians(np.linspace(a0, a1, n))
        rows, V = 7, []
        for k in range(rows):
            q = k / (rows - 1)
            rr = R + (0.16 * (1 - 0.25 * q)) * np.sin(ph) + 0.05 * np.sin(ph * 0.31 + 2 * q)
            V += [(sx + a * math.cos(t), sy + a * math.sin(t), z0 + (z1 - z0) * q) for a, t in zip(rr, A)]
        S.add(mat, V, [(k * n + i, k * n + i + 1, (k + 1) * n + i + 1, (k + 1) * n + i) for k in range(rows - 1) for i in range(n - 1)], True)
    curtain(-32, 62, 6.3, 0.0, 8.6, velvet, 1)
    curtain(118, 212, 6.3, 0.0, 8.6, velvet, 2)
    curtain(55, 125, 6.9, 0.0, 8.6, velvet, 3)
    S.ring(SC, 6.0, 6.7, 7.55, 8.7, -40, 220, S.velvet("pelmet", (0.20, 0.010, 0.016)), 160)
    S.ring(SC, 5.96, 6.0, 7.52, 7.62, -40, 220, brass, 160)

    # ---- the case of the board: walnut and brass with lamps all round (the flaps themselves come from cine.py)
    hw, hh = 5 * 0.3, 0.164 * 3
    zb = DROP
    m0, m1 = 0.10, 0.36
    S.frame((0, zb), hw + m0, hh + m0, m1 - m0, 0.09, -0.26, 0.46, walnut)
    for (cx, cz, a, b) in ((0, hh + m0 / 2, 2 * (hw + m0), m0), (0, -hh - m0 / 2, 2 * (hw + m0), m0), (hw + m0 / 2, 0, m0, 2 * hh), (-hw - m0 / 2, 0, m0, 2 * hh)):
        S.box((cx, 0.08, zb + cz), (a, 0.60, b), black)
    for s in (0.0, 0.012):
        o = hw + m0 + s * 3
        q = hh + m0 + s * 3
        for (cx, cz, a, b) in ((0, q, 2 * o, 0.014), (0, -q, 2 * o, 0.014), (o, 0, 0.014, 2 * q), (-o, 0, 0.014, 2 * q)):
            S.box((cx, -0.262, zb + cz), (a, 0.02, b), brass)
    pos = []
    W, H = hw + (m0 + m1) / 2, hh + (m0 + m1) / 2
    nx, nz = 17, 7
    for i in range(nx):
        pos.append((-W + 2 * W * i / (nx - 1), H))
    for i in range(1, nz):
        pos.append((W, H - 2 * H * i / (nz - 1)))
    for i in range(1, nx):
        pos.append((W - 2 * W * i / (nx - 1), -H))
    for i in range(1, nz - 1):
        pos.append((-W, -H + 2 * H * i / (nz - 1)))
    bulb = [S.emit(f"bulb{k}", (1.0, 0.50, 0.17), 13.0, f"bulb{k}") for k in range(3)]
    for i, (x, z) in enumerate(pos):
        S.tube((x, -0.262, zb + z), (x, -0.285, zb + z), 0.052, brass, 20)
        S.ball((x, -0.312, zb + z), 0.040, bulb[i % 3], 16)
    for x in (-1.1, 1.1):            # two rods up to the grid
        S.tube((x, 0.2, zb + hh + m1), (x, 0.2, 7.4), 0.035, steel, 16)

    # ---- the lit name under the board: letters of milk glass in brass
    bx, bz = 3.25, 2.21
    S.round_box((0, -0.12, bz), (bx, 0.22, 0.50), 0.10, brown)
    S.round_box((0, -0.215, bz), (bx - 0.07, 0.06, 0.43), 0.08, brass)
    S.round_box((0, -0.23, bz), (bx - 0.11, 0.06, 0.39), 0.07, black)
    for x in (-1.2, 1.2):
        S.tube((x, 0.02, bz + 0.25), (x, 0.02, zb - hh - m1), 0.02, brass, 12)
    from PIL import ImageFont
    fnt, size, track = "jost-700", 0.385, 1.06
    f = ImageFont.truetype(str(fc.CACHE / "fonts" / f"{fnt}.ttf"), 1000)
    word = "MAILINFRA.CO"
    adv = [f.getlength(c) / 1000 for c in word]
    upm = 1.0
    try:
        from fontTools.ttLib import TTFont
        t = TTFont(str(fc.CACHE / "fonts" / f"{fnt}.ttf"))
        upm = 1.0
    except Exception:  # noqa: BLE001
        pass
    gap = 0.028
    tot = sum(a * size * upm for a in adv) + gap * (len(word) - 1)
    k = (bx - 0.36) / tot
    x = -tot * k / 2
    S.name = []
    for i, c in enumerate(word):
        a = adv[i] * size * k
        g = S.glass(f"name{i}", (1.0, 0.70, 0.34), 7.0, f"name{i}", (0.105, 0.085, 0.06))
        S.name.append(S.text(c, fnt, size * k, (x + a / 2, -0.278, bz - 0.005), g, 0.014, bevel=0.003))
        x += a + gap * k

    # the same strip carries the claim of the moment, in milk glass that is always lit
    S.strips = {}
    fg = ImageFont.truetype(str(fc.CACHE / "fonts/league-gothic-400.ttf"), 1000)
    lit = S.glass("claim", (1.0, 0.80, 0.52), 4.6, "always", (0.10, 0.08, 0.06))
    for s in {q for q in strips if q}:
        size = min(0.44, 2.92 / (fg.getlength(s) / 1000 * 1.06))
        S.strips[s] = S.text(s, "league-gothic-400", size, (0, -0.264, bz - 0.005), lit, 0.001, 1.05)

    # ---- the applause sign over the board
    tz = 4.56
    S.round_box((0, 0.25, tz), (1.72, 0.26, 0.50), 0.07, grey)
    S.round_box((0, 0.13, tz), (1.60, 0.03, 0.38), 0.05, black)
    tl = S.glass("sign", (1.0, 0.62, 0.20), 8.0, "clap", (0.022, 0.016, 0.012))
    S.clap = [S.text(q, "league-gothic-400", 0.40, (0, 0.108, tz - 0.012), tl, 0.008, 1.07) for q in ("TAALIYAN!", "START KARO")]
    for x in (-0.7, 0.7):
        S.tube((x, 0.25, tz + 0.25), (x, 0.25, 7.4), 0.014, steel, 10)

    # ---- two desks, MYTH and FACT, each with a dome that lights
    for s, word, col, grp in ((-1, "MYTH", (1.0, 0.02, 0.010), "dome_r"), (1, "FACT", (0.10, 1.0, 0.14), "dome_g")):
        cx, cy = s * 0.72, -1.75
        z0 = STAGE
        S.round_box((cx, cy, z0 + 0.46), (0.95, 0.62, 0.92), 0.02, walnut, "x")
        for i in range(12):
            S.box((cx - 0.44 + 0.08 * i, cy - 0.33, z0 + 0.45), (0.036, 0.045, 0.80), walnut)
        S.round_box((cx, cy - 0.02, z0 + 0.955), (1.06, 0.80, 0.07), 0.10, cream, "z")
        S.round_box((cx, cy - 0.375, z0 + 0.52), (0.82, 0.05, 0.38), 0.08, brown)
        S.text(word, "league-gothic-400", 0.36, (cx, cy - 0.405, z0 + 0.515), cream, 0.012, 1.10)
        S.tube((cx, cy, z0 + 0.99), (cx, cy, z0 + 1.05), 0.17, brass, 40, 0.155)
        dome = S.glass("dome" + grp, col, 3.6, grp, [0.30 * c for c in col], 0.12, 1.0)
        v, fc_ = [], []
        for i in range(11):
            a = rad(90 * i / 10)
            for j in range(36):
                b = 2 * math.pi * j / 36
                v.append((cx + 0.140 * math.cos(a) * math.cos(b), cy + 0.140 * math.cos(a) * math.sin(b), z0 + 1.05 + 0.135 * math.sin(a)))
        fc_ = [(i * 36 + j, i * 36 + (j + 1) % 36, (i + 1) * 36 + (j + 1) % 36, (i + 1) * 36 + j) for i in range(10) for j in range(36)]
        S.add(dome, v, fc_, True)
        # a goose neck microphone and a glass of water
        gx = cx + s * 0.36
        pts = [(gx, cy, z0 + 0.99), (gx, cy, z0 + 1.20), (gx, cy + 0.05, z0 + 1.34), (gx, cy + 0.14, z0 + 1.42)]
        S.tube(pts[0], (gx, cy, z0 + 1.02), 0.05, black, 20)
        for a, b in zip(pts, pts[1:]):
            S.tube(a, b, 0.008, steel, 10)
        S.ball((gx, cy + 0.17, z0 + 1.44), 0.036, black, 14)

    # ---- the grid with its lamps
    for y in (-3.6, -1.6, 0.4):
        S.tube((-8, y, 7.4), (8, y, 7.4), 0.03, steel, 12)
    for x in (-3.5, 0, 3.5):
        S.tube((x, -9, 7.5), (x, 3, 7.5), 0.03, steel, 12)
    lens = S.emit("lens", (1.0, 0.80, 0.52), 34, "lens")
    lens_r, lens_g = S.emit("lens_r", (1.0, 0.02, 0.01), 60, "red"), S.emit("lens_g", (0.40, 1.0, 0.16), 30, "green")

    beams = {}

    def beam(p, d, grp):
        """light hanging in the dusty air: a cone that only adds, brightest along its middle and near the lamp"""
        if grp not in beams:
            col = {"lens": (1.0, 0.78, 0.48), "red": (1.0, 0.03, 0.015), "green": (0.45, 1.0, 0.22)}[grp]
            m = S.emit("beam_" + grp, col, {"lens": 0.085, "red": 0.16, "green": 0.10}[grp], grp)
            nt = m.node_tree
            L = nt.links.new
            e, o = next(q for q in nt.nodes if q.type == "EMISSION"), next(q for q in nt.nodes if q.type == "OUTPUT_MATERIAL")
            lw, at, mu, mix, tr = (nt.nodes.new("ShaderNode" + k) for k in ("LayerWeight", "VertexColor", "Math", "MixShader", "BsdfTransparent"))
            lw.inputs[0].default_value = 0.5
            at.layer_name = "fade"
            inv, pw = nt.nodes.new("ShaderNodeMath"), nt.nodes.new("ShaderNodeMath")
            inv.operation, pw.operation, mu.operation = "SUBTRACT", "POWER", "MULTIPLY"
            inv.inputs[0].default_value, pw.inputs[1].default_value = 1.0, 2.2
            L(lw.outputs["Facing"], inv.inputs[1]); L(inv.outputs[0], pw.inputs[0]); L(pw.outputs[0], mu.inputs[0]); L(at.outputs[0], mu.inputs[1])
            ad, scale = nt.nodes.new("ShaderNodeAddShader"), nt.nodes.new("ShaderNodeVectorMath")
            scale.operation = "SCALE"
            scale.inputs[0].default_value = col
            L(mu.outputs[0], scale.inputs["Scale"]); L(scale.outputs[0], e.inputs[0])
            L(e.outputs[0], ad.inputs[0]); L(tr.outputs[0], ad.inputs[1]); L(ad.outputs[0], o.inputs[0])
            beams[grp] = [m, [], [], []]
        b = beams[grp]
        u = np.cross(d, [0, 0, 1.0]); u /= np.linalg.norm(u)
        v = np.cross(u, d)
        n, k0, rows = 40, len(b[1]), 9
        for i in range(rows):
            q = i / (rows - 1)
            for j in range(n):
                a = 2 * math.pi * j / n
                b[1].append(tuple(np.array(p) + d * 5.2 * q + (u * math.cos(a) + v * math.sin(a)) * (0.15 + 1.05 * q)))
                b[3].append((1 - q) ** 2.0 * min(1, 0.35 + q * 6))
        b[2] += [(k0 + i * n + j, k0 + i * n + (j + 1) % n, k0 + (i + 1) * n + (j + 1) % n, k0 + (i + 1) * n + j) for i in range(rows - 1) for j in range(n)]

    def fresnel(p, to, glass, size=1.0):
        d = np.array(to, float) - np.array(p, float)
        d /= np.linalg.norm(d)
        u = np.cross(d, [0, 0, 1.0]); u /= np.linalg.norm(u)
        v = np.cross(u, d)
        P = lambda a, b, c: np.array(p) + size * (u * a + v * b + d * c)  # noqa: E731
        S.tube(P(0, 0, -0.20), P(0, 0, 0.12), 0.15 * size, black, 28)
        S.tube(P(0, 0, 0.10), P(0, 0, 0.17), 0.175 * size, grey, 28)
        S.tube(P(0, 0, 0.172), P(0, 0, 0.180), 0.135 * size, glass, 28)
        beam(P(0, 0, 0.20), d, S.of_mat[glass.name])
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):           # barn doors
            q = [P(a * 0.17 - b * 0.13, b * 0.17 - a * 0.13, 0.17), P(a * 0.17 + b * 0.13, b * 0.17 + a * 0.13, 0.17),
                 P(a * 0.30 + b * 0.19, b * 0.30 + a * 0.19, 0.36), P(a * 0.30 - b * 0.19, b * 0.30 - a * 0.19, 0.36)]
            S.add(black, [*q, *[x + 0.004 * d for x in q]], [(0, 1, 2, 3), (7, 6, 5, 4)])
        for a in (-1, 1):                                          # yoke
            S.tube(P(a * 0.19, 0, 0), tuple(np.array(p) + [u[0] * a * 0.19 * size, u[1] * a * 0.19 * size, 0.30 * size]), 0.012, steel, 8)
        S.tube(tuple(np.array(p) + [-u[0] * 0.19 * size, -u[1] * 0.19 * size, 0.30 * size]), tuple(np.array(p) + [u[0] * 0.19 * size, u[1] * 0.19 * size, 0.30 * size]), 0.012, steel, 8)
        S.tube(tuple(np.array(p) + [0, 0, 0.30 * size]), (p[0], p[1], 7.42), 0.016, steel, 8)
    for i, (x, y, z, g) in enumerate(((-3.3, -1.6, 6.7, lens), (-2.35, -1.6, 6.9, lens_r), (-1.35, -1.6, 6.75, lens), (1.35, -1.6, 6.75, lens), (2.35, -1.6, 6.9, lens_g), (3.3, -1.6, 6.7, lens),
                                      (-2.6, 0.4, 6.85, lens_r), (2.6, 0.4, 6.85, lens_g), (0.45, 0.4, 7.0, lens), (-0.6, 0.4, 7.0, lens_r))):
        S.tube((x, y, 7.4), (x, y, 7.42), 0.05, steel, 10)
        fresnel((x, y, z), (x * 0.25, -3.2 if i < 6 else -4.0, 1.4), g, 1.15)
    fresnel((-3.9, -3.6, 6.6), (0, 0, 3.2), lens, 1.35)
    fresnel((3.9, -3.6, 6.6), (0, 0, 3.2), lens, 1.35)

    for grp, (m, v, f, c) in beams.items():
        me = bpy.data.meshes.new("beam")
        me.from_pydata(v, [], f)
        me.materials.append(m)
        me.shade_smooth()
        a = me.color_attributes.new("fade", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.repeat(np.array(c, np.float32)[:, None], 4, 1).ravel())
        o = bpy.data.objects.new("beam_" + grp, me)
        bpy.context.scene.collection.objects.link(o)
        o.parent = S.root
        o.visible_diffuse = o.visible_glossy = o.visible_shadow = False
        S.objs.append(o)

    # ---- the television camera on its pedestal
    S.split("tvcam", (2.75, -5.4, 0))
    ox, oy = 2.75, -5.4
    S.tube((ox, oy, 0.10), (ox, oy, 0.17), 0.48, grey, 40)
    for a in (90, 210, 330):
        x, y = ox + 0.42 * math.cos(rad(a)), oy + 0.42 * math.sin(rad(a))
        S.tube((x - 0.03, y, 0.09), (x + 0.03, y, 0.09), 0.09, rubber, 22)
    S.tube((ox, oy, 0.17), (ox, oy, 0.95), 0.13, grey, 32)
    S.tube((ox, oy, 0.95), (ox, oy, 1.42), 0.075, steel, 28)
    for i in range(40):                                            # steering ring
        a, b = 2 * math.pi * i / 40, 2 * math.pi * (i + 1) / 40
        S.tube((ox + 0.36 * math.cos(a), oy + 0.36 * math.sin(a), 0.98), (ox + 0.36 * math.cos(b), oy + 0.36 * math.sin(b), 0.98), 0.016, black, 8)
    S.box((ox, oy, 1.46), (0.34, 0.44, 0.09), black)
    # body: long axis along y, the lens towards the stage
    S.round_box((ox, oy, 1.74), (0.42, 1.02, 0.46), 0.07, cream, "y")
    S.round_box((ox, oy, 1.74), (0.435, 0.62, 0.30), 0.03, grey, "y")
    S.round_box((ox, oy + 0.52, 1.74), (0.36, 0.06, 0.38), 0.06, black, "y")
    S.tube((ox, oy + 0.54, 1.72), (ox, oy + 0.94, 1.72), 0.115, black, 36)
    S.tube((ox, oy + 0.94, 1.72), (ox, oy + 1.14, 1.72), 0.13, black, 36, 0.165)
    S.round_box((ox, oy - 0.42, 2.10), (0.30, 0.34, 0.25), 0.04, black, "y")          # view finder with its hood
    S.round_box((ox, oy - 0.66, 2.10), (0.34, 0.18, 0.29), 0.04, black, "y")
    S.quad([(ox - 0.12, oy - 0.752, 2.02), (ox + 0.12, oy - 0.752, 2.02), (ox + 0.12, oy - 0.752, 2.18), (ox - 0.12, oy - 0.752, 2.18)], S.emit("finder", (0.45, 0.62, 0.70), 0.30, "always"))
    fw = S.emit("finderw", (0.8, 0.9, 1.0), 1.5, "always")
    for a, b, u, v in ((0, 0.035, 0.150, 0.045), (0, -0.045, 0.10, 0.006), (-0.095, 0.06, 0.004, 0.02), (0.095, 0.06, 0.004, 0.02), (-0.095, -0.06, 0.004, 0.02), (0.095, -0.06, 0.004, 0.02)):
        S.box((ox + a, oy - 0.754, 2.10 + b), (u, 0.002, v), fw)
    tally = S.emit("tally", (1.0, 0.03, 0.015), 26, "always")
    S.tube((ox, oy - 0.10, 1.97), (ox, oy - 0.10, 2.04), 0.045, tally, 18)
    S.ball((ox, oy - 0.10, 2.04), 0.045, tally, 14)
    S.box((ox, oy - 0.515, 1.90), (0.05, 0.02, 0.05), tally)
    for s in (-1, 1):                                              # two pan handles
        S.tube((ox + s * 0.15, oy - 0.2, 1.50), (ox + s * 0.34, oy - 0.95, 1.34), 0.014, steel, 10)
        S.tube((ox + s * 0.30, oy - 0.80, 1.372), (ox + s * 0.34, oy - 0.95, 1.34), 0.024, rubber, 12)
    o = S.join()
    o.rotation_euler = (0, 0, rad(24))
    # its cable over the floor
    pts = [(2.75 + 0.9 * math.sin(t * 2.2) * t, -5.4 - 3.2 * t - 0.4 * math.sin(3.1 * t), 0.022) for t in np.linspace(0, 1.8, 40)]
    for a, b in zip(pts, pts[1:]):
        S.tube(a, b, 0.022, rubber, 10)
    pts = [(-6 + 9 * t, -4.4 + 0.5 * math.sin(5 * t) + 0.8 * t, 0.016) for t in np.linspace(0, 1, 50)]
    for a, b in zip(pts, pts[1:]):
        S.tube(a, b, 0.015, rubber, 8)

    # ---- the boom: a long pole from the left with a foam microphone; its pivot is far outside the picture
    piv = (-6.2, -4.2, 3.6)
    S.split("boom", piv)
    tip = (-0.75, -1.35, 4.75)
    a, b = np.array(piv), np.array(tip)
    S.tube(piv, tuple(a + (b - a) * 0.55), 0.034, steel, 20)
    S.tube(tuple(a + (b - a) * 0.52), tuple(a + (b - a) * 0.57), 0.042, black, 20)
    S.tube(tuple(a + (b - a) * 0.55), tip, 0.023, steel, 18)
    S.join()
    S.split("mic", tip)
    foam = S.velvet("foam", (0.80, 0.20, 0.015), 0.5)
    S.tube((tip[0], tip[1], tip[2]), (tip[0], tip[1], tip[2] - 0.10), 0.012, steel, 10)
    S.box((tip[0], tip[1], tip[2] - 0.10), (0.05, 0.16, 0.02), black)
    ax = np.array([0.42, 0.55, -0.42]); ax /= np.linalg.norm(ax)
    c = np.array(tip) + [0.02, 0.02, -0.17]
    S.tube(tuple(c - ax * 0.20), tuple(c + ax * 0.22), 0.098, foam, 28)
    S.ball(tuple(c + ax * 0.22), 0.098, foam, 24)
    S.ball(tuple(c - ax * 0.20), 0.098, foam, 24)
    S.tube(tuple(c - ax * 0.28), tuple(c - ax * 0.42), 0.022, black, 12)
    m = S.join()
    m.parent = S.moving["boom"]
    m.location = tuple(b - a)
    S.boom = (np.array(piv), np.array(tip))

    # ---- empty velvet seats, three rows, seen from behind
    def seat(x, y, z, own=False):
        S.round_box((x, y, z + 0.70), (0.60, 0.13, 0.78), (0.20, 0.20, 0.04, 0.04), seatv)
        S.round_box((x, y - 0.072, z + 0.62), (0.56, 0.02, 0.60), (0.18, 0.18, 0.04, 0.04), walnut)
        if not own:                            # folded up, nobody sits here
            S.round_box((x, y + 0.13, z + 0.62), (0.54, 0.10, 0.46), 0.09, seatv)
        S.box((x - 0.325, y + 0.18, z + 0.66), (0.055, 0.50, 0.05), walnut)
        S.box((x - 0.325, y + 0.10, z + 0.33), (0.045, 0.22, 0.66), black)
    for k, (y, z) in enumerate(((-7.7, 0.0), (-8.75, 0.22), (-9.8, 0.44))):
        n = 13
        for i in range(n):
            x = (i - (n - 1) / 2) * 0.67 + (0.33 if k % 2 else 0)
            own = k == 0 and i == 6
            seat(x, y + 0.012 * x * x, z, own)
            if own:
                S.split("cushion", (x, y + 0.10, z + 0.44))
                S.round_box((x, y + 0.34, z + 0.44), (0.54, 0.46, 0.11), 0.09, seatv, "z")
                S.join()
        if z:
            S.box((0, y - 0.1, z / 2), (12, 1.05, z), lining)
    S.quad([(-9, -15.3, 0.004), (9, -15.3, 0.004), (9, -7.0, 0.004), (-9, -7.0, 0.004)], S.scan("dirty_carpet", 1.4, (0.16, 0.05, 0.03), 1.0))

    # ---- a card on a stick that somebody pushes up from below
    kx, ky = 0.0, -4.02
    S.split("card", (kx, ky, 0))
    paper = S.mat("cardpaper", (0.80, 0.74, 0.62), 0.6)
    S.round_box((kx, ky, 1.42), (2.16, 0.035, 0.92), 0.05, paper)
    S.tube((kx, ky + 0.045, -1.6), (kx, ky + 0.045, 1.7), 0.028, S.scan("teak_veneer", 1.0, (0.8, 0.7, 0.6)), 14)
    e = S.join()
    ink = S.mat("marker", (0.012, 0.010, 0.014), 0.5)
    redink = S.mat("markerred", (0.62, 0.020, 0.012), 0.5)
    S.text("PAISE TAB,", "kalam-700", 0.47, (0, -0.022, 1.62), redink, 0.001, 1.0, parent=e)
    S.text("JAB KAAM KARE", "kalam-700", 0.365, (0, -0.022, 1.21), ink, 0.001, 1.0, parent=e)

    # ---- letters that fall from the grid
    env = S.mat("envelope", (0.80, 0.72, 0.58), 0.6)
    seam = S.mat("seam", (0.42, 0.36, 0.27), 0.7)
    seal = S.mat("seal", (0.10, 0.42, 0.06), 0.4)
    w, h, t = 0.21, 0.14, 0.006
    me = bpy.data.meshes.new("env")
    q = 0.004
    V = [(-w, -t, -h), (w, -t, -h), (w, -t, h), (-w, -t, h), (-w, t, -h), (w, t, -h), (w, t, h), (-w, t, h)]
    F = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    M = [0] * 6
    for (a, b) in (((-w, h), (0, -0.02)), ((w, h), (0, -0.02)), ((-w, -h), (-0.05, 0.02)), ((w, -h), (0.05, 0.02))):
        d = np.array(b) - np.array(a); d = d / np.linalg.norm(d) * q; k = len(V)
        nx, nz = -d[1], d[0]
        V += [(a[0] + nx, -t - 0.0015, a[1] + nz), (a[0] - nx, -t - 0.0015, a[1] - nz), (b[0] - nx, -t - 0.0015, b[1] - nz), (b[0] + nx, -t - 0.0015, b[1] + nz)]
        F.append((k, k + 1, k + 2, k + 3)); M.append(1)
    k = len(V)
    V += [(0.030 * math.cos(2 * math.pi * i / 20), -t - 0.003, -0.02 + 0.030 * math.sin(2 * math.pi * i / 20)) for i in range(20)]
    F.append(tuple(range(k, k + 20))); M.append(2)
    me.from_pydata(V, [], F)
    for m in (env, seam, seal):
        me.materials.append(m)
    me.polygons.foreach_set("material_index", M)
    S.env = []
    for i in range(150):
        o = bpy.data.objects.new(f"env{i}", me)
        bpy.context.scene.collection.objects.link(o)
        o.parent, o.hide_render = S.root, True
        S.env.append(o)

    panel = S.scan("teak_veneer", 2.2, (0.34, 0.17, 0.09), 0.8)
    S.box((0, -15.4, 3.4), (22, 0.2, 6.8), panel)
    for x in np.arange(-10.5, 10.6, 0.5):
        S.box((x, -15.27, 3.4), (0.10, 0.08, 6.8), panel)
    for x in np.arange(-6.9, 7.0, 2.3):             # wall lamps, each with its own pool of light
        S.tube((x, -15.18, 3.0), (x, -15.02, 3.0), 0.05, brass, 16)
        S.tube((x, -14.98, 2.86), (x, -14.98, 3.16), 0.085, S.emit(f"sconce{x:.1f}", (1.0, 0.55, 0.22), 9, "always"), 20, 0.13)
        S.lamp(f"pool{x:.1f}", (x, -14.80, 3.05), (x, -15.3, 4.4), (0.2, 0.2), 26, (1.0, 0.52, 0.22), "always")
        S.lamp(f"poold{x:.1f}", (x, -14.80, 2.95), (x, -15.3, 1.6), (0.2, 0.2), 16, (1.0, 0.52, 0.22), "always")
    # the dark behind everything
    dark = S.mat("dark", (0.012, 0.010, 0.010), 0.9)
    S.box((0, 9.6, 4.5), (34, 0.2, 9), dark)
    S.box((-11, -5, 4.5), (0.2, 32, 9), dark)
    S.box((11, -5, 4.5), (0.2, 32, 9), dark)
    S.box((0, -4, 9.0), (34, 32, 0.2), dark)

    # ---- lamps that light: warm key from the left, a fill, a rim, and the verdict colours
    S.lamp("key", (-3.4, -4.6, 6.2), (0, 0, 3.0), (0.8, 0.8), 1700, (1.0, 0.80, 0.56), "key", 100)
    S.lamp("fill", (4.2, -6.0, 4.6), (0, 0, 3.0), (2.0, 2.0), 330, (1.0, 0.62, 0.36), "key", 120)
    S.lamp("stagewash", (0, -3.8, 7.1), (0, -0.4, 0.5), (3.0, 0.7), 900, (1.0, 0.72, 0.45), "house", 110)
    S.lamp("side_l", (-4.6, -1.0, 6.8), (-2.4, 1.6, 2.5), (0.6, 0.6), 700, (1.0, 0.66, 0.38), "house", 90)
    S.lamp("side_r", (4.6, -1.0, 6.8), (2.4, 1.6, 2.5), (0.6, 0.6), 700, (1.0, 0.66, 0.38), "house", 90)
    S.lamp("seats", (0, -5.0, 7.0), (0, -8.9, 0.8), (4.0, 0.5), 620, (1.0, 0.60, 0.34), "house", 120)
    S.lamp("cardlight", (1.2, -8.8, 5.2), (0, -4.0, 1.4), (0.5, 0.5), 420, (1.0, 0.86, 0.66), "card", spread=40)
    S.lamp("red_f", (-3.2, -4.4, 6.6), (0, 0, 2.6), (1.0, 1.0), 2300, (1.0, 0.015, 0.008), "red", 130)
    S.lamp("red_t", (2.6, -2.0, 7.0), (0, 0.5, 0.5), (2.0, 0.8), 2400, (1.0, 0.02, 0.010), "red", 130)
    S.lamp("red_s", (0, -5.2, 7.0), (0, -9.4, 0.8), (4.0, 0.5), 900, (1.0, 0.015, 0.008), "red", 130)
    S.lamp("gold_f", (3.0, -4.4, 6.6), (0, 0, 2.6), (1.0, 1.0), 1500, (1.0, 0.72, 0.26), "gold", 130)
    S.lamp("green_t", (-2.6, -2.0, 7.0), (0, 0.5, 0.5), (2.0, 0.8), 2600, (0.36, 1.0, 0.14), "green", 130)
    S.lamp("green_l", (-4.8, 0.0, 5.5), (0, 1.6, 3.0), (0.8, 0.8), 2400, (0.26, 1.0, 0.10), "green", 120)
    S.lamp("gold_s", (0, -5.2, 7.0), (0, -9.4, 0.8), (4.0, 0.5), 700, (1.0, 0.68, 0.30), "gold", 130)
    return S
