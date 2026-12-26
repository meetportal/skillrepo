# ---------------------------------------------------------------- what is painted on what
from scipy.spatial.transform import Rotation as Ro
FJ = T['fall'].j; WORD, WAZ = FJ['word'], 0
COLOURS = {('fall', T['fall'].meta[i]['id']): 'red' for i in WORD}
def face_up(q, az):
    """which face lies up, and by how many quarter turns the letter must be printed to stand right for this camera"""
    M = Ro.from_quat(q).as_matrix(); ax = int(np.argmax(np.abs(M[2]))); sg = 1 if M[2, ax] > 0 else -1; a = math.radians(az); up = np.array([-math.sin(a), math.cos(a), 0])
    ua, va = {2: (0, 1), 1: (0, 2), 0: (1, 2)}[ax]; fl = {(2, 1): 1, (2, -1): -1, (1, -1): 1, (1, 1): -1, (0, 1): 1, (0, -1): -1}[(ax, sg)]
    eu, ev = fl*M[:, ua], M[:, va]; return ax, sg, max((0, 90, 180, 270), key=lambda d: float((math.cos(math.radians(d))*ev-math.sin(math.radians(d))*eu)@up))
def PRINTS(tn, i, m):
    s = m['size']; out = []
    if m['shape'] == 'bell': return [(B.print_text('POORI|LIST', 3.3, 2.4), 1, -1, 0, 3.05, 2.2, B.CREAM, -.92, -62 if tn == 'fall' else 0)]
    if m['id'] == 'BASE': return [(B.print_text('NAYA INBOX', 3, 1.1), 1, -1, 0, 2.9, 1.06, B.COL['blu']), (B.print_text('NAYA|INBOX', 1.3, 1.1), 0, -1, 0, 1.22, 1.03, B.COL['blu'])]
    if m['shape'] == 'disc':
        q = T[tn].x[-1, i, 3:]; ax, sg, _ = face_up(q, 2.5); M = Ro.from_quat(q).as_matrix(); up = np.array([0, 1, 0]); d_ = math.degrees(math.atan2(-float(sg*M[:, 0]@up), float(M[:, 1]@up)))
        return [(B.print_mark('rupee'), 2, g, d_ if g == sg else 0, s[0]*.88, s[0]*.88, B.INK) for g in (1, -1)]
    if tn == 'fall' and i in WORD:
        ax, sg, d = face_up(T[tn].x[-1, i, 3:], WAZ); return [(B.print_text('SPAM'[WORD.index(i)], 1, 1), ax, sg, d, .96, .96, B.CREAM)]
    if m.get('text'):
        ink = B.COL['blu'] if m['col'] == 'crm' else B.CREAM if m['col'] in ('grn', 'blu', 'pnk', 'tur') else B.INK
        return [(B.print_text(m['text'], s[0], s[2]), 1, -1, 0, s[0]*.97, s[2]*.97, ink)]
    DAY = {'t0.0.0': 'AAJ', 't1.0.0': 'KAL', 't2.0.0': 'PARSO'}.get(m['id'])
    if DAY: return [(B.print_text(DAY, 2, 1), 1, -1, 0, 1.94, .97, B.INK if m['col'] == 'yel' else B.CREAM)]
    if m['id'] == 'deck0': return [(B.print_text('WARM-UP', 3.6, .5), 1, -1, 0, 3.5, .5, B.INK)]
    if m['id'][0] == 't' and m['id'].endswith('.0') and tn in ('days', 'steps', 'hold') and int(m['id'][3])*2+int(m['id'][1]) in (0, 3, 4, 6, 7, 10): return [(B.print_mark('mail'), 1, -1, 0, .95, .95, B.INK if m['col'] == 'yel' else B.CREAM)]
    if tn == 'fall' and i % 2: return [(B.print_mark('mail'), 1, -1, 0, .92, .92, B.CREAM if m['col'] in ('grn', 'blu', 'pnk', 'tur') else B.INK)]
    return out
MAIN_AT, MAIN_TURN = (-1.6, -10.5, .95), 6
# ---------------------------------------------------------------- the weight on its rope
def hang(lift=0., amp=3., phase=0., turn=0.):
    def f(v, t, tk):
        i = tk.i['BIG']; P0 = tk.x[0, i, :3]; th = math.radians(amp*math.sin(t*2.35+phase)); th2 = math.radians(amp*.35*math.sin(t*1.9+phase+1)); z = lift if not callable(lift) else lift(t); L = 34
        q = Ro.from_euler('yx', [th, th2]); v[i, :3] = P0+np.array([0, 0, z+L])-q.apply([0, 0, L]); v[i, 3:] = (q*Ro.from_euler('z', turn+7*math.sin(t*1.1+phase), degrees=True)).as_quat()
    return f
def rope_on(slack=None):
    def f(t, v, tk):
        i = tk.i['BIG']; q = Ro.from_quat(v[i, 3:]); c0 = np.array([0, 0, (shapes.HT/2-.36)*BELL]); P = []
        for k in range(34):
            a = 2*math.pi*k/33*2.5; P.append(v[i, :3]+q.apply(c0+np.array([-.17+.34*k/33, .44*math.sin(a), .40*math.cos(a+math.pi)*-1])))
        P[-1] = v[i, :3]+q.apply(c0+np.array([.0, 0, .55])); top = v[i, :3]+q.apply([0, 0, 40.]); sl = slack(t) if slack else 0
        for k in range(26):
            r = (k+1)/26; x = P[33]*(1-r)+top*r; x = x+np.array([1.5*sl*math.sin(min(1, r*2.2)*math.pi), -.5*sl*math.sin(min(1, r*3)*math.pi), 0]); P.append(x)
        return P
    return f
# ---------------------------------------------------------------- light
SKY = (.50, .67, 1.)
NOON = dict(az=-128, el=54, p=12.5, c=(.98, .97, .95), sky=(.44, .63, 1.), skyp=1.0, at=(0, 0, 4), ev=0.)
MORN = dict(az=112, el=30, p=9, c=(1, .70, .42), sky=(.55, .68, 1.), skyp=1.5, at=(0, 0, 1), ev=.5)
GOLD = dict(az=-122, el=33, p=11.5, c=(1, .74, .45), sky=(.60, .70, 1.), skyp=1.6, at=(0, 0, 5), ev=.30)
L = lambda b, **k: {**b, **k}
HIT = FJ['hit']; V = lambda **k: {**dict(f=5.6, lens=40, px=(540, 860), focus=k['at']), **k}
bend = HIT+.30; crash = [h for h in T['fall'].hits if (h[1] == -1 or h[2] == -1) and h[0] > HIT+.1]
FLOOR = next((h[0] for h in T['fall'].hits if h[1] < 0 and h[2] == T['fall'].i['BIG'] or h[2] < 0 and h[1] == T['fall'].i['BIG']), HIT+.5)
wx = T['fall'].x[-1][WORD][:, :3].mean(0); WC = (float(wx[0]), float(wx[1]), .5)
AR = T['days'].j['arrive']; order = sorted(AR.values())
def turned(v, t, tk):
    i = tk.i['BIG']; v[i, 3:] = (Ro.from_quat(v[i, 3:])*Ro.from_euler('z', -76, degrees=True)).as_quat()       # before it falls, the print looks at us
def self_stack(t, k):
    """khud, chalata, hai: three letters of one's own accord, each comes down and sits on what is there"""
    t1 = (w(48), w(49), w(50))[k]; x, z, turn = ((-.78, 2.0, 5), (0.74, 2.0, -6), (-.02, 3.0, 3))[k]; r = (t1-t)/.34
    dz = 60 if r > 1.6 else 9*max(0, r)**1.8 if r > 0 else .10*math.sin(min(1, (t-t1)/.11)*math.pi) if t-t1 < .11 else 0
    return (x, -.02, z+.5+dz), Quaternion((0, 0, 1), math.radians(turn+max(0, r)*25))
INB = tuple(f'in{n}' for n in range(5))
SHOTS = [
 dict(n='1 looming', a=0, take='fall', clock=[(0, 0), (9, 0)], over=hang(lambda t: 2.0-.9*sm(t/1.6), 4.6, -.5, 48), rope=rope_on(), light=[L(NOON, at=(-2.5, -1, 16.5)), L(NOON, at=(.5, -1, 16.5))],
      cam=[(0, V(at=(0, 0, 10.2), across=15.2, az=60, el=19, lens=22, f=8, px=(540, 1070), focus=(0, 0, 15))), (1, V(at=(0, 0, 10.0), across=14.2, az=50, el=16, lens=22, f=8, px=(540, 1070), focus=(0, 0, 15)))]),
 dict(n='2 belly', a=1.52, take='fall', clock=[(0, 0), (9, 0)], over=hang(1.2, 1.1, .4, 8), rope=rope_on(), light=[L(NOON, az=-150, el=42, at=(-1.5, -1, 16)), L(NOON, az=-150, el=42, at=(.6, -1, 16))],
      cam=[(0, V(at=(0, -1.7, 17.4), across=6.3, az=16, el=4, lens=75, f=8, px=(540, 800))), (1, V(at=(0, -1.7, 17.4), across=5.5, az=7, el=2, lens=75, f=8, px=(540, 800)))]),
 dict(n='3 under', a=3.22, take='fall', clock=[(0, 0), (9, 0)], over=hang(lambda t: 1.7-1.5*sm((t-3.2)/.95), 1.6), rope=rope_on(), light=[L(NOON, at=(1, 0, 3)), L(NOON, at=(0, 0, 5))],
      cam=[(0, V(at=(0, 0, 9.0), across=8.6, az=14, el=-47, lens=20, f=8, px=(540, 820))), (1, V(at=(0, 0, 9.2), across=8.0, az=6, el=-48, lens=20, f=8, px=(540, 820)))]),
 dict(n='4 naya inbox', a=4.18, take='fall', clock=[(0, 0), (9, 0)], over=hang(.0, .8), light=[L(NOON, at=(0, -.6, .6))],
      cam=[(0, V(at=(0, -.65, .75), across=4.6, az=66, el=8, lens=50, f=7, px=(540, 1010))), (1, V(at=(0, -.65, 1.0), across=5.0, az=52, el=6, lens=50, f=7, px=(540, 1010)))]),
 dict(n='5 hit', a=6.28, take='fall', clock=[(6.28, .045), (6.40, .055), (w(17)-.01, HIT-.004), (w(17)+.10, HIT+.018), (7.1, .46), (7.75, .76)], shake=1., over=turned, light=[L(NOON, at=(0, -1, 8))],
      cam=[(0, V(at=(.1, 0, 14.2), across=7.6, az=13, el=-13, lens=32, f=6.3, px=(540, 940))), (1, V(at=(.1, 0, 13.4), across=6.9, az=8, el=-10, lens=32, f=6.3, px=(540, 940)))]),
 dict(n='6 burst', a=7.72, take='fall', clock=[(7.72, .745), (8.27, .905), (w(23), 1.0778), (9.3, 1.29), (9.75, 1.62), (10.6, 2.6)], shake=.9, light=[L(NOON, at=(WC[0], WC[1], .5))],
      cam=[(0, V(at=(0, 0, 6.5), across=11, az=48, el=3, lens=30, f=8)), (.42, V(at=(WC[0]*.5, WC[1]*.5, 3.0), across=12.5, az=24, el=30, lens=32, f=8)), (.74, V(at=WC, across=6.6, az=4, el=54, lens=38, f=8, px=(540, 760))), (1, V(at=(WC[0]+.35, WC[1], .5), across=6.3, az=WAZ, el=56, lens=40, f=8, px=(540, 760)))]),
 dict(n='7 aaj', a=10.62, take='days', clock=[(10.62, order[0]-.24), (w(27)-.02, order[0]+.02), (12.82, order[0]+.09)], light=[L(MORN, at=(-6.5, -3.5, 0)), L(MORN, at=(-3.2, -1.6, .5))], hide=tuple(m['id'] for m in T['days'].meta if m['id'] != 't0.0.0'),
      cam=[(0, V(at=(-3.05, -1.9, .75), across=5.4, az=-34, el=5, lens=45, f=5.6, px=(540, 930))), (1, V(at=(-3.05, -1.9, .75), across=4.1, az=-22, el=7, lens=45, f=5.6, px=(540, 930)))]),
 dict(n='8 steps', a=12.82, take='steps', clock=[(12.82, 0), (15., 2.18)], light=[L(MORN, az=100, el=40, at=(-9, -3, 1)), L(MORN, az=84, el=46, at=(3, -1, 1.5))], light_linear=True,
      cam=[(0, V(at=(.3, -1.6, 1.35), across=9.8, az=27, el=21, lens=36, f=8, px=(540, 900))), (1, V(at=(.3, -1.6, 1.45), across=9.1, az=12, el=16, lens=36, f=8, px=(540, 900)))]),
 dict(n='9 main', plain=True, a=14.42, take='days', clock=[(14.42, 4.2), (16.0, 6.4), (16.9, 7.6)], main=True, shade=(-1.6, -10.5, 1), light=[L(MORN, at=(.5, 0, 2), ev=.7), L(MORN, at=(1.2, .6, 2), ev=.7)],
      cam=[(0, V(at=(-1.0, -10.4, 1.7), across=5.7, az=-17, el=9, lens=48, f=3.2, px=(540, 930), focus=(-1.5, -11.2, 1))), (.50, V(at=(-.9, -10.4, 1.75), across=5.85, az=-7, el=9.4, lens=48, f=3.2, px=(540, 930), focus=(-1.5, -11.2, 1))),
           (.76, V(at=(-.85, -10.4, 1.85), across=6.05, az=-1.5, el=9.8, lens=48, f=3.8, px=(540, 930), focus=(0, -2.1, 2))), (1, V(at=(-.8, -10.4, 1.9), across=6.2, az=2, el=10, lens=48, f=3.8, px=(540, 930), focus=(0, -2.1, 2)))]),
 dict(n='10 again', a=16.95, take='hold', clock=[(16.95, .35), (w(40), 1.60), (19.5, 2.2)], rope=rope_on(), light=[L(GOLD, at=(1.5, -1, 6)), L(GOLD, at=(.5, -1, 6))], hide=INB,
      cam=[(0, V(at=(0, 0, 8.4), across=13.4, az=24, el=-15, lens=27, f=6.3, px=(540, 900))), (1, V(at=(0, 0, 7.8), across=12.4, az=13, el=-13, lens=27, f=6.3, px=(540, 900)))]),
 dict(n='11 holds', a=w(40)-.10, take='hold', clock=[(w(40)-.10, 1.50), (w(40), 1.60), (19.8, 2.6)], shake=.5, rope=rope_on(lambda t: sm((t-w(40)-.05)/.8)), light=[L(GOLD, at=(0, -1.4, 6))], hide=INB,
      cam=[(0, V(at=(.1, -.6, 6.4), across=5.6, az=-31, el=8, lens=60, f=6.3, px=(540, 900))), (1, V(at=(.1, -.6, 6.4), across=6.3, az=-23, el=7, lens=60, f=6.3, px=(540, 900)))]),
 dict(n='12 inbox', plain=True, a=19.78, take='hold', clock=[(19.78, 2.98), (w(43), 3.24), (21.4, 4.6)], shake=.5, light=[L(GOLD, az=-140, at=(-.6, -1.9, 6)), L(GOLD, az=-140, at=(.3, -1.9, 6))],
      cam=[(0, V(at=(0, -1.9, 6.4), across=7.2, az=20, el=18, lens=55, f=9, px=(540, 1120))), (1, V(at=(0, -1.9, 6.3), across=6.3, az=8, el=15, lens=55, f=9, px=(540, 1130)))]),
 dict(n='13 khud', a=21.36, take='build', clock=[(21.36, .95), (21.55, .80), (22.40, .055), (22.55, .04), (24.2, 0.)], mail=True, light=[L(GOLD, az=-135, at=(-2.2, -.5, 1)), L(GOLD, az=-135, at=(.6, -.5, 1))],
      cam=[(0, V(at=(-.8, -.3, 1.5), across=9.2, az=-52, el=3.5, lens=24, f=8, px=(540, 900))), (.36, V(at=(0, -.4, 1.6), across=6.9, az=-31, el=2.5, lens=25, f=8, px=(540, 860))), (1, V(at=(0, -.5, 1.75), across=5.9, az=-9, el=4, lens=28, f=8, px=(540, 840)))]),
 dict(n='14 offer', a=24.12, take='offer', clock=[(24.12, 0), (28.7, 4.58)], shake=.35, light=[L(GOLD, az=-146, el=36, at=(-3.6, -1, 4)), L(GOLD, az=-136, el=30, at=(3.0, -1, 4))], light_linear=True,
      cam=[(0, V(at=(0, .5, 7.6), across=7.9, az=-17, el=5, lens=40, f=11, px=(540, 760), focus=(0, 0, 6))), (.64, V(at=(0, -.6, 3.1), across=7.0, az=-5, el=7, lens=40, f=11, px=(540, 742), focus=(0, -1.2, 4))), (1, V(at=(0, -.6, 2.85), across=6.7, az=2.5, el=8, lens=40, f=11, px=(540, 742), focus=(0, -1.2, 4)))]),
]
