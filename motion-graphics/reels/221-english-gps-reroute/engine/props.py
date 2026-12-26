import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
from pv import *
F=WORK+'fonts/'
rng=np.random.default_rng(1)
def T(x=0,y=0,z=0,rz=0,s=1,rx=0,ry=0):
    def R(a,i):
        c,q=np.cos(a),np.sin(a);m=np.eye(4);j,k=[(1,2),(2,0),(0,1)][i];m[j,j]=c;m[j,k]=-q;m[k,j]=q;m[k,k]=c;return m
    M=R(rz,2)@R(rx,0)@R(ry,1);M[:3,:3]*=np.asarray(s);M[:3,3]=(x,y,z);return M
def boxm(c,s):
    v=(np.array([[x,y,z] for x in(-.5,.5) for y in(-.5,.5) for z in(-.5,.5)])*s)+c
    return v,np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]])
def join(parts):
    V=[];Fs=[];C=[];k=0
    for v,f,c in parts:V.append(v);Fs.append(np.asarray(f)+k);C.append(np.broadcast_to(c,v.shape));k+=len(v)
    return np.vstack(V),np.vstack(Fs),np.vstack(C)
def tube(p,r,n=9,cap=True):
    p=np.array(p,float);r=np.broadcast_to(r,len(p));V=[];
    for i in range(len(p)):
        t=nrm(p[min(i+1,len(p)-1)]-p[max(i-1,0)]);a=nrm(np.cross(t,[.31,.95,.1]));b=np.cross(t,a);an=np.arange(n)*2*np.pi/n;V.append(p[i]+r[i]*(np.cos(an)[:,None]*a+np.sin(an)[:,None]*b))
    V.append(p[-1:]+0);V=np.vstack(V);f=[]
    for i in range(len(p)-1):
        for j in range(n):k=(j+1)%n;f+=[[i*n+j,i*n+k,i*n+n+k],[i*n+j,i*n+n+k,i*n+n+j]]
    e=(len(p)-1)*n;f+=[[e+j,e+(j+1)%n,len(V)-1] for j in range(n)];return V,np.array(f)
def flatmesh(r,parts):
    v,f,c=join(parts);return r.mesh(v[f].reshape(-1,3),np.arange(len(f)*3).reshape(-1,3),c[f].reshape(-1,3),np.repeat(nrm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])),3,0))
def xf(p,M): v,f,c=p;return v@M[:3,:3].T+M[:3,3],f,c
def cactus(k):
    g=np.random.default_rng(k);h=g.uniform(3.2,5);G=np.array((.17,.24,.11));o=[(*tube([(0,0,-.3),(0,0,h*.5),(0,0,h*.94),(0,0,h)],[.27,.3,.24,.1],11),G)]
    for s in (-1,1):
        if g.random()<.85:
            z=g.uniform(.3,.5)*h;l=g.uniform(1,1.9);o.append((*tube([(0,0,z),(s*.5,0,z+.05),(s*.78,0,z+.3),(s*.8,0,z+l),(s*.8,0,z+l+.15)],[.16,.18,.19,.17,.06],9),G*1.08))
    return o
def rock(k):
    g=np.random.default_rng(k);n=8;V=[];
    for i in range(5):
        th=np.pi*(i+.5)/5
        for j in range(n):V.append(np.array([np.sin(th)*np.cos(j*2*np.pi/n),np.sin(th)*np.sin(j*2*np.pi/n)*.8,np.cos(th)*.62])*g.uniform(.75,1.15))
    f=[]
    for i in range(4):
        for j in range(n):k=(j+1)%n;f+=[[i*n+j,i*n+n+j,i*n+n+k],[i*n+j,i*n+n+k,i*n+k]]
    f+=[[0,j,j+1] for j in range(1,n-1)];return [(np.array(V)*.8,np.array(f),np.array((.50,.25,.15)))]
def scrub(k):
    g=np.random.default_rng(k);V=[];f=[];c=[]
    for i in range(90):
        a=g.uniform(0,6.28);e=g.uniform(.25,1.3);l=g.uniform(.35,.75);d=np.array([np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e)])*l;w=np.array([-np.sin(a),np.cos(a),0])*.035;m=d*.55+[0,0,.04]
        j=len(V);V+=[d*.05-w*.4,d*.05+w*.4,m+w,m-w,d];f+=[[j,j+1,j+2],[j,j+2,j+3],[j+3,j+2,j+4]];q=g.uniform(.7,1.3);c+=[np.array((.36,.33,.17))*q]*5
    return [(np.array(V),np.array(f),np.array(c))]
def palm(k):
    g=np.random.default_rng(k);h=g.uniform(7,11);b=g.uniform(-1.2,1.2);top=np.array([b,0,h]);o=[(*tube([(b*(t**2),0,h*t-.3*(t==0)) for t in np.linspace(0,1,7)],np.linspace(.27,.15,7),9),np.array((.30,.20,.13)))]
    for i in range(17):
        a=i*2.399;e=g.uniform(-.1,.9);l=g.uniform(2.6,3.6);d=np.array([np.cos(a),np.sin(a),0]);w=np.array([-np.sin(a),np.cos(a),0]);P=[top+d*l*t+np.array([0,0,l*(e*t-1.15*t*t)]) for t in np.linspace(0,1,8)];V=[];f=[]
        for q,p in enumerate(P[:-1]):
            for s in(-1,1):
                for u in(0,.5):
                    p2=p+(P[q+1]-p)*u;j=len(V);ww=.75*np.sin(np.pi*min(1,(q+u)/7*.85+.12));V+=[p2,p2+(P[q+1]-p)*.42,p2+w*s*ww+d*.35-[0,0,.28*ww+.1]];f.append([j,j+1,j+2])
        o.append((np.array(V),np.array(f),np.array((.16,.27,.07))*g.uniform(.8,1.25)))
    return o
def house(k):
    g=np.random.default_rng(k);o=[];W=np.array([(.80,.70,.58),(.78,.55,.40),(.84,.78,.70)][k%3])
    for i in range(g.integers(2,4)):
        w,d,h=g.uniform(5,9),g.uniform(5,8),g.uniform(3,6.5);x,y=g.uniform(-4,4),g.uniform(-3,3);o.append((*boxm((x,y,h/2-.5),(w,d,h+1)),W));o.append((*boxm((x,y,h+.12),(w+.3,d+.3,.35)),W*.85))
        for q in np.arange(-w/2+1.1,w/2-.8,1.9):
            for z in np.arange(1.5,h-.6,2.6):
                for s in(-1,1):o.append((*boxm((x+q,y+s*d/2,z),(.8,.08,1.2)),np.array((.09,.10,.12))));
    return o
def label(lines,w,h,fg,bg=None,font='Overpass-ExtraBold.ttf',pad=.1,edge=None,sizes=None,gap=.25):
    im=Image.new('RGBA',(w,h),(bg+(255,)) if bg else fg+(0,));d=ImageDraw.Draw(im)
    if bg:d.rounded_rectangle((0,0,w-1,h-1),h//12,fill=bg+(255,));
    if edge:d.rounded_rectangle((h*.035,h*.035,w-1-h*.035,h-1-h*.035),h//16,outline=edge+(255,),width=max(2,int(h*.022)))
    s=h;
    def meas(s):
        f=[ImageFont.truetype(F+font,max(4,int(s*(sizes[i] if sizes else 1)))) for i in range(len(lines))];b=[q.getbbox(l) for q,l in zip(f,lines)];return f,b,max(x[2]-x[0] for x in b),sum(x[3]-x[1] for x in b)+gap*s*(len(lines)-1)
    while True:
        f,b,mw,mh=meas(s)
        if mw<=w*(1-2*pad) and mh<=h*(1-2*pad):break
        s*=.97
    y=(h-mh)/2
    for q,l,x in zip(f,lines,b):d.text(((w-(x[2]-x[0]))/2-x[0],y-x[1]),l,font=q,fill=fg+(255,));y+=x[3]-x[1]+gap*s
    a=np.array(im);return a
def quad(r,w,h):
    v=np.array([[-w/2,0,-h/2],[w/2,0,-h/2],[w/2,0,h/2],[-w/2,0,h/2]]);f=[[0,1,2],[0,2,3]];return r.mesh(v,f,(1,1,1),np.tile([0,-1.,0],(4,1)),np.array([[0,0],[1,0],[1,1],[0,1.]]))
def drape(r,w,h,cx,cy,rz,n=40,lift=.06,z=None):
    u,v=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,n+1));X=(u-.5)*w;Y=(v-.5)*h;c,s=np.cos(rz),np.sin(rz);x=cx+X*c-Y*s;y=cy+X*s+Y*c;Z=(D.height(x,y) if z is None else np.full_like(x,z))+lift
    i=np.arange((n+1)**2).reshape(n+1,-1);f=np.concatenate([np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1,3)]);V=np.stack([x,y,Z],-1).reshape(-1,3);return r.mesh(V,f,(1,1,1),np.tile([0,0,1.],(len(V),1)),np.stack([u,v],-1).reshape(-1,2))
def vans(r):
    z=np.load(WORK+'vans.npz');K=dict(body=(6,(1,1,1)),trim=(5,(.035,.035,.04)),strap=(5,(.05,.05,.06)),glass=(8,(.03,.035,.045)),tyre=(5,(.03,.03,.03)),rim=(6,(.55,.55,.57)),head=(7,(1,.92,.75)),tail=(7,(1,.05,.02)),blinkL=(7,(1,.42,.03)),blinkR=(7,(1,.42,.03)),mail=(5,(.80,.74,.63)));o={}
    for k in z.files:
        t,g=k.split('_');a=z[k];o.setdefault(t,[]).append((g,r.mesh(a[:,:3],np.arange(len(a)).reshape(-1,3),K[g][1],a[:,3:]),K[g][0]))
    return o
def envelope(r,txt=None,stamp=(190,30,25)):
    w,h=1200,800;im=Image.new('RGBA',(w,h),(238,228,208,255));d=ImageDraw.Draw(im)
    n=np.random.default_rng(2).normal(0,5,(h,w,1));
    d.line([(0,0),(w/2,h*.50),(w,0)],fill=(176,160,134,255),width=9)
    if txt:
        im=Image.new('RGBA',(w,h),(238,228,208,255));d=ImageDraw.Draw(im);k=70
        d.line([(0,0),(w/2,h*.46),(w,0)],fill=(212,200,176,255),width=7)
        f=ImageFont.truetype(F+'Anton.ttf',300)
        while f.getlength(txt)>w-190:f=ImageFont.truetype(F+'Anton.ttf',f.size-6)
        b=f.getbbox(txt);d.text(((w-b[2]+b[0])/2-b[0],(h-b[3]+b[1])/2-b[1]+20),txt,font=f,fill=stamp+(255,));d.rectangle((40,40,w-40,h-40),outline=stamp+(255,),width=14)
    a=np.array(im).astype(float);a[...,:3]=np.clip((np.clip(a[...,:3]+n,0,255)/255)**2.2*255,0,255);t=r.tex(a.astype('u1'));return t
