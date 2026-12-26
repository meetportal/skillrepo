"""Rigid body takes of reel 181, solved once with Bullet and saved. Units: u = 4.5 cm, time in real seconds.
/opt/pb/bin/python sim181.py <take> <out folder> [seeds]     (python 3.12 with pybullet)"""
import sys, os, json, math, random, numpy as np, pybullet as p
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shapes
K = 4.67; G = 9.81/.045/K/K; DT = 1/480; REC = 4; FPS = K/(DT*REC)          # samples per real second
BELL = .86
def quat(rz=0, rx=0, ry=0): return p.getQuaternionFromEuler([math.radians(rx), math.radians(ry), math.radians(rz)])
def bell_obj(k):
    from scipy.spatial import ConvexHull
    fn = f'/tmp/bell181_{os.getpid()}.obj'
    if not os.path.exists(fn):
        o, n = [], 1
        for i, part in enumerate(shapes.kettlebell()[2]):
            P = np.array(part)*k; h = ConvexHull(P); o.append(f'o part{i}'); o += ['v %.5f %.5f %.5f' % tuple(q) for q in P]; c = P.mean(0)
            for t in h.simplices:
                a, b, d = P[t]; t = t if np.dot(np.cross(b-a, d-a), a-c) > 0 else t[::-1]; o.append('f %d %d %d' % tuple(t+n))
            n += len(P)
        open(fn, 'w').write('\n'.join(o))
    return fn
class Take:
    def __init__(s, secs, fric=.55, rest=.18):
        s.c = p.connect(p.DIRECT); s.secs, s.fr, s.re = secs, fric, rest; s.ids, s.meta, s.kin, s.act = [], [], {}, []
        p.setGravity(0, 0, -G, physicsClientId=s.c); p.setPhysicsEngineParameter(fixedTimeStep=DT, numSolverIterations=70, physicsClientId=s.c)
        s.static((0, 0, -.5), (60, 60, .5))
    def static(s, c, h, fr=.6):
        b = p.createMultiBody(0, p.createCollisionShape(p.GEOM_BOX, halfExtents=h, physicsClientId=s.c), basePosition=c, physicsClientId=s.c)
        p.changeDynamics(b, -1, lateralFriction=fr, restitution=.25, physicsClientId=s.c); return b
    def add(s, id, size, at, q=(0, 0, 0, 1), col='yel', shape='box', dens=1., wait=None, fr=None, **m):
        gap = .012
        if shape == 'box': cs = p.createCollisionShape(p.GEOM_BOX, halfExtents=[a/2-gap/2 for a in size], physicsClientId=s.c); mass = dens*size[0]*size[1]*size[2]
        elif shape == 'disc': cs = p.createCollisionShape(p.GEOM_CYLINDER, radius=size[0]/2, height=size[2], physicsClientId=s.c); mass = dens*.785*size[0]**2*size[2]
        else:
            k = size; cs = p.createCollisionShape(p.GEOM_MESH, fileName=bell_obj(k), physicsClientId=s.c); mass = dens*34*k**3
        b = p.createMultiBody(mass, cs, basePosition=at, baseOrientation=q, physicsClientId=s.c)
        p.changeDynamics(b, -1, lateralFriction=fr or s.fr, restitution=s.re, rollingFriction=.004, spinningFriction=.004, linearDamping=.01, angularDamping=.03, contactProcessingThreshold=0, physicsClientId=s.c)
        if shape == 'bell': p.changeDynamics(b, -1, rollingFriction=.12, spinningFriction=.08, angularDamping=.25, restitution=.08, physicsClientId=s.c)
        i = len(s.ids); s.ids.append(b); s.meta.append(dict(id=id, size=size, col=col, shape=shape, **m)); s.kin[i] = None
        if wait is not None: s.hold(i, wait)
        return i
    def hold(s, i, until, path=None):
        """fixed (or carried along path(t) -> pos, quat) until its moment"""
        pos, q = p.getBasePositionAndOrientation(s.ids[i], physicsClientId=s.c); s.kin[i] = (until, path or (lambda t: (pos, q)))
    def at(s, t, fn): s.act.append([t, fn])
    def run(s):
        n = int(s.secs*K/DT); out = np.zeros((n//REC+1, len(s.ids), 7), np.float32); hits = []; seen = set(); s.act.sort(key=lambda a: a[0]); mass = [p.getDynamicsInfo(b, -1, physicsClientId=s.c)[0] for b in s.ids]
        for i, k in s.kin.items():
            if k: p.changeDynamics(s.ids[i], -1, mass=0, physicsClientId=s.c); p.setCollisionFilterGroupMask(s.ids[i], -1, 1, 1 if k[2:] else 1, physicsClientId=s.c)
        last = {}
        for f in range(n):
            t = f*DT/K
            for i, k in list(s.kin.items()):
                if not k: continue
                if t >= k[0]:
                    a, b_ = k[1](k[0]-.004), k[1](k[0]); v = [(y-x)/.004/K for x, y in zip(a[0], b_[0])]
                    p.changeDynamics(s.ids[i], -1, mass=mass[i], physicsClientId=s.c); p.resetBaseVelocity(s.ids[i], v, [0, 0, 0], physicsClientId=s.c); s.kin[i] = None
                else:
                    a, b_ = k[1](t), k[1](t+DT/K); p.resetBasePositionAndOrientation(s.ids[i], *a, physicsClientId=s.c)
                    p.resetBaseVelocity(s.ids[i], [(y-x)/DT for x, y in zip(a[0], b_[0])], [0, 0, 0], physicsClientId=s.c)
            while s.act and t >= s.act[0][0]: s.act.pop(0)[1]()
            if f % REC == 0:
                for j, b in enumerate(s.ids):
                    a, q = p.getBasePositionAndOrientation(b, physicsClientId=s.c); out[f//REC, j, :3] = a; out[f//REC, j, 3:] = q
            p.stepSimulation(physicsClientId=s.c)
            if f % REC == 0:
                for c in p.getContactPoints(physicsClientId=s.c):
                    if c[9] > 0:
                        k = (min(c[1], c[2]), max(c[1], c[2])); imp = c[9]*DT
                        if k not in last or f-last[k] > 60:
                            hits.append((round(t, 4), k[0]-1, k[1]-1, round(float(imp), 3), [round(x, 2) for x in c[5]]))
                        last[k] = f
        p.disconnect(s.c); return out[:n//REC], hits, s.meta
def save(name, folder, r, **extra):
    out, hits, meta = r; np.savez_compressed(f'{folder}/{name}.npz', x=out); json.dump(dict(fps=FPS, meta=meta, hits=hits, **extra), open(f'{folder}/{name}.json', 'w')); print(name, out.shape, extra)

# ------------------------------------------------------------------ takes
MIX = ['tur', 'yel', 'pnk', 'grn', 'org', 'blu', 'crm', 'yel', 'tur', 'org', 'grn', 'pnk']
def fall(seed, n=12, rec=False):
    R = random.Random(seed); T = Take(2.8, fric=.42, rest=.22)
    T.add('BASE', (3, 1.3, 1.1), (0, 0, .55), quat(R.uniform(-3, 3)), 'crm', text='NAYA INBOX'); z = 1.1; x = y = 0
    for i in range(n):
        x += R.uniform(-.09, .09); y += R.uniform(-.09, .09); x *= .9; y *= .9
        T.add(f'c{i}', (1, 1, 1), (x, y, z+.5), quat(R.uniform(-9, 9)), MIX[i % 12]); z += 1.0
    drop = R.uniform(1.6, 2.2); bx, by = R.uniform(-.5, .5), R.uniform(-.35, .5)
    b = T.add('BIG', BELL, (bx, by, z+drop+shapes.HT*BELL/2), quat(R.uniform(-8, 8), R.uniform(-3, 3), R.uniform(-3, 3)), 'blk', 'bell', dens=.62, wait=.05)
    return T.run()+(z,)
def word_at_rest(x, meta, want=4, az=0, el=52):
    """best left to right line of cubes at rest as seen by the camera: (score, [(cube, face axis, turn)])"""
    from scipy.spatial.transform import Rotation as Ro
    a, e = math.radians(az), math.radians(el); right = np.array([math.cos(a), math.sin(a), 0]); up = np.array([-math.sin(a)*math.sin(e), math.cos(a)*math.sin(e), math.cos(e)]); to = np.array([math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e)])
    c = []
    for i, m in enumerate(meta):
        if m['shape'] != 'box' or tuple(m['size']) != (1, 1, 1): continue
        P, q = x[-1, i, :3], x[-1, i, 3:]; M_ = Ro.from_quat(q).as_matrix()
        if P[2] > .62 or abs(P).max() > 9: continue
        k = int(np.argmax(np.abs(M_[2]))); yaw = None
        A = M_[:, (k+1) % 3]; ang = math.degrees(math.atan2(A@np.array([-math.sin(a), math.cos(a), 0]), A@right)); ang = (ang+45) % 90-45
        c.append((float(P@right), float(P@up), i, abs(ang)))
    c.sort(); best = (1e9, None); bell = next(i for i, m in enumerate(meta) if m['shape'] == 'bell'); bp = x[-1, bell, :3]
    def go(sel, k0):
        nonlocal best
        if len(sel) == want:
            X = [s[0] for s in sel]; Y = [s[1] for s in sel]; d = np.diff(X); fit = np.polyfit(X, Y, 1); r = np.abs(np.polyval(fit, X)-Y).max()
            blockers = sum(1 for o in c if o not in sel and X[0]-1 < o[0] < X[-1]+1 and abs(o[1]-np.polyval(fit, o[0])) < 1.25)
            s = r*2.2+abs(fit[0])*3.0+(d.max()-d.min())*1.1+max(0, d.mean()-1.7)*1.5+max(s[3] for s in sel)/16+blockers*1.6
            bx, by = float(bp@right), float(bp@up)
            if X[0]-2.2 < bx < X[-1]+2.2 and by-np.polyval(fit, bx) < 2.6: s += 3
            if s < best[0]: best = (s, [q[2] for q in sel], X, Y)
            return
        for k in range(k0, len(c)):
            if sel and not 1.12 < c[k][0]-sel[-1][0] < 2.6: continue
            if sel and abs(c[k][1]-sel[-1][1]) > .8: continue
            go(sel+[c[k]], k+1)
    go([], 0); return best
def hidden(x, sel, az):
    """the letter faces must not be readable while the tower stands: on the first picture they may look left, away, up or down
    (seen from the later camera), or right, away, up, down. Returns the side they need the early cameras to avoid, or None"""
    from scipy.spatial.transform import Rotation as Ro
    a = math.radians(az); rt = np.array([math.cos(a), math.sin(a), 0]); aw = np.array([-math.sin(a), math.cos(a), 0]); L = Rr = False
    for i in sel:
        M1 = Ro.from_quat(x[-1, i, 3:]).as_matrix(); k = int(np.argmax(np.abs(M1[2]))); n0 = Ro.from_quat(x[0, i, 3:]).as_matrix()[:, k]*np.sign(M1[2, k])
        if n0@aw < -.5: return None
        L |= n0@rt < -.5; Rr |= n0@rt > .5
    return None if L and Rr else 'left' if L else 'right' if Rr else 'any'
def judge_fall(seed):
    out, hits, meta, z = fall(seed); x = out; late = np.abs(x[-1, :, :3]-x[-40, :, :3]).max(); best = (99,)
    if late > .02: return (99, seed)
    bp = x[-1, -1, :3]; top = x[:, 1:-1, 2].max(1); hit = next(h[0] for h in hits if h[2] == len(meta)-1 or h[1] == len(meta)-1); fallen = np.argmax(top < z*.72)/FPS
    for az in range(-180, 180, 15):
        r = word_at_rest(x, meta, az=az)
        if r[1] is None: continue
        h = hidden(x, r[1], az)
        if h is None: continue
        a = math.radians(az); c = x[-1][r[1]][:, :3].mean(0); d = bp-c; dx = abs(d[0]*math.cos(a)+d[1]*math.sin(a)); dy = -d[0]*math.sin(a)+d[1]*math.cos(a)
        s = r[0]+max(0, math.hypot(dx, dy)-6)*.12+(1.5 if dy < -1 else 0)+(4 if fallen-hit < .10 else 0)
        if s < best[0]: best = (round(float(s), 2), seed, r[1], az, round(hit, 3), round(float(fallen), 3), h, [round(float(dx), 1), round(float(dy), 1)])
    return best if len(best) > 1 else (99, seed)

# ---- warm-up: a block a day, three domains in three colours, each two wide, four deep
TOW = [(-3.05, 'yel'), (0, 'tur'), (3.05, 'pnk')]; H = 5
def bricks(R):
    for l in range(H):
        for k, (x, c) in enumerate(TOW):
            for j in range(4): yield l, k, j, (x+R.uniform(-.05, .05), -1.56+j*1.04+R.uniform(-.012, .012), l+.5), quat(R.uniform(-1.0, 1.0)), c
def lower(T, i, at, q, t, up=13., secs=.42, let=.05):
    """an unseen hand brings a block down and lets go just above its place at time t"""
    T.hold(i, t, lambda tt: ((at[0], at[1], at[2]+let+(70 if (t-tt)/secs > 1 else up*max(0, (t-tt)/secs)**2.2)), q))
def days(seed=3):
    """order of arrival: front row first, so that the growth is seen; one brick every .16 s"""
    R = random.Random(seed); T = Take(8.8, rest=.12); B = sorted(bricks(R), key=lambda b: (b[0], b[2], b[1])); arr = {}
    for n, (l, k, j, at, q, c) in enumerate(B):
        t = .70+n*.125; i = T.add(f't{k}.{l}.{j}', (2, 1, 1), (at[0], at[1], at[2]+.06), q, c, wait=t); arr[f't{k}.{l}.{j}'] = t
        lower(T, i, at, q, t)
    return T.run(), arr
def steps(times):
    """thoda aaj, thoda zyada kal: one block, two blocks, three blocks. times: when the five that come lie down"""
    R = random.Random(9); T = Take(max(times)+1.2, rest=.12); n = 0
    for k, (x, c) in enumerate(TOW):
        for l in range(k+1):
            at, q = (x+R.uniform(-.07, .07)*(l > 0), -1.56+R.uniform(-.05, .05), l+.5), quat(R.uniform(-3, 3)); i = T.add(f't{k}.{l}.0', (2, 1, 1), at, q, c)
            if k: lower(T, i, at, q, times[n], 9., .40, .12); n += 1
    return T.run()
def ease(a): a = min(1, max(0, a)); return a*a*(3-2*a)
def hold(seed=5):
    R = random.Random(seed); T = Take(6.0, rest=.10, fric=.7)
    for l, k, j, at, q, c in bricks(random.Random(3)): T.add(f't{k}.{l}.{j}', (2, 1, 1), at, q, c)
    for j in range(4): T.add(f'deck{j}', (8.3, .98, .5), (0, -1.56+j*1.04, H+.25), quat(R.uniform(-.25, .25)), 'wood')
    z0 = H+.5+shapes.HT*BELL/2; T0 = 1.6
    def path(t):
        a = min(1, t/T0); z = z0+.012+7.5*(1-a)**2.0; sw = (1-a)*3.0*math.sin(t*3.1); return ((.02+sw*.12, 1.0, z), quat(0, 0, sw))
    b = T.add('BIG', BELL, path(0)[0], (0, 0, 0, 1), 'blk', 'bell', dens=.62); T.hold(b, T0+.02, path)
    for n, ch in enumerate('INBOX'):
        at, q = ((n-2)*1.07+R.uniform(-.03, .03), -1.52+R.uniform(-.03, .03), H+1.0), quat(R.uniform(-4, 4)); i = T.add(f'in{n}', (1, 1, 1), at, q, 'grn', text=ch); lower(T, i, at, q, 3.0+n*.075, 9., .30, .55)
    return T.run()
def selfbuild(seed):
    R = random.Random(seed); T = Take(2.4, rest=.2)
    ids = []
    for n, ch in enumerate('INFRA'): ids.append(T.add(f'f{n}', (1, 1, 1), ((n-2)*1.02, 0, .5), quat(), 'blu', text=ch))
    for n, ch in enumerate('MAIL'): ids.append(T.add(f'm{n}', (1, 1, 1), ((n-1.5)*1.02, 0, 1.5), quat(), 'blu', text=ch))
    def go():
        for i in ids:
            P = p.getBasePositionAndOrientation(T.ids[i], physicsClientId=T.c)[0]; k = 1/1.0
            p.resetBaseVelocity(T.ids[i], [P[0]*R.uniform(.9, 2.1)+R.uniform(-1, 1), R.uniform(-3.6, 1.6), R.uniform(1.5, 4.5)+P[2]], [R.uniform(-5, 5) for _ in 'abc'], physicsClientId=T.c)
    T.at(.05, go); return T.run()
def judge_build(seed):
    x = selfbuild(seed)[0][-1]; e = np.abs(x[:, 0]).max(); d = min(np.hypot(*(x[i, :2]-x[j, :2])) for i in range(9) for j in range(i)); up = sum(x[:, 2] > .6)
    turn = np.abs(x[:, 3:6]).max(1); return (max(0, e-3.6)*3+max(0, -x[:, 1].min()-3)*2+up*1.5+max(0, 1.25-d)*3+(turn < .3).sum()*.6, seed)
ROWS = [  # words, height, colour, from the top terrace down
 (('FREE', 'MEIN'), 1.32, 'yel'), (('START', 'KARO'), 1.32, 'yel'), (('PAISE', 'TAB'), .95, 'tur'), (('JAB', 'KAAM', 'KARE'), .95, 'tur')]
WID = {'FREE': 2.75, 'MEIN': 2.95, 'START': 3.05, 'KARO': 2.65, 'PAISE': 3.35, 'TAB': 2.35, 'JAB': 1.7, 'KAAM': 2.05, 'KARE': 1.95}
def offer(times, seed=1):
    """times: real seconds at which each word touches its terrace"""
    R = random.Random(seed); T = Take(max(times)+2.6, rest=.14, fric=.6); z = [0]; base = .95
    T.add('site', (5.75, .95, base), (0, -2.0, base/2), quat(.3), 'pnk', text='mailinfra.co'); lower(T, 0, (0, -2.0, base/2), quat(.3), 1.07, 8., .34, .3); lev = base; n = 0; tops = []
    for r in range(len(ROWS)-1, -1, -1): tops.append((r, lev)); lev += ROWS[r][1]
    T.add('foot', (6.0, 7, .2), (0, 2.05, -3), col='wood')                       # unused, keeps the list readable
    for r, zb in tops:
        y = -1.0+(3-r)*1.0
        T.add(f'step{r}', (5.9, 1.0, zb), (R.uniform(-.03, .03), y, zb/2), quat(0), 'wood')
    T.add('back', (5.9, 4.4, lev), (0, 3.0+1.72, lev/2), quat(0), 'wood')
    T.add('BIG', BELL, (0, 4.9, lev+shapes.HT*BELL/2+.005), quat(0), 'blk', 'bell', dens=.62)
    for r, (ws, h, c) in enumerate(ROWS):
        zb = dict(tops)[r]; y = -1.0+(3-r)*1.0; W = sum(WID[w] for w in ws)+.06*(len(ws)-1); x = -W/2
        for w in ws:
            q = quat(R.uniform(-1.0, 1.0), 0, R.uniform(-1.2, 1.2)); at = (x+WID[w]/2, y-.02+R.uniform(-.03, .03), zb+h/2)
            i = T.add(w, (WID[w], .9, h), at, q, c, text=w); lower(T, i, at, q, max(.02, times[n]-.066), 10., .30, .5); x += WID[w]+.06; n += 1
    # the coin: rolls in on its edge from the right after the last word and falls flat
    t0 = max(times)+.10
    at, q = (.95, -4.75, 1.15), quat(20, 24, 6); c = T.add('coin', (1.45, 1.45, .2), at, q, 'gold', 'disc', dens=2.); lower(T, c, at, q, t0, 11., .30, .5)
    p.changeDynamics(T.ids[c], -1, restitution=.30, lateralFriction=.45, rollingFriction=0, spinningFriction=0, angularDamping=.05, linearDamping=.05, physicsClientId=T.c)
    T.at(t0+.001, lambda: p.resetBaseVelocity(T.ids[c], [0, 0, -1.2], [.3, .2, 5.0], physicsClientId=T.c)); return T.run()

if __name__ == '__main__':
    take, folder = sys.argv[1:3]; n = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3].isdigit() else 100
    if take == 'fall':
        s0 = int(sys.argv[4]) if len(sys.argv) > 4 else 0
        r = []
        with Pool(3) as P:
            for q in P.imap_unordered(judge_fall, range(s0, s0+n)):
                r.append(q)
                if q[0] < 3.4: print(q, flush=True)
        r.sort(key=lambda q: q[0])
        q = r[0]; out = fall(q[1]); save('fall_best', folder, out[:3], seed=q[1], word=q[2], az=q[3], hit=q[4], side=q[6])
    if take == 'days': r, arr = days(); save('days', folder, r, arrive=arr)
    if take == 'steps': save('steps', folder, steps(json.loads(sys.argv[3])))
    if take == 'hold': r = hold(); save('hold', folder, r)
    if take == 'build':
        with Pool(4) as P: r = sorted(P.imap_unordered(judge_build, range(n)))
        print(r[:4]); save('build', folder, selfbuild(r[0][1]), seed=r[0][1])
    if take == 'offer': save('offer', folder, offer(json.loads(sys.argv[3])))
