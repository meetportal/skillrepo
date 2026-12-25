"""Night table by a window over a town. Raw bpy, metres, table top z=0."""
import bpy, math, numpy as np, pathlib
from mathutils import Vector
A=pathlib.Path('/tmp/w/assets')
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
    keep=[o for o in d.objects if o and not o.name.startswith('wdg') and 'stash' not in o.name and (o.type in('MESH','ARMATURE','EMPTY','CURVE'))]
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
def town(path,dawn):
    from PIL import Image,ImageDraw,ImageFilter
    W,H=3000,1500; r=np.random.default_rng(5); y=np.linspace(0,1,H)[:,None]
    if dawn: top,mid,low=(.35,.47,.72),(.93,.63,.52),(1.,.80,.50)
    else: top,mid,low=(.012,.022,.06),(.03,.055,.13),(.10,.12,.20)
    k=np.clip(y/.62,0,1); g=np.where(k[...,None]<.6,np.array(top)+(np.array(mid)-top)*(k[...,None]/.6),np.array(mid)+(np.array(low)-mid)*((k[...,None]-.6)/.4))
    im=Image.fromarray((np.broadcast_to(g,(H,W,3))**(1/2.2)*255).astype(np.uint8)); d=ImageDraw.Draw(im)
    for lay,(n,h0,h1,c,cd) in enumerate([(46,.40,.62,(24,32,56),(214,160,142)),(36,.50,.74,(15,20,38),(176,126,118)),(26,.62,.86,(9,12,24),(128,92,92))]):
        for i in range(n):
            w=int(r.uniform(50,150)); x=int(r.uniform(-50,W)); t=int(r.uniform(h0,h1)*H); d.rectangle([x,t,x+w,H],fill=cd if dawn else c)
            for yy in range(t+14,H-10,24):
                for xx in range(x+9,x+w-12,20):
                    if r.random()<(.02 if dawn else .30): d.rectangle([xx,yy,xx+9,yy+13],fill=[(255,196,110),(255,224,170),(255,160,80),(190,215,255)][r.choice(4,p=[.5,.25,.15,.1])])
    im.filter(ImageFilter.GaussianBlur(5)).save(path)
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
    for z in(z0+.02,.62,z1): box('rail',(0,Y-.02,z),(1.9,.07,.045),trim,.006)
    box('sill',(0,Y-.13,-.055),(2.05,.24,.035),trim,.008)
    for nm,dn in(('night',0),('dawn',1)):
        p=f'/tmp/w/town_{nm}.png'
        if not pathlib.Path(p).exists(): town(p,dn)
    m=bpy.data.materials.new('town'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    a=n.new('ShaderNodeTexImage'); a.extension='EXTEND'; a.image=bpy.data.images.load('/tmp/w/town_night.png'); b=n.new('ShaderNodeTexImage'); b.image=bpy.data.images.load('/tmp/w/town_dawn.png')
    x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.name='dawn'; e=n.new('ShaderNodeEmission'); e.name='E'; o=n.new('ShaderNodeOutputMaterial')
    l.new(a.outputs[0],x.inputs[6]); l.new(b.outputs[0],x.inputs[7]); l.new(x.outputs[2],e.inputs[0]); l.new(e.outputs[0],o.inputs[0])
    me=bpy.data.meshes.new('town'); w,h=11,5.5; me.from_pydata([(-w/2,0,0),(w/2,0,0),(w/2,0,h),(-w/2,0,h)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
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
    # dressing
    model('desk_lamp_arm_01',(-.73,.70,0),turn=-50,scale=1)
    model('decorative_book_set_01',(.55,.82,0),turn=8)
    model('potted_plant_04',(-.55,1.42,-.037),turn=20,scale=1.2)
    model('standing_picture_frame_01',(.62,1.42,-.037),turn=-20)
def lights(dawn=0):
    d=dawn
    light('lamp','AREA',(-.28,.05,.78),(0,.0,0),(26*(1-d)+3*d),(1,.66,.36),.16)
    light('win','AREA',(0,1.42,.8),(0,0,0),(7*(1-d)+30*d),(.42,.60,1) if d<.5 else (.9,.75,.68),1.8,1.4)
    light('fill','AREA',(1.6,-1.9,1.3),(0,0,0),(2.5*(1-d)+9*d),(.5,.62,1) if d<.5 else (.8,.85,1),1.6)
    if d>0: light('sun','SUN',(-1.6,4,1.3),(0,0,0),6*d,(1,.62,.34),math.radians(1.2))
    t=bpy.data.materials['town'].node_tree.nodes; t['dawn'].inputs[0].default_value=d; t['E'].inputs[1].default_value=1.6*(1-d)+2.2*d
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.05,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
