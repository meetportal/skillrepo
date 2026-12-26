"""The freight yard, the train and everything inside it. One model: Blender films it as a real thing, xray.py sees through it.
Metres. x runs along the rails, z = 0 is the top of the rail. Every object carries matter: m = (paper, mid, steel), t = 0 solid or shell thickness."""
import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Matrix, Vector, Euler
WORK=os.environ.get('XRAY_WORK','/home/user/work'); PH=WORK+'/ph/'; FONT=WORK+'/fonts/'
R=random.Random(7)
PAPER=(1,0,0); MID=(0,1,0); STEEL=(0,0,1)
MATS={}; FONTS={}

# ---------- material ----------
def mat(name,col=(.5,.5,.5),rough=.5,metal=0,snow=1.,tex=None,scale=.3,emit=0,bump=.15,wear=.15,coat=0,flat=False):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); MATS[name]=m; m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links
    b=N['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat
    if emit:
        b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit; return m
    if flat: return m
    geo=N.new('ShaderNodeNewGeometry'); tc=N.new('ShaderNodeTexCoord')
    def noise(s,d=5,obj=True):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; L.new(tc.outputs['Object'] if obj else geo.outputs['Position'],n.inputs['Vector']); return n.outputs['Fac']
    def ramp(a,b_,v):
        r=N.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=a; r.inputs['From Max'].default_value=b_; r.interpolation_type='SMOOTHSTEP'; L.new(v,r.inputs['Value']); return r.outputs['Result']
    def mix(f,a,c):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(f,x.inputs['Factor']) if not isinstance(f,float) else setattr(x.inputs['Factor'],'default_value',f)
        for i,v in ((6,a),(7,c)):
            if isinstance(v,tuple): x.inputs[i].default_value=(*v,1)
            else: L.new(v,x.inputs[i])
        return x.outputs[2]
    base=col; 
    if tex:
        mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,)*3; L.new(tc.outputs['Object'],mp.inputs['Vector'])
        def im(k,cs):
            t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(PH+f'{tex}/{k}.jpg',check_existing=True); t.image.colorspace_settings.name=cs; t.projection='BOX'; t.projection_blend=.3; L.new(mp.outputs[0],t.inputs['Vector']); return t.outputs['Color']
        d=im('Diffuse','sRGB'); x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs['Factor'].default_value=1; L.new(d,x.inputs[6]); x.inputs[7].default_value=(*[c*1.6 for c in col],1); base=x.outputs[2]
        L.new(im('Rough','Non-Color'),b.inputs['Roughness'])
    if wear:
        base=mix(ramp(.60,.74,noise(2.2,4)),base,tuple(c*.45+.02 for c in col)) if wear>.1 else base
        rr=N.new('ShaderNodeMapRange'); L.new(noise(3.1,3),rr.inputs['Value']); rr.inputs['To Min'].default_value=max(.05,rough-.12); rr.inputs['To Max'].default_value=min(1,rough+.18)
        if not tex: L.new(rr.outputs[0],b.inputs['Roughness'])
    if snow:
        s=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'],s.inputs[0])
        a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; L.new(noise(1.7,4,False),a.inputs[0]); a.inputs[1].default_value=.9; L.new(s.outputs['Z'],a.inputs[2])
        f=ramp(1.22-.12*snow,1.38-.12*snow,a.outputs[0]); base=mix(f,base,(.80,.85,.92))
        k=N.new('ShaderNodeMath'); k.operation='MULTIPLY'; L.new(f,k.inputs[0]); k.inputs[1].default_value=1
        mm=N.new('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; L.new(f,mm.inputs[0]); mm.inputs[1].default_value=-metal; mm.inputs[2].default_value=metal; L.new(mm.outputs[0],b.inputs['Metallic'])
    if not isinstance(base,tuple): L.new(base,b.inputs['Base Color'])
    if bump:
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02; L.new(noise(14,3),bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m

# ---------- geometry ----------
def put(name,me,loc=(0,0,0),rot=(0,0,0),par=None,mt=None,m=STEEL,t=0.,d=1.,vis='both',smooth=30,tag=''):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if par: o.parent=par
    if mt: me.materials.clear(); me.materials.append(mt)
    o['m']=[x*d for x in m]; o['t']=t; o['vis']=vis; o['tag']=tag
    if vis=='x': o.hide_render=True
    if smooth is not None:
        try: me.shade_auto_smooth(angle=math.radians(smooth))
        except Exception: me.set_sharp_from_angle(angle=math.radians(smooth)); me.shade_smooth()
    return o
def empty(name,loc=(0,0,0),par=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o); o.location=loc; o.parent=par; return o
def bm_me(bm,name='m'):
    me=bpy.data.meshes.new(name); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return me
def mbox(sx,sy,sz,bev=.02,seg=2):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(sx,sy,sz)*.45),segments=seg,profile=.5,affect='EDGES')
    return bm_me(bm)
AX={'x':Matrix.Rotation(math.pi/2,4,'Y'),'y':Matrix.Rotation(math.pi/2,4,'X'),'z':Matrix.Identity(4)}
def mcyl(r,h,ax='z',n=32,bev=.0,r2=None):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
    if bev:
        e=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<1e-6 and abs(abs(e.verts[0].co.z)-h/2)<1e-6]; bmesh.ops.bevel(bm,geom=e,offset=bev,segments=3,profile=.5,affect='EDGES')
    bmesh.ops.transform(bm,matrix=AX[ax],verts=bm.verts); return bm_me(bm)
def mring(R0,r,ax='z',n=48,k=12):
    v=[];f=[]
    for i in range(n):
        a=2*math.pi*i/n
        for j in range(k):
            b=2*math.pi*j/k; v.append(((R0+r*math.cos(b))*math.cos(a),(R0+r*math.cos(b))*math.sin(a),r*math.sin(b)))
    for i in range(n):
        for j in range(k): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k))
    me=bpy.data.meshes.new('ring'); me.from_pydata(v,[],f); me.transform(AX[ax]); me.update(); return me
def mtube(P,r,k=10,closed=False):
    P=[Vector(p) for p in P]; n=len(P); v=[];f=[]; up=Vector((0.13,.2,1)).normalized()
    for i in range(n):
        a=P[(i+1)%n] if closed or i<n-1 else P[i]; b=P[i-1] if closed or i>0 else P[i]; t=(a-b).normalized()
        u=(up-t*up.dot(t)); u=u.normalized() if u.length>1e-4 else Vector((1,0,0)); up=u; w=t.cross(u)
        for j in range(k): c=2*math.pi*j/k; v.append(P[i]+u*math.cos(c)*r+w*math.sin(c)*r)
    for i in range(n if closed else n-1):
        q=(i+1)%n
        for j in range(k): f.append((i*k+j,i*k+(j+1)%k,q*k+(j+1)%k,q*k+j))
    if not closed: f+= [tuple(range(k))[::-1],tuple(range((n-1)*k,n*k))]
    me=bpy.data.meshes.new('tube'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bpy.data.meshes.remove(me); return bm_me(bm)
def mspring(R0,r,h,turns,ax='z'):
    n=int(turns*20); me=mtube([(R0*math.cos(i/20*2*math.pi),R0*math.sin(i/20*2*math.pi),h*(i/n-.5)) for i in range(n+1)],r,8); me.transform(AX[ax]); return me
def mprism(pts,h,bev=0,plane='yz'):
    """closed outline pts extruded by h; plane says where the outline lies"""
    bm=bmesh.new(); vs=[bm.verts.new((p[0],p[1],-h/2)) for p in pts]; fc=bm.faces.new(vs); r=bmesh.ops.extrude_face_region(bm,geom=[fc]); bmesh.ops.translate(bm,vec=(0,0,h),verts=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)])
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=2,profile=.5,affect='EDGES')
    M={'yz':Matrix(((0,0,1,0),(1,0,0,0),(0,1,0,0),(0,0,0,1))),'xz':Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1))),'xy':Matrix.Identity(4)}[plane]
    bmesh.ops.transform(bm,matrix=M,verts=bm.verts); return bm_me(bm)
def mgear(R0,h,teeth=16,ax='y',hole=.25):
    p=[]
    for i in range(teeth):
        for a,r in ((-.27,.86),(-.16,1),(.16,1),(.27,.86)): q=2*math.pi*(i+a)/teeth; p.append((R0*r*math.cos(q),R0*r*math.sin(q)))
    me=mprism(p,h,0,'xy'); me.transform(AX[ax]); return me
def mtext(s,h,depth,font='Anton',width=None,bev=0,space=1.):
    if font not in FONTS: FONTS[font]=bpy.data.fonts.load(FONT+font+'.ttf')
    def build(b,off):
        c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=FONTS[font]; c.extrude=max(.001,depth/2-bev); c.bevel_depth=b; c.offset=off; c.bevel_resolution=2; c.align_x='LEFT'; c.space_character=space; c.resolution_u=8
        o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update()
        me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); v=np.array([x.co for x in me.vertices]); return me,v.min(0),v.max(0)
    me,lo,hi=build(0,0); sz=h/(hi[1]-lo[1])
    if bev:                                                        # the bevel is in letter units: scale it, or the letters swell shut
        me,lo,hi=build(bev/sz,-bev/sz); sz=h/(hi[1]-lo[1]); me.transform(Matrix.Diagonal((1,1,depth/max(1e-6,hi[2]-lo[2]),1)))
    sx=sz if width is None else width/(hi[0]-lo[0])
    me.transform(Matrix.Diagonal((sx,sz,1,1))@Matrix.Translation(-Vector(((lo[0]+hi[0])/2,lo[1],0))))
    me.transform(Matrix.Rotation(math.pi/2,4,'X')); me.update(); return me   # stands upright, reads from -y, foot at z=0
def corr(L,H,depth=.05,pitch=.28,flip=False):
    """corrugated wall in the xz plane, middle at origin"""
    n=int(L/pitch); p=L/n; prof=[]
    for i in range(n):
        x=-L/2+i*p; prof+=[(x,0),(x+p*.32,0),(x+p*.5,depth),(x+p*.82,depth)]
    prof.append((L/2,0)); v=[];f=[]
    for x,y in prof: v+=[(x,y,-H/2),(x,y,H/2)]
    for i in range(len(prof)-1): f.append((2*i,2*i+2,2*i+3,2*i+1))
    me=bpy.data.meshes.new('c'); me.from_pydata(v,[],f); me.update(); return me
def ph(name,loc,scale=1,rot=0,par=None,vis='both',m=STEEL,t=.004,d=1.,tag='',pick=None):
    """a Poly Haven model as one object"""
    key='PH_'+name
    if key not in bpy.data.meshes:
        pre=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=PH+f'{name}/{name}.gltf'); new=[o for o in bpy.data.objects if o not in pre]
        bpy.context.view_layer.update(); ms=[o for o in new if o.type=='MESH' and (pick is None or pick in o.name)]
        bpy.ops.object.select_all(action='DESELECT')
        for o in ms: o.select_set(True)
        bpy.context.view_layer.objects.active=ms[0]
        for o in ms: 
            M=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(M); o.matrix_world=Matrix.Identity(4)
        if len(ms)>1: bpy.ops.object.join()
        me=bpy.context.view_layer.objects.active.data; me.name=key; me.use_fake_user=True
        v=np.array([x.co for x in me.vertices]); lo=v.min(0); hi=v.max(0); me.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])))
        for o in list(bpy.data.objects):
            if o not in pre: bpy.data.objects.remove(o)
    o=put(name,bpy.data.meshes[key],loc,(0,0,rot),par,None,m,t,d,vis,None,tag); o.scale=(scale,)*3; return o

# ---------- train ----------
CREAM=(.83,.74,.58); RED=(.62,.035,.03); BLUE=(.03,.10,.32); GOLD=(.85,.55,.16)
def bogie(par,x,w=1.0):
    b=empty('bogie',(x,0,0),par); steel=mat('understeel',(.055,.06,.07),.45,.7,.5); rim=mat('rim',(.35,.36,.38),.25,1,0)
    wheels=[]
    for wx in (-w,w):
        a=empty('axle',(wx,0,.52),b); wheels.append(a)
        put('axle',mcyl(.09,2.3,'y'),par=a,mt=steel)
        for s in (-1,1):
            put('tyre',mring(.44,.075,'y',48,10),(0,s*.78,0),par=a,mt=rim,d=.6); put('hub',mcyl(.15,.22,'y',24,.03),(0,s*.80,0),par=a,mt=steel)
            for k in range(8):
                q=k*math.pi/4; put('spoke',mbox(.40,.05,.07,0),(.26*math.cos(q),s*.79,.26*math.sin(q)),(0,-q,0),a,steel,d=.6)
    for s in (-1,1):
        put('frame',mprism([(-w-.45,.35),(-w-.25,.75),(-.5,.72),(-.35,.38),(.35,.38),(.5,.72),(w+.25,.75),(w+.45,.35),(w+.3,.28),(-w-.3,.28)],.10,.015,'xz'),(0,s*1.02,.1),par=b,mt=steel,d=.45)
        for q in (-.17,.17): put('spring',mspring(.11,.026,.40,5),(q,s*1.0,.66),par=b,mt=mat('springred',(.5,.05,.04),.4,.3,0),d=1.2)
        for wx in (-w,w): put('box',mcyl(.13,.16,'y',20,.03),(wx,s*1.10,.52),par=b,mt=steel,d=.6)
    put('bolster',mbox(.5,1.9,.18),(0,0,.86),par=b,mt=steel,d=.35)
    return wheels
def coupler(par,x,s,steel):
    put('shank',mbox(.75,.22,.2,.04),(x+s*.25,0,.95),par=par,mt=steel,d=1.)
    put('jaw',mprism([(0,-.26),(.42,-.26),(.42,-.12),(.16,-.08),(.16,.1),(.36,.12),(.36,.26),(0,.26)],.36,.03,'xy'),(x+s*.58,0,.95),(0,0,0 if s>0 else math.pi),par,mat('jaw',(.42,.30,.10),.35,.9,0),d=1.2,tag='jaw')
    for q in (-1,1): put('hose',mtube([(x+s*.05,q*.42,.9),(x+s*.28,q*.46,.62),(x+s*.5,q*.42,.58),(x+s*.72,q*.34,.74)],.035),par=par,mt=mat('rubber',(.015,.015,.018),.6,0,0),m=MID,d=.8)
def buffers(par,x,s,steel):
    for q in (-1,1):
        put('buf',mcyl(.10,.5,'x'),(x+s*.2,q*.92,1.02),par=par,mt=steel,d=.6); put('bufh',mcyl(.24,.07,'x',32,.03),(x+s*.46,q*.92,1.02),par=par,mt=mat('rim'),d=.6)
def loco():
    r=empty('loco'); L=7.4; W=2.9; H=3.05; z0=1.05; steel=mat('understeel'); w=[]
    cream=mat('cream',CREAM,.32,0,0,coat=.5,bump=.03,wear=.05); red=mat('redpaint',RED,.3,0,0,coat=.5,bump=.03,wear=.05); blue=mat('bluepaint',BLUE,.3,0,0,coat=.5,bump=.03,wear=.05); gold=mat('gold',GOLD,.22,1,.3,bump=.02,wear=.05)
    w+=bogie(r,-2.2); w+=bogie(r,2.2)
    put('chassis',mbox(L-.2,2.5,.26,.05),(0,0,1.0),par=r,mt=steel,d=.12)
    put('shell',mbox(L,W,H,.34,8),(0,0,z0+H/2+.06),par=r,mt=cream,m=(.25,.5,.25),t=.035,tag='shell')
    # airmail border along the foot of the sides, wrapped as slanted plates
    n=17
    for i in range(n):
        x=-L/2+.45+(L-.9)*i/(n-1)
        for s in (-1,1): put('airmail',mprism([(-.17,0),(.09,0),(.19,.30),(-.07,.30)],.03,.006,'xz'),(x,s*(W/2+.008),z0+.40),par=r,mt=red if i%2 else blue,m=MID,d=.4)
    # the nose is an envelope: flap, seams, wax seal with the lamp in it
    X=L/2; zc=z0+.06; hw=W/2-.30; zt=zc+H-.30; zb=zc+.42
    fl=[(-hw,zt),(-hw+.10,zt+.03),(hw-.10,zt+.03),(hw,zt),(.16,zc+1.36),(0,zc+1.28),(-.16,zc+1.36)]
    put('flap',mprism(fl[::-1],.07,.018,'yz'),(X+.03,0,0),par=r,mt=mat('flap',(.90,.82,.67),.34,0,.6,coat=.5,bump=.03,wear=.05),m=MID,d=.5)
    for s in (-1,1): put('seam',mtube([(X+.012,s*hw,zb),(X+.012,s*.16,zc+1.34)],.018),par=r,mt=mat('seam',(.45,.36,.24),.5,0,0),m=MID,d=.6)
    pts=[]
    for i in range(72): a=2*math.pi*i/72; q=.50+.035*math.sin(5*a+1)+.022*math.sin(9*a); pts.append((q*math.cos(a),q*math.sin(a)))
    put('seal',mprism(pts,.14,.045,'yz'),(X+.10,0,zc+1.42),par=r,mt=mat('wax',(.50,.012,.016),.28,0,0,coat=.8,bump=.05,wear=0),m=MID,d=1.4)
    put('sealring',mring(.33,.03,'x'),(X+.18,0,zc+1.42),par=r,mt=gold,d=.5)
    put('lens',mcyl(.29,.05,'x',40,.015),(X+.17,0,zc+1.42),par=r,mt=mat('lamp',(1,.78,.45),emit=38),m=MID,d=1.4,tag='lamp')
    for s in (-1,1): 
        put('marker',mcyl(.10,.10,'x',24,.02),(X+.02,s*1.02,zc+.42),par=r,mt=steel,d=.4); put('mlens',mcyl(.075,.03,'x',24),(X+.08,s*1.02,zc+.42),par=r,mt=mat('mark',(1,.72,.4),emit=12),m=MID)
    put('plough',mprism([(0,.18),(.75,.12),(.30,.85),(0,.95)],2.3,.03,'xz'),(X-.25,0,0),par=r,mt=red,m=STEEL,t=.02)
    for q in range(5): put('rib',mprism([(0,.16),(.80,.10),(.33,.88),(0,.95)],.035,0,'xz'),(X-.25,(q-2)*.5,0),par=r,mt=steel,d=.5)
    # stamp window, name, vents
    for s in (-1,1):
        y=s*(W/2+.01); sx=2.25
        put('stampgold',mprism(perf(.62,.78),.05,0,'xz'),(sx,y,zc+1.98),par=r,mt=mat('stamp',(.92,.90,.84),.5,0,0,bump=0,wear=0),m=MID,d=.6)
        put('glass',mbox(.96,.03,1.26,.01),(sx,y+s*.025,zc+1.98),par=r,mt=mat('window',(1,.62,.28),emit=1.3),m=MID,d=.6)
        put('winbar',mbox(.05,.05,1.26,.01),(sx,y+s*.035,zc+1.98),par=r,mt=red,m=MID,d=.6); put('winbar',mbox(.96,.05,.05,.01),(sx,y+s*.035,zc+1.88),par=r,mt=red,m=MID,d=.6)
        o=put('name',mtext('HI THERE',1.30,.07,'Anton',4.15,.012,1.06),(-1.0,y,zc+1.12),(0,0,0 if s<0 else math.pi),r,gold,d=.35)
        for i in range(3): put('wave',mtube([(1.18+.0+k*.045,y,zc+2.52-i*.13+.035*math.sin(k*.9)) for k in range(12)],.013,6),par=r,mt=steel,m=MID,d=.4)
    # destination plate at the back, lights up when it has its own domain
    put('plate',mbox(.10,2.3,1.62,.04),(-L/2-.05,0,zc+1.62),par=r,mt=steel,t=.01)
    for i,(s,wd,hh,z) in enumerate((('OWN',1.35,.66,.86),('DOMAIN',1.86,.60,.14))): put('own',mtext(s,hh,.05,'Anton',wd,.006,1.15),(-L/2-.12,0,zc+.81+z),(0,0,-math.pi/2),r,mat('ownlit',(1,.50,.12),emit=5),d=.6,tag='own')
    # seen from above it is an envelope too: flap, seams, seal
    zr=z0+H+.06; f2=mat('flap2',(.93,.86,.72),.34,0,0,coat=.5,bump=.03,wear=.05); rl=L/2-.42; rw=W/2-.36
    put('rflap',mprism([(rl,-rw),(rl,rw),(.35,.14),(.22,0),(.35,-.14)],.07,.02,'xy'),(0,0,zr+.03),par=r,mt=f2,m=MID,d=.5)
    for s in (-1,1): put('seam',mtube([(-rl+.42,s*(rw-.16),zr+.012),(.3,s*.14,zr+.012)],.022),par=r,mt=mat('seam'),m=MID,d=.6)
    put('rseal',mprism([(p*1.25,q*1.25) for p,q in pts],.14,.02,'xy'),(.45,0,zr+.10),par=r,mt=mat('wax'),m=MID,d=1.)
    put('rsealring',mring(.42,.03),(.45,0,zr+.18),par=r,mt=gold,d=.5)
    for i in range(15):
        for s in (-1,1): put('airmail',mprism([(-.15,-.11),(.07,-.11),(.15,.11),(-.07,.11)][::1],.03,.006,'xy'),(-L/2+.5+(L-1.0)*i/14,s*(W/2-.30),zr+.012),par=r,mt=red if i%2 else blue,m=MID,d=.3)
    coupler(r,-L/2-.02,-1,steel); buffers(r,-L/2,-1,steel); buffers(r,L/2-.2,1,steel)
    # ---- inside
    I=dict(vis='x'); eng=empty('engine',(-1.35,0,zc+.42),r); pist=[]
    put('block',mbox(3.3,1.0,.62,.08,3),(0,0,.35),par=eng,m=STEEL,t=.06,**I); put('sump',mbox(3.1,.8,.3,.08,3),(0,0,-.05),par=eng,t=.03,**I)
    crank=empty('crank',(0,0,.35),eng)
    put('shaft',mcyl(.075,3.7,'x'),par=crank,**I)
    for i in range(6):
        x=-1.35+i*.54; ph_=[0,2,1,1,2,0][i]*2*math.pi/3
        put('web',mcyl(.27,.10,'x',24,.02),(x-.13,.0,.0),par=crank,d=.8,**I); put('web',mcyl(.27,.10,'x',24,.02),(x+.13,0,0),par=crank,d=.8,**I)
        pin=put('pin',mcyl(.085,.2,'x'),(x,.19*math.sin(ph_),.19*math.cos(ph_)),par=crank,**I)
        put('sleeve',mcyl(.245,.86,'z',36),(x,0,1.18),par=eng,t=.045,**I)
        for k in range(5): put('fin',mring(.285,.02),(x,0,.90+k*.13),par=eng,d=.6,**I)
        p=put('piston',mcyl(.215,.34,'z',32,.03),(x,0,1.2),par=eng,d=.55,tag='piston',**I)
        for k in range(3): put('pring',mring(.212,.016),(0,0,.06+k*.045),par=p,d=1.5,**I)
        rod=put('rod',mprism([(-.055,0),(.055,0),(.04,.62),(-.04,.62)],.06,.01,'yz'),(x,0,.35),par=eng,d=1.2,**I); pist.append((p,rod,ph_))
        put('valve',mspring(.07,.013,.26,6),(x-.09,0,1.82),par=eng,**I); put('valve',mspring(.07,.013,.26,6),(x+.09,0,1.82),par=eng,**I); put('stem',mcyl(.018,.5),(x-.09,0,1.75),par=eng,**I); put('stem',mcyl(.018,.5),(x+.09,0,1.75),par=eng,**I)
        put('heat',mcyl(.20,.30,'z',24,.05),(x,0,1.46),par=eng,m=(0,0,0),d=1,tag='heat',**I)
    put('cam',mcyl(.05,3.3,'x'),(0,0,2.02),par=eng,**I)
    g1=put('gear',mgear(.42,.14,22,'x'),(1.80,0,0),par=crank,t=.05,**I); put('fly',mring(.40,.07,'x'),(-1.80,0,0),par=crank,**I)
    g2=put('gear2',mgear(.30,.14,16,'x'),(1.80,0,1.08),par=eng,t=.05,tag='gear2',**I)
    for i in range(12): a=i*math.pi/6; put('coil',mtube([(x,(.42 if j else .30)*math.cos(a),(.42 if j else .30)*math.sin(a)) for x,j in ((2.05,0),(2.05,1),(2.95,1),(2.95,0))],.045,8,True),(0,0,.35),par=eng,m=(0,.4,.7),**I)
    put('rotor',mcyl(.24,1.0,'x',32,.04),(2.5,0,0),par=crank,d=.6,**I)
    for s in (-1,1):
        put('tank',mcyl(.30,2.3,'x',36,.1),(-.9,s*.95,zc+.62),par=r,m=(.7,.4,0),d=.8,**I)
        for i in range(9): put('rad',mbox(.02,.03,1.3,0),(-3.2+i*.07,s*.9,zc+1.5),par=r,**I)
        P=[(-3.2,s*.9,zc+2.2),(-2.6,s*1.05,zc+2.55),(0,s*1.05,zc+2.55),(.7,s*.8,zc+2.2),(.7,s*.55,zc+1.0)]; put('pipe',mtube(P,.05),par=r,m=(0,.3,.7),**I)
    # the letter it carries: folded paper with lines, in the front hold
    for k in range(3): put('sheet',mbox(1.55,1.9-.1*k,.012,0),(2.15,0,zc+.42+k*.07),(0,.03*k,0),r,m=PAPER,d=6,**I)
    put('seat',mbox(.5,.6,.12,.05),(2.0,0,zc+.95),par=r,m=PAPER,d=.6,**I); put('seat',mbox(.12,.6,.7,.05),(1.72,0,zc+1.32),(0,-.15,0),r,m=PAPER,d=.6,**I); put('desk',mbox(.45,1.8,.7,.06),(2.95,0,zc+.95),par=r,m=MID,t=.03,**I)
    put('wheel',mring(.24,.025,'x'),(2.62,0,zc+1.45),(0,-.5,0),r,**I)
    return dict(root=r,wheels=w,crank=crank,pist=pist,gear2=g2,eng=eng)
def perf(a,b):
    """outline of a postage stamp"""
    p=[]; n=9; m=11; r=.05
    def edge(x0,y0,x1,y1,k):
        for i in range(k):
            for q in range(6):
                u=(i+q/6)/k; s=math.sin(math.pi*min(1,max(0,(q/6-.2)/.6)))*r*.8; dx,dy=x1-x0,y1-y0; l=math.hypot(dx,dy); p.append((x0+dx*u-dy/l*s,y0+dy*u+dx/l*s))
    edge(-a,-b,a,-b,n); edge(a,-b,a,b,m); edge(a,b,-a,b,n); edge(-a,b,-a,-b,m); return p
def paper(par,x,y,z,n,w=.42,d=.32,vis='x',tag=''):
    h=0
    while h<n:
        t=R.uniform(.05,.11); put('bundle',mbox(w*R.uniform(.9,1),d*R.uniform(.9,1),t*.86,.006,1),(x+R.uniform(-.02,.02),y+R.uniform(-.02,.02),z+h+t/2),(0,0,R.uniform(-.12,.12)),par,m=PAPER,d=R.uniform(.7,1.2),vis=vis,smooth=None,tag=tag); h+=t
def container(par,L,W,H,col,name,doors=1,snow=1,t=.02,both=True):
    c=mat('cont_'+name,col,.5,0,snow,tex='container_side',scale=.33,bump=0,wear=0); f=mat('frame_'+name,tuple(x*.55 for x in col),.5,0,snow)
    M=dict(par=par,mt=c,m=(0,.55,.45),t=t,smooth=None)
    for s in (-1,1): put('wall',corr(L-.2,H-.2),(0,s*(W/2-.03),H/2),(0,0,0 if s<0 else math.pi),**M)
    put('roof',mbox(L-.1,W-.1,.05,0),(0,0,H-.04),par=par,mt=c,m=(0,.3,.7),t=t*.6)
    put('floor',mbox(L-.1,W-.1,.08,0),(0,0,.06),par=par,mt=f,m=(.5,.3,.2),d=.25)
    for s in (-1,1):
        put('end',corr(W-.2,H-.2,.04,.4),(s*(L/2-.03),0,H/2),(0,0,s*math.pi/2),**M)
        for q in (-1,1): put('post',mbox(.13,.13,H,.02),(s*(L/2-.065),q*(W/2-.065),H/2),par=par,mt=f,d=.16)
        for q in (-1,1):
            for z in (.07,H-.07): put('rail',mbox(L,.11,.13,.02),(0,q*(W/2-.05),z),par=par,mt=f,d=.10) if s>0 else None
        for z in (.07,H-.07): put('rail',mbox(.11,W,.13,.02),(s*(L/2-.05),0,z),par=par,mt=f,d=.10)
        for q in (-.62,-.24,.24,.62): put('lock',mcyl(.025,H-.3,'z',12),(s*(L/2+.03),q*W/2.2,H/2),par=par,mt=mat('rim'),d=.6)
def wagon(name,word,col):
    r=empty(name); L=7.0; W=2.7; H=2.95; steel=mat('understeel'); w=bogie(r,-2.2)+bogie(r,2.2)
    put('chassis',mbox(L+.1,2.3,.24,.04),(0,0,1.0),par=r,mt=steel,d=.12)
    b=empty('body',(0,0,1.14),r); container(b,L,W,H,col,name,snow=2.4)
    for s in (-1,1): coupler(r,s*(L/2+.03),s,steel); buffers(r,s*L/2,s,steel)
    if word: put('word',mtext(word,2.1,.20,'Anton',6.2,.02,1.06),(0,-.55,1.14+.30),par=r,m=STEEL,d=3.2,vis='x',tag='word')
    for i in range(13):
        x=-3.05+i*.51
        paper(r,x,.95,1.28,R.uniform(1.1,2.4))
        if i%3!=1: paper(r,x+.1,.45,1.28,R.uniform(.5,1.7))
        if i%4==0: paper(r,x,-1.05,1.28,R.uniform(.15,.4))
    for i in range(5): 
        for z in (1.3,2.6): put('strap',mbox(.03,.03,2.6,0),(-2.8+i*1.4,1.20,2.6),par=r,d=.7,vis='x')
    return dict(root=r,wheels=w,body=b)

# ---------- yard ----------
def ground():
    """snow with ruts and drifts, dark ballast showing along the rails"""
    nx,ny=520,360; x=np.linspace(-95,95,nx); y=np.concatenate([np.linspace(-60,-9,60),np.linspace(-8.8,15,240),np.linspace(15.3,110,60)]); X,Y=np.meshgrid(x,y)
    rs=np.random.RandomState(3); Z=np.zeros_like(X)
    for f,a in ((.05,.5),(.12,.22),(.31,.09),(.8,.035),(1.9,.018)):
        for _ in range(6): th=rs.rand()*6.28; Z+=a*.4*np.sin(f*(X*np.cos(th)+Y*np.sin(th))*2*np.pi/2+rs.rand()*6.28)
    near=np.ones_like(X); 
    for ty in (0,TRACK2): near=np.minimum(near,np.clip((np.abs(Y-ty)-1.9)/2.2,0,1))
    Z=Z*near*.55+.10*near-.24+.0*X
    v=np.stack([X,Y,Z],-1).reshape(-1,3); f=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]
    me=bpy.data.meshes.new('ground'); me.from_pydata(v.tolist(),[],f); me.update()
    m=bpy.data.materials.new('groundm'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; geo=N.new('ShaderNodeNewGeometry')
    def im(tex,k,cs,s):
        mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(s,)*3; L.new(geo.outputs['Position'],mp.inputs['Vector']); t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(PH+f'{tex}/{k}.jpg',check_existing=True); t.image.colorspace_settings.name=cs; L.new(mp.outputs[0],t.inputs['Vector']); return t.outputs['Color']
    def math_(op,a,c,d=None):
        q=N.new('ShaderNodeMath'); q.operation=op
        for i,v in enumerate((a,c,d)):
            if v is None: continue
            if isinstance(v,(int,float)): q.inputs[i].default_value=v
            else: L.new(v,q.inputs[i])
        return q.outputs[0]
    s=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'],s.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.3; n.inputs['Detail'].default_value=9; L.new(geo.outputs['Position'],n.inputs['Vector'])
    d=math_('MINIMUM',math_('ABSOLUTE',s.outputs['Y'],0),math_('ABSOLUTE',math_('SUBTRACT',s.outputs['Y'],TRACK2),0))
    k=math_('ADD',d,math_('MULTIPLY',math_('SUBTRACT',n.outputs['Fac'],.5),3.4)); r=N.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs['From Min'].default_value=1.0; r.inputs['From Max'].default_value=1.55; L.new(k,r.inputs['Value'])
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; L.new(r.outputs[0],mx.inputs['Factor']); L.new(im('gravel_floor_02','Diffuse','sRGB',.45),mx.inputs[6]); mx.inputs[7].default_value=(.78,.83,.90,1); L.new(mx.outputs[2],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.75; b.inputs['Specular IOR Level'].default_value=.3
    hh=N.new('ShaderNodeMix'); hh.data_type='RGBA'; L.new(r.outputs[0],hh.inputs['Factor']); L.new(im('gravel_floor_02','Displacement','Non-Color',.45),hh.inputs[6]); L.new(im('snow_02','Displacement','Non-Color',.35),hh.inputs[7])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.8; bp.inputs['Distance'].default_value=.07; L.new(math_('ADD',hh.outputs[2],math_('MULTIPLY',r.outputs[0],.6)),bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    put('ground',me,mt=m,vis='real',smooth=None); me.shade_smooth()
TRACK2=6.4
def track(y,x0=-95,x1=95):
    steel=mat('railsteel',(.40,.40,.42),.22,1,0); rust=mat('railrust',(.16,.075,.04),.8,.2,.2); wood=mat('sleeper',(.075,.052,.038),.8,0,1.15)
    prof=[(-.035,0),(.035,0),(.037,-.04),(.012,-.055),(.012,-.13),(.07,-.155),(.07,-.17),(-.07,-.17),(-.07,-.155),(-.012,-.13),(-.012,-.055),(-.037,-.04)]
    for s in (-1,1):
        put('rail',mprism(prof[::-1],x1-x0,0,'yz'),((x0+x1)/2,y+s*.78,0),mt=rust,d=.12,smooth=None); put('head',mbox(x1-x0,.056,.012,.003),((x0+x1)/2,y+s*.78,0),mt=steel,vis='real')
    me=mbox(.26,2.7,.18,.02); 
    for i in range(int((x1-x0)/.66)): put('sleeper',me,(x0+i*.66+R.uniform(-.02,.02),y+R.uniform(-.05,.05),-.235),(0,0,R.uniform(-.012,.012)),mt=wood,m=PAPER,d=.10)
def spamwall():
    r=empty('spam',(0,0,0)); red=mat('spamface',(.70,.012,.010),.35,.0,.5,coat=.4,bump=.04,wear=.12); steel=mat('understeel')
    put('spamword',mtext('SPAM',5.4,1.1,'Anton',10.2,.05,1.17),(0,0,.95),(0,0,-math.pi/2),r,red,m=STEEL,t=.06,tag='alarm')
    put('spamedge',mtext('SPAM',5.62,.10,'Anton',10.42,.02,1.17),(-.10,0,.85),(0,0,-math.pi/2),r,mat('neon',(1,.05,.02),emit=5),m=MID,d=.2,tag='alarm')
    put('beam',mbox(1.3,10.4,.55,.06),(0,0,.62),par=r,mt=mat('hazard',(.75,.42,.03),.5,0,.8),t=.05); 
    for q in range(-5,6): put('hz',mprism([(-.25,-.27),(.05,-.27),(.35,.27),(.05,.27)],.02,0,'yz'),(-.665,q*.95,.62),par=r,mt=steel,vis='real')
    for q in (-4,-1.6,1.6,4): put('strut',mtube([(.4,q,.4),(.4,q,5.6)],.10),par=r,mt=steel,d=.5); put('strut',mtube([(3.4,q,-.2),(.5,q,5.2)],.10),par=r,mt=steel,d=.5)
    for q in range(-9,10): put('bulb',mcyl(.07,.08,'x',12,.02),(-.70,q*.52,.92),par=r,mt=mat('bulb',(1,.25,.08),emit=30),vis='real')
    return r
def gate(x,y):
    """the inbox: a snowy brick hall with an open arch and a warm inside"""
    r=empty('gate',(x,y,0)); br=mat('brick',(.30,.12,.075),.8,0,1,bump=.5); st=mat('stone',(.52,.47,.40),.7,0,1.1); 
    out=[(-5.4,-.3),(-2.35,-.3),(-2.35,3.3)]+[(-2.35*math.cos(a),3.3+2.35*math.sin(a)*.95) for a in np.linspace(.12,math.pi-.12,22)]+[(2.35,3.3),(2.35,-.3),(5.4,-.3),(5.4,8.6),(3.4,9.6),(-3.4,9.6),(-5.4,8.6)]
    put('front',mprism(out[::-1],.7,0,'yz'),par=r,mt=br,m=MID,d=.1,smooth=None)
    for i in range(23):
        a=math.pi*(i+.5)/23; put('vous',mbox(.86,.30,.52,.03),(-.03,2.62*math.cos(a),3.3+2.52*math.sin(a)),(-(math.pi/2-a),0,0),r,st,m=MID,d=.2)
    for s in (-1,1):
        for k in range(8): put('quoin',mbox(.84,.55 if k%2 else .8,.42,.03),(-.02,s*(2.75),-.1+k*.45),par=r,mt=st,m=MID,d=.2)
        put('side',mbox(26,.5,9,0),(13.2,s*5.2,4.2),par=r,mt=br,m=MID,d=.1)
        for k in range(6): put('ilamp',mbox(1.5,.12,.25,.03),(2.5+k*4,s*3.6,5.0),par=r,mt=mat('ilamp',(1,.62,.28),emit=26),vis='real')
    put('cornice',mbox(1.1,11.4,.35,.05),(-.05,0,8.55),par=r,mt=st,m=MID,d=.2); put('ceil',mbox(26,10.4,.4,0),(13.2,0,9),par=r,mt=br,m=MID,d=.1); put('back',mbox(.4,10.4,9.4,0),(26,0,4.4),par=r,mt=mat('warmwall',(.75,.48,.25),.8,0,0),m=MID,d=.1); put('ifloor',mbox(26,10,.1,0),(13.4,0,-.22),par=r,mt=mat('ifl',(.35,.26,.18),.35,0,0),m=MID,d=.1)
    put('inboxword',mtext('INBOX',1.8,.14,'Anton',7.0,.02,1.18),(-.62,0,6.42),(0,0,-math.pi/2),r,mat('inboxlit',(1,.60,.24),emit=1.5),d=.4,tag='clear')
    return r
def mast(x,y,h,ang):
    steel=mat('understeel'); r=empty('mast',(x,y,-.3)); v='real' if y<0 else 'both'; put('pole',mcyl(.16,h,'z',16,0,.09),(0,0,h/2),par=r,mt=steel,d=.25,vis=v); put('head',mbox(2.3,.18,.9,.03),(0,0,h),(0,0,ang),r,steel,d=.3,vis=v)
    for i in (-.75,0,.75):
        for z in (-.22,.22): put('fl',mbox(.5,.06,.32,.02),(i*math.cos(ang)+.13*math.sin(ang),i*math.sin(ang)-.13*math.cos(ang),h+z),(0,0,ang),r,mat('flood',(1,.80,.55),emit=60),vis='real')
CURIO=['Rockingchair_01','ceiling_fan','cannon_01','horse_statue_01','Ukulele_01','boombox','barrel_03','vintage_grandfather_clock_01','spinning_wheel_01','metal_tool_chest','brass_pot_01','old_tyre','Lantern_01','wooden_crate_01']
SIZE=[2.1,1.6,1.0,9.,3.6,2.4,1.4,1.0,2.0,2.6,4.5,2.2,6.,2.2]
COLS=[('teal',(.05,.24,.25)),('rust',(.42,.11,.035)),('navy',(.035,.075,.17)),('ochre',(.50,.27,.05)),('grey',(.27,.29,.31)),('green',(.06,.20,.09)),('brick',(.33,.055,.04))]
def stacks():
    k=0
    for (y,xs,rows) in ((TRACK2+5.2,range(-60,40,8),(3,2,3,3,2,3,3,2,3,3,3,2,3)),(TRACK2+8.2,range(-64,44,8),(4,)*14),(-9.6,range(-52,-14,8),(2,1,3,1,2)),(-9.8,range(10,60,8),(1,2,3,2,3,2,2))):
        for i,x in enumerate(xs):
            for z in range(rows[i%len(rows)]):
                n,c=COLS[(k*5+z*3)%7]; e=empty('stk',(x+R.uniform(-.25,.25),y+R.uniform(-.12,.12),-.15+z*2.78)); container(e,7.2,2.6,2.75,c,n,t=.012); [q.__setitem__('m',[v*.30 for v in q['m']]) for q in e.children]; [q.__setitem__('vis','real') for q in e.children if y<0]
                if abs(y-TRACK2-5.2)<.1:
                    for q in range(4):
                        j=(k*3+q)%len(CURIO); ph(CURIO[j],(-2.6+q*1.75,R.uniform(-.5,.5),.12),SIZE[j],R.uniform(0,6),e,'x',(.4,.4,.3),.02)
                k+=1
def yard():
    ground(); track(0); track(TRACK2); s=spamwall(); g=gate(46,TRACK2); stacks()
    for x,y,h,a in ((-26,TRACK2+3.0,13,0),(4,TRACK2+3.0,13,0),(30,TRACK2+3.2,12,0),(-14,-7.4,12,math.pi),(16,-7.2,12,math.pi),(-46,-7.4,12,math.pi)): mast(x,y,h,a)
    for x in (-40,-10,22): ph('modular_electricity_poles',(x,TRACK2+11,-.2),1.3,.1,vis='real') if False else None
    ph('overhead_crane',(-34,TRACK2+14,8),2.6,0,vis='real'); 
    for x,y,a in ((2.2,-5.6,.2),(2.6,-7.4,.1),(5.0,3.3,1.5),(-20,3.2,.1),(-22,3.3,0)): ph('concrete_road_barrier',(x,y,-.2),1.2,a,vis='real')
    for x,y in ((-9,3.2),(12,3.1)): ph('utility_box_01',(x,y,-.2),1.4,0,vis='real')
    for x,y in ((-5.4,-9.6),(-4.7,-9.1),(-13.6,-10.2),(8,3.4)): ph('barrel_03',(x,y,-.2),1.2,R.uniform(0,6),vis='real')
    return s,g
def lights():
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(PH+'qwantani_dusk_2_puresky.hdr'); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0])
    nt.nodes['Background'].inputs[1].default_value=.8
    def area(n,loc,look,size,power,col,sy=None):
        l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size=size; l.size_y=sy or size; l.energy=power; l.color=col; o=bpy.data.objects.new(n,l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
    W=(1,.74,.46)
    area('m1',(-14,-7.8,11.5),(-10,0,1),2.4,1500,W); area('m2',(4,TRACK2+3,12.6),(-2,1,1),2.4,1200,W); area('m3',(-46,-7.4,12),(-40,2,0),2.4,1100,W); area('m4',(-26,TRACK2+3,12.6),(-22,0,0),2.4,1100,W); area('m5',(30,TRACK2+3,12),(34,TRACK2,0),2.4,1100,W)
    area('redglow',(-1.6,0,4.2),(-8,0,1),9,900,(1,.09,.05),4.5); area('gatel',(45,TRACK2,3.0),(36,TRACK2,0),4,1500,(1,.6,.28),4.5)
    area('tow',(-13,-19,10),(-9,-5,4.5),4,1500,(1,.80,.58)); area('gatew',(41,TRACK2,8.2),(45.5,TRACK2,6.5),6,260,(1,.7,.4),1)
def head(par):
    l=bpy.data.lights.new('headbeam','SPOT'); l.energy=9000; l.color=(1,.82,.55); l.spot_size=.8; l.spot_blend=.7; l.shadow_soft_size=.25; o=bpy.data.objects.new('headbeam',l); bpy.context.collection.objects.link(o); o.parent=par; o.location=(3.98,0,2.53); o.rotation_euler=(0,-math.pi/2+.04,0); return o

def buried():
    """what the scanner finds under the yard: stones, pipes, cables, lost things"""
    st=mat('understeel')
    for y,z,r in ((-1.9,-1.5,.20),(2.9,-2.3,.30),(9,-1.7,.18)): put('main',mcyl(r,190,'x',32),(0,y,z),t=.02,vis='x',mt=st); [put('flange',mring(r+.02,.04,'x'),(x,y,z),vis='x',mt=st,d=.5) for x in range(-60,60,5)]
    for j in range(4):
        y=-3+j*2.1; put('cable',mtube([(x,y+.25*math.sin(x*.35+j),-.95-.22*j+.12*math.sin(x*.5+j*2)) for x in np.arange(-70,72,1.0)],.035,6),vis='x',mt=st,m=(0,.4,.6),d=1.5)
    for x in range(-64,66,8): put('down',mtube([(x+3,-1.9,-1.5),(x+3,-1.7,-3.2),(x+3.5,2.6,-3.4),(x+3.5,2.9,-2.3)],.12),vis='x',mt=st,t=.015); put('pit',mcyl(.75,1.9,'z',32),(x,-1.9,-1.3),vis='x',mt=st,m=MID,t=.012)
    ms=[]
    for k in range(6):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
        for v in bm.verts: v.co*=1+.22*math.sin(v.co.x*3+k)*math.cos(v.co.y*2.6+k*2); v.co.z*=.7
        ms.append(bm_me(bm))
    for i in range(1500):
        x=R.uniform(-48,64); y=R.uniform(-3.5,9); q=R.random()**2.2*.30+.05; o=put('stone',ms[i%6],(x,y,-.35-q-R.random()**1.6*3.6),(R.uniform(0,6),0,R.uniform(0,6)),vis='x',m=(.7,.3,0),d=.55,smooth=None); o.scale=(q,)*3
    for i,x in enumerate(range(-50,64,6)): j=(i*5)%len(CURIO); ph(CURIO[j],(x+R.uniform(-1,1),R.uniform(-2.8,-1),R.uniform(-3.4,-2.5)),SIZE[j]*.8,R.uniform(0,6),None,'x',(.5,.4,.2),.02)
def train_rod(r):
    st=mat('understeel'); L=GAP*3+6.6
    put('rod',mcyl(.085,L,'x',20),(3.3-L/2,0,1.02),par=r,mt=st,vis='x',tag='rod')
    # the tag that ties them together: the address they all share
    g=empty('tagw',(-4.42,-1.75,0),r)
    for s,h,z,wd in (('SAME',.62,1.62,1.75),('DOMAIN',.92,.52,2.75)): put('tagword',mtext(s,h,.20,'Anton',wd,.012,1.12),(0,0,z),par=g,mt=st,vis='x',d=2.2,tag='tagw')
    put('tagframe',mtube([(-1.62,0,.36),(1.62,0,.36),(1.62,0,2.40),(1.1,0,2.62),(-1.1,0,2.62),(-1.62,0,2.40)],.055,10,True),par=g,mt=st,vis='x',tag='tagw')
    for s in (-1,1):
        for k in range(9): f=k/8; o=put('chain',mring(.10,.028,'z' if k%2 else 'y',20,8),(s*(1.68+f*1.0),f*1.5,1.5-.35*math.sin(f*math.pi)-.45*f),(0,0,-s*.98),par=g,mt=st,vis='x',d=1.6,tag='tagw'); o.scale=(1.35,1,1)
    return g
def debris(par):
    """sheets and folders that leave the wagons"""
    o=[]
    for i in range(190):
        s=R.choice([.35,.5,.7]); q=put('fly',mbox(s,s*.72,.02+.03*R.random(),0),(0,0,-90),mt=mat('understeel'),m=PAPER,d=R.uniform(6,11),vis='x',smooth=None,tag='debris'); q['p']=[R.uniform(-3,3),R.uniform(-1,1),R.uniform(1.4,3.6)]; q['v']=[R.uniform(-1.5,5.5),R.uniform(-4.5,2.0),R.uniform(3,11)]; q['w']=[R.uniform(-5,5) for _ in range(3)]; q['b']=R.random(); o.append(q)
    return o
TOWER=(-9.,-4.4)
def tower():
    """the four boxes of the last picture"""
    r=empty('tower',(*TOWER,-.12)); st=mat('understeel'); h=2.6
    for i,(s,n,c) in enumerate((('WHEN IT WORKS','navy',COLS[2][1]),('PAY ONLY','brick',COLS[6][1]),('mailinfra.co','teal',COLS[0][1]),('START FREE','ochre',COLS[3][1]))):
        e=empty('tbox',(R.uniform(-.04,.04),R.uniform(-.05,.05),i*h),r); container(e,8.7,2.6,h-.03,c,n,t=.02)
        put('offer',mtext(s,1.92,.12,'Oswald' if s[0]=='m' else 'Anton',7.9,.012,1.12 if s[0]=='m' else 1.07),(0,-.9,.34),par=e,mt=st,vis='x',d=5,tag='offer%d'%(3-i))
        for k in range(26): paper(e,-4.0+k*.32,R.uniform(.3,.9),.1,R.uniform(.2,1.6),.3,.3)
    for q in r.children_recursive: q['tw']=1
    # things in the snow in front, only for this picture
    for x,y,a in ((-13.0,-9.6,.35),(-12.2,-11.6,.1)): ph('concrete_road_barrier',(x-TOWER[0],y-TOWER[1],-.12),1.25,a,r,'real')
    for x,y in ((-5.6,-9.2),(-5.0,-9.9),(-6.2,-10.2)): ph('barrel_03',(x-TOWER[0],y-TOWER[1],-.10),1.15,R.uniform(0,6),r,'real')
    ph('wooden_crate_01',(-7.3-TOWER[0],-11.3-TOWER[1],-.08),1.5,.5,r,'real')
    return r
class World: pass
def build(real=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); w=World()
    w.loco=loco(); w.w=[wagon('w1','INVOICES',(.045,.20,.17)),wagon('w2','SUPPORT',(.05,.10,.24)),wagon('w3','',(.30,.08,.045))]
    w.link=[put('link',mbox(.46,.14,.12,.03),mt=mat('jaw'),d=1.4,tag='link') for _ in range(3)]
    w.rod=train_rod(w.loco['root']); buried(); w.spam,w.gate=yard(); w.debris=debris(None); w.tower=tower(); lights(); w.beam=head(w.loco['root'])
    w.cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(w.cam); bpy.context.scene.camera=w.cam
    return w
GAP=8.55    # middle to middle
def pose(w,x=-6.6,y=0.,wx=None,ws=None,run=None,own=1.,crash=None):
    """x,y: middle of the locomotive. wx: x of the first wagon's place if it is on its own. ws: list of (x,y,z,yaw,pitch,roll) for thrown wagons. run: engine angle"""
    r=w.loco['root']; r.location=(x,y,0)
    run=x/.52 if run is None else run
    def roll(ax,d):
        for a in ax: a.rotation_euler=(0,d/.52,0)
    roll(w.loco['wheels'],x); w.loco['crank'].rotation_euler=(run,0,0); w.loco['gear2'].rotation_euler=(-run*1.4,0,0)
    for p,rod,ph_ in w.loco['pist']:
        a=run+0; yy=.19*math.sin(ph_)*math.cos(a)-.19*math.cos(ph_)*math.sin(a); zz=.19*math.sin(ph_)*math.sin(a)+.19*math.cos(ph_)*math.cos(a)
        top=zz+math.sqrt(.62**2-yy**2); p.location.z=.35+top+.02; rod.location=(rod.location.x,yy,.35+zz); rod.rotation_euler=(math.asin(yy/.62),0,0)
    ck=crash
    for q in w.debris:
        if ck is None: q.location=(0,0,-90); continue
        tt=max(0,ck-.10-.25*q['b'])*2.1; a=q['p']; v=q['v']; q.location=(x-8+a[0]+v[0]*tt,a[1]+v[1]*tt,a[2]+v[2]*tt-4.2*tt*tt); q.rotation_euler=[c*tt+c for c in q['w']]
    x0=(x if wx is None else wx)-GAP-.0
    for i,g in enumerate(w.w):
        q=(ws[i] if ws else (0,0,0,0,0,0)); xx=x0-i*GAP+.12; g['root'].location=(xx+q[0],q[1],q[2]); g['root'].rotation_euler=(q[5],q[4],q[3]); roll(g['wheels'],xx)
        prev=(x if i==0 else x0-(i-1)*GAP+.12); w.link[i].location=((prev+xx)/2-(.09 if i==0 else 0),0,.95) if not ws and not(wx is not None and i==0) else (0,0,-50)
def lookat(w,eye,look,fov,roll=0):
    """fov: horizontal, degrees"""
    d=(Vector(look)-Vector(eye)); q=d.to_track_quat('-Z','Y'); w.cam.location=eye; w.cam.rotation_mode='QUATERNION'; w.cam.rotation_quaternion=q@Euler((0,0,math.radians(roll))).to_quaternion()
    c=w.cam.data; c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=18/math.tan(math.radians(fov)/2); c.clip_start=.05; c.clip_end=600
