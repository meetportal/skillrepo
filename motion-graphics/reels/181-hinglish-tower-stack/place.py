"""The courtyard: pressed cement tiles, red oxide step, lime walls, a blue door, carved pillars, a steel tumbler, plants,
and an iron jaal over the open roof whose shadow wanders over the tiles. Metres, floor z = 0, blocks stand round the origin."""
import bpy, os, math, random
from mathutils import Vector, Matrix, Euler
A = os.environ.get('SET181_ASSETS', '/root/w/assets')
U = .045

# ---------- materials
def img(path, data=False):
    i = bpy.data.images.load(path, check_existing=True); i.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; return i
class M:
    def __init__(s, name, rough=.5, metal=0., spec=.5, colour=(.5, .5, .5)):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.n, s.l = s.m.node_tree.nodes, s.m.node_tree.links
        s.b = next(x for x in s.n if x.type == 'BSDF_PRINCIPLED'); s.b.inputs['Roughness'].default_value = rough
        s.b.inputs['Metallic'].default_value = metal; s.b.inputs['Specular IOR Level'].default_value = spec
        s.b.inputs['Base Color'].default_value = (*colour, 1)
    def node(s, t, **k):
        x = s.n.new(t)
        for a, v in k.items(): setattr(x, a, v)
        return x
    def box(s, scale, rot=(0, 0, 0), loc=(0, 0, 0)):
        g = s.node('ShaderNodeNewGeometry'); m = s.node('ShaderNodeMapping'); m.inputs['Scale'].default_value = (scale,)*3
        m.inputs['Rotation'].default_value = rot; m.inputs['Location'].default_value = loc
        s.l.new(g.outputs['Position'], m.inputs[0]); return m.outputs[0]
    def tex(s, path, vec, data=False, blend=.25, flat=False):
        t = s.node('ShaderNodeTexImage', **({} if flat else dict(projection='BOX', projection_blend=blend))); t.image = img(path, data); s.l.new(vec, t.inputs[0]); return t.outputs[0]
    def noise(s, vec, scale, detail=6, rough=.6):
        t = s.node('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = min(detail, 3.5)
        t.inputs['Roughness'].default_value = rough; s.l.new(vec, t.inputs[0]); return t.outputs[0]
    def ramp(s, v, stops):
        r = s.node('ShaderNodeValToRGB'); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for x, (p, c) in zip(e, stops): x.position = p; x.color = (*c, 1) if len(c) == 3 else c
        s.l.new(v, r.inputs[0]); return r.outputs[0]
    def mix(s, f, a, b, mode='MIX'):
        x = s.node('ShaderNodeMix', data_type='RGBA', blend_type=mode)
        for sock, v in ((x.inputs[0], f), (x.inputs[6], a), (x.inputs[7], b)):
            if hasattr(v, 'links'): s.l.new(v, sock)
            elif isinstance(v, (int, float)): sock.default_value = v
            else: sock.default_value = (*v, 1)
        return x.outputs[2]
    def bump(s, h, dist, strength=1.):
        x = s.node('ShaderNodeBump'); x.inputs['Distance'].default_value = dist; x.inputs['Strength'].default_value = strength
        s.l.new(h, x.inputs['Height']); s.l.new(x.outputs[0], s.b.inputs['Normal'])
    def set(s, k, v): s.l.new(v, s.b.inputs[k]); return s

def lime(name, scan, tint, scale=.8, dado=None, amount=.75):
    """Lime wash over a real plaster scan; with a painted dado up to dado[0] metres, hand cut edge, rubbed low down."""
    m = M(name, .85, spec=.25); v = m.box(scale); g = m.node('ShaderNodeNewGeometry')
    c = m.tex(f'{A}/{scan}/Diffuse.jpg', v)
    bw = m.node('ShaderNodeRGBToBW'); m.l.new(c, bw.inputs[0])
    shade = m.ramp(bw.outputs[0], [(.12, tuple(x*.50 for x in tint)), (.60, tint), (.95, tuple(min(1, x*1.18) for x in tint))])
    col = m.mix(amount, c, shade)
    if dado:
        z = m.node('ShaderNodeSeparateXYZ'); m.l.new(g.outputs['Position'], z.inputs[0])
        wob = m.noise(g.outputs['Position'], 7); add = m.node('ShaderNodeMath', operation='MULTIPLY_ADD'); m.l.new(wob, add.inputs[0]); add.inputs[1].default_value = .014
        m.l.new(z.outputs[2], add.inputs[2]); lt = m.node('ShaderNodeMath', operation='LESS_THAN'); m.l.new(add.outputs[0], lt.inputs[0]); lt.inputs[1].default_value = dado[0]
        wear = m.ramp(m.noise(g.outputs['Position'], 5.5, 9, .72), [(.40, (1, 1, 1)), (.63, (.25, .25, .25))])
        k = m.node('ShaderNodeMath', operation='MULTIPLY'); m.l.new(lt.outputs[0], k.inputs[0]); m.l.new(wear, k.inputs[1])
        dcol = m.ramp(bw.outputs[0], [(.12, tuple(x*.45 for x in dado[1])), (.7, dado[1])])
        col = m.mix(k.outputs[0], col, dcol)
    m.set('Base Color', col)
    if name == 'wall_back': m.bump(m.tex(f'{A}/{scan}/Displacement.jpg', v, True), .006, .8)
    return m.m

def tiles():
    m = M('cement_tiles', .4, spec=.45); v = m.box(1/.8, loc=(.5, .5, 0))   # one picture = 4 tiles of 20 cm
    c = m.tex(f'{A}/tiles/tile_col.jpg', v, flat=True); g = m.node('ShaderNodeNewGeometry')
    n = m.noise(g.outputs['Position'], 2.6, 8, .7); m.set('Base Color', m.mix(1., c, m.ramp(n, [(.32, (.66, .64, .62)), (.62, (1, 1, 1))]), 'MULTIPLY'))
    r = m.tex(f'{A}/tiles/tile_rgh.jpg', v, True, flat=True)
    a = m.node('ShaderNodeMath', operation='MULTIPLY_ADD'); m.l.new(n, a.inputs[0]); a.inputs[1].default_value = .28; m.l.new(r, a.inputs[2])
    s = m.node('ShaderNodeMath', operation='SUBTRACT'); m.l.new(a.outputs[0], s.inputs[0]); s.inputs[1].default_value = .10
    m.set('Roughness', s.outputs[0]); m.bump(m.tex(f'{A}/tiles/tile_hgt.png', v, True, flat=True), .0035, .9); return m.m

def oxide(name='red_oxide', c=(.27, .045, .028)):
    m = M(name, .32, spec=.5); g = m.node('ShaderNodeNewGeometry').outputs['Position']
    m.set('Base Color', m.ramp(m.noise(g, 6, 10, .7), [(.3, tuple(x*.6 for x in c)), (.55, c), (.75, tuple(min(1, x*1.5+.02) for x in c))]))
    m.set('Roughness', m.ramp(m.noise(g, 14, 8, .7), [(.3, (.22,)*3), (.7, (.55,)*3)])); m.bump(m.noise(g, 30, 8), .0012, .5); return m.m

def wood(name, c, gloss=.35, grain=(3, 60, 60), wear=0.):
    m = M(name, gloss, spec=.5); t = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = grain
    m.l.new(t.outputs['Object'], mp.inputs[0]); n = m.noise(mp.outputs[0], 1.6, 9, .62)
    col = m.ramp(n, [(.28, tuple(x*.45 for x in c)), (.5, c), (.72, tuple(min(1, x*1.45) for x in c))]); m.set('Base Color', col); m.bump(n, .0006, .6); return m.m

def steel():
    m = M('steel', .16, 1., colour=(.62, .60, .57)); t = m.node('ShaderNodeTexCoord'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 2, 900)
    m.l.new(t.outputs['Object'], mp.inputs[0]); n = m.noise(mp.outputs[0], 1., 3); m.bump(n, .00012, .35)
    m.set('Roughness', m.ramp(m.noise(t.outputs['Object'], 40, 6), [(.35, (.10,)*3), (.7, (.30,)*3)])); return m.m

# ---------- shapes
def link(o, col='set'):
    c = bpy.data.collections.get(col) or bpy.data.collections.new(col)
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    c.objects.link(o); return o
def mesh(name, v, f, mat, smooth=False, bevel=0, at=(0, 0, 0)):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = link(bpy.data.objects.new(name, me)); o.location = at
    me.materials.append(mat)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    return o
def box(name, c, s, mat, bevel=.004):
    x, y, z = [q/2 for q in s]
    v = [(i*x, j*y, k*z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    return mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, bevel=bevel, at=c)
def lathe(name, prof, at, mat, n=96, flute=None):
    v, f = [], []
    for i, (r, z) in enumerate(prof):
        for k in range(n):
            t = 2*math.pi*k/n; q = r*(1-(flute[1]*(.5+.5*math.cos(flute[0]*t)) if flute and flute[2] < z < flute[3] else 0)); v.append((q*math.cos(t), q*math.sin(t), z))
    for i in range(len(prof)-1):
        for k in range(n):
            a, b = i*n+k, i*n+(k+1) % n; f.append((a, b, b+n, a+n))
    o = mesh(name, v, f, mat, True, at=at); o.data.set_sharp_from_angle(angle=math.radians(38)); return o
def model(name, at, turn=0, scale=1., res='2k', smooth=False):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{A}/{name}/{name}.gltf'); new = [o for o in bpy.data.objects if o not in old]
    e = bpy.data.objects.new(name+'_at', None); link(e); e.location = at; e.rotation_euler.z = math.radians(turn); e.scale = (scale,)*3
    for o in new:
        if o.parent is None: o.parent = e
    return e

def jaal(name, z=1.25, w=.70, h=.92, gap=.20, cell=.128, bar=.017, nx=5, ny=4):
    """The open side of the veranda: a row of arched windows filled with a pierced jali. Lies over the court and is only
    seen by the sun, so an arch of small quatrefoil light patches wanders over the tiles. Origin = middle arch."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = .005
    def ring(p):
        s = cu.splines.new('POLY'); s.points.add(len(p)-1); s.use_cyclic_u = True
        for q, (x, y) in zip(s.points, p): q.co = (x, y, 0, 1)
    ring([(-4, -4), (4, -4), (4, 4), (-4, 4)]); R = (cell-bar)/2; n = int(w/cell)
    def top(x): return h*(.52+.48*(1-min(1, abs(x)/(w/2))**2.1)**.62)-h/2           # pointed arch
    for ax in range(nx):
        for ay in range(ny):
            cx, cy = (ax-nx//2)*(w+gap), (ay-ny//2)*(h+gap)
            for i in range(n):
                for j in range(int(h/cell)+1):
                    x, y = (i-(n-1)/2)*cell, -h/2+cell*(j+.5)
                    if y+R*.5 > top(x): continue
                    ring([(cx+x+R*(.76+.24*abs(math.cos(2*t))**.7)*math.cos(t), cy+y+R*(.76+.24*abs(math.cos(2*t))**.7)*math.sin(t)) for t in [2*math.pi*k/48 for k in range(48)]])
    o = link(bpy.data.objects.new(name, cu)); o.location = (0, 0, z); cu.materials.append(M('jaal', .8, colour=(.12, .11, .10)).m)
    for q in ('visible_camera', 'visible_glossy', 'visible_diffuse', 'visible_transmission'): setattr(o, q, False)
    return o

def pillar(at, h=2.6):
    st = lime('stone_base', 'white_plaster_rough_01', (.50, .45, .38), 3.)
    box('pillar_foot', (at[0], at[1], .05), (.21, .21, .10), st, .008); lathe('pillar_drum', [(.088, .10), (.096, .115), (.096, .135), (.075, .16), (.070, .19), (.078, .205), (.078, .22), (.0, .22)], (*at, 0), st)
    w = wood('teak', (.15, .062, .026), .42, (40, 40, 2.2))
    p = [(.060, .22), (.066, .235), (.066, .26), (.050, .285), (.046, .31), (.058, .345), (.066, .39), (.062, .43), (.050, .455), (.055, .465), (.055, .48), (.049, .49), (.049, 1.5), (.055, 1.52), (.06, 1.56), (.05, 1.6), (.05, h)]
    lathe('pillar', p, (*at, 0), w, 96, (16, .10, .485, 1.505))

def door(x, y, w=.62, h=1.5):
    m = M('door_blue', .55); v = m.box(1.4, rot=(0, math.pi/2, 0)); c = m.tex(f'{A}/blue_painted_planks/Diffuse.jpg', v); m.set('Base Color', c)
    m.bump(m.tex(f'{A}/blue_painted_planks/Displacement.jpg', v, True), .003, .8); f = wood('frame', (.13, .055, .024), .45, (40, 40, 3))
    for s in (-1, 1):
        box('leaf', (x+s*w/4, y+.02, h/2+.14), (w/2-.006, .035, h), m.m)
        for k in range(3): box('panel', (x+s*w/4, y-.004, .30+k*.45), (w/2-.10, .02, .33), m.m, .008); 
        ring = lathe('ring', [(0, 0), (.018, 0), (.02, .006), (0, .008)], (x+s*.035, y-.0, .78), steel()); ring.rotation_euler.x = math.pi/2
    for s in (-1, 1): box('jamb', (x+s*(w/2+.035), y, h/2+.14), (.07, .09, h+.02), f)
    box('lintel', (x, y, h+.19), (w+.26, .11, .10), f); box('sill', (x, y-.05, .155), (w+.16, .20, .03), oxide())

def build(spec=None):
    P = None
    try:
        import tower_places as tp; P = tp.Place()
    except Exception: pass
    t = tiles(); box('floor', (0, 0, -.02), (4.4, 4.2, .04), t, .0)
    red = oxide(); back = 1.02
    box('step', (0, back+.40, .06), (4.4, .80, .12), red, .006); box('nosing', (0, back-.006, .113), (4.4, .035, .022), red, .008)
    W = lime('wall_back', 'yellow_plaster', (.72, .55, .30), .55, (.62, (.045, .17, .19))); box('back', (0, back+.80+.1, 1.3), (4.6, .2, 2.7), W, 0)
    L = lime('wall_side', 'white_plaster_rough_01', (.80, .50, .33), .6, (.50, (.30, .075, .045)))
    box('left', (-2.0, 0, 1.2), (.2, 4.6, 2.5), L, 0); box('front', (0, -2.1, 1.2), (4.6, .2, 2.5), L, 0)
    R = lime('wall_right', 'blue_plaster_weathered', (.20, .40, .46), .6, (.45, (.60, .50, .36))); box('right', (2.0, 0, 1.2), (.2, 4.6, 2.5), R, 0)
    door(-.42, back+.78)
    pillar((-.78, back+.05)); pillar((.60, back+.05)); pillar((1.6, back+.05))
    bm = wood('beam', (.17, .07, .03), .5, (3, 40, 40)); b_ = box('beam', (0, back+.05, 2.66), (4.2, .15, .16), bm, .006); b_.visible_shadow = False
    for i_ in range(15): r_ = box('rafter', (-1.95+i_*.28, back+.40, 2.79), (.06, 1.1, .09), bm, .004); r_.visible_shadow = False
    # niche shelf with brass, day bed, plants, tumbler
    model('vintage_day_bed', (1.25, back+.50, .12), 0, .8); model('brass_pot_02', (.17, back+.52, .12), 30, 1.)
    model('potted_plant_01', (.86, .72, 0), 40, 1.); model('potted_plant_04', (-1.05, .62, 0), 10, 1.4); model('planter_pot_clay', (-1.28, .30, 0), 0, .55)
    s = steel(); r0, r1, h = .026, .036, .098
    pr = [(0, .003), (r0-.004, .003), (r0-.002, 0), (r0, .002)]+[(r0+(r1-r0)*(k/12)**1.3, .002+(h-.002)*k/12) for k in range(1, 13)]
    pr += [(r1+.0016, h+.0006), (r1+.0016, h+.002), (r1-.0004, h+.002), (r1-.0014, h)]+[(r0-.0012+(r1-r0)*(k/12)**1.3, .006+(h-.006)*k/12) for k in range(11, -1, -1)]+[(0, .006)]
    lathe('tumbler', pr, (-.275, .20, 0), s, 128)
    lathe('chai', [(0, .070), (.0322, .070)], (-.275, .20, 0), M('chai', .15, colour=(.36, .17, .07)).m)
    # sky and sun
    w = bpy.data.worlds.new('sky'); bpy.context.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.50, .68, 1., 1); bg.inputs[1].default_value = 1.35
    nt = w.node_tree; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; g = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 3.4); nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 1.7; nz.inputs['Detail'].default_value = 7; nz.inputs['Roughness'].default_value = .62; rp = nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .46; rp.color_ramp.elements[1].position = .72
    lp = nt.nodes.new('ShaderNodeLightPath'); bg2 = nt.nodes.new('ShaderNodeBackground'); bg2.name = 'seen'; bg2.inputs[1].default_value = 1.; mb = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(g.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], nz.inputs[0]); nt.links.new(nz.outputs[0], rp.inputs[0]); nt.links.new(rp.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = (.20, .40, .80, 1); mx.inputs[7].default_value = (.95, .95, .97, 1)
    nt.links.new(mx.outputs[2], bg2.inputs[0]); nt.links.new(lp.outputs['Is Camera Ray'], mb.inputs[0]); nt.links.new(bg.outputs[0], mb.inputs[1]); nt.links.new(bg2.outputs[0], mb.inputs[2]); nt.links.new(mb.outputs[0], nt.nodes['World Output'].inputs[0])      # clouds only where the camera sees them
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 9; sun.color = (1, .86, .66); sun.angle = math.radians(.53); so = link(bpy.data.objects.new('sun', sun)); aim(so, 60, 50)
    jaal('jaal')
    for n in ('back', 'left', 'right', 'front'): bpy.data.objects[n].visible_shadow = False   # the court is higher than it is wide: let the sun in
    return P

def aim(o, az, el):
    """sun stands at az degrees to the right of the viewer's line (0 = behind the scene, 90 = right, 180 = behind the camera)"""
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a)*math.cos(e), math.cos(a)*math.cos(e), math.sin(e))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
