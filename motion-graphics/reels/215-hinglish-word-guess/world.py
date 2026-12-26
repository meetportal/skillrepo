"""The stepwell of film B as plain meshes. Metres, z up, the great wall stands in y = 0 and looks to -y.
Nothing here knows a renderer: OBJ[name] = dict(v, f, m) with triangles and a material name per triangle."""
import os, math, numpy as np
import mapbox_earcut as earcut
from shapely.geometry import Polygon, MultiPolygon, box as sbox
from shapely import affinity
from shapely.ops import unary_union
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

HERE = os.path.dirname(os.path.abspath(__file__))
FONTDIR = os.path.join(HERE, '../../out/b/fonts')

# name: colour (linear), roughness, texture (Poly Haven name), metres per texture tile, metal, clearcoat
def srgb(h):
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    return tuple(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4))
MATS = {
 'wall':   dict(c=(1.06, .68, .52), r=.85, tex='sandstone_blocks_08', s=4.2),
 'steps':  dict(c=(1.04, .67, .53), r=.8, tex='sandstone_blocks_08', s=2.6),
 'pit':    dict(c=(.78, .58, .46), r=.8, tex='large_sandstone_blocks_01', s=3.2),
 'floor':  dict(c=(1.25, .84, .62), r=.7, tex='red_sandstone_pavement', s=3.0),
 'carved': dict(c=(1.16, .74, .56), r=.75, tex='marble_01', s=1.6),
 'dark':   dict(c=(.05, .035, .03), r=.9),
 'clay':   dict(c=srgb('#a3512f'), r=.8),
 'cobalt': dict(c=srgb('#1238a0'), r=.13, coat=1),
 'ivory':  dict(c=srgb('#efe4cc'), r=.16, coat=1),
 'gold':   dict(c=srgb('#e2a019'), r=.16, coat=1),
 'turq':   dict(c=srgb('#1c9fa6'), r=.15, coat=1),
 'red':    dict(c=srgb('#b81a12'), r=.2, coat=1),
 'green':  dict(c=srgb('#0d8a48'), r=.15, coat=1),
 'brass':  dict(c=(.78, .5, .17), r=.28, metal=1),
 'ink':    dict(c=srgb('#16255c'), r=.2, coat=1),
 'flame':  dict(c=(1, .45, .1), e=22),
 'petal':  dict(c=srgb('#f08a10'), r=.6),
 'leaf':   dict(c=(.07, .16, .03), r=.6),
}


class M:
    """A growing mesh."""
    def __init__(s): s.v, s.f, s.m, s.n = [], [], [], 0
    def add(s, v, f, m):
        v = np.asarray(v, float).reshape(-1, 3); f = np.asarray(f, int).reshape(-1, 3)
        s.v.append(v); s.f.append(f + s.n); s.m += [m] * len(f); s.n += len(v); return s
    def put(s, o, mat):
        v = np.concatenate(o.v); s.v.append(v @ mat[:3, :3].T + mat[:3, 3]); s.f.append(np.concatenate(o.f) + s.n)
        s.m += o.m; s.n += len(v); return s
    def box(s, c, d, m, b=.012, front=None):
        """centre, size, material, chamfer; `front` is another material for the side that looks to -y."""
        c, h = np.array(c, float), np.array(d, float) / 2; b = min(b, h.min() * .5)
        v, ix = [], {}
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1):
                    for a in range(3):
                        p = np.array([x, y, z]) * h; q = p - np.array([x, y, z]) * b; q[a] = p[a]
                        ix[x, y, z, a] = len(v); v.append(c + q)
        faces, mats = [], []
        def quad(p, mt):
            P = np.array([v[i] for i in p]); n = np.cross(P[1] - P[0], P[2] - P[0])
            if n @ (P.mean(0) - c) < 0: p = p[::-1]
            faces.append((p[0], p[1], p[2])); mats.append(mt)
            if len(p) == 4: faces.append((p[0], p[2], p[3])); mats.append(mt)
        for a in range(3):
            o = [i for i in range(3) if i != a]
            for g in (-1, 1):
                def k(p, q, ax, _a=a, _o=o, _g=g):
                    t = [0, 0, 0]; t[_a] = _g; t[_o[0]] = p; t[_o[1]] = q; return ix[t[0], t[1], t[2], ax]
                quad([k(-1, -1, a), k(1, -1, a), k(1, 1, a), k(-1, 1, a)], front if front and a == 1 and g < 0 else m)
        for a in range(3):
            o = [i for i in range(3) if i != a]
            for p in (-1, 1):
                for q in (-1, 1):
                    def k(w, ax):
                        t = [0, 0, 0]; t[a] = w; t[o[0]] = p; t[o[1]] = q; return ix[t[0], t[1], t[2], ax]
                    quad([k(-1, o[0]), k(1, o[0]), k(1, o[1]), k(-1, o[1])], m)
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1): quad([ix[x, y, z, 0], ix[x, y, z, 1], ix[x, y, z, 2]], m)
        base = s.n; s.v.append(np.array(v)); s.f.append(np.array(faces) + base); s.m += mats; s.n += len(v); return s
    def slab(s, poly, y0, y1, m, side=None, bev=0.0):
        """A shape drawn in x, z, standing between y0 (front, to the viewer) and y1."""
        side = side or m
        for P in (poly.geoms if hasattr(poly, 'geoms') else [poly]):
            if P.geom_type != 'Polygon' or P.area < 1e-6: continue
            P = P.simplify(.0008)
            rings = [np.array(P.exterior.coords)[:-1]] + [np.array(r.coords)[:-1] for r in P.interiors]
            ins = []
            for i, r in enumerate(rings):
                a2 = np.roll(r, -1, 0); area = ((r[:, 0] * a2[:, 1]) - (a2[:, 0] * r[:, 1])).sum()
                if (area > 0) != (i == 0): r = r[::-1]
                rings[i] = r
                e = np.roll(r, -1, 0) - r; e /= np.linalg.norm(e, axis=1)[:, None] + 1e-12
                n = np.stack([-e[:, 1], e[:, 0]], 1); q = n + np.roll(n, 1, 0)
                q /= np.maximum((q * q).sum(1), .35)[:, None] / 2 * 1.0 + 1e-9
                ins.append(r + q * bev if bev else r)
            flat = np.concatenate(ins); ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
            tri = np.array(earcut.triangulate_float64(flat, ends)).reshape(-1, 3)
            v = np.column_stack([flat[:, 0], np.full(len(flat), y0), flat[:, 1]])
            t = v[tri]; nrm = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])[:, 1]; tri[nrm > 0] = tri[nrm > 0][:, ::-1]
            s.add(v, tri, m)
            for r, q in zip(rings, ins):
                k = len(r); i = np.arange(k); j = (i + 1) % k
                L = [np.column_stack([q[:, 0], np.full(k, y0), q[:, 1]])]
                if bev: L.append(np.column_stack([r[:, 0], np.full(k, y0 + bev), r[:, 1]]))
                L.append(np.column_stack([r[:, 0], np.full(k, y1), r[:, 1]]))
                for a, b in zip(L, L[1:]):
                    s.add(np.concatenate([a, b]), np.concatenate([np.stack([i, j, j + k], 1), np.stack([i, j + k, i + k], 1)]), m if (bev and a is L[0]) else side)
        return s
    def lathe(s, prof, c, m, n=28, scale=(1, 1, 1)):
        p = np.array(prof, float); k = len(p); a = np.arange(n) / n * 2 * np.pi
        v = np.stack([np.outer(np.cos(a), p[:, 0]) * scale[0], np.outer(np.sin(a), p[:, 0]) * scale[1], np.tile(p[:, 1], (n, 1)) * scale[2]], -1).reshape(-1, 3) + np.array(c)
        i, j = np.meshgrid(np.arange(n), np.arange(k - 1), indexing='ij'); i2 = (i + 1) % n
        A, B, C, D = i * k + j, i2 * k + j, i2 * k + j + 1, i * k + j + 1
        return s.add(v, np.concatenate([np.stack([A, B, C], -1).reshape(-1, 3), np.stack([A, C, D], -1).reshape(-1, 3)]), m)
    def out(s): return dict(v=np.concatenate(s.v), f=np.concatenate(s.f), m=s.m)


_fonts = {}
def glyphs(text, font='rakkas', track=0.0):
    """Text as one shape, baseline 0, units of the font size."""
    if font not in _fonts:
        f = TTFont(os.path.join(FONTDIR, font + '.ttf')); _fonts[font] = (f, f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm)
    f, gs, cm, u = _fonts[font]; x, out = 0, []
    for ch in text:
        g = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen); cs, cur = [], []
        for op, a in pen.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op == 'curveTo':
                p0 = cur[-1]
                for t in np.linspace(0, 1, 9)[1:]: cur.append(tuple((1-t)**3*np.array(p0)+3*(1-t)**2*t*np.array(a[0])+3*(1-t)*t*t*np.array(a[1])+t**3*np.array(a[2])))
            elif op == 'qCurveTo':
                pts = [cur[-1]] + list(a)
                on = [pts[0]]
                for i in range(1, len(pts) - 1):
                    e = pts[i + 1] if i == len(pts) - 2 else tuple((np.array(pts[i]) + np.array(pts[i + 1])) / 2)
                    p0, c0 = np.array(on[-1]), np.array(pts[i])
                    for t in np.linspace(0, 1, 7)[1:]: cur.append(tuple((1-t)**2*p0+2*(1-t)*t*c0+t*t*np.array(e)))
                    on.append(e)
            elif op in ('closePath', 'endPath'): cs.append(cur)
        P = None
        for c in sorted((Polygon(c).buffer(0) for c in cs if len(c) > 2), key=lambda p: -p.area): P = c if P is None else P.symmetric_difference(c)
        if P is not None: out.append(affinity.translate(affinity.scale(P, 1/u, 1/u, origin=(0, 0)), x, 0))
        x += gs[g].width / u + track
    return unary_union(out)

def fit(shape, w, h, stretch=1.35, c=(0, 0)):
    """Fits a shape into w x h round c; it may be stretched by `stretch` at most."""
    a, b, x, y = shape.bounds; sx, sy = w / (x - a), h / (y - b)
    if sx > sy * stretch: sx = sy * stretch
    if sy > sx * stretch: sy = sx * stretch
    p = affinity.translate(shape, -(a + x) / 2, -(b + y) / 2); return affinity.translate(affinity.scale(p, sx, sy, origin=(0, 0)), *c)

def cusped(w, h, spring, n=5, depth=.09):
    """A Mughal arch opening: straight to `spring`, then scallops up to a point. Bottom centre is (0, 0)."""
    pts = []
    def curve(t):   # pointed arch, t 0..1 from springing to the tip
        a = t * math.pi / 2; return np.array([w / 2 * math.cos(a) ** .8, spring + (h - spring) * math.sin(a) ** 1.15])
    for i in range(n):
        p, q = curve(i / n), curve((i + 1) / n); d = q - p; nn = np.array([d[1], -d[0]])
        for t in np.linspace(0, 1, 8)[:-1]: pts.append(p + d * t + nn * depth * 4 * t * (1 - t) * 1.6)
    pts.append(curve(1)); R = [tuple(p) for p in pts]; L = [(-x, y) for x, y in reversed(R[:-1])]
    return Polygon([(w / 2, 0)] + R + L + [(-w / 2, 0)]).buffer(0)


# ---------------------------------------------------------------- tiles
TW, TH, PX, PZ, TD = 1.0, 1.5, 1.05, 1.55, .24
MZ = 1.0                                              # lower edge of the mural
def cell(r, c): return np.array([(c - 2) * PX, -.02, MZ + PZ * (3 - r) + PZ / 2])

def tile(face, edge='clay', w=TW, h=TH, d=TD):
    """A fired tile: clay body, glazed front plate. Origin in its middle, front to -y."""
    o = M(); o.box((0, 0, 0), (w, d, h), edge, .02)
    return o.slab(sbox(-w/2+.03, -h/2+.03, w/2-.03, h/2-.03), -d/2-.02, -d/2+.01, face, bev=.012)

def letter(ch, face, ink, w=TW, h=TH, edge='clay', rim=None, d=TD):
    o = tile(face, edge, w, h, d); fr = -d/2 - .02
    if rim: o.slab(sbox(-w/2+.06, -h/2+.06, w/2-.06, h/2-.06).difference(sbox(-w/2+.085, -h/2+.085, w/2-.085, h/2-.085)), fr-.008, fr+.005, rim)
    return o.slab(fit(glyphs(ch), w*.74, h*.74, 1.75), fr-.05, fr+.005, ink, bev=.014)

def words(rows, face, ink, w, h, d=TD, edge='clay', rim=None):
    """A wide plate with lines of raised text: rows = [(text, height share, centre z share)]."""
    o = tile(face, edge, w, h, d); fr = -d/2 - .02
    if rim: o.slab(sbox(-w/2+.07, -h/2+.07, w/2-.07, h/2-.07).difference(sbox(-w/2+.1, -h/2+.1, w/2-.1, h/2-.1)), fr-.01, fr+.005, rim)
    for t, sh, z in rows: o.slab(fit(glyphs(t, track=.012), w*(.9 if w > 2 else .66), h*sh, 1.5, (0, z*h)), fr-.04, fr+.005, ink, bev=.01)
    return o

def mural():
    """An open envelope, its letter and its pocket, cut into the tiles of rows 0, 1 and 3 (row 2 is the riddle)."""
    W, z0, z3 = 5 * PX, MZ, MZ + 4 * PZ
    x0, x1 = -W/2 + .2, W/2 - .2; zb, zs = z0 + .15, z0 + 2.62*PZ
    body = sbox(x0, zb, x1, zs); flap = Polygon([(x0, zs), (x1, zs), (0, z3 - .16)])
    paper = sbox(x0 + .5, zb + .4, x1 - .5, z3 - 1.25)
    pocket = unary_union([Polygon([(x0, zb), (x0, zb+1.5), (0, zb+.62), (x1, zb+1.5), (x1, zb)])])
    fold = lambda a, b, t: Polygon([a, b, (b[0], b[1]+t), (a[0], a[1]+t)])
    lines = unary_union([sbox(-1.35, z3-1.72, .95, z3-1.56), sbox(-1.35, z3-2.05, 1.35, z3-1.89), sbox(-1.35, z3-2.38, .35, z3-2.22)])
    edge = lambda p, t: p.difference(p.buffer(-t, join_style=2))
    stars = unary_union([affinity.translate(affinity.rotate(sbox(-.075, -.075, .075, .075), 45), x, z) for x in np.arange(-2.4, 2.5, .6) for z in (z3-.35, z3-.95) if not flap.buffer(.16).contains(Polygon([(x,z),(x+.01,z),(x,z+.01)]))])
    L = [(flap, 'gold', .012), (edge(flap, .09), 'ivory', .02), (body.difference(paper), 'turq', .012), (paper, 'ivory', .024),
         (lines, 'cobalt', .032), (pocket, 'gold', .036), (edge(pocket, .085), 'ivory', .044), (stars, 'gold', .014)]
    out = {}
    for r in (0, 1, 3):
        for c in range(5):
            p = cell(r, c); o = tile('cobalt'); fr = -TD/2 - .02
            clip = sbox(p[0]-TW/2+.042, p[2]-TH/2+.042, p[0]+TW/2-.042, p[2]+TH/2-.042)
            for sh, m, hh in L:
                q = sh.intersection(clip)
                if q.area > 1e-4: o.slab(affinity.translate(q, -p[0], -p[2]), fr-hh, fr+.004, m, bev=.004)
            out[f'm{r}{c}'] = o
    return out


# ---------------------------------------------------------------- the place
NS, RISE, TREAD, TER = 14, .32, .42, 3.2             # steps, their size, depth of the terrace
PIT = -NS * RISE; YP = -TER - NS * TREAD; YQ = YP - 4.4; YR = YQ - NS * TREAD    # pit floor from YP to YQ, far rim at YR
def T(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1):
    a, b, c = map(math.radians, (rx, ry, rz)); m = np.eye(4)
    X = np.array([[1,0,0],[0,math.cos(a),-math.sin(a)],[0,math.sin(a),math.cos(a)]]); Y = np.array([[math.cos(b),0,math.sin(b)],[0,1,0],[-math.sin(b),0,math.cos(b)]])
    Z = np.array([[math.cos(c),-math.sin(c),0],[math.sin(c),math.cos(c),0],[0,0,1]]); m[:3,:3] = Z @ Y @ X * s; m[:3,3] = (x,y,z); return m

DIYA = [(0,0),(.05,0),(.1,.03),(.135,.075),(.125,.08),(.09,.05),(0,.04)]
FLAME = [(0,0),(.018,.012),(.026,.035),(.02,.07),(.008,.105),(0,.125)]
def dome(o, c, r, m='carved'):
    o.lathe([(r*1.12,0),(r*1.12,.06*r),(r,.1*r),(r*1.04,.35*r),(r*.92,.7*r),(r*.62,1.02*r),(r*.25,1.22*r),(.08*r,1.32*r),(.1*r,1.4*r),(.05*r,1.48*r),(0,1.75*r)], c, m, 36)

def column(o, x, y, z, h, r=.16, m='carved'):
    o.box((x, y, z+.12), (r*3, r*3, .24), m, .02); o.box((x, y, z+h-.1), (r*3, r*3, .2), m, .02)
    o.lathe([(r*1.35,.24),(r*1.35,.3),(r*1.05,.36),(r*1.15,h*.3),(r*.9,h*.62),(r*1.2,h*.66),(r*.9,h*.7),(r*.95,h-.36),(r*1.4,h-.2)], (x, y, z), m, 20)

def stairs_tri(o, m, n=6, w=.34, rise=.25, d=.42):
    """One small double stair of a stepwell: a pyramid of steps in front of a wall that stands in y = 0."""
    for i in range(n): 
        for sg in (-1, 1): o.box((sg*(i+.5)*w, -d/2, (n-i)*rise/2), (w, d, (n-i)*rise), m, .012)

def place():
    O = {}; rng = np.random.default_rng(4)
    s = M(); H = 9.9; W2 = 2.5*PX + .06; top = MZ + 4*PZ
    # great wall with the opening of the mural and side niches
    face = sbox(-8.5, 0, 8.5, H).difference(sbox(-W2, MZ-.05, W2, top+.05)).difference(sbox(-W2, top+.3, W2, top+1.66))
    for x in (-5.3, 5.3): face = face.difference(affinity.translate(cusped(1.7, 3.1, 1.7), x, .75)).difference(affinity.translate(cusped(1.3, 2.3, 1.3), x, 5.1))
    s.slab(face, 0, .7, 'wall', bev=.03); s.box((0, .95, H/2), (17, .3, H), 'dark')
    s.box((0, .62, MZ+2*PZ), (5*PX+.4, .3, 4*PZ+.3), 'pit')                      # the back of the empty niches
    for c in range(6): s.box(((c-2.5)*PX, .3, MZ+2*PZ), (.045, .42, 4*PZ+.1), 'carved', .008)
    for q in range(5): s.box((0, .3, MZ+q*PZ), (5*PX+.1, .42, .045), 'carved', .008)
    # frame of the mural: three mouldings and a row of small blocks
    op = sbox(-W2, MZ-.05, W2, top+.05)
    for a, b, y in ((.0, .13, -.14), (.13, .2, -.07), (.2, .34, -.2)): s.slab(op.buffer(b, join_style=2).difference(op.buffer(a, join_style=2)), y, .02, 'carved', bev=.018)
    for x in np.arange(-W2-.2, W2+.25, .21): s.box((x, -.25, MZ-.32), (.12, .12, .1), 'carved', .01)
    for sg in (-1, 1): column(s, sg*(W2+.75), -.3, 0, top+1.7, .2)
    # eave, balcony arcade and domes
    s.box((0, -.35, top+1.98), (2*W2+3.0, 1.0, .16), 'carved', .03); s.box((0, -.28, top+2.12), (2*W2+3.3, .9, .1), 'carved', .02)
    for x in np.arange(-W2-1.3, W2+1.4, .42): s.box((x, -.55, top+1.82), (.12, .5, .18), 'carved', .02)
    zt = top + 2.2; arc = sbox(-W2-1.4, zt, W2+1.4, zt+2.5)
    for i in range(5): arc = arc.difference(affinity.translate(cusped(1.12, 2.0, 1.1), (i-2)*1.6, zt+.12))
    s.slab(arc, -.3, 0, 'wall', bev=.02); s.box((0, -.2, zt+2.58), (2*W2+3.1, .75, .18), 'carved', .03)
    for x in (-3.2, 0, 3.2): dome(s, (x, .1, zt+2.66), .95 if x == 0 else .7)
    for x in np.r_[np.arange(-8.3, -4.4, .55), np.arange(4.5, 8.4, .55)]: s.slab(affinity.translate(cusped(.42, .62, .3, 3, .02), x, H-.02), -.02, .4, 'wall', bev=.015)
    for x in (-6.9, 6.9): dome(s, (x, .5, H), .8)
    O['wall'] = s
    # terrace, great stairs on both sides, pit
    s = M(); s.box((0, -TER/2+.5, -.3), (17, TER+1, .6), 'floor', .03)
    for i in range(NS):
        for y in (-TER-(i+.5)*TREAD, YR+(i+.5)*TREAD):
            x = -7.4
            while x < 7.4:       # each step is a row of separate stones
                w = rng.uniform(1.1, 1.9); w = min(w, 7.4-x); z = -(i+1)*RISE + rng.uniform(-.008, .008)
                s.box((x+w/2, y+rng.uniform(-.008,.008), z-.45), (w-.008, TREAD+.02, .9), 'steps', .022); x += w
    s.box((0, (YP+YQ)/2, PIT-.36), (15, YP-YQ+.3, .7), 'pit', .02); s.box((0, YR-7, -.3), (24, 14, .6), 'floor', .03)
    for x, y, k, m in ((-3.0, YR+.1, 1.2, 'clay'), (-2.25, YR-5.2, .6, 'brass'), (2.3, YR-5.0, .75, 'clay'), (3.9, YR-1.2, 1.5, 'clay'), (-4.0, YR-.9, 1.4, 'brass')):
        s.lathe([(0, 0), (.2, 0), (.24, .04), (.38, .22), (.4, .36), (.3, .52), (.17, .58), (.16, .66), (.25, .72), (.23, .73), (.13, .67), (.13, .55), (0, .5)], (x, y, 0), m, 40, (k, k, k))
    O['stairs'] = s
    # the two long sides: three tiers of small double stairs, then an arcade
    s = M()
    for sg in (-1, 1):
        for k in range(3):
            x = sg*(5.0 + k*.95); z = PIT + k*1.5; L0, L1 = YR+.2, -TER+.2
            s.box((x+sg*2, (L0+L1)/2, z+.74), (4, L1-L0, 1.52), 'steps', .03)
            R = T(x, 0, z, rz=90*sg*-1) if sg > 0 else T(x, 0, z, rz=90)
            for y in np.arange(L0+2.2, L1-1.2, 4.3): 
                q = M(); stairs_tri(q, 'steps'); R2 = R.copy(); R2[1, 3] = y + (k % 2)*1.1; s.put(q, R2)
        ar = sbox(0, 0, -YR+1, 3.6); n = 7; st = (-YR+1)/n
        for i in range(n): ar = ar.difference(affinity.translate(cusped(1.75, 2.7, 1.5), (i+.5)*st, .2))
        q = M(); q.slab(ar, -.2, .2, 'wall', bev=.02); q.box(((-YR+1)/2, -.1, 3.7), (-YR+1, .8, .2), 'carved', .03)
        for i in range(n+1): column(q, i*st, -.32, 0, 3.6, .14)
        s.put(q, T(sg*7.9, 1 if sg < 0 else YR, 0, rz=-90 if sg > 0 else 90) if False else T(sg*7.9, YR if sg < 0 else 1, 0, rz=90 if sg < 0 else -90))
        s.box((sg*9.6, YR/2, 1.9), (.4, -YR+6, 3.8), 'dark'); s.box((sg*8.9, YR/2, -.05), (3, -YR+2, .1), 'floor')
    O['sides'] = s
    # alcove of the lamps, far from the well
    s = M(); A = 40
    pan = sbox(-4, 0, 4, 6).difference(cusped(5.0, 4.6, 2.3, 7, .12)); s.slab(affinity.translate(pan, A, 0), -.1, .55, 'wall', bev=.03)
    s.slab(affinity.translate(cusped(5.3, 4.8, 2.35, 7, .12).difference(cusped(5.0, 4.6, 2.3, 7, .12)), A, 0), -.2, 0, 'carved', bev=.02)
    s.box((A, 2.2, 3), (8, .3, 6), 'wall'); s.box((A, -5, -.25), (14, 15, .5), 'floor', .03); s.box((A, .75, .2), (5.2, 1.5, .4), 'carved', .03)
    for x in (-4.4, 4.4): s.box((A+x, -1.5, 3), (.8, 4, 6), 'wall', .03)
    for x, z in ((-1.55, 3.55), (0, 4.0), (1.55, 3.55)):          # hanging lamps
        s.box((A+x, -.3, (z+.5+5.25)/2), (.02, .02, 4.75-z), 'brass', .004); s.box((A+x, -.2, 5.25), (.05, .3, .05), 'brass', .01); s.box((A+x, -.1, 5.25), (.22, .06, .22), 'brass', .02)
        s.lathe([(0, 0), (.05, .01), (.2, .08), (.26, .17), (.24, .18), (.17, .1), (0, .07)], (A+x, -.3, z), 'brass', 32); s.lathe([(0, .5), (.05, .46), (.16, .42), (.03, .52), (0, .6)], (A+x, -.3, z), 'brass', 24)
        for a in range(3): s.box((A+x+.2*math.cos(a*2.1), -.3+.2*math.sin(a*2.1), z+.3), (.01, .01, .3), 'brass', .002)
    O['alcove'] = s
    # court of the daily rail
    s = M(); C = -40; s.box((C, 0, -.3), (16, 16, .6), 'floor', .02)
    for z in (-1.02, 1.02): s.box((C, z, .06), (6.4, .16, .12), 'carved', .02)
    s.box((C, 2.05, .02), (12, .9, .06), 'turq', .01)
    for y in (1.52, 2.58): s.box((C, y, .08), (12, .12, .16), 'carved', .02)
    for y in (1.40, 2.70): s.box((C+1.05, y, .5), (.3, .2, 1.0), 'brass', .03); s.lathe([(0, 0), (.13, .02), (.16, .1), (.1, .2), (0, .26)], (C+1.05, y, 1.0), 'brass', 20)
    s.box((C, 4.7, 2.0), (16, .5, 4), 'wall', .03)
    for i in range(8): q = M(); q.slab(cusped(1.25, 2.3, 1.2).buffer(.12, join_style=2), -.08, .02, 'carved', bev=.02); q.slab(cusped(1.25, 2.3, 1.2), -.1, .0, 'dark'); s.put(q, T(C-6+i*1.72, 4.45, .1))
    for i, (x, y, k) in enumerate(((-2.75, 3.55, 1.0), (-2.05, 3.85, .7), (2.5, 3.6, 1.15), (3.3, 3.3, .75), (-3.3, -1.9, .9), (3.35, -2.1, 1.1))):
        s.lathe([(0, 0), (.2, 0), (.24, .04), (.38, .22), (.4, .36), (.3, .52), (.17, .58), (.16, .66), (.25, .72), (.23, .73), (.13, .67), (.13, .55), (0, .5)], (C+x, y, 0), 'brass' if i % 2 == 0 else 'clay', 40, (k, k, k))
    # an arcade out of the picture that throws its shadow over the floor
    ar = sbox(-9, 0, 9, 5.2)
    for i in range(7): ar = ar.difference(affinity.translate(cusped(1.9, 4.0, 2.2), (i-3)*2.4, 0))
    q = M(); q.slab(ar, -.2, .2, 'wall'); s.put(q, T(C-7.6, -4.6, 0, rz=-58))
    O['court'] = s
    return O

# where lamps stand: (x, y, z, group)
def lamps_at():
    L = [(x, -TER+.25, 0, 'rim') for x in np.linspace(-4.6, 4.6, 9)]
    L += [(sg*(3.6+.34*i), -TER-(i*2+1.5)*TREAD, -(i*2+2)*RISE, 'steps') for i in range(5) for sg in (-1, 1)]
    L += [(sg*5.3+dx, .25, .75, 'niche') for sg in (-1, 1) for dx in (-.4, 0, .4)]
    L += [((i-2)*1.6, -.25, MZ+4*PZ+2.32, 'top') for i in range(5)]
    L += [(40+x, -.3, z+.09, 'hang') for x, z in ((-1.55, 3.55), (0, 4.0), (1.55, 3.55))]
    L += [(40+x, -.85 - .12*(i % 2), 0, 'warm') for i, x in enumerate(np.linspace(-2.05, 2.05, 13))]
    return L

def build():
    O = {k: v.out() for k, v in place().items()}; mv = {}
    mv.update(mural())
    for i, ch in enumerate('BLAST'):
        mv[f'b{i}'] = letter(ch, 'red', 'ivory', 1.1, 1.6, rim='gold')
        mv[f'n{i}'] = letter(ch, 'ivory', 'ink', 1.1, 1.6, rim='cobalt')
        if ch == 'L': mv['b1y'] = letter(ch, 'gold', 'ink', 1.1, 1.6, rim='ivory')
    for i, ch in enumerate('REPLY'): mv[f'r{i}'] = letter(ch, 'green', 'ivory', rim='gold')
    for i, ch in enumerate('SPAM'): mv[f's{i}'] = letter(ch, 'red', 'ivory', 1.1, 1.6, rim='gold')
    mv['invoice'] = invoice()
    for w, k, g in (('ALAG', 'a', 1), ('WARM', 'w', 2), ('DAILY', 'd', 4)):
        for i, ch in enumerate(w):
            mv[f'{k}{i}'] = letter(ch, 'ivory', 'ink', rim='cobalt')
            if i == g: mv[f'{k}{i}g'] = letter(ch, 'green', 'ivory', rim='gold')
    LW = 5*PX
    mv['lin0'] = words([('INBOX', .72, 0)], 'cobalt', 'ivory', LW, 1.28, .5, 'carved', 'gold')
    mv['lin1'] = words([('MAILINFRA', .66, 0)], 'green', 'ivory', LW, 1.28, .5, 'carved', 'gold')
    for i, ch in enumerate('FREE'): mv[f'o0{i}'] = letter(ch, 'gold', 'ink', rim='ivory')
    mv['o04'] = words([('mein', .3, 0)], 'ivory', 'ink', TW, TH, rim='cobalt')
    for i, ch in enumerate('START'): mv[f'o1{i}'] = letter(ch, 'gold', 'ink', rim='ivory')
    mv['lin2'] = words([('mailinfra.co', .74, 0)], 'cobalt', 'ivory', LW, 1.28, .5, 'carved', 'gold')
    mv['o2'] = words([('PAISE TAB,', .36, .2), ('JAB KAAM KARE', .36, -.22)], 'ivory', 'ink', LW-.05, TH, rim='cobalt')
    o = M(); o.box((0, 0, .1), (.3, 1.16, .55), 'brass', .04); o.box((0, 0, .1), (.32, 1.0, .2), 'red', .01); o.box((0, 0, .1), (.2, 1.0, .57), 'red', .01); mv['bar'] = o
    for i in range(7):
        o = M(); o.box((0, 0, 0), (.98, .12, .7), 'ivory', .02); o.slab(Polygon([(-.46,.32),(0,-.06),(.46,.32),(.46,.24),(0,-.14),(-.46,.24)]), -.085, 0, 'cobalt', bev=.006); mv[f'e{i}'] = o
    for i, (x, y, z, g) in enumerate(lamps_at()):
        if g != 'hang': o = M(); o.lathe(DIYA, (0, 0, 0), 'clay', 22); O[f'diya{i}'] = dict(o.out(), at=(x, y, z))
        o = M(); o.lathe(FLAME, (0, 0, 0), 'flame', 12); mv[f'f{i}'] = o
    rng = np.random.default_rng(9)
    for i in range(70):
        o = M(); r = rng.uniform(.045, .075); a = np.arange(9)/9*2*np.pi; v = np.column_stack([r*np.cos(a), .62*r*np.sin(a), .35*r*np.cos(a)**2]); o.add(np.vstack([[0, 0, -.01], v]), [(0, k+1, (k+1) % 9+1) for k in range(9)], 'petal'); mv[f'p{i}'] = o
    for i in range(36):
        o = M(); d = rng.uniform(.05, .2, 3); o.box((0, 0, 0), d, 'carved' if i % 3 else 'clay', .3*d.min()); v = o.v[0]; v += rng.normal(0, .06*d.min(), v.shape); mv[f'c{i}'] = o
    for k, o in mv.items(): O[k] = dict(o.out(), mover=True)
    return O

def invoice():
    o = tile('ivory', w=2.5, h=1.7); fr = -TD/2 - .02
    o.slab(sbox(-1.19, .32, 1.19, .79), fr-.012, fr+.005, 'turq', bev=.006)
    o.slab(fit(glyphs('INVOICE', track=.02), 2.1, .62, 1.6, (0, .1)), fr-.045, fr+.005, 'ink', bev=.01) if False else o.slab(fit(glyphs('INVOICE', track=.02), 2.2, .78, 1.7, (0, -.12)), fr-.045, fr+.005, 'ink', bev=.01)
    for x0, x1, z in ((-1.05, .3, -.68), (.55, 1.05, -.68)): o.slab(sbox(x0, z, x1, z+.08), fr-.02, fr+.005, 'cobalt', bev=.004)
    o.slab(sbox(-1.0, .49, .2, .61), fr-.03, fr+.005, 'ivory', bev=.004)
    return o

if __name__ == '__main__':
    import time; t = time.time(); O = build(); print(len(O), sum(len(o['f']) for o in O.values()), 'triangles', round(time.time()-t, 1), 's')
