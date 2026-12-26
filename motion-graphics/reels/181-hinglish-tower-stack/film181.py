"""Reel 181 as film: takes (saved physics) + clock + camera + light. Every frame is a pure lookup.
python film181.py --frames 0,10,20-30 --spp 48 --pct 100 --out <folder>"""
import sys, os, json, math, argparse, time, bisect, numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
ap = argparse.ArgumentParser(); ap.add_argument('--frames', default='0'); ap.add_argument('--spp', type=int, default=16); ap.add_argument('--pct', type=int, default=36)
ap.add_argument('--out', default='/root/w/look'); ap.add_argument('--cache', default='/root/w/cache'); ap.add_argument('--noblur', action='store_true'); ap.add_argument('--threads', type=int, default=4); ap.add_argument('--plan', action='store_true'); ap.add_argument('--dump')
A = ap.parse_args()
W = json.load(open(f'{H}/../../studio/public/vo/181-hinglish-tower-stack/words.json')); w = lambda i: W[i]['start']; we = lambda i: W[i]['end']
FPS = 30; DUR = 28.62; N = int(DUR*FPS)
import bpy; from mathutils import Vector, Quaternion, Matrix
import place, shapes, blocks181 as B; U = place.U; BELL = .86; BT = shapes.HT*BELL/2
class Take_:
    def __init__(s, n):
        s.x = np.load(f'{A.cache}/{n}.npz')['x']; j = json.load(open(f'{A.cache}/{n}.json')); s.fps, s.meta, s.hits, s.j = j['fps'], j['meta'], j['hits'], j; s.i = {m['id']: k for k, m in enumerate(s.meta)}; s.end = (len(s.x)-2)/s.fps
        if n == 'fall':                                     # turn the whole take so that the word reads from the front
            a = math.radians(-j['az']); R = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]], np.float32); s.x[:, :, :2] = s.x[:, :, :2]@R.T
            z_, w_ = math.sin(a/2), math.cos(a/2); X, Y, Z, Q = [s.x[:, :, k].copy() for k in (3, 4, 5, 6)]; s.x[:, :, 3], s.x[:, :, 4], s.x[:, :, 5], s.x[:, :, 6] = w_*X-z_*Y, w_*Y+z_*X, w_*Z+z_*Q, w_*Q-z_*Z
        q = s.x[:, :, 3:]                                   # one hemisphere, so that blending never spins
        for f in range(1, len(q)): q[f] *= np.where((q[f]*q[f-1]).sum(-1, keepdims=True) < 0, -1, 1)
    def at(s, t):
        k = min(max(t*s.fps, 0), len(s.x)-1.001); a = int(k); r = k-a; v = s.x[a]*(1-r)+s.x[a+1]*r; v[:, 3:] /= np.linalg.norm(v[:, 3:], axis=1, keepdims=True); return v
T = {n: Take_(n) for n in ('fall', 'days', 'steps', 'hold', 'build', 'offer')}
sm = lambda a: (lambda a: a*a*(3-2*a))(min(1, max(0, a)))
def curve(keys, t):
    """monotone cubic through (film second, value): the clock never jerks and never runs back by itself"""
    X = [k[0] for k in keys]; Y = [k[1] for k in keys]
    if t <= X[0]: return Y[0]
    if t >= X[-1]: return Y[-1]
    d = [(Y[i+1]-Y[i])/(X[i+1]-X[i]) for i in range(len(X)-1)]; m = [d[0]]+[0 if d[i-1]*d[i] <= 0 else 2*d[i-1]*d[i]/(d[i-1]+d[i]) for i in range(1, len(d))]+[d[-1]]
    i = bisect.bisect_right(X, t)-1; h = X[i+1]-X[i]; s = (t-X[i])/h
    return (2*s**3-3*s*s+1)*Y[i]+(s**3-2*s*s+s)*h*m[i]+(-2*s**3+3*s*s)*Y[i+1]+(s**3-s*s)*h*m[i+1]
def mixd(a, b, k): return {q: (tuple(x+(y-x)*k for x, y in zip(a[q], b[q])) if isinstance(a[q], (tuple, list)) else a[q]+(b[q]-a[q])*k) for q in a}
exec(open(f'{H}/shots181.py').read())                       # SHOTS, COLOURS, PRINTS, WORDS_AFTER
cuts = [s['a'] for s in SHOTS]
def shot(t): return SHOTS[max(0, bisect.bisect_right(cuts, t+1e-6)-1)]
def camera(s, t):
    b = s['b']; k = (t-s['a'])/(b-s['a']); c = s['cam']
    if isinstance(c, dict): c = [(0, c)]
    if len(c) == 1: v = dict(c[0][1])
    else:
        i = max(0, bisect.bisect_right([q[0] for q in c], k)-1); i = min(i, len(c)-2); r = (k-c[i][0])/(c[i+1][0]-c[i][0])
        if len(c) == 2: v = mixd(c[0][1], c[1][1], sm(r) if s.get('ease', 'soft') == 'soft' else min(1, max(0, r)))
        else: v = {q: (tuple(curve([(p, d[q][n]) for p, d in c], k) for n in range(len(c[0][1][q]))) if isinstance(c[0][1][q], (tuple, list)) else curve([(p, d[q]) for p, d in c], k)) for q in c[0][1]}
    v['across'] *= 1-s.get('push', .0)*k
    h = s.get('hand', .35); v['az'] += h*(.35*math.sin(t*1.7)+.2*math.sin(t*3.9+1)); v['el'] += h*(.25*math.sin(t*2.1+2)+.15*math.sin(t*4.7))
    # real hits of the cache shake the floor the camera stands on
    q = 0
    for (ft, force) in s.get('_hits', []):
        if 0 <= t-ft < .5: q += force*math.exp(-(t-ft)*11)*math.sin((t-ft)*62)
    v['px'] = (v['px'][0]+q*.35, v['px'][1]+q); return v
for s, nx in zip(SHOTS, SHOTS[1:]+[None]):
    s['b'] = nx['a'] if nx else DUR
def ttime(s, t): return curve(s['clock'], t)
def film_of(s, tt):                                         # inverse clock, for sounds and shakes
    a, b = s['a'], s['b']; g = np.linspace(a, b, 400); v = [ttime(s, q) for q in g]
    for q, r, x, y in zip(g, g[1:], v, v[1:]):
        if (x-tt)*(y-tt) <= 0 and x != y: return q+(tt-x)/(y-x)*(r-q)
    return None
for s in SHOTS:
    if s.get('shake'):
        for h in T[s['take']].hits:
            if h[3] > s.get('shake_min', 12):
                f = film_of(s, h[0])
                if f is not None: s.setdefault('_hits', []).append((f, s['shake']*min(1., h[3]/160)*16))
if A.plan:
    for s in SHOTS: print(s['n'], round(s['a'], 2), round(s['b'], 2), f"{(s['b']-s['a'])/DUR*100:.0f}%", s['take'])
    sys.exit()

if A.dump:                                                  # what sounds: every contact of the takes that is shown, at its film second
    out = []; VOL = lambda m: 34*m['size']**3*.6 if m['shape'] == 'bell' else .785*m['size'][0]**2*m['size'][2] if m['shape'] == 'disc' else m['size'][0]*m['size'][1]*m['size'][2]
    def shape_name(m):
        if m['shape'] != 'box': return 'pillar' if m['shape'] == 'bell' else 'disc'
        d = sorted(m['size']); return 'plank' if d[2] > 2.6 and d[0] < .7 else 'long' if d[2] > 3 else 'brick' if d[2] > 1.6 else 'cube'
    for s in SHOTS:
        tk = T[s['take']]; last = {}
        for (tt, i, j, imp, p) in tk.hits:
            f = film_of(s, tt)
            if tt < .03 or f is None or i >= 0 and tk.meta[i]['id'] in s.get('hide', ()) or tk.meta[j]['id'] in s.get('hide', ()): continue
            k = int(tt*tk.fps); a, b = max(0, k-3), max(1, k-1)
            vel = lambda n: (tk.x[b, n, :3]-tk.x[a, n, :3])/((b-a)/tk.fps) if n >= 0 and abs(tk.x[b, n, 2]-tk.x[a, n, 2]) < 20 else np.zeros(3)
            v = float(np.linalg.norm(vel(j)-vel(i)))
            if v < .8: continue
            sp = (ttime(s, f+.004)-ttime(s, f-.004))/.008; c = camera(s, f); az = math.radians(c['az']); P = tk.x[k, j, :3]; mj = tk.meta[j]; mi = tk.meta[i] if i >= 0 else None
            if mi and VOL(mi) > VOL(mj): mi, mj = mj, mi
            out.append(dict(t=round(f, 4), hit=v, size=min(VOL(mj), 14.) if not mi else VOL(mi), **{'with': VOL(mj) if mi else 0}, on='block' if mi else 'floor', across=c['across'], speed=sp, x=float(((P-np.array(c['at']))@np.array([math.cos(az), math.sin(az), 0]))/c['across']), block=(mi or mj)['id'], shape=shape_name(mi or mj), p=[float(q) for q in P[:2]], shot=s['n']))
    json.dump(dict(hits=out, dur=DUR, cuts=[s['a'] for s in SHOTS]+[DUR]), open(A.dump, 'w')); print(len(out), 'contacts'); sys.exit()
# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True); place.build(); S = bpy.context.scene; S.render.engine = 'CYCLES'; c = S.cycles; c.samples = A.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.adaptive_min_samples = 12
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'ACCURATE'; c.denoising_quality = 'BALANCED'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.use_light_tree = False; c.transmission_bounces = 2; c.sample_clamp_indirect = 6; c.sample_clamp_direct = 0; c.caustics_reflective = c.caustics_refractive = False; c.blur_glossy = .5
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, A.pct; S.render.threads_mode = 'FIXED'; S.render.threads = A.threads; S.render.use_persistent_data = A.pct < 100
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.render.use_motion_blur = not A.noblur; S.render.motion_blur_shutter = .32; S.render.motion_blur_position = 'CENTER'
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_depth = '16' if A.pct == 100 else '8'; S.render.image_settings.compression = 15; S.render.fps = 30
OBJ = {}
for tn, tk in T.items():
    for i, m in enumerate(tk.meta):
        if m['id'] == 'foot': continue
        col = COLOURS.get((tn, m['id']), m['col']); o = B.block(m, PRINTS(tn, i, m), seed=sum(map(ord, m['id'])) % 97, col=col, wear=.9); o.rotation_mode = 'QUATERNION'; OBJ[(tn, i)] = o
ALT = {}                                                      # close to the plank the day words would be cut by the frame: there those bricks carry an envelope
for tn, i, m in [(tn, i, m) for tn in ('hold', 'days') for i, m in enumerate(T[tn].meta)]:
    if m['id'] in ('t0.0.0', 't1.0.0', 't2.0.0'):
        o = B.block({**m, 'id': 'alt'+tn+m['id']}, [(B.print_mark('mail'), 1, -1, 0, .95, .95, B.INK if m['col'] == 'yel' else B.CREAM)], seed=sum(map(ord, m['id'])) % 97, wear=.9); o.rotation_mode = 'QUATERNION'; ALT[tn, i] = o
main = B.block(dict(id='MAIN', size=(3.3, 1.5, 1.9), shape='box', col='crm'), [(B.print_text('MAIN|DOMAIN', 3.1, 1.7), 1, -1, 0, 3.1, 1.7, B.COL['blu'])], seed=77); main.location = Vector(MAIN_AT)*U; main.rotation_euler.z = math.radians(MAIN_TURN)
mails = [B.block(dict(id=f'MAILB{k}', size=(1, 1, 1), shape='box', col=c_), [(B.print_mark('mail'), 1, -1, 0, .95, .95, B.INK if c_ == 'yel' else B.CREAM)], seed=78+k) for k, c_ in enumerate(('yel', 'tur', 'pnk'))]
for o in mails: o.rotation_mode = 'QUATERNION'
# the rope: jute, three strands
def rope_mat():
    m = place.M('jute', .9, spec=.2); t = m.node('ShaderNodeTexCoord'); wv = m.node('ShaderNodeTexWave', bands_direction='DIAGONAL'); mp = m.node('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (170, 2.0, 1); m.l.new(t.outputs['UV'], mp.inputs[0])
    m.l.new(mp.outputs[0], wv.inputs[0]); wv.inputs['Scale'].default_value = 1.; wv.inputs['Distortion'].default_value = .6; m.set('Base Color', m.ramp(wv.outputs[1], [(.1, (.16, .09, .035)), (.6, (.50, .34, .17)), (1, (.62, .45, .25))])); m.bump(wv.outputs[1], .0011, .9); return m.m
rc = bpy.data.curves.new('rope', 'CURVE'); rc.dimensions = '3D'; rc.bevel_depth = .0052; rc.bevel_resolution = 6; rc.materials.append(rope_mat()); rs = rc.splines.new('POLY'); rs.points.add(59); rope = place.link(bpy.data.objects.new('rope', rc))
rk = place.lathe('ropering', [(0, 0)]*2+[(0, 0)], (0, 0, 0), rc.materials[0]) if 0 else None
sun = bpy.data.objects['sun']; jl = bpy.data.objects['jaal']; bg = S.world.node_tree.nodes['Background']
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); S.collection.objects.link(cam); S.camera = cam; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 24; cd.clip_start = .004; cd.dof.use_dof = True; cd.dof.aperture_blades = 9; cam.rotation_mode = 'QUATERNION'
for o in [*OBJ.values(), main, *mails]:                         # a mesh used twice is not baked into the world: persistent data would keep the first frame's shading when a block turns
    t_ = bpy.data.objects.new('twin '+o.name, o.data); t_.location = (0, 0, -40); S.collection.objects.link(t_)
card = place.box('shade', (0, 0, 0), (.62, .50, .004), place.M('card', .9).m, 0); card.visible_camera = card.visible_glossy = card.visible_diffuse = False
def pose_all(s, t):
    v = T[s['take']].at(ttime(s, t)).copy(); f = s.get('over')
    if f: f(v, t, T[s['take']])
    return v
def cam_pose(s, t):
    v = camera(s, t); D = v['across']*U*v['lens']/24; a, e = math.radians(v['az']), math.radians(v['el']); d = Vector((math.sin(a)*math.cos(e), -math.cos(a)*math.cos(e), math.sin(e))); at = Vector(v['at'])*U
    fo = Vector(v.get('focus') or v['at'])*U; loc = at+d*D; return v, loc, d.to_track_quat('Z', 'Y'), max(.02, (loc-fo).dot(d))
def key(o, f0, f1, a, b):
    """two linear keys around the frame: what the open shutter sees"""
    o.animation_data_clear()
    for f, (l, q) in ((f0, a), (f1, b)):
        o.location = l; o.rotation_quaternion = q; o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
def light(s, t):
    L = s['light']; k = (t-s['a'])/(s['b']-s['a'])
    v = dict(L[0]) if len(L) == 1 else mixd(L[0], L[1], k if s.get('light_linear') else sm(k)); place.aim(sun, v['az'], v['el']); sun.data.energy = v['p']; sun.data.color = v['c']; bg.inputs[0].default_value = (*v['sky'], 1); bg.inputs[1].default_value = v['skyp']
    a, e = math.radians(v['az']), math.radians(v['el']); z = 1.25; r = (z-v['at'][2]*U)/math.tan(e); jl.location = (v['at'][0]*U+math.sin(a)*r, v['at'][1]*U+math.cos(a)*r, z); S.view_settings.exposure = v.get('ev', 0)
def shade(s):
    p = s.get('shade'); card.hide_render = not p
    if p: card.location = Vector(p)*U+sun.rotation_euler.to_quaternion()@Vector((0, 0, .75)); card.rotation_euler = sun.rotation_euler
def render(f):
    t = f/FPS; s = shot(t+.0005); lo, hi = max(s['a'], t-.16/FPS), min(s['b']-1e-4, t+.16/FPS); pa, pb = pose_all(s, lo), pose_all(s, hi)
    for o in ALT.values(): o.hide_render = True
    for (tn, i), o in OBJ.items():
        if s.get('plain') and (tn, i) in ALT: o.hide_render = True; o = ALT[tn, i]
        id_ = T[tn].meta[i]['id']; ii = i
        if s.get('over') and id_ == 'BIG' and tn == 'hold': ii = T['fall'].i['BIG']; on = True             # hanging: the bell whose print faces us
        else: on = tn == s['take'] and id_ not in s.get('hide', ()) and pa[i, 2] < 60 and not (s.get('over') and id_ == 'BIG')
        o.hide_render = not on
        if on: key(o, f-.16, f+.16, *[(Vector(p[ii, :3].tolist())*U, Quaternion((p[ii, 6], *p[ii, 3:6].tolist()))) for p in (pa, pb)])
    main.hide_render = not s.get('main'); 
    for k, o in enumerate(mails):
        o.hide_render = 'mail' not in s
        if 'mail' in s: key(o, f-.16, f+.16, *[(Vector(p)*U, q) for p, q in (self_stack(lo, k), self_stack(hi, k))])
    v, l0, q0, d0 = cam_pose(s, lo); _, l1, q1, d1 = cam_pose(s, hi); key(cam, f-.16, f+.16, (l0, q0), (l1, q1))
    cd.lens = v['lens']; cd.shift_x = -(v['px'][0]-540)/1080; cd.shift_y = (v['px'][1]-960)/1080; cd.dof.focus_distance = (d0+d1)/2; cd.dof.aperture_fstop = v['f']; light(s, t); shade(s)
    rp = s.get('rope'); rope.hide_render = not rp
    if rp:
        P = rp(t, pose_all(s, t), T[s['take']])
        for q, x in zip(rs.points, P): q.co = (*[a*U for a in x], 1)
    S.frame_set(f); S.render.filepath = f'{A.out}/{f:05d}.png'; bpy.ops.render.render(write_still=True)
fr = []
for q in A.frames.split(','):
    if '-' in q: a, b = q.split('-'); fr += range(int(a), min(N, int(b)+1))
    elif 's' in q: fr.append(min(N-1, round(float(q[:-1])*FPS)))
    else: fr.append(int(q))
os.makedirs(A.out, exist_ok=True)
for f in fr:
    if A.pct == 100 and os.path.exists(f'{A.out}/{f:05d}.png'): continue
    t0 = time.time(); render(f); print('FRAME', f, shot(f/FPS+.0005)['n'], round(time.time()-t0, 1), flush=True)
