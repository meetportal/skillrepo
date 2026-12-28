"""Small tactile objects for motion-word-objects, seen straight from above, with alpha and a soft contact shadow.

  python tools/word_objects_blender.py <object> <out folder> [--font archivo900.ttf] [--frames a-b] [--samples 48]

Objects: bell slot tin level match.  Needs `pip install bpy`.  One unit is 100 px at the native size printed below.
Light always comes from the top left, so objects from different films sit together.
"""
import argparse, math, os
import bpy

ap = argparse.ArgumentParser()
ap.add_argument("object"); ap.add_argument("out")
ap.add_argument("--font"); ap.add_argument("--frames"); ap.add_argument("--samples", type=int, default=48)
ap.add_argument("--accent", default="#F84408"); ap.add_argument("--word", default="spam")
ap.add_argument("--scale", type=float, default=1.0)
A = ap.parse_args()
os.makedirs(A.out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
col = bpy.context.collection

def lin(h):
    h = h.lstrip("#"); v = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v) + (1,)

def mat(name, color, rough=.4, metal=0, coat=0, bump=0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(color)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    if bump:
        tc = n.new("ShaderNodeTexCoord"); mp = n.new("ShaderNodeMapping"); nz = n.new("ShaderNodeTexNoise"); bp = n.new("ShaderNodeBump")
        mp.inputs["Scale"].default_value = (1.2, 60, 60); nz.inputs["Scale"].default_value = 4; bp.inputs["Strength"].default_value = bump
        l = m.node_tree.links.new
        l(tc.outputs["Object"], mp.inputs["Vector"]); l(mp.outputs[0], nz.inputs["Vector"]); l(nz.outputs[0], bp.inputs["Height"]); l(bp.outputs[0], b.inputs["Normal"])
    return m

def add(name, verts, faces, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = bpy.data.objects.new(name, me); col.objects.link(o); me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o

def rrect(w, h, r, n=14):
    pts = []
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    return pts

def slab(name, outline, z0, z1, m, bevel=.05, hole=None):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"
    for pts in [outline] + ([hole] if hole else []):
        s = c.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, pts): p.co = (q[0], q[1], 0, 1)
    c.extrude = (z1 - z0) / 2 - bevel; c.bevel_depth = bevel; c.bevel_resolution = 5; c.offset = -bevel
    o = bpy.data.objects.new(name, c); o.location.z = (z0 + z1) / 2; col.objects.link(o); c.materials.append(m)
    return o

def tube(name, outline, z, depth, m):
    c = bpy.data.curves.new(name, "CURVE"); c.dimensions = "3D"
    s = c.splines.new("POLY"); s.points.add(len(outline) - 1); s.use_cyclic_u = True
    for p, q in zip(s.points, outline): p.co = (q[0], q[1], z, 1)
    c.bevel_depth = depth; c.bevel_resolution = 8
    o = bpy.data.objects.new(name, c); col.objects.link(o); c.materials.append(m)
    return o

def area(loc, size, power, target=(0, 0, 0), sy=None):
    d = bpy.data.lights.new("a", "AREA"); d.energy = power; d.size = size
    if sy: d.shape = "RECTANGLE"; d.size_y = sy
    o = bpy.data.objects.new("a", d); o.location = loc; col.objects.link(o)
    from mathutils import Vector
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

def stage(w, h):
    cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = max(w, h)
    o = bpy.data.objects.new("c", cam); o.location = (0, 0, 30); col.objects.link(o); sc.camera = o
    sc.render.resolution_x = int(w * 100 * A.scale); sc.render.resolution_y = int(h * 100 * A.scale); sc.render.film_transparent = True
    sc.render.engine = "CYCLES"; sc.cycles.samples = A.samples; sc.cycles.use_denoising = True; sc.cycles.device = "CPU"
    sc.cycles.max_bounces = 6; sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "Standard"; sc.view_settings.exposure = .18; sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGBA"
    p = add("floor", [(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [(0, 1, 2, 3)], mat("f", "#FFFFFF", 1), False); p.is_shadow_catcher = True
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
    nt = wd.node_tree; bg = nt.nodes["Background"]; tc = nt.nodes.new("ShaderNodeTexCoord"); rot = nt.nodes.new("ShaderNodeMapping")
    gr = nt.nodes.new("ShaderNodeTexGradient"); rp = nt.nodes.new("ShaderNodeValToRGB")
    rot.inputs["Rotation"].default_value = (0, 0, math.radians(35)); rot.inputs["Location"].default_value = (.5, 0, 0); rot.inputs["Scale"].default_value = (.5, .5, .5)
    rp.color_ramp.elements[0].color = (1.5, 1.5, 1.46, 1); rp.color_ramp.elements[1].color = (.13, .17, .145, 1); rp.color_ramp.elements[0].position = .36; rp.color_ramp.elements[1].position = .72; rp.color_ramp.interpolation = "EASE"
    for a, b in ((tc.outputs["Generated"], rot.inputs[0]), (rot.outputs[0], gr.inputs[0]), (gr.outputs[0], rp.inputs[0]), (rp.outputs[0], bg.inputs[0])): nt.links.new(a, b)
    bg.inputs[1].default_value = .75
    area((-7, 8, 12), 5, 900); area((9, -3, 8), 1.2, 160, sy=8)

def shoot(name):
    sc.render.filepath = os.path.join(A.out, name + ".png"); bpy.ops.render.render(write_still=True); clean(sc.render.filepath); print("wrote", name, flush=True)

def clean(path):
    """Take the faint veil of the shadow catcher away so no box shows on a flat ground."""
    import numpy as np
    im = bpy.data.images.load(path); w, h = im.size; a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)
    al = a[..., 3]; e = max(4, int(.02 * min(w, h)))
    ramp = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / e, 0, 1)
    al = np.clip((al - .09) / .91, 0, 1) * np.minimum.outer(ramp(h), ramp(w)); a[..., 3] = al
    im.pixels = a.ravel(); im.save(); bpy.data.images.remove(im)

def span(n):
    if not A.frames: return range(n)
    a, b = A.frames.split("-"); return range(int(a), min(n, int(b) + 1))

STEEL = lambda: mat("steel", "#D9DED6", .22, 1, bump=.035)
DARK = lambda: mat("dark", "#1B2620", .38, .1, .3)

if A.object == "bell":
    stage(3, 3)
    circ = lambda r: [(r*math.cos(i/96*math.tau), r*math.sin(i/96*math.tau)) for i in range(96)]
    slab("base", circ(1.0), 0, .26, STEEL(), .1)
    slab("well", circ(.74), .262, .27, DARK(), .001)
    n, m = 96, 20; acc = mat("acc", A.accent, .3, 0, .6)
    verts = [(0, 0, 0)]; faces = []
    prof = [(math.sin(t*math.pi/2) * .67, .30 * math.cos(t*math.pi/2) ** .8) for t in [j/m for j in range(1, m+1)]]
    verts[0] = (0, 0, .30)
    for r, z in prof: verts += [(r*math.cos(i/n*math.tau), r*math.sin(i/n*math.tau), z) for i in range(n)]
    faces += [(0, 1+i, 1+(i+1) % n) for i in range(n)]
    for j in range(m-1): faces += [(1+j*n+i, 1+(j+1)*n+i, 1+(j+1)*n+(i+1) % n, 1+j*n+(i+1) % n) for i in range(n)]
    dome = add("dome", verts, faces, acc)
    for i, z in enumerate((.27, .21, .16)):
        dome.location.z = z; dome.scale = (1, 1, 1 - i*.12); shoot(f"bell_{i}")

if A.object == "slot":
    stage(10, 3.8)
    steel = STEEL()
    slab("plate", rrect(8.8, 2.5, .3), 0, .22, steel, .07, hole=rrect(7.3, 1.05, .1))
    slab("inside", rrect(7.5, 1.25, .1), .0, .02, mat("k", "#070B09", 1), .002)
    for x in (-4.02, 4.02): slab("screw", [(x + .13*math.cos(i/40*math.tau), .13*math.sin(i/40*math.tau)) for i in range(40)], .2, .27, steel, .03)
    piv = bpy.data.objects.new("piv", None); col.objects.link(piv); piv.location = (0, .5, .16)
    fl = slab("flap", [(x, y - .5) for x, y in rrect(7.2, .98, .07)], -.03, .03, steel, .02); fl.parent = piv
    N = 9
    for i in span(N):
        piv.rotation_euler.x = -math.radians(82 * i / (N - 1)); 
        # the flap swings towards us, so it stays lit and in front of the dark
        shoot(f"slot_{i:02d}")

if A.object == "tin":
    stage(11.4, 7)
    steel = STEEL(); W, H, R, D = 9.0, 3.7, .8, 1.1
    ring = rrect(W, H, R)
    n = len(ring); lowr = rrect(W - .12, H - .12, R - .06)
    add("wall", [(x, y, D) for x, y in ring] + [(x, y, 0) for x, y in lowr], [(i, (i+1) % n, n + (i+1) % n, n + i) for i in range(n)], steel)
    slab("bottom", rrect(W - .1, H - .1, R - .05), 0, .08, mat("in", "#C2C9BF", .36, 1), .02)
    tube("bead", ring, D, .13, steel)
    c = bpy.data.curves.new("t", "FONT"); c.body = A.word; c.font = bpy.data.fonts.load(os.path.abspath(A.font)); c.size = 3.6; c.space_character = .99
    c.align_x = "CENTER"; c.extrude = .24; c.bevel_depth = .045; c.bevel_resolution = 4
    t = bpy.data.objects.new("t", c); col.objects.link(t); c.materials.append(mat("acc", A.accent, .33, 0, .5)); bpy.context.view_layer.update()
    t.visible_glossy = False   # no red slivers in the steel
    k = 7.15 / t.dimensions.x; t.scale = (k, k, 1); bpy.context.view_layer.update()
    bb = [t.matrix_world @ __import__("mathutils").Vector(v) for v in t.bound_box]
    t.location = (-.5 - (min(v.x for v in bb) + max(v.x for v in bb)) / 2, -(min(v.y for v in bb) + max(v.y for v in bb)) / 2 - .1, .42)
    w, h, r = W - .2, H - .2, R - .1; NX, NY = 420, 160; lidm = mat("lid", "#DDE2DA", .2, 1, bump=.03)
    def half(x):
        d = abs(x) - (w/2 - r); return h/2 if d <= 0 else h/2 - r + math.sqrt(max(0, r*r - d*d))
    def groove(x, y):
        """One pressed line parallel to the rim."""
        rr, a, b = r - .35, abs(x) - (w/2 - r), abs(y) - (h/2 - r)
        d = math.hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - rr
        return -.05 * math.exp(-(d/.07)**2) + .16 * (1 - (x/(w/2))**2) * (1 - (y/(h/2))**2)   # the sheet is very slightly domed
    def lid(front):
        z0 = D + .04; S = max(0, front + w/2); thick = .035; rin = .2
        Ro = math.sqrt(rin*rin + S*thick/math.pi) if S else rin
        # walk along the rolled part from the front inwards, radius shrinking turn by turn
        steps = 1600; th = 0; pos = [(front, z0)]; ds = S/steps if S else 0; rad = Ro
        for i in range(steps):
            th += ds/rad if rad else 0; rad = max(rin, Ro - thick*th/math.tau)
            pos.append((front - rad*math.sin(th), z0 + Ro - rad*math.cos(th)))
        V, F = [], []
        for i in range(NX + 1):
            x = -w/2 + w*i/NX; hh = half(x)
            if x >= front: px, pz = x, z0
            else: px, pz = pos[min(steps, int((front - x)/S*steps))]
            V += [(px, -hh + 2*hh*j/NY, pz + (groove(x, -hh + 2*hh*j/NY) if x >= front + .3 else 0)) for j in range(NY + 1)]
        q = NY + 1
        for i in range(NX): F += [(i*q+j, (i+1)*q+j, (i+1)*q+j+1, i*q+j+1) for j in range(NY)]
        return add("lid", V, F, lidm)
    N = 31
    for i in span(N):
        u = i/(N-1); e = u*u*(3 - 2*u)
        o = lid(-w/2 + e*(w - .9)); shoot(f"tin_{i:02d}"); bpy.data.objects.remove(o)

if A.object == "level":
    stage(11, 3.4)
    acc = mat("acc", A.accent, .36, 0, .4); dark = DARK()
    slab("body", rrect(9.2, 1.25, .14), 0, .5, acc, .07, hole=rrect(2.7, .62, .31))
    for x in (-4.4, 4.4): slab("cap", [(px + x, py) for px, py in rrect(.5, 1.33, .12)], 0, .56, dark, .07)
    slab("bed", rrect(2.9, .8, .3), 0, .06, mat("bed", "#F4F8EE", .6), .01)
    b = bpy.data.meshes.new("v"); 
    n, m = 40, 60; L, r = 2.44, .25; V = []; F = []
    for j in range(m + 1):
        x = -L/2 + L*j/m; e = min(1, (L/2 - abs(x))/r); rr = r*math.sqrt(max(1e-4, 1 - (1 - e)**2))
        V += [(x, rr*math.cos(i/n*math.tau), .32 + rr*math.sin(i/n*math.tau)) for i in range(n)]
    for j in range(m): F += [(j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n) for i in range(n)]
    add("vial", V, F, mat("vial", "#CFE08A", .08, 0, 1))
    shoot("level")

if A.object == "match":
    stage(2.4, 6.8)
    wood = mat("wood", "#E3C08F", .7, bump=.12); acc = mat("acc", A.accent, .55)
    slab("stick", [(x, y - .25) for x, y in rrect(.6, 5.2, .04)], .1, .42, wood, .03)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=(0, 2.32, .3)); o = bpy.context.object
    o.scale = (.47, .56, .34); o.data.materials.append(acc)
    for p in o.data.polygons: p.use_smooth = True
    shoot("match")
