"""film B: every shot is a function of film time"""
from film import *
END=S['today'][-1];OFF=.2
def P(road,s,lat=0,h=0):return on(road,s,lat)[0]+np.array([0,0,h])
def mix(a,b,k):return {q:(np.array(a[q],float)*(1-k)+np.array(b[q],float)*k if np.ndim(a[q]) else a[q]*(1-k)+b[q]*k) for q in a}
NOON=dict(sun=(-.62,-.45,.52),sunc=(3.6,2.75,1.9),sky=(.42,.55,.78),skyt=(.1,.26,.6),hz=(.78,.68,.60),fog=.0011,ev=.62,dusk=0.,sr=70)
DUSK=dict(NOON,sun=(-.80,.10,.13),sunc=(1.5,.62,.28),sky=(.30,.29,.46),hz=(.58,.35,.32),fog=.0010,ev=1.05,dusk=1.)
MORN=dict(NOON,sun=(-.75,-.50,.36),sunc=(3.9,2.7,1.6),sky=(.40,.52,.76),hz=(.90,.72,.56),fog=.0013)
GOLD=dict(NOON,sun=(-.62,-.66,.34),sunc=(4.1,2.75,1.5),sky=(.40,.50,.72),hz=(.95,.72,.50),fog=.0012)
def K(t,ks):return key(ks,t)
def cam(t,at,to,fov,**k):
    c=dict(at=K(t,at),to=K(t,to),fov=float(K(t,fov)) if isinstance(fov,list) else fov);sh=k.pop('shake',0)
    if sh:c['at']=c['at']+sh*np.array([np.sin(t*23)+np.sin(t*37.7),0,np.sin(t*29.3)+np.sin(t*41.9)])*.5
    c.update(k);return c
class Shots(Film):
    TL=[('s1',0,2.62),('s2',2.62,5.36),('s3',5.36,7.36),('s4a',7.36,8.72),('s4b',8.72,10.12),('s5',10.12,12.42),('s6',12.42,16.12),('s8',16.12,18.62),('s9',18.62,20.42),('s10',20.42,23.1),('s11a',23.1,24.32),('s11b',24.32,25.9),('s11c',25.9,28.6)]
    # 1: racing for the fork
    def s1(s,t):
        sv=FORK+K(t,[(0,-23.5),(2.62,-.5)]);lat=K(t,[(0,.72),(1.5,.05),(2.62,-.1)]);c=cam(t,[(0,(-.75,-36.6,.8)),(1.2,(-1.5,-29,1.0)),(2.62,(-2.4,-19.5,1.5))],[(0,(-.9,10,5.2)),(1.2,(-1.6,14,5.6)),(2.62,(-.6,22,6.4))],[(0,53),(1.4,54),(2.62,52)],shake=.02,ap=.02,focus=[14])
        c['focus']=14.
        lat=float(lat);top=lambda x:P('today',FORK+K(x,[(-1,-33),(0,-23.5),(2.62,-.5)]),K(x,[(0,.72),(1.5,.05),(2.62,-.1)]),3.9);wh=lambda x:P('today',FORK+K(x,[(-3,-54),(0,-23.5),(2.62,-.5)])-3,K(x,[(0,.72),(1.5,.05),(2.62,-.1)])+(1 if int(x*20)%2 else -1),.15)
        return c,NOON,s.cast('big','today',sv,lat,bump=.02*np.sin(t*31),head=.3)+s.flying(top,t,46,1,-.7,16,(0,1,2.5),1.5,(0,-3,0))+s.dust(wh,t,c,34,16,1.1,1.6,.30)
    # 2: the fork from above, the light tries both arms
    def s2(s,t):
        u=t-2.62;c=cam(u,[(0,(-3,-23,13)),(1.0,(-1,-30,34)),(2.74,(2,-33,42))],[(0,(-4,22,5)),(1.0,(1.2,22,3)),(2.74,(1.5,21,2))],[(0,56),(1.,53),(2.74,52)])
        red=K(u,[(0,-8),(.15,-8),(.95,95),(1.2,95),(1.5,-8),(2.0,-8),(2.45,95),(2.74,95)]);blue=K(u,[(0,-8),(1.0,-8),(1.95,110),(2.74,125)])
        sv=FORK+K(u,[(0,-9),(.9,-6),(2.74,-5)]);e=s.cast('big','today',sv,1.0,brake=1)
        if red>-7:e.append(s.route('today',FORK-8,FORK+red,t))
        if blue>-7:e.append(s.route('setup',FORK-8,FORK+blue,t))
        return c,dict(NOON,sr=80),e
    # 3: it waits, then turns the wrong way
    def s3(s,t):
        u=t-5.36;sv=FORK+K(u,[(0,-7.5),(.35,-5.6),(1.15,-5.2),(1.42,-3.8),(2.0,9)]);yaw=K(u,[(0,0),(1.15,0),(1.5,.10),(2,.06)]);bl=float((u*2.6)%1<.55)
        c=cam(u,[(0,(3.3,5.4,.6)),(1.15,(2.9,4.6,.6)),(2.0,(2.6,5.2,.8))],[(0,(.6,-3,1.75)),(1.15,(.4,-3,1.8)),(1.5,(-.6,-1.5,1.8)),(2.0,(-3.2,6,1.7))],[(0,58),(2.0,64)],shake=.006,ap=.025,focus=7)
        wh=lambda x:P('today',FORK+K(x,[(1.15,-5.2),(1.42,-3.8),(2.0,9)])-2.2,.4+(1 if int(x*40)%2 else -1),.2)
        return c,NOON,s.cast('big','today',sv,.6,blink=bl,brake=0,yaw=yaw,head=1)+(s.dust(wh,u,c,34,30,.9,1.2,.5,t0=1.15)+[s.route('today',FORK-30,FORK+K(u,[(0,-30),(1.0,-30),(1.4,60),(2,60)]),t)] if u>1.0 else [])
    # 4: flat out into the canyon
    def s4a(s,t):
        u=t-7.36;f=lambda x:FORK+K(x,[(-1,150),(0,200),(1.36,268)]);sv=f(u);b=lambda q,l,h:P('today',sv+q,l,h)
        c=dict(at=b(K(u,[(0,17),(1.36,9)]),K(u,[(0,4.6),(1.36,5.0)]),K(u,[(0,1.5),(1.36,2.4)])),to=b(-6,K(u,[(0,-2.),(1.36,-1.4)]),3.),fov=62,ap=.02,focus=14);c['at']=c['at']+.02*np.array([np.sin(u*47),0,np.sin(u*39)])
        return c,dict(mix(NOON,DUSK,.35),sr=60),s.cast('big','today',sv,-1.2,head=1,bump=.03*np.sin(u*40))+[s.route('today',FORK,END-40,t,.8)]+s.flying(lambda x:P('today',f(x),-1.2,4.1),u,90,3,-.9,42,(0,34,3),2.6,(0,8,0))+s.dust(lambda x:P('today',f(x)-3,-1.2+(1 if int(x*30)%2 else -1),.2),u,c,40,26,1.6,1.5,.42)
    def s4b(s,t):
        u=t-8.72;f=lambda x:END+K(x,[(-1,-140),(0,-74),(.62,-46),(1.0,-41),(1.4,-41)]);c=dict(at=P('today',END-K(u,[(0,84),(1.4,66)]),-1.2,K(u,[(0,6.0),(1.4,7.4)])),to=P('today',END+6,.2,K(u,[(0,6.2),(1.4,6.8)])),fov=50,ap=.03,focus=50);k=np.exp(-max(0,u-.38)*5)*(u>.38);c['at']=c['at']+.12*k*np.array([np.sin(u*70),0,np.sin(u*83)])
        return c,dict(mix(NOON,DUSK,K(u,[(0,.5),(1.4,.7)])),sr=75),s.cast('big','today',f(u),1.5,brake=float(u>.2),rx=0) if 0 else s.cast('big','today',f(u),1.5,brake=float(u>.2))+[s.route('today',FORK,END-36,t,.8)]+s.flying(lambda x:P('today',f(x),1.5,4.2),u,130,5,.1,150,(0,24,6),3.4)+s.dust(lambda x:P('today',f(x)-2,1.5+(1.1 if int(x*36)%2 else -1.1),.2),u,c,44,30,1.7,1.7,.45)
    # 5: the invoice lands
    def s5(s,t):
        u=t-10.12;g=P('today',END-46,-3.0,0);z=g[2]
        hit=.52;q=min(1,u/hit);x0=np.array([.25,1.9,1.05]);
        c=dict(at=g+K(u,[(0,(.1,-3.1,1.35)),(2.3,(.05,-2.6,1.05))]),to=g+np.array([.25,1.5,.95]),fov=60,ap=.035,focus=3.7)
        h=4.2*(1-q*q)+.93+.05*np.exp(-max(0,u-hit)*7)*np.sin(max(0,u-hit)*30)
        spin=(1-q)*3.4;e=[s.mail(g+np.array([.12,.15,h]),.05+spin*.5,-.30+spin,-.06+.05*np.exp(-max(0,u-hit)*6)*np.sin(max(0,u-hit)*26)*(u>hit),2.25,s.inv)]
        if not hasattr(s,'pile'):
            r=np.random.default_rng(4);n=170;xx=r.normal(0,1.15,n);yy=r.normal(.95,.75,n);zz=.05+.75*np.exp(-(xx**2/1.3+(yy-.95)**2/.8))*r.random(n)**.4;pp=np.stack([xx,yy,zz],1);keep=~((np.abs(xx)<.95)&(yy<.55));pp=pp[keep];n=len(pp);Rz=[T(0,0,0,r.uniform(0,6.28),1,-np.pi/2+r.normal(0,.28),r.normal(0,.28))[:3,:3] for _ in range(n)];s.pile=s.quads(pp+g,np.array(Rz),np.full(n,1.15),s.env)
        e.append(s.pile);e+=s.flying(lambda x:g+np.array([np.sin(x*9)*3.2,7+np.cos(x*5)*1.8,8.5]),u,60,9,-1.6,14,(0,0,-1),.7)
        for th,x,y,zz,rz in((1.12,-.17,-.52,.26,.16),(1.62,.38,-.74,.24,-.20)):
            if u>th-.5:
                w=min(1,(u-th+.5)/.5);st=np.exp(-max(0,u-th)*8)*np.sin(max(0,u-th)*28)*(u>th);e.append(s.mail(g+np.array([x,y,zz+3.4*(1-w*w)+.03*st]),rz+(1-w)*2.6,-1.02+(1-w)*3+.07*st,.05*st,.95,s.inv))
        return c,dict(mix(NOON,DUSK,.72),sr=16,ev=1.12),e+s.cast('big','today',END-41,1.5,brake=1)
    # 6 and 7: the end, and back again. One flight.
    def s6(s,t):
        u=t-12.42;T0=1.02;v=END-41 if u<T0 else FORK+K(u,[(T0,END-41-FORK),(T0+.35,END-49-FORK),(T0+1.25,120),(T0+2.1,-9),(3.7,-14)])
        ba,h,la=K(u,[(0,34),(T0,30),(T0+.6,24),(T0+1.4,20),(3.7,26)]),K(u,[(0,25),(T0,23),(T0+.6,10),(T0+1.2,5),(T0+1.75,4.7),(T0+2.1,13),(3.7,31)]),K(u,[(0,-4),(T0,-3),(T0+1.2,1.5),(3.7,0)])
        fw=K(u,[(0,42),(T0,42),(T0+.6,40),(T0+1.4,50),(3.7,38)]);th=K(u,[(0,1.),(T0,1.5),(T0+.6,4),(3.7,3)])
        c=dict(at=P('today',v-ba,la)*[1,1,0]+[0,0,h],to=P('today',v+fw,K(u,[(0,0),(T0+1.55,0),(T0+1.95,5),(3.7,5.5)]))*[1,1,0]+[0,0,th],fov=K(u,[(0,46),(T0,45),(T0+.9,66),(3.7,54)]))
        L=mix(NOON,DUSK,K(u,[(0,.85),(T0,.95),(T0+.4,.9),(T0+1.7,0),(3.7,0)]));L['sr']=85
        L['sun']=nrm(K(u,[(0,DUSK['sun']),(T0+.3,DUSK['sun']),(T0+.9,(-.62,-.2,.5)),(T0+1.5,(.05,-.45,.9)),(T0+2.2,NOON['sun']),(3.7,NOON['sun'])]).astype(float))
        # letters run backwards into the van
        w=2.2-0*u if u<T0 else 2.2-(u-T0)*2.4
        e=s.cast('big','today',v,1.5 if u<T0 else 1.5-.5*min(1,u-T0),brake=0,head=.3)
        e[-1]['kind']=2
        for q in e:
            if q['kind']==7 and u>T0 and u<T0+2.1:q['em']=max(q['em'],1.2)
        src=lambda x:P('today',END+K(x,[(0,-74),(.62,-46),(1.0,-41),(1.4,-41)]),1.5,4.2)
        if w>.1:e+=s.flying(src,w,130,5,.1,150,(0,24,6),3.4)
        rd=K(u,[(0,END-43-FORK),(T0,END-43-FORK),(T0+.35,END-52-FORK),(T0+1.25,116),(T0+2.0,-12),(3.7,-14)])
        if rd>-10:e.append(s.route('today',FORK-10,FORK+rd,-t*1.5,1.1))
        if T0<u<T0+2:e+=s.dust(lambda x:P('today',float(np.interp(x,[0,5],[v+2,v+2]))+(x*37%9),1.2+np.sin(x*50),.3),u,c,20,30,1.6,.6,.25,t0=T0-1)
        return c,L,e
    # 8: three small vans take the other arm, the company van stays
    def s8(s,t):
        u=t-16.12;c=cam(u,[(0,P('setup',FORK+80,-1.2,1.0)),(2.5,P('setup',FORK+77,-2.8,2.2))],[(0,P('setup',FORK+40,-.6,5.6)),(2.5,P('setup',FORK+40,.6,5.8))],[(0,44),(2.5,43)],ap=.03,focus=30)
        e=s.cast('big','setup',FORK+27,-7.6,head=.0,load=False)
        for q,tn in ((0,(.012,.10,.42)),(12,(.80,.40,.02)),(24,(.012,.22,.19))):e+=s.cast('small','setup',FORK+K(u,[(0,31),(2.5,56)])-q,1.7,tint=tn,head=.7)
        e.append(s.route('setup',FORK-60,FORK+K(u,[(0,20),(.9,95),(2.5,120)]),t,.8));return c,dict(MORN,sun=(.62,.50,.46)),e
    # 9: slow
    def s9(s,t):
        u=t-18.62;f0=s.slow;c=cam(u,[(0,P('setup',f0-13,1.6,3.4)),(1.8,P('setup',f0-12.5,-.6,9.4))],[(0,P('setup',f0+8,2.3,.2)),(1.8,P('setup',f0+9,2.1,.4))],56);e=[]
        for q,tn in((0,(.012,.10,.42)),(11,(.012,.22,.19))):e+=s.cast('small','setup',f0+K(u,[(0,6.5),(1.8,15)])+q,0.2,tint=tn)
        e.append(s.route('setup',f0+6,f0+90,t*.5,.8));return c,dict(MORN,sr=45),e
    # 10: over the crest, a letter comes back
    def s10(s,t):
        u=t-20.42;b0=S['setup'][-1]-262;f=lambda x:b0+K(x,[(0,0),(2.7,15)]);c=cam(u,[(0,P('setup',b0-10,-2.4,4.6)),(2.68,P('setup',b0-2,-2.4,4.2))],[(0,P('setup',b0+60,-1,1.5)),(2.68,P('setup',b0+66,-3,2.2))],[(0,54),(2.68,50)],ap=.03,focus=float(K(u,[(0,16),(1.2,16),(1.7,4.2),(2.7,3.6)])))
        d=nrm(c['to']-c['at']);r=nrm(np.cross(d,[0,0,1.]));up=np.cross(r,d);far=P('setup',b0+120,-10,14);k=K(u,[(0,0),(.35,.12),(1.72,1),(2.7,1.0)]);dist=float(K(u,[(0,120),(1.72,3.55),(2.7,3.15)]));wv=(1-k)
        p=c['at']+d*dist+r*(wv*(3.5*np.sin(u*3)+4))+up*(.42+wv*(6+1.5*np.sin(u*4))+.03*np.sin(u*5));yaw=np.arctan2(-d[0],d[1]);e=[s.mail(p,yaw+wv*np.sin(u*6)*1.2+.05*np.sin(u*3),np.arcsin(d[2])+wv*np.sin(u*7+1)*.9,wv*np.sin(u*5)*.7+.05*np.sin(u*4),2.55,s.rep)]
        e+=s.cast('small','setup',f(u)+9,1.6,tint=(.012,.10,.42))+s.cast('small','setup',f(u)+22,1.6,tint=(.012,.22,.19));e.append(s.route('setup',b0-40,b0+230,t,.7));return c,GOLD,e
    # 11: the offer in the language of the road
    def trail(s,g,u,sp,t,qs=(0,12,24)):
        e=[]
        for q,tn in zip(qs,((.012,.10,.42),(.012,.22,.19),(.80,.40,.02))):e+=s.cast('small','setup',g+u*sp+q,1.7,tint=tn)
        return e
    def s11a(s,t):
        u=t-23.1;g=s.g1;c=dict(at=P('setup',g-K(u,[(0,27),(1.22,16.5)]),-1.0,K(u,[(0,1.2),(1.22,1.5)])),to=P('setup',g+6,-.1,K(u,[(0,6.9),(1.22,8.2)])),fov=57,ap=.02,focus=24);return c,GOLD,s.trail(g-13,u,7,t,(0,14))
    def s11b(s,t):
        u=t-24.32;g=s.g2;c=dict(at=P('setup',g-K(u,[(0,17),(1.58,19)]),K(u,[(0,-8.6),(1.58,-4.6)]),K(u,[(0,.9),(1.58,1.5)])),to=P('setup',g+2,K(u,[(0,-.5),(1.58,0)]),K(u,[(0,7.0),(1.58,7.0)])),fov=54,ap=.02,focus=22);return c,GOLD,s.trail(g-15,u,13,t,(0,14))+[s.route('setup',g-60,g+80,t,.7)]
    def s11c(s,t):
        u=t-25.9;g=s.g3;c=dict(at=P('setup',g-K(u,[(0,37),(2.7,26.5)]),K(u,[(0,-3),(2.7,-1.6)]),K(u,[(0,3.6),(2.7,1.8)])),to=P('setup',g+4,K(u,[(0,-.3),(2.7,0)]),K(u,[(0,7.6),(2.7,7.9)])),fov=43,ap=.02,focus=32);s.swing=(1-min(1,max(0,(u-.12)/.42))**2)*2.9-.16*np.exp(-max(0,u-.54)*5)*np.sin(max(0,u-.54)*17)*(u>.54);return c,GOLD,s.trail(g-13,u,6,t,(0,13,26))+s.flying(lambda x:P('setup',g+30,0,18)+[np.sin(x*3)*14,0,2],u,26,12,-3,6,(0,-2,1),2,(0,-2,1.2),1.2,s.rep)+[s.route('setup',g-60,g+80,t,.7)]+s.panel(s.swing)
    def frame(s,i,n=12):
        t=i/30.
        nm=[q for q in s.TL if q[1]<=t+1e-6][-1];fn=getattr(s,nm[0]);T1=nm[2]-1e-4;hold={}
        def at(k):
            q=min(t+k*.5/30,T1);
            if q not in hold:hold[q]=fn(q)
            return hold[q]
        c,L,_=at(0.)
        for q in s.arch['today']:q['off']=nm[0]=='s8'
        for q in s.arch['setup']:q['off']=nm[0]=='s1'
        s.arch['today'][1]['off']=True;s.arch['setup'][1 if nm[0]!='s8' else 2]['off']=True  # only the side that is looked at
        for q in s.last:q['off']=nm[0]=='s11b'
        for q in s.spam:q['off']=nm[0]=='s1'
        im=s.r.render(lambda k:at(k)[0],L,lambda k:at(k)[2],n=n)
        for v in hold.values():s.r.free([m for m in v[2] if m['kind'] in(3,11) and not m.get('keep') and 'own' in m and m['a'] not in(s.eq['a'],getattr(s,'pile',s.eq)['a'])])
        return im
if __name__=='__main__' and sys.argv[1]!='anim':
    # usage: shots.py out.png scale n t t t ...
    out,W,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=Shots(W,W*16//9);ims=[];t0=time.time()
    for t in map(float,sys.argv[4:]):
        im=f.frame(round(t*30),n).copy();cv2.putText(im,f'{t:.2f}',(6,22),0,.6,(255,255,255),2) if W<700 else 0;ims.append(im)
    print('per frame',(time.time()-t0)/len(ims));c=min(len(ims),7);ims+=[ims[0]*0]*(-len(ims)%c);cv2.imwrite(out,np.vstack([np.hstack(ims[i:i+c]) for i in range(0,len(ims),c)]))

elif __name__=='__main__':
    # shots.py anim outdir k m step : small moving preview
    import os
    o,k,m,st=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]);os.makedirs(o,exist_ok=True);f=Shots(270,480)
    for i in [q for q in range(0,858,st) if not os.path.exists(f'{o}/{q:04d}.png')][k::m]:cv2.imwrite(f'{o}/{i:04d}.png',f.frame(i,4))
