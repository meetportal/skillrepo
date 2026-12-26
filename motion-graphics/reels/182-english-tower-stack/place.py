"""A walnut table at a tall window over a town: one lamp and the lit town at night, later the same room at dawn. Metres, table top z = 0.
Scans and objects are CC0 from Poly Haven, fetched once into out/tower/cache/r182."""
import json, sys, urllib.request
import bpy, math, numpy as np, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import tower_places as tp
from mathutils import Vector
A = ROOT / 'out/tower/cache/r182'
U, FPS, DAWN = 0.045, 30, 14.2
def link(o): bpy.context.scene.collection.objects.link(o); return o
def nodes(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links,m.node_tree.nodes['Principled BSDF']
def plain(name,c,rough=.5,metal=0,**k):
    m,n,l,b=nodes(name); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a].default_value=v
    return m
def emit(name,c,s):
    m,n,l,b=nodes(name); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; return m
def scan(name,a,size,rot=0,tint=None,mul=1,bump=.3,rough=(0,1),box=False,sat=1):
    m,n,l,b=nodes(name); tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=[1/size]*3; mp.inputs['Rotation'].default_value=(0,0,rot)
    l.new(tc.outputs['Object'],mp.inputs[0])
    def im(f,cs):
        p=A/a/f
        if not p.exists(): p=p.with_suffix('.png')
        i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(str(p),check_existing=True); i.image.colorspace_settings.name=cs
        if box: i.projection='BOX'; i.projection_blend=.2
        l.new(mp.outputs[0],i.inputs[0]); return i
    d=im('Diffuse.jpg','sRGB'); h=n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=mul; l.new(d.outputs[0],h.inputs['Color']); o=h.outputs[0]
    if tint:
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tint,1); l.new(o,x.inputs[6]); o=x.outputs[2]
    l.new(o,b.inputs['Base Color'])
    r=im('Rough.jpg','Non-Color'); mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value,mr.inputs[4].default_value=rough; l.new(r.outputs[0],mr.inputs[0]); l.new(mr.outputs[0],b.inputs['Roughness'])
    nm=im('nor_gl.jpg','Non-Color'); q=n.new('ShaderNodeNormalMap'); q.inputs[0].default_value=bump; l.new(nm.outputs[0],q.inputs[1]); l.new(q.outputs[0],b.inputs['Normal'])
    return m
def box(name,c,s,m,bev=0):
    x,y,z=[v/2 for v in s]; V=[(a*x,b*y,d*z) for d in(-1,1) for b in(-1,1) for a in(-1,1)]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]); me.materials.append(m)
    o=link(bpy.data.objects.new(name,me)); o.location=c
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def model(a,at,turn=0,scale=1,only=None,skip=()):
    with bpy.data.libraries.load(str(A/a/f'{a}.blend')) as (s,d): d.objects=s.objects
    e=link(bpy.data.objects.new(a,None)); e.location=at; e.rotation_euler=(0,0,math.radians(turn)); e.scale=[scale]*3
    keep=[o for o in d.objects if o and not o.name.startswith('wdg') and 'stash' not in o.name and 'wire' not in o.name and (o.type in('MESH','ARMATURE','EMPTY'))]
    for o in keep:
        if only and o.type=='MESH' and not any(x in o.name for x in only): continue
        link(o)
        if o.parent is None: o.parent=e
    return e
def light(name,kind,at,to,e,c,size=.1,size_y=None):
    L=bpy.data.lights.new(name,kind); L.energy=e; L.color=c
    if kind=='AREA':
        L.size=size
        if size_y: L.shape='RECTANGLE'; L.size_y=size_y
    elif kind=='SUN': L.angle=size
    else: L.shadow_soft_size=size
    o=link(bpy.data.objects.new(name,L)); o.location=at; o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler(); return o
def town(path, dawn):
    """the town behind the glass: three rows of houses in haze, lit windows at night"""
    from PIL import Image, ImageDraw, ImageFilter
    W, H = 3000, 1500
    r = np.random.default_rng(5)
    y = np.linspace(0, 1, H)[:, None]
    top, mid, low = ((.36, .47, .66), (.86, .66, .54), (1., .80, .56)) if dawn else ((.012, .022, .06), (.03, .055, .13), (.10, .12, .20))
    k = np.clip(y / .62, 0, 1)
    g = np.where(k[..., None] < .6, np.array(top) + (np.array(mid) - top) * (k[..., None] / .6), np.array(mid) + (np.array(low) - mid) * ((k[..., None] - .6) / .4))
    im = Image.fromarray((np.broadcast_to(g, (H, W, 3)) ** (1 / 2.2) * 255).astype(np.uint8))
    rows = [(46, .44, .64, (24, 32, 56), (232, 196, 170)), (36, .52, .74, (15, 20, 38), (206, 164, 146)), (26, .64, .86, (9, 12, 24), (168, 132, 126))]
    for n, h0, h1, c, cd in rows:
        d = ImageDraw.Draw(im)
        for _ in range(n):
            w, x, t = int(r.uniform(50, 150)), int(r.uniform(-50, W)), int(r.uniform(h0, h1) * H)
            f = r.uniform(.94, 1.05)
            d.rectangle([x, t, x + w, H], fill=tuple(int(min(255, v * f)) for v in (cd if dawn else c)))
            for yy in range(t + 14, H - 10, 24):
                for xx in range(x + 9, x + w - 12, 20):
                    if dawn:
                        d.rectangle([xx, yy, xx + 9, yy + 13], fill=tuple(int(v * (.90 if r.random() < .8 else 1.12) * f) if v * 1.12 * f < 255 else 255 for v in cd))
                    elif r.random() < .30:
                        d.rectangle([xx, yy, xx + 9, yy + 13], fill=[(255, 196, 110), (255, 224, 170), (255, 160, 80), (190, 215, 255)][r.choice(4, p=[.5, .25, .15, .1])])
        if dawn:        # each row lies in the haze of the one before
            im = im.filter(ImageFilter.GaussianBlur(7))
    im.filter(ImageFilter.GaussianBlur(9 if dawn else 5)).save(path)


def room():
    wal=scan('walnut','natural_walnut_veneer',.9,rot=math.pi/2,tint=(.46,.235,.125),mul=.9,bump=.25,rough=(.22,.62),sat=1.1)
    T=box('table',(0,0,-.02),(1.75,2.05,.04),wal,.006)
    wall=scan('wall','blue_plaster_wall',1.6,mul=.45,bump=.5,rough=(.5,1),box=True,sat=.7)
    trim=plain('trim',(.32,.30,.27),.45)
    Y=1.55; x0,x1,z0,z1=-.95,.95,-.02,1.55     # window opening
    for c,s in [((-2.2,Y,.5),(2.5,.12,3.4)),((2.2,Y,.5),(2.5,.12,3.4)),((0,Y,-.62),(1.9,.12,1.2)),((0,Y,1.9),(1.9,.12,.7))]: box('wall',c,s,wall)
    for sx in(-1,1): box('side',(sx*2.3,-.6,.5),(.12,4.4,3.4),wall)
    box('back',(0,-2.6,.5),(4.6,.12,3.4),wall); box('floor',(0,-.5,-.78),(4.7,4.4,.05),scan('fl','dark_wood',1.2,mul=.6,rough=(.3,.8)))
    for x in(x0,-.32,.32,x1): box('mull',(x,Y-.02,.77),(.045,.07,1.6),trim,.006)
    for z in(z0+.02,.62,z1): box('rail',(0,Y-.02,z),(1.9,.055,.045),trim,.006)
    box('sill',(0,Y-.13,-.055),(2.05,.24,.035),trim,.008)
    for nm,dn in(('night',0),('dawn',1)):
        p=str(A/f'town_{nm}.png')
        if not pathlib.Path(p).exists(): town(p,dn)
    m=bpy.data.materials.new('town'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    a=n.new('ShaderNodeTexImage'); a.extension='EXTEND'; a.image=bpy.data.images.load(str(A/'town_night.png')); b=n.new('ShaderNodeTexImage'); b.extension='EXTEND'; b.image=bpy.data.images.load(str(A/'town_dawn.png'))
    x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.name='dawn'; e=n.new('ShaderNodeEmission'); e.name='E'; o=n.new('ShaderNodeOutputMaterial')
    l.new(a.outputs[0],x.inputs[6]); l.new(b.outputs[0],x.inputs[7]); l.new(x.outputs[2],e.inputs[0]); l.new(e.outputs[0],o.inputs[0])
    me=bpy.data.meshes.new('town'); w,h=11,5.5; me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,h*2),(-w/2,0,h*2)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate([(0,0),(1,0),(1,2),(0,2)]): uv.data[i].uv=c
    me.materials.append(m); t=link(bpy.data.objects.new('town',me)); t.location=(0,5.2,-1.75); t.visible_diffuse=False; t.visible_shadow=False
    box('ceiling',(0,-.5,2.18),(4.7,4.4,.05),plain('ceil',(.55,.52,.47),.9))
    cm=scan('linen','rough_linen',.5,tint=(.62,.60,.55),mul=1.1,bump=.6,rough=(.6,1))
    for sx in(-1,1):
        n=70; V=[]; F=[]
        for i in range(n+1):
            x=sx*(.86+.42*i/n); y=1.40+.035*math.sin(i*.62)+.012*math.sin(i*1.7+1)
            V+=[(x,y,-.7),(x+.01*math.sin(i),y+.01*math.sin(i*.9),1.95)]
            if i<n: a=2*i; F.append((a,a+2,a+3,a+1))
        me=bpy.data.meshes.new('curtain'); me.from_pydata(V,[],F); me.materials.append(cm); [setattr(p,'use_smooth',True) for p in me.polygons]; link(bpy.data.objects.new('curtain',me))
    for sx,y,z,w,h in((-1,.1,.75,.62,.46),(-1,.85,.95,.34,.46),(1,-.2,.8,.5,.68)):
        box('frame',(sx*2.22,y,z),(.03,w,h),plain('fr',(.10,.06,.035),.4),.004); box('mat',(sx*2.20,y,z),(.012,w-.05,h-.05),plain('mt',(.62,.58,.50),.8)); box('pic',(sx*2.19,y,z),(.008,w-.2,h-.2),plain('pc',(.10,.17,.24) if y>0 else (.42,.20,.09),.7))
    n0=set(bpy.data.objects)
    # the far side of the room, seen behind the first block: a sideboard with books, a lamp with a shade, pictures
    oak=scan('sideboard','dark_wood',.8,tint=(1,.8,.62),mul=1.3,bump=.4,rough=(.35,.7))
    box('sideboard',(-.25,-2.36,-.22),(2.6,.40,.05),oak,.004); box('front',(-.25,-2.38,-.5),(2.5,.34,.5),oak,.004)
    r=np.random.default_rng(3)
    x=-1.25
    while x<-.35:
        w,h=r.uniform(.022,.05),r.uniform(.19,.29); c=[(.34,.09,.05),(.09,.16,.22),(.46,.38,.25),(.12,.18,.11),(.42,.26,.08)][r.integers(5)]; box('book',(x+w/2,-2.36,-.195+h/2),(w,.17,h),plain('bk',c,.6),.002); x+=w+.002
    shade=emit('shade',(1,.56,.24),3.2); me=bpy.data.meshes.new('shade'); n=40
    me.from_pydata([(R*math.cos(6.2832*i/n),R*math.sin(6.2832*i/n),z) for R,z in ((.15,0),(.10,.22)) for i in range(n)],[],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]); me.materials.append(shade); o=link(bpy.data.objects.new('shade',me)); o.location=(.12,-2.34,.16); o.visible_diffuse=False
    box('stand',(.12,-2.34,-.02),(.02,.02,.36),plain('brass',(.45,.30,.12),.3,1),.002)
    for x,z,w,h in((-.85,.62,.42,.54),(.75,.55,.60,.44)):
        box('frame',(x,-2.52,z),(w,.03,h),plain('fr2',(.40,.26,.12),.4),.004); box('mat',(x,-2.50,z),(w-.05,.012,h-.05),plain('mt2',(.62,.58,.50),.8)); box('pic',(x,-2.49,z),(w-.18,.008,h-.18),plain('pc2',(.12,.22,.28) if x<0 else (.46,.24,.11),.7))
    turn=bpy.data.objects.new('far side',None); link(turn); turn.location=(.33,-1.55,0); turn.rotation_euler=(0,0,-math.pi/2)      # it stands along the left wall
    for q in set(bpy.data.objects)-n0-{turn}: q.parent=turn
    # dressing
    model('desk_lamp_arm_01',(-.73,.70,0),turn=-50,scale=1)
    model('decorative_book_set_01',(.55,.82,0),turn=8)
    model('potted_plant_04',(-.55,1.42,-.037),turn=20,scale=1.2)
    model('standing_picture_frame_01',(.62,1.42,-.037),turn=-20)

MODELS = ("desk_lamp_arm_01", "decorative_book_set_01", "potted_plant_04", "standing_picture_frame_01")
SCANS = {"natural_walnut_veneer": "4k", "blue_plaster_wall": "2k", "dark_wood": "2k", "rough_linen": "2k"}


def fetch():
    def get(u, p):
        if not p.exists():
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=300).read())
    files = lambda k: json.loads(urllib.request.urlopen(urllib.request.Request(f"https://api.polyhaven.com/files/{k}", headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read())  # noqa: E731
    for k in MODELS:
        if not (A / k / f"{k}.blend").exists():
            b = files(k)["blend"]["2k"]["blend"]
            for n, v in b.get("include", {}).items():
                get(v["url"], A / k / n)
            get(b["url"], A / k / f"{k}.blend")
    for k, r in SCANS.items():
        if not all((A / k / f"{m}.jpg").exists() or (A / k / f"{m}.png").exists() for m in ("Diffuse", "Rough", "nor_gl")):
            f = files(k)
            for m in ("Diffuse", "Rough", "nor_gl"):
                get(f[m][r]["jpg"]["url"], A / k / f"{m}.jpg")


def smooth(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


LAMPS = {}


def light_at(t):
    """night until DAWN, then the sun climbs until the end. The camera of the first shots looks away from the lamp, so a second soft light stands there"""
    n, d = t < DAWN, .42 + .58 * smooth((t - DAWN) / 13)
    E = {"lamp": 30 if n else 9 * (1 - smooth((t - DAWN) / 2.6)), "key": (28 if 3.3 <= t < 7.2 or 9.5 <= t < 10.95 else 19) if n else 16 + 20 * d, "win": 11 if n else 20 + 34 * d,
         "fill": 2.2 if n else 7 + 9 * d, "side": 9 if 1.7 <= t < 3.3 else 0, "back": (7 if t < 1.7 else 0) if n else 9 if 20.1 <= t < 21.42 else 0, "front": 6 if t < 1.7 else 0, "sun": 0 if n else 1 + 7 * d}
    C = {"lamp": (1, .63, .33), "key": (1, .70, .42) if n else (1, .93, .84), "win": (.36, .56, 1) if n else (1 - .02 * (1 - d), .80, .74), "fill": (.5, .62, 1) if n else (.84, .90, 1), "side": (1, .74, .48), "front": (1, .74, .50), "back": (1, .62, .32) if n else (1, .86, .70), "sun": (1, .52 + .16 * d, .26 + .24 * d)}
    for k, o in LAMPS.items():
        o.data.energy, o.data.color, o.hide_render = E[k], C[k], E[k] <= 0
    LAMPS["sun"].rotation_euler = (Vector((0, 0, 0)) - Vector((-1.9 + d, 3.6, .55 + 1.25 * d))).to_track_quat("-Z", "Y").to_euler()
    q = bpy.data.materials["town"].node_tree.nodes
    b = bpy.data.materials["shade"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
    b.default_value = 3.2 if n else .5
    q["dawn"].inputs[0].default_value = 0 if n else .55 + .45 * d
    q["E"].inputs[1].default_value = 1.7 if n else 1.1 + 1.5 * d


def build(spec):
    fetch()
    P = tp.Place()
    room()
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (.02, .03, .05, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = .8
    LAMPS.update(back=light("back", "AREA", (-1.55, -1.5, 1.0), (-2.2, -1.6, .25), 1, (1, 1, 1), .4), front=light("front", "AREA", (.75, 1.3, .55), (0, .65, .1), 1, (1, 1, 1), .5), lamp=light("lamp", "AREA", (-.40, -.22, .86), (0, -.1, 0), 1, (1, 1, 1), .14), key=light("key", "AREA", (-.95, -1.55, .95), (0, -.1, .1), 1, (1, 1, 1), .7),
                 win=light("win", "AREA", (0, 1.42, .8), (0, 0, 0), 1, (1, 1, 1), 1.8, 1.4), fill=light("fill", "AREA", (1.7, -1.7, 1.3), (0, 0, 0), 1, (1, 1, 1), 1.5),
                 side=light("side", "AREA", (-1.1, .35, .75), (0, .55, .1), 1, (1, 1, 1), .5), sun=light("sun", "SUN", (0, 0, 5), (0, 0, 0), 1, (1, 1, 1), math.radians(1.1)))
    return P


# ---- two prints that are larger than a stamp: SEND with its envelope, and the invoices. Thin films that ride on their block
def film(name):
    k = "print " + name
    if k not in bpy.data.materials:
        m, n, l, b = nodes(k)
        i = n.new("ShaderNodeTexImage")
        i.image, i.extension = bpy.data.images.load(str(pathlib.Path(__file__).with_name("prints") / f"{name}.png"), check_existing=True), "CLIP"
        l.new(i.outputs[0], b.inputs["Base Color"])
        l.new(i.outputs[1], b.inputs["Alpha"])
        b.inputs["Roughness"].default_value = .55
    return bpy.data.materials["print " + name]


def stick(ob, name, size, depth, side):
    w, h = size
    v = [(side * -x, side * (depth / 2 + .0025), z) for x, z in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]
    k = ob.dimensions.y / depth if ob.dimensions.y else U        # the block mesh may be in metres or in u
    v = [tuple(c * k / ob.scale.y for c in p) for p in v]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
        uv.data[i].uv = q
    me.materials.append(film(name))
    o = link(bpy.data.objects.new(name, me))
    o.parent, o.visible_shadow = ob, False


def update(P, frame, seconds, pose):
    if "stuck" not in bpy.context.scene:
        bpy.context.scene["stuck"] = 1
        for o in list(bpy.data.objects):
            take, _, block = o.name.partition("/")
            if block == "SEND":
                [stick(o, "send", (1.8, 3.6), .7, s) for s in (1, -1)]
            elif block in ("main_4_0", "main_8_0"):
                [stick(o, "invoice", (1.84, 1.84), .985, s) for s in (1, -1)]
            if block == "G2a_3_0" and take == "dawn":        # half hidden behind the white block in the shot of the main tower, a label would read as a slip
                me = bpy.data.meshes.new("cover")
                k = o.dimensions.y / .985 / o.scale.y
                me.from_pydata([(x * k, -.4955 * k, z * k) for x, z in ((-1.39, -.52), (1.39, -.52), (1.39, .52), (-1.39, .52))], [], [(0, 1, 2, 3)])
                me.materials.append(plain("cover", (.139, .342, .552), .5))
                c = link(bpy.data.objects.new("cover", me))
                c.parent, c.visible_shadow = o, False
    bpy.data.objects["cover"].hide_render = not 17.19 < seconds < 20.09
    light_at(seconds)
    bpy.context.scene.cycles.use_light_tree = False        # six lamps: a plain pick is a fifth faster and no noisier here
