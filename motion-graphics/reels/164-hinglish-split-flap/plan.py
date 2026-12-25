"""The film: what every flap shows and when it lands, the lever, the lamps, the cameras. Times are seconds in the film; words come from words.json."""
import json
import math
import pathlib
import sys

import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
sys.path[:0] = [str(HERE.parents[1] / "tools"), str(HERE)]
import flap_core as fc  # noqa: E402

VO_AT, DUR, FPS = .2, 28.96, 30
N = int(round(DUR * FPS))
WORDS = json.loads((fc.ROOT / "studio/public/vo/164-hinglish-split-flap/words.json").read_text())
w = lambda i, plus=0.0: WORDS[i]["start"] + VO_AT + plus  # noqa: E731
(JUA, HO, DOMAIN, LIST, KHEENCH, SPAM, SE, BLOCKED, KISMAT, NAHI, MACHINE, BADAL, TEEN, ALAG, DOMAINS, ROZ, WARMUP, SPIN, INBOX, JACKPOT, REPLY, GAYA,
 MAILINFRA, KI, MEIN, KARO, TAB, JAB, KARE) = (w(i) for i in (3, 5, 7, 9, 12, 14, 16, 17, 20, 22, 25, 27, 30, 31, 32, 33, 35, 38, 39, 40, 41, 43, 45, 46, 48, 50, 52, 53, 55))
ease = lambda p: (lambda q: q * q * q * (q * (6 * q - 15) + 10))(min(max(p, 0.0), 1.0))  # noqa: E731

# ---------------------------------------------------------------- flaps
FALL = {"d": .150, "m": .105, "b": .105, "t": .090}
FILL = ["cherry", "env", "star", "bomb", "clover", "coin", "shoe", "fish"]


class Flaps:
    def __init__(self):
        self.now, self.start, self.ev, self.words = {}, {}, {}, []

    def set0(self, key, pic):
        self.now[key] = self.start[key] = pic
        self.ev[key] = []

    def to(self, key, at, pic, via=(), gap=.09, gaps=None, hang=0.0):
        """land `pic` at `at`; the flaps in `via` come before it, `gap` seconds apart; `hang` = the last one sticks half way"""
        seq = list(via) + [pic]
        g = gaps or [gap] * len(via)
        times = [at]
        for x in reversed(g):
            times.insert(0, times[0] - x)
        fall = FALL[key[0]]
        for i, (t, b) in enumerate(zip(times, seq)):
            h = hang if i == len(seq) - 1 else 0.0
            self.ev[key].append({"t0": t - fall - h, "t1": t, "a": self.now[key], "b": b, "last": i == len(seq) - 1, "hang": h})
            self.now[key] = b

    def word(self, row, text, at, paper="black", ink="cream", flips=4, wave="left", spread=.22, gap=.075, col=None, rest=None, keep=False):
        n = 9 if row == "m" else 10
        col = (n - len(text)) // 2 if col is None else col
        s = " " * col + text
        s = s.ljust(n)
        lo, hi = col, col + len(text) - 1
        for c, ch in enumerate(s):
            k = f"{row}{c}"
            u = {"left": c / (n - 1), "centre": abs(c - (n - 1) / 2) / (n / 2), "together": 0}[wave]
            t = at - spread * (1 - u) + .012 * fc.h01("j", row, c, at)
            inside = lo <= c <= hi
            pic = f"w:{ch}:{paper}:{ink}" if inside else (rest(c) if rest else f"w: :{paper}:{ink}")
            m = max(1, flips + int(3 * fc.h01("n", row, c, at)) - 1)
            via = [f"c:{('coral', 'cream', 'teal', 'gold', 'maroon')[int(5 * fc.h01('v', row, c, at, i))]}" for i in range(m - 1)]
            self.to(k, t, pic, via, gap * (.95 + .1 * fc.h01("g", k)))
        if text.strip():
            self.words.append((text.strip(), at, row))


AWN = lambda c: "c:cream" if c % 2 else "c:red"  # noqa: E731
AWN2 = lambda c: ("c:coral", "c:cream", "c:teal", "c:cream")[c % 4]  # noqa: E731
GOLD = lambda c: "c:gold" if c % 2 else "c:amber"  # noqa: E731


def solve(tiles):
    F = Flaps()
    for i in range(3):
        F.set0(f"d{i}", ("cherry", "star", "env")[i])
    for c in range(9):
        F.set0(f"m{c}", AWN(c))
    for c, ch in enumerate("COLD EMAIL"):
        F.set0(f"b{c}", f"w:{ch}:black:cream")
    f = lambda i, n: [FILL[(i * 3 + j) % len(FILL)] for j in range(n)]  # noqa: E731
    # cold email ko jua samajhte ho?
    for i, (ch, p) in enumerate((("J", "red"), ("U", "teal"), ("A", "coral"))):
        F.to(f"d{i}", JUA - .32 + .16 * i, f"L:{ch}:{p}:cream", f(i, 8 + i), .115)
    F.words.append(("JUA", JUA, "d"))
    F.word("m", "?  ?  ?", HO + .02, "gold", "ink", 3, "left", .28, rest=AWN)
    # ek domain, poori list
    F.word("m", "EK DOMAIN", DOMAIN + .04, flips=4, spread=.24)
    F.word("b", "POORI LIST", LIST + .02, flips=5, spread=.30)
    for i in range(3):
        F.to(f"d{i}", LIST - .36 + .14 * i, "env", f(i + 1, 3), .12)
    F.word("m", "", 4.42, flips=2, spread=.2, rest=AWN)
    F.word("b", "", 4.50, flips=2, spread=.2, rest=AWN)
    # the lever: two match, the third fails
    F.to("d0", 5.46, "tick", f(0, 6), .105)
    F.to("d1", 5.80, "tick", f(1, 9), .105)
    F.to("d2", SPAM, "cross", f(2, 7) + ["env", "coin", "tick"], gaps=[.105] * 6 + [.12, .15, .19, .30], hang=.10)
    F.word("m", "SPAM!", SPAM + .05, "red", "white", 4, "centre", .12, rest=lambda c: "c:red")
    F.word("b", "", SPAM + .22, flips=3, wave="centre", spread=.18, rest=lambda c: "c:murk" if c % 2 else "c:sour")
    # phir se. blocked.
    for i, p in enumerate(("fish", "bomb", "skull")):
        F.to(f"d{i}", BLOCKED - .30 + .15 * i, p, f(i + 2, 4), .11)
    F.word("b", "PHIR SE", SE + .05, "murk", "cream", 3, "left", .20, rest=lambda c: "c:black")
    F.word("m", "BLOCKED", BLOCKED + .04, "red", "white", 5, "left", .20, rest=lambda c: "c:black")
    # asli khiladi kismat pe nahi chalta
    for i, p in enumerate(("clover", "star", "shoe")):
        F.to(f"d{i}", KISMAT - .30 + .15 * i, p, ["cherry"], .16)
    F.word("m", "KISMAT?", KISMAT + .04, "black", "cream", 3, "left", .22)
    for i in range(3):
        F.to(f"d{i}", NAHI + .10 * i - .02, "cross", (), hang=.0)
    F.word("b", "NAHI", NAHI + .06, "red", "white", 3, "centre", .10, rest=lambda c: "c:black")
    # woh machine hi badal deta hai: the whole skin turns
    for i, p in enumerate(("env-coral", "env-gold", "env-teal")):
        F.to(f"d{i}", BADAL + .28 + .10 * i, p, ["coin", "star", "tick"], .13)
    F.word("m", "MACHINE", MACHINE + .10, "cream", "red", 4, "centre", .16, rest=lambda c: "c:coral")
    F.word("b", "", BADAL + .05, flips=3, wave="centre", spread=.30, rest=AWN2)
    # teen alag domains
    F.word("m", "TEEN ALAG", ALAG + .05, "teal", "cream", 4, "left", .30)
    F.word("b", "DOMAINS#", DOMAINS + .05, "coral", "cream", 4, "left", .24, rest=lambda c: "c:cream")
    # roz thoda warm-up: a flip book of a sun, calm
    for i in range(3):
        F.to(f"d{i}", ROZ - .10 + .06 * i, "sun0")
        for k in range(1, 8):
            F.to(f"d{i}", ROZ - .10 + .06 * i + .172 * k, f"sun{k}")
    F.word("m", "", 15.42, flips=1, spread=.10, rest=lambda c: "c:coral")
    F.word("b", "", 15.42, flips=1, spread=.10, rest=AWN2)
    F.word("b", "ROZ THODA#", w(34) + .06, "teal", "cream", 3, "left", .26, gap=.07)
    F.word("m", "WARM-UP", WARMUP + .05, "gold", "ink", 3, "left", .26, rest=lambda c: "c:coral")
    # ab har spin... inbox
    F.word("m", "", 17.28, flips=1, spread=.16, rest=lambda c: "c:gold")
    F.word("b", "", 17.36, flips=1, spread=.16, rest=AWN2)
    F.to("d0", INBOX - .27, "inbox", ["env-coral", "star", "coin", "env-gold"], .16)
    F.to("d1", INBOX + .03, "inbox", ["env-teal", "coin", "star", "env-coral", "tick"], .16)
    F.word("m", "INBOX", INBOX + .06, "green", "white", 4, "centre", .14, rest=lambda c: "c:gold")
    F.word("b", "HAR SPIN", 18.24, "coral", "cream", 3, "left", .20, rest=lambda c: "c:teal")
    F.word("b", "", 19.45, flips=1, spread=.12, rest=AWN2)
    F.to("d2", JACKPOT - .02, "inbox", ["env-gold", "coin", "cherry", "tick", "star", "env-teal", "coin"], gaps=[.17, .17, .17, .20, .24, .30, .42], hang=.20)
    F.word("m", "JACKPOT", JACKPOT + .06, "red", "cream", 5, "centre", .14, rest=lambda c: "c:gold")
    F.word("b", "REPLY#", REPLY + .06, "green", "white", 4, "left", .22, rest=GOLD)
    # machine mailinfra ki. free mein start karo.
    F.word("m", "MAILINFRA", MAILINFRA + .06, "black", "cream", 5, "left", .34)
    for i, (ch, p) in enumerate(((".", "coral"), ("C", "teal"), ("O", "red"))):
        F.to(f"d{i}", KI - .36 + .18 * i, f"L:{ch}:{p}:cream", ["star", "coin"], .15)
    F.words.append((".CO", KI, "d"))
    F.word("b", "", KI - .1, flips=2, rest=AWN2)
    F.word("b", "FREE MEIN#", MEIN - .08, "green", "white", 4, "left", .22, gap=.07)
    # paise tab, jab kaam kare
    F.word("m", "PAISE TAB", TAB + .04, "gold", "ink", 4, "left", .24)
    for i, (ch, p) in enumerate((("J", "coral"), ("A", "red"), ("B", "teal"))):
        F.to(f"d{i}", JAB - .24 + .13 * i, f"L:{ch}:{p}:cream", ["coin"], .14)
    F.words.append(("JAB", JAB, "d"))
    F.word("b", "KAAM KARE#", KARE + .05, "green", "white", 4, "left", .24)
    # one last wave brings the address back
    e = 27.96
    F.word("m", "MAILINFRA", e - .10, "black", "cream", 3, "left", .26)
    for i, (ch, p) in enumerate(((".", "coral"), ("C", "teal"), ("O", "red"))):
        F.to(f"d{i}", e - .16 + .08 * i, f"L:{ch}:{p}:cream")
    F.word("b", "START KARO", e + .06, "red", "white", 3, "left", .26)
    # the skin
    for k, x, z in tiles:
        old = "c:old-maroon" if (int(round((x + .85) * 10)) + int(round(z * 10))) % 2 else "c:old-deepteal"
        F.set0(k, old)
        r, a = math.hypot(x, z - 1.36), math.atan2(z - 1.36, x)
        ray = int(math.floor((a + math.pi) / (2 * math.pi) * 20 + .5)) % 20
        new = "c:" + ("teal", "coral", "deepteal", "coral", "teal", "gold")[ray % 6 if ray < 18 else (ray - 18) * 2]
        t = MACHINE + .20 + 1.02 * (r - .55) / .75 + .03 * fc.h01("w", k)
        F.to(k, t, new, ["c:gold", "c:amber"], .115)
        F.tile_new = getattr(F, "tile_new", {})
        F.tile_new[k] = new
        # jackpot: two rings of gold running out from the third drum, then the colours again
        r2 = math.hypot(x - .37, z - 1.36)
        t = JACKPOT + .10 + .62 * r2 / 1.6
        F.to(k, t, "c:gold", ["c:amber"], .11)
        F.to(k, t + .36, "c:red", (), 0)
        F.to(k, t + .60, "c:gold", (), 0)
        F.to(k, t + 1.0, new, (), 0)
        # the machine keeps breathing: a diagonal ripple in the ending
        for t1, c1 in ((22.45, "c:gold"), (24.55, "c:gold"), (26.90, "c:gold"), (27.80, "c:gold")):
            t = t1 + .50 * ((x + .9) / 1.8 * .5 + (2.4 - z) / 2.0 * .5)
            F.to(k, t, c1)
            F.to(k, t + .26, new)
    for k in F.ev:
        F.ev[k].sort(key=lambda e: e["t0"])
    return F


def problems(F):
    out = []
    for k, ev in F.ev.items():
        for a, b in zip(ev, ev[1:]):
            if b["t0"] < a["t0"] + .02 or b["a"] != a["b"]:
                out.append(f"{k}: {b['b']} leaves at {b['t0']:.2f}, {a['b']} left at {a['t0']:.2f} landed {a['t1']:.2f}")
    return out


def shown(F, key, t):
    top = bot = F.start[key]
    air = []
    for e in F.ev[key]:
        if t < e["t0"]:
            break
        top = e["b"]
        if t >= e["t1"] + .10:
            bot, air = e["b"], []
        else:
            air.append(e)
    return top, bot, air


def angle(e, t, rest):
    s = t - e["t0"]
    fall, h = e["t1"] - e["t0"] - e["hang"], e["hang"]
    if h:                                           # it sticks at the height of the axle, trembles, and gives way
        stop = .52 * fall
        a0 = float(fc.flap_angle(stop, fall, rest))
        if s > stop:
            if s < stop + h:
                return a0 + 3.5 * math.sin((s - stop) * 60) * math.exp(-(s - stop) * 16)
            s -= h
    return float(fc.flap_angle(s, fall, rest, 7.0))


# ---------------------------------------------------------------- things that move
PULLS = [(KHEENCH - .16, .44), (SE - .26, .36), (SPIN - .20, .50)]


def lever(t):
    """angle of the lever: 0 is up, 105 is down towards us"""
    a = -8.0
    for t0, d in PULLS:
        s = t - t0
        if s < 0:
            continue
        down = s / d
        if down < 1:
            a = -8 + 113 * down ** 2 * (3 - 2 * down) - 4 * math.sin(min(1, down * 6) * math.pi) * (down < .17)
        else:
            u = s - d - .10
            back = 1.0 if u < 0 else math.exp(-u * 4.2)
            a = -8 + 113 * back + (3 * math.sin(max(0, u - .7) * 22) * math.exp(-(u - .7) * 7) if u > .7 else 0) + (4 * math.sin(s * 46) * math.exp(-(s - d) * 26))
    return a


def reply(t):
    """the envelope jumps out of the chute and comes to lean on the lip: y, z, lean in degrees, turn"""
    p = (t - (REPLY - .02)) / .42
    if p < 0:
        return None
    q = min(p, 1)
    s = max(0, t - (REPLY + .40))
    wob = 7 * math.exp(-s * 9) * math.sin(s * 30)
    return -.03 - .105 * q, .44 + .30 * q * (1 - q) * 1.5 - .035 * q, 70 * (1 - ease(q)) - 27 * ease(q) + .5 * wob, 16 * (1 - q) - 4


OUT = [TEEN + .02, ALAG + .02, DOMAINS + .02]


def unit(i, t):
    """the drums come out of the machine one by one: x, y"""
    s = t - OUT[i]
    p = 0.0 if s < -.16 else ease((s + .16) / .16) if s < 0 else 1 + .10 * math.sin(s * 34) * math.exp(-s * 13)
    back = ease((t - 15.35) / .01)                       # behind the cut they go half way home
    return (i - 1) * (.345 + .029 * min(p, 1)), -(.15 * p) * (1 - back) - .035 * back


def painted(t):
    return ease((t - (BADAL - .05)) / .30)


# ---------------------------------------------------------------- lamps: (time, values), smooth in between over `s`
BASE = dict(key=1.0, fill=.8, rimr=1.0, riml=1.0, alarm=0.0, gold=.18, row_m=1.0, row_b=1.0, drum=1.0, tray=.6, house=.75, neon=.8, ceil=.5, bulbs=.8, chase=.4, sour=0.0)
LAMPS = [
    (0.0, .1, {}),
    (SPAM - .02, .28, dict(key=.10, fill=.22, rimr=.35, riml=.25, alarm=1.0, gold=0, row_m=.55, row_b=.30, drum=.42, tray=.05, neon=.25, ceil=.05, bulbs=.35, chase=0, sour=1.0)),
    (SPAM + .15, .75, dict(house=.10)),
    (BLOCKED - .05, .30, dict(key=.03, fill=.20, rimr=.25, riml=.25, alarm=.75, row_m=.50, row_b=.18, drum=.38, neon=.08, ceil=0, bulbs=.05, house=.02)),
    (9.42, .30, dict(alarm=.10, key=.30, fill=.60, riml=.7, row_m=.60, row_b=.35, drum=.55, sour=.75)),
    (NAHI - .05, .25, dict(alarm=.55)),
    (11.80, .40, dict(alarm=.0)),
    (MACHINE + .05, .75, dict(key=1.05, fill=.9, rimr=1.1, riml=1.1, gold=.35, row_m=1.0, row_b=1.0, drum=1.0, tray=.7, house=1.0, neon=1.0, ceil=1.0, bulbs=1.0, chase=.5, sour=0.0)),
    (ROZ - .1, 1.2, dict(gold=.55, key=.85, fill=.6)),
    (SPIN, .6, dict(gold=.3, key=1.0, fill=.8)),
    (19.15, .5, dict(key=.35, fill=.35, gold=.10, house=.45, bulbs=.6, row_m=.7, row_b=.6)),
    (JACKPOT, .30, dict(key=1.15, fill=.8, gold=1.0, house=1.35, neon=1.3, ceil=1.8, bulbs=1.7, chase=.85, tray=1.6, row_m=1.0, row_b=1.0, drum=1.05)),
    (22.25, .8, dict(key=1.0, gold=.45, house=1.0, neon=1.0, ceil=1.1, bulbs=1.15, chase=.7, tray=.9)),
]


def lamps(t):
    v = dict(BASE)
    for t0, s, d in LAMPS:
        p = ease((t - t0) / s)
        for k, x in d.items():
            v[k] += (x - v[k]) * p
    return v


def bulb(t, order, L):
    """running light round the outline, soft enough never to strobe"""
    c = .5 + .5 * math.cos(2 * math.pi * (order / 6 - t * 1.15))
    x = L["bulbs"] * (1 - L["chase"] * (1 - c ** 1.6))
    if SPAM < t < MACHINE:                                # after SPAM they die one after another, for good
        d = SPAM + .10 + 1.9 * fc.h01("die", order)
        x *= 1 - ease((t - d) / .22)
    elif MACHINE <= t < MACHINE + 1.4:
        x *= ease((t - MACHINE - .9 * fc.h01("wake", order)) / .3)
    return x


# ---------------------------------------------------------------- cameras: at (what we look at), across (metres that fill the width there), px (where it sits)
V = lambda at, across, fov, az, el, px=(540, 780), ap=6, focus=None, roll=0.0: dict(at=at, across=across, fov=fov, az=az, el=el, px=px, ap=ap, focus=focus, roll=roll)  # noqa: E731
SHOTS = [
    dict(name="hook", t=0.0, a=V((0, 0, 1.27), 1.44, 34, -19, -14, (552, 812), 7), b=V((0, 0, 1.27), 1.31, 34, -11, -10, (550, 812), 7)),
    dict(name="rows", t=2.02, a=V((0, 0, 1.34), 1.46, 52, 28, -28, (524, 770), 6), b=V((0, 0, 1.34), 1.37, 52, 18, -21, (524, 780), 6)),
    dict(name="lever", t=4.12, a=V((1.02, -.10, 1.62), 1.10, 40, 58, -6, (560, 760), 16, (1.02, -.1, 1.7)), b=V((1.02, -.22, 1.52), 1.00, 40, 50, -2, (560, 800), 16, (1.02, -.4, 1.5))),
    dict(name="rake", t=5.10, a=V((-.18, -.05, 1.36), .88, 48, -52, -10, (540, 780), 13, (-.30, -.06, 1.36)), b=V((.19, -.05, 1.36), .86, 48, -38, -7, (540, 780), 13, (.36, -.06, 1.38)), ease="run"),
    dict(name="spam", t=SPAM - .02, a=V((.02, 0, 1.52), 1.24, 58, -33, -17, (545, 760), 9, None, -7.0), b=V((.02, 0, 1.55), 1.10, 58, -27, -14, (545, 760), 9, None, -5.0), kick=8),
    dict(name="room", t=7.25, a=V((.18, 0, 1.22), 2.95, 50, 30, -3, (540, 860), 5), b=V((.18, 0, 1.24), 2.65, 50, 25, -3, (540, 850), 5)),
    dict(name="blocked", t=BLOCKED - .06, a=V((0, 0, 1.50), 1.36, 52, 12, 37, (540, 700), 8, None, 8.0), b=V((0, 0, 1.50), 1.25, 52, 9, 33, (540, 700), 8, None, 5.0), kick=6),
    dict(name="luck", t=9.42, a=V((0, 0, 1.40), 1.34, 30, 46, -4, (528, 790), 10, (.1, 0, 1.4)), b=V((0, 0, 1.40), 1.265, 30, 34, -7, (530, 785), 10, (.1, 0, 1.4))),
    dict(name="rebuild", t=11.80, a=V((0, 0, 1.44), 1.30, 44, -44, -10, (540, 780), 5), b=V((0, 0, 1.30), 2.55, 44, 16, -2, (540, 800), 5), ease="long"),
    dict(name="three", t=13.62, a=V((0, -.05, 1.36), 1.42, 44, 46, -5, (548, 806), 8), b=V((0, -.05, 1.36), 1.34, 44, 37, -4, (548, 806), 8)),
    dict(name="warm", t=15.36, a=V((0, 0, 1.36), .50, 40, -38, -14, (540, 780), 13), b=V((0, 0, 1.367), 1.29, 40, -12, -8, (542, 785), 8), ease="reveal"),
    dict(name="spin", t=16.98, a=V((.86, -.1, 1.46), 1.55, 46, 34, 17, (560, 800), 9, (1.0, -.1, 1.7)), b=V((.80, -.1, 1.42), 1.45, 46, 28, 13, (560, 800), 9, (1.0, -.3, 1.5))),
    dict(name="inbox", t=18.02, a=V((0, 0, 1.50), 1.36, 42, -36, 13, (545, 690), 8), b=V((0, 0, 1.50), 1.25, 42, -30, 10, (545, 690), 8)),
    dict(name="third", t=19.18, a=V((.375, -.05, 1.37), .56, 46, 47, -17, (520, 800), 15, (.37, -.09, 1.37)), b=V((.375, -.05, 1.36), .43, 46, 40, -14, (530, 800), 15, (.37, -.09, 1.36))),
    dict(name="jackpot", t=JACKPOT - .04, a=V((0, 0, 1.62), 1.16, 50, 0, -20, (540, 700), 5), b=V((0, 0, 1.28), 2.45, 50, -14, -6, (540, 800), 5), ease="late", kick=7),
    dict(name="reply", t=21.10, a=V((0, -.08, .74), 1.22, 46, -24, 33, (540, 640), 9, (0, -.08, .74)), b=V((0, -.08, .73), 1.13, 46, -16, 28, (540, 640), 9, (0, -.08, .74))),
    dict(name="offer", t=22.28, a=V((0, 0, 1.367), 1.40, 34, -40, -12, (545, 785), 6), b=V((0, 0, 1.367), 1.275, 34, -5, -4, (541, 785), 5), ease="settle"),
    dict(name="end", t=25.16, a=V((0, 0, 1.367), 1.52, 50, 31, -27, (522, 775), 6), b=V((0, 0, 1.367), 1.29, 50, 4, -5, (538, 785), 5), ease="settle"),
]
for s_, n_ in zip(SHOTS, SHOTS[1:] + [None]):
    s_["f0"] = int(round(s_["t"] * FPS))
    s_["f1"] = int(round(n_["t"] * FPS)) if n_ else N


def shot_of(f):
    return next(s for s in reversed(SHOTS) if s["f0"] <= f)


def camera(s, t):
    """position, right/up/forward, focal length in pixels of a 1080 wide frame, shift, focus distance, aperture"""
    p = (t - s["f0"] / FPS) / ((s["f1"] - s["f0"]) / FPS)
    k = s.get("ease", "soft")
    if k == "soft":
        q = .82 * p + .18 * ease(p)
    elif k == "run":
        q = ease((p - .06) / .62)
    elif k == "reveal":
        q = ease((p - .12) / .30) * .93 + .07 * p
    elif k == "settle":
        q = .80 * ease(p / .62) + .20 * p
    elif k == "late":
        q = ease((p - .30) / .70)
    else:
        q = ease(p * .96 + .02)
    a, b = s["a"], s["b"]
    mix = lambda n: np.asarray(a[n], float) * (1 - q) + np.asarray(b[n], float) * q  # noqa: E731
    at, across, fov, az, el, px, ap, roll = (mix(n) for n in ("at", "across", "fov", "az", "el", "px", "ap", "roll"))
    h = lambda n, *fr: sum(math.sin(2 * math.pi * (fq * t + fc.h01(s["name"], n, i))) * am for i, (fq, am) in enumerate(fr))  # noqa: E731
    lo = ((.17, 1.0), (.39, .55), (.83, .22), (1.7, .06))
    az, el, roll = (math.radians(x) for x in (az + .22 * h("a", *lo), el + .16 * h("e", *lo), roll + .10 * h("r", *lo)))
    f = 960 / math.tan(math.radians(fov) / 2)
    dist = across * f / 1080
    fwd = -np.array([math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)])
    right = np.array([math.cos(az), math.sin(az), 0.0])
    up = np.cross(right, fwd)
    right, up = right * math.cos(roll) + up * math.sin(roll), up * math.cos(roll) - right * math.sin(roll)
    pos = at - fwd * dist
    sy = 0.0
    if s.get("kick"):
        d = t - s["f0"] / FPS
        sy = s["kick"] * math.exp(-d * 13) * math.sin(d * 62)
    fo = np.asarray(a["focus"] or a["at"], float) * (1 - q) + np.asarray(b["focus"] or b["at"], float) * q
    return dict(pos=pos, right=right, up=up, fwd=fwd, f=f, px=(px[0], px[1] + sy), zf=float((fo - pos) @ fwd), ap=float(ap) / 1000)


def project(c, p):
    d = np.asarray(p, float) - c["pos"]
    z = d @ c["fwd"]
    return np.array([c["px"][0] + c["f"] * (d @ c["right"]) / z, c["px"][1] - c["f"] * (d @ c["up"]) / z])
