"""An old station hall after midnight, for reel 163: a tall arched window with rain on it, iron columns, teal tiles, hanging tubes of which
one is failing, a ticket counter with the only warm lamp, a worn wet floor. Real metres, floor z = 0, the board looks towards negative y.
Light layers: house (all tubes), tube (the failing one), desk (ticket counter), sky (night behind the glass), dawn (first light)."""
import inspect
import math

import bpy
import numpy as np

import flap_core as fc
import flap_places as fp

END = 15.0           # the wall with the arched window
HALF = 7.6           # half width of the hall
SILL, SPRING, RAD = 2.7, 7.3, 4.3


def wet(m):
    """rain carried in on many shoes: puddles in the hollows of the slabs, damp round them, a worn lighter path down the middle"""
    nt = m.node_tree
    L = nt.links.new
    b = nt.nodes["Principled BSDF"]
    col, rough, nor = (b.inputs[k].links[0].from_socket for k in ("Base Color", "Roughness", "Normal"))
    c = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]

    def noise(scale, detail, stretch=(1, 1, 1), dist=0.0):
        mp, n = nt.nodes.new("ShaderNodeMapping"), nt.nodes.new("ShaderNodeTexNoise")
        mp.inputs["Scale"].default_value = stretch
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value, n.inputs["Distortion"].default_value = scale, detail, dist
        L(c, mp.inputs[0])
        L(mp.outputs[0], n.inputs["Vector"])
        return n.outputs[0]

    def rng(sock, a, e, lo, hi):
        r = nt.nodes.new("ShaderNodeMapRange")
        r.interpolation_type = "SMOOTHSTEP"
        for k, v in (("From Min", a), ("From Max", e), ("To Min", lo), ("To Max", hi)):
            r.inputs[k].default_value = v
        L(sock, r.inputs["Value"])
        return r.outputs[0]

    def mix(f, a, e):
        x = nt.nodes.new("ShaderNodeMix")
        L(f, x.inputs["Factor"])
        for k, v in (("A", a), ("B", e)):
            L(v, x.inputs[k]) if hasattr(v, "node") else setattr(x.inputs[k], "default_value", v)
        return x.outputs["Result"]
    n = noise(0.55, 5, (1.0, 0.75, 1), 0.5)
    pool, damp = rng(n, 0.525, 0.545, 0, 1), rng(n, 0.44, 0.54, 0, 1)
    stain = rng(noise(0.23, 6), 0.35, 0.68, 0.45, 1.25)
    dark = nt.nodes.new("ShaderNodeVectorMath")
    dark.operation = "SCALE"
    L(col, dark.inputs[0])
    k = nt.nodes.new("ShaderNodeMath")
    k.operation = "MULTIPLY"
    L(stain, k.inputs[0])
    L(rng(damp, 0, 1, 1.0, 0.42), k.inputs[1])
    L(k.outputs[0], dark.inputs["Scale"])
    L(dark.outputs[0], b.inputs["Base Color"])
    L(mix(pool, mix(damp, rough, 0.22), 0.025), b.inputs["Roughness"])
    bump = nor.node
    L(rng(pool, 0, 1, 0.24, 0.0), bump.inputs["Strength"])
    return m


def build(spec, tools):
    P = spec["theme"]["hall"].get("place", {})
    S = fp.Set(P.get("drop", 4.0))
    grouped = "group" in inspect.signature(S.emit).parameters

    def emit(name, color, power, group):
        return S.emit(name, color, power, group=group) if grouped else S.emit(name, color, power * P.get("off", {}).get(group, 1.0))

    def surface(tex, size, tint, wear=0.5, wet=0.0, **k):
        if hasattr(S, "surface"):
            return S.surface(tex, size, wear=wear, wet=wet, tint=tint)
        return S.scan(tex, size, tint, **k)

    floor = wet(S.scan("concrete_floor_worn_001", 3.4, (0.50, 0.58, 0.60), 0.62, 0.6))
    plaster = surface("painted_plaster_wall", 2.6, (0.34, 0.46, 0.46), 0.7)
    tile = S.mat("tile", (0.012, 0.075, 0.078), 0.20, 0, 0.12, 0.6)
    grout = S.mat("grout", (0.010, 0.022, 0.023), 0.8)
    iron = S.mat("iron", (0.018, 0.040, 0.043), 0.42, 0.0, 0.14)
    wood = S.scan("american_walnut_veneer", 1.3, (0.60, 0.48, 0.38), 0.8)
    dark = S.mat("dark", (0.010, 0.012, 0.013), 0.6)
    brass = S.mat("brass", (0.50, 0.33, 0.13), 0.30, 1.0, 0.1)
    enamel = S.mat("enamel", (0.35, 0.40, 0.38), 0.35, 0, 0.1)
    Y0, Y1 = -24.0, END
    ym, yl = (Y0 + Y1) / 2, Y1 - Y0

    # floor with stone slabs, a darker border strip
    S.quad([(-HALF, Y0, 0), (HALF, Y0, 0), (HALF, Y1, 0), (-HALF, Y1, 0)], floor)
    for x in np.arange(-6.6, 6.7, 1.1):
        S.box((x, ym, 0.0006), (0.012, yl, 0.0012), grout)
    for i, y in enumerate(np.arange(Y0, Y1, 1.1)):
        S.box((0, y, 0.0006), (2 * HALF, 0.012, 0.0012), grout)

    # end wall with the arched window
    def arch(x):
        return SPRING + math.sqrt(max(0.0, RAD * RAD - x * x))
    top = 15.0
    S.box((-(HALF + RAD) / 2, Y1 + 0.3, top / 2), (HALF - RAD, 0.6, top), plaster)
    S.box(((HALF + RAD) / 2, Y1 + 0.3, top / 2), (HALF - RAD, 0.6, top), plaster)
    S.box((0, Y1 + 0.3, SILL / 2), (2 * RAD, 0.6, SILL), tile)
    n = 44
    xs = [-RAD * math.cos(math.pi * i / n) for i in range(n + 1)]
    for a, b in zip(xs, xs[1:]):
        za, zb = arch(a), arch(b)
        S.quad([(a, Y1, za), (b, Y1, zb), (b, Y1, top), (a, Y1, top)], plaster)
        S.quad([(a, Y1, za), (a, Y1 + 0.6, za), (b, Y1 + 0.6, zb), (b, Y1, zb)], plaster)
    for r, w, d in ((RAD + 0.32, 0.17, 0.10), (RAD + 0.05, 0.13, 0.16)):      # mouldings round the arch
        pts = [(r * math.cos(math.pi * i / 40), Y1 - 0.03, SPRING + r * math.sin(math.pi * i / 40)) for i in range(41)]
        for p, q in zip(pts, pts[1:]):
            S.tube(p, q, w / 2 + 0.02, enamel if d < 0.12 else iron, 10)
        for s in (-1, 1):
            S.box((s * r, Y1 - 0.03, (SILL + SPRING) / 2), (w, d, SPRING - SILL), enamel if d < 0.12 else iron)
    S.box((0, Y1 - 0.12, SILL), (2 * RAD + 0.9, 0.5, 0.16), enamel)
    # glazing bars
    for x in np.arange(-RAD + 0.86, RAD - 0.3, 0.86):
        S.box((x, Y1 + 0.25, (SILL + arch(x)) / 2), (0.055, 0.09, arch(x) - SILL), iron)
    for z in np.arange(SILL + 0.95, SPRING + 0.1, 0.92):
        S.box((0, Y1 + 0.25, z), (2 * RAD, 0.09, 0.05), iron)
    S.box((0, Y1 + 0.2, SPRING), (2 * RAD, 0.18, 0.16), iron)
    for r in (1.5, 2.9):
        pts = [(r * math.cos(math.pi * i / 30), Y1 + 0.25, SPRING + r * math.sin(math.pi * i / 30)) for i in range(31)]
        for p, q in zip(pts, pts[1:]):
            S.tube(p, q, 0.028, iron, 8)

    # behind the glass: two pictures of the same sky, one for the night, one for first light; drops and runs on the panes
    def glass(name, low, high, power, group, y):
        m = emit(name, low, power, group)
        nt = m.node_tree
        L = nt.links.new
        e = next(x for x in nt.nodes if x.type == "EMISSION")
        c = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        L(c, sep.inputs[0])
        g = nt.nodes.new("ShaderNodeMapRange")
        g.inputs["From Min"].default_value, g.inputs["From Max"].default_value = SILL, SPRING + RAD * 0.8
        L(sep.outputs["Z"], g.inputs["Value"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs["A"].default_value, mix.inputs["B"].default_value = (*low, 1), (*high, 1)
        L(g.outputs[0], mix.inputs["Factor"])
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (3.2, 1.0, 0.42)         # runs: long in z
        L(c, mp.inputs[0])
        runs = nt.nodes.new("ShaderNodeTexNoise")
        runs.inputs["Scale"].default_value, runs.inputs["Detail"].default_value, runs.inputs["Distortion"].default_value = 1.6, 6, 0.9
        L(mp.outputs[0], runs.inputs["Vector"])
        drops = nt.nodes.new("ShaderNodeTexVoronoi")
        drops.inputs["Scale"].default_value = 17
        L(c, drops.inputs["Vector"])
        cloud = nt.nodes.new("ShaderNodeTexNoise")
        cloud.inputs["Scale"].default_value, cloud.inputs["Detail"].default_value = 0.45, 3
        L(c, cloud.inputs["Vector"])

        def rng(sock, a, b, lo, hi):
            r = nt.nodes.new("ShaderNodeMapRange")
            for k, v in (("From Min", a), ("From Max", b), ("To Min", lo), ("To Max", hi)):
                r.inputs[k].default_value = v
            L(sock, r.inputs["Value"])
            return r.outputs[0]

        def mul(a, b):
            q = nt.nodes.new("ShaderNodeMath")
            q.operation = "MULTIPLY"
            L(a, q.inputs[0])
            L(b, q.inputs[1])
            return q.outputs[0]
        k = mul(mul(rng(runs.outputs[0], 0.35, 0.65, 0.45, 1.35), rng(drops.outputs["Distance"], 0.05, 0.45, 1.5, 0.8)), rng(cloud.outputs[0], 0.3, 0.7, 0.45, 1.4))
        q = nt.nodes.new("ShaderNodeMath")
        q.operation = "MULTIPLY"
        q.inputs[1].default_value = power
        L(k, q.inputs[0])
        L(q.outputs[0], e.inputs[1])
        L(mix.outputs["Result"], e.inputs[0])
        S.quad([(-RAD - 0.2, y, SILL - 0.1), (RAD + 0.2, y, SILL - 0.1), (RAD + 0.2, y, SPRING + RAD + 0.2), (-RAD - 0.2, y, SPRING + RAD + 0.2)], m)
    if P.get("time", "night") == "both" or grouped:
        glass("sky", (0.10, 0.42, 0.46), (0.02, 0.10, 0.14), P.get("sky", 0.55), "sky", Y1 + 0.52)
        # the second sheet only adds light, so both can be mixed later
        glass("dawn", (1.0, 0.50, 0.20), (0.62, 0.55, 0.52), P.get("dawn", 3.0), "dawn", Y1 + 0.50)
        m = bpy.data.materials["dawn"]
        nt = m.node_tree
        tr, ad = nt.nodes.new("ShaderNodeBsdfTransparent"), nt.nodes.new("ShaderNodeAddShader")
        e = next(x for x in nt.nodes if x.type == "EMISSION")
        o = next(x for x in nt.nodes if x.type == "OUTPUT_MATERIAL")
        nt.links.new(e.outputs[0], ad.inputs[0])
        nt.links.new(tr.outputs[0], ad.inputs[1])
        nt.links.new(ad.outputs[0], o.inputs[0])
    elif P.get("time", "night") == "night":
        glass("sky", (0.10, 0.42, 0.46), (0.02, 0.10, 0.14), P.get("sky", 0.55), "sky", Y1 + 0.52)
    else:
        glass("dawn", (1.0, 0.50, 0.20), (0.62, 0.55, 0.52), P.get("dawn", 3.0), "dawn", Y1 + 0.52)

    # side walls: tiles below, plaster above, pilasters, doors
    for s in (-1, 1):
        S.box((s * (HALF + 0.15), ym, top / 2), (0.3, yl, top), plaster)
        S.box((s * (HALF - 0.02), ym, 1.15), (0.06, yl, 2.3), tile)
        S.box((s * (HALF - 0.05), ym, 2.34), (0.14, yl, 0.10), enamel)
        S.box((s * (HALF - 0.04), ym, 0.10), (0.10, yl, 0.20), dark)
        for z in np.arange(0.35, 2.3, 0.15):
            S.box((s * (HALF - 0.0515), ym, z), (0.004, yl, 0.006), grout)
        for y in np.arange(Y0, Y1, 0.30):
            S.box((s * (HALF - 0.0515), y, 1.2), (0.004, 0.006, 2.2), grout)
        for y in np.arange(-22.5, Y1, 5.0):
            S.box((s * (HALF - 0.12), y, 4.6), (0.26, 0.75, 9.2), plaster)
            S.box((s * (HALF - 0.16), y, 9.2), (0.40, 1.0, 0.26), enamel)
        S.box((s * (HALF - 0.15), ym, 9.5), (0.34, yl, 0.30), enamel)
        for y in np.arange(-20.0, Y1 - 1, 5.0):
            if s > 0 and 2 < y < 12:
                continue
            S.box((s * (HALF - 0.08), y, 1.5), (0.10, 1.9, 3.0), wood)
            for d in (-0.47, 0.47):
                S.box((s * (HALF - 0.135), y + d, 1.95), (0.03, 0.70, 1.5), dark)
                S.box((s * (HALF - 0.15), y + d * 0.2, 1.15), (0.05, 0.04, 0.32), brass)

    # iron columns with brackets, trusses, boarded roof
    for y in np.arange(-20.5, Y1 - 1, 5.0):
        for x in (-5.3, 5.3):
            S.box((x, y, 0.22), (0.52, 0.52, 0.44), iron)
            S.tube((x, y, 0.44), (x, y, 8.6), 0.13, iron, 28)
            for z in (0.50, 1.7, 7.0):
                S.tube((x, y, z), (x, y, z + 0.10), 0.19, iron, 28)
            S.tube((x, y, 8.3), (x, y, 8.62), 0.14, iron, 28, 0.30)
            for s in (-1, 1):
                pts = [(x + s * 1.5 * (1 - math.cos(a)), y, 7.1 + 1.5 * math.sin(a)) for a in np.linspace(0, math.pi / 2, 9)]
                for p, q in zip(pts, pts[1:]):
                    S.tube(p, q, 0.035, iron, 8)
        S.box((0, y, 8.72), (2 * HALF, 0.16, 0.20), iron)
        S.tube((-HALF, y, 9.5), (0, y, 12.6), 0.07, iron, 10)
        S.tube((HALF, y, 9.5), (0, y, 12.6), 0.07, iron, 10)
        for x in np.linspace(-6, 6, 9):
            S.tube((x, y, 8.75), (x, y, 12.6 - abs(x) * 3.1 / HALF), 0.025, iron, 8)
    for s in (-1, 1):
        S.quad([(0, Y0, 12.75), (0, Y1, 12.75), (s * HALF, Y1, 9.6), (s * HALF, Y0, 9.6)], dark)
        for k in np.linspace(0.4, 7.2, 9):
            S.box((s * k, ym, 12.62 - k * 3.1 / HALF), (0.09, yl, 0.14), iron)

    # hanging tubes: a row on either side; the failing one hangs next to the board
    def tube_lamp(x, y, z, mat, tilt=0.0):
        L2 = 0.80
        a, b = (x, y - L2, z + tilt), (x, y + L2, z - tilt)
        S.tube((x, y - L2 + 0.05, z + tilt - 0.01), (x, y + L2 - 0.05, z - tilt - 0.01), 0.021, mat, 14)
        for p, s in ((a, 1), (b, -1)):
            S.tube(p, (p[0], p[1] + s * 0.07, p[2]), 0.027, enamel, 14)
            S.tube((p[0], p[1] + s * 0.15, p[2] + 0.06), (p[0], p[1] + s * 0.15, 8.7), 0.006, dark, 6)
        v = [(x - 0.13, y - L2 - 0.05, z + tilt + 0.02), (x - 0.04, y - L2 - 0.05, z + tilt + 0.075), (x + 0.04, y - L2 - 0.05, z + tilt + 0.075), (x + 0.13, y - L2 - 0.05, z + tilt + 0.02)]
        w = [(p[0], y + L2 + 0.05, p[2] - 2 * tilt) for p in v]
        S.add(enamel, v + w, [(i, i + 1, i + 5, i + 4) for i in range(3)])
    house = emit("house", (0.80, 1.0, 0.93), P.get("house", 9.0), "house")
    bad = emit("tube", (0.72, 1.0, 0.92), P.get("tube", 9.0), "tube")
    fx, fy, fz = P.get("bad", [-2.15, 2.6, 6.35])
    for x in (-3.1, 3.1):
        for y in np.arange(-17.5, 13, 5.0):
            if abs(x - fx) < 1.2 and abs(y - fy) < 2.6:
                continue
            tube_lamp(x, y, 6.5, house)
    tube_lamp(fx, fy, fz, bad, 0.10)

    # the ticket counter on the right: wood, brass grilles, the only warm lamp
    dx, y0, y1 = HALF - 0.75, 4.2, 10.6
    desk = emit("desk", (1.0, 0.52, 0.18), P.get("desk", 7.0), "desk")
    S.box((dx + 0.2, (y0 + y1) / 2, 0.55), (0.9, y1 - y0, 1.1), wood)
    S.box((dx + 0.1, (y0 + y1) / 2, 1.13), (1.2, y1 - y0 + 0.2, 0.07), wood)
    S.box((dx + 0.2, (y0 + y1) / 2, 3.35), (0.8, y1 - y0, 0.9), wood)
    S.box((dx + 0.1, (y0 + y1) / 2, 3.86), (1.1, y1 - y0 + 0.3, 0.14), wood)
    for i in range(4):
        yy = y0 + i * (y1 - y0) / 3
        S.box((dx + 0.15, yy, 2.0), (0.8, 0.22, 1.8), wood)
        if i < 3:
            c = yy + (y1 - y0) / 6
            lit = i == P.get("open", 0)
            S.box((dx + 0.42, c, 2.05), (0.05, 1.85, 1.75), desk if lit else dark)
            for k in np.arange(-0.8, 0.85, 0.16):
                S.box((dx - 0.12, c + k, 2.05), (0.018, 0.018, 1.7), brass)
            S.box((dx - 0.12, c, 1.55), (0.03, 1.8, 0.03), brass)
    # two rows of slatted benches run towards the window, back to back; things people left behind
    slat = S.scan("american_walnut_veneer", 0.9, (0.75, 0.58, 0.44), 0.75)

    def bench(x, y, s, n=2.3):
        """cast iron ends, wooden slats; s = 1 looks to the right"""
        for k, (dx, z, t) in enumerate(((0.10, 0.46, 0), (0.20, 0.465, 0), (0.30, 0.465, 0), (0.40, 0.46, 0), (0.49, 0.44, 0))):
            S.box((x + s * dx, y, z), (0.082, n, 0.030), slat)
        for dx, z in ((0.035, 0.60), (0.010, 0.70), (-0.018, 0.80), (-0.045, 0.90)):
            S.box((x + s * dx, y, z), (0.030, n, 0.082), slat)
        for e in (-n / 2 + 0.12, 0, n / 2 - 0.12):
            q = lambda dx, z: (x + s * dx, y + e, z)  # noqa: E731
            for m in (((0.52, 0.0), (0.47, 0.20), (0.46, 0.42)), ((0.02, 0.0), (0.09, 0.22), (0.07, 0.44)), ((0.05, 0.42), (0.50, 0.42)), ((0.07, 0.44), (0.02, 0.62), (-0.075, 0.96))):
                for u, v in zip(m, m[1:]):
                    S.tube(q(*u), q(*v), 0.020, iron, 10)
            if e:
                arm = [(0.02, 0.66), (0.20, 0.70), (0.42, 0.68), (0.49, 0.60), (0.46, 0.44)]
                for u, v in zip(arm, arm[1:]):
                    S.tube(q(*u), q(*v), 0.017, iron, 10)
    for y in (1.0, 3.7, 6.4, 9.1, 11.8):
        bench(-1.85, y, 1)
        bench(-2.15, y, -1)
        if y > 3:
            bench(3.1, y, -1)
    hide = S.scan("brown_leather", 0.7, (0.22, 0.30, 0.20), 0.8)

    def case(x, y, z, w, d, h, rot):
        S.box((x, y, z + h / 2), (w, d, h), hide, rot)
        a = math.radians(rot)
        for k in (-0.32, 0.32):
            S.box((x + math.cos(a) * w * k, y + math.sin(a) * w * k, z + h / 2), (0.035, d + 0.012, h + 0.012), dark, rot)
        S.box((x, y, z + h + 0.012), (0.16, 0.025, 0.02), brass, rot)
    case(-1.05, 2.3, 0.0, 0.62, 0.20, 0.44, 24)
    case(-0.85, 2.85, 0.0, 0.46, 0.17, 0.34, -12)
    S.model("metal_trash_can", (-5.0, 7.1, 0), 20, 1.2)
    return S
