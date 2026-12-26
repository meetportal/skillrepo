"""Film B through the camera of tools/word_core.py (the lead's tracer): python render.py OUT SCALE SPP [frames a-b/step ...]"""
import sys, os, math, time, pathlib, numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../tools'))
import word_core as wc, world as W, film as F
TEX = os.path.join(HERE, '../../out/b/tex')
SHUT = .5/F.FPS

def normals(v, f, deg=34):
    """smooth where neighbouring faces are nearly flush, sharp elsewhere"""
    p = v[f]; g = np.cross(p[:, 1]-p[:, 0], p[:, 2]-p[:, 0]); a = np.linalg.norm(g, axis=1, keepdims=True); g = g/np.maximum(a, 1e-14)
    _, key = np.unique(np.round(v, 5), axis=0, return_inverse=True); k = key.reshape(-1)[f].reshape(-1); fi = np.repeat(np.arange(len(f)), 3); o = np.argsort(k, kind='stable'); st = np.flatnonzero(np.r_[True, np.diff(k[o]) > 0, True])
    N = np.repeat(g, 3, 0).copy(); c = math.cos(math.radians(deg))
    for s, e in zip(st[:-1], st[1:]):
        i = o[s:e]; G = g[fi[i]]; m = (G@G.T > c)*a[fi[i], 0][None]; n = m@G; l = np.linalg.norm(n, axis=1, keepdims=True); N[i] = np.where(l > 1e-12, n/np.maximum(l, 1e-12), G)
    return N.reshape(-1, 3, 3)

def scene():
    S = wc.Scene()
    for n, d in W.MATS.items():
        if 'e' in d: S.mat(n, (0, 0, 0), kind='lamp', glow=np.array(d['c'])*d['e']); continue
        kw = dict(base=d['c'], rough=d.get('r', .5), metal=d.get('metal', 0))
        if d.get('coat'): kw.update(f0=.05, wear=.1, wear_size=.35)
        elif 'tex' in d: kw.update(scan=d['tex'], scale=d['s'], bump=1.1, wear=.42, wear_size=1.3, rough=1.0)
        else: kw.update(wear=.35, wear_size=.2)
        if n == 'petal': kw['trans'] = .5
        S.mat(n, **kw)
    O = W.build()
    for n, o in O.items():
        P = S.fixed if not o.get('mover') else S.mover(n); m = np.array([S.mat_id(x) for x in o['m']])
        p = np.eye(4)
        if 'at' in o: p[:3, 3] = o['at']
        P.raw(o['v'], o['f'], normals(o['v'], o['f']), None, m, p)
    return S

class Sky:
    def __init__(s): s.h = {}
    def get(s, name):
        if name not in s.h: s.h[name] = np.minimum(cv2.imread(f'{TEX}/{name}.hdr', cv2.IMREAD_UNCHANGED)[..., ::-1].astype(np.float32), 6)
        return s.h[name]
    def tone(s, sky):
        h = s.get(sky[0]); a = h.shape[0]; tint = np.array(sky[3])*sky[1]; return h[:a*2//5].mean((0, 1))*tint, h[a*2//5:a//2].mean((0, 1))*tint
    def view(s, sky, cam, size):
        w, h = size; y, x = np.mgrid[0:h, 0:w].astype(np.float32); th = cam[12]
        d = cam[9:12]+((x+.5)/w*2-1)[..., None]*th*w/h*cam[3:6]+(1-(y+.5)/h*2)[..., None]*th*cam[6:9]; d /= np.linalg.norm(d, axis=-1, keepdims=True)
        im = s.get(sky[0]); H, Wd = im.shape[:2]; u = (.5-np.arctan2(d[..., 1], d[..., 0])/(2*np.pi)+sky[2]/360) % 1*Wd; v = np.arccos(np.clip(d[..., 2], -1, 1))/np.pi*H
        return cv2.remap(im, u.astype(np.float32), np.minimum(v, H/2-2).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)*np.array(sky[3], np.float32)*sky[1]

class Film:
    def __init__(s, threads=4): s.S = scene(); s.tr = wc.Tracer(s.S, threads); s.sky = Sky(); s.dev = wc.Developer()
    def render(s, f, size, spp, raw=False):
        t = f/F.FPS; t2 = t+SHUT; t2 = t2 if F.shot(t2) == F.shot(t) else t; A, B_ = F.pose(t), F.pose(t2)
        c1, c2 = F.cam(t), F.cam(t2); rows = np.stack([wc.cam_row(c[0], c[1], c[2], c[4], c[5], c[3]) for c in (c1, c2)])
        inst = [('_set', [np.eye(4)], (1, 1, 1), (0, 0, 0), (0, 0, 0))]
        for n, m in A.items():
            m2 = B_.get(n, m); inst.append((n, [m, m2] if np.abs(m-m2).max() > 1e-5 else [m], (1, 1, 1), (0, 0, 0), (0, 0, 0)))
        sun, sky, L, ex = F.light(t); lr = []
        if sun:
            az, el, pw, col, ang = sun; az, el = math.radians(az), math.radians(el); d = np.array([math.sin(az)*math.cos(el), math.cos(az)*math.cos(el), math.sin(el)]); r = np.zeros(20, np.float32); D = 400; R = D*math.tan(math.radians(ang)/2)
            r[0] = 1; r[1:4] = d*D; r[13] = R; r[14] = 0; r[10:13] = np.array(col)*pw/(math.pi*(R/D)**2); lr.append(r)
        for l in L:
            if l[2] > 1e-3: lr.append(wc.light_row(dict(at=np.array(l[1], float), to=np.array(l[5], float) if len(l) > 5 else None, size=(l[4], l[4]), power=l[2], colour=np.array(l[3], float), radius=l[4], cone=None, seen=0, reach=0, haze=False)))
        hi, lo = s.sky.tone(sky); env = (hi, lo*1.0); B = s.tr.render(inst, lr or [np.zeros(20)], rows, size, spp, tuple((hi+lo)/2*.16), env, clampb=5)
        if raw: return B
        hole = np.clip(1-np.linalg.norm(B[2], axis=-1), 0, 1); hole = np.where(hole > .12, hole, 0)[..., None]
        if hole.max() > 0:
            v = s.sky.view(sky, rows[0], size); w, h = size; ys = np.arange(h); dz = rows[0][11]+(1-(ys+.5)/h*2)*rows[0][12]*rows[0][8]; dz = np.clip(dz*.5+.5, 0, 1)[:, None, None]; B[0][:] = np.maximum(0, B[0]+hole*(v-(env[1]*(1-dz)+env[0]*dz)).astype(np.float32))
        look = dict(exposure=.62+ex, glow=.3, glow_from=1.3, vignette=.3, contrast=1.06, saturation=1.12, grain=.008, white=(1.02, 1, .97)); look.update(F.look(t) if hasattr(F, 'look') else {})
        return s.dev.develop(B, look, f)

def frames(args):
    fr = []
    for a in args:
        if '-' in a: r, *st = a.split('/'); x, y = map(int, r.split('-')); fr += range(x, y+1, int(st[0]) if st else 1)
        else: fr.append(int(a))
    return fr or list(range(870))
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); k = float(sys.argv[2]); size = (round(540*k)*2, round(960*k)*2); spp = int(sys.argv[3]); t0 = time.time(); X = Film(); print('ready', round(time.time()-t0, 1), X.tr.tris, flush=True); t0 = time.time(); n = 0; ext = 'png' if k == 1 else 'jpg'
    for f in frames(sys.argv[4:]):
        p = out/f'{f:04d}.{ext}'
        if p.exists(): continue
        im = X.render(f, size, spp); q = out/f'tmp{os.getpid()}.{ext}'; cv2.imwrite(str(q), im[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 1]); q.rename(p); n += 1
        if n % 10 == 0: print(f, round((time.time()-t0)/n, 2), 's each', flush=True)
    print('done', n, round((time.time()-t0)/max(n, 1), 2), 's each')
