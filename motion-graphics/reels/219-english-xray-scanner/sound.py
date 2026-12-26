"""Sound of this film: the lead's xray_sound plus a railway. Run from motion-graphics/: python reels/219-english-xray-scanner/sound.py"""
import os, sys, json, math, pathlib
HERE=pathlib.Path(__file__).resolve().parent; ROOT=HERE.parents[1]; sys.path[:0]=[str(ROOT/'tools'),str(HERE)]
import numpy as np, xray_sound as S, film as F
from xray_sound import T,noise,damped,add,swell,sweep,band,bar,TAU,SR
def train(rng,d,speed=1.,up=.12,down=.12):
    t=T(d); x=.5*noise(rng,len(t),70,300)*(1+.3*np.sin(TAU*3.1*t))+.16*noise(rng,len(t),1200,4200); a=.05
    while a<d-.05:
        for o,g in ((0,1),(.085,.8),(.30,.9),(.385,.7)):
            s=T(.12); add(x,(.9*damped(150,.022,s)+.5*damped(420,.012,s)+.25*damped(1650,.012,s))*g,a+o/speed)
        a+=.72/speed
    return x*swell(t,up,down)
def rush(rng,d):
    """the train races up and stops in the middle of a sound"""
    t=T(d); x=train(rng,d,1.55,.05,.02); p=t/d; x+=.35*sweep(noise(rng,len(t)),160,900)*p**2
    f=np.where(p>.35,1,0)*np.clip((p-.35)/.5,0,1); return x*(.5+.5*p)+.10*np.sin(TAU*np.cumsum(330+30*np.sin(TAU*5*t))/SR)*f
def freeze(rng,d):
    """everything hangs: the last sound is pulled down and glass is left"""
    t=T(1.1); x=.8*np.sin(TAU*np.cumsum(240*np.exp(-t/.10)+34)/SR)*np.exp(-t/.16)+.4*sweep(noise(rng,len(t)),4000,150)*np.exp(-t/.07)
    for f in (1870,2790,3730): x+=.035*np.sin(TAU*f*t+rng.uniform(0,6))*np.clip(t/.08,0,1)*np.exp(-t/.4)
    return x
def crash(rng,d):
    d=max(d,1.5); x=np.zeros(len(T(d+.6))); s=T(1.2); add(x,1.*damped(58,.16,s)+.6*damped(127,.10,s)+.7*noise(rng,len(s),120,3000)*np.exp(-s/.03),0)
    t=T(d); x[:len(t)]+=.5*sweep(noise(rng,len(t)),900,170,1.1)*np.exp(-t/.7)*(1+.6*noise(rng,len(t),None,24).clip(-1.5,1.5))
    for i in range(34): a=min(d,rng.exponential(.42)); add(x,bar(rng,rng.uniform(170,760),T(.5),1.4),a,rng.uniform(.12,.5)*math.exp(-a/1.1))
    for a,g in ((.42,.7),(.88,.5)): s=T(.7); add(x,damped(66,.1,s)+.5*noise(rng,len(s),150,1800)*np.exp(-s/.05),a,g)
    return x
def back(rng,d):
    x=crash(rng,max(d,1.5)); x=x[:int(1.5*SR)][::-1].copy(); n=int(d*SR); x=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x); t=T(d)[:n]; return x*swell(t,.05,.03)
def engine(rng,d):
    """a cold motor that starts, turns faster and gets round"""
    t=T(d); x=np.zeros(len(t)); a=.0; i=0
    while a<d-.03:
        p=a/d; s=T(.11); add(x,(.9*damped(72+18*p,.03,s)+.4*damped(188,.014,s)+.22*noise(rng,len(s),500,3000)*np.exp(-s/.008)),a,.45+.55*p); a+=.17-.085*p; i+=1
    return (x+.20*p*np.sin(TAU*110*t))*swell(t,.03,.12)
def horn(rng,d):
    t=T(1.1); x=sum(a*np.sin(TAU*f*t+.12*np.sin(TAU*4.5*t)) for f,a in ((311,.5),(370,.42),(466,.36),(622,.18),(740,.12))); return band(np.tanh(1.3*x),180,2600)*np.clip(t/.05,0,1)*np.exp(-np.maximum(t-.42,0)/.22)
def wind(rng,d):
    t=T(d); return np.stack([sweep(noise(rng,len(t)),300,460,.9)*(.7+.3*np.sin(TAU*.23*t+k)) for k in (0,1.4)],1)*swell(t,.25,.3)[:,None]
def boom(rng,d): t=T(1.0); return np.sin(TAU*np.cumsum(44+50*np.exp(-t/.05))/SR)*np.exp(-t/.22)+.2*damped(131,.1,t)+.12*noise(rng,len(t),200,1200)*np.exp(-t/.06)
S.KINDS.update({'train':(train,-29,-15,2.,False),'rush':(rush,-24,-15,2.4,False),'freeze':(freeze,-22,-9,1.,False),'crash':(crash,-17,-11,1.8,False),'back':(back,-22,-12,.7,False),'engine':(engine,-25,-14,1.2,False),'horn':(horn,-26,-7,1.1,False),'wind':(wind,-37,-20,3.,False),'boom':(boom,-22,-12,1.,False)})
s={q['name']:q for q in F.SHOTS}; W=F.T; E=[]
def ev(kind,at,secs=None,gain=0,pan=0): E.append(dict(kind=kind,at=round(at,3),gain=gain,pan=pan,**({'secs':round(secs,3)} if secs else {})))
def shot(n): return s[n]['t0'],s[n]['t1']-s[n]['t0']
ev('rush',0,F.FREEZE); ev('wind',0,F.FREEZE); ev('horn',.10,gain=-4); ev('freeze',F.FREEZE)
t0,d=shot('front'); ev('scan',t0,.72,3); ev('boom',t0+.02,gain=-3); ev('reveal',t0+.2,.6)
t0,d=shot('orbit'); ev('whoosh',W('Invoices')-.25,.9,3); ev('align',W('Invoices')+.05,.55,-2); ev('whoosh',W('Support')-.15,.6,1,.2); ev('align',W('Support')+.05,.4,-3)
t0,d=shot('train'); ev('whoosh',t0+.05,.7,2); ev('steel',t0+.1,.9,1)
t0,d=shot('domain'); ev('whoosh',t0+.45,1.,3); ev('steel',t0+.9,.5,1); ev('thump',W('domain')+.03,gain=-14); ev('latch',W('domain',0,True)+.02,.2,-10)
t0,d=shot('crash'); ev('alarm',t0,.5,-4); ev('crash',t0+.22,1.7); ev('burst',t0+.5,1.4,2)
t0,d=shot('rewind'); ev('back',t0,.75); ev('train',t0+.6,1.05,0)
t0,d=shot('split'); ev('latch',t0+.12,.35,2); ev('train',t0+.55,1.5,-1,.3); ev('lamp',t0+.52,gain=4)
t0,d=shot('warm'); ev('engine',t0,d+.1,-3); ev('warm',t0,d+.4,0)
t0,d=shot('leave'); ev('train',t0,d+.2,-1,-.2); ev('wind',t0,3.); ev('horn',t0+.25,gain=-6,pan=-.2)
t0,d=shot('inbox'); ev('train',t0+.1,1.1,-1); ev('clear',W('Inbox')+.02,gain=1)
t0,d=shot('clean'); ev('scan',t0,.6,1); ev('whoosh',W('nothing')-.1,1.1,1); ev('engine',t0+.3,2.0,-9)
t0,d=shot('offer'); ev('wind',t0,d,1); ev('train',t0+2.35,2.3,-2,-.3)
for i,(a,b) in enumerate(((W('Start')-.1,.45),(W('at'),.5),(W('Only')-.1,.4),(W('when')-.25,.55))): ev('scan',a,b,0); ev('stamp',a+b-.05,gain=-3); ev('reveal',a,b,-1)
ev('horn',F.DUR-.95,gain=-9)
out=ROOT/'out/xray'/F.ID; out.mkdir(parents=True,exist_ok=True)
json.dump(dict(duration=F.DUR,vo_at=F.AT,vo_id=F.ID,effects_db=5,clear_db=8,room=[dict(at=0,kind='hall',level=.5),dict(at=s['front']['t0'],kind='tunnel',level=.5),dict(at=s['rewind']['t0'],kind='hall',level=.5),dict(at=s['warm']['t0'],kind='inside',level=.6),dict(at=s['leave']['t0'],kind='hall',level=.5),dict(at=s['clean']['t0'],kind='tunnel',level=.4),dict(at=s['offer']['t0'],kind='hall',level=.5)],events=sorted(E,key=lambda e:e['at'])),open(out/'events.json','w'),indent=1)
if __name__=='__main__': sys.argv=['x',F.ID]; S.main()
