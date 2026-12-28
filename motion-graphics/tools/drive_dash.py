#!/usr/bin/env python3
"""Path traced plates of a delivery van's dashboard, one per light (Blender as a python module).

  python tools/drive_dash.py                       all plates, 1188x2112, into out/drive/dash/
  python tools/drive_dash.py --only lamp2,screen   redo single layers (geom sky front lamp0..5 screen gauge)
  python tools/drive_dash.py --pct 30 --spp 24 --out DIR    look-dev
  python tools/drive_dash.py --preview             only compose preview.png from the plates on disk

How to add it up (linear light, * = per pixel):
  c  = sky*Wsky + front*Wfront + sum(lamp_i*Wi) + screen*Wscreen + gauge*Wgauge      (premultiplied)
  c += screen_mask * map(screen_uv) + screen_gloss * Wsky
  c += (1-alpha) * outside
sky.npy is empty on the glass of the nav screen (that part is screen_gloss.npy); front and lamps keep
their own reflections on the glass. The central 1080x1920 of a plate is the frame.
"""
import argparse, json, math, os, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'out', 'drive', 'dash')
FW, FH, OW, OH = 1080, 1920, 1188, 2112
CAM = np.array([0.0, 0.0, 1.75]); PITCH = 9.0; VFOV = 62.0
F = FH / 2 / math.tan(math.radians(VFOV / 2))              # focal length in frame pixels
_p = math.radians(PITCH)
RIGHT = np.array([1.0, 0, 0]); FWD = np.array([0, math.cos(_p), -math.sin(_p)]); UP = np.array([0, math.sin(_p), math.cos(_p)])
APERTURE = 0.0065                                          # lens opening in metres
LAMPS = [(4.4, 19, 6.4), (4.4, 11, 6.4), (4.4, 6.5, 6.4), (4.4, 3.6, 6.4), (4.4, 1.5, 6.4), (4.4, -0.7, 6.4)]
LAYERS = ['sky', 'front'] + ['lamp%d' % i for i in range(6)] + ['screen', 'gauge']


def ray(px, py):
    return FWD + RIGHT * ((px - FW / 2) / F) - UP * ((py - FH / 2) / F)


def P(px, py, d):
    """World point seen at frame pixel (px, py), d metres deep."""
    return CAM + ray(px, py) * d


def hit(px, py, o, n):
    r = ray(px, py)
    return CAM + r * (np.dot(np.asarray(o) - CAM, n) / np.dot(r, n))


def proj(p):
    v = np.asarray(p) - CAM
    d = v @ FWD
    return np.array([FW / 2 + F * (v @ RIGHT) / d, FH / 2 - F * (v @ UP) / d])


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def frame(o, n, up=(0, 0, 1)):
    """4x4: local x right, y up, z towards the viewer."""
    z = unit(n); x = unit(np.cross(up, z)); y = np.cross(z, x)
    m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, z, o
    return m


def local(m, x=0, y=0, z=0):
    return (m @ np.array([x, y, z, 1.0]))[:3]


def shift(m, x=0, y=0, z=0, rx=0, ry=0, rz=0):
    r = np.eye(4)
    for ang, (i, j) in ((rx, (1, 2)), (ry, (2, 0)), (rz, (0, 1))):
        a = math.radians(ang); q = np.eye(4)
        q[i, i] = q[j, j] = math.cos(a); q[i, j] = -math.sin(a); q[j, i] = math.sin(a)
        r = r @ q
    r[:3, 3] = (x, y, z)
    return m @ r


# the two things the film draws on: nav screen and speed gauge
_tilt = math.radians(17)
SCR = frame(P(540, 1245, 0.66), (0.03, -math.cos(_tilt), math.sin(_tilt)))
SW, SH = 0.3385, 0.1945
GAU = frame(P(92, 930, 0.86), (0.10, -0.97, 0.24))
GR = 0.0585
_A, _B = np.array([0, .640, 1.412]), np.array([0, .500, 1.242])           # sloped centre stack, top and bottom
FN = unit(np.cross(unit(_A - _B), (-1, 0, 0)))
FAS = frame((_A + _B) / 2, FN, unit(_A - _B))


def meta():
    c = [proj(local(SCR, sx * SW / 2, sy * SH / 2)) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))]
    g = proj(local(GAU)); rim = [np.linalg.norm(proj(local(GAU, GR * a, GR * b)) - g) for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1))]
    off = np.array([(OW - FW) / 2, (OH - FH) / 2])
    r = lambda v: [round(float(a), 4) for a in v]
    return {
        'plate_size': [OW, OH], 'frame_size': [FW, FH], 'frame_offset': [int(off[0]), int(off[1])],
        'camera': {'position': CAM.tolist(), 'pitch_down_deg': PITCH, 'vfov_deg_frame': VFOV,
                   'vfov_deg_plate': round(math.degrees(2 * math.atan(OH / 2 / F)), 4), 'focal_px': round(F, 3),
                   'axes': 'x right, y forward, z up', 'aperture_m': APERTURE, 'focus_m': 0.66},
        'screen': {'corners_plate_px_tl_tr_br_bl': [r(p + off) for p in c], 'corners_frame_px_tl_tr_br_bl': [r(p) for p in c],
                   'size_m': [SW, SH], 'corners_world': [r(local(SCR, sx * SW / 2, sy * SH / 2)) for sx, sy in ((-1, 1), (1, 1), (1, -1), (-1, -1))]},
        'gauge': {'centre_plate_px': r(g + off), 'centre_frame_px': r(g), 'radius_px_right_up_left_down': r(rim),
                  'radius_px': round(float(np.mean(rim)), 2),
                  'scale_deg': 'dial runs clockwise over the top from 225 (zero) to -45 (full), 0 = right, 90 = up',
                  'uv': 'gauge_uv: u right, v down, 0..1 over the disc, centre 0.5,0.5; needle from r=0.13 to r=0.80 of the radius'},
        'lamps_world': LAMPS,
        'formula': 'sum(W*layer) + screen_mask*map(screen_uv) + screen_gloss*Wsky + (1-alpha)*outside; plates are premultiplied',
    }


# ------------------------------------------------------------------------------------------- scene

def build():
    import bpy, bmesh
    from mathutils import Matrix
    rng = np.random.default_rng(7)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    col = sc.collection

    # ---- materials
    def mat(name, base, rough=.5, metal=0., grain=0., gsize=.0012, rvar=.12, cvar=.12, coat=0., sheen=0., dust=0., weave=0., spec=.5,
            scratch=0., aniso=0.):
        m = bpy.data.materials.new(name); m.use_nodes = True
        t = m.node_tree; N, L = t.nodes, t.links
        b = N['Principled BSDF']
        b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
        b.inputs['Coat Roughness'].default_value = .12; b.inputs['Sheen Weight'].default_value = sheen
        b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Anisotropic'].default_value = aniso
        co = N.new('ShaderNodeNewGeometry')

        def noise(scale, detail=3, vec=None):
            n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
            L.new(vec or co.outputs['Position'], n.inputs['Vector']); return n.outputs[0]

        def rng_(v, a, c, d, e):
            n = N.new('ShaderNodeMapRange'); L.new(v, n.inputs[0])
            for i, x in enumerate((a, c, d, e)): n.inputs[i + 1].default_value = x
            return n.outputs[0]

        def mul(a, c, op='MULTIPLY'):
            n = N.new('ShaderNodeMath'); n.operation = op
            for i, x in enumerate((a, c)):
                if isinstance(x, (int, float)): n.inputs[i].default_value = x
                else: L.new(x, n.inputs[i])
            return n.outputs[0]

        big, mid = noise(9, 2), noise(70, 2)
        # hands and cloths leave patches of other gloss
        r = mul(rng_(big, .3, .7, rough - rvar, rough + rvar), rng_(mid, .3, .7, -rvar * .5, rvar * .5), 'ADD')
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
        mix.inputs[6].default_value = (*[c * (1 - cvar) for c in base], 1); mix.inputs[7].default_value = (*[min(1, c * (1 + cvar)) for c in base], 1)
        L.new(mid, mix.inputs[0]); c = mix.outputs[2]
        if dust:
            sep = N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Normal'], sep.inputs[0])
            up = rng_(sep.outputs[2], .55, 1, 0, 1)
            spots = rng_(noise(1100, 2), .60, .74, 0, 1)
            film = rng_(noise(16, 3), .35, .75, .10, .55)
            d = mul(mul(up, mul(spots, film, 'ADD')), dust)
            m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; L.new(d, m2.inputs[0]); L.new(c, m2.inputs[6])
            m2.inputs[7].default_value = (.32, .30, .27, 1); c = m2.outputs[2]
            r = mul(r, mul(d, .5), 'ADD')
        L.new(c, b.inputs['Base Color']); L.new(r, b.inputs['Roughness'])
        h = None
        if grain:
            v = N.new('ShaderNodeTexVoronoi'); v.feature = 'F1'; v.inputs['Scale'].default_value = 1 / gsize
            wob = N.new('ShaderNodeVectorMath'); wob.operation = 'ADD'; L.new(co.outputs['Position'], wob.inputs[0])
            nn = N.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value = 260; L.new(co.outputs['Position'], nn.inputs['Vector'])
            sc_ = N.new('ShaderNodeVectorMath'); sc_.operation = 'SCALE'; sc_.inputs[3].default_value = gsize * 1.6
            L.new(nn.outputs[1], sc_.inputs[0]); L.new(sc_.outputs[0], wob.inputs[1]); L.new(wob.outputs[0], v.inputs['Vector'])
            h = mul(v.outputs[0], -grain * gsize * .5)
        if weave:
            h = mul(noise(1500, 2), weave * .0006)
        if scratch:
            st = N.new('ShaderNodeVectorMath'); st.operation = 'MULTIPLY'; L.new(co.outputs['Position'], st.inputs[0]); st.inputs[1].default_value = (30, 4000, 4000)
            h = mul(noise(1, 2, st.outputs[0]), scratch * .00012)
        if h is not None:
            bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = 1.0; bp.inputs['Strength'].default_value = 1.0
            L.new(h, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
        # bounced rays see a plain version, which is several times faster
        s = N.new('ShaderNodeBsdfPrincipled'); s.inputs['Base Color'].default_value = (*base, 1); s.inputs['Roughness'].default_value = max(rough, .25); s.inputs['Metallic'].default_value = metal
        lp = N.new('ShaderNodeLightPath'); mx_ = N.new('ShaderNodeMixShader'); L.new(lp.outputs['Is Camera Ray'], mx_.inputs[0]); L.new(s.outputs[0], mx_.inputs[1]); L.new(b.outputs[0], mx_.inputs[2])
        L.new(mx_.outputs[0], N['Material Output'].inputs['Surface'])
        return m

    pad = mat('pad', (.050, .051, .056), .50, grain=.42, gsize=.00095, dust=.16, sheen=.05)
    hard = mat('hard', (.055, .056, .060), .46, grain=.40, gsize=.0009, dust=.10)
    lower = mat('lower', (.042, .042, .044), .56, grain=.45, gsize=.0009, dust=.08)
    shell = mat('shell', (.036, .037, .040), .40, grain=.30, gsize=.0008, dust=.10)
    piano = mat('piano', (.006, .006, .007), .10, rvar=.05, coat=.5, dust=.10)
    black = mat('black', (.004, .004, .004), .7)
    satin = mat('satin', (.42, .42, .43), .30, metal=1, rvar=.07, scratch=.5)
    dark_metal = mat('dark_metal', (.13, .13, .14), .32, metal=1, rvar=.07, scratch=.4)
    rubber = mat('rubber', (.032, .032, .033), .68, weave=.35, dust=.30)
    leather = mat('leather', (.040, .038, .037), .40, grain=.45, gsize=.0011, rvar=.12)
    thread = mat('thread', (.34, .30, .24), .75, weave=.5)
    liner = mat('liner', (.20, .195, .185), .9, weave=1.3, sheen=.2)
    trim = mat('trim', (.085, .084, .083), .6, grain=.4, gsize=.0011)
    kraft = mat('kraft', (.36, .235, .13), .74, weave=.5, cvar=.10, dust=.05)
    tape = mat('tape', (.42, .30, .17), .22, rvar=.08, coat=.3)
    paper = mat('paper', (.62, .60, .56), .7, weave=.25, cvar=.05)
    paper2 = mat('paper2', (.46, .40, .30), .7, weave=.25, cvar=.05)
    red = mat('red', (.35, .02, .015), .35)
    mirror = mat('mirror', (.80, .82, .84), .035, metal=1, rvar=.02, cvar=.02)
    frit = mat('frit', (.004, .004, .005), .35)

    def glow(name, strength):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.55, .55, .55, 1); b.inputs['Roughness'].default_value = .5
        b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 0
        m['glow'] = strength
        return m
    tick = glow('tick', 5.0); tick_dim = glow('tick_dim', 1.4)

    # ---- mesh helpers
    def add(name, data, m, mx=None, smooth=True):
        o = bpy.data.objects.new(name, data); col.objects.link(o)
        if m: data.materials.append(m)
        if mx is not None: o.matrix_world = Matrix(np.asarray(mx).tolist())
        if smooth and hasattr(data, 'polygons'): data.polygons.foreach_set('use_smooth', [True] * len(data.polygons))
        return o

    def mesh(name, v, f, m, mx=None, smooth=True):
        me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, a)) for a in v], [], f); me.update()
        return add(name, me, m, mx, smooth)

    def box(name, size, m, mx, bev=.003, seg=3):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=size, verts=bm.verts)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        o = add(name, me, m, mx)
        if bev:
            b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.harden_normals = True
        return o

    def rrect(w, h, r, n=10, cx=0, cy=0):
        pts = []
        for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(n + 1):
                a = math.pi / 2 * (k + i / n)
                pts.append((cx + sx * (w / 2 - r) + r * math.cos(a), cy + sy * (h / 2 - r) + r * math.sin(a)))
        return pts

    def plate(name, outlines, depth, m, mx, bev=.0015, res=3):
        """Outline with holes, `depth` thick; front face at local z=0."""
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        for pts in outlines:
            s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
            for q, (x, y) in zip(s.points, pts): q.co = (x, y, 0, 1)
            s.use_cyclic_u = True; s.use_smooth = False
        cu.extrude = max(depth / 2 - bev, 0); cu.bevel_depth = bev; cu.offset = -bev; cu.bevel_resolution = res
        tmp = bpy.data.objects.new('t', cu); col.objects.link(tmp)
        me = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(tmp)
        o = add(name, me, m, shift(mx, 0, 0, -depth / 2))
        while len(me.materials) > 1: me.materials.pop()
        me.set_sharp_from_angle(angle=math.radians(32))
        return o

    def loft(name, prof, x0, x1, m, bow=None, nx=40, dense=8):
        """Rounded profile (y,z) drawn along x."""
        pr = np.array(prof, float); q = []
        for i in range(len(pr) - 1):                                   # catmull-rom
            a, b, c, d = pr[max(i - 1, 0)], pr[i], pr[i + 1], pr[min(i + 2, len(pr) - 1)]
            for t in np.linspace(0, 1, dense, endpoint=False):
                q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
        q.append(pr[-1]); q = np.array(q); xs = np.linspace(x0, x1, nx)
        v = [(x, y + (bow(x, y, z)[0] if bow else 0), z + (bow(x, y, z)[1] if bow else 0)) for x in xs for y, z in q]
        n = len(q); f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(nx - 1) for j in range(n - 1)]
        return mesh(name, v, f, m)

    def lathe(name, prof, m, mx, n=96, knurl=None):
        """Profile (radius, z) turned around local z; knurl=(i0,i1,count,depth)."""
        v, f = [], []
        for k in range(n):
            a = 2 * math.pi * k / n
            for i, (r, z) in enumerate(prof):
                if knurl and knurl[0] <= i <= knurl[1]: r = r - knurl[3] * (.5 + .5 * math.cos(a * knurl[2])) ** 2
                v.append((r * math.cos(a), r * math.sin(a), z))
        p = len(prof)
        for k in range(n):
            for i in range(p - 1): f.append((k * p + i, ((k + 1) % n) * p + i, ((k + 1) % n) * p + i + 1, k * p + i + 1))
        o = mesh(name, v, f, m, mx); o.data.set_sharp_from_angle(angle=math.radians(40)); return o

    def stitches(name, pts, nrm, m, step=.0058, length=.0042, r=.00055):
        """Slightly slanted thread stitches along a path."""
        pts = np.array(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); s = np.r_[0, np.cumsum(seg)]
        v, f = [], []
        for d in np.arange(step, s[-1] - step, step):
            at = lambda q: np.array([np.interp(q, s, pts[:, i]) for i in range(3)])
            c = at(d); t = unit(at(d + .001) - at(d - .001)); n = unit(nrm(c) if callable(nrm) else nrm); b = np.cross(n, t)
            t = unit(t + b * rng.normal(.10, .05)); b = np.cross(n, t); L_ = length * rng.uniform(.93, 1.04); base = len(v)
            for i in range(7):
                u = i / 6 * 2 - 1; rr = r * math.sqrt(max(1 - abs(u) ** 4, .04))
                for k in range(8):
                    a = k * math.pi / 4
                    v.append(c + t * u * L_ / 2 + b * rr * math.cos(a) * 1.15 + n * (rr * math.sin(a) + r * (.5 - 1.1 * u * u)))
            for i in range(6):
                for k in range(8): f.append((base + i * 8 + k, base + i * 8 + (k + 1) % 8, base + i * 8 + 8 + (k + 1) % 8, base + i * 8 + 8 + k))
        return mesh(name, v, f, m)

    # ---- dash top, one soft pad with a stitched lip
    def bow(x, y, z):
        s = np.clip((y - .80) / .25, 0, 1)
        return (-.10 * x * x * s * 2, -.10 * x * x * s)
    top = [(1.60, 1.500), (1.45, 1.512), (1.30, 1.514), (1.12, 1.512), (.98, 1.507), (.905, 1.494), (.868, 1.470), (.858, 1.444), (.868, 1.425), (.885, 1.41)]
    loft('dash_top', top, -.85, .85, pad, bow)
    loft('dash_low', [(.90, 1.425), (.862, 1.418), (.80, 1.405), (.74, 1.402), (.69, 1.40), (.66, 1.37)], -.85, .85, lower)
    xs = np.linspace(-.8, .8, 400)
    for yy, zz in ((.918, 1.4990), (.933, 1.5015)):
        stitches('st', [(x, yy + bow(x, yy, zz)[0], zz + bow(x, yy, zz)[1]) for x in xs], (0, -.3, 1), thread)
    # defroster grille under the glass
    for i in range(150):
        box('defrost', (.0035, .055, .004), black, frame((-.55 + i * .0074, 1.41, 1.5135), (0, 0, 1), (0, 1, 0)), 0)
    # satin line under the lip
    loft('dash_line', [(.862, 1.432), (.853, 1.430), (.850, 1.425), (.853, 1.420), (.862, 1.418)], -.85, .85, satin, nx=4)

    # ---- mat with parcel and letters
    mx = frame((.15, 1.165, 1.5165), (0, -.015, 1), (0, 1, 0))
    plate('mat_rim', [rrect(.44, .25, .02), rrect(.428, .238, .015)], .0060, rubber, shift(mx, z=.0055), .0015)
    plate('mat', [rrect(.436, .246, .018)], .002, rubber, shift(mx, z=.0015), .0005)
    for i in range(29): box('rib', (.42, .0032, .0022), rubber, shift(mx, 0, -.112 + i * .008, .0022), .0007, 2)
    pz = .0035
    q = shift(mx, .070, .022, pz + .052, rz=-14)
    b = box('parcel', (.150, .115, .104), kraft, q, .0028, 3)
    box('tape_top', (.151, .034, .1046), tape, shift(q, 0, .004, .0001), .0028, 3)
    box('label', (.058, .0006, .040), paper, shift(q, .028, -.0577, .010, ry=1.5), .0002, 1)
    # string round the parcel would hide the tape: two letters lean on it instead
    ee = shift(q, -.082, -.071, .002, rx=78, ry=0, rz=0); ee = shift(ee, rz=4)
    box('lean', (.150, .102, .0022), paper, ee, .0007, 2)
    mesh('flap', [(-.074, .050, .0013), (.074, .050, .0013), (.006, -.006, .0030), (-.006, -.006, .0030)], [(0, 3, 2, 1)], paper, ee, False)
    box('stamp', (.017, .020, .0004), red, shift(ee, .060, .036, .0022), .0001, 1)
    e = shift(mx, -.055, .012, pz + .0015, rz=9)
    for i, (m_, w, h, a, dx) in enumerate(((paper, .162, .114, 9, 0), (paper2, .150, .105, -6, .012), (paper, .155, .108, 3, -.006), (paper, .162, .114, -13, .008))):
        ee = shift(e, dx, i * .002, i * .0026, rz=a, rx=.6 * i)
        box('letter', (w, h, .0018), m_, ee, .0006, 2)
        if i == 3:                                                     # flap of the envelope
            mesh('flap', [(-w / 2 + .002, h / 2 - .001, .0012), (w / 2 - .002, h / 2 - .001, .0012), (.006, -.004, .0024), (-.006, -.004, .0024)], [(0, 3, 2, 1)], paper, ee, False)

    # ---- nav screen: glass in a thin metal edge in a soft hooded housing
    G = .0115
    gw, gh = SW + 2 * G, SH + 2 * G
    # glass front with the fingerprints
    me = bpy.data.meshes.new('screen')
    sx, sy = SW / 2, SH / 2
    me.from_pydata([(-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(name='uv')
    for l, c in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = c
    H, W = 900, 1566
    from scipy.ndimage import gaussian_filter
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); smud = np.zeros((H, W), np.float32)
    big = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), 60); big = np.clip((big / big.std() + .3) * .35, 0, 1)
    for k in range(17):                                                # finger tips, some dragged
        cx, cy = rng.uniform(.06, .94) * W, rng.uniform(.10, .92) * H; a = rng.uniform(-.5, .5) + 1.35; s1, s2 = rng.uniform(26, 34), rng.uniform(34, 48)
        if k % 5 == 0: s2 *= 4.5
        u = (xx - cx) * math.sin(a) - (yy - cy) * math.cos(a); w = (xx - cx) * math.cos(a) + (yy - cy) * math.sin(a)
        ridg = .6 + .4 * np.sin(np.hypot(u, w * .7 + 25) / 1.45 + 1.2 * np.sin(u / 11)) if k % 5 else .7 + .3 * np.sin(u / 2.1)
        smud += np.exp(-((u / s1) ** 2 + (w / s2) ** 2) ** 2) * ridg * rng.uniform(.25, .8)
    wipe = gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), (1.2, 70)); wipe = np.clip(wipe / wipe.std() * .25, 0, 1)
    spk = gaussian_filter((rng.random((H, W)) > .9993).astype(np.float32) * rng.random((H, W)).astype(np.float32), .8) * 5
    edge = np.exp(-np.minimum(np.minimum(xx, W - xx), H - yy) / 22)     # dust gathers in the corners of the glass
    dst = np.clip(spk + edge * .12 + .05 * big, 0, 1)
    img = bpy.data.images.new('smudge', W, H, float_buffer=True, is_data=True)
    img.pixels.foreach_set(np.dstack([np.clip(smud * .8 + big * .35 + wipe * .25, 0, 1), dst, 0 * dst, 0 * dst + 1])[::-1].astype(np.float32).ravel())
    m = bpy.data.materials.new('screen_glass'); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; b = N['Principled BSDF']
    im = N.new('ShaderNodeTexImage'); im.image = img; sp = N.new('ShaderNodeSeparateColor'); L.new(im.outputs[0], sp.inputs[0])
    r = N.new('ShaderNodeMapRange'); L.new(sp.outputs[0], r.inputs[0]); r.inputs[3].default_value = .045; r.inputs[4].default_value = .34; L.new(r.outputs[0], b.inputs['Roughness'])
    c = N.new('ShaderNodeMix'); c.data_type = 'RGBA'; c.inputs[6].default_value = (.0015, .0015, .0018, 1); c.inputs[7].default_value = (.20, .19, .18, 1)
    ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; L.new(sp.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = .06; L.new(sp.outputs[1], ad.inputs[2]); L.new(ad.outputs[0], c.inputs[0])
    L.new(c.outputs[2], b.inputs['Base Color'])
    b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 0
    ge = N.new('ShaderNodeNewGeometry'); st = N.new('ShaderNodeMath'); st.name = 'shine'; st.operation = 'MULTIPLY_ADD'; L.new(ge.outputs['Backfacing'], st.inputs[0]); L.new(st.outputs[0], b.inputs['Emission Strength'])
    scr = add('screen', me, m, SCR, False)
    plate('scr_border', [rrect(gw, gh, .010), rrect(SW, SH, .0002, 1)], .004, piano, shift(SCR, z=.0002), .0001, 0)
    plate('scr_edge', [rrect(gw + .0044, gh + .0044, .012), rrect(gw - .0002, gh - .0002, .010)], .010, satin, shift(SCR, z=.0018), .0009)
    ow, oh = gw + .026, gh + .030
    plate('scr_house', [rrect(ow, oh, .020, 14, 0, -.002), rrect(gw + .004, gh + .004, .012)], .052, shell, shift(SCR, z=.0085), .0042, 5)
    plate('scr_back', [rrect(ow - .004, oh - .004, .019, 14, 0, -.002)], .030, shell, shift(SCR, z=-.040), .010, 5)
    # hood that keeps the sun off
    plate('scr_hood', [[(x, y) for x, y in rrect(ow, .034, .0075, 8, 0, oh / 2 - .0165)]], .001, shell, shift(SCR, z=-.045), .0004)
    box('scr_brow', (ow - .046, .0060, .040), shell, shift(SCR, 0, oh / 2 - .0040, .006, rx=-3), .0024, 4)
    stitches('st', [local(SCR, x, oh / 2 - .0002, -.028) for x in np.linspace(-.15, .15, 60)], unit(SCR[:3, 1]), thread)

    # ---- centre stack: a panel with real openings
    PW, PH = .322, .206
    loc = lambda px, py: (np.linalg.inv(FAS) @ np.r_[hit(px, py, local(FAS), FN), 1])[:2]
    v1, v2 = loc(300, 1628), loc(780, 1628); vw, vh = .118, .036
    kn = [loc(px, 1800) for px in (300, 540, 780)]
    sw_ = [loc(px, 1628) for px in (497, 540, 583)]
    circ = lambda c, r, n=48: [(c[0] + r * math.cos(2 * math.pi * k / n), c[1] + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
    holes = [rrect(vw, vh, .009, 10, *v) for v in (v1, v2)] + [circ(c, .0265) for c in kn]
    plate('stack', [rrect(PW, PH, .014)] + holes, .010, hard, shift(FAS, z=.006), .0016)
    plate('stack_back', [rrect(PW, PH, .012)], .004, black, shift(FAS, z=-.040), .0005)
    plate('stack_side', [rrect(PW, PH, .012), rrect(PW - .008, PH - .008, .010)], .050, black, shift(FAS, z=.001), .0005)
    plate('stack_line', [rrect(PW + .005, PH + .005, .016), rrect(PW - .0006, PH - .0006, .014)], .012, dark_metal, shift(FAS, z=.0072), .0008)
    for s in (-1, 1):                                                  # padded cheeks left and right
        o = plate('cheek', [rrect(.34, PH + .06, .022, 10, s * (PW / 2 + .0035 + .17), -.01)], .060, pad, shift(FAS, z=.016), .013, 7)
        x = s * (PW / 2 + .022)
        stitches('st', [local(FAS, x, y, .0163) for y in np.linspace(-.12, .10, 60)], FN, thread)
    for c in (v1, v2):
        V = shift(FAS, c[0], c[1], .006)
        plate('v_ring', [rrect(vw + .001, vh + .001, .0095), rrect(vw - .0055, vh - .0055, .0065)], .010, dark_metal, shift(V, z=.0018), .0010)
        for i in range(4): box('slat', (vw - .006, .0085, .0014), hard, shift(V, 0, -.0120 + i * .0080, -.0075, rx=62), .0006, 2)
        for i in range(9): box('vane', (.0012, vh, .012), black, shift(V, -.048 + i * .012, 0, -.022, ry=18), 0)
        box('tab', (.014, .0072, .010), satin, shift(V, .004, -.0002, -.0025, rx=-8), .0016, 3)
        plate('v_well', [rrect(vw + .004, vh + .004, .010), rrect(vw - .003, vh - .003, .008)], .036, black, shift(V, z=-.004), .0003)
    for i, c in enumerate(kn):
        K = shift(FAS, c[0], c[1], .006)
        lathe('k_well', [(.0268, .0008), (.0258, .0014), (.0246, .0004), (.0243, -.010), (.018, -.012), (.0, -.012)], black, K)
        lathe('k_ring', [(.0266, .0000), (.0264, .0016), (.0254, .0020), (.0247, .0012), (.0247, -.004)], satin, K)
        lathe('knob', [(.0205, -.010), (.0205, .0110), (.0202, .0125), (.0193, .0135), (.0180, .0137)], dark_metal, K, 720, (0, 2, 60, .0008))
        lathe('k_cap', [(.0181, .0125), (.0180, .0134), (.0172, .0132), (.014, .0122), (.0, .0118)], hard, K)
        a = (128, 90, 40)[i]
        T = shift(K, rz=a - 90)
        box('k_mark', (.0014, .0062, .0008), tick, shift(T, 0, .0137, .0124, rx=6), .0003, 2)
        for k in range(11):                                            # dots of light round the knob
            g = math.radians(225 - 27 * k)
            lathe('k_dot', [(.0007, 0), (.0006, .0003), (0, .0003)], tick_dim, shift(K, .0298 * math.cos(g), .0298 * math.sin(g), 0), 12)
    for i, c in enumerate(sw_):
        S = shift(FAS, c[0], c[1], .006)
        plate('sw_gap', [rrect(.0152, .0365, .0034)], .0012, black, shift(S, z=.0004), .0002)
        box('switch', (.0138, .0350, .009), hard if i != 1 else piano, shift(S, z=.0005, rx=(3, 0, -3)[i]), .0022, 4)
        if i == 1:
            tri = lambda s: [(s * math.cos(math.radians(a)), s * math.sin(math.radians(a)) - .0008) for a in (90, 210, 330)]
            plate('hazard', [tri(.0050), tri(.0033)], .0006, red, shift(S, 0, .004, .0053), .0001, 0)
        box('sw_led', (.0052, .0011, .0006), tick_dim, shift(S, 0, -.0115, .0052, rx=(3, 0, -3)[i]), .0002, 1)

    # ---- instruments under their own hood
    dial = mat('dial', (.008, .008, .010), .45, rvar=.05, dust=0)
    BC = -.082
    plate('bin_hood', [rrect(.330, .160, .070, 24, BC, -.002), rrect(.314, .144, .062, 24, BC, -.002)], .105, pad, shift(GAU, z=.062), .0045, 5)
    plate('bin_back', [rrect(.320, .150, .065, 24, BC, -.002)], .004, shell, shift(GAU, z=-.006), .0005)
    stitches('st', [local(GAU, BC + x, y, .046) for x, y in rrect(.3312, .1612, .0706, 24, 0, -.002)[:75]],
             lambda c: unit(c - local(GAU, BC, -.03, .046)), thread)
    for k, dx in enumerate((0, -.150)):
        g = shift(GAU, dx); s = GR / .0585
        lathe('g_face', [(GR, .0), (GR * .62, .0), (GR * .60, -.0012), (GR * .2, -.0012), (0, -.0012)], dial, g, 128)
        lathe('g_ring', [(GR - .0002, -.004), (GR, .008), (GR + .0014, .0100), (GR + .0032, .0098), (GR + .0044, .0070), (GR + .0050, -.004)], satin, g, 160)
        lathe('g_hub', [(.0070, -.002), (.0070, .0052), (.0064, .0062), (.0050, .0066), (0, .0068)], shell, g, 64)
        for i in range(61):
            a = math.radians(225 - 270 * i / 60); maj = i % 10 == 0; med = i % 5 == 0
            ln = .0100 if maj else .0066 if med else .0040
            box('g_tick', (ln, .0017 if maj else .0010 if med else .0006, .0004), tick if maj or med else tick_dim,
                shift(g, (GR * .93 - ln / 2) * math.cos(a), (GR * .93 - ln / 2) * math.sin(a), .0003, rz=math.degrees(a)), 0)
        pts = [(math.cos(math.radians(225 - 270 * i / 90)), math.sin(math.radians(225 - 270 * i / 90))) for i in range(91)]
        v = [(x * r_, y * r_, .0003) for x, y in pts for r_ in (GR * .952, GR * .960)]
        mesh('g_arc', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(90)], tick_dim, g, False)

    # ---- steering wheel, cut by the frame
    tw = math.radians(27)
    WH = frame(P(-392, 1545, .56), (.05, -math.cos(tw), math.sin(tw))); R, rr = .1835, .0150
    v, f = [], []; nu, nv = 256, 32
    for i in range(nu):
        a = 2 * math.pi * i / nu; fat = 1 + .10 * math.exp(-(((math.degrees(a) + 180) % 360 - 180 - 52) / 14) ** 2)
        for j in range(nv):
            c = 2 * math.pi * j / nv; rad = rr * fat
            v.append(((R + rad * .92 * math.cos(c)) * math.cos(a), (R + rad * .92 * math.cos(c)) * math.sin(a), rad * 1.1 * math.sin(c)))
    for i in range(nu):
        for j in range(nv): f.append((i * nv + j, ((i + 1) % nu) * nv + j, ((i + 1) % nu) * nv + (j + 1) % nv, i * nv + (j + 1) % nv))
    mesh('rim', v, f, leather, WH)
    ca = math.radians(130)                                             # seam on the inner side of the rim
    stitches('st', [local(WH, (R + rr * .93 * math.cos(ca)) * math.cos(a), (R + rr * .93 * math.cos(ca)) * math.sin(a), rr * 1.1 * math.sin(ca)) for a in np.linspace(-1.4, 1.4, 160)],
             lambda c: unit(c - (lambda q: local(WH, *(unit(np.r_[q[:2], 0]) * R)))((np.linalg.inv(WH) @ np.r_[c, 1])[:3])), thread, .0062, .0052, .0007)
    for a in (-6,):
        s = shift(WH, rz=a)
        box('spoke', (.150, .040, .016), shell, shift(s, .102, 0, -.010, ry=6), .006, 4)
        box('spoke_t', (.105, .046, .008), satin, shift(s, .120, 0, -.014, ry=6), .003, 4)
        for k, y in enumerate((.008, -.008)): box('sp_btn', (.020, .0125, .006), piano, shift(s, .140, y, -.0035, ry=6), .002, 3)
    lathe('hub', [(.075, -.03), (.075, .0), (.07, .012), (.0, .02)], shell, WH)

    # ---- windscreen: painted edge with dots, pillars, roof, mirror, visor
    base, topp = np.array([0, 1.48, 1.505]), np.array([0, .900, 2.070])
    wn = unit(np.cross(topp - base, (1, 0, 0)))
    if wn[1] > 0: wn = -wn

    def outline(off, n=14, r=85):
        c = [(1072 - off, 1010), (1032 - off, 128 + off), (48 + off, 128 + off), (8 + off, 1010)]; out = []
        for i, p in enumerate(c):
            if i in (0, 3): out.append(np.array(p, float)); continue
            p = np.array(p, float); a = unit(np.array(c[i - 1]) - p); b_ = unit(np.array(c[i + 1]) - p); rr_ = r - off * .5
            for t in np.linspace(0, 1, n): out.append((1 - t) ** 2 * (p + a * rr_) + 2 * t * (1 - t) * p + t * t * (p + b_ * rr_))
        return out
    a_, b_ = outline(-150), outline(13); v = [hit(*p, base, wn) for p in a_ + b_]; n = len(a_)
    mesh('frit', v, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], frit, None, False)
    v, f = [], []
    for off, rad, st in ((17, 2.6, 7.5), (24, 1.9, 7.5), (30, 1.2, 7.5)):
        o = np.array(outline(off)); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]
        for d in np.arange(st if off in (17, 30) else st * 1.5, s[-1], st):
            c = [np.interp(d, s, o[:, 0]), np.interp(d, s, o[:, 1])]; k0 = len(v)
            v += [hit(c[0] + rad * math.cos(k * math.pi / 4), c[1] + rad * math.sin(k * math.pi / 4), base, wn) for k in range(8)]; f.append(tuple(range(k0, k0 + 8)))
    mesh('frit_dots', v, f, frit, None, False)
    for s in (-1, 1):
        lo, hi = P(540 + s * 582, 1060, 1.16), P(540 + s * 545, 40, .765); d = hi - lo; mid = (lo + hi) / 2
        n_ = CAM - mid; n_ = unit(n_ - (n_ @ unit(d)) * unit(d)); M = frame(mid, n_, unit(d)); M = shift(M, s * .024, 0, -.012, ry=-s * 14)
        box('pillar', (.088, np.linalg.norm(d) + .10, .040), trim, M, .013, 6)
        box('pillar_seal', (.007, np.linalg.norm(d) + .10, .012), rubber, shift(M, -s * .044, 0, -.012), .003, 3)
    loft('header', [(.905, 2.074), (.880, 2.062), (.858, 2.054), (.835, 2.056), (.80, 2.066), (.70, 2.078), (.45, 2.090), (-.4, 2.095), (-1.6, 2.09)], -.95, .95, liner)
    loft('header_trim', [(.906, 2.072), (.892, 2.057), (.874, 2.051), (.862, 2.053), (.858, 2.058)], -.95, .95, trim)
    vis = frame((-.155, .742, 2.056), (0, -.18, -1), (0, 1, 0))
    box('visor', (.30, .135, .016), liner, vis, .007, 5)
    stitches('st', [local(vis, x, .058, .0082) for x in np.linspace(-.145, .145, 60)], vis[:3, 2], thread, .006, .004, .0004)
    lathe('visor_pin', [(.004, -.012), (.004, .012), (0, .013)], trim, frame((.004, .800, 2.056), (1, 0, 0)), 24)
    MI = frame(P(748, 196, .76), (-.09, -.975, -.205), (.02, 0, 1))
    plate('mir_glass', [rrect(.196, .0500, .0215, 16)], .002, mirror, shift(MI, z=.0002), .0003)
    plate('mir_rim', [rrect(.206, .0600, .0265, 16), rrect(.1955, .0495, .0212, 16)], .016, shell, shift(MI, z=.0028), .0026, 4)
    plate('mir_back', [rrect(.204, .058, .026, 16)], .022, shell, shift(MI, z=-.012), .010, 5)
    lathe('mir_stem', [(.0065, -.04), (.0065, .02), (.009, .035), (.016, .05), (.022, .06)], shell, frame(local(MI, 0, .045, -.030), (.0, .45, 1), (0, 1, 0)), 32)
    lathe('mir_ball', [(.0, -.014), (.009, -.011), (.013, -.004), (.013, .004), (.009, .011), (0, .014)], shell, frame(local(MI, 0, .018, -.028), (0, 0, 1), (0, 1, 0)), 32)

    # ---- the rest of the cab: seen in the mirror, and it keeps light out
    plate('back', [rrect(2.0, 1.7, .01, 2), rrect(.62, .12, .03, 6, .05, .305)], .04, black, frame((0, -1.55, 1.25), (0, 1, 0)), .004)
    for s in (-1, 1):
        box('door', (.05, 3.2, 1.0), lower, frame((s * .93, .3, 1.0), (0, 0, 1), (0, 1, 0)), .01)
        box('bpost', (.06, .14, 1.0), trim, frame((s * .93, -.55, 1.7), (0, 0, 1), (0, 1, 0)), .01)
        box('seat', (.48, .14, .75), leather, frame((s * .50, -.45, 1.45), (0, .1, 1), (0, 1, 0)), .05, 5)
        box('headrest', (.27, .10, .19), leather, frame((s * .50, -.50, 1.93), (0, .1, 1), (0, 1, 0)), .04, 5)
    box('floor', (2.0, 3.4, .04), black, frame((0, .2, .5), (0, 0, 1), (0, 1, 0)), 0)
    box('fire', (2.0, .04, 1.0), black, frame((0, 1.62, 1.0), (0, 0, 1), (0, 1, 0)), 0)

    # ---- camera
    cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); col.objects.link(cam); sc.camera = cam
    cam.location = CAM; cam.rotation_euler = (math.radians(90 - PITCH), 0, 0)
    cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 24; cd.lens = 12 / (OH / 2 / F); cd.clip_start = .01
    cd.dof.use_dof = True; cd.dof.focus_distance = .66; cd.dof.aperture_fstop = cd.lens / 1000 / APERTURE

    # ---- lights
    def area(name, at, to, sx_, sy_, power):
        l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx_, sy_; l.energy = power
        o = bpy.data.objects.new(name, l); o.matrix_world = Matrix(frame(at, at - np.array(to, float)).tolist()); o.visible_camera = False; col.objects.link(o); return o
    area('L_front', np.array([0.25, 12.0, 2.75]), (0, 1, 1.6), 2.2, 1.0, 1500)
    for i, p in enumerate(LAMPS): area('L_lamp%d' % i, np.array(p, float), (p[0] * .25, p[1] * .7 + .1, 0), .55, .30, 900)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes['Background']
    tc = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Generated'], sp.inputs[0])
    m1 = t.nodes.new('ShaderNodeMapRange'); t.links.new(sp.outputs[2], m1.inputs[0]); m1.inputs[1].default_value = -.06; m1.inputs[2].default_value = .10; m1.inputs[3].default_value = .10
    m2 = t.nodes.new('ShaderNodeMapRange'); t.links.new(sp.outputs[1], m2.inputs[0]); m2.inputs[1].default_value = -.9; m2.inputs[2].default_value = .3; m2.inputs[3].default_value = .45
    mu = t.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; t.links.new(m1.outputs[0], mu.inputs[0]); t.links.new(m2.outputs[0], mu.inputs[1]); t.links.new(mu.outputs[0], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0
    return sc


def setup(sc, pct, spp, threads):
    c = sc.cycles; sc.render.engine = 'CYCLES'; c.device = 'CPU'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = OW, OH, pct
    sc.render.film_transparent = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = threads; sc.render.use_persistent_data = True
    c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.max_bounces = 4; c.diffuse_bounces = 3; c.glossy_bounces = 2; c.use_light_tree = False
    c.transmission_bounces = 0; c.sample_clamp_indirect = 3; c.caustics_reflective = False; c.blur_glossy = 1.0; c.pixel_filter_type = 'BLACKMAN_HARRIS'
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'
    i = sc.render.image_settings; i.file_format = 'OPEN_EXR'; i.color_mode = 'RGBA'; i.color_depth = '32'
    sc.view_settings.view_transform = 'Raw'


def shoot(sc, out):
    import bpy
    p = os.path.join(out, '_tmp.exr'); sc.render.filepath = p; bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(p, check_existing=False); im.colorspace_settings.name = 'Non-Color'
    a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[::-1]
    bpy.data.images.remove(im); os.remove(p)
    return a


def save(out, name, a):
    np.save(os.path.join(out, name + '.npy'), np.ascontiguousarray(a).astype(np.float16))


def uvs(w, h):
    k = OW / w; x = (np.arange(w) + .5) * k - (OW - FW) / 2; y = (np.arange(h) + .5) * k - (OH - FH) / 2
    X, Y = np.meshgrid(x, y); r = FWD + RIGHT * ((X - FW / 2) / F)[..., None] - UP * ((Y - FH / 2) / F)[..., None]

    def on(M, w_, h_, pad):
        d = ((M[:3, 3] - CAM) @ M[:3, 2]) / (r @ M[:3, 2]); q = CAM + r * d[..., None] - M[:3, 3]
        uv = np.dstack([(q @ M[:3, 0]) / w_ + .5, .5 - (q @ M[:3, 1]) / h_])
        bad = (np.abs(uv - .5) > .5 + pad).any(-1); uv = np.clip(uv, 0, 1); uv[bad] = -1; return uv
    return on(SCR, SW, SH, .02), on(GAU, 2 * GR, 2 * GR, .03)


def set_light(sc, layer):
    import bpy
    for o in sc.objects:
        if o.type == 'LIGHT': o.hide_render = o.name != 'L_' + layer
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 1. if layer == 'sky' else 0.
    scr = bpy.data.objects['screen']; scr.visible_camera = layer != 'screen'
    i = bpy.data.materials['screen_glass'].node_tree.nodes['shine'].inputs; i[2].default_value = 1. if layer == 'screen' else 0.; i[1].default_value = -i[2].default_value
    for m in bpy.data.materials:
        if 'glow' in m: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = m['glow'] if layer == 'gauge' else 0.


# fixed exposure of every light, so that weight 1 is a well exposed plate
GAIN = {'sky': 8.0, 'front': 4.0, 'lamp': 3.5, 'screen': 8.0, 'gauge': 1.0}


def render(layers, out, pct, spp, threads):
    import bpy
    os.makedirs(out, exist_ok=True); t0 = time.time()
    sc = build(); setup(sc, pct, spp, threads); print('built', round(time.time() - t0, 1), flush=True)
    mt = meta(); mt['gain'] = GAIN
    json.dump(mt, open(os.path.join(out, 'meta.json'), 'w'), indent=1)
    for l in [l for l in layers if l != 'geom']:
        t = time.time(); set_light(sc, l); a = shoot(sc, out)[..., :3] * GAIN[l.rstrip('012345')]
        np.save(os.path.join(out, '_raw_%s.npy' % l), a.astype(np.float16)); print(l, round(time.time() - t, 1), 's', flush=True)
    if 'geom' in layers:                                               # flat colours: red = screen, green = gauge
        t = time.time(); set_light(sc, 'none')
        flat = {}
        for k, c in (('k', (0, 0, 0)), ('r', (1, 0, 0)), ('g', (0, 1, 0))):
            m = bpy.data.materials.new('flat_' + k); m.use_nodes = True; tr = m.node_tree; tr.nodes.clear()
            e = tr.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); o = tr.nodes.new('ShaderNodeOutputMaterial'); tr.links.new(e.outputs[0], o.inputs[0]); flat[k] = m
        gz = local(GAU)
        for o in sc.objects:
            if o.type != 'MESH': continue
            k = 'r' if o.name == 'screen' else 'g' if o.name.split('.')[0] in ('g_face', 'g_tick', 'g_arc', 'g_hub') and np.linalg.norm(np.array(o.matrix_world.translation) - gz) < GR * 1.02 else 'k'
            for i in range(len(o.data.materials)): o.data.materials[i] = flat[k]
        c = sc.cycles; c.samples = 160; c.use_denoising = False; c.use_adaptive_sampling = False; c.max_bounces = 0
        a = shoot(sc, out); np.save(os.path.join(out, '_raw_geom.npy'), a.astype(np.float16)); print('geom', round(time.time() - t, 1), 's', flush=True)
    finish(out)


def finish(out):
    """Raw renders to the plates the film reads."""
    raw = lambda n: np.load(os.path.join(out, '_raw_%s.npy' % n)).astype(np.float32)
    have = lambda n: os.path.exists(os.path.join(out, '_raw_%s.npy' % n))
    if not have('geom'): return
    g = np.clip(raw('geom'), 0, 1); h, w = g.shape[:2]; mask, alpha = g[..., 0], g[..., 3]
    mask = np.where(mask > .996, 1, mask); alpha = np.where(alpha > .996, 1, np.where(alpha < .002, 0, alpha))
    save(out, 'screen_mask', mask); save(out, 'gauge_mask', g[..., 1]); save(out, 'alpha', alpha)
    su, gu = uvs(w, h); np.save(os.path.join(out, 'screen_uv.npy'), su.astype(np.float32)); np.save(os.path.join(out, 'gauge_uv.npy'), gu.astype(np.float32))  # half floats would step
    for l in LAYERS:
        if not have(l): continue
        a = np.maximum(raw(l), 0) * (alpha > 0)[..., None]; m = mask[..., None]
        if l == 'sky':
            save(out, 'screen_gloss', a * m); a = a * (1 - m)
        if l == 'screen':
            from scipy.ndimage import maximum_filter               # only the interior, without the glass and its lit cut edge
            a = a * (1 - maximum_filter(mask, max(1, round(5 * w / OW))))[..., None]
        save(out, l, a)


# ------------------------------------------------------------------------------------------- preview

def tone(x):
    a = np.array([[.59719, .35458, .04823], [.076, .90834, .01566], [.0284, .13383, .83777]]); b = np.array([[1.60475, -.53108, -.07367], [-.10208, 1.10813, -.00605], [-.00327, -.07276, 1.07602]])
    v = x @ a.T; v = (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081); v = np.clip(v @ b.T, 0, 1)
    return np.where(v < .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)


def nav(uv):
    """A stand-in map: blocks, streets and a route of light."""
    H, W = 700, 1220; from_scipy = __import__('scipy.ndimage', fromlist=['x']); G = from_scipy.gaussian_filter
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); y = y / H; x = x / W * W / H
    d = 1 / (.45 + y * 1.1); X = (x - .87) * d * 2.6; Y = d * 5.2                    # tilted map
    rd = lambda v, p, w: np.exp(-(np.abs((v / p + .5) % 1 - .5) * p / w) ** 6)
    c = np.zeros((H, W, 3), np.float32) + np.array([.010, .020, .045])
    s = np.maximum(rd(X + .15 * Y, 1.1, .10), rd(Y - .1 * X, 1.5, .12)); c += s[..., None] * np.array([.035, .065, .13])
    ax = .55 + .55 * np.tanh((Y - 7.2) / .35); r = np.exp(-(np.abs(X + .15 * (Y - 6) - ax) / np.hypot(.10, .55 * .10 / .35 * .8 / np.cosh((Y - 7.2) / .35) ** 2)) ** 4)
    c = c * (1 - r[..., None]) + r[..., None] * np.array([.10, .55, 1.9]); c += G(r, 16)[..., None] * np.array([.03, .16, .5])
    p = np.exp(-(np.hypot((x - .872), (y - .80)) / .035) ** 6); c = c * (1 - p[..., None]) + p[..., None] * 2.2
    c *= (1 - .25 * y)[..., None]
    i, j = np.clip((uv[..., 1] * H).astype(int), 0, H - 1), np.clip((uv[..., 0] * W).astype(int), 0, W - 1)
    return c[i, j] * (uv[..., :1] >= 0)


def preview(out=OUT, name='preview.png', full=False):
    from PIL import Image
    from scipy.ndimage import gaussian_filter as G
    ld = lambda n: np.load(os.path.join(out, n + '.npy')).astype(np.float32)
    al, m = ld('alpha'), ld('screen_mask'); h, w = al.shape; k = w / OW; c = np.zeros((h, w, 3), np.float32)
    mix = {'sky': (.10, .15, .28), 'lamp3': (1.0, .56, .24), 'front': (.18, .03, .015), 'screen': (.32, .55, 1.0), 'gauge': (.75, .85, 1.0)}
    for n, t in mix.items():
        if os.path.exists(os.path.join(out, n + '.npy')): c += ld(n) * np.array(t, np.float32)
    c += ld('screen_gloss') * np.array(mix['sky'], np.float32) + m[..., None] * nav(ld('screen_uv'))
    # needle
    uv = (ld('gauge_uv') - .5) * 2; a = math.radians(118); q = uv[..., 0] * math.cos(a) - uv[..., 1] * math.sin(a); p = uv[..., 0] * math.sin(a) + uv[..., 1] * math.cos(a)
    nd = np.clip((.022 - .012 * q - np.abs(p)) / .012 + .5, 0, 1) * (q > .13) * (q < .8) * ld('gauge_mask'); c = c * (1 - nd[..., None]) + nd[..., None] * np.array([2.2, .30, .06])
    # outside: wet night street far out of focus
    rng = np.random.default_rng(5); y, x = np.mgrid[0:h, 0:w].astype(np.float32); y = y / k - 96; x = x / k - 54
    hz = 707; bg = np.zeros((h, w, 3), np.float32) + np.array([.006, .010, .022])
    bg += np.exp(-np.abs(y - hz) / 190)[..., None] * np.array([.035, .040, .062])
    for i in range(70):
        s = rng.random(); side = 1 if rng.random() > .5 else -1; px = 540 + side * (40 + 560 * s ** 1.3); py = hz - (15 + 500 * s ** 1.2 * rng.random()); r = 7 + 26 * s
        cc = np.array([(1, .52, .18), (1, .62, .28), (.95, .75, .5), (1, .07, .03), (.25, .55, 1)][rng.choice(5, p=[.4, .25, .15, .1, .1])]) * rng.uniform(.25, 1.1)
        e = np.clip((r - np.hypot(x - px, y - py)) / 2 + .5, 0, 1); bg += e[..., None] * cc * .55
        bg += (np.exp(-((x - px) / (r * 1.1)) ** 2) * np.clip((y - hz) / 60, 0, 1) * np.exp(-np.abs(y - (2 * hz - py)) / 130))[..., None] * cc * .13
    for px in (505, 575): bg += (np.clip((13 - np.hypot(x - px, y - 742)) / 2 + .5, 0, 1) * 1.6 + np.exp(-((x - px) / 16) ** 2) * np.clip((y - 760) / 20, 0, 1) * np.exp(-(y - 760) / 90) * .45)[..., None] * np.array([1, .05, .02])
    c += (1 - al)[..., None] * G(bg, (1.5 * k, 1.5 * k, 0))
    b = np.minimum(c, 6); c = c * .93 + .05 * G(b, (12 * k, 12 * k, 0)) + .035 * G(b, (60 * k, 60 * k, 0))
    r2 = ((x - 540) / 1100) ** 2 + ((y - 960) / 1350) ** 2; c *= (1 - .45 * r2)[..., None]
    v = tone(c * 1.5); v += rng.normal(0, .010, v.shape[:2])[..., None]
    v = (np.clip(v, 0, 1) * 255).astype(np.uint8)
    if not full: o = (int(96 * k), int(54 * k)); v = v[o[0]:h - o[0], o[1]:w - o[1]]
    Image.fromarray(v).save(os.path.join(out, name)); print('preview', os.path.join(out, name), flush=True)


def sheet(out):
    from PIL import Image
    a = [tone(np.load(os.path.join(out, l + '.npy')).astype(np.float32)[::3, ::3]) for l in LAYERS if os.path.exists(os.path.join(out, l + '.npy'))]
    for n in ('screen_gloss',): a.append(tone(np.load(os.path.join(out, n + '.npy')).astype(np.float32)[::3, ::3]))
    for n in ('alpha', 'screen_mask', 'gauge_mask'): a.append(np.repeat(np.load(os.path.join(out, n + '.npy')).astype(np.float32)[::3, ::3, None], 3, 2))
    while len(a) % 5: a.append(a[0] * 0)
    Image.fromarray((np.clip(np.vstack([np.hstack(a[i:i + 5]) for i in range(0, len(a), 5)]), 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, 'sheet.png'))


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--only', default=''); ap.add_argument('--pct', type=int, default=100); ap.add_argument('--spp', type=int, default=64)
    ap.add_argument('--threads', type=int, default=2); ap.add_argument('--out', default=OUT); ap.add_argument('--preview', action='store_true'); ap.add_argument('--finish', action='store_true')
    o = ap.parse_args(); ls = [x for x in o.only.split(',') if x] or ['geom'] + LAYERS
    bad = set(ls) - set(LAYERS) - {'geom'}
    if bad: sys.exit('unknown layer: ' + ', '.join(bad))
    if o.finish: finish(o.out)
    elif not o.preview: render(ls, o.out, o.pct, o.spp, o.threads)
    preview(o.out); sheet(o.out)
