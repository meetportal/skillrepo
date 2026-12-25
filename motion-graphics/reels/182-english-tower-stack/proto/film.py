"""One push: every frame of the film. usage: film.py out_dir percent samples frames|a-b[:step] ..."""
import sys, os, json, math, time, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
from mathutils import Vector, Quaternion, Matrix
from scipy.interpolate import PchipInterpolator, CubicSpline
import setroom as S, prints as PR
from proto import mesh
U=.045; FPS=30; N=866; TF=240
def load(k): return np.load(f'/tmp/w/takes/{k}.npy').astype(float), json.load(open(f'/tmp/w/takes/{k}.json'))
TAKES=dict(night='night_4',dawn='dawn_1',start='start_1',pay='pay_1')
# film second -> take second
CLOCK=dict(
 night=[(0,.10),(1.0,.12),(2.40,.262),(3.3,.50),(5.0,.92),(6.6,1.22),(7.19,1.30)],
 roofs=[(7.2,.80),(9.49,1.56)],
 night2=[(9.5,1.575),(10.50,1.662),(11.0,1.95),(11.35,2.18),(11.70,2.47),(12.05,2.62),(12.6,3.0),(14.2,3.38)],
 dawn=[(14.2,.02),(14.33,.249),(14.74,.555),(16.42,.875),(20.1,1.25),(21.62,1.462),(22.0,1.72),(22.3,1.95),(22.60,2.55),(22.90,2.76),(23.5,3.2)],
 start=[(23.5,.02),(23.72,.24),(23.90,.52),(24.27,.75),(26.45,1.95)],
 pay=[(26.45,.02),(26.60,.25),(26.80,.57),(27.6,1.1),(28.09,1.33),(28.9,2.0)])
SHOTS=[ # start, end, take, clock, name
 (0,1.70,'night','night','push'),(1.70,3.30,'night','night','gate'),(3.30,7.20,'night','night','fly'),(7.20,9.50,'night','roofs','roofs'),
 (9.50,11.10,'night','night2','lean'),(11.10,12.13,'night','night2','crash'),(12.13,14.20,'night','night2','spam'),
 (14.20,17.20,'dawn','dawn','gaps'),(17.20,20.10,'dawn','dawn','main'),(20.10,21.42,'dawn','dawn','push2'),(21.42,22.62,'dawn','dawn','alone'),(22.62,23.50,'dawn','dawn','reply'),
 (23.50,26.45,'start','start','start'),(26.45,28.90,'pay','pay','pay')]
# camera keys: film second, eye, target, lens ; f-stop, focus on target unless given
CAM=dict(
 push=dict(k=[(0,(1.5,20.6,5.2),(.1,14.4,2.7),42),(1.7,(1.3,20.0,5.5),(.05,13.4,2.7),42)],f=4,foc=(0,14.8,3)),
 gate=dict(k=[(1.7,(-9.2,9.4,1.6),(.3,13.0,2.3),40),(3.3,(-8.8,6.6,1.8),(.2,11.2,2.0),38)],f=4,foc=(0,12,3)),
 fly=dict(k=[(3.3,(.15,3.2,4.2),(0,11,3.2),23),(4.3,(0,.9,3.0),(0,8.5,2.8),23),(5.2,(-.05,-2.4,2.3),(0,5.5,2.8),23),(5.9,(.35,-5.55,2.35),(-.4,2.0,3.2),23),(6.4,(3.7,-7.2,2.6),(-.3,-3.4,4.6),23),(7.2,(5.0,-15.2,3.4),(0,-7,5.6),25)],f=5.6),
 roofs=dict(k=[(7.2,(-9,17,25),(-.3,3.6,0),46),(9.5,(-11,5,25),(.2,-1.6,0),46)],f=8),
 lean=dict(k=[(9.5,(3.6,-14.4,.8),(.1,-6.6,5.6),26),(11.1,(2.6,-14.9,.7),(0,-7.6,5.4),26)],f=5.6),
 crash=dict(k=[(11.1,(-5.5,-23.5,2.2),(-.2,-9.0,4.6),36),(12.13,(-5.2,-23.2,2.0),(-.2,-12,2.0),36)],f=5.6),
 spam=dict(k=[(12.13,(.6,-19.4,14.0),(-.12,-10.35,.4),58),(14.2,(-.10,-17.4,13.4),(-.12,-10.15,.6),62)],f=8),
 gaps=dict(k=[(14.2,(-4.2,-9,30),(-3.0,.6,0),36),(17.2,(-1.6,-22.5,10.5),(-2.2,-1.0,.9),35)],f=8),
 main=dict(k=[(17.2,(15.5,-17.5,3.2),(7.6,-5.4,5.0),36),(20.1,(18.4,-13.6,3.6),(7.0,-5.2,4.8),36)],f=4,foc=(9.5,-6.9,5)),
 push2=dict(k=[(20.1,(1.5,20.6,5.2),(.1,14.4,2.7),42),(21.42,(1.3,20.0,5.5),(.05,13.4,2.7),42)],f=4,foc=(0,14.8,3)),
 alone=dict(k=[(21.42,(7.4,-8.6,5.6),(.9,4.6,.9),39),(22.62,(7.0,-9.4,5.3),(.9,3.6,.7),39)],f=8),
 reply=dict(k=[(22.62,(3.9,-11.0,4.9),(2.1,-3.0,2.6),44),(23.5,(3.5,-10.3,4.7),(2.1,-3.0,2.55),44)],f=4),
 start=dict(k=[(23.5,(-3.6,-14.6,2.6),(0,0,2.1),32),(26.45,(-1.2,-14.0,3.2),(0,0,1.9),32)],f=5.6),
 pay=dict(k=[(26.45,(4.4,-14.4,3.8),(0,0,2.4),32),(28.9,(2.2,-15.2,3.0),(0,0,2.6),32)],f=5.6))
def curve(keys):
    a=np.array(keys,float); return PchipInterpolator(a[:,0],a[:,1],extrapolate=True)
CL={k:curve(v) for k,v in CLOCK.items()}
def shot(t):
    for s in SHOTS:
        if s[0]-1e-6<=t<s[1]-1e-6: return s
    return SHOTS[-1]
def take_time(s,t): return float(np.clip(CL[s[3]](np.clip(t,s[0]-.05,s[1]+.05)),0,99))
THETA=.767   # angle of SEND when the simulation lets go of it
def lean_angle(t,t0,t1):
    k=2.1; x=np.clip((t-t0)/(t1-t0),0,1); return THETA*math.sinh(k*x)/math.sinh(k)*(1-(1-min(1,x*8))**2 if x<.125 else 1)
BLK=[]; FT=[0]
def pose(P,i,tt):
    b=BLK[i]
    if 'drop' in b and tt<b['drop'][0]:   # lowered by an unseen hand, then let go
        p,q=pose_(P,i,b['drop'][0]); w=.45; x=min(1,max(0,(FT[0]-(b['t_rel']-w))/w)); p=p.copy(); p[2]+=11*(1-x)**2.2; return p,q
    return pose_(P,i,tt)
def pose_(P,i,tt):
    x=np.clip(tt*TF-1,0,len(P)-1.001); a=int(x); u=x-a; p=P[a,i]*(1-u)+P[a+1,i]*u; q=p[3:]/np.linalg.norm(p[3:]); return p[:3],q
def send_pose(b,ang):
    pv=Vector((0,b['pos'][1]-.35,0)); q=Quaternion((1,0,0),ang); p=pv+q@(Vector(b['pos'])-pv); return np.array(p),np.array(q)
def body(P,B,i,s,t):
    BLK[:]=B; FT[0]=t
    tt=take_time(s,t)
    if B[i]['name']=='SEND':
        if s[2]=='night' and tt<.267: return send_pose(B[i],lean_angle(t,.36,2.40))
        if s[2]=='dawn' and tt<1.467: return send_pose(B[i],lean_angle(t,20.32,21.62))
    return pose(P,i,tt)
# ---------------------------------------------------------------- materials
WOOD=dict(beech=(1.0,.86,.68),honey=(.98,.72,.46),cream=(1.0,.95,.86),oak=(.80,.60,.42))
PAINT=dict(slate=(.10,.19,.30),ochre=(.62,.34,.06),ivory=(.78,.70,.56),red=(.52,.014,.010),blue=(.030,.115,.36),sky=(.16,.38,.62),green=(.035,.30,.14),white=(.82,.79,.72))
def wood(name,tint,paint=None):
    m,n,l,b=S.nodes(name); tc=n.new('ShaderNodeTexCoord'); oi=n.new('ShaderNodeObjectInfo'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.30,.30,.30)
    sc=n.new('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs[0].default_value=(37,17,23); l.new(oi.outputs['Random'],sc.inputs['Scale']); l.new(sc.outputs[0],mp.inputs['Location']); l.new(tc.outputs['Object'],mp.inputs[0])
    def im(f,cs):
        i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'/tmp/w/assets/smoked_walnut_veneer/{f}',check_existing=True); i.image.colorspace_settings.name=cs; i.projection='BOX'; i.projection_blend=.12; l.new(mp.outputs[0],i.inputs[0]); return i
    d=im('Diffuse.jpg','sRGB'); x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; l.new(d.outputs[0],x.inputs[6]); x.inputs[7].default_value=(*[min(1,c) for c in tint],1); hs=n.new('ShaderNodeHueSaturation'); l.new(x.outputs[2],hs.inputs['Color'])
    mr=n.new('ShaderNodeMapRange'); mr.inputs[3].default_value=1.0; mr.inputs[4].default_value=1.45; l.new(oi.outputs['Random'],mr.inputs[0]); l.new(mr.outputs[0],hs.inputs['Value']); col=hs.outputs[0]
    if paint:
        bw=n.new('ShaderNodeRGBToBW'); l.new(d.outputs[0],bw.inputs[0]); g=n.new('ShaderNodeMapRange'); g.inputs[1].default_value=.2; g.inputs[2].default_value=.6; g.inputs[3].default_value=.72; g.inputs[4].default_value=1.12; l.new(bw.outputs[0],g.inputs[0])
        pc=n.new('ShaderNodeMix'); pc.data_type='RGBA'; pc.blend_type='MULTIPLY'; pc.inputs[0].default_value=1; pc.inputs[6].default_value=(*paint,1); l.new(g.outputs[0],pc.inputs[7])
        ge=n.new('ShaderNodeNewGeometry'); wn=n.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value=5; wn.inputs['Detail'].default_value=6; l.new(mp.outputs[0],wn.inputs[0])
        at=n.new('ShaderNodeAttribute'); at.attribute_name='edge'; ad=n.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; l.new(at.outputs['Fac'],ad.inputs[0]); ad.inputs[1].default_value=.52; l.new(wn.outputs[0],ad.inputs[2])
        th=n.new('ShaderNodeMapRange'); th.inputs[1].default_value=.80; th.inputs[2].default_value=.92; l.new(ad.outputs[0],th.inputs[0])
        fx=n.new('ShaderNodeMix'); fx.data_type='RGBA'; l.new(th.outputs[0],fx.inputs[0]); l.new(pc.outputs[2],fx.inputs[6]); l.new(col,fx.inputs[7]); col=fx.outputs[2]
    l.new(col,b.inputs['Base Color']); r=im('Rough.jpg','Non-Color'); q=n.new('ShaderNodeMapRange'); q.inputs[3].default_value=.42 if paint else .42; q.inputs[4].default_value=.70 if paint else .75; l.new(r.outputs[0],q.inputs[0]); l.new(q.outputs[0],b.inputs['Roughness'])
    nm=im('nor_gl.jpg','Non-Color'); v=n.new('ShaderNodeNormalMap'); v.inputs[0].default_value=.35; l.new(nm.outputs[0],v.inputs[1]); l.new(v.outputs[0],b.inputs['Normal']); return m
def decal_mat(p):
    k='d_'+os.path.basename(p)
    if k in bpy.data.materials: return bpy.data.materials[k]
    m,n,l,b=S.nodes(k); i=n.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(p,check_existing=True); i.extension='CLIP'; l.new(i.outputs[0],b.inputs['Base Color']); l.new(i.outputs[1],b.inputs['Alpha']); b.inputs['Roughness'].default_value=.5; return m
SHAPES={}; WORD=[]
def solid(shape,dim,bev=.055):
    k=(shape,tuple(dim))
    if k in SHAPES: return SHAPES[k]
    bm=bmesh.new(); bm.from_mesh(mesh(shape,dim)); bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bev,offset_type='OFFSET',segments=3,profile=.6,affect='EDGES'); me=bpy.data.meshes.new(shape); bm.normal_update(); bm.to_mesh(me); bm.free()
    e=me.attributes.new('edge','FLOAT','POINT'); h=[d/2 for d in dim]
    for v in me.vertices: e.data[v.index].value=1 if sum(abs(abs(v.co[a])-h[a])<bev*.98 for a in range(3))!=1 else 0
    for p in me.polygons: p.use_smooth=False
    SHAPES[k]=me; return me
def decal(o,dim,axis,sign,path,yaw=0,size=None,off=(0,0)):
    """a print on one face. axis 0..2, sign +-1, yaw quarter turns; upright = towards +z on the sides, +y on top"""
    ax=[Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))]; n=ax[axis]*sign; up=ax[2] if axis<2 else ax[1]; up=Quaternion(n,yaw)@up; rt=up.cross(n); w,h=size; c=n*(dim[axis]/2+.0025)+rt*off[0]+up*off[1]
    v=[c-rt*w/2-up*h/2,c+rt*w/2-up*h/2,c+rt*w/2+up*h/2,c-rt*w/2+up*h/2]; me=bpy.data.meshes.new('decal'); me.from_pydata(v,[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=q
    me.materials.append(decal_mat(path)); d=S.link(bpy.data.objects.new('decal',me)); d.parent=o; d.visible_shadow=False; return d
def paint_word(obs,P,B,ids,letters,th,f=-1):
    t=math.radians(th); r=Vector((math.cos(t),math.sin(t),0)); up=Vector((-math.sin(t),math.cos(t),0))
    WORD.clear()
    for i,ch in zip(ids,letters):
        q=Quaternion(P[f,i,3:]); M=q.to_matrix(); k=max(range(3),key=lambda a:abs(M.col[a].z)); s=1 if M.col[k].z>0 else -1; loc=q.inverted()@up
        base=Vector((0,0,1)) if k<2 else Vector((0,1,0)); n=Vector([s if a==k else 0 for a in range(3)]); best=max(range(4),key=lambda j:(Quaternion(n,j*math.pi/2)@base).dot(loc))
        WORD.append(decal(obs[i],B[i]['dim'],k,s,PR.word(ch,(96,2,2),1,1,name='spam_'+ch,fill=.9,wear=.15),best*math.pi/2,(1.12,1.12)))
def blocks(take):
    P,B=load(TAKES[take]); obs=[]; rng=np.random.default_rng(3 if take=='night' else 8)
    M={k:wood('w_'+k,v) for k,v in WOOD.items()}|{k:wood('p_'+k,(1,.85,.66),v) for k,v in PAINT.items()}
    env=PR.envelope(PR.INK if take=='night' else PR.BLUE,'env_'+take); spam=[]
    if take=='night': spam=[[b['name'] for b in B].index(x) for x in ('L4.2.0','main.2.0','main.2.1','main.2.2')]
    for i,b in enumerate(B):
        nm=b['name']; d=b['dim']; o=S.link(bpy.data.objects.new(nm,solid(b['shape'],d).copy())); o.scale=[U*.992]*3; o.rotation_mode='QUATERNION'; obs.append(o)
        if nm=='SEND': c='red'
        elif nm=='REPLY' or nm=='TICK': c='green'
        elif nm in('URL','YOU'): c='blue' if nm=='URL' else 'white'
        elif nm in('PAY','WORK'): c='white'
        elif take=='start': c='white'
        elif b['shape']=='sign': c='blue'
        elif nm.startswith('main') or i in spam: c='cream' if b['shape']!='roof' else 'blue'
        elif take=='night': c=rng.choice(['beech','honey','oak','ivory','slate','ochre'],p=[.30,.22,.12,.14,.13,.09])
        else: c=rng.choice(['beech','cream','honey','sky','white'],p=[.34,.22,.14,.16,.14])
        o.data.materials.append(M[c]); nd=d[0]>1.5
        if nm=='SEND':
            for s in(1,-1): decal(o,d,1,s,PR.word('SEND',PR.CREAM,1.8,.95,fill=.96,wear=.3),0,(1.8,.95),(0,1.05)); decal(o,d,1,s,PR.envelope(PR.CREAM,'env_cream'),0,(1.5,1.5),(0,-.35))
        elif b['shape']=='sign': [decal(o,d,1,s,PR.word('DOMAIN',PR.CREAM,3.8,.95,fill=.9,wear=.3),0,(3.8,.95)) for s in(1,-1)]
        elif b['shape']=='inv': [decal(o,d,1,s,PR.invoice(PR.INK,'inv'),0,(1.86,1.86)) for s in(1,-1)]
        elif nm=='REPLY': [decal(o,d,1,s,PR.word('REPLY',PR.CREAM,3.0,1.2,fill=.9,wear=.2),0,(3.0,1.2)) for s in(1,-1)]
        elif nm=='TICK': decal(o,d,1,-1,PR.tick(PR.CREAM,'tick'),0,(1.8,1.8))
        elif nm=='URL': decal(o,d,1,-1,PR.word('mailinfra.co',PR.CREAM,9.2,1.8,fill=.93,wear=.2),0,(9.2,1.8))
        elif nm=='WORK': decal(o,d,1,-1,PR.word("IT'S WORKING",PR.GREEN,9.2,1.8,fill=.93,wear=.2),0,(9.2,1.8))
        elif nm=='PAY': decal(o,d,1,-1,PR.word('PAY ONCE',PR.BLUE,8.4,1.9,fill=.92,wear=.2),0,(8.4,1.9))
        elif nm=='YOU': decal(o,d,1,-1,PR.word('YOU ONLY',PR.BLUE,7.6,1.9,fill=.92,wear=.2),0,(7.6,1.9))
        elif take=='start': decal(o,d,1,-1,PR.word(nm.split('.')[0][int(nm[-1])],PR.BLUE,1.7,2.1,name='s_'+nm.replace('.','_'),wear=.2),0,(1.7,2.1))
        elif b['shape'] in('cube','brick','roof') and i not in spam and b['shape']!='roof':
            for a,s in((1,-1),(1,1),(0,1),(2,1)):
                if rng.random()<(.55 if a==1 else .3): decal(o,d,a,s,env if c not in('slate',) else PR.envelope(PR.CREAM,'env_cream'),0,(.84,.84),(0,0))
    if take=='night': paint_word(obs,P,B,spam,'SPAM',0)
    ck=[k for k in SHOTS if k[2]==take]; g=np.linspace(ck[0][0],ck[-1][1]-.01,2000); v=np.array([take_time(shot(x),x) for x in g])
    for b in B:
        if 'drop' in b: b['t_rel']=float(g[int(np.argmax(v>=b['drop'][0]))])
    return P,B,obs
# ---------------------------------------------------------------- light and camera
def smooth(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def day(t): return 0 if t<14.2 else .42+.58*smooth((t-14.2)/13)
def set_light(L,t):
    d=day(t); n=t<14.2
    L['lamp'].energy=30 if n else 9*(1-smooth((t-14.2)/2.6)); L['key'].energy=(26 if shot(t)[4] in('lean','fly') else 18) if n else 16+20*d; L['key'].color=(1,.70,.42) if n else (1,.93,.84)
    L['win'].energy=11 if n else 20+34*d; L['win'].color=(.36,.56,1) if n else (1-.02*(1-d),.80,.74)
    L['fill'].energy=2.2 if n else 7+9*d; L['fill'].color=(.5,.62,1) if n else (.84,.90,1)
    L['sun'].energy=0 if n else 1.0+7*d; L['sun_o'].rotation_euler=(Vector((0,0,0))-Vector((-1.9+1.0*d,3.6,.55+1.25*d))).to_track_quat('-Z','Y').to_euler(); L['sun'].color=(1,.52+.16*d,.26+.24*d)
    g=shot(t)[4]=='gate'; L['side'].energy=9 if g else 0; L['side'].color=(1,.74,.48)
    q=bpy.data.materials['town'].node_tree.nodes; q['dawn'].inputs[0].default_value=0 if n else .55+.45*d; q['E'].inputs[1].default_value=1.7 if n else 1.1+1.5*d
def lights():
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.03,.05,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
    o=dict(lamp=S.light('lamp','AREA',(-.40,-.22,.86),(0,-.1,0),1,(1,.63,.33),.14),key=S.light('key','AREA',(-.95,-1.55,.95),(0,-.1,.1),1,(1,1,1),.7),win=S.light('win','AREA',(0,1.42,.8),(0,0,0),1,(1,1,1),1.8,1.4),fill=S.light('fill','AREA',(1.7,-1.7,1.3),(0,0,0),1,(1,1,1),1.5),side=S.light('side','AREA',(-1.1,.35,.75),(0,.55,.1),1,(1,1,1),.5),sun=S.light('sun','SUN',(0,0,5),(0,0,0),1,(1,1,1),math.radians(1.1)))
    r={k:v.data for k,v in o.items()}; r['sun_o']=o['sun']; return r
HITS=[]  # (film second, strength) of the heavy impacts, for the shake
def shake(t,name):
    if name in('gaps','main','start','reply','push','push2'): return 0,0
    H=dict(gate=[(2.42,.7)],fly=[(4.35,.25),(5.1,.3),(6.4,.35)],roofs=[],lean=[(10.5,.6)],crash=[(11.70,1.6)],spam=[],alone=[(21.95,.5)],pay=[(26.6,.4),(26.82,.4),(28.09,.4)]).get(name,[]); a=b=0
    for h,s in H:
        x=t-h
        if x>0: e=s*math.exp(-x*8); a+=e*math.sin(x*62); b+=e*math.cos(x*51+.6)
    return a,b
def camera(t,s):
    C=CAM[s[4]]; k=np.array([[r[0],*r[1],*r[2],r[3]] for r in C['k']],float)
    if len(k)==2:
        u=(t-k[0,0])/(k[1,0]-k[0,0]); u=u if s[4] not in('gaps','start') else 1-(1-u)**1.7; v=k[0,1:]*(1-u)+k[1,1:]*u
    else: v=np.array([PchipInterpolator(k[:,0],k[:,j])(t) for j in range(1,8)]) if 0 else CubicSpline(k[:,0],k[:,1:],bc_type='clamped')(np.clip(t,k[0,0],k[-1,0]))
    e=Vector(v[:3]); a=Vector(v[3:6]); h=.012*(e-a).length/8; e+=Vector((h*math.sin(t*2.1+1),h*math.sin(t*1.7),h*math.sin(t*2.6+2)))*1.6; x,y=shake(t,s[4]); m=(e-a).length*.006; a+=Vector((x*m,0,y*m)); foc=Vector(C['foc']) if 'foc' in C else a
    return e*U,a*U,v[6],C['f'],(foc*U-e*U).length
def build(s):
    bpy.ops.wm.read_factory_settings(use_empty=True); SHAPES.clear(); WORD.clear(); S.room()
    P,B,obs=blocks(s[2]); L=lights(); sc=bpy.context.scene; c=bpy.data.cameras.new('c'); o=S.link(bpy.data.objects.new('c',c)); sc.camera=o; c.sensor_fit='HORIZONTAL'; c.sensor_width=24; c.clip_start=.004; c.dof.use_dof=True; o.rotation_mode='QUATERNION'
    return dict(s=s,P=P,B=B,obs=obs,L=L,cam=o)
def key_frame(R,fr):
    set_light(R['L'],fr/FPS)
    for o in bpy.data.objects:
        if o.type=='LIGHT': o.hide_render=o.data.energy<=0
    """transforms at the shutter open and close, so the blur is real"""
    s=R['s']; pq=None
    for o,b in zip(R['obs'],R['B']):
        hid='drop' in b and (fr/FPS<b['t_rel']-.45 or (b['name']=='REPLY' and s[4]!='reply'))
        for x in(o,*o.children): x.hide_render=hid
    for w in WORD: w.hide_render=s[4]!='spam'
    for o in R['obs']+[R['cam']]: o.animation_data_clear()
    for sub in(-1,0,1):
        t=(fr+sub*.5)/FPS
        for i,o in enumerate(R['obs']):
            p,q=body(R['P'],R['B'],i,s,t); o.location=Vector(p)*U; o.rotation_quaternion=q; o.keyframe_insert('location',frame=fr+sub); o.keyframe_insert('rotation_quaternion',frame=fr+sub)
        e,a,l,f,d=camera(t,s); c=R['cam']; q=(a-e).to_track_quat('-Z','Y')
        if pq is not None and pq.dot(q)<0: q.negate()
        pq=q; c.location=e; c.rotation_quaternion=q; c.keyframe_insert('location',frame=fr+sub); c.keyframe_insert('rotation_quaternion',frame=fr+sub)
    e,a,l,f,d=camera(fr/FPS,s); c=R['cam'].data; c.lens=l; c.dof.aperture_fstop=f; c.dof.focus_distance=d; set_light(R['L'],fr/FPS)
def settings(pct,spp):
    sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=pct; r.fps=FPS; r.use_motion_blur=True; r.motion_blur_shutter=.5; r.use_persistent_data=True
    y=sc.cycles; y.samples=spp; y.use_adaptive_sampling=True; y.adaptive_threshold=.05; y.adaptive_min_samples=6; y.use_light_tree=False; y.use_denoising=True; y.denoiser='OPENIMAGEDENOISE'; y.denoising_input_passes='RGB_ALBEDO_NORMAL'; y.max_bounces=4; y.diffuse_bounces=2; y.glossy_bounces=2; y.transparent_max_bounces=8; y.caustics_reflective=False; y.caustics_refractive=False; y.sample_clamp_indirect=4; y.blur_glossy=.5
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; r.image_settings.file_format='PNG'; r.image_settings.color_depth='8'
def main():
    out,pct,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); os.makedirs(out,exist_ok=True); F=[]
    for a in sys.argv[4:]:
        if '-' in a: x,st=(a.split(':')+['1'])[:2]; p,q=map(int,x.split('-')); F+=range(p,q,int(st))
        else: F.append(int(a))
    R=None
    for fr in F:
        fn=f'{out}/{fr:04d}.png'
        if os.path.exists(fn): continue
        s=shot(fr/FPS)
        if R is None or R['s']!=s:
            if R is None or R['s'][2]!=s[2]: R=build(s)
            R['s']=s
        settings(pct,spp); key_frame(R,fr); bpy.context.scene.frame_set(fr); t0=time.time(); bpy.context.scene.render.filepath=fn; bpy.ops.render.render(write_still=True); print('done',fr,s[4],round(time.time()-t0,1),flush=True)
if __name__=='__main__': main()
