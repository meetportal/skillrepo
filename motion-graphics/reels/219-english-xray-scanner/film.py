"""The film: which second shows what. T() are seconds of the spoken word."""
import json, math, os, numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); ID=os.path.basename(HERE); ROOT=os.path.dirname(os.path.dirname(HERE))
FPS=30; AT=.12; WORDS=json.load(open(f'{ROOT}/studio/public/vo/{ID}/words.json'))
def T(text,n=0,end=False):
    k=[w for w in WORDS if w['text'].strip('.,?').lower()==text.lower()][n]; return k['end' if end else 'start']+AT
TR=6.4
def ease(x): x=min(1,max(0,x)); return x*x*x*(x*(6*x-15)+10)
def soft(x): x=min(1,max(0,x)); return x*x*(3-2*x)
def out(x,p=3): x=min(1,max(0,x)); return 1-(1-x)**p
def mix(a,b,k): return tuple(p+(q-p)*k for p,q in zip(a,b))
def path(keys,t,smooth=True):
    """keys: (t, eye, look, fov[, roll]); eased between keys by a monotone spline"""
    ts=[k[0] for k in keys]; t=min(max(t,ts[0]),ts[-1]); V=np.array([[*k[1],*k[2],k[3],(k[4] if len(k)>4 else 0)] for k in keys],float)
    if len(keys)==2: return unpack(V[0]+(V[1]-V[0])*(ease((t-ts[0])/(ts[1]-ts[0])) if smooth else (t-ts[0])/(ts[1]-ts[0])))
    from scipy.interpolate import PchipInterpolator
    return unpack(PchipInterpolator(ts,V)(t))
def unpack(v): return tuple(v[:3]),tuple(v[3:6]),float(v[6]),float(v[7])
DUR=28.9; NF=int(round(DUR*FPS))
FREEZE=T('It')+.02
# where the locomotive's middle is when the world stands still
XF=-6.35
SHOTS=[]
def shot(name,t0,kind,**k): SHOTS.append(dict(name=name,t0=t0,kind=kind,**k))
shot('chase',0,'real',keys=6)
shot('gap',FREEZE,'real',keys=5)
shot('hello',T('Nice')-.10,'real',keys=5)
shot('front',T('Now')-.06,'split',keys=2)
shot('orbit',T('behind')+.02,'xray')
shot('train',T('All')-.08,'xray')
shot('domain',T('from')-.04,'xray')
shot('crash',T("That's")-.05,'xray')
shot('rewind',T('So')-.04,'real',keys=[0,3,6,7,8,9,10,11,12,13,14,15,16,17,18,19,21,23,25,32,40,48])
shot('split',T('Give')-.06,'real',keys=[0,8,17,21,25,28,31,34,37,42,51,59])
shot('warm',T('Warm')-.06,'xray')
shot('leave',T('Let')-.05,'real',keys=6)
shot('inbox',T('Inbox')-.16,'real',keys=5)
shot('clean',T('And')-.08,'xray')
shot('offer',T('Start')-.10,'offer',keys=[0,75,92,104,116,128,141])
for a,b in zip(SHOTS,SHOTS[1:]+[dict(t0=DUR)]): a['t0']=round(a['t0']*FPS)/FPS; b['t0']=round(b['t0']*FPS)/FPS; a['t1']=b['t0']
if __name__=='__main__':
    for s in SHOTS: print(f"{s['name']:8}{s['kind']:6}{s['t0']:7.2f}{s['t1']:7.2f}{s['t1']-s['t0']:6.2f}  {(s['t1']-s['t0'])/DUR*100:4.0f}%")
    r=sum(s['t1']-s['t0'] for s in SHOTS if s['kind']=='real'); print('real',r*30,'frames',NF)

# ---------- what the world does and where the camera is ----------
def crash_state(k):
    """k 0..1: the train that did not stop. Wagons climb, turn and fall; returns pose arguments"""
    push=out(k/.45,2.2); x=XF+3.45*push                          # the nose reaches the letters
    a=soft((k-.10)/.62); b=soft((k-.22)/.70); c=soft((k-.30)/.7)
    ws=[(3.4*a+3.35*push,-1.0*a,3.7*a, -.22*a,-.62*a,.16*a),(4.6*b+3.2*push,1.5*b,1.4*b,.62*b,.30*b,-.10*b),(4.4*c+3.0*push,-1.7*c,.25*c,-.55*c,-.05*c,.22*c)]
    return dict(x=x,wx=XF,ws=ws,run=0,crash=k)
def state(name,t,s=None):
    """(pose arguments, (eye, look, fov, roll), extras)"""
    if s is None: s=next(q for q in SHOTS if q['name']==name)
    k=(t-s['t0'])/(s['t1']-s['t0']); e=ease(k); u=t-s['t0']
    if name=='chase':
        rest=max(0,FREEZE-t); x=XF-5.6*rest; q=min(1,t/2.4)
        return dict(x=x),((x-6.4-1.0*q,1.25-.5*q,8.4-.5*q),(x+9.0-2.0*q,.1,.9+.9*q),38+11*q,0),{}
    if name=='gap':
        a=-.30+.36*ease(k*.92+.04); r=7.6-.5*k; c=(-1.75,0,2.30)
        return dict(x=XF),((c[0]+r*math.sin(a),c[1]-r*math.cos(a),.75+.5*k),c,49,-2.5+2*k),{}
    if name=='hello':
        q=ease(k*.9+.05); return dict(x=XF),((XF-3.6+3.1*q,-6.9-.2*q,1.55+.8*q),(XF-1.10+.30*q,-1.4,2.55),50,0),{}
    if name=='front':
        return dict(x=XF),((XF+13.2-0.5*soft(k),0,2.72),(XF,0,2.62),24,0),dict(scan=soft(u/.60))
    if name=='orbit':
        # from straight in front, where all hangs behind one face, round to the side: the pile comes apart
        w1=XF-GAP_; w2=w1-GAP_; f0=T('Invoices'); f1=T('Support')
        K=[(s['t0'],(XF+12.7,0,2.72),(XF,0,2.62),24,0),(s['t0']+.48,(XF+4.6,-8.0,3.5),(XF-2.6,0,2.6),31,0),(f0+.20,(w1+4.6,-12.6,3.9),(w1+.1,0,2.55),36.5,0),(f1-.42,(w1+1.2,-12.4,3.1),(w1-.1,0,2.60),35,0),(f1+.04,(w2+1.2,-12.4,2.9),(w2+.05,0,2.55),35.5,0),(s['t1'],(w2-1.0,-11.8,2.6),(w2-.0,0,2.60),35.5,0)]
        return dict(x=XF),path(K,t),{}
    if name=='train':
        K=[(s['t0'],(-20.5,-1.6,33),(-19.0,0,0),35.5,86),(s['t1'],(-17.5,-2.6,31),(-18.2,0,0),35.5,80)]
        return dict(x=XF),path(K,t,False),dict(glow=(1.0,(1.25,.035,.015),('rod',),5.))
    if name=='domain':
        # through the couplings, along the one steel bar everything hangs on
        K=[(s['t0'],(XF-26.5,-.55,2.1),(XF-14,-.05,1.5),62,0),(s['t0']+.86,(XF-9.0,-5.6,1.75),(XF-4.6,-1.4,1.45),50,0),(s['t0']+1.22,(XF-6.0,-6.5,1.62),(XF-4.45,-1.6,1.50),46.5,0),(s['t1'],(XF-4.7,-6.4,1.50),(XF-4.42,-1.6,1.50),45,0)]
        return dict(x=XF),path(K,t),dict(glow=(1.0,(1.25,.035,.015),('rod','tagw'),3.))
    if name=='crash':
        kk=soft(min(1,max(0,(u-.10)/1.75))); kk=.12*kk+.88*kk
        K=[(s['t0'],(1.5,-12.8,3.6),(-4.6,0,3.3),47,0),(s['t1'],(-1.0,-14.2,2.4),(-6.9,0,4.2),50,-4)]
        return crash_state(kk),path(K,t,False),dict(alarm=1.)
    if name=='rewind':
        kk=1-ease(u/.75); x=XF
        if kk<=0: x=XF
        st=crash_state(kk) if kk>.002 else dict(x=XF)
        back=max(0,u-.62); d=11.5*(back/1.0)**1.6*.62; 
        if st.get('ws') is None: st=dict(x=XF-d)
        K=[(s['t0'],(-12.5,-8.5,25),(-9.2,.8,0),42,9),(s['t1'],(-17.5,-7.0,22),(-13.4,.8,0),40,4)]
        return st,path(K,t,False),{}
    if name=='split':
        x0=-20.0; go=.12+3.0*ease((u-.35)/1.6); 
        K=[(s['t0'],(x0-5.75,-5.3,2.3),(x0-5.05,0,1.80),45,0),(s['t0']+.80,(x0-5.35,-3.5,2.5),(x0-3.2,0,2.15),48,0),(s['t1'],(x0-4.85,-2.5,2.6),(x0-1.0,0,2.45),48,0)]
        return dict(x=x0+go,wx=x0),path(K,t),dict(own=soft((u-.50)/.25))
    if name=='warm':
        K=[(s['t0'],(XF+.2,-6.0,3.2),(XF-1.2,0,2.55),44,0),(s['t1'],(XF-1.2,-4.9,2.7),(XF-1.35,0,2.62),44,0)]
        return dict(x=XF,run=.6+7.5*u+6*u*u),path(K,t,False),dict(glow=(1.25*soft((u-.12)/.75),(1.7,.62,.12),('heat',),7.))
    if name=='leave':
        x=-10.2+5.0*u+2.0*u*u; 
        K=[(s['t0'],(-27,-3.2,10.5),(0,3.5,.6),45,0),(s['t1'],(-25.5,-4.6,12.0),(4,3.6,.6),44,0)]
        return dict(x=x,y=TR,wx=-9),path(K,t,False),{}
    if name=='inbox':
        x=38.4+6.4*out(u/1.35,1.6)
        K=[(s['t0'],(24.2,TR-6.4,3.0),(44.6,TR-.4,4.7),46,0),(s['t1'],(27.0,TR-4.9,2.5),(45,TR-.2,4.9),43,0)]
        return dict(x=x,y=TR,wx=-9),path(K,t,False),{}
    if name=='clean':
        f0=T('nothing'); x=52.; 
        K=[(s['t0'],(x+13.2,TR,2.72),(x,TR,2.62),24,0),(T('behind',1)+.12,(x+12.6,TR-.3,2.75),(x-.3,TR,2.62),24.5,0),(f0+.25,(x+1.4,TR-13.6,3.6),(x-1.9,TR,2.7),48,0),(s['t1'],(x-.6,TR-14.0,3.3),(x-2.7,TR,2.7),50,0)]
        return dict(x=x,y=TR,wx=-200,run=3*t),path(K,t),dict(mood='light',glow=(.9,(1.5,.50,.06),('heat',),7.))
    if name=='offer':
        return dict(x=-27.5+9.5*max(0,u-2.35),y=TR,wx=-200),path([(s['t0'],(-10.6,-22.6,3.2),(-9,-5.6,3.50),35.6,0),(s['t1'],(-8.4,-22.0,3.5),(-9,-5.6,3.50),35.6,0)],t),dict(u=u,glow=(1.15,(1.7,.95,.30),('offer1',),1.6))
GAP_=8.55

def snow_clock(name,t):
    """seconds the snow has fallen; it stops with the world and runs back with it"""
    if name=='chase': return t
    if name in('gap','hello','front'): u=t-FREEZE; return FREEZE+.10*(1-math.exp(-u/.10))
    if name=='rewind': u=t-next(q for q in SHOTS if q['name']==name)['t0']; return 60-2.6*u
    return t+100
