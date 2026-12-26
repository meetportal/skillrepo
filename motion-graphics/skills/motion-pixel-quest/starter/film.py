"""Starter: three shots that use most of the stage once. Copy, then make it your own."""
import math
import pixel_cast as C, pixel_places as Q
from pixel_core import *
from pixel_core import word as W

SECONDS = 6.0
PAINT = C.paints()
PAINT.add("mint", "#0B3B40 #14655E #259A84 #4FCBA6 #9CF0CC #EAFFF0", "cloth", 1.2)   # an own paint
LOOKS = {"dusk": {**Q.LOOKS["dawn"], "ambient": ("#6A5CC8", 0.36), "key": dict(dir=(-0.8, 0.35, 0.4), color="#FFB070", power=0.8)}}   # an own look


def stop(S, t, s):
    """The palm comes down, the word lands on its spoken word, everything shakes."""
    hit = W(0)
    down = ease(t, hit - 0.35, hit - 0.05, "in")
    S.cam = Cam((2.4 - 0.4 * s, 1.4, 11.5), (0, 4.0, -4), 52, roll=-3)
    Q.arena(S)
    C.boss(S, (0, 8.5, -16), 0, S.t2, brow=1, look=(0, -0.8), jaw=0.4 + 0.4 * down)
    C.hand(S, (-0.4, lerp(9, 2.9, down), -1), turn(0, 0.1, 0.05), 1, C.PALM)
    C.fighter(S, (1.5, 0, 4), math.pi - 0.4, S.t2, dict(face="shock", hands=((-0.9, 0.8, 0.3), (0.9, 0.8, 0.3))), bag=True)
    if t > hit - 0.05:
        C.title(S, "BLOCKED", "red", 135, 118, 212, 60, rot=turn(0.1, 0, 0.05), rise=lambda i: V(0, 0, 8 * (1 - ease(t, hit - 0.05, hit + 0.08, "hit"))))
    Q.smoke(S, (-0.4, 0, -1), hit - 0.05, 12, 8)
    Q.burst(S, (-0.4, 0.4, -1), hit - 0.05, 40, 14)
    k = max(0, 1 - (t - hit) / 0.4) * 7 * (t > hit - 0.05)
    S.shake = (k * noise(t * 27, 1), k * noise(t * 27, 7))
    Q.embers(S)


def again(S, t, s):
    """A flight round the ring: near and far things slide past each other."""
    a = lerp(1.0, 0.1, ease(s, 0, 1.7))
    S.cam = Cam(ry(a) @ V(0, lerp(1.2, 3.2, ease(s, 0, 1.7)), 16), (0, 3.6, 0), 50)
    Q.arena(S)
    C.boss(S, (0, 8.5, -17), 0, S.t2, lid=0.3)
    fall = lambda i: 9 * (1 - ease(t, W(1) - 0.15 + i * 0.03, W(1) + 0.03 + i * 0.03, "in"))
    C.letters(S, "ROUND", "gold", (0, 6.4, 0.5), cell_for("ROUND", 208, 16, 50), 0.5, tall=1.4, key="ROUND", side="amber", drop=fall)
    for i, c in enumerate(("teal", "amber", "violet")):
        C.fighter(S, (-2.2 + 2.2 * i, 0, 3), 0.1, S.t2, dict(face="fierce", squash=0.1 * math.sin(t * 8 + i)), c, seed=i)


def answer(S, t, s):
    got = W(4)
    S.cam = Cam((-0.8 + 0.4 * s, 1.1, 7.4), (0, 2.6, 0), 49)
    Q.arena(S, back=False, green=True)
    j = abs(math.sin((t - got) * 8)) * 0.3 if t > got else 0
    C.fighter(S, (0, j, 0), 0, S.t2, dict(face="happy" if t > got else "shock", hands=((-0.8, 0.9, 0.4), (0.8, 0.9, 0.4))), "teal")
    if t > got:
        C.title(S, "REPLY!", "green", 135, 120, 200, 64, rise=lambda i: V(0, 4 * (1 - ease(t, got + i * 0.03, got + 0.2 + i * 0.03, "back")), 0))
        Q.confetti(S, (0, 2.5, -2), got, 90, (4, 4, 2))


SHOTS = [dict(name="stop", at=0.0, fn=stop, look="night", view="low behind"),
         dict(name="again", at=1.8, fn=again, look="dusk", view="orbit", move=True, signature=True),
         dict(name="answer", at=3.9, fn=answer, look="day", view="front close")]
SOUND = [(0.1, "whoosh_big", -10, 0, 0, 0.4), (0.45, "block", 0), (0.5, "slam", -4), (1.8, "day", -10), (2.3, "sign", -3), (W(4), "chime", -3), (W(4) + 0.1, "confetti", -10)]
BEDS = [("storm", 0, 1.8, -28, 0.1), ("dawn", 1.8, 6.0, -24, 0.3)]
