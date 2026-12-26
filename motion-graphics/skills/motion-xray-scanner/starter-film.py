"""Starter: seven seconds that use every kind of shot once. Copy with tools/xray.sh new <id>, then replace the story."""
import numpy as np


def film(f):
    # f.voice(at=0.25); w = f.word     -> w("domain"), w(("domain", 2)), w(12, end=True) are seconds in the film
    f.duration = 7.0

    # 1. split: the real case on one side of the bar, the scanner picture on the other
    s = f.scene("hook", place="hall", theme="night")
    case = s.add("suitcase", color=(0.42, 0.012, 0.016), at=(-1.72, 0, 0))
    s.add("word", text="REPLY", height=0.165, depth=0.05, width=0.37, at=(-0.03, -0.02, 0.47), parent=case, real=False)      # real=False: only the x-ray knows
    nahi = s.add("word", text="NONE", height=0.175, depth=0.05, width=0.37, at=(-0.03, -0.02, 0.95), parent=case, real=False)
    s.show(nahi, 0, False)
    s.show(nahi, 0.5, True)
    s.move(nahi, 0.5, 0.72, at=(-0.03, -0.02, 0.275), ease="fall")
    s.tint(nahi, 0.7, 0.8, "alarm")
    for i in range(14):
        s.add("roller", at=(-2.6 + 0.115 * i, 0, -0.045), real=False)
    f.shot("hook", 0, "split", s, f.cam((-1.62, -1.45, 0.47), (-1.71, 0, 0.345), 36.5), still=True, inside=[case], scan=[(0, -1.56), (0.8, -1.54, "linear"), (1.8, -1.18, "in")], aperture=16)
    f.key("REPLY", 0.1, 2.0, s.things[1])
    f.event("scan", 0, 1.0)
    f.event("thump", 0.72)

    # 2. trace: a short, truly filmed run
    s = f.scene("roll", place="hall", theme="night")
    case = s.add("suitcase", color=(0.42, 0.012, 0.016), at=(-1.6, 0, 0))
    s.ride(case, 1.8, 3.4, 0.9, "linear")                               # belt and case together
    f.shot("roll", 2.0, "trace", s, f.path([(0, (-2.3, -1.0, 0.2), (-1.4, 0, 0.42), 46), (1, (-1.8, -0.85, 0.28), (-0.9, 0.05, 0.44), 45)]), aperture=9)
    f.event("belt", 2.0, 1.0, -3)

    # 3. xray: a flight inside; loose steel lines up to a word at one place only
    s = f.scene("inside")
    s.add("suitcase")
    rng = np.random.default_rng(1)
    for i in range(12):
        s.add("envelope", w=0.16, h=0.11, seed=i % 4, at=(rng.uniform(-.16, .16), rng.uniform(-.08, .08), rng.uniform(.1, .6)), rot=(rng.uniform(-20, 20), rng.uniform(-50, 50), rng.uniform(-30, 30)))
    eye, lock = (0, -0.78, 0.43), 4.8
    for i in range(18):                                                 # len(text) * pieces / 2 pieces
        p = s.add("shards", text="DOMAIN", height=0.155, width=0.385, eye=eye, base=(0, 0, 0.405), pieces=6, spread=(0.8, 1.17), one=i, at=tuple(rng.uniform(-.04, .04, 3)))
        s.move(p, lock - 0.7, lock, at=(0, 0, 0))
        s.tint(p, lock, lock + 0.15, "alarm")
    f.shot("dive", 3.0, "xray", s, f.path([(0, (-0.13, -1.95, 0.62), (0, 0, 0.42), 23), (0.45, (0.3, -1.02, 0.6), (0.02, 0, 0.44), 38, 5), (1, eye, (0, 0, 0.36), 34)], how="inout"), cam_to=lock,
           mood=[(lock - 0.1, 0), (lock + 0.2, 1)])                     # the operator inverts the picture
    f.key("DOMAIN", lock + 0.05, 7.0, box=(130, 520, 950, 880))
    f.event("align", lock, 0.8)
