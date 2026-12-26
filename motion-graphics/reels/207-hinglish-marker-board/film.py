"""Film 207: the town with one post office. scene(t) describes the paper town at any moment; popup.py renders it."""
import json, math, pathlib, sys
import numpy as np
HERE = pathlib.Path(__file__).resolve().parent; sys.path[:0] = [str(HERE), str(HERE.parents[1] / 'tools')]
ID = HERE.name; VO_AT = .1; DUR = 28.7
WORDS = json.load(open(HERE.parents[1] / f'studio/public/vo/{ID}/words.json'))
w = lambda i: WORDS[i]['start'] + VO_AT
CUT = [0, 2.0, 4.7, 6.95, 9.4, 10.5, 13.95, 17.03, 19.35, 21.03, 22.43, 24.85, DUR]
NAMES = ['shehar', 'ek-hi', 'cold-email', 'poori-list', 'jam', 'spam', 'naya-kaagaz', 'domain', 'roz-thodi', 'reply', 'mailinfra', 'offer']


# ---------------------------------------------------------------- the drawings, name -> function
def drawings():
    import drawing as d
    H = [(5.4, 3, d.CREAM, d.TEAL, 1, 'CHAI', d.RED, 'wash'), (4.6, 4, d.SKY, d.WHITE, 2, None, d.RED, 'dish'), (6, 2, '#e9a08a', d.WHITE, 3, 'KITAAB', d.BLUE, 'tank'), (5, 4, '#f2d06b', d.RED, 4, None, d.RED, 'tank'), (5.6, 3, '#b9d6a4', d.CREAM, 5, 'DAWAI', d.GREEN, 'dish'), (4.4, 5, '#e7b7a2', d.DTEAL, 6, None, d.RED, 'wash'), (6.2, 3, '#cdb5dc', d.WHITE, 7, 'MITHAI', d.PINK, 'wash'), (5.2, 5, '#e6dcc6', d.BRICK, 8, None, d.RED, 'tank'), (4.8, 3, '#7fc1b6', d.YEL, 9, None, d.RED, 'wash')]
    D = {f'h{i}': (lambda a=a: d.house(*a, ppc=95)) for i, a in enumerate(H)}
    D.update(po=d.post_office, poshut=lambda: d.post_office(True), spam=d.spam_paint, van=d.van, vanl=lambda: d.van(seed=2, face=-1), vanf=d.van_front, coldv=lambda: d.van(seed=8, text='COLD EMAIL', ppc=230), auto=d.auto, autol=lambda: d.auto(face=-1), lamp=d.lamp, tower=d.water_tower,
             t0=lambda: d.tree(4), t1=lambda: d.tree(14, 4.4, '#6c9a3c'), t2=lambda: d.tree(24, 6.2, '#3f7f45'), p0=lambda: d.palm(5), p1=lambda: d.palm(15, 8.6),
             so0=lambda: d.small_office(d.TEAL, d.DTEAL, 0, 3), so1=lambda: d.small_office(d.YEL, d.ORG, 1, 4), so2=lambda: d.small_office(d.PINK, d.VIO, 2, 5),
             v0=lambda: d.van(d.TEAL, d.DTEAL, 3, d.YEL), v1=lambda: d.van(d.YEL, d.ORG, 4, d.RED), v2=lambda: d.van(d.PINK, d.VIO, 5, d.PINK), v0f=lambda: d.van_front(d.TEAL, d.DTEAL, 3, d.YEL), v1f=lambda: d.van_front(d.YEL, d.ORG, 4, d.RED), v2f=lambda: d.van_front(d.PINK, d.VIO, 5, d.PINK), rep=lambda: d.van_front('#45b35c', '#23743a', 6, d.GREEN, ppc=220, text='REPLY'),
             w_ekhi=lambda: d.word('EK HI', 3.5, d.YEL, 90), w_list=lambda: d.word('POORI LIST', 6.2, d.ORG, 80, fit=16.8, track=.04), w_reply=lambda: d.word('REPLY!', 5.8, '#4cc862', 90, fit=11.4, legs=3.6),
             w_free=lambda: d.word('FREE MEIN', 5.0, d.YEL, 75, light=.3, fit=18.5, legs=17.2), w_start=lambda: d.word('START KARO', 5.0, d.WHITE, 75, light=.3, fit=18.5, legs=11.6), b_site=lambda: d.banner(['mailinfra.co'], 18.5, 3.7, d.BLUE, [d.WHITE], 75, legs=7.4, sizes=[2.35], light=.5), b_pay=lambda: d.banner(['PAISE TAB,', 'JAB KAAM KARE'], 18.5, 6.9, d.WHITE, [d.INK, d.RED], 75, legs=.35, sizes=[2.5, 2.5], light=.0),
             w_roz=lambda: d.word('ROZ THODI', 4.6, d.WHITE, 90, fit=13.2))
    for i, c in enumerate('JAM'): D[f'j{i}'] = (lambda c=c, i=i: d.word(c, 9.5, d.RED, 80, .2, seed=20 + i))
    for i, c in enumerate('MAILINFRA'): D[f'm{i}'] = (lambda c=c, i=i: d.word(c, 8.0, d.WHITE, 85, .26, seed=30 + i, light=.7, tall=1.32, edgecol=d.BLUE, legs=11.5))
    for i, c in enumerate((d.RED, d.YEL, d.TEAL, d.PINK, d.WHITE, d.GREEN)): D[f'c{i}'] = (lambda c=c, i=i: d.dot(c, i))
    FLAT = dict(road0=lambda: d.roads(0), road1=lambda: d.roads(1, 3), ring=lambda: d.ring(10.2, 5.6), arc=lambda: d.ring(10.2, 5.6, turns=.56, start=12, seed=6), rang=lambda: d.rangoli(), curb=lambda: _curb(d))
    return D, FLAT


def _curb(d):
    s = d.Sheet(5, 34, 40, seed=5); s.line([(0, .6), (.5, 9), (-.3, 18), (.4, 26), (0, 33)], .8, d.YEL, dt=1., wob=.12, taper=.2); return s


META, TRACK = {}, {}
# strokes the marker makes on screen: progress over time, first and last moment, width (for the sound)
MARKER = dict(curb=(lambda t: cl((1.0 + 10.6 * io((t + .45) / 1.95) + 15.6) / 32), 0., 1.45, .008), arc=(lambda t: ss((t - w(5) + .1) / 1.3), w(5) - .1, w(5) + 1.2, .008), spam=(lambda t: cl((t - w(24) + .06) / 1.62), w(24) - .06, w(24) + 1.56, .016))


# ---------------------------------------------------------------- moving helpers
def cl(x, a=0., b=1.): return min(b, max(a, x))
def ss(x): x = cl(x); return x * x * (3 - 2 * x)
def io(x): x = cl(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def out(x): return 1 - (1 - cl(x)) ** 3
def mix(a, b, k): return tuple(p + (q - p) * k for p, q in zip(a, b)) if isinstance(a, (tuple, list)) else a + (b - a) * k
def up(t, at, f=2.6, d=5.2): x = t - at; return 0. if x <= 0 else 1 - math.exp(-d * x) * math.cos(2 * math.pi * f * x) * (1 if x > 0 else 0)
def pop(t, at, slow=1.): return 90 * cl(up((t - at) / slow + 0, 0), 0, 1.16)
def fall(t, at): x = max(0, t - at); a = 90 - 520 * x * x - 30 * x; return a if a > 0 else 5.5 * abs(math.sin((x - .36) * 14)) * math.exp(-(x - .36) * 9)
def shake(t, at, amp=.5): x = t - at; return (0, 0) if x < 0 or x > .8 else (amp * math.exp(-7 * x) * math.sin(61 * x), amp * math.exp(-7 * x) * math.cos(47 * x))
def path(pts, x):
    """smooth way through points (t, x, y, z)"""
    p = np.array(pts, float); return tuple(np.interp(x, p[:, 0], p[:, i]) for i in range(1, p.shape[1]))


def sway(pts, x):
    """the same, but without corners"""
    from scipy.interpolate import PchipInterpolator
    p = np.array(pts, float); return tuple(float(v) for v in PchipInterpolator(p[:, 0], p[:, 1:])(cl(x)))


def item(tex, x, y, z=0., **k): return dict(tex=tex, at=(x, y, z), size=META[tex], **k)


def rise(tex, x, y, t, at, **k): return item(tex, x, y, 0. if t > at else -60., lift=pop(t, at), **k)


def flip(tex, x, y, t, at, secs=.42, **k):
    """turns up from the front, back first, and stops dead: nothing behind it is touched"""
    q = cl((t - at) / secs); return item(tex, x, y, 0. if q > 0 else -60., lift=180 - 90 * (1 - (1 - q) ** 2.4), **k)


def marker(tip, lean, turn, col, L=19., r=1.55, bob=0.):
    """a fat paint marker standing on its tip; no hand"""
    a, b = math.radians(lean), math.radians(turn); ax = (math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a)); c = lin(col); wh = (.80, .77, .70)
    R = [(0, .10, *c, .3), (.12, .42, *c, .3), (1.25, .5, .05, .05, .055, .5), (1.3, .72, .05, .05, .055, .5), (2.5, 1.0, .05, .05, .055, .5), (2.62, r * .93, *wh, .8), (2.9, r, *wh, .8), (6.4, r, *c, .8), (6.8, r, *wh, .8), (7.2, r, *c, .8), (L - 2, r, *c, .8), (L - 1.9, r * .9, .05, .05, .055, .8), (L - .2, r * .86, .05, .05, .055, .8), (L, r * .74, .05, .05, .055, .8), (L + .001, 0.001)]
    return dict(at=(tip[0], tip[1], tip[2] + bob), axis=ax, rings=R)
def lin(c): return [((int(c[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4 for i in (1, 3, 5)]


def cup(x, y, h=8.5): c = (.50, .20, .09, .12, 3); return dict(at=(x, y, 0), axis=(0, 0, 1), rings=[(0, 2.5, *c), (.5, 2.7, *c), (h * .8, 3.7, *c), (h * .84, 3.95, *c), (h, 4.05, *c), (h + .01, 3.7, *c), (h - 1.2, 3.5, .16, .06, .025, .8), (h - 1.19, .001)])


# ---------------------------------------------------------------- the first town
def layout0():
    r = np.random.default_rng(5); L = [('po', 0, 13.4)]
    def row(y, xs, names):
        for x, n in zip(xs, names): L.append((n, x, y + r.uniform(-.3, .3)))
    row(13.6, [-28.5, -16.8, -11.2, 11.2, 17.0, 28.5], ['h7', 'h2', 'h0', 'h4', 'h3', 'h5'])
    row(29.5, [-33, -27.5, -18, -12, -5.8, 0.2, 6.2, 12.2, 18, 28, 33], ['h4', 'h1', 'h5', 'h7', 'h3', 'h8', 'h1', 'h5', 'h6', 'h7', 'h2'])
    row(40.5, [-30, -18, -11, -4, 3.5, 10, 17, 29], ['h7', 'h3', 'h1', 'h5', 'h7', 'h3', 'h7', 'h5'])
    row(1.8, [-28.5, -17.5, -11.0, -5.6, 5.8, 11.5, 17.6, 28.5], ['h3', 'h6', 'h8', 't1', 't0', 'h1', 'h2', 'h8'])
    row(-9.2, [-17.5, -10.8, -5.0, 5.0, 11, 17.4], ['h2', 'h4', 'p0', 't1', 'h0', 'h6'])
    row(18.5, [-19, -13.5, 13.5, 19.2, -29, 29], ['t0', 'p1', 'tower', 't2', 'p0', 't1'])
    row(4.9, [-3.7, 3.7], ['lamp', 'lamp']); row(-6, [-3.6, 3.6], ['lamp', 'lamp']); row(33, [-21, 21], ['t2', 'p1'])
    return L


TOWN = layout0()


def ground0(prog=9.): return [dict(tex='road0', at=(0, -24.), size=META['road0'], decal=True, sheet=0, prog=prog)]


def town0(lift, skip=(), glow=.0, hop=None):
    o = []
    for i, (n, x, y) in enumerate(TOWN):
        if n in skip: continue
        o.append(item(n, x, y, hop(x, y) if hop else 0., lift=lift(n, x, y, i), glow=glow))
    return o


def flow(t, start, every, n, route, speed, names, wob=.0, jam=None):
    """vans one after another along a route of (x, y) points"""
    p = np.array(route, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; o = []
    for i in range(n):
        s = (t - start - i * every) * speed; hide = s < 0 or s > d[-1]; s = cl(s, 0, d[-1]); x, y = np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1]); k = min(len(d) - 2, int(np.searchsorted(d, s, 'right') - 1)); v = p[k + 1] - p[k]
        nm = names[0] if v[1] < 0 and abs(v[1]) > abs(v[0]) else names[1] if v[0] > 0 else names[2]
        o.append(item(nm, x, y, -50. if hide else .06 * abs(math.sin(s * 2.1 + i)), lean=1.2 * math.sin(s * 1.7 + i)))
    return o


# ---------------------------------------------------------------- the new town on fresh paper
OFF = [(-6.6, 4.6), (0.3, 12.6), (7.0, 5.8)]
TOWN1 = [('so0', *OFF[0]), ('so1', *OFF[1]), ('so2', *OFF[2]), ('h2', -9.6, 15.5), ('h0', 10.4, 16), ('t2', -13.6, 6.5), ('p1', 13.6, 8), ('h3', -16.6, 15), ('h4', 17.5, 15.2),
         ('h1', -13, 25), ('h6', -6.6, 25.5), ('h8', -.5, 25), ('h3', 5.2, 25.4), ('h4', 11.6, 25), ('h5', 18, 25.5), ('h7', -19, 26), ('p0', -25, 14), ('t0', 25, 14.5), ('h5', -26, 26), ('h2', 25.5, 26), ('t1', -2.6, 8.4), ('t0', 4.9, 14.5), ('lamp', -11.4, 3.3), ('lamp', 2.6, 3.4), ('lamp', -17.4, 3.2), ('lamp', 12.2, 3.6), ('t1', -20, -5), ('p0', 19, -4.5), ('t0', 15, -7)]


R0, RD = 13.45, 2.1
def roll_x(t): return -34 + 84 * ss((t - R0) / RD)


def town1(t, glow=0., hop=None, lift=None):
    o = []
    AT = {'so0': w(36) - .08, 'so1': w(37) + .05, 'so2': w(40) - .14}
    for i, (n, x, y) in enumerate(TOWN1):
        ro = R0 + RD * np.interp((x + 5 + 34) / 84, [ss(q) for q in np.linspace(0, 1, 40)], np.linspace(0, 1, 40)); at = max(AT.get(n, 0), ro + .10 + .012 * y)
        l = pop(t, at) if lift is None else lift(n, x, y, i)
        seen = roll_x(t) > x + META[n][0] / 2 - 4.0      # still under the roll until then
        o.append(item(n, x, y, (hop(x, y) if hop else 0.) if seen else -60., lift=l, sheet=1, glow=glow(x, y) if callable(glow) else glow))
    return o


def ground1(): return [dict(tex='rang', at=(x, y - 4.7), size=META['rang'], decal=True, sheet=1) for x, y in ((-6.5, -8.2), (6.8, -7.4))] + [dict(tex='road1', at=(0, -24.), size=META['road1'], decal=True, sheet=1)]


# ---------------------------------------------------------------- light
DAY = dict(sun=(3.0, 2.62, 2.05), dir=(-.62, -.52, .62), amb=(.95, 1.0, 1.1), back=(.50, .52, .55), lamp=(0, 0, 0), exp=1.05)
COLD = dict(sun=(.10, .14, .22), dir=(-.62, -.52, .62), amb=(.62, .85, 1.25), back=(.12, .16, .23), lamp=(.95, .75, .62), exp=1.0)
FRESH = dict(sun=(3.2, 2.62, 1.85), dir=(.60, -.50, .55), amb=(1.0, 1.0, 1.05), back=(.58, .56, .52), lamp=(0, 0, 0), exp=1.05)
DUSK = dict(sun=(0, 0, 0), dir=(.6, -.5, .55), amb=(.36, .46, .74), back=(.085, .115, .20), lamp=(2.7, 1.8, .95), exp=1.15)


def light(t):
    a = DAY
    if t < 10.5: k = 0; b = DAY
    elif t < 13.95: k = ss((t - 10.62) / .9); b = COLD
    elif t < 15.2: a, b = dict(FRESH, **{q: COLD[q] for q in ('sun', 'amb', 'back', 'lamp', 'exp')}), FRESH; k = ss((t - 14.0) / .85)
    elif t < 22.43: a = b = FRESH; k = 0
    else: a = FRESH; b = DUSK; k = ss((t - 22.45) / .8) * .999 if t < CUT[11] else 1.
    g = lambda n: mix(a[n], b[n], k)
    lp = (-13, -14, 38) if t < 20 else (10, -24, 40)
    r = dict(sun=dict(col=g('sun'), dir=a['dir'], soft=.022), ambient=g('amb'), backdrop=g('back'), gobo=(95., .18 + .006 * math.sin(t * .9), .42 + .004 * math.sin(t * 1.3)), exposure=g('exp'))
    c = g('lamp'); r['lamp'] = dict(at=lp, col=c, r=2.6, cone=.25) if max(c) > 1e-3 else None
    return r


# ---------------------------------------------------------------- the shots
def scene(t):
    i = max(0, min(len(NAMES) - 1, int(np.searchsorted(CUT, t, 'right') - 1))); a, b = CUT[i], CUT[i + 1]; u = (t - a) / (b - a); S = light(t); S.update(sheet=((-46, 46), (-24, 48)), shot=NAMES[i], lathes=[], ap=.28); hand = (.05 * math.sin(t * 2.1) + .03 * math.sin(t * 5.3), .04 * math.sin(t * 1.7 + 1))
    globals()['_' + NAMES[i].replace('-', '_')](t, u, a, S)
    S['turn'] = dict(jam=.74, spam=.60, domain=.80, reply=.70, mailinfra=.57, offer=.66).get(NAMES[i], .60)
    if NAMES[i] in ('roz-thodi',): S['turn'] = .55
    e, l, f, *q = S['cam']; S['cam'] = ((e[0] + hand[0], e[1], e[2] + hand[1]), l, f, q[0] if q else 0.)
    return S


def _shehar(t, u, a, S):
    k = ss((t + .3) / 2.5); tip = 1.0 + 10.6 * io((t + .45) / 1.95)
    S['cam'] = (mix((-4.2, -14.5, 5.2), (-2.0, -25, 13.5), k), mix((1.0, 12, 7.2), (0, 10, 6.6), k), mix(49, 42, k))
    S['items'] = ground0() + [dict(tex='curb', at=(3.4, -16.2), size=META['curb'], decal=True, sheet=0, prog=cl((tip + 15.6) / 32), wet=.3, dry=2.)]
    S['items'] += town0(lambda n, x, y, i: pop(t, -.95 + (y + 12) * .036 + abs(x) * .010) if n != 'po' else 90 - 22 * math.exp(-max(0, t) * 4.5) * math.cos(8 * t))
    S['lathes'] = [marker((3.5, tip, .0 + 7 * ss((t - 1.35) / .5)), 20, 35, '#f6b01c')]
    S['items'] = [q for q in S['items'] if q.get('decal') or not (q['at'][1] < -5 or (q['at'][1] < 0 and abs(q['at'][0]) < 6))]; S['focus'] = mix(26, 36, k); S['ap'] = .16


def _ek_hi(t, u, a, S):
    k = ss((t - a) / 1.55); S['cam'] = (mix((13.5, -7.5, 5.6), (5.6, -11.5, 4.4), k * .9 + u * .1), mix((-.4, 13, 7.0), (-.1, 13, 5.4), k), mix(48, 53, k), mix(0, -3, k))
    p = ss((t - w(5) + .1) / 1.3); T = TRACK['arc']; m = np.interp(p * .985, T[:, 0], T[:, 1]), np.interp(p * .985, T[:, 0], T[:, 2]); lifted = 30 * ss((t - w(5) - 1.08) / .5)
    S['items'] = ground0() + [dict(tex='arc', at=(0, 6.6), size=META['arc'], decal=True, sheet=0, prog=p, wet=.35, dry=1.2)] + town0(lambda n, x, y, i: 90. + 2.5 * math.sin(t * 7 + i) * math.exp(-(t - a) * 3), skip=())
    S['items'] = [q for q in S['items'] if q.get('decal') or not (q['at'][1] < 8 and abs(q['at'][0]) < 24)]
    S['items'] += [rise('w_ekhi', 2.2, .4, t, w(7) - .1)]
    S['lathes'] = [marker((m[0] - .1 * lifted, 6.6 + m[1] - .12 * lifted, lifted + 9 * (1 - ss((t - a) / .22))), 28, -20 - 40 * p, '#d8241c')]; S['focus'] = 18; S['ap'] = .11


def _cold_email(t, u, a, S):
    k = ss(u); S['cam'] = (mix((-1.6, -15.5, 1.9), (1.0, -14.2, 2.6), k), mix((-.2, 10, 4.2), (.4, 10, 3.7), k), 52)
    x = path([(4.6, -9, 0), (w(13) - .1, -.6, 0), (w(16) - .1, .7, 0), (w(16) + .55, 15, 0)], t)[0]; j = .05 * abs(math.sin(t * 13))
    S['items'] = ground0() + town0(lambda *q: 90., skip=()) + flow(t, 5.15, .27, 7, [(-1.1, 12.2), (-1.3, 2), (-2.6, -6), (-4.3, -17)], 12.5, ['vanf'] * 3) + flow(t, 5.3, .28, 7, [(1.1, 12.2), (1.4, 2), (3.0, -6), (4.6, -17)], 11.5, ['vanf'] * 3)
    S['items'] = [q for q in S['items'] if q.get('decal') or not (q['at'][1] < -5 and abs(q['at'][0]) < 6 and q['tex'] in ('p0', 't1', 'lamp'))]
    S['items'] += [dict(item('coldv', x, -8.2, j), lean=1.0 * math.sin(t * 9))]; S['focus'] = mix(24, 7.0, ss((t - 4.8) / .3)) if t < 6.4 else mix(7.0, 20, ss((t - 6.4) / .3)); S['ap'] = .10


ROUTES = [([(0.8, 12), (0.8, 8.2), (45, 8.2)], 'r'), ([(-.8, 12), (-.8, 9.6), (-45, 9.6)], 'l'), ([(1.3, 12), (1.3, -2.8), (45, -2.8)], 'r'), ([(-1.3, 12), (-1.3, -1.2), (-45, -1.2)], 'l')]


def _poori_list(t, u, a, S):
    k = io(u * .96 + .02); S['cam'] = (mix((9, -30, 18), (-9, -31, 36), k), mix((-1.6, -.5, .2), (0, 1.0, -1.5), k), mix(45, 43, k))
    S['items'] = ground0() + [q for q in town0(lambda *q: 90.) if not (q['at'][1] < -5 and abs(q['at'][0]) < 13)]
    for j, (r, _) in enumerate(ROUTES): S['items'] += flow(t, a - 1.5 + .08 * j, .29, 14, r, 14 + j % 3, ['vanf', 'van', 'vanl'])
    S['items'] += [item('w_list', 0, -12.2, 0 if t > w(17) - .1 else -60, lift=min(66, pop(t, w(17) - .1) * .72))]; S['focus'] = None; S['ap'] = .3


def _jam(t, u, a, S):
    r = np.random.default_rng(3); sh = shake(t, w(23) + .02, .5); S['cam'] = ((1.2 + sh[0], -60 + 4.5 * u, 17 + sh[1]), (0 + sh[0] * .4, 0, 7.6), 23.3, .6 * sh[0])
    S['items'] = ground0() + [q for q in town0(lambda *q: 90.) if not (q['at'][1] < 12 and abs(q['at'][0]) < 9.5)]
    for j, y in enumerate((-17.5, -14.2, -11, -7.8, 1.5, 5.)):
        n = 5
        for m in range(n):
            x = (m - (n - 1) / 2) * 3.9 + (.9 if j % 2 else -.6) + r.uniform(-.3, .3); f = r.random(); nm = 'vanf' if f < .42 else ('van' if f < .72 else 'vanl' if f < .9 else 'auto'); ph = r.uniform(0, 6)
            S['items'].append(item(nm, x, y, .16 * abs(math.sin(t * 13 + ph)) * (.45 + .55 * math.exp(-3 * u)), lean=r.uniform(-5, 5) + 1.5 * math.sin(t * 17 + ph) * (.4 + .6 * math.exp(-2.5 * u)), yaw=r.uniform(-10, 10)))
    for j, x in enumerate((-5.9, .0, 6.3)):
        q = cl((t - w(23) + .14 - .05 * j) / .16); S['items'].append(item(f'j{j}', x, -3.4 + .4 * j, 9 * (1 - q) ** 2 + 2.6, lean=(-5, 3, -4)[j] * q + .8 * math.sin(t * 19 + j) * (q >= 1), yaw=(4, -3, 5)[j]))
    S['focus'] = 55; S['ap'] = .7


def _spam(t, u, a, S):
    p = cl((t - w(24) + .06) / 1.62); T = TRACK['spam']; x, z = np.interp(p * .985, T[:, 0], T[:, 1]), np.interp(p * .985, T[:, 0], T[:, 2]); hit = w(30) + .06; sh = shake(t, hit + .33, .8); k = ss(u * 1.1); z2 = out((t - hit - .15) / 1.1)
    S['cam'] = (mix(mix((-8.5, -10.5, 4.6), (1.5, -15.0, 6.4), k), (2.5, -30, 17), z2), mix(mix((-1.2, 13, 6.4), (0, 13, 6.4), k), (0, 9, 2.5), z2), mix(38, 42, z2), sh[0] + 3.5 * k * (1 - z2)); S['cam'] = ((S['cam'][0][0] + sh[0], S['cam'][0][1], S['cam'][0][2] + sh[1]), *S['cam'][1:])
    def lift(n, X, Y, i): d = math.hypot(X, Y - 13.4); return fall(t, hit + (0 if n == 'po' else .10 + d * .017))
    S['items'] = ground0() + [dict(tex='ring', at=(0, 6.6), size=META['ring'], decal=True, sheet=0)] + town0(lift)
    for q in S['items']:
        if q['tex'] == 'po': q.update(tex='poshut', over='spam', over_prog=p, wet=.9 * math.exp(-max(0, t - 12.2) * .6))
    r = np.random.default_rng(8)
    for m in range(9): X = -5.6 + 1.4 * m * 1.0; Y = r.uniform(-1.4, 1.8); S['items'].append(item('vanf' if m % 3 else 'van', X * 1.15, Y, lift=fall(t, hit + .16 + .02 * abs(m - 4)), lean=r.uniform(-4, 4), yaw=r.uniform(-9, 9)))
    S['items'] = [q for q in S['items'] if not (q['at'][1] < 8 and abs(q['at'][0]) < 13 and not q['tex'].startswith('van') and not q.get('decal') and True)]
    aw = ss((t - w(24) - 1.62) / .4); S['lathes'] = [marker((x + 9 * aw, 13.2 - 5 * aw, z + 9 * aw), 62, -68, '#17130f', r=1.35)]; S['focus'] = 29 + 8 * z2; S['ap'] = .22


def _naya_kaagaz(t, u, a, S):
    rx = roll_x(t); k = io(u * 1.02); S['fresh'] = (-46, rx); R = 4.3
    S['cam'] = (sway([(0, -15, -25, 33), (.18, -10, -25, 32), (.42, 1, -26, 23), (.68, 5.4, -23.5, 9.5), (1, 2.6, -19.5, 4.4)], u), sway([(0, -11, 5, 0), (.18, -4, 5, 0), (.42, 4, 6, 2.0), (.68, 1.4, 8, 5.2), (1, .3, 9, 6.0)], u), 46)
    old = [dict(tex=n, at=(x, y), size=META[n], decal=True, sheet=0) for n, x, y in TOWN if n != 'po'] + [dict(tex=n, at=(0, 13.4), size=META[n], decal=True, sheet=0) for n in ('poshut', 'spam')]
    S['items'] = ground0() + old + ground1() + town1(t)
    c = (.60, .40, .20); S['lathes'] = [dict(at=(rx, -24.4, R), axis=(0, 1, 0), rings=[(0, .001, .03, .02, .02, 0), (0.001, 1.1, .42, .27, .13, 0), (.0015, 1.5, *c, 0, 2), (.002, R, *c, 0, 1), (72.8, R, *c, 0, 2), (72.801, .01)])]
    S['focus'] = float(np.interp(u, [0, .42, .68, 1], [44, 38, 32, 25])); S['ap'] = .2


def _domain(t, u, a, S):
    pt = [(0, -9.8, -5.0, 7.7), (.24, -6.5, -5.4, 7.4), (.36, -4.6, -3.6, 7.4), (.56, .2, 2.6, 7.4), (.68, 2.2, .8, 7.4), (.90, 6.9, -4.2, 7.4), (1, 7.2, -4.5, 7.5)]
    s = sway([(0, .10), (.20, .24), (.36, .54), (.48, .57), (.66, .88), (.76, .93), (1, 1.)], u)[0]; x, y, z = path(pt, s); tx = path([(0, -6.9), (.24, -6.6), (.56, .3), (.92, 7.), (1, 7.)], s)[0]
    S['cam'] = ((x, y, z), (tx, y + 10, 7.0), 45); S['fresh'] = (-46, 60)
    lit = [w(42), w(44) + .1, w(46)]
    def glow(X, Y): return max([.0] + [1.2 * ss((t - lit[j] + .1) / .12) if abs(X - OFF[j][0]) < .1 and abs(Y - OFF[j][1]) < .1 else 0 for j in range(3)])
    S['items'] = ground1() + town1(t, glow, hop=lambda X, Y: max([0.] + [.45 * max(0., math.sin(cl((t - lit[j] + .1) / .3) * math.pi)) if abs(X - OFF[j][0]) < .1 and abs(Y - OFF[j][1]) < .1 else 0 for j in range(3)])); S['items'] = [q for q in S['items'] if q['tex'] != 't1']; S['focus'] = 10; S['ap'] = .22


def _roz_thodi(t, u, a, S):
    k = ss(u); S['cam'] = (mix((-12.5, -22.5, 14.0), (-7.0, -25.5, 16.5), k), mix((-.2, 2.4, .4), (0, 2.4, -.2), k), 43); S['fresh'] = (-46, 60); S['items'] = ground1() + town1(t, .05)
    for j, (n, nf, d) in enumerate((('v0', 'v0f', 0.), ('v1', 'v1f', .42), ('v2', 'v2f', .84))):
        X, Y = OFF[j]; S['items'] += flow(t, a - .5 + d, 1, 1, [(X, Y - .4), (X + .2, .2), (45, -.2)], 8.5, [nf, n, n])
    S['items'] += [rise('w_roz', -2.9, -7.6, t, w(47) - .12)]; S['focus'] = 23; S['ap'] = .17


def confetti(t, at, n=130):
    r = np.random.default_rng(6); o = []
    for i in range(n):
        x0 = r.uniform(-6, 6); vx, vy, vz = r.uniform(-11, 11), r.uniform(-1, 9), r.uniform(20, 36); q = max(0., t - at - r.uniform(0, .12)); k = (1 - math.exp(-1.6 * q)) / 1.6; z = 5 + vz * k - 11 * q * q; f = r.uniform(3, 8); g = r.uniform(0, 6)
        o.append(dict(item(f'c{i % 6}', x0 + vx * k + .5 * math.sin(f * q + g), -3.6 + vy * k, max(.03, z) if q > 0 else -60, lift=90 * abs(math.sin(f * q + g)) if z > .03 else 2., yaw=57 * (g + f * q * .5 if z > .03 else g), both=True)))
    return o


def _reply(t, u, a, S):
    k = out(u); S['cam'] = (mix((2.5, -27, 3.6), (-3.5, -24.4, 4.6), k), mix((0, 5, 6.4), (0, 5, 6.2), k), 41); S['fresh'] = (-46, 60)
    hop = lambda X, Y: 1.1 * abs(math.sin((t - w(52)) * 9 + X * .4)) * math.exp(-max(0, t - w(52)) * 2.2) if t > w(52) else 0.
    S['items'] = ground1() + town1(t, .05, hop=hop); y = path([(20.6, 4.), (w(50) + .16, -13.2), (30, -13.2)], t)[0]; b = up(t, w(50) + .1, 3.4, 6)
    S['items'] = [q for q in S['items'] if q['tex'] != 'so1'] + [item('so1', *OFF[1], hop(*OFF[1]), sheet=1, glow=.05)]
    S['items'] += [rise('w_reply', -.5, -4.6, t, w(50) - .1), dict(item('rep', 0, y, .25 * abs(math.sin(t * 15)) * math.exp(-2 * max(0, t - w(50)))), lean=2 * math.sin(t * 18) * math.exp(-3 * max(0, t - w(50))))]; S['items'] += confetti(t, w(50) + .05); S['focus'] = 16; S['ap'] = .16


MW = 'MAILINFRA'


def _mailinfra(t, u, a, S):
    k = out(u * 1.15); S['cam'] = (mix((-19, -15, 24), (2.4, -30, 5.8), k), mix((-1, 10, 4.0), (.7, 16, 8.6), k), mix(44, 45, k), mix(-3, 1, k)); S['fresh'] = (-46, 60)
    g = lambda X, Y: ss((t - 22.75 - .012 * (abs(X) + Y)) / .15) * .8
    S['items'] = ground1() + town1(t, g, lift=lambda n, X, Y, i: 90.); adv = [META[f'm{j}'][0] - 1.02 for j in range(9)]; tot = sum(adv); x = -tot / 2
    for j in range(9): S['items'].append(rise(f'm{j}', x + adv[j] / 2, 19.6 + .01 * j, t, w(55) - .24 + .026 * j, sheet=1, glow=ss((t - w(56) - .04 * j) / .15) * .9)); x += adv[j]
    S['items'] += flow(t, 21.6, .9, 5, [(-40, -.6 + .2), (45, .2)], 9, ['v0f', 'v1', 'v1']); S['focus'] = mix(34, 47, k); S['ap'] = .22


def _offer(t, u, a, S):
    k = ss((t - a) / 3.2); S['cam'] = (mix((9.0, -35.5, 7.6), (0.8, -38.5, 13.5), k), mix((.9, -4, 10.2), (0, -4, 8.0), k), 38); S['fresh'] = (-46, 60); S['items'] = ground1() + [q for q in town1(t, 1.1, lift=lambda *q: 90.) if q['at'][1] > 4 and q['tex'] not in ('t1',)]
    S['items'] += [flip('w_free', 0, -3.2, t, w(58) - .22, sheet=1, glow=.45), flip('w_start', 0, -3.5, t, w(60) - .26, sheet=1, glow=.45), flip('b_site', 0, -3.8, t, w(61) + .12, sheet=1, glow=.45), flip('b_pay', 0, -4.1, t, w(62) - .2, sheet=1)]
    S['items'] += flow(t, 24.4, 1.15, 4, [(-40, -14.4), (45, -14.4)], 11, ['v0f', 'v0', 'v0']); S['focus'] = 33; S['ap'] = .25
