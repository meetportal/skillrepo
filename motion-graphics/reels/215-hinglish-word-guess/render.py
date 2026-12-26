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

def glaze():
    """hand painted, fired glaze: uneven pigment, hair cracks, dust in the cracks, a surface that is never quite flat"""
    if os.path.exists(TEX+'/glaze_nor.png'): return
    N = 2048; q = np.random.default_rng(3)
    def noise(s): z = q.standard_normal((N, N), dtype=np.float32); z = np.fft.irfft2(np.fft.rfft2(z)*np.exp(-2*(np.pi*s/N)**2*(np.fft.fftfreq(N)[:, None]**2+np.fft.rfftfreq(N)[None]**2)*N*N), s=(N, N)); return (z/z.std()).astype(np.float32)
    P = q.uniform(0, N, (900, 2)); d1 = np.full((N, N), 1e9, np.float32); d2 = d1.copy(); y, x = np.mgrid[0:N, 0:N].astype(np.float32); x = x+7*noise(16); y = y+7*noise(16)
    lab = cv2.Subdiv2D
    from scipy.spatial import cKDTree
    PP = np.concatenate([P+[a*N, b*N] for a in (-1, 0, 1) for b in (-1, 0, 1)]); D, _ = cKDTree(PP).query(np.stack([x, y], -1).reshape(-1, 2), k=2, workers=4); e = (D[:, 1]-D[:, 0]).reshape(N, N).astype(np.float32)
    crack = np.exp(-(e/1.5)**2)*np.clip(.55+.5*noise(90), 0, 1); brush = noise(40)*.35+noise(8)*.2+cv2.blur(noise(3), (61, 1))*.9; stain = np.clip(noise(150)-.7, 0, 2)
    c = np.clip(.90+.055*brush-.33*crack-.07*stain, 0, 1); cv2.imwrite(TEX+'/glaze_c.png', cv2.merge([(c*255).astype(np.uint8)]*3))
    r = np.clip(.10+.03*np.abs(noise(30))+.4*crack+.16*stain, .05, 1); cv2.imwrite(TEX+'/glaze_r.png', cv2.merge([(r*255).astype(np.uint8)]*3))
    h = noise(70)*5+noise(22)*.8-1.2*crack; gx, gy = np.roll(h, -1, 1)-np.roll(h, 1, 1), np.roll(h, -1, 0)-np.roll(h, 1, 0); n = np.stack([-gx, gy, np.full_like(h, 2)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); cv2.imwrite(TEX+'/glaze_nor.png', ((n[..., ::-1]*.5+.5)*255).astype(np.uint8))

def scene():
    glaze()
    S = wc.Scene()
    for n, d in W.MATS.items():
        if 'e' in d: S.mat(n, (0, 0, 0), kind='lamp', glow=np.array(d['c'])*d['e']); continue
        kw = dict(base=d['c'], rough=d.get('r', .5), metal=d.get('metal', 0))
        if d.get('coat'): kw.update(f0=.05, wear=.1, wear_size=.35)
        elif 'tex' in d: kw.update(scan=d['tex'], scale=d['s'], bump=1.1, wear=.42, wear_size=1.3, rough=1.0)
        else: kw.update(wear=.35, wear_size=.2)
        if n == 'petal': kw['trans'] = .5
        S.mat(n, **kw)
        if d.get('coat'): f = S.matl[S.mats[n]]; f[11], f[12], f[13] = (S.image(TEX+'/'+k, c) for k, c in (('glaze_c.png', False), ('glaze_r.png', False), ('glaze_nor.png', False))); f[3] = 1; f[14] = 1.4; f[15] = .55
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
            m2 = B_.get(n, m); k = sum(ord(c)*(i*37+11) for i, c in enumerate(n)); inst.append((n, [m, m2] if np.abs(m-m2).max() > 1e-5 else [m], (1, 1, 1), (0, 0, 0), (k*.371 % 1.4, k*.173 % 1.4, k*.617 % 1.4)))
        sun, sky, L, ex = F.light(t); lr = []
        if sun:
            az, el, pw, col, ang = sun; az, el = math.radians(az), math.radians(el); d = np.array([math.sin(az)*math.cos(el), math.cos(az)*math.cos(el), math.sin(el)]); r = np.zeros(20, np.float32); D = 400; R = D*math.tan(math.radians(ang)/2)
            r[0] = 1; r[1:4] = d*D; r[13] = R; r[14] = 0; r[10:13] = np.array(col)*pw/(math.pi*(R/D)**2); lr.append(r)
        for l in L:
            if l[2] > 1e-3: lr.append(wc.light_row(dict(at=np.array(l[1], float), to=np.array(l[5], float) if len(l) > 5 else None, size=(l[4], l[4]), power=l[2], colour=np.array(l[3], float), radius=l[4], cone=None, seen=0, reach=0, haze=False)))
        hi, lo = s.sky.tone(sky); env = (hi, lo*1.0); B = s.tr.render(inst, lr or [np.zeros(20)], rows, size, spp, tuple((hi+lo)/2*.2), env, clampb=5)
        if raw: return B
        hole = np.clip(1-np.linalg.norm(B[2], axis=-1), 0, 1); hole = np.where(hole > .12, hole, 0)[..., None]
        if hole.max() > 0:
            v = s.sky.view(sky, rows[0], size); w, h = size; ys = np.arange(h); dz = rows[0][11]+(1-(ys+.5)/h*2)*rows[0][12]*rows[0][8]; dz = np.clip(dz*.5+.5, 0, 1)[:, None, None]; B[0][:] = np.maximum(0, B[0]+hole*(v-(env[1]*(1-dz)+env[0]*dz)).astype(np.float32))
        B = list(B); B[0] = s.dev.clean(B[0], B[1], B[2]); s.puffs(B, F.dust(t), rows[0], size, (hi+lo)*.5, sun)
        look = dict(exposure=.5+ex, glow=.3, glow_from=1.3, vignette=.3, contrast=1.06, saturation=1.03, grain=.008, white=(1.0, .985, 1.0)); look.update(F.look(t) if hasattr(F, 'look') else {})
        c, s.dev.clean = s.dev.clean, lambda a, b, d: a
        try: return s.dev.develop(B, look, f)
        finally: s.dev.clean = c
    def puffs(s, B, D, cam, size, amb, sun):
        if not D: return
        if not hasattr(s, 'soft'):
            q = np.random.default_rng(5); s.soft = []; y, x = np.mgrid[-1:1:256j, -1:1:256j].astype(np.float32); rr = np.sqrt(x*x+y*y)
            for _ in range(8):
                n = sum(cv2.resize(q.standard_normal((k, k)).astype(np.float32), (256, 256), interpolation=cv2.INTER_CUBIC)*a for k, a in ((4, .5), (8, .3), (16, .18), (32, .1))); s.soft.append(np.clip(1.15-rr*1.25+.45*n*(1-rr*.5), 0, 1)**1.5*np.clip(1.6*(1-rr), 0, 1))
        w, h = size; col = (np.array([.62, .44, .31])*(amb*1.3+(np.array(sun[3])*sun[1]*0+np.array(sun[3])*sun[2]*.16 if sun else .05))).astype(np.float32)
        for p, r, a, i in sorted(D, key=lambda d: -float((d[0]-cam[:3])@cam[9:12])):
            (q,), z = wc.project(cam, p, size); z = float(z[0]); R = r/(z*cam[12])*h/2
            if z < .7 or R < 2: continue
            x0, y0 = int(q[0]-R), int(q[1]-R); n = int(2*R)+1; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(w, x0+n), min(h, y0+n)
            if X1 <= X0 or Y1 <= Y0: continue
            M = np.array([[256/n, 0, (X0-x0)*256/n], [0, 256/n, (Y0-y0)*256/n]], np.float32); m = cv2.warpAffine(s.soft[i % 8], M, (X1-X0, Y1-Y0), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
            m = m*np.clip((B[4][Y0:Y1, X0:X1]-z+r*.5)/r, 0, 1)*a*min(1, (z-.7)/1.5); b = B[0][Y0:Y1, X0:X1]; b += (col-b)*m[..., None]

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
