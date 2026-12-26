"""Figures for back light and soft focus: limbs, kurta, head and hair as volumes, fused by a voxel remesh, coloured by the nearest part."""
import math
import numpy as np, bpy
from world import *

POSES = {  # shoulders/elbows/hands right and left, lean; metres, facing +y (away from the lens)
    "fly":   dict(r=((.21, .02, 1.42), (.36, .20, 1.30), (.20, .42, 1.52)), l=((-.21, .02, 1.42), (-.36, .10, 1.18), (-.22, .38, 1.10)), lean=.04),
    "pull":  dict(r=((.21, .02, 1.42), (.40, .06, 1.52), (.24, .22, 1.80)), l=((-.21, .02, 1.42), (-.38, .10, 1.20), (-.24, .36, 1.12)), lean=-.05),
    "cheer": dict(r=((.21, .0, 1.44), (.40, .02, 1.66), (.34, .06, 1.95)), l=((-.21, .0, 1.44), (-.42, .02, 1.62), (-.40, .06, 1.92)), lean=0),
    "point": dict(r=((.21, .0, 1.43), (.38, .14, 1.60), (.50, .34, 1.80)), l=((-.21, .0, 1.42), (-.30, -.02, 1.16), (-.27, .10, .93)), lean=0),
    "one":   dict(r=((.21, .0, 1.44), (.36, .02, 1.70), (.26, .05, 1.98)), l=((-.21, .0, 1.42), (-.30, .0, 1.15), (-.28, .04, .90)), lean=0),
    "head":  dict(r=((.21, .0, 1.44), (.42, .10, 1.52), (.15, .06, 1.72)), l=((-.21, .0, 1.44), (-.42, .10, 1.52), (-.15, .06, 1.72)), lean=.03),
    "sit":   dict(r=((.21, .02, 1.42), (.30, .18, 1.18), (.12, .36, 1.12)), l=((-.21, .02, 1.42), (-.30, .16, 1.18), (-.10, .38, 1.10)), lean=.06),
}
_cache = {}
def ell(B, c, r, col, n=16, m=10):
    P = [[(c[0] + r[0] * math.sin(j * math.pi / m) * math.cos(i * 2 * math.pi / n), c[1] + r[1] * math.sin(j * math.pi / m) * math.sin(i * 2 * math.pi / n), c[2] + r[2] * math.cos(j * math.pi / m)) for i in range(n)] for j in range(m + 1)]
    for j in range(m):
        for i in range(n): B.quad([P[j + 1][i], P[j + 1][(i + 1) % n], P[j][(i + 1) % n], P[j][i]], 0, col)
def loft(B, rings, col, n=20):
    """rings: (z, rx, ry, dx, dy, fold)"""
    P = [[(q[3] + q[1] * math.cos(a) * (1 + q[5] * math.sin(a * 9 + 1)), q[4] + q[2] * math.sin(a) * (1 + q[5] * math.sin(a * 9 + 1)), q[0]) for a in [i * 2 * math.pi / n for i in range(n)]] for q in rings]
    for j in range(len(P) - 1):
        for i in range(n): B.quad([P[j][i], P[j][(i + 1) % n], P[j + 1][(i + 1) % n], P[j + 1][i]], 0, col)
    B.quad(P[0][::-1], 0, col); B.quad(P[-1], 0, col)

def figure(pose="fly", kurta=(.75, .30, .08), legs=(.75, .70, .60), skin=(.30, .15, .08), hair=(.015, .012, .012), long=.62, cap=None, dupatta=None, voxel=.011):
    key = (pose, kurta, legs, long, cap, dupatta, voxel)
    if key in _cache: return _cache[key]
    p = POSES[pose]; B = Build(); parts = []
    def add(fn, col, c0): fn(); parts.append((col, len(B.v)))
    n0 = 0
    ln = p["lean"]
    for s in (-1, 1):                                                       # legs in loose pyjama, feet
        add(lambda: (B.tube((s * .10, 0, .95), (s * .125, .02, .50), .105, 0, legs, 12, .085), B.tube((s * .125, .02, .52), (s * .135, -.01, .08), .088, 0, legs, 12, .058)), legs, 0); add(lambda: ell(B, (s * .14, .05, .045), (.05, .13, .045), skin), skin, 0)
    f = .035
    add(lambda: loft(B, [(long, .245, .20, 0, 0, f * 1.6), (.80, .215, .165, 0, 0, f), (1.0, .185, .135, 0, 0, f * .4), (1.15, .18, .125, 0, ln * .5, .01), (1.30, .20, .13, 0, ln, .005), (1.42, .20, .115, 0, ln, 0), (1.485, .12, .08, 0, ln, 0)], kurta), kurta, 0)
    for q, sg in ((p["r"], 1), (p["l"], -1)):
        a, b, c = [np.array(v, float) + [0, ln, 0] for v in q]; m = b + (c - b) * .55
        add(lambda: (ell(B, a, (.075, .075, .07), kurta), B.tube(a, b, .070, 0, kurta, 12, .056), ell(B, b, (.057, .057, .057), kurta), B.tube(b, m, .056, 0, kurta, 12, .050)), kurta, 0)
        d = (c - b) / np.linalg.norm(c - b)
        add(lambda: (B.tube(m, c, .034, 0, skin, 10, .026), ell(B, c + d * .05, (.032, .036, .055), skin), B.tube(c + d * .06, c + d * .13 + np.array([-sg * .01, .01, 0]), .017, 0, skin, 6, .010), B.tube(c + d * .05, c + d * .115 + np.array([sg * .014, .01, 0]), .015, 0, skin, 6, .009), B.tube(c + d * .03, c + d * .075 + np.array([-sg * .045, .0, 0]), .014, 0, skin, 6, .010)), skin, 0)
    h = np.array([0, ln + .03, 1.645])
    add(lambda: (B.tube((0, ln, 1.46), (0, ln + .015, 1.58), .056, 0, skin, 12, .052), ell(B, h, (.076, .094, .112), skin), ell(B, h + [-.077, -.005, -.015], (.012, .02, .032), skin), ell(B, h + [.077, -.005, -.015], (.012, .02, .032), skin)), skin, 0)
    add(lambda: ell(B, h + [0, -.020, .030], (.086, .098, .104), hair) if not cap else (ell(B, h + [0, -.022, .012], (.081, .092, .092), hair), loft(B, [(1.665, .088, .102, 0, ln + .02, 0), (1.76, .080, .092, 0, ln + .02, 0), (1.775, .06, .07, 0, ln + .02, 0)], cap)), hair if not cap else cap, 0)
    if dupatta: add(lambda: (B.tube((-.17, ln - .10, 1.45), (.10, ln - .16, 1.05), .045, 0, dupatta, 10, .06), B.tube((.10, ln - .16, 1.05), (.20, -.10, .55), .06, 0, dupatta, 10, .075)), dupatta, 0)
    V = np.array(B.v); lab = np.zeros(len(V), int); a = 0
    for i, (c, e) in enumerate(parts): lab[a:e] = i; a = e
    me = D.meshes.new("fig"); me.from_pydata(B.v, [], B.f); o = link(D.objects.new("figtmp", me))
    w = o.modifiers.new("w", "WELD"); r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True; sm = o.modifiers.new("s", "SMOOTH"); sm.iterations = 3; sm.factor = .5
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg).to_mesh(); n = len(ev.vertices); P = np.empty(n * 3); ev.vertices.foreach_get("co", P); P = P.reshape(-1, 3); F = [tuple(q.vertices) for q in ev.polygons]
    from scipy.spatial import cKDTree
    _, i = cKDTree(V).query(P, k=1); C = np.array([(*parts[k][0], 1) for k in lab[i]], np.float32); D.objects.remove(o)
    hide = (P[:, 2] > long + .015) & (np.abs(C[:, :3] - np.array(legs)).sum(1) < 1e-3); C[hide, :3] = kurta
    # folds of cloth, cheap but alive in rim light
    z = P[:, 2]; cloth = (np.abs(C[:, 0] - kurta[0]) < 1e-3); P = P + np.c_[np.sin(z * 38 + P[:, 0] * 30) * .004, np.sin(z * 31 + P[:, 0] * 22) * .005, z * 0] * cloth[:, None]
    _cache[key] = (P, F, C); return _cache[key]

def cloth_mat():
    if "people" in D.materials: return D.materials["people"]
    m, N = material("people"); o = N.n("ShaderNodeOutputMaterial"); b = N.n("ShaderNodeBsdfPrincipled"); a = N.n("ShaderNodeGamma"); a.inputs[1].default_value = 1.5; a0 = N.n("ShaderNodeVertexColor", layer_name="col"); N.l(a0.outputs[0], a.inputs[0]); b.inputs["Roughness"].default_value = .8
    b.inputs["Sheen Weight"].default_value = .5; dk = N.n("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); dk.inputs[0].default_value = 1; dk.inputs[7].default_value = (.5, .5, .5, 1); N.l(a.outputs[0], dk.inputs[6]); N.l(dk.outputs[2], b.inputs[0]); N.l(b.outputs[0], o.inputs[0]); return m

def person(name, at, turn=0, size=1.0, move="sway", ph=0, amp=1.0, **kw):
    """move: sway, jump, tug(function of time -> -1..1)"""
    P, F, C = figure(**kw); R = rot(0, 0, turn); at = np.array(at, float); z = P[:, 2]
    def v(t):
        Q = P.copy(); h = np.clip((z - .6) / 1.0, 0, 2) ** 1.5; arm = np.clip(z - 1.72, 0, 1)
        if callable(move): u = move(t); Q[:, 1] -= .10 * u * h; Q[:, 2] -= .03 * u * h; Q[:, 0] += .02 * u * h
        else:
            Q[:, 0] += amp * (.030 * math.sin(2.1 * t + ph) * h + .38 * math.sin(7.0 * t + ph * 2) * arm); Q[:, 1] += amp * .02 * math.sin(1.7 * t + ph) * h
            if move == "jump": j = abs(math.sin(6.2 * t + ph)) ** 1.3 * .13 * amp; Q[:, 2] += j
        return Q * size @ R.T + at
    return Actor(name, v, F, [cloth_mat()], None, True, None, C)
