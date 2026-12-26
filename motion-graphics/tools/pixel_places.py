"""Places and looks. A look is light, sky, fog and sea; a place is solid things around the players. Copy one and change it."""
import functools, math
import numpy as np
from pixel_core import Shape, V, clamp, ease, lerp, noise, rx, ry, rz, turn

STORM = [dict(el=0.10, size=0.30, n=9, vary=0.1, tones=["#1D1140", "#33195A", "#552A70", "#83407E", "#C0637F"], sun=(0.5, -0.5)),
         dict(el=-0.06, size=0.40, n=11, vary=0.05, tones=["#130A2C", "#221342", "#3A1C58", "#5B2A68", "#8A3E72"], sun=(0.5, -0.5))]
LOOKS = {
    "night": dict(
        sky=dict(bands=["#3A1440", "#4A1C50", "#4B2362", "#3E2468", "#2E2060", "#211A50", "#161440", "#0E0D2C"], low=-0.1, high=1.0, stars=0.55, seed=3,
                 disc=dict(az=0.42, el=0.60, r=0.105, color="#FFF1D0", halo=["#33276E", "#4C3C8C", "#7A66B0"], step=0.32, spots="#E8D0B4"), clouds=STORM),
        key=dict(dir=(0.55, 0.85, 0.30), color="#B8CCFF", power=0.72), ambient=("#8A80DC", 0.34),
        fog=dict([("from", 22), ("to", 130), ("color", "#3A1C58"), ("most", 0.85)]), sea=dict(y=-10, mat="tar", scale=0.32, bump=0.6), rim="#CFE0FF", rim_power=0.55, bloom=0.5),
    "spam": dict(
        sky=dict(bands=["#7A1030", "#8E1834", "#6E1440", "#4A1046", "#2E0C40", "#1C0A34", "#120828"], low=-0.15, high=0.9, stars=0, seed=5,
                 clouds=[dict(el=0.08, size=0.36, n=10, vary=0.08, tones=["#3A0C34", "#561038", "#7C1A40", "#A82C48", "#D84C4C"], sun=(0.45, -0.5))]),
        key=dict(dir=(-0.5, 0.75, 0.55), color="#FFB0A0", power=0.62), ambient=("#C03060", 0.36),
        fog=dict([("from", 16), ("to", 90), ("color", "#5E1238"), ("most", 0.9)]), sea=dict(y=0, mat="tar", scale=0.42, bump=0.7), rim="#FF9A6A", rim_power=0.7, bloom=0.55),
    "dawn": dict(
        sky=dict(bands=["#FFD98A", "#FFE9A8", "#FFD08C", "#FFAE86", "#F48E90", "#C97FA8", "#8E7CC0", "#5E78C8", "#3E68BC"], low=-0.08, high=1.0, stars=0, seed=8,
                 disc=dict(az=0.35, el=0.13, r=0.085, color="#FFFBE0", halo=["#FFD08A", "#FFE2A0", "#FFF2BC"], step=0.4, rays=9, reach=9),
                 clouds=[dict(el=0.20, size=0.24, n=8, vary=0.12, tones=["#B0709C", "#DC8C98", "#FFB08C", "#FFD6A0", "#FFF4CE"], sun=(-0.5, -0.3)),
                         dict(el=-0.03, size=0.34, n=11, vary=0.04, tones=["#8E6AA4", "#BC7E9E", "#EE9E8E", "#FFC896", "#FFEFC0"], sun=(-0.5, -0.3))]),
        key=dict(dir=(-0.55, 0.62, 0.45), color="#FFE2A8", power=0.86), ambient=("#8E8CF0", 0.42),
        fog=dict([("from", 26), ("to", 150), ("color", "#FFBE96"), ("most", 0.85)]), sea=dict(y=-10, mat="water", scale=0.3, bump=0.5), rim="#FFF6C8", rim_power=0.7, bloom=0.4),
    "day": dict(
        sky=dict(bands=["#FFF0C0", "#D8F0DC", "#A8E0E8", "#7CC8EC", "#54A8E4", "#3C88D8", "#2E6CC4"], low=-0.05, high=1.0, stars=0, seed=12,
                 disc=dict(az=0.5, el=0.62, r=0.07, color="#FFFCE8", halo=["#8AD0F0", "#BCE6F0", "#F0F6DC"], step=0.45),
                 clouds=[dict(el=0.22, size=0.24, n=7, vary=0.14, tones=["#7C9CD4", "#A8C2E8", "#D4E4F6", "#F6FAFF", "#FFFFFF"], sun=(-0.4, -0.5)),
                         dict(el=-0.02, size=0.34, n=10, vary=0.04, tones=["#8AA4D8", "#B4C8EC", "#DCE8F8", "#F8FBFF", "#FFFFFF"], sun=(-0.4, -0.5))]),
        key=dict(dir=(-0.5, 0.8, 0.5), color="#FFF2D0", power=0.9), ambient=("#7CA0F0", 0.46),
        fog=dict([("from", 30), ("to", 170), ("color", "#BCE4EC"), ("most", 0.8)]), sea=dict(y=-10, mat="water", scale=0.3, bump=0.5), rim="#FFFFFF", rim_power=0.5, bloom=0.35),
}


@functools.lru_cache(16)
def platform(P, r=12.0):
    s = Shape("platform", line=1.0)
    s.cyl(P["slab"], (0, -0.4, 0), r, 0.4, 0.06).cyl(P["brass"], (0, -0.62, 0), r + 0.12, 0.12, 0.05).cyl(P["stone"], (0, -1.6, 0), r - 0.35, 0.9, 0.08)
    s.ring(P["brass"], (0, 0.0, 0), r * 0.62, 0.07).ring(P["brass"], (0, 0.0, 0), r * 0.30, 0.06).cyl(P["stone"], (0, -0.36, 0), r * 0.29, 0.39, 0.02)
    return s


@functools.lru_cache(16)
def underside(P, r=12.0):
    s = Shape("under", noise=(0.9, 0.35), seed=4)
    s.cone(P["rock"], (0, -5.4, 0), 3.6, 2.2, r - 1.2)
    for i in range(7):
        a = i * 2.4
        s.cone(P["rock"], (math.cos(a) * r * 0.5, -5 - (i * 37 % 5) * 0.4, math.sin(a) * r * 0.5), 2.6, 0.15, 1.7, op=1, k=1.0)
    return s


@functools.lru_cache(16)
def pillar(P, h=5.0, broken=0.0):
    s = Shape("pillar", noise=(0.05, 1.2), seed=int(h * 10))
    s.box(P["stone"], (0, 0.3, 0), (0.95, 0.3, 0.95), 0.08).cyl(P["stone"], (0, h / 2, 0), 0.62, h / 2, 0.05)
    s.cyl(P["brass"], (0, h * 0.18, 0), 0.68, 0.09, 0.03)
    if broken:
        s.box(P["stone"], (0.3, h + 0.35, 0), (1.4, 0.6, 1.4), 0.05, rz(broken), op=2)
    else:
        s.box(P["stone"], (0, h, 0), (0.85, 0.22, 0.85), 0.06).cyl(P["iron"], (0, h + 0.4, 0), 0.72, 0.2, 0.1)
    return s


def flame(S, at, size=1.0, seed=0, color="fire", light="#FF9A3C", power=0.7):
    P, t = S.paint, S.t2
    s = Shape("flame", line=0.0, mask=5)
    for i in range(4):
        a = seed * 2 + i * 2.1
        h = 0.55 + 0.3 * noise(t * 7 + i * 3, seed) + (0.35 if i == 0 else 0)
        s.cone(P[color], (math.cos(a) * 0.2 * (i > 0), h * 0.6, math.sin(a) * 0.2 * (i > 0)), h * 0.62, 0.3 if i == 0 else 0.2, 0.02, rz(0.16 * noise(t * 5 + i, seed + 5)))
    S.add(s, at, size=size)
    S.lamp(V(*at) + V(0, 0.9 * size, 0), light, power * (0.88 + 0.12 * noise(t * 8, seed)), 9 * size)


@functools.lru_cache(16)
def rock(P, seed=0, mat="rock"):
    r = np.random.default_rng(seed)
    s = Shape("rock", noise=(0.55, 0.6), seed=seed)
    s.box(P[mat], (0, 0, 0), (2.4, 0.5, 1.9), 0.3)
    s.cone(P["rock"], (0, -1.9, 0), 1.8, 0.2, 2.0, op=1, k=0.5).cone(P["rock"], (r.uniform(-1, 1), -1.4, 0.4), 1.5, 0.1, 1.1, op=1, k=0.5)
    return s


@functools.lru_cache(8)
def gate_wall(P):
    """The gate of the inbox: an arch between two towers, opening 9 wide and 15 high."""
    s = Shape("gate", line=1.0)
    s.box(P["stone"], (0, 9.0, 0), (11.0, 13.0, 1.6), 0.1).box(0, (0, 4.0, 0), (4.5, 8.0, 3), 0.05, op=2).cyl(0, (0, 12.0, 0), 4.5, 3, 0.05, rx(math.pi / 2), op=2)
    s.ring(P["brass"], (0, 12.0, 1.6), 4.9, 0.3, rx(math.pi / 2)).box(P["brass"], (-4.9, 4, 1.6), (0.3, 8, 0.3), 0.1).box(P["brass"], (4.9, 4, 1.6), (0.3, 8, 0.3), 0.1)
    for e in (-1, 1):
        s.cyl(P["stone"], (e * 11.5, 9.5, 0), 2.6, 15.5, 0.1).cyl(P["brass"], (e * 11.5, 22, 0), 2.85, 0.3, 0.1).cone(P["blue"], (e * 11.5, 28.0, 0), 3.2, 3.3, 0.1)
    s.box(P["iron"], (0, 20.4, 1.7), (7.6, 1.9, 0.35), 0.15)
    return s


def gate(S, at, open=0.0, lit=0.0, word="INBOX"):
    """open 0..1 swings the doors, lit 0..1 lights the name and what is behind."""
    from pixel_cast import letters
    P = S.paint
    at = V(*at)
    S.add(gate_wall(P), at)
    for e in (-1, 1):
        s = door(P, e)
        S.add(s, at + V(e * 4.5, 0, 0.2), ry(e * open * 1.9))
    letters(S, word, "gold-glow" if lit > 0.5 else "brass", at + V(0, 20.4, 2.2), 0.28, 0.25, tall=1.0)
    if lit > 0.02:
        g = Shape("glow", line=0.0, mask=1).box(P["amber-glow"], (0, 8, 0), (4.4, 8.6, 0.1), 0.05)
        for i, m in enumerate(("gold-glow", "cream-glow")):
            r = 3.5 - i * 1.25 + 0.12 * math.sin(S.t2 * 3 + i)
            g.box(P[m], (0, 5, 0.12 + 0.1 * i), (r, 7, 0.05), 0.02).cyl(P[m], (0, 12, 0.12 + 0.1 * i), r, 0.05, 0.02, rx(math.pi / 2))
        S.add(g, at + V(0, 0, -1.2))
        S.lamp(at + V(0, 8, 5), "#FFD878", 1.2 * lit * max(open, 0.15), 30)


@functools.lru_cache(8)
def door(P, e):
    s = Shape("door", line=1.0).box(P["wood"], (-e * 2.25, 6.2, 0), (2.25, 10.2, 0.25), 0.05)
    for y in (0.0, 6.0, 12.0):
        s.box(P["iron"], (-e * 2.25, y, 0.12), (2.25, 0.4, 0.26), 0.05)
    return s.ring(P["brass"], (-e * 3.7, 5.0, 0.5), 0.55, 0.12, rx(math.pi / 2))


def arena(S, fires=True, back=True, gate_open=0.0, gate_lit=0.0, green=False, rocks=True, sign="INBOX"):
    """A round fighting floor over the sea, pillars with fire, the gate of the inbox behind it. The keeper stands at (0, 8.5, -17)."""
    P = S.paint
    S.add(platform(P)).add(underside(P))
    spots = [(-10.4, -3.2, 5.6, 0), (10.4, -3.2, 5.6, 0), (-9.2, 5.8, 2.6, 0.35), (9.4, 5.4, 4.6, 0)]
    for i, (x, z, h, b) in enumerate(spots):
        S.add(pillar(P, h, b), (x, 0, z))
        if fires and not b:
            flame(S, (x, h + 0.5, z), 1.0, i, *(("green-glow", "#7CFF9A") if green else ("fire", "#FF9A3C")))
    if back:
        gate(S, (0, 0, -34), gate_open, gate_lit, sign)
        S.add(causeway(P), (0, -0.4, -23))
    if rocks:
        for i, (x, y, z, k) in enumerate(((-19, 2, -14, 1.2), (21, 6, -20, 1.5), (-26, 9, -34, 1.9), (17, -4, 6, 1.0), (-17, -5, 9, 1.0), (30, 0, -42, 2.4))):
            S.add(rock(P, i + 3), (x, y + math.sin(S.t * 0.9 + i) * 0.35, z), ry(i * 1.3), k)
            if i in (0, 1, 2):
                S.add(pillar(P, 3.0 + i, 0.3 * (i % 2)), (x, y + 0.6 + math.sin(S.t * 0.9 + i) * 0.35, z))


@functools.lru_cache(8)
def causeway(P):
    return Shape("causeway", line=1.0).box(P["slab"], (0, 0, 0), (3.2, 0.35, 11.0), 0.08).box(P["stone"], (0, -1.0, 0), (2.6, 0.7, 10.8), 0.1).box(P["brass"], (-3.1, 0.38, 0), (0.12, 0.1, 11), 0.04).box(P["brass"], (3.1, 0.38, 0), (0.12, 0.1, 11), 0.04)


# ---------- weather and sparks ----------
def _cloud(n, seed):
    return np.random.default_rng(seed).random((n, 4))


def embers(S, n=60, box=((-14, -1, -16), (14, 12, 10)), color=("#FF8A3C", "#FFC45A", "#F0483C"), rise=1.6, seed=1, glow=0.8):
    r = _cloud(n, seed); lo, hi = np.array(box, float)
    p = lo + (hi - lo) * r[:, :3]
    p[:, 1] = lo[1] + (p[:, 1] - lo[1] + S.t * rise * (0.6 + r[:, 3])) % (hi[1] - lo[1])
    p[:, 0] += np.sin(S.t * 1.7 + r[:, 3] * 40) * 0.5
    for k, c in enumerate(color):
        S.dust(p[k::len(color)], c, 1 + (r[k::len(color), 3] > 0.75), glow)


def rain(S, n=220, color="#8FA4E8", speed=26, seed=2, alpha=0.7):
    r = _cloud(n, seed)
    p = V(-14, 0, -18) + r[:, :3] * V(28, 18, 32)
    p[:, 1] = (p[:, 1] - S.t * speed * (0.8 + 0.4 * r[:, 3])) % 18
    p[:, 0] += p[:, 1] * 0.12
    S.dust(p, color, 1, 0, alpha, 7)


def burst(S, at, t0, n=40, speed=9, color=("#FFFBD0", "#FFB02E", "#F03A3C"), life=0.7, g=14, size=0.16, up=0.5, seed=0, glow=1.0, flat=1.0):
    """Sparks or splinters flying from a point, from time t0."""
    s = S.t - t0
    if s < 0 or s > life:
        return
    r = np.random.default_rng(seed + 17)
    d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    d[:, 1] = np.abs(d[:, 1]) * up + d[:, 1] * (1 - up); d[:, 2] *= flat
    v = speed * r.uniform(0.3, 1, n)[:, None]
    drag = (1 - np.exp(-3 * s)) / 3
    p = V(*at) + d * v * drag - V(0, 0.5 * g * s * s, 0)
    keep = r.random(n) * life > s * 0.8
    for k, c in enumerate(color):
        i = np.arange(k, n, len(color)); i = i[keep[i]]
        S.dust(p[i], c, size * (1 - 0.6 * s / life), glow)


def smoke(S, at, t0, n=14, speed=5, color="slab", life=0.8, size=0.7, seed=0, flat=True):
    """Solid little puffs that roll away over the floor and shrink."""
    s = S.t2 - t0
    if s < 0 or s > life:
        return
    r = np.random.default_rng(seed + 3)
    m = S.paint[color]
    drag = (1 - math.exp(-4 * s)) / 4
    for i in range(n):
        a = (i + r.random()) / n * 6.283
        k = r.uniform(0.6, 1)
        d = V(math.cos(a), r.uniform(0.05, 0.4), math.sin(a)) if flat else V(math.cos(a), math.sin(a), r.uniform(-0.3, 0.3))
        q = size * k * math.sin(math.pi * clamp(0.18 + 0.82 * s / life)) * 0.9
        if q > 0.04:
            S.add(puff(m), V(*at) + d * speed * k * drag + V(0, q * 0.5, 0), size=q)


@functools.lru_cache(16)
def puff(m):
    return Shape("puff", noise=(0.12, 1.5), line=0.0, mask=1).ball(m, (0, 0, 0), 1.0)


def confetti(S, at, t0, n=90, spread=(5, 7, 4), color=("#FFD060", "#5CE0B0", "#FF7A5C", "#8CC8FF", "#CDA4FF"), seed=4, life=3.0):
    s = S.t - t0
    if s < 0 or s > life:
        return
    r = np.random.default_rng(seed)
    d = r.uniform(-1, 1, (n, 3)); d[:, 1] = r.uniform(0.4, 1, n)
    k = (1 - math.exp(-2.6 * s)) / 2.6
    p = V(*at) + d * V(*spread) * 2.2 * k - np.c_[np.zeros(n), np.full(n, 1.5 * s * s), np.zeros(n)]
    p[:, 0] += np.sin(s * 6 + r.random(n) * 9) * 0.2
    w = 0.13 + 0.1 * np.abs(np.sin(s * 9 + r.random(n) * 9))
    for k, c in enumerate(color):
        S.dust(p[k::len(color)], c, w[k::len(color)], 0.15)
