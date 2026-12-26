"""python make.py keys|frames|xray|sheet [shot ...]  Everything is resumable; delete a file to make it again."""
import sys, os, time, math, json
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import numpy as np, cv2, bpy
import place as P, film as F, xray as X
OUT=os.environ.get('XRAY_OUT','/home/user/work/out'); W,H=1080,1920
def setup(spp=48):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_denoising=True; c.max_bounces=3; c.use_adaptive_sampling=True; c.adaptive_threshold=.07; c.caustics_reflective=False; c.sample_clamp_indirect=3
    s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=100; s.view_settings.view_transform='Raw'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'; s.render.use_motion_blur=False
    bpy.data.worlds[0].node_tree.nodes['Background'].inputs[1].default_value=.13
    for m in bpy.data.materials:
        if m.name in('bulb','flood','mark','ilamp'): m.cycles.emission_sampling='NONE'
def instances(w):
    objs=[o for o in bpy.data.objects if o.type=='MESH']
    return X.collect(objs)
def mats(inst): 
    bpy.context.view_layer.update(); return np.stack([np.array(o.matrix_world) for o,_ in inst])
def set_state(w,name,t):
    pose,cam,ex=F.state(name,t); P.pose(w,**{k:v for k,v in pose.items()}); P.lookat(w,*cam)
    m=P.MATS.get('ownlit')
    if m: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=  .03+1.0*ex.get('own',1. if name in('leave','inbox') else 0.)
    good=name in('split','leave','inbox','offer')
    bpy.data.objects['headbeam'].data.energy=1500
    for n in ('spamface','neon','bulb'):
        q=P.MATS[n].node_tree.nodes['Principled BSDF'].inputs
        if n!='spamface': q['Emission Strength'].default_value={'neon':1.5,'bulb':7}[n]*(.0 if good else 1)
    bpy.data.objects['redglow'].data.energy=0 if good else 260
    bpy.data.objects['tow'].data.energy=1500 if name=='offer' else 0
    return ex
def key_times(s):
    n=int(round((s['t1']-s['t0'])*30)); k=s.get('keys',4)
    if isinstance(k,list): return [s['t0']+i/30 for i in k]
    return [s['t0']+i/30 for i in sorted({int(round(q)) for q in np.linspace(0,n-1,k)})] if k>1 else [s['t0']]
def visible(w,name,kind):
    """hide what a shot must not see"""
    wall=name in('front','orbit','clean','domain')
    for g in w.w:
        for o in g['root'].children_recursive:
            if o.get('tag')=='word': o['off']=name=='domain' or (name=='crash' and g is w.w[1])
    w.spam.location.y=-1.5 if name=='leave' else 0
    for o in w.tower.children_recursive: o['off']=name!='offer'; o.hide_render=name!='offer' or o.get('vis')=='x'
    for o in w.gate.children_recursive: o['off']=name=='clean'; o.hide_render=name=='clean' or o.get('vis')=='x'
    for o in w.loco['root'].children_recursive:
        if o.get('tag')=='own': o['off']=name not in('split','leave','inbox'); o.hide_render=o['off']
    
    for o in w.spam.children_recursive: o['off']=wall; o.hide_render=wall or o.get('vis')=='x'
    for o in w.loco['root'].children_recursive:
        if o['tag'] in('rod','tagw') if o.type=='MESH' else False: o['off']=not(name in('orbit','train','domain','crash') and (o['tag']=='rod' or name=='domain'))
def keepmask(inst,x): return [(o['vis']!='real' if x else o['vis']!='x') and not o.get('off',False) for o,_ in inst]
class Eye:
    """numbers of one moment"""
    def __init__(s,w,inst,name,t,x=False,moving=True):
        set_state(w,name,t); s.M=mats(inst); s.cam=X.camera(w.cam); s.keep=keepmask(inst,x); s.V,s.T,s.I=X.gather(inst,s.cam,s.M,keep=s.keep)
    def z(s,jx=0,jy=0):
        Z=np.zeros((H,W),np.float32); D=np.full((H,W),-1,np.int32); X.zbuf(s.V,s.T,s.I,s.cam[2],jx,jy,.06,W,H,Z,D); return Z,D
JIT=[(.125,-.375),(-.375,-.125),(.375,.125),(-.125,.375),(0,0),(.3,-.1),(-.3,.1)]
def moves(name,t):
    """does anything besides the camera... every shot: camera or things move, so sample the shutter"""
    return .5/30
def colours(inst):
    c=np.zeros((len(inst),3),np.float32)
    for i,(o,_) in enumerate(inst):
        m=o.data.materials[0] if o.data.materials else None
        if m: b=m.node_tree.nodes['Principled BSDF']; c[i]=np.array(b.inputs['Base Color'].default_value[:3])+.35*b.inputs['Emission Strength'].default_value**.5*np.array(b.inputs['Emission Color'].default_value[:3])
        else: c[i]=.5
        if o.name.startswith('ground'): c[i]=(.55,.6,.7)
    return c
def preview(w,inst,name,t,col):
    e=Eye(w,inst,name,t); Z,D=e.z(); d=1/np.maximum(Z,1e-6); gy,gx=np.gradient(np.log(d)); sh=np.clip(1-4*np.abs(gx)-2*np.clip(-gy*3,-.2,.3),.3,1.2)
    im=col[D]*sh[...,None]; im[D<0]=(.10,.12,.22); return np.clip(im,0,1)**.45
def matter(inst):
    a=np.array([[*o['m'],0.] for o,_ in inst],np.float64); return a,np.array([float(o['t']) for o,_ in inst])
def halton(i,b):
    f=1.; r=0.
    while i>0: f/=b; r+=f*(i%b); i//=b
    return r
JIT+=[(halton(i,2)-.5,halton(i,3)-.5) for i in range(len(JIT)+1,40)]
def speed(name,t,shutter=.5):
    """pixels that the middle and the edges of the picture travel while the shutter is open"""
    from mathutils import Vector
    P0=None; d=0
    for q in (0,shutter/30):
        (e,l,f,r)=F.state(name,t+q)[1]; e=Vector(e); l=Vector(l); fw=(l-e).normalized(); rt=fw.cross(Vector((0,0,1))).normalized(); up=rt.cross(fw); k=W/2/math.tan(math.radians(f)/2)
        if P0 is None: D=(l-e).length; P0=[e+fw*D*z+rt*x*D*W/2/k*z for x,z in ((0,1),(.9,1),(-.9,1),(0,.6),(.8,.6))]
        c=[(k*(p-e).dot(rt)/max(.1,(p-e).dot(fw)),k*(p-e).dot(up)/max(.1,(p-e).dot(fw))) for p in P0]
        if q: d=max(math.hypot(a[0]-b[0],a[1]-b[1]) for a,b in zip(c,c0))
        c0=c
    pose0=F.state(name,t)[0]; pose1=F.state(name,t+shutter/30)[0]; dx=abs(pose1['x']-pose0['x'])
    if pose0.get('ws') and pose1.get('ws'): dx=max(dx,max(abs(a-b) for u,v in zip(pose0['ws'],pose1['ws']) for a,b in zip(u,v))*2)
    return d,dx*k/max(4,D)
def samples(name,t,lo=4,hi=14,px=3.2): return int(min(hi,max(lo,math.ceil(max(speed(name,t))/px))))
def xframe(w,inst,name,t,n=4):
    A=np.zeros((H,W,4),np.float32); mt,th=matter(inst); pic=None
    if name=='offer':                       # the email passes behind the boxes, faint, its motor warm
        mine=set(w.loco['root'].children_recursive)
        for i,(o,_) in enumerate(inst):
            if o in mine: mt[i]*=.45
    ex=F.state(name,t)[2]; gl=ex.get('glow')
    if gl:
        for i,(o,_) in enumerate(inst):
            if o['tag'] in gl[2]: mt[i,3]=gl[3]*(.3 if o['tag']=='rod' and len(gl[2])>1 else 1)
    for j in range(n):
        e=Eye(w,inst,name,t+j/n*.5/30,x=True); a=np.zeros((H,W,4),np.float32); X.xray(e.V,e.T,e.I,mt,th,e.cam[2],JIT[j][0],JIT[j][1],.06,W,H,a,0.)
        c=X.develop(a,ex.get('mood','dark'),ex.get('alarm',0.),gl); pic=c if pic is None else pic+c
    return pic/n
if __name__=='__main__':
    cmd=sys.argv[1]; names=[a for a in sys.argv[2:] if not a.startswith('-')]; shots=[s for s in F.SHOTS if not names or s['name'] in names]
    w=P.build(); setup(int(os.environ.get('SPP','48')))
    if cmd=='keys':
        half='-half' in sys.argv; mid='-mid' in sys.argv; d=OUT+('/still' if half else '/keys'); os.makedirs(d,exist_ok=True)
        if half: bpy.context.scene.render.resolution_percentage=40; bpy.context.scene.cycles.samples=20
        for s in shots:
            if s['kind']=='xray': continue
            K=key_times(s); K=[K[len(K)//2]] if mid else K
            for i,t in enumerate(K):
                p=f"{d}/{s['name']}_{int(round(t*30)):04d}.exr"
                if os.path.exists(p): continue
                q=time.time(); visible(w,s['name'],s['kind']); set_state(w,s['name'],t); bpy.context.scene.render.filepath=p[:-4]+'_part.exr'; bpy.ops.render.render(write_still=True); os.rename(p[:-4]+'_part.exr',p); print('##',p,round(time.time()-q,1),flush=True)

    if cmd in('frames','test'):
        import develop as V
        V.run(w,shots,cmd=='test',sys.modules['__main__'])
    if cmd in('pre','xs'):
        inst=instances(w); col=colours(inst); os.makedirs(OUT+'/pre',exist_ok=True); n=int(os.environ.get('N','3'))
        for s in shots:
            row=[]
            for q in np.linspace(.02,.98,n):
                t=s['t0']+q*(s['t1']-s['t0']-1/30); a=time.time(); visible(w,s['name'],s['kind']); im=(xframe(w,inst,s['name'],t,1)**.45 if s['kind']=='xray' else preview(w,inst,s['name'],t,col)); row.append(cv2.resize(np.clip(im,0,1),(360,640),interpolation=cv2.INTER_AREA)); print(s['name'],round(time.time()-a,2),flush=True)
            cv2.imwrite(f"{OUT}/pre/{s['name']}.jpg",(np.hstack(row)[...,::-1]*255).astype(np.uint8))
