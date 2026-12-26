"""The shots of reel 217. A shot has two worlds that share one lens direction:
  city   the static town and sky, traced once per tripod (`plate`) or small and per frame when the camera travels (`back`)
  cast   kites, strings, spools, lanterns: traced per frame on transparent film, in their own units
cam(t) gives {at, to, mm, roll} for the cast; town(t) gives the place of the same lens in the town."""
import math, functools
import numpy as np
from play import *            # clock, easing, the physics cache

def cam(at, to, mm, roll=0): return {"at": np.array(at, float), "to": np.array(to, float), "mm": mm, "roll": roll}
def hand(t, a=.004, s=0): return np.array([math.sin(t * 1.7 + s) + .5 * math.sin(t * 3.9 + s * 2), .5 * math.sin(t * 2.3 + s + 1), math.sin(t * 2.1 + s * 3) + .4 * math.sin(t * 4.7)]) * a
SKY1 = dict(name="the_sky_is_on_fire", strength=.46, tint=(1.0, .74, .60), sat=1.06)
SKY2 = dict(name="qwantani_dusk_2_puresky", strength=.095, tint=(.62, .66, 1.0), sat=1.08)

def flyer(p0, amp, rate, tilt=(.32, 0, 0), roll=.12, seed=0):
    """A kite standing in the wind: slow figure of eight, small nods, the string pulling at the breast."""
    p0 = np.array(p0, float)
    def f(t):
        a = rate * t + seed; p = p0 + np.array([math.sin(a) + .3 * math.sin(2.7 * a), .15 * math.sin(a * 1.3), .55 * math.sin(2 * a + .6) + .2 * math.sin(3.3 * a)]) * amp
        r = roll * (math.cos(a) + .5 * math.sin(3.1 * a + 1)); return p, (tilt[0] + .06 * math.sin(2.2 * a), tilt[1] + r, tilt[2] + .10 * math.sin(.8 * a))
    return f

def turn(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])

class Shot:
    t0 = t1 = 0; name = ""; mode = "plate"; wide = 1.25; night = 0.0; sky = SKY1; sunp = dict(az=-14, el=6, power=4.5); town_f = 0; town_focus = None; spp = 26; act_f = 0; focus = None; seed = 3; keep = staticmethod(lambda x, y: True); blur = .5; soft = 2.0
    def town(s, t): return np.array([0, 0, 24.0])
    def act(s, W): return []

def fly(W, name, prn, f, size, **k): return W.kite(name, prn, lambda t: (f(t)[0], W.rot(*f(t)[1])), size, **k)
def breast(W, f, size):
    def b(t): p, r = f(t); return p + W.rot(*r) @ np.array([0, -.03, -.27]) * size
    return b

class Hook(Shot):
    """Two kites, one string over the other, over a town in the last sun."""
    name = "hook"; t0, t1 = 0, 1.62; town_f = 0
    def cam(s, t): return cam((0, 0, 0) + hand(t, .015), (0, 10, 2.55 - .25 * ease(t, 0, 1.6)), 34 + 2 * ease(t, 0, 1.6), -2)
    def town(s, t): return np.array([0, -30, 25.0])
    def act(s, W):
        red = flyer((-.92, 7.6, 2.75), .13, 3.2, (.30, .10, .15), .20, 1)
        def black(t):
            u = 1 - (1 - np.clip(t / .85, 0, 1)) ** 3; p = np.array([1.45, 5.6, 4.35]) * (1 - u) + np.array([.62, 6.0, 3.35]) * u
            return p + np.array([.10 * math.sin(4 * t), 0, .08 * math.sin(5.1 * t + 1)]), (.25, -.62 * (1 - u) - .20 + .07 * math.sin(5 * t), -.12)
        A = [fly(W, "red", "mail_red", red, 2.75, flap=1.2), fly(W, "black", "spam", black, 2.95, flap=1.6)]
        rb, bb = breast(W, red, 2.75), breast(W, black, 2.95)
        A += [W.string("s1", lambda t: W.sag(rb(t), [2.2, 2.5, -3.2], .10), .011, W.thread()), W.string("s2", lambda t: W.sag(bb(t), [-2.6, 2.0, -3.4], .08), .012, W.thread("manjha", (.05, .30, .16), .3))]
        R = np.random.default_rng(4)
        for i in range(9):
            f = flyer((R.uniform(-9, 9), R.uniform(26, 44), R.uniform(3.5, 19)), .5, R.uniform(1, 2), (.3, 0, R.uniform(-.5, .5)), .25, i); A.append(fly(W, f"far{i}", f"plain{i % 8}", f, R.uniform(1.1, 1.7)))
        A += W.crowd([(-1.75, 6.3), (-1.05, 6.8), (.1, 6.4), (.85, 6.9), (1.7, 6.3)], -2.62, seed=6)
        W.parapet(7.3, -1.55); return A

class Bhai(Shot):
    """From behind, on the roof: he tugs, he cannot wait."""
    name = "bhai"; t0, t1 = 1.62, 3.42; act_f = 2.0; soft = 10; act_spp = 48
    def cam(s, t): u = ease(t, 1.5, 3.5); return cam(np.array([.62 - .22 * u, -2.25 + .2 * u, 1.36]) + hand(t, .006), (.24, 0, 1.70), 33, 2)
    def town(s, t): return np.array([0, -30, 19.0])
    focus = (0, 0, 1.5)
    def act(s, W):
        tug = lambda t: max(0, math.sin((t - 1.75) * 11.5)) ** 2 if t > 1.75 else 0
        B = W.person("bhai", (-.18, 0, 0), -.30, lambda t: W.fly_pose(tug(t)), 3, .7); A = [B]; hand_ = lambda t: B.hand(t, "R")
        f = flyer((1.25, 8.5, 6.3), .10, 3, (.25, .10, .1), .15, 3); g = lambda t: (f(t)[0] - np.array([0, .4, .25]) * tug(t - .10), f(t)[1])
        A.append(fly(W, "red", "mail_red", g, 1.65, flap=1.6)); b = breast(W, g, 1.65)
        A.append(W.string("s", lambda t: W.sag(hand_(t), b(t), .18 * (1 - tug(t))), .004, W.thread(), px=4))
        A.append(W.held_spool(lambda t: B.hand(t, "L") + np.array([-.10, .06, .02]), lambda t: 5 * max(0, t - 1.8)))
        R = np.random.default_rng(9)
        for i in range(8): h = flyer((R.uniform(-9, 9), R.uniform(26, 40), R.uniform(6, 22)), .5, R.uniform(1, 2), (.3, 0, R.uniform(-.5, .5)), .25, i); A.append(fly(W, f"far{i}", f"plain{(i + 3) % 8}", h, R.uniform(1.1, 1.8)))
        A += W.crowd([(-1.9, 5.2), (1.9, 6.0), (2.6, 5.7)], -.35, seed=3)
        W.parapet(1.25, 1.0, 9); return A

class Firki(Shot):
    """All the string at once: the spool on the parapet races, the string leaps out of the picture."""
    name = "firki"; t0, t1 = 3.42, 5.68; act_f = 4.0; town_f = 0; soft = 16; blur = .6
    def cam(s, t): u = ease(t, s.t0, s.t1); return cam(np.array([.95 - .35 * u, -2.75 + .35 * u, .92 + .1 * u]) + hand(t, .006) + jolt(t, 4.02, .02), (0.03, 0, .74), 38, 3)
    def town(s, t): return np.array([0, -30, 21.0])
    focus = (0, -.35, .5)
    def act(s, W): return W.spool_scene([dict(x=0, print=None, thread=(.95, .16, .10), turns=lambda t: spin(t), left=lambda t: 1 - .62 * ease(t, 3.7, 5.7), wild=1.0)], t0=s.t0)

class Train(Shot):
    """The whole list on one string. The lens races up along it."""
    name = "train"; t0, t1 = 5.68, 8.28; mode = "back"; act_f = 8; blur = .6
    def u(s, t): return ease(t, s.t0 - .35, s.t1 + .12, 1.5)
    def cam(s, t):
        u = s.u(t); q = TRAIN.at(15.6 - 12.6 * u); a = 1.2 - 1.9 * u
        return cam(q + np.array([1.7 * math.sin(a), -2.1 - .7 * u, 1.75 - .25 * u]) + hand(t, .01), TRAIN.at(max(-2.2, 11.6 - 14.2 * u)) + [0, 1.0 + 2.2 * u, .9], 24, 14 * math.cos(3 * u))
    def town(s, t): return s.cam(t)["at"] + np.array([-6, 10, 13.2])
    def act(s, W): return W.train(None) + W.foot()
    focus = "train"

class Macro(Shot):
    """The glass string saws. Fibre by fibre, then all."""
    name = "macro"; t0, t1 = 8.28, 9.72; act_f = 3.2; soft = 60; blur = .5
    def cam(s, t): return cam(np.array([2.5, -21.5 + 1.8 * ease(t, 8.28, 9.3), 3.4]) + hand(t, .05) + jolt(t, SNAP, .5), (0, 0, .2), 52, 8)
    focus = (0, -.6, 0)
    def town(s, t): return np.array([0, -30, 40.0])
    def act(s, W): return W.fibres()

class Fall(Shot):
    """The cut train loses its wind and comes down over the roofs."""
    name = "fall"; wide = 1.55; t0, t1 = 9.72, 10.92; act_f = 0
    def cam(s, t): return cam((-.4, -6.4, 3.2) + hand(t, .03), (-4.3, 2.6, 7.6 - 3.8 * ease(t, 9.72, 11.0, 1.4)), 22, 8)
    def town(s, t): return np.array([8, -40, 25.0])
    def act(s, W): return W.train(SNAP)

class Black(Shot):
    """The one that cut it: SPAM FILTER, close, its string glittering, the mails falling behind it."""
    name = "black"; t0, t1 = 10.92, 13.10; act_f = 0; sky = dict(SKY1, tint=(1.0, .46, .36), strength=.40)
    def cam(s, t): return cam(hand(t, .012), (0, 10, 1.25 + .15 * ease(t, 10.9, 13)), 40 + 3 * ease(t, 10.9, 13), 2)
    def town(s, t): return np.array([20, -34, 26.0])
    F = staticmethod(flyer((.0, 6.4, 1.72), .07, 3.0, (.26, .03, .04), .06, 2))
    def flight(s, t): p, r = s.F(t); return dict(breast=p + turn(*r) @ np.array([0, -.03, -.27]) * 3.05, foot=np.array([-1.7, 2.2, -3.0]))
    def act(s, W):
        f = flyer((.0, 6.4, 1.72), .07, 3.0, (.26, .03, .04), .06, 2); A = [fly(W, "black", "spam", f, 3.05, flap=1.0, through=.35)]
        b = breast(W, f, 3.05); A.append(W.string("s2", lambda t: W.sag(b(t), [-1.7, 2.2, -3.0], .10), .012, W.thread("manjha", (.10, .75, .42), .5)))
        return A

class Mails(Black):
    """Second layer of the same picture: the cut train going down far behind the black kite."""
    name = "mails"
    def act(s, W): return W.train(SNAP + 1.35, offset=np.array([10.6, 18, .5]), scale=1.0)

class Ustaad(Shot):
    """Blue hour. Three spools side by side, three colours, each turning slowly on its own."""
    name = "ustaad"; wide = 1.5; t0, t1 = 13.10, 14.62; act_f = 4; night = 1; sky = SKY2; sunp = None; soft = 9
    def cam(s, t): u = ease(t, 13.0, 14.8); return cam(np.array([-1.75 + 1.0 * u, -3.7, 1.12]) + hand(t, .005), (-.10, 0, .86), 29, -1)
    def town(s, t): return np.array([0, -30, 22.0])
    focus = (0, -.4, .5)
    def act(s, W): return W.spool_scene([dict(x=(i - 1) * 1.12, thread=c, turns=lambda t, i=i: 1.9 * t + i, left=lambda t: .95, wild=0) for i, c in enumerate(((1.0, .36, .04), (.03, .62, .62), (.52, .20, .85)))], t0=s.t0, night=True) + [W.person("ustaad", (.46, 1.70, -.30), math.pi, W.calm_pose, 3, .5)]

class Three(Shot):
    """From above: three kites, three strings, three roofs."""
    name = "three"; t0, t1 = 14.62, 17.42; mode = "back"; night = 1; sky = SKY2; sunp = None; blur = .5
    def cam(s, t):
        u = ease(t, 14.2, 17.8, 1.4); a = -.85 + .75 * u; c = np.array([0, 0, -1.0])
        return cam(np.array([math.sin(a) * 6.2, -math.cos(a) * 6.2 + .5, 11.8 - 2.2 * u]) + hand(t, .02), c + [.7 * (1 - u), 7.6 - .3 * u, -2.6], 27, -10 + 12 * u)
    def town(s, t): return s.cam(t)["at"] * 1.0 + np.array([0, 60, 26.0])
    SPOTS = ((-2.35, .1, 1.7), (.05, 2.0, 2.7), (2.4, -.1, 1.2)); FEET = ((-13, -7, -15), (0, -9, -15), (13, -8, -15))
    def place(s, i, t): return flyer(s.SPOTS[i], .14, 2 + .3 * i, (-.78, .02, -.25), .10, i * 2)(t)[0]
    def act(s, W):
        A = []
        for i, (p, g, n) in enumerate(zip(s.SPOTS, s.FEET, ("mail_orange", "mail_teal", "mail_violet"))):
            f = flyer(p, .14, 2 + .3 * i, (-.78, .02, -.25), .10, i * 2); A.append(fly(W, n, n, f, 2.9, glow=.22)); b = breast(W, f, 2.9)
            A.append(W.string(f"s{i}", lambda t, b=b, g=g: W.sag(b(t) + np.array([0, 0, -.05]), g, .5), .016, W.thread(f"th{i}", THREADS[i], 1.6)))
        return A

class Upar(Shot):
    """Long lens: every day a little higher."""
    name = "upar"; t0, t1 = 17.42, 18.86; night = 1; sky = SKY2; sunp = None
    def cam(s, t): return cam(hand(t, .012), (0, 10, 3.15 + .45 * ease(t, 17.4, 18.8)), 36, 0)
    def town(s, t): return np.array([-15, -30, 25.0])
    def act(s, W):
        A = []
        for i, (x, z, n) in enumerate(((-1.75, 1.25, "mail_orange"), (0.0, 2.75, "mail_teal"), (1.70, 4.25, "mail_violet"))):
            on = (17.56, 17.92, 18.24)[i]; k = (8.1, 8.8, 9.5)[i] / 8.6; g = flyer((x * k, 8.6 * k, z * k), .05, 2.5, (.28, 0, .05 - .05 * i), .10, i)
            def f(t, g=g, on=on): p, r = g(t); u = ease(t, on - .32, on + .12, 2); return p + np.array([-.25 * (1 - u), 0, -2.1 * (1 - u)]), (r[0], r[1] + .25 * math.sin(3.1416 * u), r[2])
            A.append(fly(W, n, n, f, 2.1, glow=.25)); b = breast(W, f, 2.1); A.append(W.string(f"s{i}", lambda t, b=b, i=i: W.sag(b(t), [-2.6 + 1.4 * i, 3.0, -3.4], .12), .010, W.thread(f"th{i}", THREADS[i], 1.6)))
        return A

class Reply(Shot):
    """A waiting sky. Then the answer comes up over the roofs, and the town lights its lanterns."""
    name = "reply"; t0, t1 = 18.86, 21.62; night = 1; sky = SKY2; sunp = None; two = True
    def cam(s, t): return cam(hand(t, .012) + jolt(t, 20.42, .05), (0, 10, 1.7 + .75 * ease(t, 19.7, 20.6)), 31 + 2 * ease(t, 20.4, 21.6), 1.5)
    def town(s, t): return np.array([12, -34, 26.0])
    def act(s, W):
        def f(t):
            u = np.clip((t - 19.78) / .62, 0, 1); u = 1 - (1 - u) ** 2.6; o = max(0, t - 20.40); b = .10 * math.exp(-o * 4) * math.sin(o * 16) if o else 0
            p = np.array([1.6, 11.0, -4.6]) * (1 - u) + np.array([.0, 5.0, 1.72]) * u + np.array([.03 * math.sin(3 * t), 0, b + .03 * math.sin(4 * t)]); return p, (.22, .70 * (1 - u) + .04 * math.sin(3 * t) + b, .12 * (1 - u))
        A = [fly(W, "reply", "reply", f, 3.0, glow=.45, flap=1.3)]; A[0].visible = lambda t: t > 19.76; b = breast(W, f, 3.0); A.append(W.string("sr", lambda t: W.sag(b(t), [1.3, 2.2, -3.2], .08), .012, W.thread("thr", (.35, 1, .5), 1.6))); A[1].visible = A[0].visible
        A += W.lanterns(n=46, t0=20.30, seed=2); A += W.crowd([(-1.6, 6.2), (-.7, 6.7), (.45, 6.3), (1.5, 6.6)], -3.30, seed=12); W.parapet(7.2, -2.45, night=True); W.glow_light((0, 3.5, -2.2), 12); return A

class Name(Shot):
    """Along the lantern string: the name on a paper banner under the kite."""
    name = "name"; wide = 1.72; t0, t1 = 21.62, 23.96; night = 1; sky = SKY2; sunp = None; soft = 7; act_f = 0
    def cam(s, t): u = ease(t, 21.4, 24.0, 1.5); return cam(np.array([2.6 - 2.3 * u, -.4 + .5 * u, -1.35 + 1.1 * u]) + hand(t, .01), (0, 8.4, 1.85), 40, -7 + 7 * u)
    def town(s, t): return np.array([-20, -30, 26.0])
    def act(s, W): return W.name_scene()

class Offer(Shot):
    """The offer hangs in the evening sky on its own strings."""
    name = "offer"; t0, t1 = 23.96, 28.8; night = 1; sky = SKY2; sunp = None; soft = 5
    def cam(s, t): u = ease(t, 23.7, 28.8, 1.3); return cam(np.array([-.55 + .75 * u, 0, -.5 + .4 * u]) + hand(t, .012), (0, 10, 2.75), 38.5 + 1.2 * u, 0)
    def town(s, t): return np.array([5, -36, 25.0])
    def act(s, W): return W.offer_scene()

SHOTS = [Hook(), Bhai(), Firki(), Train(), Macro(), Fall(), Black(), Ustaad(), Three(), Upar(), Reply(), Name(), Offer()]
BY = {s.name: s for s in SHOTS + [Mails()]}
