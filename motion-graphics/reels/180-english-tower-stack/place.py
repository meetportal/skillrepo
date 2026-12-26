"""The room of reel 180: a child's room in an old house, early morning. Metres, floor z = 0, blocks around the origin.
A real window in the left wall lets the low sun in; everything else stands far enough away to go soft."""
import math
import pathlib
import random

import bpy
import tower_places as tp

U = 0.045
WALL_Y, LEFT_X, RIGHT_X, HIGH = 1.50, -1.42, 2.05, 2.55
WIN = (-0.98, 1.02, 0.16, 1.95)          # window opening in the left wall: y from, y to, z from, z to


def mat(name, colour, rough=0.6, spec=0.4, bump=0.0, scale=40.0, vary=0.0, sheen=0.0, trans=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*colour, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
    if vary or bump:
        co = nt.nodes.new("ShaderNodeTexCoord")
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = 5
        nt.links.new(co.outputs["Object"], n.inputs["Vector"])
        if vary:
            r = nt.nodes.new("ShaderNodeMapRange")
            r.inputs[1].default_value, r.inputs[2].default_value = 0.3, 0.7
            r.inputs[3].default_value, r.inputs[4].default_value = 1 - vary, 1 + vary
            mx = nt.nodes.new("ShaderNodeVectorMath")
            mx.operation = "SCALE"
            mx.inputs[0].default_value = colour
            nt.links.new(n.outputs["Fac"], r.inputs[0])
            nt.links.new(r.outputs[0], mx.inputs["Scale"])
            nt.links.new(mx.outputs[0], b.inputs["Base Color"])
        if bump:
            bp = nt.nodes.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            bp.inputs["Distance"].default_value = 0.002
            nt.links.new(n.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs[0], b.inputs["Normal"])
    if trans:
        out = nt.nodes["Material Output"]
        t = nt.nodes.new("ShaderNodeBsdfTranslucent")
        t.inputs[0].default_value = (*colour, 1)
        mix = nt.nodes.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = trans
        nt.links.new(b.outputs[0], mix.inputs[1])
        nt.links.new(t.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], out.inputs["Surface"])
    return m


def put(mesh, name, m, at=(0, 0, 0), turn=0.0):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(o)
    o.location = at
    o.rotation_euler = (0, 0, math.radians(turn))
    if m:
        mesh.materials.append(m)
    return o


def box(name, centre, size, m, bevel=0.003, turn=0.0):
    x, y, z = (s / 2 for s in size)
    v = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    o = put(me, name, m, centre, turn)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 3, "NONE"
        me.shade_smooth()
        o.modifiers.new("n", "WEIGHTED_NORMAL")
    return o


def lathe(name, prof, m, at, seg=64, turn=0.0):
    v, f = [], []
    for r, z in prof:
        v += [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for i in range(seg)]
    for j in range(len(prof) - 1):
        f += [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for i in range(seg)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.shade_smooth()
    return put(me, name, m, at, turn)


def ring(name, r, t, m, at):
    prof = [(r - t + t * math.cos(a), t + t * math.sin(a)) for a in [2 * math.pi * i / 24 for i in range(25)]]
    return lathe(name, prof, m, at)


def tube(name, pts, r, m):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u = "3D", r, 4, 8
    s = c.splines.new("BEZIER")
    s.bezier_points.add(len(pts) - 1)
    for b, p in zip(s.bezier_points, pts):
        b.co = p
        b.handle_left_type = b.handle_right_type = "AUTO"
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    c.materials.append(m)
    return o


def curtain(name, x, y0, y1, z0, z1, m, folds=7, depth=0.035, seed=1):
    rnd = random.Random(seed)
    ny, nz = 150, 24
    ph = [rnd.uniform(0, 6.28) for _ in range(4)]
    v, f = [], []
    for k in range(nz + 1):
        h = k / nz
        for i in range(ny + 1):
            u = i / ny
            wide = 1 - 0.10 * math.sin(math.pi * h)
            y = (y0 + y1) / 2 + (u - 0.5) * (y1 - y0) * wide
            d = depth * (math.sin(2 * math.pi * folds * u + ph[0]) + 0.35 * math.sin(2 * math.pi * folds * 1.7 * u + ph[1] + h))
            v.append((x + d * (1.25 - 0.5 * h), y, z0 + (z1 - z0) * h))
    for k in range(nz):
        for i in range(ny):
            a = k * (ny + 1) + i
            f.append((a, a + 1, a + ny + 2, a + ny + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.shade_smooth()
    return put(me, name, m)


def drawing(name, at, size, turn, kind):
    """a child's crayon picture taped to the wall"""
    from PIL import Image, ImageDraw
    rnd = random.Random(kind)
    W, H = 600, 440
    im = Image.new("RGB", (W, H), (246, 242, 230))
    d = ImageDraw.Draw(im)

    def scr(pts, col, w=7, n=2):
        for _ in range(n):
            q = [(x + rnd.uniform(-5, 5), y + rnd.uniform(-5, 5)) for x, y in pts]
            d.line(q, fill=col, width=w, joint="curve")
    circ = lambda x, y, r: [(x + r * math.cos(a / 18 * 6.4), y + r * math.sin(a / 18 * 6.4)) for a in range(19)]  # noqa: E731
    if kind == 1:                                       # a house and a sun
        scr([(150, 370), (150, 210), (350, 210), (350, 370), (150, 370)], (60, 90, 170))
        scr([(130, 215), (250, 110), (370, 215)], (200, 60, 50), 9, 3)
        scr([(225, 370), (225, 290), (275, 290), (275, 370)], (150, 90, 40))
        scr(circ(490, 100, 42), (240, 180, 30), 10, 5)
        for a in range(9):
            c, s = math.cos(a * 0.7), math.sin(a * 0.7)
            scr([(490 + 58 * c, 100 + 58 * s), (490 + 88 * c, 100 + 88 * s)], (240, 180, 30), 7, 1)
        scr([(20, 380), (180, 372), (400, 384), (585, 374)], (70, 150, 70), 10, 4)
    else:                                               # a boat on waves
        scr([(140, 270), (460, 270), (400, 340), (200, 340), (140, 270)], (180, 70, 50), 9, 3)
        scr([(300, 265), (300, 80), (420, 220), (305, 225)], (60, 110, 180), 8, 2)
        for r in range(3):
            scr([(x, 360 + r * 24 + 12 * math.sin(x / 30 + r)) for x in range(20, 590, 15)], (50, 120, 190), 7, 2)
    p = bpy.app.tempdir + f"{name}.png"
    im.save(p)
    m = mat(name, (1, 1, 1), 0.85, 0.2)
    t = m.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(p)
    t.image.pack()
    m.node_tree.links.new(t.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    w, h = size, size * H / W
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, -0.006, h / 2), (-w / 2, -0.002, h / 2)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    o = put(me, name, m, at)
    o.rotation_euler = (0, math.radians(turn), 0)
    return o


def room(P):
    low = mat("panel paint", (0.150, 0.235, 0.225), 0.45, 0.45, 0.25, 30, 0.10)       # old green-blue panelling
    up = mat("wall paint", (0.60, 0.50, 0.375), 0.85, 0.25, 0.35, 60, 0.05)
    white = mat("window paint", (0.70, 0.66, 0.57), 0.40, 0.5, 0.25, 50, 0.07)
    # back wall
    box("back upper", (0.3, WALL_Y + 0.06, 1.75), (4.6, 0.10, 1.75), up, 0)
    x = LEFT_X
    rnd = random.Random(4)
    while x < RIGHT_X:                                  # tongue and groove boards
        w = 0.082
        box("board", (x + w / 2, WALL_Y + 0.012 + rnd.uniform(0, 0.0015), 0.45), (w - 0.0022, 0.022, 0.90), low, 0.0035)
        x += w
    box("rail", (0.3, WALL_Y - 0.004, 0.905), (3.6, 0.045, 0.045), low, 0.010)
    box("skirting", (0.3, WALL_Y - 0.006, 0.062), (3.6, 0.028, 0.124), low, 0.006)
    # right wall, mostly out of the picture, sends warm light back
    box("right", (RIGHT_X + 0.05, 0, 1.3), (0.10, 5.2, 2.6), up, 0)
    # left wall around the window
    y0, y1, z0, z1 = WIN
    t = 0.24
    lx = LEFT_X - t / 2
    box("left low", (lx, 0.45, z0 / 2), (t, 4.3, z0), low, 0)
    box("left high", (lx, 0.45, (z1 + HIGH) / 2), (t, 4.3, HIGH - z1), up, 0)
    box("left near", (lx, (-1.7 + y0) / 2, HIGH / 2), (t, y0 + 1.7, HIGH), up, 0)     # open behind the camera
    box("left far", (lx, (y1 + 2.6) / 2, HIGH / 2), (t, 2.6 - y1, HIGH), up, 0)
    fx = LEFT_X - 0.13
    for y in (y0 + 0.03, (y0 + y1) / 2, y1 - 0.03):
        box("stile", (fx, y, (z0 + z1) / 2), (0.05, 0.075 if y0 + 0.1 < y < y1 - 0.1 else 0.06, z1 - z0), white, 0.006)
    for z in (z0 + 0.03, z1 - 0.03):
        box("frame", (fx, (y0 + y1) / 2, z), (0.056, y1 - y0, 0.06), white, 0.006)
    for z in (z0 + (z1 - z0) * 0.36, z0 + (z1 - z0) * 0.69):
        box("bar", (fx, (y0 + y1) / 2, z), (0.022, y1 - y0, 0.024), white, 0.004)
    for y in (y0 + (y1 - y0) * 0.25, y0 + (y1 - y0) * 0.75):
        box("bar", (fx, y, (z0 + z1) / 2), (0.028, 0.024, z1 - z0), white, 0.004)
    box("sill", (LEFT_X + 0.02, (y0 + y1) / 2, z0 - 0.012), (0.16, y1 - y0 + 0.16, 0.028), white, 0.008)
    linen = mat("linen", (0.72, 0.62, 0.46), 0.9, 0.1, 0.4, 300, 0.03, 0.3, 0.45)
    curtain("curtain far", LEFT_X + 0.075, y1 - 0.12, y1 + 0.34, 0.03, 2.2, linen, 6, 0.030, 3)
    curtain("curtain near", LEFT_X + 0.075, y0 - 0.40, y0 + 0.05, 0.03, 2.2, linen, 6, 0.030, 5)


def garden():
    """what stands outside the window: trees and morning haze as a lens that is focused on a toy sees them, one soft picture far away"""
    import numpy as np
    from scipy.ndimage import gaussian_filter
    rng = np.random.default_rng(5)
    h, w = 256, 512
    y = np.linspace(1, 0, h)[:, None]                       # 1 at the top
    soft = lambda q: (lambda a: (a - a.min()) / (a.max() - a.min()))(gaussian_filter(rng.random((h, w)), q))  # noqa: E731
    crown = 0.50 + 0.22 * (gaussian_filter(rng.random(w), 26) - 0.5) / 0.06
    tree = 1 / (1 + np.exp((y - crown[None]) * 26)) * (0.72 + 0.28 * soft(9))
    sky = np.array([0.62, 0.74, 0.86]) * (0.75 + 0.25 * y[..., None]) + np.array([0.30, 0.20, 0.08]) * np.exp(-((y - 0.48) / 0.14) ** 2)[..., None]
    leaf = np.array([0.115, 0.150, 0.060]) * (0.45 + 1.3 * soft(12)[..., None]) + np.array([0.22, 0.17, 0.05]) * (np.clip(soft(7) - 0.62, 0, 1) * 1.6)[..., None]
    im = sky * (1 - tree[..., None]) + leaf * tree[..., None]
    im = np.stack([gaussian_filter(im[..., c], 5) for c in range(3)], -1)
    pic = bpy.data.images.new("garden", w, h, float_buffer=True)
    pic.colorspace_settings.name = "Linear Rec.709"
    pic.pixels.foreach_set(np.concatenate([im[::-1], np.ones((h, w, 1))], -1).astype("f").ravel())
    pic.pack()
    m = bpy.data.materials.new("garden")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    t, e = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeEmission")
    t.image = pic
    nt.links.new(t.outputs[0], e.inputs[0])
    nt.links.new(e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    m.cycles.emission_sampling = "NONE"
    me = bpy.data.meshes.new("garden")
    me.from_pydata([(-6, -7, -2.2), (-6, 13, -2.2), (-6, 13, 5.8), (-6, -7, 5.8)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    o = put(me, "garden", m)
    o.visible_shadow = o.visible_diffuse = False


def ceiling():
    lime = mat("ceiling", (0.62, 0.58, 0.50), 0.9, 0.2, 0.3, 40, 0.05)
    beam = mat("beam", (0.24, 0.135, 0.07), 0.7, 0.3, 0.6, 18, 0.25)
    box("ceiling", (0.3, 0.35, HIGH + 0.04), (3.9, 2.6, 0.08), lime, 0)
    for x in (-0.95, -0.05, 0.85, 1.75):
        box("beam", (x, 0.35, HIGH - 0.06), (0.13, 2.6, 0.14), beam, 0.012)
    paper = mat("paper lamp", (0.80, 0.74, 0.62), 0.9, 0.1, 0, 1, 0, 0, 0.5)
    prof = []
    for i in range(121):
        a = -math.pi / 2 + math.pi * i / 120
        r = 0.20 + 0.004 * math.cos(i / 120 * 2 * math.pi * 15)
        prof.append((max(0.02, r * math.cos(a)), r * math.sin(a) * 0.92))
    lathe("paper lamp", prof, paper, (1.15, 0.62, 1.98), 72)
    tube("lamp cord", [(1.15, 0.62, 2.16), (1.15, 0.62, HIGH)], 0.003, beam)


def cloth(name, letter, base, font_path, seed):
    """printed cotton: a dyed, washed ground, the letter in worn cream, a weave that shows close up"""
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
    import numpy as np
    rng = np.random.default_rng(seed)
    n = 768
    m = Image.new("L", (n, n), 0)
    ImageDraw.Draw(m).text((n / 2, n * 0.40), letter, 255, ImageFont.truetype(str(font_path), 480), anchor="mm")
    k = np.asarray(m.filter(ImageFilter.GaussianBlur(1.6)), float) / 255
    blot = np.asarray(Image.fromarray((rng.random((24, 24)) * 255).astype("uint8")).resize((n, n), Image.BICUBIC), float) / 255
    fine = rng.random((n, n))
    k = np.clip(k * 1.15 - 0.10 - 0.30 * (blot > 0.66) * (fine > 0.55), 0, 1)[..., None]
    y, x = np.mgrid[0:n, 0:n]
    weave = 0.5 + 0.25 * np.sin(x * math.pi / 2.5) + 0.25 * np.sin(y * math.pi / 2.5)
    lin = (np.array(base) * (0.86 + 0.28 * blot[..., None]) * (1 - k) + np.array((0.74, 0.66, 0.50)) * k) * (0.86 + 0.20 * weave[..., None])
    im = Image.fromarray((np.clip(lin, 0, 1) ** (1 / 2.2) * 255).astype("uint8"))
    p = bpy.app.tempdir + f"{name}.png"
    im.save(p)
    mt = mat(name, base, 0.95, 0.08, 0, 1, 0, 0.25, 0.22)
    nt = mt.node_tree
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(p)
    t.image.pack()
    nt.links.new(t.outputs[0], nt.nodes["Principled BSDF"].inputs["Base Color"])
    nt.links.new(t.outputs[0], next(q for q in nt.nodes if q.type == "BSDF_TRANSLUCENT").inputs[0])
    return mt


def bunting(word, y, z, x0, x1, font_path, f0, f1):
    """a cord with cotton pennants: the limit. Only there between film frames f0 and f1, and it swings a little."""
    cols = [(0.040, 0.205, 0.105), (0.050, 0.235, 0.115), (0.036, 0.185, 0.095), (0.046, 0.220, 0.110)]
    cord = mat("cord", (0.62, 0.52, 0.36), 0.9, 0.1, 0.6, 900, 0.1)
    sag = lambda u: -0.034 * 4 * u * (1 - u)  # noqa: E731
    parts = [tube("cord", [(x0 + (x1 - x0) * i / 12, y, z + sag(i / 12)) for i in range(13)], 0.0016, cord)]
    rnd = random.Random(8)
    n = len(word)
    for i, ch in enumerate(word):
        u = (i + 0.5) / n * 0.80 + 0.10
        w, h = 0.205 * rnd.uniform(0.97, 1.03), 0.235 * rnd.uniform(0.96, 1.04)
        hang, curl, lean = rnd.uniform(0.8, 1.2), rnd.uniform(0.010, 0.020) * rnd.choice((-1, 1)), rnd.uniform(-2.2, 2.2)
        nx, nz = 20, 24
        v, f, uv = [], [], []
        for k in range(nz + 1):
            t = k / nz
            half = w / 2 * (1 if t < 0.66 else 1 - (t - 0.66) / 0.34 * 0.985)
            for j in range(nx + 1):
                q = -1 + 2 * j / nx
                fold = 0.0045 * hang * math.sin(5.2 * q + 1.9 * i) * (0.35 + 0.65 * t) + curl * q * q * t * t + 0.006 * math.sin(2.4 * t + i) * t
                v.append((q * half, fold, -h * t - 0.004 * (1 - t) * math.sin(math.pi * (q + 1) / 2)))
                uv.append((0.5 + 0.5 * q * half / (w / 2), 1 - t))
        for k in range(nz):
            for j in range(nx):
                a = k * (nx + 1) + j
                f.append((a, a + nx + 1, a + nx + 2, a + 1))
        me = bpy.data.meshes.new("pennant")
        me.from_pydata(v, [], f)
        lay = me.uv_layers.new()
        for lp in me.loops:
            lay.data[lp.index].uv = uv[lp.vertex_index]
        me.shade_smooth()
        o = put(me, "pennant", cloth(f"cotton {i}", ch, cols[i % 4], font_path, 20 + i), (x0 + (x1 - x0) * u, y, z + sag(u)))
        for q in range(0, 24):                          # a slow swing, each on its own beat
            o.rotation_euler = (math.radians(4.0) * math.sin(q * 0.8 + i * 1.3), math.radians(lean + 1.2 * math.sin(q * 0.55 + i)), 0)
            o.keyframe_insert("rotation_euler", frame=f0 + q * 6)
        parts.append(o)
    for o in parts:
        for fr, hid in ((0, True), (f0, False), (f1, True)):
            o.hide_render = o.hide_viewport = hid
            o.keyframe_insert("hide_render", frame=fr)
            o.keyframe_insert("hide_viewport", frame=fr)


def garden():
    """what stands outside the window: trees and morning haze as a lens that is focused on a toy sees them, one soft picture far away"""
    import numpy as np
    from scipy.ndimage import gaussian_filter
    rng = np.random.default_rng(5)
    h, w = 256, 512
    y = np.linspace(1, 0, h)[:, None]                       # 1 at the top
    soft = lambda q: (lambda a: (a - a.min()) / (a.max() - a.min()))(gaussian_filter(rng.random((h, w)), q))  # noqa: E731
    crown = 0.50 + 0.22 * (gaussian_filter(rng.random(w), 26) - 0.5) / 0.06
    tree = 1 / (1 + np.exp((y - crown[None]) * 26)) * (0.72 + 0.28 * soft(9))
    sky = np.array([0.62, 0.74, 0.86]) * (0.75 + 0.25 * y[..., None]) + np.array([0.30, 0.20, 0.08]) * np.exp(-((y - 0.48) / 0.14) ** 2)[..., None]
    leaf = np.array([0.115, 0.150, 0.060]) * (0.45 + 1.3 * soft(12)[..., None]) + np.array([0.22, 0.17, 0.05]) * (np.clip(soft(7) - 0.62, 0, 1) * 1.6)[..., None]
    im = sky * (1 - tree[..., None]) + leaf * tree[..., None]
    im = np.stack([gaussian_filter(im[..., c], 5) for c in range(3)], -1)
    pic = bpy.data.images.new("garden", w, h, float_buffer=True)
    pic.colorspace_settings.name = "Linear Rec.709"
    pic.pixels.foreach_set(np.concatenate([im[::-1], np.ones((h, w, 1))], -1).astype("f").ravel())
    pic.pack()
    m = bpy.data.materials.new("garden")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"])
    t, e = nt.nodes.new("ShaderNodeTexImage"), nt.nodes.new("ShaderNodeEmission")
    t.image = pic
    nt.links.new(t.outputs[0], e.inputs[0])
    nt.links.new(e.outputs[0], nt.nodes["Material Output"].inputs["Surface"])
    m.cycles.emission_sampling = "NONE"
    me = bpy.data.meshes.new("garden")
    me.from_pydata([(-6, -7, -2.2), (-6, 13, -2.2), (-6, 13, 5.8), (-6, -7, 5.8)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = c
    o = put(me, "garden", m)
    o.visible_shadow = o.visible_diffuse = False


def ceiling():
    lime = mat("ceiling", (0.62, 0.58, 0.50), 0.9, 0.2, 0.3, 40, 0.05)
    beam = mat("beam", (0.24, 0.135, 0.07), 0.7, 0.3, 0.6, 18, 0.25)
    box("ceiling", (0.3, 0.35, HIGH + 0.04), (3.9, 2.6, 0.08), lime, 0)
    for x in (-0.95, -0.05, 0.85, 1.75):
        box("beam", (x, 0.35, HIGH - 0.06), (0.13, 2.6, 0.14), beam, 0.012)
    paper = mat("paper lamp", (0.80, 0.74, 0.62), 0.9, 0.1, 0, 1, 0, 0, 0.5)
    prof = []
    for i in range(121):
        a = -math.pi / 2 + math.pi * i / 120
        r = 0.20 + 0.004 * math.cos(i / 120 * 2 * math.pi * 15)
        prof.append((max(0.02, r * math.cos(a)), r * math.sin(a) * 0.92))
    lathe("paper lamp", prof, paper, (1.15, 0.62, 1.98), 72)
    tube("lamp cord", [(1.15, 0.62, 2.16), (1.15, 0.62, HIGH)], 0.003, beam)


def felt_letter(name, letter, m_ink, font):
    c = bpy.data.curves.new(name, "FONT")
    c.body = letter
    c.font = font
    c.size, c.align_x, c.align_y, c.extrude, c.bevel_depth = 0.165, "CENTER", "CENTER", 0.0003, 0.0002
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    c.materials.append(m_ink)
    return o


def bunting(word, y, z, x0, x1, font_path, f0, f1):
    """a cord with felt pennants: the limit. Only there between film frames f0 and f1, and it swings a little."""
    cols = [(0.05, 0.22, 0.12), (0.055, 0.25, 0.135), (0.045, 0.20, 0.11), (0.05, 0.235, 0.125)]
    cream = mat("felt cream", (0.80, 0.72, 0.56), 0.95, 0.1, 0.8, 500, 0.05, 0.5)
    cord = mat("cord", (0.62, 0.52, 0.36), 0.9, 0.1, 0.6, 900, 0.1)
    font = bpy.data.fonts.load(str(font_path))
    sag = lambda u: -0.030 * 4 * u * (1 - u)  # noqa: E731
    parts = [tube("cord", [(x0 + (x1 - x0) * i / 12, y, z + sag(i / 12)) for i in range(13)], 0.0016, cord)]
    n = len(word)
    for i, ch in enumerate(word):
        u = (i + 0.5) / n * 0.80 + 0.10
        w, h = 0.205, 0.235
        me = bpy.data.meshes.new("pennant")
        nx, nz = 8, 10
        v, f = [], []
        for k in range(nz + 1):
            t = k / nz
            half = w / 2 * (1 if t < 0.68 else 1 - (t - 0.68) / 0.32 * 0.98)
            for j in range(nx + 1):
                s_ = -1 + 2 * j / nx
                v.append((s_ * half, (0.007 * math.sin(2.6 * t + i) + 0.0035 * math.sin(2.2 * s_ + 1.7 * i)) * t * t, -h * t))
        for k in range(nz):
            for j in range(nx):
                a = k * (nx + 1) + j
                f.append((a, a + 1, a + nx + 2, a + nx + 1))
        me.from_pydata(v, [], f)
        me.shade_smooth()
        o = put(me, "pennant", mat(f"felt {i}", cols[i % 4], 0.95, 0.1, 0.22, 900, 0.10, 0.25), (x0 + (x1 - x0) * u, y, z + sag(u)))
        o.modifiers.new("thick", "SOLIDIFY").thickness = 0.0009
        ink = felt_letter("letter " + ch, ch, cream, font)
        ink.parent = o
        ink.rotation_euler = (math.pi / 2, 0, 0)
        ink.location = (0, -0.0075, -0.088)
        for q in range(0, 24):                          # a slow swing, each on its own beat
            o.rotation_euler = (math.radians(4.0) * math.sin(q * 0.8 + i * 1.3), math.radians(1.2) * math.sin(q * 0.55 + i), 0)
            o.keyframe_insert("rotation_euler", frame=f0 + q * 6)
        parts += [o, ink]
    for o in parts:
        for fr, hid in ((0, True), (f0, False), (f1, True)):
            o.hide_render = o.hide_viewport = hid
            o.keyframe_insert("hide_render", frame=fr)
            o.keyframe_insert("hide_viewport", frame=fr)


def toys(P):
    red, yel = mat("red lacquer", (0.42, 0.035, 0.025), 0.28, 0.5), mat("yellow lacquer", (0.62, 0.33, 0.035), 0.30, 0.5)
    blu, grn = mat("blue lacquer", (0.030, 0.115, 0.27), 0.30, 0.5), mat("green lacquer", (0.06, 0.20, 0.10), 0.30, 0.5)
    wood = mat("beech", (0.52, 0.32, 0.16), 0.45, 0.4, 0.2, 25, 0.12)
    # ring stacker by the wall
    at = (-0.62, 1.12)
    lathe("stand", [(0, 0), (0.075, 0), (0.078, 0.006), (0.075, 0.014), (0.011, 0.016), (0.010, 0.17), (0.0, 0.176)], wood, (*at, 0))
    for i, (r, m) in enumerate(((0.072, blu), (0.064, grn), (0.055, yel), (0.046, red), (0.037, blu))):
        ring("ring", r, 0.0135, m, (at[0], at[1], 0.014 + i * 0.027))
    # wooden car, a ball that rolled under the bench
    c = (0.30, 1.02)
    for dx in (-0.045, 0.045):
        for dy in (-0.036, 0.036):
            w = lathe("wheel", [(0, -0.008), (0.019, -0.008), (0.021, -0.004), (0.021, 0.004), (0.019, 0.008), (0, 0.008)], red, (0, 0, 0), 40)
            a = math.radians(24)
            w.location = (c[0] + dx * math.cos(a) - dy * math.sin(a), c[1] + dx * math.sin(a) + dy * math.cos(a), 0.021)
            w.rotation_euler = (math.pi / 2, 0, a)
    box("car body", (*c, 0.040), (0.150, 0.056, 0.034), yel, 0.012, 24)
    box("car roof", (*c, 0.070), (0.074, 0.050, 0.034), yel, 0.013, 24)
    # rug, folded over at one corner by its pile only
    rug = mat("rug", (0.30, 0.055, 0.035), 0.95, 0.1, 1.0, 420, 0.25, 0.5)
    rug2 = mat("rug pale", (0.58, 0.44, 0.27), 0.95, 0.1, 1.0, 420, 0.15, 0.5)
    for i in range(9):
        box("rug stripe", (1.22 + (i - 4) * 0.115, 0.40, 0.006), (0.116, 1.55, 0.012), rug2 if i % 3 == 1 else rug, 0.004)
    drawing("house", (-0.12, WALL_Y - 0.003, 1.16), 0.27, -4, 1)
    drawing("boat", (0.26, WALL_Y - 0.003, 1.21), 0.25, 3, 2)


def font_file():
    """the printing type of the blocks, from the engine's cache"""
    return pathlib.Path(__file__).resolve().parents[2] / "out/tower/cache/fonts/alfa.ttf"


SHADOW = (183, 214)                      # film frames of the shot in which only the shadow of the giant is seen


def caster(P):
    """the giant, outside the picture: it only throws its shadow on the wall"""
    m = mat("caster", (0.4, 0.04, 0.03))
    o = box("caster", (0, 0, 1.3), (3.2 * U,) * 3, m, 0.004, 9)
    o.visible_camera = o.visible_diffuse = o.visible_glossy = False
    P.caster = o


def update(P, frame, seconds, pose):
    a, b = SHADOW
    P.caster.hide_render = not a <= frame < b
    k = min(1.0, max(0.0, (frame - a) / (b - a - 7)))
    k = k * k * (3 - 2 * k)
    P.caster.location = (0.036, 0.022, (31 - 7.2 * k) * U)
    P.caster.rotation_euler = (0, 0, math.radians(20 - 11 * k))


def build(spec):
    P = tp.Place()
    P.sun(-70, 17, 11.0, (1.0, 0.74, 0.47), 0.6)
    P.sky((0.30, 0.38, 0.50), 1.0, [(-90, 30, 50, (0.75, 0.95, 1.25)), (10, 35, 60, (0.30, 0.28, 0.26))], (0.09, 0.065, 0.045))
    P.floor("oak", wear=0.85)
    room(P)
    ceiling()
    garden()
    toys(P)
    caster(P)
    bunting("SAFE", 0.0, 13.6 * U, -0.56, 0.56, font_file(), 568, 610)
    P.model("vintage_day_bed", at=(1.28, 1.02, 0), turn=0, scale=0.80)
    P.model("throw_pillows_01", at=(0.93, 0.98, 0.33), turn=-8, scale=0.55)
    P.model("painted_wooden_cabinet", at=(-0.95, 1.30, 0), turn=0, scale=0.62)
    P.model("dutch_ship_medium", at=(-0.98, 1.27, 0.735), turn=-14, scale=0.0135)
    P.model("carved_wooden_elephant", at=(-0.68, 1.24, 0.735), turn=20, scale=1.1)
    P.model("wicker_basket_02", at=(0.02, 1.24, 0), turn=-25, scale=1.0)
    P.model("rubber_duck_toy", at=(0.52, 0.86, 0), turn=-35, scale=0.42)
    P.solid((0.02, 1.24, 0.11), (0.17, 0.13, 0.11))
    P.solid((1.28, 1.02, 0.25), (0.72, 0.30, 0.25))
    P.solid((-0.95, 1.30, 0.37), (0.37, 0.19, 0.37))
    P.solid((0, WALL_Y + 0.05, 1.3), (3, 0.05, 1.3))
    P.solid((LEFT_X - 0.12, 0, 0.3), (0.12, 2.6, 0.3))
    return P
