import sys,time,json
from props import *
from scipy.interpolate import PchipInterpolator as PC
def lin(c): return tuple(int((x/255)**2.2*255) for x in c)
def key(ks,t):
    k=np.array([a for a,_ in ks],float);v=np.array([b for _,b in ks],float)
    if len(k)==1:return v[0]
    return PC(k,v,axis=0)(np.clip(t,k[0],k[-1]))
_A=D.LINES['approach'];PATH={'today':np.vstack([_A[:-1],D.LINES['today']]),'setup':np.vstack([_A[_A[:,1]<-30.4],D.LINES['setup']])};S={k:np.r_[0,np.cumsum(N(np.diff(v,axis=0),axis=1))] for k,v in PATH.items()};FORK=S['today'][len(D.LINES['approach'])-1]
def on(road,s,lat=0):
    f=lambda q:np.array([np.interp(q,S[road],PATH[road][:,i]) for i in range(3)]);a,b=f(s-1.6),f(s+1.6);d=nrm(b-a);p=f(s)+np.array([d[1],-d[0],0])*lat;return p,np.arctan2(-d[0],d[1]),np.arcsin(d[2])
class Film:
    def __init__(s,w=540,h=960):
        r=s.r=R(w,h);terrain(r);road(r,'setup',7.6,-.012);road(r,'today',9);road(r,'approach',9,.01);s.van=vans(r);z=np.load(WORK+'letters.npz')
        def letters(k,h,x,y,zz,rz,c,depth=1):
            v=z[k+'_v']*h;v=v*[1,depth,1];return r.add(flatmesh(r,[(v,z[k+'_f'],np.array(c))]),6,T(x,y,zz,rz))
        s.letters=letters
        # arches over the two arms
        for k,road_,s0,c,h in(('today','today',FORK+27,(.62,.035,.02),5.2),('setup','setup',FORK+43,(.02,.17,.50),4.6)):
            p,a,_=on(road_,s0);W=14;pp=[]
            for q in(-1,1):
                for e in(-.35,.35):pp.append((*tube([(q*W/2,e,-1),(q*W/2,e,7.0)],.11,8),np.array((.16,.13,.12))))
                for zz in np.arange(.6,6.6,1.2):pp.append((*tube([(q*W/2,-.35,zz),(q*W/2,.35,zz+1.2)],.05,6),np.array((.16,.13,.12))))
            for e in(-.35,.35):
                for zz in(6.2,7.0):pp.append((*tube([(-W/2-.4,e,zz),(W/2+.4,e,zz)],.09,8),np.array((.16,.13,.12))))
            for xx in np.arange(-W/2,W/2,1.4):pp.append((*tube([(xx,-.35,6.2),(xx+1.4,-.35,7.)],.045,6),np.array((.16,.13,.12))))
            s.arch=getattr(s,'arch',{});s.arch[k]=[r.add(flatmesh(r,pp),5,T(*p,a)),letters(k,h,p[0]-np.sin(a)*.9,p[1]+np.cos(a)*.9,p[2]+7.05,a+np.pi,c),letters(k,h,p[0],p[1],p[2]+7.05,a,c)]
        e,a,_=on('today',S['today'][-1]);s.sp=(e,a);d=np.array([-np.sin(a),np.cos(a),0])
        q=e+d*11;s.spam=[letters('spam',12.5,q[0],q[1],1.2,a,(.66,.025,.015),1.6),r.add(flatmesh(r,[(*boxm((0,0,-3),(31,5.5,8.3)),np.array((.42,.30,.22)))]),5,T(q[0],q[1],0,a))];s.spam[0]['em']=.55
        # land art and road paint
        W=lin((250,244,230))
        s.paint=[]
        for txt,w,h,cx,cy,rz,ff,road_ in():
            t=r.tex(label([txt],1024,int(1024*h/w),W,None,ff,.01));r.add(drape(r,w,h,cx,cy,rz),2,tex=t)
        p,a,_=on('today',S['today'][-1]-20);t=r.tex(label(['THE','END'],1024,2600,W,None,'Anton.ttf',.02,gap=.2));r.add(drape(r,8.2,21,p[0],p[1],a,z=p[2],n=4,lift=.05),2,tex=t)
        s.slow=FORK+318
        t=r.tex(label(['SLOW'],1024,1400,W,None,'Anton.ttf',.02));s.slowt=t
        s.addpaint(t,'setup',s.slow,5.6,9)
        # plants
        sc=D.scatter();kinds={0:[scrub(i) for i in range(4)],1:[rock(i) for i in range(5)],2:[cactus(i) for i in range(5)]};groups={}
        g=np.random.default_rng(5);l=np.vstack(list(D.LINES.values()));extra=[]
        for _ in range(900):
            p=l[g.integers(len(l))];a=g.uniform(0,6.28);d=g.uniform(6,16);x,y=p[0]+np.cos(a)*d,p[1]+np.sin(a)*d
            if min(D.near(np.array([x]),np.array([y]),q)[0][0] for q in D.LINES.values())>6.2 and y<620:extra.append((x,y,float(D.height(np.array([x]),np.array([y]))[0]),int(g.random()<.35),g.uniform(.5,1.1),a))
        for x,y,zz,k,sz,a in np.vstack([sc,np.array(extra)]):
            if abs(float(D.height(np.array([x+1.]),np.array([y]))[0])-zz)>.5 or abs(float(D.height(np.array([x]),np.array([y+1.]))[0])-zz)>.5:continue  # nothing sits on a cliff
            groups.setdefault((int(x//90),int(y//90)),[]).extend(xf(p,T(x,y,zz-.05,a,sz)) for p in kinds[int(k)][int(a*100)%len(kinds[int(k)])])
        for v in groups.values():r.add(flatmesh(r,v),5)
        # oasis
        pp=[];g=np.random.default_rng(8)
        lk=lambda x,y:np.hypot(x-430,(y-740)*.8)
        for i in range(170):
            a,d=g.uniform(0,6.28),g.uniform(62,100);x,y=430+np.cos(a)*d,740+np.sin(a)*d/.8
            if D.near(np.array([x]),np.array([y]),D.LINES['setup'])[0][0]<8:continue
            pp+= [xf(p,T(x,y,float(D.height(np.array([x]),np.array([y]))[0]),g.uniform(0,6.28),g.uniform(.8,1.2))) for p in palm(i%9)]
        r.add(flatmesh(r,pp),5);pp=[]
        for i in range(16):
            a,d=g.uniform(-.5,2.2),g.uniform(96,150);x,y=430+np.cos(a)*d,740+np.sin(a)*d/.8;pp+=[xf(p,T(x,y,float(D.height(np.array([x]),np.array([y]))[0]),g.uniform(0,6.28))) for p in house(i)]
        r.add(flatmesh(r,pp),5)
        an=np.linspace(0,2*np.pi,65)[:-1];v=np.vstack([[430,740,.35],np.stack([430+78*np.cos(an),740+97*np.sin(an),0*an+.35],1)]);r.add(r.mesh(v,[[0,i+1,(i+1)%64+1] for i in range(64)],(.03,.10,.11),np.tile([0,0,1.],(65,1))),9)
        s.env=envelope(r);s.inv=envelope(r,'INVOICE');s.rep=envelope(r,'REPLY',(14,120,70));s.eq=quad(r,.62,.42)
        s.dec={k:r.tex(label([t],1200,300,c,None,'Overpass-ExtraBold.ttf',.02)) for k,t,c in(('big','COMPANY DOMAIN',lin((165,30,24))),('small','COLD EMAIL',lin((20,80,170))))};s.dec['bigr']=s.dec['big'];s.dec['smallr']=s.dec['small'];s.wd={tn:r.tex(label(['DOMAIN '+l],1200,300,lin((250,248,240)),None,'Overpass-ExtraBold.ttf',.02)) for l,tn in(('A',(.012,.10,.42)),('B',(.80,.40,.02)),('C',(.012,.22,.19)))};s.dq=quad(r,3.0,.75);s.dq2=quad(r,2.0,.5);s.rd=quad(r,1.6,.40);s.rd2=quad(r,1.35,.34)
        s.signs()
    def addpaint(s,t,road_,s0,w,h):
        # follows bends: short strips
        n=24;ss_=np.linspace(-h/2,h/2,n+1);V=[];uv=[]
        for q in ss_:
            for l in np.linspace(-w/2,w/2,5):p,_,_=on(road_,s0+q,l);V.append(p+[0,0,.075]);uv.append((l/w+.5,q/h+.5))
        i=np.arange(len(V)).reshape(-1,5);f=np.concatenate([np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[1:,:-1]],-1).reshape(-1,3)]);s.r.add(s.r.mesh(np.array(V),f,(1,1,1),np.tile([0,0,1.],(len(V),1)),np.array(uv)),2,tex=t)
    def signs(s):
        r=s.r;G=lin((8,96,62));B=lin((20,70,150));Wh=lin((248,246,238));P=np.array((.32,.33,.35))
        def gantry(s0,lines,w,h,bg,z=5.6,side=0,sizes=None,span=True,gap=.25,pad=.09):
            p,a,_=on('setup',s0,side);pp=[]
            for q in(-1,1):
                x=q*(w/2+.4) if span else q*w*.32
                pp.append((*tube([(x,.25,-1.5),(x,.25,z+h+.3)],.17,12),P))
            for zz in(z+h*.25,z+h*.8):pp.append((*tube([(-w/2-.4,.25,zz),(w/2+.4,.25,zz)],.1,8),P))
            pp.append((*boxm((0,.08,z+h/2),(w+.08,.1,h+.08)),P*.8))
            s.last=[r.add(flatmesh(r,pp),6,T(*p,a))];t=r.tex(label(lines,2048,int(2048*h/w),Wh,bg,edge=Wh,sizes=sizes,gap=gap,pad=pad));s.last.append(r.add(quad(r,w,h),3,T(*(p+[0,0,z+h/2]),a),t));return p,a
        s.g1=S['setup'][-1]-150;s.g2=s.g1+45;s.g3=s.g1+100
        gantry(s.g1,['START','FREE'],9.4,6.2,G);gantry(s.g2,['mailinfra.co'],10.4,3.4,B,z=6.2)
        p,a=gantry(s.g3,['Start free','mailinfra.co'],10.4,5.3,G,z=9.6,sizes=[.95,1.1],gap=.42,pad=.07)
        t=r.tex(label(['Pay only','when it works'],2048,int(2048*4.7/10.4),Wh,B,edge=Wh,sizes=[1.,1.],gap=.42,pad=.085))
        s.pn=[(dict(quad(r,10.4,4.7)),3,t,-.16),(flatmesh(r,[(*boxm((0,0,0),(10.5,.1,4.8)),P*.8)]),6,None,.0)];s.pp=(p,a)
    def panel(s,sw):
        """the lower board hangs from the upper one and swings down into place"""
        p,a=s.pp;H=T(*(p+[0,0,9.5]),a)@T(rx=sw);return [dict(m,keep=1,kind=k,M=H@T(0,o-.05,-2.4),tex=t) for m,k,t,o in s.pn]
    def cast(s,kind,road_,sv,lat,brake=0,blink=0,head=.8,tint=(1,1,1),load=True,steer=0,bump=0,yaw=0):
        p,a,q=on(road_,sv,lat);M=T(p[0],p[1],p[2]+.03+bump,a+yaw,1,q);o=[]
        for g,m,k in s.van[kind]:
            if g in('mail','strap') and not load:continue
            e=dict(head=head*3,tail=.5+brake*4,blinkL=blink*5+.15,blinkR=.15).get(g,0);o.append(dict(m,kind=k,M=M,tex=None,em=e,tint=tint if g=='body' else (1,1,1)))
        W,zz=(2.15,1.52) if kind=='big' else (1.72,1.02);dq=s.dq if kind=='big' else s.dq2
        for sx in(-1,1):o.append(dict(dq,kind=2,M=M@T(sx*(W/2+.012),-.9 if kind=='big' else -.55,zz,sx*np.pi/2),tex=s.dec[kind]))
        L_=6.2 if kind=='big' else 4.0;o.append(dict(s.rd if kind=='big' else s.rd2,kind=2,M=M@T(0,-L_/2-.03,1.62 if kind=='big' else .93),tex=s.dec[kind+'r'] if tint==(1,1,1) else s.wd[tint]))
        if tint!=(1,1,1):
            for q in o[-3:-1]:q['tex']=s.wd[tint]
        return o
    def mail(s,p,rz,rx,ry,k=1,tex=None): return dict(s.eq,kind=3,M=T(*p,rz,k,rx,ry),tex=tex or s.env)

    def ribbon(s,road_,lat=0):
        n=np.arange(FORK-60,S[road_][-1]-1,1.);V=[];uv=[]
        for q in n:
            for l in(-1.05,1.05):V.append(on(road_,q,lat+l)[0]+[0,0,.10]);uv.append((l,q))
        i=np.arange(len(n)-1)*2;fc=np.vstack([np.stack([i,i+1,i+3],1),np.stack([i,i+3,i+2],1)]);return s.r.mesh(np.array(V),fc,(1,1,1),np.tile([0,0,1.],(len(V),1)),np.array(uv))
    def route(s,which,a,b,t,k=1.):
        if not hasattr(s,'rb'):s.rb={q:s.ribbon(q) for q in('today','setup')}
        return dict(s.rb[which],kind=10,M=np.eye(4),tex=None,em=t,tint=(1.,.10,.04) if which=='today' else (.03,.30,1.),rt=(a,b,1.5*k,0))
    def quads(s,P,R,k,tex,w=.62,h=.42):
        """many loose letters in one mesh"""
        c=np.array([[-w/2,0,-h/2],[w/2,0,-h/2],[w/2,0,h/2],[-w/2,0,h/2]])[None]*np.reshape(k,(-1,1,1));V=np.einsum('nij,nkj->nki',R,np.broadcast_to(c,(len(P),4,3)))+P[:,None]
        n=np.einsum('nij,j->ni',R,np.array([0,-1.,0]));i=np.arange(len(P))[:,None]*4;f=np.concatenate([i+[0,1,2],i+[0,2,3]]);return dict(s.r.mesh(V.reshape(-1,3),f,(1,1,1),np.repeat(n,4,0),np.tile([[0,0],[1,0],[1,1],[0,1.]],(len(P),1))),kind=3,M=np.eye(4),tex=tex)
    def flying(s,src,t,n=120,seed=0,t0=0,rate=40,vel=(0,4,3),spread=2.2,wind=(0,0,0),k=1.,tex=None,wob=1):
        """letters let go one after the other from src(time), fall with drag, flutter, and lie where they land"""
        g=np.random.default_rng(seed);b=t0+np.arange(n)/rate;age=t-b;m=age>0
        if not m.any():return []
        V0=np.array(vel)+g.normal(0,spread,(n,3));ph=g.uniform(0,6.28,(n,3));om=g.uniform(2,7,(n,3))*g.choice([-1,1],(n,3))*wob;p0=np.array([src(x) for x in b])+g.normal(0,.35,(n,3));dr=.9
        def pos(a):
            a=a[:,None];return p0+(V0-np.array(wind))*(1-np.exp(-dr*a))/dr+np.array(wind)*a+np.array([0,0,-1.])*2.6*(a-(1-np.exp(-1.6*a))/1.6)*1.5
        a=np.maximum(age,0);P=pos(a);gz=D.height(P[:,0],P[:,1])+.16
        # time of landing by bisection
        lo=np.zeros(n);hi=a.copy();dn=P[:,2]<gz
        for _ in range(14):
            md=(lo+hi)/2;q=pos(md);u=q[:,2]<D.height(q[:,0],q[:,1])+.16;hi=np.where(u,md,hi);lo=np.where(u,lo,md)
        a2=np.where(dn,hi,a);P=pos(a2);P[:,2]=np.where(dn,np.maximum(P[:,2],gz),P[:,2]);A=ph+om*np.minimum(a2,9)[:,None]
        flat=np.where(dn,np.clip((a-hi)*7,0,1),0)[:,None];A=A*(1-flat)+np.stack([ph[:,0],0*a-np.pi/2+(ph[:,1]-3.1)*.05,(ph[:,2]-3.1)*.05],1)*flat
        cz,sz,cx,sx,cy,sy=np.cos(A[:,0]),np.sin(A[:,0]),np.cos(A[:,1]),np.sin(A[:,1]),np.cos(A[:,2]),np.sin(A[:,2]);O=0*cz;I=O+1
        Rz=np.stack([cz,-sz,O,sz,cz,O,O,O,I],1).reshape(-1,3,3);Rx=np.stack([I,O,O,O,cx,-sx,O,sx,cx],1).reshape(-1,3,3);Ry=np.stack([cy,O,sy,O,I,O,-sy,O,cy],1).reshape(-1,3,3);R_=Rz@Rx@Ry
        return [s.quads(P[m],R_[m],k*g.uniform(.85,1.15,n)[m],tex or s.env)]
    def dust(s,src,t,cam,n=26,rate=16,size=1.,life=1.8,dens=.35,t0=-3,seed=0):
        g=np.random.default_rng(seed);N0=int(max(0,(t-t0)*rate));r=nrm(np.cross(np.subtract(cam['to'],cam['at']),[0,0,1.]));u=np.cross(r,nrm(np.subtract(cam['to'],cam['at']).astype(float)));V=[];UV=[];C=[]
        L=[]
        for i in range(max(0,N0-n),N0+1):
            b=t0+i/rate;a=t-b
            if a<0 or a>life:continue
            gg=np.random.default_rng(i*7+seed);p=src(b)+gg.normal(0,.35,3)*[1,1,.2]+np.array([gg.normal(0,.5),gg.normal(0,.5),.55+.4*gg.random()])*a;sz=size*(.45+1.5*a/life)*(.8+.5*gg.random());L.append((p,sz,dens*np.sin(np.pi*min(1,(a/life)**.5))**1.0*(1-a/life)))
        L=[(p,z_,d*min(1,max(0,(N(p-cam['at'])-z_-3)/7))) for p,z_,d in L];L=[q for q in L if q[2]>.004];L.sort(key=lambda q:-N(q[0]-cam['at']))
        for p,sz,d in L:V+=[p-r*sz-u*sz,p+r*sz-u*sz,p+r*sz+u*sz,p-r*sz+u*sz];UV+=[[0,0],[1,0],[1,1],[0,1]];C+=[[d,d,d]]*4
        if not V:return []
        i=np.arange(len(L))[:,None]*4;f=np.stack([i+[0,1,2],i+[0,2,3]],1).reshape(-1,3);return [dict(s.r.mesh(np.array(V),f,np.array(C),np.tile([0,0,1.],(len(V),1)),np.array(UV)),kind=11,M=np.eye(4),tex=None,em=.5)]
