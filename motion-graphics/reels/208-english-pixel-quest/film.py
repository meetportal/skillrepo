"""Round one, round two: a small envelope against the keeper of the inbox."""
import math
import numpy as np
import pixel_cast as C, pixel_places as Q
from pixel_core import *
from pixel_core import word as W

SECONDS = 29.0
PAINT = C.paints()
COLOURS = 0
PI = math.pi
BOSS = V(0, 8.5, -17)
E = lambda t, a, b, how="io": ease(t, a, b, how)

LOOKS = {**Q.LOOKS}
LOOKS["versus-blue"] = {**Q.LOOKS["night"], "sky": dict(bands=["#1B3FA8", "#2358C8", "#3A7CE0", "#2A62D0", "#1C44A8", "#142C80"], low=-0.6, high=0.8, seed=2), "ambient": ("#5C7CF0", 0.42), "key": dict(dir=(0.5, 0.7, 0.6), color="#E8F0FF", power=0.8), "sea": None}
LOOKS["versus-red"] = {**Q.LOOKS["night"], "sky": dict(bands=["#5A0A24", "#8C1230", "#C0203A", "#98142F", "#6A0E2C", "#420A26"], low=-0.6, high=0.8, seed=2), "ambient": ("#B04070", 0.32), "key": dict(dir=(-0.7, 0.6, 0.5), color="#FFC0A0", power=0.66), "sea": None}


def quake(S, t, at, power=5, life=0.45):
    if at <= t < at + life:
        k = power * (1 - (t - at) / life) ** 1.6
        n = int(t * 30)
        S.shake = (S.shake[0] + k * noise(n * 0.9, 1), S.shake[1] + k * noise(n * 0.9, 7))


def held(t, at, stop=0.1):
    """Hit stop: time stands still for a moment after a hit."""
    return t if t < at else at if t < at + stop else t - stop


# ---------------------------------------------------------------- round one
SLAM = 0.40


def hook(S, t, s):
    k = held(t, SLAM, 0.07)
    down = E(k, -0.25, SLAM, "in")
    S.cam = Cam((1.3 - 0.4 * t, 1.1, 13.2 - 1.0 * E(t, 0, 1.2)), (0.1, 5.4, -4), 56, roll=-3)
    Q.arena(S)
    C.boss(S, BOSS + V(0.4, 0.2 - 0.4 * down, 1.0), 0, S.t2, brow=1, look=(0.12, -0.75), jaw=0.75 + 0.25 * down, nod=0.10 * down)
    f = V(-1.5, lerp(7.7, 1.3, down), 2.0)
    C.hand(S, f, turn(0.25, PI - 0.2 + 0.2 * (1 - down), 0), -1, C.FIST, size=1.05)
    C.hand(S, (6.0, 6.6 + 0.3 * math.sin(t * 4), -8), turn(-0.4, 0.15, -0.25), 1, (0.55, 0.6, 0.65, 0.7, 0.4), spread=0.2, size=1.1)
    hop = clamp((k - SLAM) / 0.40)
    pose = C.blend(dict(face="shock", hands=((-0.9, 0.75, 0.3), (0.95, 0.8, 0.3)), pitch=-0.18, feet=((-0.4, 0, 0.2), (0.4, 0, -0.35))),
                   dict(face="shock", hands=((-1.15, 0.5, 0.1), (1.15, 0.6, 0.1)), roll=-0.3, feet=((-0.5, 0.2, -0.2), (0.35, 0.3, 0.3))), hop if hop < 1 else 0.2)
    C.fighter(S, (0.35 + 1.15 * hop, math.sin(hop * PI) * 0.9, 5.0), PI - 0.45, S.t2, pose, bag=True, size=0.94)
    if k >= SLAM:
        up = lambda i: V(0, 0, 6 * (1 - E(t, SLAM + 0.04 + i * 0.012, SLAM + 0.17 + i * 0.012, "hit")))
        C.title(S, "ROUND ONE", "gold", 136, 112, 212, 56, "red", rot=turn(0.12, 0, 0.05), rise=up)
    quake(S, t, SLAM, 8, 0.5)
    Q.smoke(S, (f[0], 0, f[2]), SLAM, 14, 9, "slab", 0.75, 0.75)
    Q.burst(S, (f[0], 0.4, f[2]), SLAM, 50, 16, ("#FFFBD0", "#FFB02E", "#F0483C"), 0.7, seed=1)
    Q.embers(S)
    S.lamp((-2, 3, 7), "#FF8A5A", 0.4, 12)


def versus(S, t, s):
    """First the hero alone with its name, then the keeper pushes in from below and takes most of the picture."""
    S.look = LOOKS["versus-blue"]
    hit = W(4) - 0.03
    slide = E(t, hit - 0.05, hit + 0.12, "hit")
    more = E(t, W(6) - 0.16, W(6) + 0.0, "hit")
    S.cam = Cam((-1.0 + 0.10 * s, 0.9, 4.3 - 0.10 * s), (0.22, lerp(0.10, -0.25, slide) - 0.28 * more, 0), 48, roll=4)
    C.fighter(S, (0, 0, 0), -0.22, S.t2, dict(face="fierce", hands=((-0.72, 0.02, 0.85), (0.85, 0.3, 0.75)), pitch=0.08, lift=0.04 * math.sin(t * 9), look=(0.6, 0.4 - 0.8 * slide)))
    S.add(Q.platform(PAINT, 2.3), (0, 0, -0.6)).add(Q.underside(PAINT, 3.4), (0, 0, -0.6))
    n = np.random.default_rng(8).random((46, 3))
    q = np.stack([(n[:, 0] * 14 + t * (16 + 9 * n[:, 2])) % 14 - 7, (n[:, 1] - 0.35) * 9, -2.5 - 3 * n[:, 2]], 1)
    for j in range(16):
        S.dust(q + V(0.11 * j, 0.033 * j, 0), "#8CC8FF" if j > 5 else "#5C9DF0", 1 + (j > 9), 0.3)
    line = lerp(560, 250, slide) - 126 * more
    red = S.layer(lambda x, y: y > line - (x - 135) * 0.30 + 2.5 * np.sign(np.sin(x * 0.35 + t * 20)))
    red.look = LOOKS["versus-red"]
    red.cam = Cam((2.2 - 0.3 * s, 0.6, 15.6 - 0.5 * s + 2.4 * more), (0.1, lerp(5.6, 0.15, more), 0), 46, roll=4)
    C.boss(red, (0, 0, 0), 0.08, S.t2, brow=1, look=(-0.25, 0.7), jaw=0.3 + 0.35 * more, lid=0.08)
    fly = lambda t0, e: (lambda i: V(e * 10 * (1 - E(t, t0 + i * 0.012, t0 + 0.14 + i * 0.012, "hit")), 0, 0))
    r = turn(0.16, 0, 0.055)
    out = 14 * E(t, hit - 0.08, hit + 0.04, "in")
    if out < 13:
        if t > W(2) - 0.03:
            C.title(S, "YOUR", "cream", 135, 240, 150, 41, "blue", rot=r, rise=lambda i: fly(W(2) - 0.03, -1)(i) - V(out, 0, 0))
        if t > W(3) - 0.05:
            C.title(S, "DOMAIN", "cream", 135, 288, 206, 40, "blue", rot=r, rise=lambda i: fly(W(3) - 0.05, 1)(i) - V(out, 0, 0))
        if t > W(2) - 0.03:
            C.plaque(S, 135, 266, 236, 110, "board", rot=r, rise=(-out, 0, 0))
    if t > hit:
        q = E(t, hit, hit + 0.14, "hit")
        C.title(S, "VS", "amber", lerp(135, 64, more), lerp(238, 122, more), lerp(150, 80, more), lerp(112, 58, more), "red", rot=turn(0.3 * math.sin(t * 2), 0, 0.06 + 0.5 * (1 - q)), rise=lambda i: V(0, 0, 9 * (1 - q)))
    if t > W(6) - 0.05:
        C.title(S, "SPAM", "gold", 135, 243, 164, 41, "red", rot=r, rise=fly(W(6) - 0.05, 1))
    if t > W(7) - 0.05:
        C.title(S, "FILTER", "gold", 135, 288, 206, 39, "red", rot=r, rise=fly(W(7) - 0.05, -1))
    if t > W(6) - 0.05:
        C.plaque(S, 135, 266, 236, 110, rot=r)
    quake(S, t, hit + 0.06, 6, 0.3); quake(S, t, W(6), 3, 0.2)


# ---------------------------------------------------------------- the big move
N = 420
RND = np.random.default_rng(11).random((N, 6))


def paths(n, t, t0, centre, r0=2.0, r1=11.0, h=15.0, speed=5.2):
    """Envelopes that rise out of the bag and turn around the ring."""
    d = RND[:n, 0] * 0.95
    a = np.clip((t - t0 - d) / 0.9, 0, 1)
    a = a * a * (3 - 2 * a)
    ang = RND[:n, 1] * 6.283 + (t - t0) * (speed - 2.2 * RND[:n, 2])
    r = (r0 + (r1 - r0) * RND[:n, 2] ** 0.6) * a
    y = 1.6 + (h * RND[:n, 3]) * a + np.sin(t * 5 + RND[:n, 4] * 9) * 0.4 * a
    p = np.stack([np.cos(ang) * r, y, np.sin(ang) * r], 1) + V(*centre)
    spin = np.stack([ang * -1 + 1.2, 0.5 * np.sin(t * 9 + RND[:n, 5] * 20), 0.6 * np.sin(t * 7 + RND[:n, 4] * 20)], 1)
    return p, spin, a


def letter_dots(text, cell, at, right=V(1, 0, 0), up=V(0, 1, 0)):
    g = text_grid(text)
    ys, xs = np.nonzero(g)
    return V(*at) + (xs - g.shape[1] / 2 + 0.5)[:, None] * cell * right + (g.shape[0] / 2 - ys - 0.5)[:, None] * 0.37 * up


def charge(S, t, s):
    d = E(s, 0, 1.9)
    S.look = {**S.look, "key": dict(dir=(-0.55, 0.8, -0.5), color="#DCE6FF", power=0.72)}
    S.cam = Cam(keys(s, (0, V(-1.5, 0.7, 0.4)), (0.75, V(-1.9, 0.8, -0.6)), (1.9, V(-2.4, 2.0, -4.2))), keys(s, (0, V(0.2, 1.35, 5)), (0.75, V(0.1, 1.8, 5)), (1.9, V(0, 4.4, 5))), 50, roll=lerp(-6, 3, d))
    Q.arena(S, back=False)
    pop = 0.62
    crouch = E(s, 0.1, 0.45)
    go = E(s, pop, pop + 0.14, "hit")
    shake = 0.05 * math.sin(s * 70) * (s < pop) * crouch
    a = dict(face="fierce", hands=((-0.85, -0.55, 0.35), (0.85, -0.55, 0.35)), pitch=0.35, squash=0.9 * crouch, feet=((-0.5, 0, 0.1), (0.5, 0, -0.1)))
    b = dict(face="fierce", hands=((-1.05, 0.95, 0.2), (1.05, 0.95, 0.2)), pitch=-0.22, squash=-0.6 * math.exp(-4 * max(0, s - pop)), feet=((-0.55, 0, 0.15), (0.55, 0, -0.1)), lift=0.05)
    C.fighter(S, (shake, 0, 5), PI + 0.22, S.t2, C.blend(a, b, go), bag=True)
    if s > pop - 0.05:
        p, r, k = paths(330, t, 3.68 + pop - 0.55, (0.2, 0, 6.2), 0.6, 6.5, 13, 6)
        on = k > 0.02
        C.swarm(S, p[on], r[on], size=0.52)
        S.lamp((0, 2.6, 6.8), "#8CC8FF", 0.9, 9)
    Q.burst(S, (0, 1.8, 5.8), 3.68 + pop, 50, 12, ("#FFFFFF", "#8CC8FF", "#4C98FF"), 0.8, size=0.07, seed=4)
    Q.smoke(S, (0, 0, 5), 3.68 + pop, 10, 6, "slab", 0.7, 0.45)
    quake(S, t, 3.68 + pop, 4, 0.4)
    if s < pop:
        r = np.random.default_rng(5).random((40, 3))
        k = 1 - ((s * 2.2 + r[:, 2]) % 1)
        an = r[:, 0] * 6.283
        S.dust(V(0, 1.2, 5) + np.stack([np.cos(an) * 3 * k, (r[:, 1] - 0.2) * 3 * k, np.sin(an) * 3 * k], 1), "#8CC8FF", 0.05, 1)


GO = 6.95


def whole(S, t, s):
    """All envelopes at once: the crowd becomes the words, then leaves as one."""
    ang = lerp(0.42, -0.30, E(s, 0, 1.4))
    c = V(0, 6.2, 0)
    S.look = {**S.look, "fog": dict([("from", 24), ("to", 60), ("color", "#2A1450"), ("most", 0.72)])}
    S.cam = Cam(c + ry(ang) @ V(0, -3.6 + 1.5 * E(s, 0, 1.4), 24.5), c + V(0, 0.6, 0), 50, roll=2 * math.sin(s))
    Q.arena(S, back=False)
    C.boss(S, BOSS + V(0, -4.6 + 0.4 * math.sin(t * 2), 0), 0, S.t2, brow=0.2, look=(0.1, 0.55), jaw=0.2)
    C.fighter(S, (0, 0, 6.5), PI, S.t2, dict(hands=((-1.05, 0.95, 0.2), (1.05, 0.95, 0.2)), pitch=-0.2, lift=0.05 + 0.05 * math.sin(t * 12)), bag=True)
    q = np.concatenate([letter_dots("WHOLE", 0.262, (0, 10.4, 2)), letter_dots("LIST", 0.385, (0, 6.3, 2.0))])
    p, r, k = paths(N, t, 3.2, (0, 0, 3), 2, 10, 14, 5.2)
    n = len(q)
    if n > N:
        q = q[:N]; n = N
    m = np.clip((t - 5.60 - 0.22 * RND[:n, 5]) / 0.40, 0, 1); m = 1 - (1 - m) ** 3
    p[:n] = p[:n] * (1 - m[:, None]) + (q + np.stack([0 * m, 0.05 * np.sin(t * 8 + q[:, 0]), 0 * m], 1)) * m[:, None]
    r[:n] = np.remainder(r[:n] + PI, 2 * PI) - PI
    r[:n] = r[:n] * (1 - m[:, None]) + np.stack([0.10 * np.sin(t * 6 + q[:, 0]), 0 * m, 0 * m], 1) * m[:, None]
    big = np.where(np.arange(n) < len(letter_dots("WHOLE", 1, (0, 0, 0))), 0.262, 0.385) / 1.56 * 1.1
    for i in range(n):
        S.add(C.envelope(PAINT["paper"], True), p[i], turn(*r[i]), lerp(V(0.45, 0.45, 0.45), V(big[i], 0.37 / 1.08 * 1.02, 0.8), m[i]))
    o = p[n:, 2] < 0.5
    C.swarm(S, p[n:][o], r[n:][o], size=0.5)
    S.lamp((2, 8, 13), "#FFF4E0", 0.5 * E(t, 5.8, 6.1), 26)
    Q.embers(S)


def rush(S, t, s):
    """Flying with the crowd towards the keeper, until the palm comes up."""
    k = s / 1.10
    z = lerp(9, -4.2, E(k, 0, 1, "io"))
    S.cam = Cam((2.6 * math.cos(k * 2.6), lerp(5.2, 7.4, k), z), (0, lerp(6.5, 8.6, k), -17), lerp(60, 50, k), roll=lerp(-14, 5, E(k, 0, 1)))
    Q.arena(S)
    see = E(s, 0.35, 0.6)
    C.boss(S, BOSS, 0, S.t2, brow=lerp(0.2, 1, see), look=(0, lerp(0.2, -0.25, see)), jaw=0.2 + 0.3 * see)
    up = E(s, 0.62, 1.02, "hit")
    C.hand(S, keys(up, (0, V(5.5, -2, -11)), (1, V(0.3, 8.0, -9.6))), turn(0, lerp(0.8, 0, up), lerp(-0.7, 0.06, up)), 1, C.PALM, spread=lerp(0, 0.16, up), size=1.5)
    C.hand(S, (-6.5, 5, -12), turn(0.4, 0.1, 0.25), -1, C.REST, size=1.2)
    a = RND[:, 0] * 6.283 + s * 2.4
    lane = (1.9 + 3.6 * RND[:, 1]) * lerp(1, 0.75, k)
    pz = z + 9 - (RND[:, 2] * 24 + 7 * s) % 25
    p = np.stack([np.cos(a) * lane, 6.4 + 0.10 * (z - pz) * 0.4 + np.sin(a) * lane * 0.75, pz], 1)
    on = (p[:, 2] < z - 2.6) & (p[:, 2] > -9.0) & (np.arange(N) % 5 < 3)
    r = np.stack([PI + 0.5 * np.sin(a), 0.9 + 0.3 * np.sin(t * 13 + RND[:, 3] * 9), 0.7 * np.sin(t * 9 + RND[:, 4] * 9)], 1)
    C.swarm(S, p[on], r[on], size=0.62)
    if t > W(17) - 0.04:
        C.title(S, "IN ONE DAY", "red", 135, 168, 212, 56, "ink", rot=turn(-0.1, 0, 0.05), rise=lambda i: V(0, 0, 6 * (1 - E(t, W(17) - 0.04 + i * 0.03, W(17) + 0.08 + i * 0.03, "hit"))))
        C.plaque(S, 135, 170, 234, 76, rot=turn(-0.1, 0, 0.05))
    n = np.random.default_rng(3).random((70, 3))
    sp = np.stack([np.cos(n[:, 0] * 6.283) * (3 + 5 * n[:, 1]), 6.5 + np.sin(n[:, 0] * 6.283) * (3 + 5 * n[:, 1]), z - 1 - (n[:, 2] * 22 + s * 30) % 22], 1)
    for j in range(5):
        S.dust(sp + V(0, 0, 0.22 * j), "#B8CCFF", 1, 0.5)


HIT = 8.06


def blocked(S, t, s):
    k = held(t, HIT, 0.10) - HIT
    S.cam = Cam((-1.2 - 0.25 * s, 6.2, 5.0 + 1.2 * E(s, 0.1, 1.4)), (0.0, 7.55, -6), 52, roll=-4)
    S.look = {**S.look, "key": dict(dir=(0.45, 0.75, 0.55), color="#C8D4FF", power=0.72)}
    Q.arena(S, back=False, rocks=False)
    C.boss(S, BOSS + V(0, 1.6, 0), 0, S.t2, brow=1, look=(0.0, -0.3), jaw=0.1)
    push = 1.0 * spring(t, HIT, 4, 7)
    C.hand(S, (0.0, 9.1, -6.5 + push), turn(0.05, 0.0, 0.06), 1, C.PALM, spread=0.17, size=2.0, glow="eye", heat=0)
    r = np.random.default_rng(6)
    n = 260
    d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    d[:, 2] = np.abs(d[:, 2]) * 0.9 + 0.12
    v = r.uniform(7, 30, n)[:, None]
    q = (1 - math.exp(-2.4 * k)) / 2.4
    p = V(0, 8.4, -5.0) + d * v * q - np.c_[np.zeros(n), np.full(n, 6.0 * k * k), np.zeros(n)] + r.uniform(-1, 1, (n, 3)) * V(2.2, 2.6, 0.2)
    a = np.stack([r.uniform(-3, 3, n) + k * r.uniform(-9, 9, n), r.uniform(-1, 1, n) + k * r.uniform(-9, 9, n), r.uniform(-3, 3, n) + k * r.uniform(-7, 7, n)], 1)
    on = p[:, 2] < S.cam.eye[2] - 1.5
    C.swarm(S, p[on], a[on], size=0.62)
    if t >= W(20) - 0.07:
        z = lambda i: V(0, 0, 9 * (1 - E(t, W(20) - 0.07 + i * 0.004, W(20) + 0.03 + i * 0.004, "hit")))
        C.title(S, "BLOCKED", "red", 135, 232, 214, 74, "ink", 0.5, turn(-0.10, 0, 0.05), rise=z)
        C.plaque(S, 135, 233, 236, 96, rot=turn(-0.10, 0, 0.05))
    quake(S, t, HIT, 7, 0.3); quake(S, t, W(20) + 0.03, 9, 0.4)
    Q.burst(S, (0, 8.4, -4.6), HIT, 70, 26, ("#FFFFFF", "#FFE070", "#FF7A2C"), 0.6, seed=8, g=5, up=0.2)
    S.lamp((0, 8, -1), "#FFC890", 0.7 * math.exp(-5 * k) + 0.25, 14)
    if HIT <= t < HIT + 0.067:
        S.tune = dict(flash=0.15, flash_color="#FFE9C0")


# ---------------------------------------------------------------- the fall
CUT_EYE = 9.26


def counter(S, t, s):
    """The eye turns to us, then the fist."""
    z = E(s, 0, 0.5)
    S.cam = Cam(BOSS + V(-1.4 + 1.4 * z, 0.2, lerp(12.0, 10.4, z)), BOSS + V(0, 0.45, 1), 46, roll=lerp(9, 0, z))
    S.look = {**S.look, "ambient": ("#8A48A0", 0.28), "key": dict(dir=(0.6, 0.75, 0.4), color="#C8D4FF", power=0.66)}
    turnto = E(s, 0.10, 0.22, "hit")
    C.boss(S, BOSS, 0, S.t2, brow=lerp(0.4, 1, E(s, 0.05, 0.3)), look=(lerp(-0.95, 0, turnto), lerp(-0.6, 0.0, turnto)), jaw=lerp(0.1, 0.9, E(s, 0.18, 0.36, "back")), nod=0.05, body=True, blink=float(0.0 < s < 0.07))
    S.lamp(BOSS + V(0, -1, 6), "#FF5A3C", 0.34, 9)
    quake(S, t, 9.42, 2.5, 0.3)


PUNCH, KO = 9.74, 10.02


def punch(S, t, s):
    """From the side: the fist crosses the ring and the hero leaves it."""
    k = held(t, KO, 0.12)
    after = max(0.0, k - KO)
    S.cam = Cam((-4.6 - 1.2 * E(t, KO, KO + 0.5), 1.7, 17.6), (-5.0 - 1.6 * E(t, KO + 0.1, KO + 0.5), 2.9, 0), 47, roll=3)
    Q.arena(S, back=False)
    C.boss(S, BOSS + V(3.2, -1.5, 0), -0.35, S.t2, brow=1, look=(-0.6, -0.5), jaw=1.0, tilt=0.06)
    go = E(k, PUNCH - 0.02, KO, "lin") ** 1.5
    x = lerp(2.5, -4.15, go) - 0.9 * (1 - math.exp(-9 * after))
    C.hand(S, (x, 1.95, 5.6), rz(PI / 2) @ ry(0.5), 1, C.FIST, size=1.0)
    hit = t >= KO
    hx, hy = -5.9 - 17 * after, 13 * after - 14 * after * after
    sq = V(0.62, 1.22, 1.1) if hit and after < 0.03 else V(1, 1, 1)
    C.fighter(S, (hx, max(hy, -6), 5.6), 0.82 - 0.9 * E(after, 0.03, 0.1), S.t2, dict(face="hurt" if hit else "shock", roll=1.1 * hit + 9 * after, hands=((-1.0, 0.6, 0.35), (1.0, 0.7, 0.35)), feet=((-0.42, 0.1 * hit, 0.2), (0.42, 0.3 * hit, -0.2)), pitch=-0.15), size=sq * 0.95)
    Q.burst(S, (-4.95, 2.2, 6.2), KO, 70, 20, ("#FFFFFF", "#FFE070", "#FF7A2C"), 0.6, seed=5, up=0.1, size=0.14)
    if hit and after < 0.03:
        st = Shape("star", line=1.0)
        for i in range(8):
            q = rz(i * PI / 4 + 0.2) @ V(0, 1, 0)
            st.cone(PAINT["gold-glow" if i % 2 else "cream-glow"], q * 1.1, 1.1 if i % 2 else 0.8, 0.42, 0.02, rz(i * PI / 4 + 0.2))
        S.add(st, (-5.0, 2.1, 5.0))
    n = np.random.default_rng(3).random((40, 3))
    for j in range(14):
        S.dust(np.stack([x + 2.5 + 9 * n[:, 0] + 0.22 * j, 0.3 + 3.6 * n[:, 1], 3.5 + 4 * n[:, 2]], 1), "#C8D4FF", 1, 0.5)
    quake(S, t, KO, 9, 0.45)


FALL, SPLASH = 10.36, 11.17


def fall(S, t, s):
    """Down with the hero: the ring stays above, the sea comes closer."""
    k = (t - FALL) / (SPLASH - FALL)
    y = lerp(34, 1.5, k ** 1.45)
    S.look = {**S.look, "fog": dict([("from", 30), ("to", 120), ("color", "#5E1238"), ("most", 0.6)]), "key": dict(dir=(0.25, 0.95, 0.35), color="#FFD8C0", power=0.50)}
    S.cam = Cam((0.9 * math.sin(k * 3), y + lerp(6.2, 9.0, k), 2.0 + 0.6 * k), (0, y - 14, -0.35), 58, roll=lerp(-26, 14, E(k, 0, 1)))
    spin = k * 5.2
    C.fighter(S, (0.6 - 0.9 * k, y, 0.6 - 0.8 * k), 0, S.t2, dict(face="shock", hands=((-1.2, 0.35 + 0.2 * math.sin(t * 31), 0.4), (1.2, 0.4 - 0.2 * math.sin(t * 31), 0.4)), feet=((-0.5, 0.2, 0.4 + 0.3 * math.sin(t * 27)), (0.5, 0.2, 0.4 - 0.3 * math.sin(t * 27))), pitch=-PI / 2 + 0.25, twist=0, roll=0.9 * math.sin(spin), wind=(0.2, -0.2, 1)), bag=False)
    r = np.random.default_rng(12)
    for i in range(16):
        a = i * 2.39
        R = 6.6 + 5.5 * r.random()
        h = r.uniform(5, 38)
        S.add(Q.rock(PAINT, 3 + i % 5), (math.cos(a) * R + (4.5 * np.sign(math.cos(a)) if math.sin(a) > 0 else 0), h, math.sin(a) * R + (3.5 if math.sin(a) > 0 else 0)), turn(a * 2, 0.2, 0.1), 0.55 + 0.8 * r.random())
    big, face = lerp(0.42, 0.185, E(k, 0.35, 1)), ry(math.radians(lerp(-26, 14, E(k, 0, 1))) * 0.9)
    mid = V(0, 0.15, lerp(1.0, 0.75, k))
    C.letters(S, "SPAM", "amber-glow", mid, big, 0.4, face @ rx(-PI / 2), 1.45, key="SPAM", side="red", line=1)
    S.add(Shape("raft", line=1.0).box(PAINT["ink"], (0, 0, 0), (1, 0.2, 1), 0.1), mid - V(0, 0.25, 0), face, V(big * 18.5, 1, big * 10))
    p, a = V(0, y, 0) + (r.random((26, 3)) - 0.5) * V(9, 14, 9), r.uniform(-3, 3, (26, 3)) + t * 5
    w = np.hypot(p[:, 0], p[:, 2])
    p[:, [0, 2]] *= np.where(w < 3.4, 3.4 / np.maximum(w, 0.1), 1)[:, None]
    C.swarm(S, p, a, size=0.55)
    n = r.random((90, 3))
    q = np.stack([(n[:, 0] - 0.5) * 16, y + 4 - (n[:, 1] * 30 - s * 20) % 30, (n[:, 2] - 0.5) * 20], 1)
    for j in range(6):
        S.dust(q + V(0, 0.3 * j, 0), "#FF9A7A", 1, 0.6)
    S.lamp((0, 3, 0), "#FF5A4A", 0.8, 22)


def drops(S, at, t0, n, speed, up, seed, size=0.2, life=1.3):
    """Thick drops that fly up and fall back."""
    s = S.t - t0
    if not 0 <= s < life:
        return
    r = np.random.default_rng(seed)
    m = S.paint["tar"]
    a, q = r.random(n) * 6.283, r.random(n)
    p = V(*at) + np.stack([np.cos(a) * speed * q * s, up * (0.45 + 0.55 * r.random(n)) * s - 9.5 * s * s, np.sin(a) * speed * q * s * 0.6], 1)
    e = Q.puff(m)
    for i in range(n):
        if p[i, 1] > at[1] - 0.2:
            S.add(e, p[i], along(V(math.cos(a[i]) * speed * q[i], up - 19 * s, 0.01)), V(0.8, 1.3, 0.8) * size * (0.5 + r.random()), mask=7)


def spam(S, t, s):
    S.cam = Cam((-0.7 + 0.6 * s, 1.5 + 0.5 * s, 13.0 - 0.9 * E(s, 0, 1.2)), (0, 3.7, 0), 50, roll=-3 + 2 * s)
    tilt = (-0.06, 0.05, -0.03, 0.07)
    up = lambda i: V(0, -7.6 * (1 - E(t, SPLASH + i * 0.03, SPLASH + 0.24 + i * 0.03, "back")) + 0.06 * math.sin(t * 5 + i), 0)
    C.letters(S, "SPAM", "red", (0, 4.2, 0), 0.146, 0.6, tall=2.2, key="SPAM", side="ink", rise=up, turns=lambda i: rz(tilt[i]))
    m = PAINT["tar"]
    for j, x in enumerate((-2.0, -0.7, 0.57, 1.94)):
        d = Shape("drips", noise=(0.05, 1.6), seed=3 + j)
        d.cap(m, (-0.46, 1.86, 0.1), (0.46, 1.86, 0.1), 0.15, op=0)
        for i in range(3):
            L = 0.18 + 0.4 * abs(noise(i * 1.7 + j * 3, 4)) + 0.35 * s * abs(noise(i * 2.3 + j, 8))
            d.cap(m, ((i - 1) * 0.42, 1.82, 0.6), ((i - 1) * 0.42, 1.7 - L, 0.68), 0.09, 0.14, op=1, k=0.18)
        S.add(d, V(x, 4.2, 0) + up(j), rz(tilt[j]))
    j = t - SPLASH - 0.18
    y = -1.6 + (E(j, 0, 0.3, "back") * 0.95 if j > 0 else 0) + 0.07 * math.sin(t * 5)
    C.fighter(S, (0.9, y, 4.2), 0.12, S.t2, dict(face="hurt", hands=((-1.05, 0.2 + 0.25 * math.sin(t * 15), 0.4), (1.05, 0.3 - 0.25 * math.sin(t * 15), 0.4)), roll=0.14 * math.sin(t * 6)), size=0.9)
    drops(S, (1.0, 0, 3.6), SPLASH, 30, 8, 7.5, 5, 0.14)
    drops(S, (0, 0, -1.6), SPLASH + 0.08, 36, 10, 11, 6, 0.17)
    quake(S, t, SPLASH, 8, 0.4)
    S.lamp((0, 1.5, 6), "#FF8A6A", 0.5, 14)
    Q.embers(S, 30, ((-8, 0, -8), (8, 10, 6)))


def invoices(S, t, s):
    """The invoices follow, one by one, the last one close to us."""
    S.cam = Cam((0.7 - 0.3 * s, 2.1 - 0.35 * E(s, 1.2, 2.5), 7.0 - 0.35 * s), (0.10, 0.85 - 0.1 * E(s, 1.3, 2.5), 0), 50, roll=2.5 - s)
    I = C.invoice(PAINT["invoice"], 0, PAINT["cream"])
    down = E(t, W(28), W(31) + 0.25, "io")
    C.fighter(S, (1.25, -0.72 + 0.05 * math.sin(t * 4) - 0.25 * down, -1.9), -0.35, S.t2, dict(face="shock", look=(-0.9, -0.5), hands=((-1.25, 0.05 + 0.12 * math.sin(t * 9), 0.7), (1.0, -0.1, 0.4)), roll=0.1, blink=float(2.1 < s < 2.2)))
    fallin = E(t, 12.02, 12.42, "in")
    bob = 0.05 * math.sin(t * 5)
    S.add(I, (-0.16, lerp(4.5, 1.12, fallin) + bob - 2.0 * down, 2.1), turn(0.22, -0.12 - 0.2 * down, 0.10 + 0.22 * down - 0.12 * math.sin(t * 2.3)), V(0.66, 0.66, 0.66), key="INVOICE")
    drops(S, (-0.38, 0, 2.1), 12.42, 26, 4, 6, 21, 0.13)
    for i, (x, z, r, a) in enumerate(((-3.2, -3.0, 0.8, 0.5), (3.4, -4.4, 0.9, -0.4), (0.2, -5.6, 0.8, 0.2), (-1.7, -8, 0.8, -0.3), (4.3, -9, 0.8, 0.4))):
        q = E(t, 12.0 + i * 0.13, 12.4 + i * 0.13, "in")
        S.add(I, (x, lerp(9, 0.75, q) - 2.4 * E(t, 13.0 + i * 0.12, 14.3 + i * 0.1), z), turn(a, -0.2, a * 0.8 + 0.1 * math.sin(t * 2 + i)), r)
    r = np.random.default_rng(2).random((14, 4))
    for i in range(14):
        c = (s * (0.7 + 0.5 * r[i, 2]) + r[i, 3]) % 1
        q = 0.09 + 0.2 * r[i, 0] * c
        S.add(Q.puff(PAINT["tar"]), (-3.4 + 3.2 * r[i, 1], -0.05 + 0.1 * c, 3 - 8 * r[i, 0]), size=q * (c < 0.93), mask=7) if c < 0.93 else None
    S.lamp((-2, 3.5, 5), "#FF9A7A", 0.55 - 0.3 * down, 14)
    dark = E(t, 13.9, 14.5)
    S.tune = dict(ambient=("#C03060", 0.36 - 0.2 * dark), key=dict(dir=(-0.5, 0.75, 0.55), color="#FFB0A0", power=0.62 - 0.4 * dark))


# ---------------------------------------------------------------- round two
R2 = 14.56
SPOT = [(-1.9, 0, 0.8), (0.0, 0, 2.6), (1.9, 0, 0.8)]
CREW = ["teal", "amber", "violet"]


def sunrise(t, a, b):
    k = E(t, a, b)
    d = LOOKS["dawn"]
    return dict(key=dict(dir=keys(k, (0, V(-0.9, 0.12, 0.3)), (1, V(*d["key"]["dir"]))), color="#FFE2A8", power=lerp(0.55, d["key"]["power"], k)), ambient=("#8E8CF0", lerp(0.30, 0.42, k)))


def second(S, t, s):
    """Morning. The words stand on the ring like stones, the camera comes round them."""
    k = E(s, -0.35, 1.15)
    a = lerp(0.62, 0.06, k)
    S.cam = Cam(ry(a) @ V(0, lerp(1.2, 3.4, k), lerp(14.5, 16.5, k)), (0, lerp(3.8, 3.9, k), 0), 50, roll=lerp(5, -1, k))
    S.look = {**S.look, "tune": 1, **sunrise(t, R2 - 0.2, R2 + 0.9)}
    Q.arena(S)
    C.boss(S, BOSS + V(0, 0, 0), 0, S.t2, brow=0.35, look=(0, -0.4), lid=0.35)
    dr = lambda o: (lambda i: 6.5 * (1 - E(t, o - 0.17 + i * 0.03, o + 0.02 + i * 0.03, "in")))
    C.letters(S, "ROUND", "gold", (0, 7.0, 0.5), cell_for("ROUND", 208, 16.2, 50), 0.5, tall=1.5, key="ROUND", side="amber", drop=dr(W(32)))
    if t > W(33) - 0.17:
        C.letters(S, "TWO", "gold", (0, 3.42, 0.9), cell_for("TWO", 196, 15.8, 50), 0.6, tall=1.3, key="TWO", side="amber", drop=lambda i: -5.5 * (1 - E(t, W(33) - 0.15 + i * 0.03, W(33) + 0.05 + i * 0.03, "back")))
    quake(S, t, W(32) + 0.03, 3, 0.25); quake(S, t, W(33) + 0.03, 5, 0.3)
    Q.smoke(S, (0, 0, 0.9), W(33) + 0.03, 14, 9, "cream", 0.7, 0.6)
    birds(S, t)


def birds(S, t, at=(0, 16, -26), n=7, seed=3):
    r = np.random.default_rng(seed).random((n, 3))
    m = PAINT["cream"]
    for i in range(n):
        s = Shape("bird", line=0.0)
        f = 0.55 * math.sin(S.t2 * 13 + i * 2)
        for e in (-1, 1):
            s.cap(m, (0, 0, 0), (e * 0.7, f, 0.1), 0.12, 0.05)
        S.add(s, V(*at) + V((r[i, 0] - 0.5) * 24 + t * 1.5 - 24, (r[i, 1] - 0.5) * 7 + math.sin(t + i) * 0.5, (r[i, 2] - 0.5) * 10))


def drop_in(t, at, h=9.0):
    """Height and squash of someone who lands at time `at`."""
    if t < at:
        return h * (1 - ((t - (at - 0.3)) / 0.3) ** 2) if t > at - 0.3 else 99, -0.7
    return 0.0, 1.0 * math.exp(-9 * (t - at)) * math.cos((t - at) * 16)


def crew(S, t, s):
    """Three jump in from the sides, under the words, in front of the open sky."""
    S.cam = Cam((-0.9 + 0.8 * s, 0.7, 13.2), (0, 2.95, 0), 49, roll=lerp(-3, 1, E(s, 0, 1.2)))
    S.tune = dict(sky_yaw=0.45 + 0.03 * s)
    Q.arena(S, back=False)
    land = (W(34) + 0.10, W(34) + 0.42, W(35) + 0.10)
    side = (V(-5, 0, 1), V(1.6, 0, 3.2), V(5, 0, 1))
    for i, (p, c) in enumerate(zip(SPOT, CREW)):
        h = clamp((t - land[i] + 0.34) / 0.34)
        if h > 0:
            q = math.exp(-9 * max(0, t - land[i])) * math.cos((t - land[i]) * 16) if h >= 1 else -0.5 * math.sin(PI * h)
            up = clamp((t - land[i]) / 0.18)
            a = dict(face="fierce", hands=((-1.0, 0.9, 0.0), (1.0, 0.9, 0.0)), feet=((-0.35, 0.25, 0.1), (0.35, 0.1, -0.2)), squash=q, wind=(0.3, 0.9, -0.4))
            b = dict(face="fierce", hands=((-0.8, -0.05, 0.62), (0.75, 0.2, 0.7)), feet=((-0.42, 0, 0.18), (0.42, 0, -0.12)), squash=q + 0.07 * math.sin(t * 8 + i), look=(0.1, 0.2))
            C.fighter(S, V(*p) + side[i] * (1 - h) + V(0, 0.9 * math.sin(PI * h), 0), 0.22 - 0.2 * i, S.t2, C.blend(a, b, up), c, seed=i, size=0.9)
        Q.smoke(S, V(*p), land[i], 9, 5, "cream", 0.55, 0.38, i)
        Q.burst(S, V(*p) + V(0, 0.2, 0), land[i], 16, 8, ("#FFFFFF", "#FFE9A8"), 0.4, seed=i, size=0.09)
        quake(S, t, land[i], 2.5, 0.18)
    dr = lambda o: (lambda i: V(0, 5 * (1 - E(t, o - 0.10 + i * 0.015, o + 0.04 + i * 0.015, "in")), 0))
    C.letters(S, "SEPARATE", "cream", (0, 7.05, -2.0), cell_for("SEPARATE", 212, 15.2, 49), 0.4, tall=1.8, key="SEPARATE", side="blue", rise=dr(W(34)))
    if t > W(35) - 0.1:
        C.letters(S, "DOMAINS", "cream", (0, 4.72, -1.6), cell_for("DOMAINS", 208, 14.8, 49), 0.4, tall=1.6, key="DOMAINS", side="blue", rise=lambda i: V(11 * (1 - E(t, W(35) - 0.1 + i * 0.012, W(35) + 0.06 + i * 0.012, "hit")), 0, 0))
    q = E(t, W(36) - 0.05, W(36) + 0.14, "back")
    if q > 0.02:
        S.add(ribbon("FOR COLD EMAIL"), (0, 2.92, -0.6), None, V(max(0.05, q), 1, 1) * 0.72, key="FOR COLD EMAIL")


def safe(S, t, s):
    """The main domain sits this one out, high up, with the invoices."""
    k = E(s, -0.3, 0.8)
    S.cam = Cam((lerp(5.6, 2.2, k), lerp(8.2, 9.3, k), lerp(5.0, 6.6, k)), (3.35, 6.15, -6.5), 42, roll=lerp(4, 0, k))
    Q.arena(S)
    C.boss(S, BOSS, 0, S.t2, brow=0.3, look=(0.5, -0.1), lid=0.3)
    tower(S, (3.4, 0, -6.5), t)


def tower(S, at, t):
    """A tall pillar with a cushion: here the main domain sits this one out."""
    s = Shape("tower", noise=(0.05, 1.0), seed=4)
    P = PAINT
    s.cyl(P["stone"], (0, 3.4, 0), 1.25, 3.4, 0.06).cyl(P["brass"], (0, 1.2, 0), 1.35, 0.12, 0.04).cyl(P["brass"], (0, 6.5, 0), 1.5, 0.14, 0.05).cyl(P["stone"], (0, 6.8, 0), 2.1, 0.24, 0.08)
    s.ball(P["blue-cloth"], (0, 7.2, 0), (1.35, 0.32, 1.1))
    S.add(s, at)
    C.fighter(S, V(*at) + V(0, 7.15, 0.1), -0.1, S.t2, dict(face="happy", squash=0.15, hands=((-0.95, -0.35, 0.35), (0.9, 0.45 + 0.12 * math.sin(S.t2 * 9), 0.45)), feet=((-0.36, 0.1, 0.75), (0.36, 0.1, 0.75)), lift=-0.25, roll=0.04 * math.sin(t * 4)), "main", crown=True)
    I = C.invoice(P["invoice"], 0, P["cream"])
    for i in range(3):
        S.add(I, V(*at) + V(-1.5, 8.05 + 0.03 * i, 0.35 - i * 0.16), turn(0.35, -0.12, 0.08 - i * 0.12), 0.72)
    c = Shape("cup").cyl(P["cream"], (0, 0, 0), 0.2, 0.2, 0.04).ring(P["cream"], (0.24, 0, 0), 0.11, 0.04, rx(PI / 2))
    b = Shape("sign", line=1.0).box(P["wood"], (0, 0, 0), (1.62, 0.62, 0.12), 0.05).word(P["cream"], "SAFE", (0, 0.0, 0.13), 0.092, 0.05, tall=1.2)
    S.add(b, V(*at) + V(0, 5.6, 1.45), rx(-0.06), key="SAFE")


def moves(S, t, s):
    """One at a time, a day each. The keeper's eye only follows."""
    T0, D = 18.12, 0.78
    k = (t - T0) / D
    n = int(k); f = k - n
    x0 = -6.4 + 4.0 * k
    S.cam = Cam((-1.3 + 0.8 * k, 3.0, 17.8), (-0.2 + 0.15 * k, 5.6, -4), 48, roll=0)
    a = -2.0 + 1.35 * k
    day = 0.5 + 0.5 * math.sin(k * 6.283 - 1.2)
    S.tune = dict(key=dict(dir=V(-0.75 + 1.5 * f, 0.68, 0.42), color="#FFF2D0" if 0.2 < f < 0.8 else "#FFD9A0", power=0.86), sky_yaw=0.5 - 0.30 * k)
    Q.arena(S, back=False, rocks=True)
    C.boss(S, V(0.0, 5.2, -13), 0.05 - 0.05 * k, S.t2, brow=0.6 - 0.22 * math.floor(clamp(k + 0.2, 0, 3)), look=(lerp(-0.7, 0.6, clamp(k / 3)), -0.55 + 0.5 * max(0, math.sin((k - 0.35) * 6.283))), lid=lerp(0.25, 0.1, E(k, 0, 3)))
    xs = [-2.62 + 1.75 * i for i in range(4)]
    for i, x in enumerate(xs):
        s2 = stone(i % 2)
        press = 0.12 * math.exp(-6 * max(0, k - i + 0.2)) if k > i - 0.2 else 0
        lit = i <= k + 0.2
        S.add(s2, (x, 0.45 - press, 5.2))
        S.add(cap_tile(), (x, 1.02 - press, 5.2), mat="green-glow" if lit else None)
    i, g = min(3, math.floor(k)), k - math.floor(k)
    h = clamp((g - 0.35) / 0.45) if i < 3 else 0
    y = 1.12 + 1.5 * math.sin(PI * h)
    sq = 0.55 * math.exp(-9 * max(0, g - 0.8)) * (g > 0.8) + 0.5 * E(g, 0.12, 0.33) * (g < 0.35) - 0.45 * math.sin(PI * h)
    C.fighter(S, (xs[0] + 1.75 * min(3, i + h * h * (3 - 2 * h)), y, 5.2), 0.5, S.t2, dict(face="happy" if 0.1 < h < 0.9 else "calm", squash=sq, hands=((-0.95, -0.2 + 0.9 * math.sin(PI * h), 0.35), (0.95, -0.1 + 0.9 * math.sin(PI * h), 0.35)), feet=((-0.34, 0, 0.3 * math.sin(PI * h)), (0.34, 0, -0.3 * math.sin(PI * h)))), "teal", size=0.84)
    for j in range(4):                       # every landing sends one letter over the keeper's shoulder
        q = (k - (j - 0.2)) / 1.25
        if 0 < q < 1:
            C.swarm(S, [V(xs[j], 2.6, 5.0) * (1 - q) + V(5.5, 9.0, -30) * q + V(0, 4.2 * math.sin(PI * q), 0)], [(0.4 + 5 * q, 0.2, 0.3 * math.sin(q * 9))], "gold", size=0.68)
    if t > W(39) - 0.05:
        o = W(39)
        C.title(S, "SMALL MOVES", "cream", 135, 104, 214, 54, "green", rot=turn(0.12 - 0.08 * k), rise=lambda i: V(0, 5 * (1 - E(t, o - 0.05 + i * 0.03, o + 0.14 + i * 0.03, "back")), 0))
    if t > W(41) - 0.05:
        o = W(41)
        C.title(S, "EVERY DAY", "gold", 135, 168, 212, 54, "amber", rot=turn(0.12 - 0.08 * k), rise=lambda i: V(-9 * (1 - E(t, o - 0.05 + (8 - i) * 0.008, o + 0.10 + (8 - i) * 0.008, "hit")), 0, 0))


import functools


@functools.lru_cache(4)
def stone(i):
    return Shape("step", noise=(0.05, 1.1), seed=i).box(PAINT["stone"], (0, 0, 0), (0.76, 0.5, 0.8), 0.1)


@functools.lru_cache(4)
def cap_tile():
    return Shape("tile").box(PAINT["brass"], (0, 0, 0), (0.64, 0.08, 0.66), 0.05)


def opens(S, t, s):
    """The hand comes down, turns over and becomes a step. The gate opens."""
    calm = 21.18
    k = E(s, 0, 2.2)
    S.cam = Cam((lerp(-2.6, -1.0, k), lerp(1.5, 4.2, k), lerp(12.0, 9.5, k)), (lerp(0.0, 0.0, k), lerp(5.0, 8.6, k), -14), lerp(54, 50, k), roll=lerp(-4, 0, k))
    g = E(t, 21.55, 22.5)
    Q.arena(S, gate_open=g, gate_lit=1.0 if t > 21.75 else 0.0, green=t > calm)
    side = E(t, 21.45, 22.25)
    C.boss(S, BOSS + V(-5.4 * side, 0.4 * side, 1), 0.34 * side, S.t2, mood=float(t > calm), brow=lerp(0.6, -0.1, E(t, calm, calm + 0.2)), look=(lerp(0, 0.55, side), -0.65), lid=lerp(0.1, 0.22, side), blink=float(abs(t - calm) < 0.07))
    d = E(t, 20.60, 20.86, "out"); o = E(t, 21.26, 21.56)
    up = E(t, 21.95, 22.95)
    p = keys(d, (0, V(4.5, 10.5, -5)), (1, V(1.6, 4.0, -3.4)), how="lin") + V(-0.6, -3.0, 1.3) * o + V(0, 3.0, -4.5) * up
    C.hand(S, p, turn(lerp(0, 2.75, o), lerp(0.15, -PI / 2 + 0.1, o), lerp(-0.2, 0.0, o)), 1, tuple(lerp(np.array(C.PALM), np.array((0.12, 0.1, 0.1, 0.14, 0.1)), o)), spread=0.12, size=1.35, glow="green-glow" if t > calm else "eye")
    j = clamp((t - 21.56) / 0.36)
    a = V(-1.0, 0, 3.4); b = p + V(0, 0.85, 0.4)
    at = lerp(a, b, j * j * (3 - 2 * j)) + V(0, 1.9 * math.sin(PI * j), 0)
    leap = clamp((t - 22.42) / 0.44)
    if leap > 0:
        at = lerp(b, V(0, 1.2, -32.5), leap) + V(0, 4.6 * math.sin(PI * leap), 0)
    brace = 1 - E(t, 21.2, 21.45)
    sq = 0.7 * brace * E(t, 20.7, 20.9) - 0.4 * math.sin(PI * j) - 0.4 * math.sin(PI * leap) + 0.6 * spring(t, 21.92, 3, 9)
    C.fighter(S, at, PI - 0.15, S.t2, dict(face="calm", squash=sq, hands=((-0.95, -0.1 + 0.8 * brace, 0.5), (0.95, -0.1 + 0.8 * brace, 0.5)), pitch=-0.1 * brace, feet=((-0.36, 0, 0.1), (0.36, 0, -0.1))), "amber")
    for i, c in ((0, "teal"), (2, "violet")):
        C.fighter(S, (-4.3 + 4.0 * i, 0, 4.2 + 0.4 * i), PI + 0.3 - 0.3 * i, S.t2 + i, dict(face="calm", squash=0.12 * math.sin(t * 6 + i), hands=((-0.95, -0.1, 0.4), (0.95, -0.1 + 0.9 * E(t, 22.1, 22.3), 0.4))), c, seed=i)
    if g > 0.05:
        r = np.random.default_rng(3).random((60, 3))
        q = V(-4, 0, -33) + r * V(8, 14, 0.1); q[:, 2] += (r[:, 2] * 30 + t * 12) % 30
        S.dust(q, "#FFF0B0", 0.12, 1)
    birds(S, t, (6, 24, -40))


def reply(S, t, s):
    """An answer comes out of the light."""
    got = W(49) - 0.02
    fly = E(t, 22.95, got, "in")
    k = E(s, 0, 1.4)
    S.cam = Cam((-0.9 + 0.5 * k, 1.05, 7.6 - 0.4 * k), (0.05, 2.75, 0), 49, roll=lerp(3, -2, k))
    S.tune = dict(key=dict(dir=(-0.5, 0.7, 0.55), color="#FFF0C8", power=0.88))
    Q.arena(S, back=False, green=True)
    p = keys(fly, (0, V(3.4, 6.5, -9)), (1, V(0, 2.55, 0.28)), how="lin") + V(0, 1.1 * math.sin(PI * fly), 0)
    hug = E(t, got, got + 0.18, "back")
    a = dict(face="shock", look=(0.5, 0.9), hands=((-0.9, 0.7, 0.45), (0.9, 0.7, 0.45)), feet=((-0.4, 0, 0.1), (0.4, 0, -0.1)))
    b = dict(face="happy", hands=((-0.72, 1.02, 0.42), (0.72, 1.02, 0.42)), feet=((-0.42, 0, 0.1), (0.42, 0, 0)), lift=0.32 * abs(math.sin((t - got) * 8.5)) * (t > got), squash=-0.2 * abs(math.sin((t - got) * 8.5)))
    q = C.blend(a, b, hug if hug < 1 else 1.0)
    q["lift"] = b["lift"] if t > got else 0
    C.fighter(S, (0, 0, 0), 0.0, S.t2, q, "amber")
    s2 = Shape("reply").box(PAINT["paper"], (0, 0, 0), (0.78, 0.54, 0.09), 0.05).ball(PAINT["green"], (0, -0.02, 0.1), (0.2, 0.2, 0.06))
    S.add(s2, p + V(0, float(q["lift"]), 0), turn(5.5 * (1 - fly), 0.0, 0.2 * (1 - fly) + 0.05 * math.sin(t * 9)), 1.12)
    for i, c in ((0, "teal"), (2, "violet")):
        j = abs(math.sin((t - got) * 7 + i)) if t > got else 0
        C.fighter(S, (-2.6 + 2.6 * i, 0.9 * j, -3.4), 0.2 - 0.2 * i, S.t2, dict(face="happy" if t > got else "shock", squash=-0.4 * j, hands=((-1.0, 0.9 * (t > got), 0.2), (1.0, 0.9 * (t > got), 0.2))), c, seed=i)
    if t > got:
        o = got
        C.letters(S, "REPLY!", "green", (0.05, 4.93, -1.2), cell_for("REPLY!", 206, 8.6, 49), 0.25, tall=1.85, key="REPLY!", side="ink", rise=lambda i: V(0, -2.6 * (1 - E(t, o + i * 0.025, o + 0.2 + i * 0.025, "back")) + 0.05 * math.sin(t * 9 - i), 0))
    Q.burst(S, (0, 2.6, 0.5), got, 50, 8, ("#FFFFFF", "#FFE070", "#7CFF9A"), 0.7, size=0.06, seed=3, g=4)
    Q.confetti(S, (0, 2.5, -2), got + 0.05, 110, (4, 4.5, 2))
    S.lamp(p + V(0, 0.4, 1.6), "#FFF0B0", 0.45, 5)


# ---------------------------------------------------------------- the offer, held up by the keeper itself
CTA = 24.28


def offer(S, t, s):
    k = E(s, 0, 4.7)
    up = E(s, 0, 1.7)
    S.cam = Cam((lerp(-3.8, -2.2, up) + 5.0 * E(s, 1.0, 4.7), lerp(1.1, 4.0, up) + 0.5 * k, 19.8), (0, lerp(5.6, 4.75, up), 0), 47, roll=lerp(-4, 0, up))
    S.tune = dict(sky_yaw=0.12 + 0.02 * k)
    Q.arena(S, gate_open=1, gate_lit=1.0, green=True, sign="")
    works = W(58)
    C.boss(S, V(0, 26.2 + 0.3 * math.sin(t * 3), -39.5), 0, S.t2, mood=1, brow=-0.15, look=(0.3 * math.sin(t * 1.3), -0.6), lid=0.15, blink=float((t * 0.55) % 1 < 0.05), body=False, nod=0.10, size=1.75)
    for e in (-1, 1):                        # it looks over its own wall
        C.hand(S, (e * 6.6, 22.7, -33.6), turn(-e * 0.15, PI / 2 + 0.1, 0), e, (0.62, 0.6, 0.6, 0.62, 0.2), size=1.35, glow="green-glow")
    r1, r2 = W(50) - 0.02, W(51) - 0.02
    bump = 0.12 * spring(t, r1, 4, 8) + 0.12 * spring(t, r2, 4, 8)
    S.add(posts(), (0, -bump, 0))
    dn = lambda o, n0: (lambda i: 7 * (1 - E(t, o - 0.13 + (i - n0) * 0.02, o + 0.02 + (i - n0) * 0.02, "in")))
    c1 = cell_for("START FREE", 214, 20.0, 47)
    if t > r1 - 0.13:
        C.letters(S, "START FREE", "gold", (0, 9.42 - bump, 0.3), c1, 0.5, tall=1.62, key="START FREE", side="red", drop=lambda i: dn(r1, 0)(i) if i < 5 else (40 if t < r2 - 0.13 else dn(r2, 6)(i)))
    u = E(t, W(53) - 0.12, W(53) + 0.18, "back")
    if u > 0.02:
        S.add(plank(), (0, 6.85 - bump, 0.7), None, V(max(0.05, u), 1, 1), key="mailinfra.co")
    q = E(t, W(54) - 0.05, W(54) + 0.2, "back")
    if q > 0.02:
        S.add(ribbon("ONLY PAY"), (0, 4.88, 1.0), None, V(max(0.05, q), 1, 1), key="ONLY PAY")
    q = E(t, W(56) - 0.05, W(56) + 0.2, "back")
    if q > 0.02:
        S.add(ribbon("WHEN IT WORKS"), (0, 3.45, 1.2), None, V(max(0.05, q), 1, 1), key="WHEN IT WORKS")
    face = E(t, W(56) - 0.2, W(56) + 0.12)
    for i, (x, c, z) in enumerate(((-3.0, "teal", 4.6), (-1.15, "main", 6.2), (1.0, "amber", 6.0), (2.9, "violet", 4.6))):
        h = abs(math.sin(t * 5.2 + i * 0.8)) * (0.5 if c != "main" else 0.2)
        C.fighter(S, (x * 0.86 + 0.15 + 0.85 * k, h, z), PI + 0.25 - 0.17 * i - (PI + 0.1) * face, S.t2, dict(face="happy", squash=-0.3 * h + 0.2, hands=((-1.0, 0.8, 0.15), (1.0, 0.85, 0.15))), c, crown=c == "main", size=0.84, seed=i)
    for o, n in ((r1, 1), (r2, 2)):
        quake(S, t, o, 4, 0.22)
    for e in (-1, 1):
        Q.confetti(S, (e * 6.6, 5, 2), works, 60, (1.3, 6, 3), seed=9 + e, life=3)
    birds(S, t, (14, 19, -30))
    for i in range(16):                      # answers keep coming out of the gate, past both sides of the words
        q = (t * 0.34 + i / 16) % 1
        born = t - q / 0.34
        if born > 24.5:
            e = -1 if i % 2 else 1
            S.add(C.envelope(PAINT["paper"], True), (e * (0.8 + 7.4 * q ** 0.8 + (i % 3) * 0.5), 5.5 + 4.0 * math.sin(PI * q) + (i * 7 % 5) * 0.8 - 1.5 * q, -31 + 47 * q), turn(-e * 0.5 + 0.7 * math.sin(t * 4 + i), 0.3 * math.sin(t * 5 + i), 0.4 * math.sin(t * 3 + i * 2)), 0.95, mask=5)
    if t > works - 0.1:
        for x in (-3.55, 3.55):
            q = E(t, works - 0.1, works + 0.25, "back")
            S.add(C.coin(PAINT["gold"], PAINT["amber"], 0), (x, 3.4 + 1.5 * q, 0.9), ry(t * 5), 0.55)
    sweep = E(t, works - 0.05, works + 0.6, "lin")
    if 0 < sweep < 1:
        S.lamp((lerp(-9, 9, sweep), 8.0, 4.5), "#FFFBE0", 0.9, 7)


@functools.lru_cache(4)
def posts():
    s = Shape("posts", noise=(0.03, 1.5), line=1.0)
    for x in (-3.1, 3.1):
        s.box(PAINT["wood"], (x, 4.0, 0), (0.24, 4.2, 0.2), 0.06).box(PAINT["stone"], (x, 0.25, 0), (0.6, 0.3, 0.55), 0.08)
    return s


@functools.lru_cache(4)
def plank():
    P = PAINT
    s = Shape("plank", line=1.0).box(P["board"], (0, 0, 0), (4.12, 1.05, 0.16), 0.12)
    for e in (-1, 1):
        s.box(P["brass"], (0, e * 1.05, 0), (4.17, 0.08, 0.2), 0.04)
    c = 7.6 / text_w("mailinfra.co")
    return s.word(P["cream"], "mailinfra.co", (0, -0.04, 0.17), c, 0.06, tall=1.35 / (10 * c))


@functools.lru_cache(4)
def ribbon(q):
    P = PAINT
    c = {"ONLY PAY": 5.6, "WHEN IT WORKS": 7.3, "FOR COLD EMAIL": 7.0}[q] / text_w(q)
    return Shape("ribbon", line=1.0).box(P["leaf"], (0, 0, 0), (text_w(q) * c / 2 + 0.3, 0.66, 0.12), 0.08).word(P["cream"], q, (0, 0, 0.13), c, 0.05, tall=0.098 / c)


SHOTS = [
    dict(name="hook", at=0.0, fn=hook, look="night", view="low behind hero"),
    dict(name="versus", at=1.14, fn=versus, look="versus-blue", view="split faces"),
    dict(name="charge", at=3.62, fn=charge, look="night", view="low front hero, pulls away"),
    dict(name="whole", at=5.52, fn=whole, look="night", view="wide orbit"),
    dict(name="rush", at=GO, fn=rush, look="night", view="flight", move=True),
    dict(name="blocked", at=HIT, fn=blocked, look="night", view="palm close"),
    dict(name="counter", at=CUT_EYE, fn=counter, look="night", view="eye macro"),
    dict(name="punch", at=PUNCH, fn=punch, look="night", view="side of the ring"),
    dict(name="fall", at=FALL, fn=fall, look="spam", view="straight down", move=True, signature=True),
    dict(name="spam", at=SPLASH, fn=spam, look="spam", view="sea level letters"),
    dict(name="invoices", at=11.98, fn=invoices, look="spam", view="sea level close"),
    dict(name="second", at=R2 - 0.08, fn=second, look="dawn", view="orbit letters"),
    dict(name="crew", at=15.70, fn=crew, look="dawn", view="low front"),
    dict(name="safe", at=17.5, fn=safe, look="dawn", view="high tower"),
    dict(name="moves", at=18.12, fn=moves, look="day", view="side"),
    dict(name="opens", at=20.6, fn=opens, look="dawn", view="behind, rises"),
    dict(name="reply", at=22.88, fn=reply, look="day", view="front close"),
    dict(name="offer", at=CTA - 0.14, fn=offer, look="dawn", view="wide front high"),
]
A = lambda i, d=0.0: round(W(i) + d, 3)
# time, name, level, side, pitch, length
SOUND = [
    (0.0, "whoosh_big", -14, -0.4, 0, 0.42), (SLAM, "slam", 0, -0.3), (SLAM + 0.02, "stone", -12, -0.3, 0, 0.6), (SLAM + 0.05, "title", -6), (SLAM + 0.42, "land", -10, 0.3),
    (1.10, "whoosh", -10, -0.3), (A(3, -0.05), "dash", -14, 0.3), (A(4, -0.02), "crack", -6), (A(4, 0.0), "slam", -6), (A(6, -0.04), "dash", -10, -0.3), (A(7), "land", -8),
    (3.64, "charge", -8, 0, 0, 0.62), (4.24, "paper_burst", -2), (4.30, "swarm", -8, 0, 0, 2.6), (5.62, "whoosh", -10), (5.98, "sign", -8), (6.72, "sign", -14, 0, 2),
    (GO - 0.02, "swarm", -7, 0, 2, 1.1), (GO + 0.05, "whoosh_big", -6, 0.2, 0, 1.0), (HIT, "block", 0), (HIT + 0.05, "paper_burst", -5), (A(20), "slam", -4), (8.95, "paper", -16, -0.4), (9.15, "paper", -18, 0.4, 2),
    (CUT_EYE + 0.02, "stone", -12, 0, -3, 0.4), (9.30, "eye_alarm", -4), (PUNCH, "whoosh_big", -6, 0.5, 2, 0.32), (KO, "punch", 0, -0.2), (KO + 0.03, "crack", -8),
    (FALL, "fall", -6, 0, 0, 0.8), (SPLASH, "splash", -1), (SPLASH + 0.06, "title", -8, 0, -7), (11.70, "bubble", -12, -0.3), (11.86, "bubble", -14, 0.3, 3),
    (12.02, "paper", -10, -0.2), (12.40, "splash", -12, -0.1, 4), (12.62, "bubble", -14, 0.4), (13.2, "sink", -8), (14.1, "bubble", -10, -0.2, -3), (14.28, "bubble", -13, 0.2, 2),
    (R2 - 0.10, "day", -8), (A(32), "land", -4), (A(33), "slam", -3), (A(33, 0.03), "title", -5),
    (A(34), "sign", -8), (A(34, 0.10), "pop", -4, -0.5), (A(34, 0.42), "pop", -4, 0.0, 2), (A(35, 0.10), "pop", -4, 0.5, 4), (17.03, "button", -12), (17.48, "whoosh", -14), (17.7, "coin", -16, 0.2),
    (18.39, "hop", -8, -0.3), (18.75, "step_soft", -4, -0.2), (19.17, "hop", -8, -0.1, 1), (19.52, "step_soft", -4), (19.95, "hop", -8, 0.1, 2), (20.30, "step_soft", -4, 0.2), (A(41), "day", -12),
    (20.60, "whoosh_big", -12, 0.2, 0, 0.4), (20.84, "land", -8, 0.2), (21.16, "eye_calm", -4), (21.30, "stone", -10, 0.2, 0, 0.4), (21.58, "hop", -10, 0.1), (21.92, "land", -10, 0.1), (21.75, "gate", -8, 0, 0, 1.1), (22.42, "hop", -8, 0, 3), (22.6, "dash", -14),
    (22.93, "whoosh", -12, 0.3), (A(49, -0.02), "chime", -3), (A(49, 0.08), "confetti", -10), (23.86, "perfect", -7),
    (A(50, -0.02), "sign", -2, -0.2), (A(51, -0.02), "sign", -1, 0.2), (A(53, -0.12), "unfurl", -8), (A(54, -0.03), "button", -8, -0.1), (A(56, -0.03), "button", -8, 0.1, 2), (A(58, 0.02), "coin", -8), (A(58, 0.3), "confetti", -8), (28.56, "perfect", -8),
]
BEDS = [("storm", 0, 10.5, -30, 0.3), ("drone", 0, 14.4, -36, 0.4), ("tar", 11.0, 14.6, -26, 0.2), ("dawn", 14.4, 29.0, -24, 0.6), ("warm", 21.5, 29.0, -34, 0.8)]
