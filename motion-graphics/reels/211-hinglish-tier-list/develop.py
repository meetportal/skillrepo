"""The light projector.  Every fragment of every frame looks up which traced key saw the same point of the same thing, and
takes the light from there; keys before and after are blended.  Lens and shutter are real: many small renders per frame, each
through another point of the lens at another moment.   python develop.py <shots|all|frames> [--scale .35] [--n 16] [--keys dir] [--out dir]"""
import os, sys, math, json, pathlib, time, subprocess
import numpy as np, cv2, moderngl, OpenEXR
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import film
from mathutils import Matrix, Vector, Euler, Quaternion
film.BURST = np.load("/opt/work/burst.npy"); K = 4
VS = """#version 430
in vec3 p; uniform mat4 M, V, MK[4], VK[4]; uniform vec4 lens; uniform vec4 pr; uniform vec2 jit; out vec3 kv[4]; invariant gl_Position;
void main(){ vec4 v = V * (M * vec4(p,1)); float d = -v.z; vec2 q = v.xy - lens.xy * (1. - d / lens.z); gl_Position = vec4(q * pr.xy + jit * d, d * pr.z + pr.w, d);
 for(int i=0;i<4;i++) kv[i] = (VK[i] * (MK[i] * vec4(p,1))).xyz; }"""
FS = """#version 430
in vec3 kv[4]; uniform sampler2D C0,C1,C2,C3,D0,D1,D2,D3,E0,E1,E2,E3; uniform vec2 pk[4]; uniform float w[4]; uniform vec3 gain[4]; uniform float weak; out vec4 o;
vec4 one(sampler2D C, sampler2D D, sampler2D E, vec3 v, vec2 pk, float w){
  if(w <= 0. || v.z > -.05) return vec4(0); float d = -v.z; vec2 u = v.xy * pk / d * .5 + .5; if(u.x<.002||u.y<.002||u.x>.998||u.y>.998) return vec4(0);
  vec3 n = normalize(cross(dFdx(v), dFdy(v))); float c = dot(n, -normalize(v)); float slope = min(6., sqrt(max(0.,1.-c*c)) / max(abs(c), .05)); if(c < .02) return vec4(0);
  float tol = .012 + d * .0011 * (1. + slope); vec4 g = textureGather(D, u); vec4 ok = step(abs(g - d), vec4(tol)); float s = dot(ok, vec4(.25)); if(s < .2) return vec4(0);
  vec2 mm = texture(E, u).rg; float t2 = tol * 1.6 + .01 * slope; float m = s > .99 && mm.x > d - t2 && mm.y < d + t2 ? 1. : 0.;
  return vec4(texture(C, u).rgb, 1.) * w * (m > 0. ? 1. : weak * s) * (.08 + c); }
void main(){ vec4 a = vec4(gain[0],1.)*one(C0,D0,E0,kv[0],pk[0],w[0]) + vec4(gain[1],1.)*one(C1,D1,E1,kv[1],pk[1],w[1]); if(a.a < .06) a += vec4(gain[2],1.)*one(C2,D2,E2,kv[2],pk[2],w[2]) + vec4(gain[3],1.)*one(C3,D3,E3,kv[3],pk[3],w[3]);
  o = a.a > 1e-5 ? vec4(a.rgb / a.a, 1.) : vec4(0.); }"""
VZ = VS.split("out vec3 kv[4];")[0] + "invariant gl_Position;" + VS.split("invariant gl_Position;")[1].split(" for(int")[0] + " }"
FZ = "#version 430\nvoid main(){}"
FD = "#version 430\nin vec3 kv[4]; out float o; void main(){ o = -kv[0].z; }"
def exr(p): return OpenEXR.File(str(p)).channels()["RGB"].pixels
def mat(p, r, s):
    M = (r if isinstance(r, Quaternion) else Euler(r)).to_matrix().to_4x4()
    if not isinstance(s, (int, float)): M = M @ Matrix.Diagonal((*s, 1))
    elif s != 1: M = M @ Matrix.Scale(s, 4)
    M.translation = Vector(p); return M
B = lambda M: np.array(M, "f4").T.tobytes()
class Projector:
    pre = False
    def __init__(s, kdir, scale):
        s.kd = pathlib.Path(kdir); s.W, s.H = int(1080 * scale), int(1920 * scale); g = np.load(s.kd / "geo.npz"); s.home = json.loads(str(g["home"])); film.Pose.F = [s.home[f"flag{k}"] for k in range(34)]; c = s.c = moderngl.create_standalone_context(backend="egl"); s.p = c.program(vertex_shader=VS, fragment_shader=FS); s.pd = c.program(vertex_shader=VS, fragment_shader=FD); s.pz = c.program(vertex_shader=VZ, fragment_shader=FZ); s.va = {}; s.vd = {}; s.vz = {}
        geo = {k: g[k] for k in g.files if k != "home"}; n = 48; dome = []
        for i in range(n):
            for j in range(-6, 24):
                q = [Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))) * 420 for a, b in ((i * 2 * math.pi / n, j * math.pi / 48), ((i + 1) * 2 * math.pi / n, j * math.pi / 48), ((i + 1) * 2 * math.pi / n, (j + 1) * math.pi / 48), (i * 2 * math.pi / n, (j + 1) * math.pi / 48))]; dome += [q[0], q[2], q[1], q[0], q[3], q[2]]
        geo["dome"] = np.array([tuple(q) for q in dome], "f4"); s.gain = [(1, 1, 1)] * 4
        st = geo.pop("static").reshape(-1, 3, 3); far = np.abs(st).max((1, 2)) > 60; cell = np.floor(st.mean(1) / 3).astype(int); cell[far] = 999; _, ix = np.unique(cell, axis=0, return_inverse=True); s.box = {}
        for q in range(ix.max() + 1): v = st[ix.ravel() == q].reshape(-1, 3); geo[f"static{q}"] = v; s.box[f"static{q}"] = v.min(0), v.max(0)
        for k, v in geo.items():      # shared corners: a third of the work
            v, ix = np.unique(np.ascontiguousarray(v, "f4").view("V12").ravel(), return_inverse=True); b = c.buffer(v.tobytes()); e = c.buffer(ix.astype("i4").tobytes())
            for q, pr in ((s.va, s.p), (s.vd, s.pd), (s.vz, s.pz)): q[k] = c.vertex_array(pr, [(b, "3f", "p")], e)
        s.f = c.framebuffer([c.texture((s.W, s.H), 4, dtype="f2")], c.depth_renderbuffer((s.W, s.H))); c.enable(c.DEPTH_TEST); s.cache = {}
        s.acc = c.framebuffer([c.texture((s.W, s.H), 4, dtype="f4")]); s.add = c.program(vertex_shader="#version 430\nin vec2 q;void main(){gl_Position=vec4(q,0,1);}", fragment_shader="#version 430\nuniform sampler2D T;out vec4 o;void main(){o=texelFetch(T,ivec2(gl_FragCoord.xy),0);}"); s.quad = c.vertex_array(s.add, [(c.buffer(np.array([-1, -1, 3, -1, -1, 3], "f4").tobytes()), "2f", "q")])
    def pose(s, n, t):
        """matrix of every thing, view matrix and lens at a moment"""
        P = film.Pose(); c, _ = film.FN[n](t, P); P.flags(t); M = {}; show = P.get("show", [])
        for k, v in P.items():
            if k in ("env", "fly"):
                if v: M.update({f"{k}{i}": mat(*q) for i, q in enumerate(v)})
            elif k != "show": M[k] = mat(v[0] if v[0] is not None else s.home[k], v[1], v[2])
        if "listboard" in M: M["listboard"] = M["bundle"] @ M["listboard"]
        I = Matrix(); M["static"] = I
        for k in show: M[k] = I
        for i in range(24): M.setdefault(f"slat{i}", mat(s.home[f"slat{i}"], (0, 0, 0), 1))
        if n in ("dial", "almost"): M = {k: v for k, v in M.items() if k in ("static", "needle")}
        else: M["needle"] = I if "needle" in M else I
        at, to = Vector(c["at"]), Vector(c["to"]); q = (to - at).to_track_quat("-Z", "Y").to_euler(); q.rotate_axis("Z", c["roll"]); C = q.to_matrix().to_4x4(); C.translation = at; fd = max(.2, (Vector(c["focus"]) - at).dot((to - at).normalized()))
        return M, C.inverted(), c["lens"], fd, c["lens"] / 1000 / (c["fs"] / film.FST) / 2
    def draw(s, va, prog, M, V, lens, wh, keys, off=(0, 0), fd=1e9, jit=(0, 0), vis=None):
        near, far = .1, 900.; k = lens / 18; prog["V"].write(B(V)); prog["pr"].value = (k, k * wh[0] / wh[1], (far + near) / (far - near), -2 * far * near / (far - near)); prog["lens"].value = (*off, fd, 0); prog["jit"].value = jit
        nk = prog["VK"].array_length if "VK" in prog else 0
        if nk: prog["VK"].write(b"".join(B(q[1]) for q in keys[:nk]))
        I = Matrix(); PV = np.array(V)
        if vis is None: vis = [(g, m) for g, m in M.items() if g != "static"] + [("dome", I)] + [(g, I) for g, b in s.box.items() if seen(b, PV, k, k * wh[0] / wh[1])]
        for g, m in vis:
            v = va.get("env0" if g.startswith(("env", "fly")) else g)
            if v is None: continue
            if "gain" in prog and (g == "dome") != getattr(s, "gd", None): s.gd = g == "dome"; prog["gain"].value = s.gain if s.gd else [(1., 1., 1.)] * 4; prog["weak"].value = 0. if s.gd else .012
            prog["M"].write(B(m)); nk and prog["MK"].write(b"".join(B(q[0].get(g, I if g.startswith(("static", "dome")) else FAR)) for q in keys[:nk])); v.render()
        return vis
    def key(s, n, f):
        if (n, f) in s.cache: return s.cache[n, f]
        im = exr(s.kd / f"{n}_{f:04d}.exr")[::-1].astype("f4"); im = np.minimum(im, 40); h, w = im.shape[:2]; c = s.c; ct = c.texture((w, h), 3, im.astype("f2").tobytes(), dtype="f2", alignment=1); dt = c.texture((w, h), 1, dtype="f4"); dt.filter = (c.NEAREST, c.NEAREST); fb = c.framebuffer([dt], c.depth_renderbuffer((w, h)))
        M, V, lens, *_ = s.pose(n, f / 30); lens /= film.OVER; fb.use(); c.disable(c.BLEND); fb.clear(1e4); s.draw(s.vd, s.pd, M, V, lens, (w, h), [(M, V)] * 4)
        z = np.frombuffer(dt.read(), "f4").reshape(h, w); e = np.ones((5, 5), "u1"); et = c.texture((w, h), 2, np.dstack([cv2.erode(z, e), cv2.dilate(z, e)]).astype("f4").tobytes(), dtype="f4"); et.filter = (c.NEAREST, c.NEAREST)
        spare = [q for q in s.cache if q not in s.need]
        if len(s.cache) > 6 and spare: old = max(spare, key=lambda q: abs(q[1] - f)); [x.release() for x in s.cache.pop(old)[2:]]
        s.cache[n, f] = (M, V, ct, dt, fb, et); s.klens = getattr(s, "klens", {}); s.klens[n, f] = (lens / 18, lens / 18 * w / h); return s.cache[n, f]
    def frame(s, f, N, shutter=.5):
        n = next(k for k, (a, b) in film.SHOT.items() if a <= f < b)
        if n == "fray":
            im = exr(s.kd / f"{n}_{f:04d}.exr").astype("f4"); return cv2.resize(im, (s.W, s.H), interpolation=cv2.INTER_AREA) if im.shape[0] != s.H else im
        ks = [k for k in film.keys(n) if (s.kd / f"{n}_{k:04d}.exr").exists()]; order = sorted(ks, key=lambda k: abs(k - f)); a = max([k for k in ks if k <= f] or [ks[0]]); b = min([k for k in ks if k > f] or [a]); rest = [k for k in order if k not in (a, b)][:2]; use = [a, b if b != a else (rest or [a])[0]] + (rest + [a, a])[:2]
        x = (f - a) / (b - a) if b != a else 0; x = x * x * (3 - 2 * x); w = [1 - x, x if b != a else 0, 1, 1]; w = [max(q, 1e-3) if i < 2 else q for i, q in enumerate(w)]
        s.need = {(n, k) for k in use}; kk = [s.key(n, k) for k in use]; p, c = s.p, s.c; p["pk"].value = [s.klens[n, k] for k in use]; p["w"].value = w
        for i, q in enumerate(kk): q[2].use(i); q[3].use(4 + i); q[5].use(10 + i); p[f"E{i}"].value = 10 + i; p[f"C{i}"].value = i; p[f"D{i}"].value = 4 + i
        sky = lambda q: [v * film.FN[n](q / 30, film.Pose())[1]["sky"] for v in film.FN[n](q / 30, film.Pose())[1]["tint"]]
        now = sky(f); s.gain = [tuple(a / b for a, b in zip(now, sky(k))) for k in use]; s.gd = None      # the sky is far: only its brightness changes between keys
        s.acc.use(); s.acc.clear(0, 0, 0, 0)
        for i in range(N):
            u = (i + .5) / N; r = math.sqrt(((i * 7) % N + .5) / N); th = i * 2.39996; jx, jy = ((i * .7549 + .3) % 1 - .5), ((i * .5698 + .6) % 1 - .5)
            M, V, lens, fd, ap = s.pose(n, (f + (u - .5) * shutter) / 30); s.f.use(); c.disable(c.BLEND); s.f.clear(0, 0, 0, 0); a_ = (M, V, lens, (s.W, s.H), [(q[0], q[1]) for q in kk], (r * ap * math.cos(th), r * ap * math.sin(th)), fd, (2 * jx / s.W, 2 * jy / s.H))
            if s.pre: s.f.color_mask = (False,) * 4; vis = s.draw(s.vz, s.pz, *a_); s.f.color_mask = (True,) * 4; c.depth_func = "<="; s.draw(s.va, p, *a_, vis); c.depth_func = "<"
            else: s.draw(s.va, p, *a_)
            s.acc.use(); c.enable(c.BLEND); c.disable(c.DEPTH_TEST); c.blend_func = c.ONE, c.ONE; s.f.color_attachments[0].use(9); s.add["T"].value = 9; s.quad.render(); c.enable(c.DEPTH_TEST)
        A = np.frombuffer(s.acc.read(components=4, dtype="f4"), "f4").reshape(s.H, s.W, 4)[::-1]; s.holes = float((A[..., 3] < .5).mean()); return fill(A)
def seen(b, V, kx, ky):
    c = np.array([[x, y, z, 1] for x in (b[0][0], b[1][0]) for y in (b[0][1], b[1][1]) for z in (b[0][2], b[1][2])]) @ V.T; d = -c[:, 2]
    return not (d.max() < .1 or (c[:, 0] * kx > d * 1.05 + .1).all() or (c[:, 0] * kx < -d * 1.05 - .1).all() or (c[:, 1] * ky > d * 1.05 + .1).all() or (c[:, 1] * ky < -d * 1.05 - .1).all())
FAR = Matrix.Translation((0, 0, -900))
def fill(A):
    """what no key saw takes the colour around it"""
    A = A.copy(); p = [A]
    if (A[..., 3] < .5).any():
        while min(p[-1].shape[:2]) > 8: p.append(cv2.resize(p[-1], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
        c = p[-1][..., :3] / np.maximum(p[-1][..., 3:], 1e-4)
        for q in p[-2::-1]: c = cv2.resize(c, (q.shape[1], q.shape[0]), interpolation=cv2.INTER_LINEAR); a = np.minimum(1, q[..., 3:] * (1 if q is not A else 2)); c = c * (1 - a) + q[..., :3] / np.maximum(q[..., 3:], 1e-4) * a
        return c
    return A[..., :3] / A[..., 3:]
NS = dict(fall=28, spam=24, crash=16, invoice=16, almost=16, dial=20, board=12, offer=12, warm=12, three=12)     # lens and shutter samples: more where things move fast
EXPO = dict(list=1.25, dial=.85, spam=1.35, ride=1.15, almost=.8, top=.8, fray=.8, fall=1., crash=1.35, invoice=1.25, three=1.15, warm=1., roof=.78, board=.8, offer=.82)
def grade(x, f, n):
    """lens bloom, a film curve that keeps colour, a soft dark edge, grain"""
    H, W = x.shape[:2]; x = np.maximum(x, 0) * EXPO[n]; hi = np.minimum(np.maximum(x - .9, 0), 6); s = cv2.resize(hi, (W // 4, H // 4), interpolation=cv2.INTER_AREA); b = sum(cv2.GaussianBlur(s, (0, 0), q * W / 4320) * k for q, k in ((9, .10), (32, .07), (100, .05))); x = x + cv2.resize(b, (W, H), interpolation=cv2.INTER_LINEAR)
    m = x.max(2, keepdims=True); c = lambda v: (v * (2.6 * v + .0)) / (v * (2.5 * v + .66) + .165); k = c(m) / np.maximum(m, 1e-5); y = x * k; pc = c(x); y = y * .62 + pc * .38; y = np.clip(y, 0, 1)
    L = y @ np.array([.21, .72, .07], "f4"); y = np.clip(L[..., None] + (y - L[..., None]) * 1.2, 0, 1); yy, xx = np.mgrid[0:H, 0:W].astype("f4"); r = np.hypot((xx - W / 2) / W, (yy - H * .45) / H * 1.1); y *= (1 - .55 * np.clip(r - .36, 0, 1) ** 1.3)[..., None]
    y = np.where(y < .0031308, y * 12.92, 1.055 * np.maximum(y, 1e-6) ** (1 / 2.4) - .055); g = np.random.default_rng(f).normal(0, 1, (H, W)).astype("f4"); g = cv2.GaussianBlur(g, (0, 0), .7) * 1.6; y += (g * .010 * (1 - .5 * L))[..., None]; return (np.clip(y, 0, 1) * 255 + .5).astype("u1")
def main(a):
    val = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
    out = pathlib.Path(val("--out", "/opt/work/frames")); out.mkdir(parents=True, exist_ok=True); P = Projector(val("--keys", "/opt/work/keys"), val("--scale", 1.)); N = val("--n", 16); fr = []
    for q in a[0].split(","): fr += range(film.N) if q == "all" else range(*film.SHOT[q]) if q in film.SHOT else range(int(q.split("-")[0]), int(q.split("-")[-1]) + 1)
    for f in fr[::val("--step", 1)]:
        d = out / f"f{f:04d}.png"
        if d.exists() and "--again" not in a: continue
        n = next(k for k, (x, y) in film.SHOT.items() if x <= f < y); t = time.time(); m = NS.get(n, N); m = 28 if n == "three" and f < film.SHOT[n][0] + 38 else m; s = P.frame(f, m if "--n" not in a else N); im = grade(s, f, n); cv2.imwrite(str(d) + ".tmp.png", im[..., ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 2]); os.rename(str(d) + ".tmp.png", d)
        print(f"DEV {f} {n} {time.time() - t:.2f}s holes {getattr(P, 'holes', 0):.4f}", flush=True)
if __name__ == "__main__": main(sys.argv[1:])
