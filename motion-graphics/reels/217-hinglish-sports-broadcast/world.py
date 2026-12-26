"""The world of reel 217 in plain bpy: an old Indian city of flat roofs, paper kites, strings, spools, lanterns.
Units are metres. The sun stands over +Y. Everything that moves is an Actor: a mesh whose points are a function of time,
stored as two shape keys, so that Cycles sees true motion blur for flutter, strings and falling kites alike."""
import math, os, pathlib, random
import bpy, numpy as np
from mathutils import Vector, Matrix
HOME = pathlib.Path(os.environ.get("CAST_HOME", "/opt/cast"))
TEX, PRN, HDR = HOME / "tex", HOME / "prints", HOME / "hdri"
D = bpy.data

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def link(o, coll=None):
    (coll or bpy.context.scene.collection).objects.link(o); return o

def img(path, data=False):
    i = D.images.load(str(path), check_existing=True)
    if data: i.colorspace_settings.name = "Non-Color"
    return i

class Nodes:
    def __init__(s, mat): s.t = mat.node_tree; s.t.nodes.clear()
    def n(s, kind, **kw):
        x = s.t.nodes.new(kind)
        for k, v in kw.items(): setattr(x, k, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)

def material(name):
    m = D.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    return m, Nodes(m)

def simple(name, col, rough=.6, metal=0, emit=0, ecol=None):
    if name in D.materials: return D.materials[name]
    m, N = material(name); b = N.n("ShaderNodeBsdfPrincipled"); o = N.n("ShaderNodeOutputMaterial")
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*(ecol or col), 1); b.inputs["Emission Strength"].default_value = emit
    N.l(b.outputs[0], o.inputs[0]); return m

def plaster(name, tex="painted_plaster_wall", scale=.28, tint=None, dirt=.55, bump=.35):
    """Box mapped scan, tinted by the colour attribute 'col', dirty at foot and top, with streaks of rain."""
    m, N = material(name); o = N.n("ShaderNodeOutputMaterial"); b = N.n("ShaderNodeBsdfPrincipled")
    g = N.n("ShaderNodeNewGeometry"); mp = N.n("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale,) * 3; N.l(g.outputs["Position"], mp.inputs[0])
    t = N.n("ShaderNodeTexImage", projection="BOX", projection_blend=.2); t.image = img(TEX / f"{tex}_diff_2k.jpg"); N.l(mp.outputs[0], t.inputs[0])
    bw = N.n("ShaderNodeRGBToBW"); N.l(t.outputs[0], bw.inputs[0])
    r = N.n("ShaderNodeMapRange"); r.inputs[1].default_value = .25; r.inputs[2].default_value = .8; r.inputs[3].default_value = .55; r.inputs[4].default_value = 1.15; N.l(bw.outputs[0], r.inputs[0])
    a = N.n("ShaderNodeVertexColor", layer_name="col")
    mul = N.n("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); mul.inputs[0].default_value = 1
    if tint: mul.inputs[6].default_value = (*tint, 1)
    else: N.l(a.outputs[0], mul.inputs[6])
    cb = N.n("ShaderNodeCombineColor"); [N.l(r.outputs[0], cb.inputs[i]) for i in range(3)]; N.l(cb.outputs[0], mul.inputs[7])
    ns = N.n("ShaderNodeTexNoise"); ns.inputs["Scale"].default_value = 1; ns.inputs["Detail"].default_value = 6
    m2 = N.n("ShaderNodeMapping"); m2.inputs["Scale"].default_value = (1.7, 1.7, .22); N.l(g.outputs["Position"], m2.inputs[0]); N.l(m2.outputs[0], ns.inputs["Vector"])
    r2 = N.n("ShaderNodeMapRange"); r2.inputs[1].default_value = .42; r2.inputs[2].default_value = .72; r2.inputs[3].default_value = 0; r2.inputs[4].default_value = dirt; N.l(ns.outputs[0], r2.inputs[0])
    dm = N.n("ShaderNodeMix", data_type="RGBA"); N.l(r2.outputs[0], dm.inputs[0]); N.l(mul.outputs[2], dm.inputs[6]); dm.inputs[7].default_value = (.075, .058, .045, 1)
    N.l(dm.outputs[2], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = .88
    bp = N.n("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .02; N.l(bw.outputs[0], bp.inputs["Height"]); N.l(bp.outputs[0], b.inputs["Normal"])
    N.l(b.outputs[0], o.inputs[0]); return m

def window_mat():
    """Dark panes in the evening sun, some of them warm at night. Object property 'night' of the scene drives it."""
    m, N = material("window"); o = N.n("ShaderNodeOutputMaterial"); b = N.n("ShaderNodeBsdfPrincipled")
    b.inputs["Base Color"].default_value = (.02, .025, .03, 1); b.inputs["Roughness"].default_value = .12
    a = N.n("ShaderNodeVertexColor", layer_name="col")
    N.l(a.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 0
    N.l(b.outputs[0], o.inputs[0]); return m, b

def paper(name, print_, glow=0.0, through=.62, rough=.55):
    """Tissue: half of the light goes through and takes the dye with it."""
    key = f"paper_{name}"
    if key in D.materials: return D.materials[key]
    m, N = material(key); o = N.n("ShaderNodeOutputMaterial"); t = N.n("ShaderNodeTexImage"); t.image = img(PRN / f"{print_}.png")
    d = N.n("ShaderNodeBsdfPrincipled"); d.inputs["Roughness"].default_value = rough; d.inputs["Specular IOR Level"].default_value = .3; N.l(t.outputs[0], d.inputs["Base Color"])
    tr = N.n("ShaderNodeBsdfTranslucent"); gm = N.n("ShaderNodeGamma"); gm.inputs[1].default_value = 1.15; N.l(t.outputs[0], gm.inputs[0]); N.l(gm.outputs[0], tr.inputs[0])
    mx = N.n("ShaderNodeMixShader"); mx.inputs[0].default_value = through; N.l(d.outputs[0], mx.inputs[1]); N.l(tr.outputs[0], mx.inputs[2]); last = mx.outputs[0]
    e = N.n("ShaderNodeEmission", name="glow"); N.l(gm.outputs[0], e.inputs[0]); e.inputs[1].default_value = glow
    ad = N.n("ShaderNodeAddShader"); N.l(last, ad.inputs[0]); N.l(e.outputs[0], ad.inputs[1]); N.l(ad.outputs[0], o.inputs[0]); return m

def set_glow(name, v): D.materials[f"paper_{name}"].node_tree.nodes["glow"].inputs[1].default_value = v

# ---------------------------------------------------------------- mesh building
class Build:
    """Collects boxes and quads with colour and material slot, makes one mesh."""
    def __init__(s): s.v, s.f, s.m, s.c = [], [], [], []
    def quad(s, pts, mat, col):
        i = len(s.v); s.v += [tuple(p) for p in pts]; s.f.append(tuple(range(i, i + len(pts)))); s.m.append(mat); s.c.append(col)
    def box(s, c, d, mat, col, top=None):
        x, y, z = c; a, b, h = d[0] / 2, d[1] / 2, d[2] / 2
        P = [(x + sx * a, y + sy * b, z + sz * h) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
        for q in ((0, 1, 5, 4), (1, 3, 7, 5), (3, 2, 6, 7), (2, 0, 4, 6)): s.quad([P[i] for i in q], mat, col)
        s.quad([P[i] for i in (4, 5, 7, 6)], mat if top is None else top, col); s.quad([P[i] for i in (2, 3, 1, 0)], mat, col)
    def tube(s, a, b, r, mat, col, n=8, r2=None):
        a, b = Vector(a), Vector(b); z = (b - a).normalized(); x = z.orthogonal().normalized(); y = z.cross(x); r2 = r if r2 is None else r2
        A = [a + (x * math.cos(t) + y * math.sin(t)) * r for t in [k * 2 * math.pi / n for k in range(n)]]
        B = [b + (x * math.cos(t) + y * math.sin(t)) * r2 for t in [k * 2 * math.pi / n for k in range(n)]]
        for k in range(n): s.quad([A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]], mat, col)
        s.quad(B, mat, col); s.quad(A[::-1], mat, col)
    def dome(s, c, r, h, mat, col, n=14, rings=6):
        P = [[(c[0] + r * math.cos(k * 2 * math.pi / n) * math.cos(j * math.pi / 2 / rings) * (1 + .12 * math.sin(j * math.pi / rings)),
               c[1] + r * math.sin(k * 2 * math.pi / n) * math.cos(j * math.pi / 2 / rings) * (1 + .12 * math.sin(j * math.pi / rings)), c[2] + h * math.sin(j * math.pi / 2 / rings)) for k in range(n)] for j in range(rings + 1)]
        for j in range(rings):
            for k in range(n): s.quad([P[j][k], P[j][(k + 1) % n], P[j + 1][(k + 1) % n], P[j + 1][k]], mat, col)
    def mesh(s, name, mats):
        me = D.meshes.new(name); me.from_pydata(s.v, [], s.f); [me.materials.append(m) for m in mats]
        me.polygons.foreach_set("material_index", s.m)
        a = me.color_attributes.new("col", "FLOAT_COLOR", "CORNER"); arr = np.repeat(np.array([(*c, 1) for c in s.c], np.float32), [len(f) for f in s.f], axis=0)
        a.data.foreach_set("color", arr.ravel()); me.update(); return me

WALLS = [(.80, .42, .30), (.86, .60, .34), (.84, .74, .58), (.62, .72, .78), (.80, .48, .44), (.90, .82, .70), (.52, .66, .62), (.72, .36, .26), (.88, .68, .50)]
CLOTH = [(.75, .1, .12), (.95, .75, .15), (.1, .35, .6), (.9, .88, .8), (.1, .5, .35), (.85, .3, .5), (.95, .45, .1)]

def house(R, w, d, h, detail=1):
    """One house round the origin. Slots: 0 wall, 1 roof, 2 window, 3 dark, 4 metal, 5 tank, 6 cloth, 7 bulb."""
    B = Build(); col = R.choice(WALLS); col = tuple(max(0, c + R.uniform(-.05, .05)) for c in col); trim = tuple(min(1, c * 1.12 + .05) for c in col)
    roof = (.62, .50, .42) if R.random() < .5 else (.55, .52, .50)
    B.box((0, 0, h / 2), (w, d, h), 0, col, top=1)
    B.c[-2] = roof
    ph = R.uniform(.75, 1.05); th = .16
    gap = R.random() < .3
    for sx, sy, lx, ly in ((0, -1, w, th), (0, 1, w, th), (-1, 0, th, d - 2 * th - .004), (1, 0, th, d - 2 * th - .004)):
        cx, cy = sx * (w / 2 - th / 2), sy * (d / 2 - th / 2)
        if gap:   # pierced parapet: posts and rail
            L = max(lx, ly); n = int(L / .32)
            for k in range(n + 1):
                q = -L / 2 + L * k / n; B.box((cx + (q if ly == th else 0), cy + (q if lx == th else 0), h + ph * .42), (.13, .13, ph * .84), 0, trim)
            B.box((cx, cy, h + ph * .92), (lx, ly, ph * .16), 0, trim)
        else:
            B.box((cx, cy, h + ph / 2), (lx, ly, ph), 0, col); B.box((cx, cy, h + ph + .04), (lx + (.1 if lx > ly else 0), ly + .1 * (1 if lx > ly else 0) + (0 if lx > ly else -.1), .08), 0, trim)
    fl = max(2, int(h / 3.2)); fh = h / fl
    for j in range(fl):
        z = j * fh
        B.box((0, 0, z + fh - .06), (w + .5, d + .5, .10), 0, trim)
        for side, L, off in ((0, w, d / 2), (1, w, d / 2), (2, d, w / 2), (3, d, w / 2)):
            n = max(1, int(L / 2.3)); sg = -1 if side in (0, 2) else 1
            for k in range(n):
                if R.random() < .12: continue
                q = -L / 2 + L * (k + .5) / n; ww, wh = R.choice(((.9, 1.35), (1.1, 1.5), (.75, 1.2))); zz = z + fh * .48; warm = R.random()
                em = (1.0, .55 + .2 * R.random(), .2 + .2 * R.random()) if warm < .42 else ((.55, .75, 1.0) if warm < .47 else (0, 0, 0)); s_ = R.uniform(.3, 1); em = tuple(e * s_ for e in em)
                e = .03
                def P(u, v, o): return (q + u, sg * (off + o), zz + v) if side < 2 else (sg * (off + o), q + u, zz + v)
                pts = [P(-ww / 2, -wh / 2, e), P(ww / 2, -wh / 2, e), P(ww / 2, wh / 2, e), P(-ww / 2, wh / 2, e)]
                B.quad(pts, 2, em)
                fr = .08
                for u, v, a, b in ((0, wh / 2, ww + .2, fr), (0, -wh / 2, ww + .3, fr), (-ww / 2, 0, fr, wh), (ww / 2, 0, fr, wh), (0, 0, .04, wh)):
                    c = P(u, v, .07); B.box(c, (a, .14, b) if side < 2 else (.14, a, b), 0, trim)
                if R.random() < .6: c = P(0, wh / 2 + .16, .28); B.box(c, (ww + .5, .56, .06) if side < 2 else (.56, ww + .5, .06), 0, trim)
    # on the roof
    if R.random() < .8:
        sw, sd, sh = R.uniform(1.9, 2.6), R.uniform(2.2, 3.0), 2.4; x, y = R.choice((-1, 1)) * (w / 2 - sw / 2), R.choice((-1, 1)) * (d / 2 - sd / 2)
        B.box((x, y, h + sh / 2), (sw, sd, sh), 0, col, top=1); B.box((x, y, h + sh + .05), (sw + .4, sd + .4, .1), 0, trim)
        dy = -1 if y > 0 else 1; B.quad([(x - .42, y + dy * (sd / 2 + .02), h + .05), (x + .42, y + dy * (sd / 2 + .02), h + .05), (x + .42, y + dy * (sd / 2 + .02), h + 2), (x - .42, y + dy * (sd / 2 + .02), h + 2)], 2, (.9, .5, .2) if R.random() < .4 else (0, 0, 0))
        if R.random() < .5: tz = h + sh + .1; B.tube((x, y, tz), (x, y, tz + 1.15), .55, 5, (.02, .02, .022) if R.random() < .6 else (.75, .73, .68), 18); B.tube((x, y, tz + 1.15), (x, y, tz + 1.35), .5, 5, (.02, .02, .022), 18, .2)
    if R.random() < .6:
        x, y = R.uniform(-w / 2 + .5, w / 2 - .5), R.uniform(-d / 2 + .5, d / 2 - .5); H = R.uniform(2, 3.6)
        B.tube((x, y, h), (x, y, h + H), .022, 4, (.3, .3, .3), 6)
        a = R.uniform(0, 3); dx, dy_ = math.cos(a), math.sin(a); B.tube((x - dx * .7, y - dy_ * .7, h + H - .1), (x + dx * .7, y + dy_ * .7, h + H - .1), .012, 4, (.4, .4, .4), 5)
        for k in range(7): q = -.65 + k * .21; l = .42 - k * .035; B.tube((x + dx * q - dy_ * l, y + dy_ * q + dx * l, h + H - .1), (x + dx * q + dy_ * l, y + dy_ * q - dx * l, h + H - .1), .008, 4, (.4, .4, .4), 4)
    if R.random() < .24:
        y = R.uniform(-d / 2 + .8, d / 2 - .8); z = h + 1.75; x0, x1 = -w / 2 + .3, w / 2 - .3
        for x in (x0, x1): B.tube((x, y, h), (x, y, z + .05), .02, 4, (.3, .25, .2), 5)
        B.tube((x0, y, z), (x1, y, z), .006, 4, (.6, .6, .6), 4); x = x0 + .3
        while x < x1 - .8:
            cw, ch = R.uniform(.4, 1.1), R.uniform(.6, 1.3); c = R.choice(CLOTH)
            for k in range(5): B.quad([(x + cw * k / 5, y + .05 * math.sin(k * 1.9), z), (x + cw * (k + 1) / 5, y + .05 * math.sin(k * 1.9 + 1.9), z), (x + cw * (k + 1) / 5, y + .12 * math.sin(k * 1.9 + 1.9), z - ch), (x + cw * k / 5, y + .12 * math.sin(k * 1.9), z - ch)], 6, c)
            x += cw + R.uniform(.1, .5)
    # a chain of bulbs round the parapet
    n = int(w / .42)
    for k in range(n + 1):
        for sy in (-1, 1):
            x = -w / 2 + w * k / n; z = h + ph + .16 - .10 * abs(math.sin(k * .8)); c = (1, .55, .16) if R.random() < .85 else (1, .25, .1)
            B.box((x, sy * (d / 2 + .02), z), (.05, .05, .06), 7, c)
    return B

def chhatri(h):
    B = Build(); c = (.82, .52, .36)
    B.box((0, 0, h / 2), (5, 5, h), 0, c, top=1); B.box((0, 0, h + .1), (5.6, 5.6, .2), 0, c)
    for k in range(8): a = k * math.pi / 4 + .39; B.tube((1.9 * math.cos(a), 1.9 * math.sin(a), h + .2), (1.9 * math.cos(a), 1.9 * math.sin(a), h + 2.9), .16, 0, c, 8)
    B.box((0, 0, h + 3), (5.0, 5.0, .22), 0, c); B.dome((0, 0, h + 3.1), 2.1, 2.3, 0, (.9, .8, .68)); B.tube((0, 0, h + 5.3), (0, 0, h + 6.6), .09, 4, (.7, .5, .15), 8, .02)
    return B

def city(seed=3, x=(-130, 130), y=(-60, 420), keep=lambda x, y: True, night=0.0):
    """Returns the materials that hold the night: windows and bulbs."""
    R = random.Random(seed); W, wb = window_mat(); wb.inputs["Emission Strength"].default_value = 2.6 * night
    m, N = material("bulb"); o = N.n("ShaderNodeOutputMaterial"); e = N.n("ShaderNodeEmission"); a = N.n("ShaderNodeVertexColor", layer_name="col"); N.l(a.outputs[0], e.inputs[0]); e.inputs[1].default_value = 16 * night + .15; N.l(e.outputs[0], o.inputs[0])
    try: m.cycles.emission_sampling = "NONE"; W.cycles.emission_sampling = "NONE"
    except Exception: pass
    cl, C = material("cloth"); o = C.n("ShaderNodeOutputMaterial"); a = C.n("ShaderNodeVertexColor", layer_name="col"); d1 = C.n("ShaderNodeBsdfDiffuse"); d2 = C.n("ShaderNodeBsdfTranslucent"); mx = C.n("ShaderNodeMixShader")
    C.l(a.outputs[0], d1.inputs[0]); C.l(a.outputs[0], d2.inputs[0]); C.l(d1.outputs[0], mx.inputs[1]); C.l(d2.outputs[0], mx.inputs[2]); C.l(mx.outputs[0], o.inputs[0])
    tk, T = material("tank"); o = T.n("ShaderNodeOutputMaterial"); a = T.n("ShaderNodeVertexColor", layer_name="col"); b = T.n("ShaderNodeBsdfPrincipled"); b.inputs["Roughness"].default_value = .45; T.l(a.outputs[0], b.inputs[0]); T.l(b.outputs[0], o.inputs[0])
    mats = [plaster("wall"), plaster("roof", "concrete_floor_worn_001", .22, dirt=.4), W, simple("dark", (.03, .03, .03)), simple("metal", (.45, .43, .4), .4, .8), tk, cl, m]
    protos = [(house(R, w := R.uniform(6.5, 9.5), d := R.uniform(7, 11), h := R.uniform(7, 15)).mesh(f"house{i}", mats), w, d, h) for i in range(22)]
    ch = [chhatri(h).mesh(f"chh{h}", mats) for h in (13, 17)]
    row = y[0]; pos = []
    while row < y[1]:
        q = x[0] + R.uniform(-4, 4); dep = 10.5
        while q < x[1]:
            me, w, d, h = R.choice(protos); turn = R.random() < .5
            wx = w
            if keep(q + wx / 2, row):
                if R.random() < .025: o = D.objects.new("chh", R.choice(ch)); wx = 6
                else: o = D.objects.new("h", me)
                o.location = (q + wx / 2, row + R.uniform(-1, 1), R.uniform(-2.5, 1.0)); o.rotation_euler[2] = (math.pi if turn else 0) + R.uniform(-.03, .03); link(o); pos.append((o.location.x, o.location.y, o.location.z + h, w, d))
            q += wx + (R.uniform(2.5, 4.5) if R.random() < .16 else R.uniform(.05, .5))
        row += dep + (3.2 if R.random() < .4 else .6)
    g = Build(); g.quad([(-900, -300, 0), (900, -300, 0), (900, 1500, 0), (-900, 1500, 0)], 0, (.3, .25, .2)); link(D.objects.new("ground", g.mesh("ground", mats)))
    return {"pos": pos, "window": wb, "bulb": e, "mats": mats}

# ---------------------------------------------------------------- sky
def sky(name, strength=1.0, sun_u=None, tint=(1, 1, 1), turn=0.0, sat=1.0):
    sc = bpy.context.scene; w = D.worlds.new("w"); sc.world = w
    try: w.use_nodes = True
    except Exception: pass
    N = Nodes(w); im = img(HDR / f"{name}.hdr")
    if sun_u is None:
        a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[::16, ::16, :3].sum(2); a = np.minimum(a, np.percentile(a, 99.9)); c = a.sum(0); u = (np.arange(len(c)) + .5) / len(c); z = (c ** 6 * np.exp(2j * np.pi * u)).sum(); sun_u = (np.angle(z) / 2 / np.pi) % 1
    th = -(sun_u - .5) * 2 * math.pi
    tc = N.n("ShaderNodeTexCoord"); mp = N.n("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, 0, th - math.pi / 2 + turn); N.l(tc.outputs["Generated"], mp.inputs[0])
    t = N.n("ShaderNodeTexEnvironment"); t.image = im; N.l(mp.outputs[0], t.inputs[0])
    hs = N.n("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat; N.l(t.outputs[0], hs.inputs["Color"])
    m = N.n("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); m.inputs[0].default_value = 1; m.inputs[7].default_value = (*tint, 1); N.l(hs.outputs[0], m.inputs[6])
    b = N.n("ShaderNodeBackground"); b.inputs[1].default_value = strength; N.l(m.outputs[2], b.inputs[0]); o = N.n("ShaderNodeOutputWorld"); N.l(b.outputs[0], o.inputs[0]); return b

def sun(az=0, el=7, power=3, col=(1, .62, .32), size=1.5):
    """az: degrees from +Y to the right."""
    l = D.lights.new("sun", "SUN"); l.energy = power; l.color = col; l.angle = math.radians(size); o = link(D.objects.new("sun", l)); a, e = math.radians(az), math.radians(el)
    o.rotation_euler = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))).to_track_quat("Z", "Y").to_euler(); return o

def camera():
    c = D.cameras.new("cam"); o = link(D.objects.new("cam", c)); bpy.context.scene.camera = o; c.sensor_fit = "HORIZONTAL"; c.sensor_width = 24; c.clip_end = 3000; c.clip_start = .005; return o

def aim(o, at, to, mm=50, f=0, focus=None, roll=0, wide=1.0):
    at, to = Vector(at), Vector(to); d = to - at
    q = d.to_track_quat("-Z", "Y") @ Matrix.Rotation(math.radians(roll), 3, "Z").to_quaternion()
    o.rotation_mode = "QUATERNION"; o.location = at; o.rotation_quaternion = q; o.data.lens = mm / wide
    o.data.dof.use_dof = bool(f)
    if f: o.data.dof.aperture_fstop = f; o.data.dof.focus_distance = focus or d.length

# ---------------------------------------------------------------- actors
class Actor:
    """verts(t) -> (n,3). Two shape keys hold the points one frame before and after; drivers run between them."""
    def __init__(s, name, verts, faces, mats, uv=None, smooth=True, mat_index=None, colours=None):
        s.fn = verts; p = verts(0.0); me = D.meshes.new(name); me.from_pydata([tuple(q) for q in p], [], faces); [me.materials.append(m) for m in mats]
        if mat_index is not None: me.polygons.foreach_set("material_index", mat_index)
        if uv is not None:
            l = me.uv_layers.new(name="uv"); vi = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", vi); l.data.foreach_set("uv", np.asarray(uv, np.float32)[vi].ravel())
        if colours is not None:
            a = me.color_attributes.new("col", "FLOAT_COLOR", "POINT"); a.data.foreach_set("color", np.asarray(colours, np.float32).ravel())
        if smooth: me.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
        s.o = link(D.objects.new(name, me)); s.o.shape_key_add(name="A"); s.k = s.o.shape_key_add(name="B")
        dr = s.k.driver_add("value").driver; dr.type = "SCRIPTED"; dr.expression = "frame/2"; s.k.slider_max = 1
        s.A = me.shape_keys.key_blocks["A"]; s.visible = lambda t: True
    @classmethod
    def of(cls, o, verts):
        """An object that exists already (a dressed person) moved by verts(t)."""
        s = cls.__new__(cls); s.fn = verts; s.o = o; o.shape_key_add(name="A"); s.k = o.shape_key_add(name="B"); dr = s.k.driver_add("value").driver; dr.type = "SCRIPTED"; dr.expression = "frame/2"; s.k.slider_max = 1
        s.A = o.data.shape_keys.key_blocks["A"]; s.visible = lambda t: True; return s
    def pose(s, t, dt=1 / 30, moving=True):
        v = s.visible(t); s.o.hide_render = not v
        if not v: return
        a, b = (s.fn(t - dt), s.fn(t + dt)) if moving else (s.fn(t),) * 2
        s.A.data.foreach_set("co", np.asarray(a, np.float32).ravel()); s.k.data.foreach_set("co", np.asarray(b, np.float32).ravel()); s.o.data.vertices.foreach_set("co", np.asarray(a, np.float32).ravel()); s.o.data.update()

def rot(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])

class KiteShape:
    """Paper, two bamboo spars, tail. Local axes: x right, z up, -y is the printed side with the string."""
    def __init__(s, g=22):
        s.g = g; u, v = np.meshgrid(np.linspace(-.5, .5, g + 1), np.linspace(-.5, .5, g + 1)); a, b = u.ravel(), v.ravel()
        s.x, s.z = a - b, a + b; s.x, s.z = s.x * 1.0, s.z * 1.0           # diamond, corners at +-1 -> scaled to +-.5
        s.x *= .5; s.z *= .5; s.uv = np.c_[s.x + .5, s.z + .5]
        n = g + 1; s.faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(g) for i in range(g)]; s.np = n * n
        s.tail = [(-.09, -.60), (.09, -.60), (0, -.44)]
        s.nt = 6; s.ns = 18; s.face2 = []; base = s.np + 3
        for q in range(2):
            for k in range(s.ns):
                for j in range(s.nt): a0 = base + q * (s.ns + 1) * s.nt; s.face2.append((a0 + k * s.nt + j, a0 + k * s.nt + (j + 1) % s.nt, a0 + (k + 1) * s.nt + (j + 1) % s.nt, a0 + (k + 1) * s.nt + j))
        s.uvall = np.vstack([s.uv, [[.45, .06], [.55, .06], [.5, .12]], np.zeros((2 * (s.ns + 1) * s.nt, 2))])
        s.allf = s.faces + [(s.np, s.np + 1, s.np + 2)] + s.face2; s.mi = [0] * (len(s.faces) + 1) + [1] * len(s.face2)
        s.thick = .0045
    def surf(s, x, z, t, ph, flap, bow):
        edge = np.clip(np.abs(x) * 2, 0, 1); low = np.clip(.5 - z, 0, 1)
        y = bow * (np.abs(x) ** 1.7) * 1.9 + .02 * np.sin(z * 5)                                                    # tips blown back
        y = y - .05 * np.exp(-((np.abs(x) - .22) ** 2 + (z + .16) ** 2) / .02) * (1 + .5 * np.sin(t * 9 + ph))         # belly of the two lower panels
        y = y + flap * .030 * np.sin(t * 34 + ph + z * 9 - np.abs(x) * 13) * edge * low + flap * .02 * np.sin(t * 21 + ph * 2 + x * 8) * low * np.clip(np.abs(x) * 6, 0, 1)
        return y
    def local(s, t, ph=0, flap=1, bow=.35):
        P = np.c_[s.x, s.surf(s.x, s.z, t, ph, flap, bow), s.z]
        w = .08 * math.sin(t * 17 + ph) * flap; T = np.array([[-.09 + w * .3, .03 + w, -.62], [.09 + w * .3, .03 + w, -.62], [0, .01, -.44]])
        out = [P, T]; k = np.linspace(0, 1, s.ns + 1)
        for q in range(2):
            if q == 0: X, Z = k * 0, -.5 + k
            else: X, Z = -.5 + k, .30 * (1 - (2 * k - 1) ** 2) + 0 * k
            Y = s.surf(X, Z, t, ph, flap, bow) + .006; ring = np.linspace(0, 2 * np.pi, s.nt, endpoint=False)
            C = np.c_[X, Y, Z]; tn = np.gradient(C, axis=0); tn /= np.linalg.norm(tn, axis=1)[:, None]; n1 = np.cross(tn, [0, 1, 0]); n1 /= np.linalg.norm(n1, axis=1)[:, None]; n2 = np.cross(tn, n1)
            out.append((C[:, None] + s.thick * (np.cos(ring)[None, :, None] * n1[:, None] + np.sin(ring)[None, :, None] * n2[:, None])).reshape(-1, 3))
        return np.vstack(out)
SHAPE = KiteShape()

def kite(name, print_, path, size=1.0, ph=0, flap=1, bow=.35, glow=0, through=.62):
    """path(t) -> position (3), 3x3 rotation"""
    def v(t):
        p, r = path(t); f = flap(t) if callable(flap) else flap; b = bow(t) if callable(bow) else bow
        return SHAPE.local(t, ph, f, b) * size @ r.T + np.asarray(p)
    a = Actor(name, v, SHAPE.allf, [paper(print_, print_, glow, through), simple("bamboo", (.42, .24, .10), .5)], SHAPE.uvall, True, SHAPE.mi); a.path = path; return a

def tube_faces(n, m): return [(k * m + j, k * m + (j + 1) % m, (k + 1) * m + (j + 1) % m, (k + 1) * m + j) for k in range(n - 1) for j in range(m)]

EYE = {"at": None, "f": 1.0}      # the lens of this frame, set by render.py: strings keep a width in pixels

def string(name, line, r, mat, n=60, m=5, px=None):
    """line(t) -> (n,3); r radius. With px the string is never thinner than so many pixels, near or far."""
    ring = np.linspace(0, 2 * np.pi, m, endpoint=False)
    def v(t):
        C = np.asarray(line(t), float); tn = np.gradient(C, axis=0); tn /= np.linalg.norm(tn, axis=1)[:, None] + 1e-9; h = np.array([.31, .17, .93]); n1 = np.cross(tn, h); n1 /= np.linalg.norm(n1, axis=1)[:, None] + 1e-9; n2 = np.cross(tn, n1)
        q = r(t) if callable(r) else r; q = np.broadcast_to(np.asarray(q, float), (len(C),))
        if px and EYE['at'] is not None: q = np.maximum(q, np.linalg.norm(C - EYE['at'], axis=1) * px / 2 / EYE['f'])
        q = q[:, None, None]
        return (C[:, None] + q * (np.cos(ring)[None, :, None] * n1[:, None] + np.sin(ring)[None, :, None] * n2[:, None])).reshape(-1, 3)
    return Actor(name, v, tube_faces(n, m), [mat])

def sag(a, b, s, n=60):
    k = np.linspace(0, 1, n)[:, None]; p = np.asarray(a) * (1 - k) + np.asarray(b) * k; p[:, 2] -= (4 * s * k * (1 - k))[:, 0]; return p

def thread(name="thread", col=(.95, .30, .22), emit=.25): return simple(name, col, .35, 0, emit, col)

# ---------------------------------------------------------------- render
def engine(w=1080, h=1920, spp=32, denoise=False, alpha=False, scale=1.0, depth=False):
    sc = bpy.context.scene; sc.render.engine = "CYCLES"; c = sc.cycles; c.device = "CPU"; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = denoise
    if denoise: c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.max_bounces = 5; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 4; c.transparent_max_bounces = 6; c.sample_clamp_indirect = 4; c.caustics_reflective = False; c.caustics_refractive = False
    r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, int(scale * 100); r.film_transparent = alpha; r.use_persistent_data = False; r.threads_mode = "AUTO"
    sc.view_settings.view_transform = "Standard"; sc.view_settings.look = "None"; sc.view_layers[0].use_pass_z = depth
    r.image_settings.media_type = "MULTI_LAYER_IMAGE" if depth else "IMAGE"
    r.image_settings.file_format = "OPEN_EXR_MULTILAYER" if depth else "OPEN_EXR"; r.image_settings.color_depth = "32" if depth else "16"; r.image_settings.exr_codec = "ZIP"
    if not depth: r.image_settings.color_mode = "RGBA"

def shoot(path, blur=.5):
    sc = bpy.context.scene; sc.render.use_motion_blur = blur > 0; sc.render.motion_blur_shutter = max(blur, .01); sc.frame_set(1); p = str(path); sc.render.filepath = p + ".part.exr"; bpy.ops.render.render(write_still=True)
    os.replace(p + ".part.exr", p)
