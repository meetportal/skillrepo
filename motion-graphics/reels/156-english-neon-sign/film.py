"""Reel 156: a shop sign says SPRING CAMPAIGN until its letters die and it says SPAM. The sign, the camera and the timing live here."""
import math

RED, SEA, WHITE, GREEN, GOLD = (1, .085, .018), (.03, .62, .80), (.95, .80, .62), (.06, 1, .22), (1, .42, .06)
BASE = -.125  # the front of the cabinet
TOP, LOW = ("SPRING", .345, -.815, 1.675), ("CAMPAIGN", .268, -.815, 1.315)


class View:
    """A camera position held for one or more shots: from and to are (eye, looked at, frame width in metres at that point)."""

    def __init__(self, stage, a, b, stop=0, n=2):
        self.stage, self.a, self.b, self.stop, self.n = stage, a, b, stop, n

    def plates(self):
        return [i / (self.n - 1) for i in range(self.n)]

    def pose(self, u):
        mix = lambda p, q: tuple(x + (y - x) * u for x, y in zip(p, q))
        eye, to = mix(self.a[0], self.b[0]), mix(self.a[1], self.b[1])
        width = self.a[2] + (self.b[2] - self.a[2]) * u
        return eye, to, math.dist(eye, to) / (width * 1920 / 1080)  # focal length in frame heights

    def focus(self, u):
        return self.pose(u)[1]


VIEWS = {
    "wide": View("one", ((.10, -4.3, .80), (0, 0, 1.33), 2.26), ((.02, -3.95, .84), (0, 0, 1.36), 2.14)),
    "row": View("one", ((-.02, -1.45, 1.00), (-.28, BASE, 1.20), 1.20), ((.06, -1.42, 1.00), (-.24, BASE, 1.20), 1.18), stop=2.2),
    "replies": View("three", ((.20, -1.50, 1.00), (.02, BASE, 1.20), 1.36), ((.44, -1.46, 1.00), (.14, BASE, 1.20), 1.32), stop=2.2),
    "rake": View("one", ((-1.25, -1.45, 1.20), (-.30, BASE, 1.36), 1.80), ((-1.00, -1.52, 1.24), (-.24, BASE, 1.36), 1.80), stop=2.8),
    "tight": View("one", ((-.34, -2.3, 1.10), (-.38, BASE, 1.515), 1.12), ((-.38, -2.1, 1.14), (-.40, BASE, 1.52), 1.05), stop=4),
    "box": View("one", ((.30, -1.35, .50), (0, -.14, .64), .74), ((.20, -1.25, .52), (0, -.14, .63), .68), stop=2.8),
    "boxes": View("three", ((-.34, -1.85, .58), (0, -.14, .70), 1.46), ((-.10, -1.80, .60), (0, -.14, .70), 1.40), stop=2.8),
    "warm": View("three", ((1.20, -1.55, 1.28), (.30, BASE, 1.49), 1.86), ((.95, -1.62, 1.26), (.22, BASE, 1.49), 1.88), stop=2.8),
    "alive": View("three", ((-.06, -3.95, .84), (0, 0, 1.36), 2.14), ((.05, -4.2, .80), (0, 0, 1.34), 2.24)),
    "cta": View("cta", ((.06, -4.1, .92), (0, 0, 1.36), 2.24), ((-.02, -3.8, .96), (0, 0, 1.40), 2.10)),
}


def build(st, name):
    import neon_type as nt
    if name == "cta":
        for s in nt.envelope(.27, .20):
            st.tube(s, -.72, 2.22, 0, SEA, "mail")
        st.text("Mailinfra", .235, -.34, 2.20, 0, WHITE, "mail", each=False)
        st.text("START", .42, 0, 1.68, 0, GOLD, "start", gap=.27, trough=.036, r=.0085, center=True, each=False)
        st.text("FREE", .42, 0, 1.16, 0, GOLD, "free", gap=.34, trough=.036, r=.0085, center=True, each=False)
        st.tube(nt.pill(1.36, .24, .10), -.68, .825, 0, SEA, "pill")
        st.text("mailinfra.co", .14, 0, .893, 0, WHITE, "url", center=True, each=False, r=.0052)
        st.text("ONLY PAY", .095, 0, .665, 0, WHITE, "pay", center=True, each=False, r=.0045)
        st.text("WHEN IT WORKS", .095, 0, .515, 0, WHITE, "pay", center=True, each=False, r=.0045)
        return
    st.box((2.0, .115, 1.22), (0, -.0675, 1.555), st.metal, .012)
    for w, h, g in ((1.93, 1.15, "rim"), (1.86, 1.08, "rim")):
        st.tube(nt.pill(w, h, .09), -w / 2, 1.555 - h / 2, BASE, SEA, g, lift=.022, r=.0052)
    for words, cap, x, z in (TOP, LOW):
        st.text(words, cap, x, z, BASE, RED, "t" if words == "SPRING" else "c", gap=.335 if words == "SPRING" else .225, trough=.0295)
    st.text("REPLIES", .11, -.80, 1.095, BASE, WHITE, "replies", gap=.26, each=False, r=.0048)
    for k in range(3):
        for s in nt.envelope(.25, .155):
            st.tube(s, -.03 + k * .30, 1.075, BASE, GREEN, f"e{k}", lift=.026, r=.0055)
    for s in nt.envelope(.56, .40):
        st.tube(s, -.28, 2.24, 0, SEA, "crown", lift=.05)
    if name == "one":
        tops = st.transformer(0, .62, .44, .27, ("YOUR REAL", "DOMAIN"), "main", "lamp", (1, .05, .01))
        for k in range(9):  # everything hangs on one box
            st.cable(tops[k % 3], (-.62 + k * .155, -.06, .95), sag=.05 + .02 * (k % 3), bow=.01 * (k - 4))
        st.flash((.115, -.10, .84))
    else:
        for k, x in enumerate((-.43, 0, .43)):
            tops = st.transformer(x, .62, .36, .25, ("SENDING", "DOMAIN"), f"send{k}", f"lamp{k}", (.05, 1, .2))
            for t in (tops[0], tops[2]):
                st.cable(t, (t[0], -.06, .95), sag=.012)


# ---- timing: every event hangs on a word of the voice
import json
import pathlib
import random

VO_AT = .3
WORDS = json.loads((pathlib.Path(__file__).resolve().parents[2] / "studio/public/vo/156-english-neon-sign/words.json").read_text())
w = lambda i, plus=0: round((WORDS[i]["start"] + VO_AT) * 30) + plus
END = round((WORDS[-1]["end"] + VO_AT) * 30) + 58


class Shot:
    def __init__(self, view, start, u0=0.0, u1=1.0, rain=1.0, gain=1.0, linear=False):
        self.view, self.start, self.u0, self.u1, self.rain, self.gain, self.linear, self.end = view, start, u0, u1, rain, gain, linear, END


SHOTS = [
    Shot("wide", 0), Shot("row", w(7, -4), rain=.5), Shot("rake", w(10, -4)), Shot("tight", w(15, -5)), Shot("box", w(18, -5), rain=.5),
    Shot("boxes", w(27, -5), rain=.6), Shot("warm", w(34, -5)), Shot("alive", w(42, -6)), Shot("replies", w(44, -5), rain=.5), Shot("cta", w(46, -6), rain=.8),
]
for a, b in zip(SHOTS, SHOTS[1:]):
    a.end = b.start

FAIL, FAIL2, SPAM, FIX, WARM = w(12, 2), w(14, 2), w(15, -5), w(27, -5), w(34)
OVER = 335  # above the sign, for the shots where it hangs lower
CAPTIONS = [(w(a, -1), w(b, -6) if b < len(WORDS) else END, t, *y) for a, b, t, *y in (  # "spam" has no caption: the sign says it
    (0, 3, "You hit send"), (3, 7, "on the big campaign."), (7, 9, "One reply."), (9, 10, "Nice."), (10, 11, "Then...", OVER), (11, 13, "Delivery failed.", OVER), (13, 15, "Delivery failed.", OVER),
    (18, 23, "Because it all went out"), (23, 27, "from your real domain."), (27, 28, "So."), (28, 31, "Cold email gets"), (31, 34, "its own domains."), (34, 37, "Warmed up first,", 300),
    (37, 42, "sent at a safe pace.", 300), (42, 44, "Same list."), (44, 45, "Reply."), (45, 46, "Reply."), (46, 52, "Mailinfra sets it up for you.", OVER))]


def noise(seed, f):
    return random.Random(f"{seed}/{f}").random()


def strike(f, at, seed):
    """Gas catching: a few short flashes, then it holds, a little bright at first."""
    k = f - at
    if k < 0:
        return 0.0
    if k < 9:
        return (.9 if noise(seed, k // 2) < .25 + k * .09 else .06)
    return 1 + .18 * math.exp(-(k - 9) / 8)


def die(f, at, seed, long=12):
    """A tube starved of current: it stutters, sinks, and goes out."""
    k = f - at
    if k < 0:
        return 1.0
    if k >= long:
        return 0.0
    return (1 - k / long) * (1.15 if noise(seed, k) > .45 else .10)


def rise(f, at, long):
    x = min(1.0, max(0.0, (f - at) / long))
    return x * x * (3 - 2 * x)


KEEP = ("t0", "t1", "c1", "c2")
LETTERS = [f"t{i}" for i in range(6)] + [f"c{i}" for i in range(8)]
OFF = {"t2": FAIL, "t3": FAIL + 5, "t4": FAIL + 3, "t5": FAIL + 9, "c0": FAIL2 - 8, "c3": FAIL2, "c4": FAIL2 + 4, "c5": FAIL2 + 2, "c6": FAIL2 + 8, "c7": FAIL2 + 6}
OTHER = {"replies": FAIL2 - 14, "e0": FAIL - 16, "crown": FAIL + 14, "rim": FAIL2 + 9}
ON = {**{g: 7 + (i * 5) % 9 + i // 3 for i, g in enumerate(LETTERS) if g not in KEEP}, "rim": 15, "crown": 20, "replies": 23}
WARMUP = {g: WARM - 2 + i * 4 for i, g in enumerate(LETTERS)}


def tube(g, f):
    steady = .985 + .03 * noise(g, f)  # the mains never holds quite still
    if g in KEEP and f < FIX:
        if f < 12:
            return steady * (1.0 if noise("start" + g, f // 2) > .22 else .35)
        if f >= FAIL2:  # what is left of the sign, sick
            dip = noise("sick", f // 2)
            return steady * (.30 if dip < .10 else .74 if dip < .28 else 1.0)
        return steady
    if g in LETTERS:
        if f < FIX:
            return steady * strike(f, ON[g], g) * die(f, OFF[g], g)
        return steady * (.015 * rise(f, WARMUP[g] - 6, 5) + 1.0 * rise(f, WARMUP[g], 34) ** 1.6)
    if g in ("rim", "crown", "replies"):
        if f < FIX:
            return steady * strike(f, ON[g], g) * die(f, OTHER[g], g, 16)
        return steady * {"rim": strike(f, w(33, 2), "rim2"), "crown": strike(f, WARM + 30, "crown2"), "replies": strike(f, w(41), "rep2")}[g]
    if g in ("e0", "e1", "e2"):
        if f < FIX:
            return steady * strike(f, w(8, -1), "e0") * die(f, OTHER["e0"], "e0") if g == "e0" else 0.0
        return steady * strike(f, {"e0": w(43), "e1": w(44, 1), "e2": w(45, 1)}[g], g + "b")
    if g == "lamp":
        return .9 if f < FAIL else (1.3 if (f // 4) % 2 else .15)
    if g.startswith("lamp"):
        return 1.2 * (f >= LAMPS[int(g[4])])
    return steady * strike(f, {"mail": w(46, -2), "start": w(52, -1), "free": w(53, -1), "pill": w(55, -4), "url": w(55), "pay": w(56)}[g], g)


ARCS = [w(18, 6), w(20, 3), w(24, -2), w(25, 4), w(26, 6)]


def level(g, f):
    if g == "amb":
        return .55
    if g == "street":
        return .62
    if g == "arc":
        return sum(26 * math.exp(-(f - a) / 1.6) * (.4 + noise("arc", f)) for a in ARCS if 0 <= f - a < 9)
    x = tube(g, f)
    return (x, x * min(1, .55 + .45 * x), x * min(1, .55 + .45 * x))  # a weak tube is a deeper colour


def exposure(f):
    """The camera opens up when the street goes dark, and closes again."""
    dark = rise(f, FAIL2 + 6, 20) * (1 - rise(f, WARM + 6, 40))
    return .92 + .55 * dark


SPARKS = [(FAIL, (-.02, -.17, 1.70), 34, 1), (FAIL2, (.10, -.17, 1.34), 44, 2)] + [(a, (.115, -.12, .84), 30, 10 + i) for i, a in enumerate(ARCS)]
SMOKE = [(w(18, -5), FIX, (.115, -.09, .82), .85)]
JOLTS = [(FAIL, .5), (FAIL2, .8), (ARCS[0], .6), (ARCS[2], .5)]
LAMPS = [w(29), w(31), w(33)]
BELLS = [(w(8, -1), 880, .10), (w(43), 880, .08), (w(44, 1), 1108.73, .11), (w(45, 1), 1318.51, .11), (w(55), 1760, .05)]
