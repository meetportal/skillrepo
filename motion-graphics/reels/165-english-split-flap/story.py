"""The plan of the film: what the wall shows when, how each wave runs, the light in the hall, the person, the camera. Seconds of the film."""
import json
import math
import pathlib

import numpy as np

import pictures as px
import wall_core as wc

HERE = pathlib.Path(__file__).resolve().parent
VO_AT = 0.40
WORDS = json.loads((HERE.parents[1] / "studio/public/vo/165-english-split-flap/words.json").read_text())
END = 27.6
FPS = 30
RATE = 7.5                                                  # flaps a second in one module


def at(text, n=0, plus=0.0):
    return [w for w in WORDS if w["text"] == text][n]["start"] + VO_AT + plus


X, H_ = px.grid()
GX, GH = X[::2], (H_[::2] + H_[1::2]) / 2                   # module centres
rng = np.random.default_rng(3)
JIT = rng.uniform(-1, 1, (wc.ROWS, wc.COLS))


def ramp(v, t0, t1):
    v = (v - v.min()) / (v.max() - v.min())
    return t0 + (t1 - t0) * v


def from_point(x, h, t0, t1, sx=1.0, sh=1.0):
    return ramp(np.hypot((GX - x) * sx, (GH - h) * sh), t0, t1)


class Wall:
    """collects changes and turns them into the falling times and colours of every single flap"""

    def __init__(self, first):
        self.cur = px.flaps(first)
        n = 90
        self.t0 = np.full((wc.ROWS, wc.COLS, n), 1e6)
        self.ct, self.cb = np.zeros((wc.ROWS, wc.COLS, n), np.int8), np.zeros((wc.ROWS, wc.COLS, n), np.int8)
        self.k = np.zeros((wc.ROWS, wc.COLS), int)
        self.t0[:, :, 0] = -1e6
        self.ct[:, :, 0], self.cb[:, :, 0] = self.cur[::2], self.cur[1::2]
        self.busy = np.full((wc.ROWS, wc.COLS), -9.0)
        self.late, self.marks = 0, []

    def turn(self, pic, land, via=(), every=False, mask=None, jit=0.02, rate=RATE, name=""):
        """land: moment the last flap of each module comes down; via: colours of the flaps between; every: also modules that keep their picture"""
        new = pic if pic.shape == self.cur.shape else px.flaps(pic)
        land = np.broadcast_to(land, (wc.ROWS, wc.COLS)) + JIT * jit
        diff = (new[::2] != self.cur[::2]) | (new[1::2] != self.cur[1::2])
        go = np.ones_like(diff) if every else diff
        if mask is not None: go = go & mask
        for r, c in zip(*np.nonzero(go)):
            seq = [(v, v) for v in via] + [(new[2 * r, c], new[2 * r + 1, c])]
            rt = rate * (1 + .05 * JIT[c % wc.ROWS, r % wc.COLS])
            for j, (a, b) in enumerate(seq):
                t = land[r, c] - (len(seq) - 1 - j) / rt - wc.FALL
                if t < self.busy[r, c] + .05:
                    t2 = self.busy[r, c] + .05
                    self.late += t2 - t > .12
                    t = t2
                k = self.k[r, c] = self.k[r, c] + 1
                self.t0[r, c, k], self.ct[r, c, k], self.cb[r, c, k] = t, a, b
                self.busy[r, c] = t
            self.cur[2 * r, c], self.cur[2 * r + 1, c] = new[2 * r, c], new[2 * r + 1, c]
        if name: self.marks.append((name, float(land[go].min()) if go.any() else 0, float(land[go].max()) if go.any() else 0, int(go.sum())))


def build():
    B, O, I = px.BONE, px.ORANGE, px.INK
    w = Wall(px.envelope())
    # an inbox: a ring runs out from the seal
    w.turn(px.envelope(), from_point(0, 5.55, -.22, 1.30), via=(O,), every=True, name="ring", mask=np.hypot(GX, GH - 5.55) > 1.2)
    w.turn(px.envelope(), from_point(0, 5.55, .72, 2.25), via=(O,), every=True, name="ring 2", mask=np.hypot(GX, GH - 5.55) > 1.2)
    # someone: left to right, seen from close by
    T = at("someone")
    w.turn(px.person(), ramp(GX + .10 * GH, 2.35, T + .25), via=(I, O, B), every=True, name="person")
    w.turn(px.person(smile=True), at("love") + .04 + (GX + .7) / 1.4 * .22, name="smile", jit=.01)
    # between you and them: bars come down one after the other
    t0 = at("Between")
    for i in range(5):
        w.turn(px.person(bars=i + 1, smile=True), t0 + .10 + i * .165 + (12.32 - GH) / 12.32 * .50, jit=.012, name=f"bar {i + 1}")
    # a filter: shut
    T = at("filter.") + .10
    w.turn(px.gate(), T - .02 - np.abs(GX) / 4.48 * .26, jit=.012, rate=11, name="FILTER")
    # an eye opens
    T = at("Before")
    c = 8.35
    w.turn(px.eye(.05), T - .32 + np.abs(GH - c) * -.035, name="line")
    w.turn(px.eye(.45), T - .10 + np.abs(GX) * .02, name="half")
    w.turn(px.eye(1.0), T + .12 + np.abs(GX) * .02, name="eye")
    w.turn(px.eye(1.0, (-1.35, .1)), at("reads") - .05 - GX * .03, name="left")
    w.turn(px.eye(1.0, (.95, -.42)), at("it", 1) + .1 + GX * .03, name="right")
    w.turn(px.eye(1.0, (.95, -.42), ask=True), at("who") + .06 + GX * .018, via=(O,), name="WHO?")
    w.turn(px.eye(1.0, (.95, -.42)), at("So") - .02 + JIT * .12, name="WHO off", mask=GH < 5.4)
    # the part it checks: the iris turns orange
    here = (.95, -.42)                                       # one flap first, then all around it
    T, d = at("we") + .08, np.hypot(GX - .91, GH - 7.91)
    w.turn(px.eye(1.0, here, iris=O), np.where(d < .06, T, T + .24 + .46 * (d / 1.7) ** .7), name="part", mask=GH > 5.6)
    w.turn(px.eye(1.0, here, iris=O, tick=True), at("checks.") + .10 + (GX - .25) * .10, name="tick", mask=GH > 5.6)
    # you write the email: a page, line by line
    T = at("write")
    w.turn(px.letter(0), from_point(0, c, T - .32, T + .12, 1, .8), via=(O, B), every=True, name="page")
    for i in range(1, 7):
        w.turn(px.letter(i), T + .22 + (i - 1) * .135 + (GX + 3.6) / 7.2 * .22, name=f"text {i}", jit=.01)
    # the road it takes: one wave from the feet of the person to the sky
    T = at("road")
    front = np.hypot((GX - .2) * .8, GH + 1.2)
    land = np.interp(front, [1.2, 6.1, 13.5], [T - .55, T + .12, T + 1.30])
    w.turn(px.road(0), land, via=(O, B, O, B), every=True, name="road")
    for k, m in enumerate((.04, .36, .62, .80, None)):       # the letter travels, the dashes run towards us
        w.turn(px.road(-(k + 1) / 3, mail=m), T + (.40, .68, .93, 1.15, 1.36)[k], name=f"letter {k}", jit=.01)
    # sunrise
    T = at("Mailinfra.")
    for k, s in enumerate((-1.3, -.4, .5, 1.3, 1.9)):
        w.turn(px.road(-(8 + k) / 3, sun=s), T - .33 + k * .15 + (GH - 4.9) * .02, name=f"sun {k}", jit=.015)
    a = px.road(-4, sun=1.9); px.letters(a, "MAILINFRA", None, 9.35, 6, 32, 2, I, 1)
    w.turn(a, T + .06 + (GX + 4.2) / 8.4 * .34, via=(O,), name="MAILINFRA", mask=GH > 9.2)
    # start free
    T, U = at("Start") + .10, at("free") + .12
    A, C = ("START", 8.45, 10, 44, 3, I, 2), ("FREE", 4.75, 12, 44, 3, I, 2)
    w.turn(px.sunrise(1.0, 3.0, [A]), np.where(GH > 8.2, T - .22 + (GX + 4) / 8 * .22, T + (8.2 - GH) * .03), via=(B,), name="START")
    w.turn(px.sunrise(1.0, 3.0, [A, C]), U - .12 + (GX + 4) / 8 * .16, name="FREE")
    # the address
    T, U = at("mailinfra.co"), at("mailinfra.co") + .90
    m = [("MAILINFRA", 8.45, 6, 38, 2, I, 1)]
    w.turn(px.sunrise(1.0, 3.0, m), T + .02 + (GX + 4.2) / 8.4 * .55 + np.where(GH < 8, .10, 0), via=(B,), name="ADDRESS")
    w.turn(px.sunrise(1.0, 3.0, m + [(".CO", 4.75, 11, 44, 3, I, 2)]), U + (GX + 2) / 4 * .20, name=".CO")
    # the pay line
    hh, g = 29 * wc.P / 2, .14                               # 29 half rows high
    y = [12.32 - .56 - hh - i * (hh + g) for i in range(4)]
    L = [("YOU ONLY", y[0], 6, 29, 2, I, 1), ("PAY", y[1], 7, 29, 2, I, 1), ("ONCE IT'S", y[2], 6, 29, 2, I, 1), ("WORKING", y[3], 6, 29, 2, O, 1)]
    sun, F = (-1.0, 2.9), "MAILINFRA.CO"
    w.turn(px.sunrise(*sun, (), F, .56), at("You", 1) - .13 + (GX + 4.4) / 9 * .10 - GH * .010, name="clear")
    gap = [-.75, 9, .42, 9]                                 # x where the second word of the row begins
    t1 = [at("You", 1), at("pay"), at("once"), at("working.")]
    t2 = [at("only"), 0, at("it's"), 0]
    for i in range(4):
        r = (GH > y[i] - .1) & (GH < y[i] + hh + .1)
        pic = px.flaps(px.sunrise(*sun, L[:i + 1], F, .56))
        l1 = r & (GX < gap[i])
        w.turn(pic, t1[i] + .01 + (GX + 4) / 8 * .16, mask=l1, name=L[i][0])
        if t2[i]:
            w.turn(pic, t2[i] + .01 + (GX + .2) / 4 * .12, mask=r & (GX >= gap[i]), name=L[i][0] + " 2")
    # the sun keeps sending rings through the free flaps until the end
    full = w.cur.copy()
    free = (full[::2] == B) & (full[1::2] == B)
    for d in (np.roll(free, 1, 0), np.roll(free, -1, 0), np.roll(free, 1, 1), np.roll(free, -1, 1)): free = free & d
    free &= ~((GH > y[3] - .25) & (GH < y[3] + hh + .25) & (np.abs(GX) < 4.05))      # not around the orange word
    free &= ~((GH > 2.1) & (GH < 3.1) & (np.abs(GX) < 4.1))  # nor through the address
    r = np.hypot(GX, GH + .3)
    w.turn(full, at("working.") + .42 + (r - 3) / 10 * .80, via=(O,), every=True, mask=free, name="ring")
    glow = (full[::2] == O) & (full[1::2] == O) & (GH < 1.95)
    r = np.hypot(GX, GH + 1.0)
    for k in range(4):                                       # then the sun itself keeps glowing, ring after ring, never past its edge
        w.turn(full, at("working.") + .85 + k * .46 + (r - 1.6) / 1.3 * .50, via=(B,), every=True, mask=glow, name=f"glow {k}", jit=.01)
    return w


# ------------------------------------------------------------------ keyframes
def ease(q):
    q = min(max(q, 0.0), 1.0)
    return q * q * q * (q * (6 * q - 15) + 10)


def track(keys, t):
    """[(time, value)], smooth between, flat outside"""
    if t <= keys[0][0]: return np.array(keys[0][1], float)
    for (a, u), (b, v) in zip(keys, keys[1:]):
        if t < b:
            return np.array(u, float) + (np.array(v, float) - np.array(u, float)) * ease((t - a) / (b - a))
    return np.array(keys[-1][1], float)


SKY, SUNC = np.array([0.93, 0.98, 1.06]), np.array([1.0, 0.90, 0.76])
DAWN_SKY, DAWN_SUN = np.array([1.08, 0.94, 0.80]), np.array([1.0, 0.66, 0.36])


def light(t):
    """sky, sun, and the three theatre lamps: on the wall, on the person from the eye, a soft wash for the pictures"""
    shut = at("filter.") + .10
    lift, dawn = at("checks.") + .1, at("road")
    sky = track([(0, 1.0), (shut - .06, 1.0), (shut + .42, .14), (9.0, .14), (9.35, .26), (10.35, .26), (11.2, .13), (lift, .12), (lift + 1.1, .85), (dawn - .1, .80), (dawn + 1.5, 1.15)], t)
    sun = track([(0, 1.0), (shut - .10, 1.0), (shut + .30, 0), (lift + .3, 0), (lift + 1.5, .8), (dawn, .8), (dawn + 1.6, 1.25)], t)
    d = track([(dawn - .2, 0), (dawn + 1.6, 1)], t)
    wash = track([(0, 1.0), (shut, 1.0), (shut + .35, 0.0), (lift, 0), (lift + 1.0, .8), (dawn + 1.4, 1.12)], t)
    eye = track([(shut - .02, 0), (shut + .45, 1), (lift, 1), (lift + 1.0, 0)], t)
    look = track([(at("Before") - .48, 0), (at("Before") - .20, 1), (lift, 1), (lift + .7, 0)], t)
    return {"sky": sky * (SKY + (DAWN_SKY - SKY) * d), "sun": 11.0 * sun * (SUNC + (DAWN_SUN - SUNC) * d), "wash": 1150 * wash * (np.array([1, .97, .92]) + (np.array([1, .86, .70]) - np.array([1, .97, .92])) * d),
            "eye": 1350 * eye * np.array([.86, .94, 1.08]), "look": 900 * look * np.array([.9, .96, 1.05])}


def search(t, pos):
    """where the eye points its lamp: it wanders over the floor, then finds the person"""
    a = at("Before")
    return track([(a - .45, (1.0, -6.3, 0)), (a + .25, (.5, -8.6, 0)), (a + .95, (pos[0], pos[1], .9)), (99, (pos[0], pos[1], .9))], t)


def man(t):
    """place, heading, step, letter"""
    go, shut_t = at("You", 1) - .35, at("filter.") + .05
    y = track([(0, -5.0), (shut_t, -5.0), (shut_t + .7, -5.55)], t)                        # one step back when it shuts
    x, walk, yaw = -1.9, 0.0, -.06 + .05 * math.sin(t * .9) + .03 * math.sin(t * 2.1)
    if t > go:
        s = t - go
        d = .98 * (s - .40 * (1 - math.exp(-s / .40)))
        x, y, walk = x + d * .985, y - d * .17, d / 1.36 * 2 * math.pi
        yaw += (-1.68 - yaw) * ease(s / .7)
    if shut_t < t < shut_t + .8: walk = 1.1 * math.sin((t - shut_t) / .8 * math.pi)
    lift = track([(0, .12), (at("You") - .3, .12), (at("email.") + .1, 1.0), (at("road") + .1, 1.0), (at("takes.") + .4, .10)], t)
    return {"pos": (float(x), float(y), 0.0), "yaw": float(yaw), "walk": float(walk), "going": float(np.clip((t - go) / .5, 0, 1)), "lift": float(lift), "chin": float(track([(0, .25), (shut_t, .25), (shut_t + .5, .45), (at("You") - .5, .3), (at("email."), .05), (at("road"), .1), (at("road") + 1, .4)], t))}


def shots():
    """name, start, camera keys: time -> (x, y, z, look x, look y, look z, vertical field of view, shift x px, shift y px, focus point y (metres in front of the wall) or None, aperture mm)
    Verticals stay upright when the camera looks level; the lens shift frames instead, like an architecture camera."""
    f = at("filter.") + .10
    S = []
    add = lambda name, t, keys, hand=1.0, kick=0.0: S.append({"name": name, "t": t, "keys": keys, "hand": hand, "kick": kick})  # noqa: E731
    c = at("checks")
    add("hook", 0, [(0, (4.7, -16.4, 1.35, -.62, 0, 1.35, 61, 0, 540, -5, 8)), (2.2, (4.2, -15.5, 1.35, -.62, 0, 1.35, 61, 0, 540, -5, 8))])
    add("rake", 2.16, [(2.16, (-4.75, -.62, 6.1, 1.6, .1, 6.45, 40, 190, 0, None, 14)), (3.7, (-4.05, -.55, 6.1, 2.4, .1, 6.5, 40, 190, 0, None, 14))])
    add("someone", 3.66, [(3.66, (-7.4, -14.0, 1.7, .05, 0, 1.7, 60, 0, 560, None, 5)), (6.1, (-6.1, -11.9, 1.7, .05, 0, 1.7, 60, 0, 590, None, 5))])
    add("above", 5.95, [(5.95, (4.6, -10.4, 12.4, -.55, 0, 4.7, 64, 0, 0, None, 5)), (7.7, (4.0, -9.7, 13.2, -.55, 0, 4.5, 64, 0, 0, None, 5))])
    add("shut", 7.52, [(7.52, (-2.3, -13.6, .45, -.1, 0, .45, 72, 0, 640, -5, 8)), (9.0, (-2.2, -12.8, .45, -.1, 0, .45, 72, 0, 640, -5, 8))], kick=1.0)
    add("reverse", 9.0, [(9.0, (1.2, -.45, 10.6, -1.5, -6.6, 0, 46, 0, 0, -5.5, 6)), (11.4, (.9, -.45, 9.4, -1.6, -6.2, 0, 46, 0, 0, -5.5, 6))])
    add("who", c - .12, [(c - .12, (-6.4, -16.9, 2.6, .05, 0, 2.6, 56, 0, 234, None, 5)), (13.5, (-5.9, -16.1, 2.6, .05, 0, 2.6, 56, 0, 234, None, 5))])
    add("macro", 13.30, [(13.30, (1.42, -.62, 8.12, .91, 0, 8.43, 42, 0, 0, None, 9)), (14.2, (1.40, -.92, 8.02, .91, 0, 8.43, 42, 0, 0, None, 9))])
    add("tick", at("checks.") - .06, [(at("checks.") - .06, (4.8, -17.4, 2.2, -.35, 0, 2.2, 63, 0, 300, None, 5)), (15.6, (4.2, -16.4, 2.2, -.35, 0, 2.2, 63, 0, 300, None, 5))])
    add("write", 15.24, [(15.24, (-5.9, -13.6, .55, -.1, 0, .55, 68, 0, 610, None, 6)), (17.1, (-5.5, -12.9, .55, -.1, 0, .55, 68, 0, 610, None, 6))])
    add("road", 17.0, [(17.0, (-1.3, -9.4, 1.6, -.95, 0, 2.9, 62, 0, 380, None, 6)), (18.35, (-.6, -13.4, 3.0, .0, 0, 3.4, 60, 0, 330, None, 6)), (20.75, (1.6, -17.4, 4.0, .05, 0, 4.0, 54, 0, 250, None, 6))], hand=.6)
    add("free", 20.72, [(20.72, (4.5, -17.3, 5.0, -.05, 0, 5.0, 55, 0, 205, None, 5)), (21.95, (4.1, -16.6, 5.0, -.05, 0, 5.0, 55, 0, 205, None, 5))])
    add("address", 21.84, [(21.84, (-6.4, -15.6, 1.9, .0, 0, 1.9, 56, 0, 480, None, 5)), (23.85, (-5.6, -15.9, 1.9, .0, 0, 1.9, 56, 0, 480, None, 5))])
    add("end", 23.72, [(23.72, (2.2, -18.3, 5.2, .05, 0, 5.2, 52.9, 0, 74, None, 6)), (END, (1.2, -19.3, 5.2, .05, 0, 5.2, 52.9, 0, 74, None, 6))], hand=.7)
    for a, b in zip(S, S[1:]): a["f0"], a["f1"] = round(a["t"] * FPS), round(b["t"] * FPS)
    S[-1]["f0"], S[-1]["f1"] = round(S[-1]["t"] * FPS), round(END * FPS)
    return S


if __name__ == "__main__":
    w = build()
    for m in w.marks: print(f"{m[0]:12s} {m[1]:6.2f} {m[2]:6.2f}  {m[3]} modules")
    print("flaps", int(w.k.sum()), "most in one module", w.k.max(), "late", w.late)
    for s in shots(): print(s["name"], s["f0"], s["f1"], f'{(s["f1"] - s["f0"]) / 30:.2f} s {(s["f1"] - s["f0"]) / END / .3:.0f} %')
EXPOSURE = 1.45
