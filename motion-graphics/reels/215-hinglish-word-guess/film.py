"""Film B as functions of time: pose(t) movers, cam(t) lens, light(t) sky, sun and lamps. No renderer in here."""
import os, json, math, numpy as np, world as W
from world import T
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..')
FPS, V0 = 30, .2
WD = json.load(open(f'{ROOT}/studio/public/vo/{os.path.basename(HERE)}/words.json'))
w = lambda i: WD[i]['start'] + V0
DUR = 870 / FPS

def ss(x): x = np.clip(x, 0, 1); return x*x*(3-2*x)
def io(x): x = np.clip(x, 0, 1); return x**3*(x*(6*x-15)+10)
def lerp(a, b, k): return np.asarray(a, float)*(1-k)+np.asarray(b, float)*k
def snoise(t, s): return math.sin(t*1.7+s*5.1)*.5+math.sin(t*3.1+s*2.3)*.3+math.sin(t*5.3+s*7.7)*.2

# ---- times (seconds) that carry the film; hits always sit on words
SHOT = dict(hook=0, ram=3.15, strain=5.98, verdict=7.78, burst=w(22)-.06, slide=w(27)-.06, pit=w(30)-.02, rise=w(33)-.1, alag=w(37)-.22, warm=w(40)-.12, daily=w(44)-.1, last=w(47)-.12, back=w(50)-.1, offer=w(55)-.12)
ORDER = list(SHOT); ENDS = {k: (SHOT[ORDER[i+1]] if i+1 < len(ORDER) else DUR) for i, k in enumerate(ORDER)}
SHOT = {k: round(v*FPS)/FPS for k, v in SHOT.items()}; ENDS = {k: round(v*FPS)/FPS for k, v in ENDS.items()}
def shot(t):
    return [k for k in ORDER if t >= SHOT[k]-1e-6][-1]
LAND = {'m00': 0, 'm04': 0, 'm01': 0, 'm03': 0, 'm10': 0, 'm14': 0, 'm30': 0, 'm34': 0, 'm33': 0, 'm02': .44, 'm31': .62, 'm11': 1.08, 'm32': 1.40, 'm13': 1.72, 'm12': w(5)+.04}
RAM = [w(10), w(11), w(11)+.3, w(12), w(12)+.3]
FLIPB = [w(19)+.02+i*.13 for i in range(5)]
BURST = w(25); RATE = .72
SPLIT, LG = w(37), w(39)
FIRE = [w(40)-.2+i*(w(43)-w(40)+.1)/12 for i in range(13)]; RG = w(43)+.02
YG, BAR = w(46)+.12, w(46)
E_AT, P_AT = w(48), w(49)
REV0, REV1 = SHOT['back']-.05, w(52)-.02; LINT = w(52)
OFF = [w(55), w(57), w(59)]; LIN2 = w(58)+.1
HITS = [(t, .5) for t in LAND.values() if t] + [(t, 1.) for t in RAM] + [(BURST, 2.2), (w(31), .9), (SPLIT, .4), (BAR, .7), (E_AT, .7), (P_AT, 1.4)] + [(t+.3, .35) for t in OFF+[LIN2]]

_z = np.load(f'{ROOT}/out/b/burst.npz'); NAMES = [str(x) for x in _z['names']]
def sim(ts):
    x = np.clip(ts*120, 0, len(_z['P'])-1.001); i = int(x); f = x-i; P = _z['P']; Q = _z['Q'] if False else _Q
    out = {}
    for k, n in enumerate(NAMES):
        q = _Q[i, k]*(1-f) + _Q[i+1, k]*f*np.sign(_Q[i, k]@_Q[i+1, k] or 1); q = q/np.linalg.norm(q); a, b, c, d = q
        m = np.eye(4); m[:3, :3] = [[1-2*(b*b+c*c), 2*(a*b-c*d), 2*(a*c+b*d)], [2*(a*b+c*d), 1-2*(a*a+c*c), 2*(b*c-a*d)], [2*(a*c-b*d), 2*(b*c+a*d), 1-2*(a*a+b*b)]]; m[:3, 3] = _P[i, k]*(1-f)+_P[i+1, k]*f; out[n] = m
    return out
_P, _Q = _z['P'].astype(float), _z['Q'].astype(float); SIMEND = len(_P)/120-.05
TILES = [f'm{r}{c}' for r in (0, 1, 3) for c in range(5)]
def home(n): return W.cell(int(n[1]), int(n[2]))
def flip(p, t, t0, dur=.34, lift=.8, axis='x'):
    """angle 0..180 with a lift off the wall; returns matrix for the old face and for the new one behind it."""
    k = io((t-t0)/dur); a = 180*k; y = p[1]-lift*math.sin(math.pi*k); wob = 6*math.exp(-9*(t-t0-dur))*math.sin(30*(t-t0-dur)) if t > t0+dur else 0
    return T(p[0], y, p[2], rx=a+wob), T(p[0], y, p[2], rx=a-180+wob)

LAMPS = W.lamps_at()
def flames(t, s):
    """0..1 for every little lamp."""
    out = []
    for i, (x, y, z, g) in enumerate(LAMPS):
        if g == 'hang': k = ss((t-FIRE[6]-.2*(i % 3))/.2) if s == 'warm' else 0
        elif g == 'warm': k = ss((t-FIRE[i-(len(LAMPS)-13)])/.16) if s == 'warm' else 0
        elif t < BURST: k = 1-ss((t-FLIPB[0]-.1*(i % 5))/.25)*(1 if i % 3 else 0)
        elif t < P_AT: k = 0
        else: k = ss((t-P_AT-.15-.035*(i % 30))/.2)
        out.append(k*(1+.13*snoise(t*5, i)))
    return out

def pose(t):
    s = shot(t); o = {}; r = np.random.default_rng(1)
    for i, k in enumerate(flames(t, s)):
        x, y, z, g = LAMPS[i]
        if k > .02: o[f'f{i}'] = T(x, y, z+.045, ry=9*snoise(t*3, i+.5), rx=6*snoise(t*2.6, i+3)) @ np.diag([k**.5]*2+[k, 1])
    lint = np.array([0, -.05, W.MZ+4*W.PZ+1.03]); 
    if t < P_AT:
        tilt = 0 if t < BURST else -5.5*(1-math.exp(-7*(t-BURST))*math.cos(22*(t-BURST)))
        o['lin0'] = T(*lint, ry=tilt)
    if s == 'hook':
        for n, a in LAND.items():
            h = home(n); q = np.random.default_rng(sum(map(ord, n))); sd = 1 if list(LAND).index(n) % 2 else -1; d = np.array([sd*q.uniform(1.6, 2.4)+(1.0 if sd > 0 else 0), -9.6, -4.6])
            if n == 'm31': d = np.array([.9, -6.4, -2.5]); sd = -.7
            if t >= a: y = .05*math.exp(-14*(t-a))*math.sin(45*(t-a)) if a else 0; o[n] = T(h[0], h[1]+y, h[2])
            else:
                u = (a-t)/.78
                if u > 1.12: continue
                e = u**1.3; o[n] = T(*(h+d*e+[0, 0, .5*math.sin(min(u, 1)*math.pi)]), rx=(-95 if n != 'm31' else 38)*u*u, ry=50*u*u*sd, rz=60*u*u*sd)
    elif s in ('ram', 'strain', 'verdict') or (s == 'burst' and t < BURST):
        st = ss((t-RAM[4])/2.6); push = 0 if s != 'burst' else ss((t-SHOT['burst'])/(BURST-SHOT['burst']))
        for n in TILES:
            h = home(n); g = sum(math.exp(-11*(t-a))*math.sin(60*(t-a))*(.05/(1+abs(h[0]-(i-2)*W.PX))) for i, a in enumerate(RAM) if t > a)
            q = np.random.default_rng(sum(map(ord, n))+3); j = (.004*st+.02*push)*math.sin(t*61+h[0]*9+h[2]*5)
            o[n] = T(h[0]+q.normal(0, .012)*st, h[1]-g-.05*st*q.uniform(0, 1)-.28*push*q.uniform(.4, 1)+j, h[2]+q.normal(0, .012)*st, rz=q.normal(0, 1.4)*st+q.normal(0, 4)*push, ry=q.normal(0, .8)*st+q.normal(0, 2)*push)
        for i in range(5):
            h = W.cell(2, i); q = np.random.default_rng(i+20); jam = [(-3.5, 4, 2), (3, -5, -3), (-2.5, 3, 4), (4, -4, -2), (-3, 5, 3)][i]; a = RAM[i]; y = -.27
            if t < a:
                u = (a-t)/.42 if i else (a-t)/.6; y = -.27-2.6*min(u, 1.)**1.6-.25*max(0, u-1); z = h[2]+.05*snoise(t*4, i)
                if u > 2.6: continue
                m = T(h[0], y, z, rx=jam[0]*2.2*min(u, 1), ry=jam[1]*1.6)
            else:
                e = math.exp(-10*(t-a))*math.cos(38*(t-a)); m = T(h[0], y+.06*e-.25*push+(.004+.02*push)*math.sin(t*67+i*2), h[2], rx=jam[0]*(1+.4*e), ry=jam[1]*(1+.3*e), rz=jam[2])
            if t < FLIPB[i]: o[f'n{i}'] = m
            else:
                k = io((t-FLIPB[i])/.3); L = T(0, -.95*math.sin(math.pi*k), 0); 
                o['b1y' if i == 1 else f'b{i}'] = L @ m @ T(rx=180*k-180)
                if k < 1: o[f'n{i}'] = L @ m @ T(rx=180*k)
    if s in ('ram', 'verdict'):
        for i in range(36):
            a = (RAM[i % 5] if s == 'ram' else FLIPB[i % 5]); u = t-a; q = np.random.default_rng(i+50); h = W.cell(2, i % 5)
            if 0 < u < .9:
                p = h+[q.choice([-.5, .5]), -.35, q.uniform(-.7, .8)]+np.array([q.normal(0, 1.4), -q.uniform(1, 3.4), q.uniform(0, 2.4)])*u+[0, 0, -4.9*u*u]; o[f'c{i}'] = T(*p, rx=700*u, ry=q.uniform(-500, 500)*u, s=.55)
    if (s == 'burst' and t >= BURST) or s in ('slide', 'pit', 'rise', 'alag', 'last') or s == 'back':
        if s == 'back': ts = .8*(1-ss((t-REV0+.1)/(REV1-REV0+.1)))
        elif s in ('burst', 'slide'): ts = (t-BURST)*RATE
        else: ts = SIMEND
        S = sim(ts)
        for n, m in S.items():
            if s == 'pit' and (m[1, 3] < W.YP+1.5): continue
            if s == 'back':
                if n[0] == 'c' or n[0] == 'b': continue
                k = ss(1-ts/.35); h = home(n)
                if k > 0: m = m.copy(); m[:3, 3] = lerp(m[:3, 3], h, k); u, _, v = np.linalg.svd(lerp(m[:3, :3], np.eye(3), k)); m[:3, :3] = u@v
            if s == 'slide' and n[0] in 'mb' and abs(m[0, 3]) < 1.9 and m[1, 3] < -3.0 and m[2, 3] < 1.5: m = m.copy(); m[0, 3] += np.sign(m[0, 3] or 1)*2.0
            if s == 'last' and m[2, 3] > 1: continue
            o['b1y' if n == 'b1' else n] = m
    if s == 'slide':
        u = (t-SHOT['slide'])/(ENDS['slide']-SHOT['slide']); d = 1.3+5.6*(.35*u+.65*u*u); y = -W.TER-d*.8+.1; z = -d*.61+.42+.05*abs(math.sin(d*7.6)); o['invoice'] = T(.15+.25*u, y, z, rx=-52+3*math.sin(d*7.6), ry=-7+16*u)
    if s in ('pit', 'rise'):
        for i in range(4): o[f's{i}'] = T((i-1.5)*1.16, W.YP-1.05, W.PIT+.13+.012*(i % 2), rx=-90, rz=[2, -3, 2.5, -2][i])
        a = w(31)+.02; u = max(0, a-t); zf = W.PIT+.14
        if t < a: m = T(.1+.6*u, W.YP-2.95+2.4*u, zf+5.2*u+4.9*u*u, rx=-90+150*u, ry=0, rz=-7-60*u)
        else: e = t-a; b = abs(math.sin(min(e/.26, 1)*math.pi))*.16+(abs(math.sin(min(max(e-.26, 0)/.16, 1)*math.pi))*.05); m = T(.1, W.YP-2.95, zf+b, rx=-90+b*30, rz=-7+3*(1-math.exp(-8*e)))
        o['invoice'] = m
    if s == 'alag':
        k = 1-(1-np.clip((t-SPLIT)/.55, 0, 1))**4; pit = 1.0+.36*k
        for i in range(4):
            p = (( i-1.5)*pit, W.YR-1.4+[.1, -.55, .3, -.35][i]*k, .77); sh = math.exp(-9*max(0, t-SPLIT))*math.sin(50*(t-SPLIT))*.01 if t > SPLIT else 0
            if i == 1 and t >= LG-.1: o['a1'], o['a1g'] = [m for m in (flipz(p, t, LG-.1))]
            else: o[f'a{i}'] = T(p[0]+sh, p[1], p[2], rz=[3, -2, 2, -3][i]*k)
    if s == 'warm':
        for i in range(4):
            p = (40+(i-1.5)*1.12, .5, 1.17)
            if i == 2 and t >= RG-.06: o['w2'], o['w2g'] = flipz(p, t, RG-.06)
            else: o[f'w{i}'] = T(*p)
    if s == 'daily':
        for i in range(5):
            p = (-40+(i-2)*1.05, 0, .15)
            if i == 4 and t >= YG: k = io((t-YG)/.34); z = .15+.95*math.sin(math.pi*k); o['d4'] = T(p[0], 0, z, rx=-90, rz=0) @ T(rz=180*k); o['d4g'] = T(p[0], 0, z, rx=-90) @ T(rz=180*k-180)
            else: o[f'd{i}'] = T(*p, rx=-90)
        o['bar'] = T(-38.95, 2.05, .12+ .2+2.6*(1-np.clip((t-(BAR-.2))/.2, 0, 1)**2)+(.12*math.exp(-9*(t-BAR))*abs(math.sin(18*(t-BAR))) if t > BAR else 0))
        for i in range(7):
            x = -40.0+1.9*(t-BAR)-(i-2)*1.12*1.0; stop = -39.55-(i-2)*1.02
            if i >= 2: x = min(x+.45, stop)
            else: x = x+.45+3.2*max(0, t-BAR+.5)**2
            o[f'e{i}'] = T(x, 2.05, .13, rx=-90, rz=2*snoise(i, 3))
    if s in ('last', 'back') or (s == 'offer'):
        for i in range(5):
            p = W.cell(2, i); a = {1: E_AT, 2: P_AT}.get(i, 0); 
            if s == 'last' and t < a:
                u = min((a-t)/.5, 1.3); 
                if a-t > .62: continue
                o[f'r{i}'] = T(p[0]+.3*u, p[1]-4.2*u**1.5, p[2]+2.2*u*u, rx=55*u*u, rz=30*u*u); continue
            jump = 0
            if t > P_AT+.12: e = t-P_AT-.12-.07*i; jump = .45*math.sin(np.clip(e/.32, 0, 1)*math.pi)
            y = p[1]-jump+(.05*math.exp(-12*(t-a))*math.sin(45*(t-a)) if a else 0); o[f'r{i}'] = T(p[0], y, p[2])
    if t >= P_AT:
        k = io((t-LINT)/.5); z = 5*math.exp(-7*max(0, t-LINT-.5))*math.sin(26*max(0, t-LINT-.5)); tl = -5.5*(1-ss((t-P_AT)/.5))
        if k < 1: o['lin0'] = T(lint[0], lint[1]-.35*math.sin(math.pi*k), lint[2], ry=tl, rx=180*k)
        if k > 0: o['lin1'] = T(lint[0], lint[1]-.35*math.sin(math.pi*k), lint[2], rx=180*k-180+z)
    if s == 'offer':
        for c in range(5): o[f'm3{c}'] = T(*W.cell(3, c))
        k = io((t-LIN2)/.4)
        if k > 0:
            o['lin2'] = T(lint[0], lint[1]-.35*math.sin(math.pi*k), lint[2], rx=180*k-180+4*math.exp(-7*max(0, t-LIN2-.4))*math.sin(26*max(0, t-LIN2-.4)))
            if k < 1: o['lin1'] = T(lint[0], lint[1]-.35*math.sin(math.pi*k), lint[2], rx=180*k)
            else: o.pop('lin1', None)
        for r_ in range(3):
            for c in range(5):
                n = f'r{c}' if r_ == 2 else f'm{r_}{c}'; p = W.cell(r_, c); a, b = flip(p, t, OFF[r_]-.04+(.035*c if r_ < 2 else 0), .32, .95)
                if t < OFF[r_]+.45: o[n] = a
                elif n in o: del o[n]
                if r_ < 2: o[f'o{r_}{c}'] = b
            if r_ >= 2: p = np.array([0, -.02, W.cell(r_, 0)[2]]); o[f'o{r_}'] = flip(p, t, OFF[r_]-.04, .32, .95)[1]
    if t > P_AT:
        for i in range(70):
            q = np.random.default_rng(i+900); u = t-P_AT-.2-q.uniform(0, 5.5)
            if u > 0: z = 9.5-u*q.uniform(1.3, 1.9)
            else: continue
            if z > .05: o[f'p{i}'] = T(q.choice([-1, 1])*q.uniform(2.8, 4.6)+.2*math.sin(u*2+i), -q.uniform(.8, 7.5), z, rx=200*u+i*40, ry=130*u, rz=i*77)
    return o
def flipz(p, t, t0, dur=.36):
    k = io((t-t0)/dur); y = p[1]-.75*math.sin(math.pi*k); return T(p[0], y, p[2], rz=180*k), T(p[0], y, p[2], rz=180*k-180)

def cam(t):
    """eye, target, vertical field of view, roll, aperture radius in m, focus distance"""
    s = shot(t); u = (t-SHOT[s])/(ENDS[s]-SHOT[s]); e = ss(u); ap, fo = .004, None
    if s == 'hook': c = lerp((2.9, -9.3, -1.3), (.9, -11.0, .6), .15*u+.85*e), lerp((-.1, 0, 4.0), (0, 0, 4.1), e), 64, -5*(1-e)
    elif s == 'ram': c = lerp((-4.4, -3.6, 1.7), (-3.9, -5.6, 1.9), e), lerp((-.9, -.2, 3.4), (-.25, -.2, 3.45), e), lerp(62, 72, e), 3; ap = .012
    elif s == 'strain': c = lerp((3.6, -6.6, 9.6), (3.0, -6.0, 9.0), u), (.42, -.6, 2.5), 57, 4
    elif s == 'verdict': c = lerp((4.3, -7.6, .8), (3.8, -7.2, .9), u), (.0, 0, 4.0), 68, 4
    elif s == 'burst': c = lerp((-1.5, -5.2, .35), (-1.4, -12.6, -3.0), io((t-SHOT['burst']-.35)/1.45)), lerp((0.0, 0, 4.7), (0, -2.5, 1.9), ss((t-SHOT['burst']-.5)/1.3)), lerp(87, 66, ss(u)), lerp(-8, 3, ss(u))
    elif s == 'slide': c = lerp((-.5, -11.6, 1.2), (-.2, -12.2, .2), u), lerp((.1, -5.0, -1.2), (.25, -7.9, -3.3), e), 56, -3; ap = .01
    elif s == 'pit': c = (lerp((.15, W.YP-2.2, 4.9), (.1, W.YP-2.15, 4.5), u)), (.08, W.YP-1.98, W.PIT), 58, 0
    elif s == 'rise': c = lerp((-1.9, -14.0, -3.1), (0, -11.2, 3.6), io(u*.98+.02)), lerp((.2, -9.6, -3.7), (0, 0, 4.7), ss(u*1.2)), 62, -6*(1-e)
    elif s == 'alag': c = lerp((-2.6, W.YR-11.3, .5), (.7, W.YR-11.6, .42), e), lerp((0, W.YR-1, 2.1), (0, W.YR-1, 2.1), u), 57, 0; ap = .004; fo = 10.1
    elif s == 'warm': c = lerp((38.2, -8.2, .5), (39.9, -9.6, .8), e), (40.0, .4, 2.15), 54, 0; ap = .012; fo = lerp(7.2, 10.0, ss(u*1.6))
    elif s == 'daily': c = lerp((-37.9, -6.6, 8.6), (-38.7, -6.2, 9.2), u), (-40-.12, .75, .1), 54, 4
    elif s == 'last': c = lerp((-5.6, -7.6, 1.6), (-4.2, -8.0, 2.0), e), (-.1, 0, 4.0), 64, -3
    elif s == 'back': c = lerp((-5.6, -9.4, 8.4), (-2.6, -12.8, 5.6), e), lerp((.1, 0, 4.3), (0, 0, 4.3), e), lerp(63, 57, e), 7*(1-e)
    else: c = lerp((.25, -12.6, 4.4), (-.1, -12.0, 4.6), u), (0, 0, 4.72), 53, 0
    eye, to, fov, roll = np.array(c[0], float), np.array(c[1], float), c[2], c[3]
    sh = sum(a*math.exp(-8*(t-h)) for h, a in HITS if 0 <= t-h < .7 and h >= SHOT[s]-.05); hand = .012; q_ = .42 if s == 'pit' else 1
    eye = eye+[(hand*snoise(t, 1)+.03*sh*math.sin(t*q_*71)), 0, hand*snoise(t, 2)+.035*sh*math.sin(t*q_*83+1)]; to = to+[.02*sh*math.sin(t*q_*64), 0, .03*sh*math.sin(t*q_*77)]
    return eye, to, fov, roll+.25*sh*math.sin(t*q_*58), ap, float(fo if fo is not None else np.linalg.norm(to-eye))

DUSK, STORM, DAWN = 'qwantani_dusk_2_puresky', 'wasteland_clouds_puresky', 'qwantani_sunrise_puresky'
def light(t):
    """sun (azimuth it comes from, height, power, colour, size), sky (file, power, turn, tint), lamps (name, place, power, colour, radius[, aim]), exposure"""
    s = shot(t); L = []; ex = 0; f = flames(t, s)
    if s in ('hook', 'ram', 'strain', 'verdict', 'burst', 'slide'):
        k = ss((t-RAM[2])/3.0); red = ss((t-FLIPB[0])/.4)
        sun = (228, lerp(17, 13, k), 5*(1-.75*k)*(1-.8*red), tuple(lerp((1, .56, .28), (1, .36, .16), k)), 1); sky = (DUSK, .75*(1-.35*k)*(1-.45*red), 0, tuple(lerp((1, 1, 1), (.75, .8, 1.15), red)))
        L.append(('red', (4.6, -6.2, -.6), 620*red, (1, .16, .07), 1.6, (0, 0, 3.6))); L.append(('rim', (-5.5, -7, 8.0), 620*red, (.45, .62, 1), 1.4, (0, -3, 1.5)))
        L += [(f'dia{j}', (x_, -2.75, .28), 17*f[j], (1, .5, .18), .07) for j, x_ in zip((0, 2, 4, 6, 8), np.linspace(-4.6, 4.6, 9)[::2])]
        if s == 'burst': L.append(('front', (1.8, -13.6, -1.2), 560*ss((t-BURST)/.35), (1, .74, .6), 1.6, (0, -3, 5.0)))
        if s == 'slide': L[0] = ('red', (2.0, -12.5, -2.2), 520, (1, .16, .07), 1.6, (0, -6, -2)); L[1] = ('rim', (-5.0, -9, 5.0), 1100, (.7, .8, 1), 1.4, (0, -7, -2))
    elif s == 'pit':
        sun = None; sky = (DUSK, .18, 0, (.6, .75, 1.3)); L += [('red', (3.2, W.YP-.2, -.2), 300, (1, .14, .06), 1.2, (0, W.YP-1.6, W.PIT)), ('rim', (-3.5, W.YP-3.5, 1.4), 330, (.8, .88, 1), .9, (0, W.YP-2.2, W.PIT))]
    elif s == 'rise':
        k = ss((t-SHOT[s])/(ENDS[s]-SHOT[s])); sun = (214, 40-13*k, 2.6+1.4*k, (1, .66, .42), .8); sky = (DAWN, .62+.12*k, 0, tuple(lerp((.7, .82, 1.2), (1, 1, 1), k))); L.append(('red', (2, W.YP-1, -.5), 110*(1-ss(k*1.6)), (1, .25, .12), 1, (0, W.YP-2, W.PIT)))
    elif s == 'alag': sun = (-30, 24, 7, (1, .7, .42), .7); sky = (DAWN, .62, 180, (1, 1, 1)); L.append(('fill', (-3.5, W.YR-9, 3), 330, (1, .85, .7), 2.5, (0, W.YR-1, 1))); ex = -.25
    elif s == 'warm':
        sun = None; sky = (DUSK, .16, 0, (.55, .75, 1.4)); L.append(('rim', (36.5, -5.5, 4.5), 330, (.5, .65, 1), 1, (40, .5, 1)))
        for j in range(4):
            g = f[len(LAMPS)-13+j*3:len(LAMPS)-13+j*3+3+(j == 3)]; L.append((f'w{j}', (40+(j-1.5)*1.12, -1.15, .32), 105*np.mean(g), (1, .5, .18), .16))
    elif s == 'daily': sun = (238, 32, 4.2, (1, .84, .62), .6); sky = (DAWN, .75, 0, (1, 1, 1))
    else:
        k = ss((t-P_AT+.05)/.5); sun = (222-6*(t-P_AT)/6, 27+4*k, 1.0+3.0*k, tuple(lerp((1, .7, .5), (1, .84, .62), k)), .6); sky = (DAWN, .42+.2*k, 0, tuple(lerp((.8, .9, 1.15), (1, 1, 1), k)))
    return sun, sky, L, ex

def _puffs():
    """dust: birth, place, speed, size, life, strength, shots it is seen in"""
    q = np.random.default_rng(77); P = []
    for i, a in enumerate(RAM):
        h = W.cell(2, i)
        for _ in range(5): P.append((a, h+[q.uniform(-.6, .6), -.4, q.choice([-.8, .8])], np.array([q.normal(0, .5), -q.uniform(.3, 1.1), q.normal(.1, .3)]), q.uniform(.3, .6), 1.1, .30, 'ram'))
    for _ in range(46): P.append((BURST+q.uniform(-.05, .25), np.array([q.uniform(-2.8, 2.8), -.4, q.uniform(.8, 7.4)]), np.array([q.normal(0, .9), -q.uniform(1, 5), q.uniform(-.6, .9)]), q.uniform(.6, 1.5), 2.6, .62, 'burst'))
    for _ in range(14): P.append((BURST+q.uniform(.5, 1.0), np.array([q.uniform(-3, 3), -4-q.uniform(0, 4), -.8-q.uniform(0, 2)]), np.array([q.normal(0, .6), -q.uniform(.3, 1), q.uniform(.1, .7)]), q.uniform(.6, 1.2), 1.8, .5, 'burst slide'))
    for _ in range(12): x = q.uniform(-1.4, 1.6); P.append((w(31)+.02, np.array([x, W.YP-2.95+q.choice([-.9, .9]), W.PIT+.15]), np.array([q.normal(0, .8), q.normal(0, .9), q.uniform(.1, .5)]), q.uniform(.35, .7), 1.2, .32, 'pit'))
    for i in range(3):
        for _ in range(5): P.append((SPLIT, np.array([(i-1)*1.2, W.YR-1.5, .15]), np.array([q.normal(0, .5), -q.uniform(.2, .8), q.uniform(.1, .6)]), q.uniform(.25, .5), 1.3, .22, 'alag'))
    for i, a in ((1, E_AT), (2, P_AT)):
        for _ in range(6): P.append((a, W.cell(2, i)+[q.uniform(-.5, .5), -.35, q.choice([-.75, .75])], np.array([q.normal(0, .5), -q.uniform(.2, .8), q.normal(.1, .2)]), q.uniform(.25, .5), .9, .26, 'last'))
    return P
PUFFS = _puffs()
def dust(t):
    s = shot(t); out = []
    for i, (a, p, v, r, life, k, where) in enumerate(PUFFS):
        u = t-a
        if s in where.split() and 0 < u < life: d = (1-math.exp(-2.2*u))/2.2; out.append((p+v*d*1.6, r*(.5+1.5*(1-math.exp(-2.5*u))), k*ss(u/.08)*(1-u/life)**1.5, i))
    return out
