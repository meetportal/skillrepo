"""Fast eyes for the yard: (1) x-ray by adding up signed ray lengths of closed meshes, (2) depth + object id + surface position for rebuilding filmed frames from a few traced ones."""
import numpy as np, numba as nb, math
from numba import njit, prange
W,H=1080,1920
class Mesh: pass
def collect(objs):
    """unique meshes -> arrays; list of instances"""
    cache={}; inst=[]
    for o in objs:
        me=o.data; k=me.as_pointer()
        if k not in cache:
            me.calc_loop_triangles(); n=len(me.vertices); v=np.empty(n*3,np.float32); me.vertices.foreach_get('co',v); nr=np.empty(n*3,np.float32); me.vertices.foreach_get('normal',nr)
            q=len(me.loop_triangles); t=np.empty(q*3,np.int32); me.loop_triangles.foreach_get('vertices',t); v=v.reshape(-1,3)
            cache[k]=(v,t.reshape(-1,3),(v.min(0)+v.max(0))/2,float(np.linalg.norm(v.max(0)-v.min(0))/2) if n else 0.)
        inst.append((o,cache[k]))
    return inst
def camera(c):
    """world -> camera rows (right, up, forward) and focal length in pixels"""
    M=np.array(c.matrix_world); R=M[:3,:3]; f=W/2/ (18/c.data.lens); return np.stack([R[:,0],R[:,1],-R[:,2]]),M[:3,3].copy(),f
def gather(inst,cam,mats,near=.06,far=400,keep=None):
    """all triangles of the visible instances in camera space"""
    R,p,f=cam; V=[];T=[];I=[];n=0
    tx=math.hypot(1,W/2/f); ty=math.hypot(1,H/2/f)
    for i,(o,(v,t,c,r)) in enumerate(inst):
        if keep is not None and not keep[i]: continue
        M=mats[i]; s=np.abs(np.linalg.det(M[:3,:3]))**(1/3); cc=R@(M[:3,:3]@c+M[:3,3]-p); rr=r*s*1.001*max(1,np.max(np.linalg.norm(M[:3,:3],axis=0))/max(s,1e-9))
        if cc[2]+rr<near or cc[2]-rr>far or abs(cc[0])-rr*tx>max(cc[2],0)*W/2/f+rr*.0 and cc[2]>rr or abs(cc[1])-rr*ty>max(cc[2],0)*H/2/f and cc[2]>rr: continue
        A=(R@M[:3,:3]).astype(np.float32); V.append(v@A.T+(R@(M[:3,3]-p)).astype(np.float32)); T.append(t+n); I.append(np.full(len(t),i,np.int32)); n+=len(v)
    if not V: return np.zeros((0,3),np.float32),np.zeros((0,3),np.int32),np.zeros(0,np.int32)
    return np.concatenate(V),np.concatenate(T),np.concatenate(I)
@njit(cache=True,fastmath=True)
def clip(a,b,c,near,out):
    P=(a,b,c); n=0
    for i in range(3):
        u=P[i]; w=P[(i+1)%3]; du=u[2]-near; dw=w[2]-near
        if du>=0: out[n,0]=u[0];out[n,1]=u[1];out[n,2]=u[2]; n+=1
        if (du>=0)!=(dw>=0):
            k=du/(du-dw)
            for j in range(3): out[n,j]=u[j]+(w[j]-u[j])*k
            n+=1
    return n
@njit(parallel=True,cache=True,fastmath=True)
def xray(V,T,I,mt,th,f,jx,jy,near,W,H,out,extra):
    """out[H,W,4] += matter per ray (paper, mid, steel, extra)."""
    B=16; bh=(H+B-1)//B
    for b in prange(B):
        y0=b*bh; y1=min(H,y0+bh); P=np.empty((8,3),np.float32); sx=np.empty(8); sy=np.empty(8); iz=np.empty(8)
        for t in range(len(T)):
            a=V[T[t,0]]; c=V[T[t,1]]; d=V[T[t,2]]
            if a[2]<near and c[2]<near and d[2]<near: continue
            n=clip(a,c,d,near,P); lo=1e9; hi=-1e9; lx=1e9; hx=-1e9
            for i in range(n):
                iz[i]=1/P[i,2]; sx[i]=W/2+jx+f*P[i,0]*iz[i]; sy[i]=H/2+jy-f*P[i,1]*iz[i]; lo=min(lo,sy[i]); hi=max(hi,sy[i]); lx=min(lx,sx[i]); hx=max(hx,sx[i])
            if hi<y0 or lo>y1 or hx<0 or lx>W: continue
            # plane in camera space gives the distance along each ray
            e0=c[0]-a[0];e1=c[1]-a[1];e2=c[2]-a[2];g0=d[0]-a[0];g1=d[1]-a[1];g2=d[2]-a[2]
            nx=e1*g2-e2*g1; ny=e2*g0-e0*g2; nz=e0*g1-e1*g0; L=math.sqrt(nx*nx+ny*ny+nz*nz)
            if L<1e-12: continue
            nx/=L;ny/=L;nz/=L; D=nx*a[0]+ny*a[1]+nz*a[2]; o=I[t]; tk=th[o]; m0=mt[o,0];m1=mt[o,1];m2=mt[o,2];m3=mt[o,3]
            ya=max(y0,int(math.ceil(lo-.5))); yb=min(y1-1,int(math.floor(hi-.5)))
            for y in range(ya,yb+1):
                yc=y+.5; xa=1e9; xb=-1e9
                for i in range(n):
                    j=(i+1)%n; y_0=sy[i]; y_1=sy[j]
                    if (y_0<=yc)!=(y_1<=yc):
                        x=sx[i]+(yc-y_0)/(y_1-y_0)*(sx[j]-sx[i]); xa=min(xa,x); xb=max(xb,x)
                ia=max(0,int(math.ceil(xa-.5))); ib=min(W-1,int(math.ceil(xb-.5))-1); ry=-(yc-H/2-jy)/f
                for x in range(ia,ib+1):
                    rx=(x+.5-W/2-jx)/f; q=nx*rx+ny*ry+nz; ln=math.sqrt(rx*rx+ry*ry+1)
                    if tk>0: s=tk/max(.07,abs(q)/ln)
                    else:
                        if abs(q)<1e-7: continue
                        s=D/q*ln           # right, up, forward is a mirrored frame: the winding turns over, so entry has q > 0
                        if q>0: s=-s
                    out[y,x,0]+=s*m0; out[y,x,1]+=s*m1; out[y,x,2]+=s*m2; out[y,x,3]+=s*m3
@njit(parallel=True,cache=True,fastmath=True)
def zbuf(V,T,I,f,jx,jy,near,W,H,Z,ID):
    B=16; bh=(H+B-1)//B
    for b in prange(B):
        y0=b*bh; y1=min(H,y0+bh); P=np.empty((8,3),np.float32); sx=np.empty(8); sy=np.empty(8)
        for t in range(len(T)):
            a=V[T[t,0]]; c=V[T[t,1]]; d=V[T[t,2]]
            if a[2]<near and c[2]<near and d[2]<near: continue
            n=clip(a,c,d,near,P); lo=1e9; hi=-1e9; lx=1e9; hx=-1e9
            for i in range(n):
                k=1/P[i,2]; sx[i]=W/2+jx+f*P[i,0]*k; sy[i]=H/2+jy-f*P[i,1]*k; lo=min(lo,sy[i]); hi=max(hi,sy[i]); lx=min(lx,sx[i]); hx=max(hx,sx[i])
            if hi<y0 or lo>y1 or hx<0 or lx>W: continue
            e0=c[0]-a[0];e1=c[1]-a[1];e2=c[2]-a[2];g0=d[0]-a[0];g1=d[1]-a[1];g2=d[2]-a[2]
            nx=e1*g2-e2*g1; ny=e2*g0-e0*g2; nz=e0*g1-e1*g0; D=nx*a[0]+ny*a[1]+nz*a[2]
            if abs(D)<1e-14: continue
            ya=max(y0,int(math.ceil(lo-.5))); yb=min(y1-1,int(math.floor(hi-.5)))
            for y in range(ya,yb+1):
                yc=y+.5; xa=1e9; xb=-1e9
                for i in range(n):
                    j=(i+1)%n; y_0=sy[i]; y_1=sy[j]
                    if (y_0<=yc)!=(y_1<=yc):
                        x=sx[i]+(yc-y_0)/(y_1-y_0)*(sx[j]-sx[i]); xa=min(xa,x); xb=max(xb,x)
                ia=max(0,int(math.ceil(xa-.5))); ib=min(W-1,int(math.ceil(xb-.5))-1); ry=-(yc-H/2-jy)/f
                for x in range(ia,ib+1):
                    k=(nx*(x+.5-W/2-jx)/f+ny*ry+nz)/D
                    if k>Z[y,x]: Z[y,x]=k; ID[y,x]=I[t]
@njit(parallel=True,cache=True,fastmath=True)
def rebuild(Z,ID,f,jx,jy,R,p,KC,KZ,KI,KR,Kp,Kf,KM,wt,sky,out,wsum):
    """colour of every ray of a frame, looked up in the traced key frames. Z holds 1/depth. KM[k,id] moves a point of object id from now to key k"""
    H,W=Z.shape; K=len(wt)
    for y in prange(H):
        for x in range(W):
            cx=(x+.5-W/2-jx)/f; cy=-(y+.5-H/2-jy)/f; o=ID[y,x]; far=o<0; d=1/Z[y,x] if not far else 3000.
            wx=(R[0,0]*cx+R[1,0]*cy+R[2,0])*d; wy=(R[0,1]*cx+R[1,1]*cy+R[2,1])*d; wz=(R[0,2]*cx+R[1,2]*cy+R[2,2])*d
            if not far: wx+=p[0];wy+=p[1];wz+=p[2]
            s0=0.;s1=0.;s2=0.;s=0.; b0=0.;b1=0.;b2=0.; be=1e9
            for k in range(K):
                if far: qx=wx;qy=wy;qz=wz
                else:
                    M=KM[k,o]; qx=M[0,0]*wx+M[0,1]*wy+M[0,2]*wz+M[0,3]-Kp[k,0]; qy=M[1,0]*wx+M[1,1]*wy+M[1,2]*wz+M[1,3]-Kp[k,1]; qz=M[2,0]*wx+M[2,1]*wy+M[2,2]*wz+M[2,3]-Kp[k,2]
                A=KR[k]; u=A[0,0]*qx+A[0,1]*qy+A[0,2]*qz; v=A[1,0]*qx+A[1,1]*qy+A[1,2]*qz; z=A[2,0]*qx+A[2,1]*qy+A[2,2]*qz
                if z<.05: continue
                X=W/2+Kf[k]*u/z-.5; Y=H/2-Kf[k]*v/z-.5
                out_=max(-X,X-(W-1),-Y,Y-(H-1),0.)
                X=min(max(X,0.),W-1.001); Y=min(max(Y,0.),H-1.001); i=int(X); j=int(Y); a=X-i; b=Y-j
                w=0.;c0=0.;c1=0.;c2=0.; g0=0.;g1=0.;g2=0.;e=1e9
                for jj in range(2):
                    for ii in range(2):
                        q=(a if ii else 1-a)*(b if jj else 1-b)+1e-4; Zk=KZ[k,j+jj,i+ii]; same=(KI[k,j+jj,i+ii]==o)
                        er=0. if far and KI[k,j+jj,i+ii]<0 else (5. if far or KI[k,j+jj,i+ii]<0 else abs(Zk*z-1)*(1 if same else 3)+(0 if same else .02))
                        ok=er<(.03 if same else .025)
                        px=KC[k,j+jj,i+ii]
                        if ok: w+=q; c0+=q*px[0]; c1+=q*px[1]; c2+=q*px[2]
                        if er+(1-q)*.001<e: e=er+(1-q)*.001; g0=px[0];g1=px[1];g2=px[2]
                if out_>0: w*=math.exp(-out_*.15); e+=out_*.02
                if w>.02: ww=wt[k]*min(1.,w*1.5)+1e-6; s0+=ww*c0/w*1.; s1+=ww*c1/w; s2+=ww*c2/w; s+=ww
                if out_>0 and w>0 : pass
                if e<be: be=e; b0=g0;b1=g1;b2=g2
            if s>0: out[y,x,0]+=s0/s; out[y,x,1]+=s1/s; out[y,x,2]+=s2/s
            else: out[y,x,0]+=b0; out[y,x,1]+=b1; out[y,x,2]+=b2; wsum[y,x]+=1
def smooth(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def develop(a,mood='dark',alarm=0.,glow=None,gain=1.):
    """matter per ray -> scanner picture, linear light 0..1. a: paper, mid, steel, extra"""
    p,m,s,x=[np.maximum(a[...,i],0)*gain for i in range(4)]
    tot=p*.46+m*1.05+s*3.0; A=1-np.exp(-tot*1.05); zf=np.clip((m*1.05*.5+s*3.0*.93)/(tot+1e-6)+.10*smooth(.8,4,tot),0,1)
    # light matter orange, middle green, heavy blue
    stops=np.array([0,.30,.52,.78,1.]); cols=np.array([[1.0,.40,.07],[.95,.58,.13],[.16,.80,.50],[.07,.42,.98],[.10,.30,.95]])
    hue=np.stack([np.interp(zf,stops,cols[:,i]) for i in range(3)],-1).astype(np.float32)
    if alarm>0: hue=hue*(1-alarm)+alarm*(np.stack([.95+0*zf,.05+.24*(1-zf),.03+.10*(1-zf)],-1)); 
    if mood=='dark':
        l=A**1.35; core=smooth(1.9,5.2,tot)[...,None]
        c=hue*(l*1.05)[...,None]; c=c+core*(np.array([.75,.92,1.]) if alarm<.5 else np.array([1.,.62,.5]))*.75
        c=c+np.array([.004,.010,.020])
    else:
        t=np.exp(-tot*1.1)[...,None]; ink=hue*.85; c=t*np.array([.93,.96,.97])+(1-t)*ink*(1-.86*smooth(1.2,5.,tot)[...,None])
    if glow: g=1-np.exp(-x*1.6); c=c*(1-.6*g[...,None]*min(1,glow[0]))+g[...,None]*glow[0]*np.array(glow[1])
    return c.astype(np.float32)

def flakes(seed=5,n=26000,box=22.):
    r=np.random.RandomState(seed); return np.concatenate([r.rand(n,3)*box,.006+.010*r.rand(n,1)**2,r.rand(n,1)*6.28],1).astype(np.float64)
@njit(cache=True,fastmath=True)
def snow(F,box,sim,R,p,f,jx,jy,Z,focus,ap,out,W,H,g):
    """snow in a box that travels with the eye; the flakes themselves belong to the world. sim: seconds of falling"""
    ex=p[0]+R[2,0]*box*.45; ey=p[1]+R[2,1]*box*.45; ez=p[2]+R[2,2]*box*.45; h=box/2
    for i in range(len(F)):
        a=F[i,4]; x=F[i,0]+.55*sim+.10*math.sin(sim*1.7+a); y=F[i,1]-.25*sim+.10*math.cos(sim*1.3+a); z=F[i,2]-1.5*sim
        x=(x-ex+h)%box-h+ex-p[0]; y=(y-ey+h)%box-h+ey-p[1]; z=(z-ez+h)%box-h+ez
        if z<-.2: continue
        zz=z; z-=p[2]
        u=R[0,0]*x+R[0,1]*y+R[0,2]*z; v=R[1,0]*x+R[1,1]*y+R[1,2]*z; d=R[2,0]*x+R[2,1]*y+R[2,2]*z
        if d<.35: continue
        X=W/2+jx+f*u/d; Y=H/2+jy-f*v/d; r0=f*F[i,3]/d; c=f*ap*abs(1/d-1/focus); r=math.sqrt(r0*r0+c*c)+.45
        if X<-r or X>W+r or Y<-r or Y>H+r: continue
        al=min(.92,r0*r0/(r*r)*1.15); lum=g*(.55+.45*min(1.,max(0.,1-(zz-1)/14)))
        for yy in range(max(0,int(Y-r-1)),min(H,int(Y+r+2))):
            for xx in range(max(0,int(X-r-1)),min(W,int(X+r+2))):
                q=math.sqrt((xx+.5-X)**2+(yy+.5-Y)**2); k=min(1.,max(0.,r+.5-q)); 
                if k<=0 or Z[yy,xx]*d>1: continue
                k*=al; out[yy,xx,0]=out[yy,xx,0]*(1-k)+k*lum*.92; out[yy,xx,1]=out[yy,xx,1]*(1-k)+k*lum*.88; out[yy,xx,2]=out[yy,xx,2]*(1-k)+k*lum*.92
