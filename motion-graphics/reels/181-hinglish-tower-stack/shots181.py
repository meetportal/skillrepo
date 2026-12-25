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
    if m['shape'] == 'bell': return [(B.print_text('POORI|LIST', 3.3, 2.4), 1, -1, 0, 3.05, 2.2, B.CREAM, -.92)]
    if m['shape'] == 'disc': return [(B.print_mark('rupee'), 2, g, 0, 1.75, 1.75, B.INK) for g in (1, -1)]
    if tn == 'fall' and i in WORD:
        ax, sg, d = face_up(T[tn].x[-1, i, 3:], WAZ); return [(B.print_text('SPAM'[WORD.index(i)], 1, 1), ax, sg, d, .96, .96, B.CREAM)]
    if m.get('text'):
        ink = B.COL['blu'] if m['col'] == 'crm' else B.CREAM if m['col'] in ('grn', 'blu', 'pnk', 'tur') else B.INK
        return [(B.print_text(m['text'], s[0], s[2]), 1, -1, 0, s[0]*.97, s[2]*.97, ink)]
    if m['id'][0] == 't' and m['id'].endswith('.0') and tn in ('days', 'hold') and int(m['id'][3])*2+int(m['id'][1]) in (0, 3, 4, 6, 7, 10): return [(B.print_mark('mail'), 1, -1, 0, .95, .95, B.INK if m['col'] == 'yel' else B.CREAM)]
    if tn == 'fall' and i % 2: return [(B.print_mark('mail'), 1, -1, 0, .92, .92, B.CREAM if m['col'] in ('grn', 'blu', 'pnk', 'tur') else B.INK)]
    return out
MAIN_AT, MAIN_TURN = (-1.6, -10.5, .95), 6
# ---------------------------------------------------------------- the weight on its rope
def hang(lift=0., amp=3., phase=0., drop=None):
    def f(v, t, tk):
        i = tk.i['BIG']; P0 = tk.x[0, i, :3]; th = math.radians(amp*math.sin(t*2.35+phase)); th2 = math.radians(amp*.35*math.sin(t*1.9+phase+1)); z = lift if not callable(lift) else lift(t); L = 34
        q = Ro.from_euler('yx', [th, th2]); v[i, :3] = P0+np.array([0, 0, z+L])-q.apply([0, 0, L]); v[i, 3:] = (q*Ro.from_euler('z', 7*math.sin(t*1.1+phase), degrees=True)).as_quat()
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
NOON = dict(az=-128, el=54, p=11, c=(1, .92, .80), sky=SKY, skyp=1.15, at=(0, 0, 4), ev=0.)
MORN = dict(az=112, el=30, p=9, c=(1, .70, .42), sky=(.55, .68, 1.), skyp=1.15, at=(0, 0, 1), ev=.1)
GOLD = dict(az=-122, el=33, p=10.5, c=(1, .72, .42), sky=(.56, .68, 1.), skyp=1.3, at=(0, 0, 5), ev=.12)
L = lambda b, **k: {**b, **k}
HIT = FJ['hit']; V = lambda **k: {**dict(f=5.6, lens=40, px=(540, 860), focus=k['at']), **k}
bend = HIT+.30; crash = [h for h in T['fall'].hits if (h[1] == -1 or h[2] == -1) and h[0] > HIT+.1]
FLOOR = next((h[0] for h in T['fall'].hits if h[1] < 0 and h[2] == T['fall'].i['BIG'] or h[2] < 0 and h[1] == T['fall'].i['BIG']), HIT+.5)
wx = T['fall'].x[-1][WORD][:, :3].mean(0); WC = (float(wx[0]), float(wx[1]), .5)
AR = T['days'].j['arrive']; order = sorted(AR.values())
INB = tuple(f'in{n}' for n in range(5))
SHOTS = [
 dict(n='1 looming', a=0, take='fall', clock=[(0, 0), (9, 0)], over=hang(lambda t: 2.2-.9*sm(t/1.6), 4.2, .4), rope=rope_on(), light=[L(NOON, at=(-1, -1, 6)), L(NOON, at=(.5, -1, 6))],
      cam=[(0, V(at=(.2, 0, 9.6), across=11.6, az=30, el=-27, lens=27, f=5.6, px=(540, 830))), (1, V(at=(.1, 0, 9.6), across=10.8, az=19, el=-29, lens=27, f=5.6, px=(540, 830)))]),
 dict(n='2 belly', a=1.52, take='fall', clock=[(0, 0), (9, 0)], over=hang(1.2, 3.0, .4), rope=rope_on(), light=[L(NOON, az=-150, el=42, at=(-1.5, -1, 16)), L(NOON, az=-150, el=42, at=(.6, -1, 16))],
      cam=[(0, V(at=(0, -1.7, 17.4), across=5.6, az=16, el=4, lens=75, f=8, px=(540, 800))), (1, V(at=(0, -1.7, 17.4), across=5.0, az=7, el=2, lens=75, f=8, px=(540, 800)))]),
 dict(n='3 shadow', a=3.22, take='fall', clock=[(0, 0), (9, 0)], over=hang(lambda t: 9-5*sm((t-3.2)/1.0), 1.5), hide=('BIG',), light=[L(NOON, az=-150, el=66, at=(2.5, 2, 8)), L(NOON, az=-150, el=66, at=(.3, 0, 8))],
      cam=[(0, V(at=(0, 0, 6), across=8, az=10, el=84, lens=40, f=5.6)), (1, V(at=(0, 0, 6), across=7, az=22, el=84, lens=40, f=5.6))]),
 dict(n='4 naya inbox', a=4.18, take='fall', clock=[(0, 0), (9, 0)], over=hang(.0, .8), light=[L(NOON, at=(0, -.6, .6))],
      cam=[(0, V(at=(0, -.65, .75), across=4.4, az=26, el=7, lens=50, f=7, px=(540, 1010))), (1, V(at=(0, -.65, 1.0), across=4.9, az=13, el=5, lens=50, f=7, px=(540, 1010)))]),
 dict(n='5 hit', a=6.28, take='fall', clock=[(6.28, .045), (6.40, .055), (w(17)-.01, HIT-.004), (w(17)+.10, HIT+.018), (7.1, .46), (7.75, .76)], shake=1., light=[L(NOON, at=(0, -1, 8))],
      cam=[(0, V(at=(.3, 0, 11.4), across=9.4, az=38, el=8, lens=36, f=5.6)), (1, V(at=(.3, 0, 10.6), across=8.6, az=32, el=6, lens=36, f=5.6))]),
 dict(n='6 burst', a=7.72, take='fall', clock=[(7.72, .745), (8.27, .905), (w(23), 1.0778), (9.3, 1.29), (9.75, 1.62), (10.6, 2.6)], shake=.9, light=[L(NOON, at=(WC[0], WC[1], .5))],
      cam=[(0, V(at=(0, 0, 6.5), across=11, az=48, el=3, lens=30, f=8)), (.42, V(at=(WC[0]*.5, WC[1]*.5, 3.0), across=12.5, az=24, el=30, lens=32, f=8)), (.74, V(at=WC, across=8.4, az=4, el=54, lens=38, f=8, px=(540, 800))), (1, V(at=WC, across=7.6, az=WAZ, el=57, lens=40, f=8, px=(540, 800)))]),
 dict(n='7 aaj', a=10.62, take='days', clock=[(10.62, order[0]-.24), (w(27)-.02, order[0]+.02), (12.82, order[0]+.09)], light=[L(MORN, at=(-6.5, -3.5, 0)), L(MORN, at=(-3.2, -1.6, .5))],
      cam=[(0, V(at=(-3.05, -1.9, .75), across=6.4, az=-34, el=5, lens=45, f=5.6, px=(540, 930))), (1, V(at=(-3.05, -1.9, .75), across=5.0, az=-22, el=7, lens=45, f=5.6, px=(540, 930)))]),
 dict(n='8 days', a=12.82, take='days', clock=[(12.82, .42), (w(30), 3.0), (14.4, 4.0)], light=[L(MORN, az=95, el=44, at=(-16, -4, 0)), L(MORN, az=75, el=52, at=(12, 2, 0))], light_linear=True,
      cam=[(0, V(at=(0, -.6, 1.2), across=11.6, az=20, el=33, lens=34, f=8, px=(540, 880))), (1, V(at=(0, -.6, 1.9), across=11.2, az=8, el=27, lens=34, f=8, px=(540, 880)))]),
 dict(n='9 main', a=14.42, take='days', clock=[(14.42, 4.2), (16.0, 6.4), (16.9, 7.6)], main=True, shade=(-1.6, -10.5, 1), light=[L(MORN, at=(.5, 0, 2)), L(MORN, at=(1.2, .6, 2))],
      cam=[(0, V(at=(-.9, -10.4, 1.7), across=5.6, az=-7, el=9, lens=48, f=2.8, px=(540, 1010), focus=(-1.5, -11.2, 1))), (.45, V(at=(-.7, -10.4, 1.7), across=5.8, az=-6, el=9, lens=48, f=2.8, px=(540, 1010), focus=(-1.5, -11.2, 1))), (1, V(at=(-.4, -10.4, 1.9), across=6.2, az=-3, el=10, lens=48, f=2.8, px=(540, 1010), focus=(-1.5, -11.2, 1)))]),
 dict(n='10 again', a=16.95, take='hold', clock=[(16.95, .35), (w(40), 1.60), (19.5, 2.2)], rope=rope_on(), light=[L(GOLD, at=(1.5, -1, 6)), L(GOLD, at=(.5, -1, 6))], hide=INB,
      cam=[(0, V(at=(0, 0, 8.4), across=13.4, az=24, el=-15, lens=27, f=6.3, px=(540, 900))), (1, V(at=(0, 0, 7.8), across=12.4, az=13, el=-13, lens=27, f=6.3, px=(540, 900)))]),
 dict(n='11 holds', a=w(40)-.10, take='hold', clock=[(w(40)-.10, 1.50), (w(40), 1.60), (19.8, 2.6)], shake=.5, rope=rope_on(lambda t: sm((t-w(40)-.05)/.8)), light=[L(GOLD, at=(0, -1.4, 6))], hide=INB,
      cam=[(0, V(at=(.2, -1.3, 5.6), across=5.2, az=-42, el=7, lens=60, f=6.3, px=(540, 900))), (1, V(at=(.2, -1.3, 5.6), across=5.9, az=-34, el=6, lens=60, f=6.3, px=(540, 900)))]),
 dict(n='12 inbox', a=19.78, take='hold', clock=[(19.78, 2.98), (w(43), 3.24), (21.4, 4.6)], shake=.5, light=[L(GOLD, az=-140, at=(-.6, -1.9, 6)), L(GOLD, az=-140, at=(.3, -1.9, 6))],
      cam=[(0, V(at=(0, -1.9, 6.4), across=7.2, az=20, el=13, lens=55, f=9, px=(540, 860))), (1, V(at=(0, -1.9, 6.3), across=6.3, az=8, el=9, lens=55, f=9, px=(540, 860)))]),
 dict(n='13 khud', a=21.36, take='build', clock=[(21.36, 1.25), (21.6, 1.05), (w(47), .10), (22.95, .048), (24.2, 0.)], light=[L(GOLD, az=-135, at=(-2.0, -.5, 1)), L(GOLD, az=-135, at=(.2, -.5, 1))],
      cam=[(0, V(at=(-.9, -.3, .9), across=9.6, az=-40, el=20, lens=30, f=9, px=(540, 860))), (.5, V(at=(0, -.4, 1.05), across=6.6, az=-16, el=9, lens=32, f=9, px=(540, 830))), (1, V(at=(0, -.5, 1.05), across=5.9, az=6, el=5, lens=34, f=9, px=(540, 830)))]),
 dict(n='14 offer', a=24.12, take='offer', clock=[(24.12, 0), (28.7, 4.58)], shake=.35, light=[L(GOLD, az=-146, el=36, at=(-3.2, -1, 4)), L(GOLD, az=-138, el=31, at=(2.0, -1, 4))], light_linear=True,
      cam=[(0, V(at=(0, .5, 8.3), across=7.9, az=-16, el=5, lens=40, f=11, px=(540, 760), focus=(0, 0, 6))), (.62, V(at=(0, -.6, 3.6), across=6.6, az=-5, el=7, lens=40, f=11, px=(540, 800), focus=(0, -.6, 4))), (1, V(at=(0, -.6, 3.25), across=6.35, az=2, el=8, lens=40, f=11, px=(540, 800), focus=(0, -.6, 4)))]),
]
