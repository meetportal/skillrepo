"""The falls: rigid body takes, solved once, kept as arrays. 1 unit = one cube (4.5 cm). usage: takes.py night|dawn|start|pay seed..."""
import sys, os, json, math, time, numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import proto as K
from proto import bpy, Vector, Euler, Quaternion, mesh, expand, SH
SH.update({'sign':(4,1,1),'inv':(2,1,2),'leg':(1,.5,1.5),'leg2':(1,.5,2)})
FPS=240; OUT='/tmp/w/takes/'; os.makedirs(OUT,exist_ok=True)
DR=[]
def solve(blocks, secs, push=None, drops=(), sub=8, fr=.5, rest=.10, G=218.):
    DR[:]=list(drops)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.gravity=(0,0,-G); sc.render.fps=FPS; n=int(secs*FPS); sc.frame_end=n
    bpy.ops.rigidbody.world_add(); w=sc.rigidbody_world; col=bpy.data.collections.new('rb'); w.collection=col; w.substeps_per_frame=sub; w.solver_iterations=60; w.point_cache.frame_end=n
    fl=bpy.data.objects.new('floor',mesh('cube',(400,400,2))); fl.location=(0,0,-1); sc.collection.objects.link(fl); col.objects.link(fl); fl.rigid_body.type='PASSIVE'; fl.rigid_body.friction=.6; fl.rigid_body.restitution=rest; fl.rigid_body.collision_shape='BOX'
    obs=[]; cache={}; D={d['on']:d for d in drops}
    for b in blocks:
        k=(b['shape'],tuple(b['dim']))
        if k not in cache: cache[k]=mesh(*k)
        o=bpy.data.objects.new(b['name'],cache[k]); o.location=b['pos']; o.rotation_mode='QUATERNION'; o.rotation_quaternion=Euler((0,0,b['rot'])).to_quaternion(); sc.collection.objects.link(o); col.objects.link(o); r=o.rigid_body
        r.collision_shape='CONVEX_HULL' if b['shape'] in('roof','gable') else 'BOX'; r.mass=float(np.prod(b['dim']))*(.5 if b['shape']=='roof' else 1)
        r.friction=fr; r.restitution=rest; r.use_margin=True; r.collision_margin=0; r.linear_damping=.02; r.angular_damping=.06
        r.use_deactivation=True; r.use_start_deactivated=True; r.deactivate_linear_velocity=.6; r.deactivate_angular_velocity=.6
        if b['name'] in D:
            d=D[b['name']]; f=int(d['t']*FPS); o.location=(b['pos'][0],b['pos'][1],b['pos'][2]+d['h']); o.rotation_quaternion=Euler((math.radians(d.get('tilt',0)),math.radians(d.get('roll',0)),b['rot'])).to_quaternion(); r.use_start_deactivated=False
            r.kinematic=True; r.keyframe_insert('kinematic',frame=1); r.keyframe_insert('kinematic',frame=max(1,f-1)); r.kinematic=False; r.keyframe_insert('kinematic',frame=max(2,f))
        if push and b['name']==push['on']:
            r.use_start_deactivated=False; f0=int(push.get('t',.1)*FPS); m=push['frames']; pv=Vector(push['pivot']); p0=o.location.copy(); q0=o.rotation_quaternion.copy(); ax=Vector((0,0,1)).cross(Vector(push['dir'])).normalized()
            for j in range(m+1):
                q=Quaternion(ax,push['spin']*(j/FPS)**2/2); o.location=pv+q@(p0-pv); o.rotation_quaternion=q@q0; o.keyframe_insert('location',frame=f0+j); o.keyframe_insert('rotation_quaternion',frame=f0+j)
            r.kinematic=True; r.keyframe_insert('kinematic',frame=f0+m-1); r.kinematic=False; r.keyframe_insert('kinematic',frame=f0+m)
        obs.append(o)
    P=np.zeros((n,len(obs),7),np.float64)
    for f in range(1,n+1):
        sc.frame_set(f)
        for i,o in enumerate(obs):
            mw=o.matrix_world; P[f-1,i,:3]=mw.translation; q=mw.to_quaternion(); P[f-1,i,3:]=q
    for f in range(1,n):
        s=(P[f,:,3:]*P[f-1,:,3:]).sum(1)<0; P[f,s,3:]*=-1
    return P
T=[["leg . leg","plank","cube . cube","plank","cube cube","roof"],["leg2 . leg2","plank","cube cube","brick","cube"],["leg . leg","plank","brick","cube . cube","plank","brick"],["leg2 . leg2","plank","cube . cube","plank","brick"],["leg . leg","plank","cube cube","cube . cube","plank","roof"],["leg2 . leg2","brick","plank","cube cube","plank","cube"]]
MAIN=["leg2 . . leg2","sign","cube cube cube","long","inv","plank","cube . cube","plank","inv","roof"]
Y0=11.5
def night(seed):
    gy,lx,gm=3.1,2.55,3.0
    S=[dict(name='gate',at=[0,Y0],mess=.4,layers=["leg2 . . leg2","long","cube . . cube","long","cube cube","brick"])]
    idx=[(0,1),(3,2),(5,4),(2,3),(1,0)]
    for i in range(5):
        yy=Y0-gy*(i+1)+.2
        S.append(dict(name=f'L{i}',at=[-lx+.25*math.sin(i*2.1),yy+.25*math.cos(i*3)],turn=5*math.sin(i*1.7),mess=.6,layers=T[idx[i][0]]))
        S.append(dict(name=f'R{i}',at=[lx+.25*math.sin(i*1.3),yy-.4+.25*math.cos(i*2)],turn=-5*math.sin(i*2.3),mess=.6,layers=T[idx[i][1]]))
    S.append(dict(name='main',at=[0,Y0-gy*5-gm],mess=.2,layers=MAIN))
    B=expand(S,seed); B.insert(0,dict(name='SEND',shape='slab',dim=(2,.7,4),pos=(0,Y0+3,2),rot=0))
    return B, solve(B,3.4,dict(on='SEND',dir=(0,-1,0),pivot=(0,Y0+2.65,0),spin=55,frames=40))
def dawn(seed):
    g=lambda n,x,y,t,L:dict(name=n,at=[x,y],turn=t,mess=.35,layers=L)
    a,b,c,d=["leg2 . leg2","plank","cube cube","roof"],["cube . cube","plank","brick"],["brick","cube . cube","plank","brick"],["cube cube","brick","cube"]
    S=[g('A',0,Y0,0,a),
       g('G1a',-1.9,-1.6,16,c),g('G1b',2.1,-2.8,-8,b),g('G1c',-.6,-5.6,6,d),
       g('G2a',-8.6,9.4,14,c),g('G2b',-7.2,6.1,-12,b),g('G2c',-10.4,5.4,4,d),
       g('G3a',-8.6,-8.4,-10,b),g('G3b',-5.6,-11.2,12,c),
       dict(name='main',at=[9.5,-6.5],turn=-14,mess=.12,layers=MAIN)]
    B=expand(S,seed); B.insert(0,dict(name='SEND',shape='slab',dim=(2,.7,4),pos=(0,Y0+3,2),rot=0)); p={b['name']:b for b in B}
    D=[dict(on=n,t=t,h=h,roll=r) for n,t,h,r in [('G1c.2.0',.10,2.6,3),('G2a.3.0',.42,2.6,-3),('G3b.3.0',.74,2.6,3)]]
    g1=p['G1b.2.0']; B.append(dict(name='REPLY',shape='cube',dim=(3.2,1.1,1.3),pos=(g1['pos'][0],g1['pos'][1],g1['pos'][2]+.5+.65+.002),rot=g1['rot'])); D.append(dict(on='REPLY',t=2.6,h=2.4,roll=2))
    return B, solve(B,3.4,dict(on='SEND',t=1.3,dir=(0,-1,0),pivot=(0,Y0+2.65,0),spin=55,frames=40),D)
def bl(name,dim,x,z,shape='cube',y=0,rot=0,**k): return dict(name=name,shape=shape,dim=dim,pos=(x,y,z+dim[2]/2),rot=math.radians(rot),**k)
def start(seed):
    r=np.random.default_rng(seed); B=[bl('URL',(9.4,1.3,1.9),0,0)]; D=[]
    for row,(w,z,t0) in enumerate([('FREE',1.9,.10),('START',4.1,.36)]):
        for i,ch in enumerate(w):
            k=9.3/len(w); x=(i-(len(w)-1)/2)*k; n=f'{w}.{i}'; B.append(bl(n,(k-.10,1.2,2.2),x+r.uniform(-.02,.02),z+.002,y=r.uniform(-.05,.05),rot=r.uniform(-1.5,1.5))); D.append(dict(on=n,t=t0+i*.035,h=1.0,tilt=r.uniform(-1,1),roll=r.uniform(-1.6,1.6)))
    return B, solve(B,2.0,drops=D)
def pay(seed):
    r=np.random.default_rng(seed); B=[bl('WORK',(9.4,1.3,1.9),0,0)]; D=[]
    for n,z,t,w in [('PAY',1.9,.10,8.6),('YOU',3.9,.42,7.8)]:
        B.append(bl(n,(w,1.2,2.0),r.uniform(-.1,.1),z+.002,rot=r.uniform(-1.5,1.5))); D.append(dict(on=n,t=t,h=2.4,roll=r.uniform(-1.5,1.5)))
    B.append(bl('TICK',(2,1.1,2),2.2,5.902,rot=6)); D.append(dict(on='TICK',t=1.2,h=2.6,roll=4))
    return B, solve(B,2.6,drops=D)
def report(B,P):
    names=[b['name'] for b in B]; d=np.linalg.norm(P[:,:,:3]-P[0,:,:3],axis=2); o=[]
    for s in dict.fromkeys(n.split('.')[0] for n in names):
        I=[i for i,n in enumerate(names) if n.split('.')[0]==s]; w=d[:,I].max(1)>.12; o.append(f"{s}:{np.argmax(w)/FPS:.2f}/{(d[-1,I]>1).mean():.2f}" if w.any() else f"{s}:-")
    v=np.linalg.norm(np.diff(P[:,:,:3],axis=0),axis=2).max(1)*FPS; q=np.nonzero(v>.6)[0]; return f"n={len(B)} rest={q[-1]/FPS if len(q) else 0:.2f} "+' '.join(o)
if __name__=='__main__':
    for s in sys.argv[2:]:
        B,P=globals()[sys.argv[1]](int(s)); np.save(f'{OUT}{sys.argv[1]}_{s}.npy',P.astype(np.float32)); [b.update(drop=[d['t'],d['h']]) for b in B for d in DR if d['on']==b['name']]; json.dump(B,open(f'{OUT}{sys.argv[1]}_{s}.json','w'),default=list); print(sys.argv[1],s,report(B,P),flush=True)
