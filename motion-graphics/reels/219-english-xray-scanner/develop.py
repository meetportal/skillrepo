"""Developer step: filmed frames rebuilt from traced keys, x-ray frames counted, the scan between both, snow, glow, grade."""
import os, glob, time, numpy as np, cv2, OpenEXR, bpy
import film as F, xray as X, place as P
W,H=1080,1920; YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
def rd(p):
    c=OpenEXR.File(p).channels(); k='RGB' if 'RGB' in c else 'RGBA'
    a=(c[k].pixels[...,:3] if k in c else np.stack([c[q].pixels for q in 'RGB'],-1)).astype(np.float32)
    return a if a.shape[0]==H else cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)
def bloom(a,th,amt):
    q=np.maximum(a-th,0); s=cv2.resize(np.minimum(q,6),(W//4,H//4),interpolation=cv2.INTER_AREA); g=.5*cv2.GaussianBlur(s,(0,0),4)+.3*cv2.GaussianBlur(s,(0,0),13)+.2*cv2.GaussianBlur(s,(0,0),40); return a+amt*cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR)
VIG=(1-.34*np.clip(((XX/W-.5)**2*1.5+(YY/H-.5)**2*1.15),0,1)*1.6)[...,None]
def aces(a): return np.clip((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14),0,1)
def film_look(a,expo=1.):
    a=bloom(a*expo,1.1,.55)*VIG; l=a@np.array([.25,.65,.10],np.float32); a=l[...,None]+(a-l[...,None])*1.10
    return aces(np.maximum(a*.82,0))**(1/2.2)
def scan_look(a,mood):
    if mood=='dark': a=bloom(a,.55,.55)*VIG; a=1-np.exp(-np.maximum(a,0)*2.0); a=a**(1/1.95); return a*(1-.30*(1-a)**2.2)
    a=a*np.array([1.0,.965,.90],np.float32); return np.clip(a*(1-.10*(1-VIG)*2.2),0,1)**(1/2.2)
def grain(p,i,amt):
    r=np.random.RandomState(i%97); n=r.randn(H//2,W//2).astype(np.float32); n=cv2.resize(n,(W,H),interpolation=cv2.INTER_LINEAR); return np.clip(p+(n*amt)[...,None],0,1)
class Keys:
    def __init__(s,M,w,inst,shot,d):
        s.t=[t for t in M.key_times(shot) if os.path.exists(M.OUT+f"/{d}/{shot['name']}_{int(round(t*30)):04d}.exr")]; s.C=[];s.Z=[];s.I=[];s.R=[];s.p=[];s.f=[];s.M=[]
        for t in s.t:
            e=M.Eye(w,inst,shot['name'],t); Z,D=e.z(); s.C.append(rd(M.OUT+f"/{d}/{shot['name']}_{int(round(t*30)):04d}.exr")); s.Z.append(Z); s.I.append(D); s.R.append(e.cam[0]); s.p.append(e.cam[1]); s.f.append(e.cam[2]); s.M.append(e.M)
    def two(s,t):
        T=np.array(s.t); j=int(np.clip(np.searchsorted(T,t)-1,0,max(0,len(T)-2))); 
        if len(T)==1: return [0],np.array([1.])
        k=np.clip((t-T[j])/(T[j+1]-T[j]),0,1); k=k*k*(3-2*k); more=[q for q in (j-1,j+2,j-2,j+3) if 0<=q<len(T)]   # weight 0: only asked for places the two neighbours do not see
        return [j,j+1]+more,np.array([1-k,k]+[0.]*len(more))
def fog(C,Z,D,amt=1.):
    d=np.where(D>=0,1/np.maximum(Z,1e-6),160.); k=(1-np.exp(-np.maximum(d-10,0)/260*amt))[...,None]; return C*(1-k)+k*np.array([.17,.145,.20],np.float32)
FL=X.flakes()
def real(w,inst,name,t,K,snowy=True,n=5,g=.55,shutter=.5):
    acc=np.zeros((H,W,3),np.float32); miss=np.zeros((H,W),np.float32); M=K.mod; js,wt=K.two(t); 
    for j in range(n):
        tt=t+(j/n-.4)*shutter/30; tt=min(max(tt,K.t0),K.t1-1e-4); e=M.Eye(w,inst,name,tt); Z,D=e.z(*M.JIT[j]); o=np.zeros((H,W,3),np.float32); inv=np.linalg.inv(e.M)
        KM=np.stack([K.M[k]@inv for k in js]).astype(np.float64)
        X.rebuild(Z,D,e.cam[2],*M.JIT[j],e.cam[0].astype(np.float64),e.cam[1].astype(np.float64),np.stack([K.C[k] for k in js]),np.stack([K.Z[k] for k in js]),np.stack([K.I[k] for k in js]),np.stack([K.R[k] for k in js]).astype(np.float64),np.stack([K.p[k] for k in js]).astype(np.float64),np.array([K.f[k] for k in js],np.float64),KM,wt,0.,o,miss)
        o=fog(o,Z,D)
        if snowy: X.snow(FL,22.,F.snow_clock(name,tt),e.cam[0].astype(np.float64),e.cam[1].astype(np.float64),e.cam[2],*M.JIT[j],Z,9.,.0085,o,W,H,g)
        acc+=o
    return acc/n,Z,D,e,miss
def band(x,c,s): return np.exp(-((x-c)/s)**2)
def frame(w,inst,shot,i,K,M,n=5):
    t=i/30; name=shot['name']; kind=shot['kind']; tt=max(t,shot['t0'])
    if kind=='xray':
        a=M.xframe(w,inst,name,tt,M.samples(name,tt)); ex=F.state(name,tt)[2]; mood=ex.get('mood','dark'); p=scan_look(a,mood)
        return grain(p,i,.012 if mood=='dark' else .006)
    if kind=='real': n=M.samples(name,tt,n,11,5.); a,Z,D,e,miss=real(w,inst,name,tt,K,n=n); return grain(film_look(a),i,.010)
    a,Z,D,e,miss=real(w,inst,name,tt,K,n=n); x=M.xframe(w,inst,name,tt,min(n,3)); x=scan_look(x,'dark'); R,p,f=e.cam; ex=F.state(name,tt)[2]
    if kind=='split':
        # a flat beam goes down over the nose: above it the world is glass
        d=np.where((D>=0)&(1/np.maximum(Z,1e-6)<16),1/np.maximum(Z,1e-6),9.6); zz=p[2]+(R[0,2]*(XX+.5-W/2)/f-R[1,2]*(YY+.5-H/2)/f+R[2,2])*d
        z=5.2-6.4*ex['scan']; m=np.clip((zz-z)/.02+.5,0,1)[...,None]; q=np.maximum(zz-z,0); g=band(zz,z,.030)*1.3+.34*band(zz,z,.16)+.10*np.exp(-np.maximum(z-zz,0)/.9)*(zz<z)
        r=film_look(a+(g*(.25+a.mean(-1)))[...,None]*np.array([.4,1.0,1.25],np.float32)*1.2); o=r*(1-m)+x*m; o=1-(1-o)*(1-np.clip((band(zz,z,.030)*.95+.30*band(zz,z,.14)),0,1)[...,None]*np.array([.55,.95,1.],np.float32)); return grain(o.astype(np.float32),i,.010)
    # offer: a band of light goes down the four boxes, what it has passed stays open
    tw=np.array([1. if o.get('tw') else 0. for o,_ in inst]+[0.]); mask=cv2.GaussianBlur((tw[D]).astype(np.float32),(0,0),.7); d=1/np.maximum(Z,1e-6); wz=p[2]+(R[0,2]*(XX+.5-W/2)/f-R[1,2]*(YY+.5-H/2)/f+R[2,2])*np.where(tw[D]>0,d,-(p[1]+5.7)/np.minimum(-1e-6,-(R[0,1]*(XX+.5-W/2)/f-R[1,1]*(YY+.5-H/2)/f+R[2,1])))
    z=offer_line(tt); m=np.clip((wz-z)/.03+.5,0,1)*mask; g=band(wz,z,.05)*mask; near=np.exp(-np.abs(wz-z)/.55)*mask
    r=film_look(a+(near*.5+g*3)[...,None]*np.array([.35,.95,1.2],np.float32)*(.15+a.mean(-1,keepdims=True))); base=r*(1-m[...,None])+(x*.93+r*.10)*m[...,None]
    halo=cv2.GaussianBlur((m*x.max(-1)).astype(np.float32),(0,0),26)*(1-m)*.20; base=base+halo[...,None]*np.array([.35,.62,1.],np.float32)
    o=1-(1-np.clip(base,0,1))*(1-np.clip(g*.95+.22*band(wz,z,.35)*mask,0,1)[...,None]*np.array([.55,.95,1.],np.float32)); return grain(o.astype(np.float32),i,.010)
def offer_line(t):
    """height of the beam: it stops nowhere, but it is through each box when its words are said"""
    top=10.5; h=2.6; k=[(F.T('Start')-.10,top+.1),(F.T('Start')+.28,top-h),(F.T('at',0)+.02,top-h-.25),(F.T('at',0)+.50,top-2*h),(F.T('Only')-.10,top-2*h-.35),(F.T('Only')+.26,top-3*h),(F.T('when')+.30,top-4*h-.1),(F.DUR,top-4*h-.6)]
    from scipy.interpolate import PchipInterpolator
    return float(PchipInterpolator([a for a,_ in k],[b for _,b in k])(min(t,F.DUR)))
def run(w,shots,test,M):
    inst=M.instances(w); d=M.OUT+('/test' if test else '/frames'); os.makedirs(d,exist_ok=True); kd='still' if test and os.environ.get('STILL') else 'keys'; q=time.time(); done=0
    pick=[int(a[1:]) for a in M.sys.argv if a[0]=='@']
    for s in shots:
        a,b=int(round(s['t0']*30)),int(round(s['t1']*30)); R=range(a,b)
        if test: R=pick or [int(a+(b-1-a)*float(k)) for k in os.environ.get('AT','.5').split(',')]
        R=[i for i in R if not os.path.exists(f'{d}/{i:04d}.'+('jpg' if test else 'png')) or test]
        if not R: continue
        M.visible(w,s['name'],s['kind']); K=None
        if s['kind']!='xray': K=Keys(M,w,inst,s,kd); K.mod=M; K.t0=s['t0']; K.t1=s['t1']
        for i in R:
            z=time.time(); p=frame(w,inst,s,i,K,M,3 if test else 5); p=(np.clip(p[...,::-1],0,1)*255+np.random.rand(H,W,1)*.999).astype(np.uint8)
            if test: cv2.imwrite(f'{d}/{i:04d}.jpg',p,[1,93])
            else: cv2.imwrite(f'{d}/{i:04d}_.png',p,[cv2.IMWRITE_PNG_COMPRESSION,1]); os.rename(f'{d}/{i:04d}_.png',f'{d}/{i:04d}.png')
            print('##',s['name'],i,round(time.time()-z,2),flush=True)
