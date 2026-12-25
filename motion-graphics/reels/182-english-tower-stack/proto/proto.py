import bpy, json, math, sys, numpy as np, time
from mathutils import Matrix, Euler, Vector, Quaternion
SH={'cube':(1,1,1),'half':(1,1,.5),'brick':(2,1,1),'plank':(3,1,.5),'long':(4,1,.5),'pillar':(1,1,2),'disc':(1,1,.5),'roof':(2,1,1),'arch':(3,1,1.5),'slab':(1,.5,2),'leg':(1,.5,1.5),'leg2':(1,.5,2),'post':(1,.6,2),'tall':(1,.6,3),'beam':(3,.6,.5),'lbeam':(4,.6,.5),'bar':(2,.6,1),'gable':(2,.6,1),'die':(1,.6,1)}
def expand(stacks, seed=0):
    rng=np.random.default_rng(seed); out=[]
    for s in stacks:
        z=0; m=s.get('mess',.4); x0,y0=s['at']; T=math.radians(s.get('turn',0)); li=0
        L=[]
        for l in s['layers']:
            if '*' in l: a,n=l.split('*'); L+= [a.strip()]*int(n)
            else: L.append(l)
        for l in L:
            toks=l.split(); w=sum(.5 if t=='.' else SH[t][0] for t in toks); x=-w/2; h=0; k=0
            for t in toks:
                if t=='.': x+=.5; continue
                d=SH[t]; cx=x+d[0]/2; x+=d[0]
                jx,jy=rng.uniform(-.09,.09,2)*m; r=rng.uniform(-5,5)*m
                px=cx+jx; py=jy
                out.append(dict(name=f"{s['name']}.{li}.{k}",shape=t,dim=d,pos=(x0+px*math.cos(T)-py*math.sin(T), y0+px*math.sin(T)+py*math.cos(T), z+d[2]/2+.001*li),rot=T+math.radians(r),colour=s.get('colour')))
                h=max(h,d[2]); k+=1
            z+=h; li+=1
    return out
def mesh(shape,d):
    import bmesh
    bm=bmesh.new()
    if shape in('pillar','disc'):
        bmesh.ops.create_cone(bm,cap_ends=True,segments=32,radius1=.5,radius2=.5,depth=d[2])
    elif shape in('roof','gable'):
        x,y,z=d[0]/2,d[1]/2,d[2]/2
        v=[bm.verts.new(p) for p in[(-x,-y,-z),(x,-y,-z),(0,-y,z),(-x,y,-z),(x,y,-z),(0,y,z)]]
        for f in[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]: bm.faces.new([v[i] for i in f])
    else:
        bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=d,verts=bm.verts)
    me=bpy.data.meshes.new(shape); bm.to_mesh(me); bm.free(); return me
def sim(blocks, push, secs=5, fps=240, sub=8, friction=.45, rest=.12, G=9.81/.045):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.gravity=(0,0,-G); sc.render.fps=fps; n=int(secs*fps); sc.frame_end=n
    bpy.ops.rigidbody.world_add(); w=sc.rigidbody_world; col=bpy.data.collections.new('rb'); w.collection=col
    w.substeps_per_frame=sub; w.solver_iterations=60; w.point_cache.frame_end=n
    fl=bpy.data.objects.new('floor',mesh('cube',(400,400,2))); fl.location=(0,0,-1); sc.collection.objects.link(fl); col.objects.link(fl)
    fl.rigid_body.type='PASSIVE'; fl.rigid_body.friction=.6; fl.rigid_body.restitution=rest; fl.rigid_body.collision_shape='BOX'
    obs=[]; cache={}
    for b in blocks:
        k=(b['shape'],b['dim'])
        if k not in cache: cache[k]=mesh(*k)
        o=bpy.data.objects.new(b['name'],cache[k]); o.location=b['pos']; o.rotation_mode='QUATERNION'; o.rotation_quaternion=b.get('q') or Euler((0,0,b['rot'])).to_quaternion()
        sc.collection.objects.link(o); col.objects.link(o); r=o.rigid_body
        r.collision_shape={'pillar':'CYLINDER','disc':'CYLINDER','roof':'CONVEX_HULL','gable':'CONVEX_HULL'}.get(b['shape'],'BOX')
        r.mass=float(np.prod(b['dim']))*(.785 if b['shape'] in('pillar','disc') else .5 if b['shape'] in('roof','gable') else 1)
        r.friction=friction; r.restitution=rest; r.use_margin=True; r.collision_margin=.0
        r.linear_damping=.02; r.angular_damping=.06; r.use_deactivation=True; r.use_start_deactivated=not b.get('awake'); r.deactivate_linear_velocity=.6; r.deactivate_angular_velocity=.6
        obs.append(o)
        if b['name']==push['on']: po=o
    # pusher: kinematic small box moving to give initial velocity
    f0=int(push.get('t',.1)*fps); v=Vector(push['vel']); 
    r=po.rigid_body; r.use_start_deactivated=False; r.kinematic=True
    po.keyframe_insert('location',frame=f0); k=4
    p0=po.location.copy(); q0=po.rotation_quaternion.copy()
    ax=Vector((0,0,1)).cross(v).normalized(); ang=push.get('spin',0)
    pivot=Vector(push['pivot']) if 'pivot' in push else None
    m=push.get('frames',30)
    for j in range(m+1):
        a=ang*(j/fps)**2/2 if pivot else 0
        q=Quaternion(ax,a)
        if pivot: po.location=pivot+q@(p0-pivot); po.rotation_quaternion=q@q0
        else: po.location=p0+v*(j/fps)
        po.keyframe_insert('location',frame=f0+j); po.keyframe_insert('rotation_quaternion',frame=f0+j)
    r.kinematic=True; r.keyframe_insert('kinematic',frame=f0+m-1); r.kinematic=False; r.keyframe_insert('kinematic',frame=f0+m)
    P=np.zeros((n,len(obs),7),np.float32)
    dg=bpy.context.evaluated_depsgraph_get()
    for f in range(1,n+1):
        sc.frame_set(f)
        for i,o in enumerate(obs):
            mw=o.matrix_world; P[f-1,i,:3]=mw.translation; q=mw.to_quaternion(); P[f-1,i,3:]=(q.w,q.x,q.y,q.z)
    return P
