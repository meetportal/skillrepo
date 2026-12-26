"""An own place in thirty lines: a country road at dusk with trees, a barn and one sign. `build` serves shots with "place": "own"."""
import numpy as np

import drive_places as dp  # tools/ is on the path


def build(W):
    W.height = lambda x, y: 1.5 * np.sin(np.asarray(y) * .02) + dp.fbm(x, y, 3, 4, .012) * np.clip((np.abs(x) - 14) / 60, 0, 1) * 6
    road = W.road("lane", [(0, -60), (0, 40), (12, 130), (-6, 230), (0, 340)], 7.0, 2, "asphalt_dry", pavement=0)
    W.ground(-300, 300, -80, 700, 6, flat=["lane"])
    W.grass("lane", 0, road.length, .2, 9, 10)
    for k in range(260):
        x, y = W.rng.uniform(-140, 140), W.rng.uniform(0, 420)
        if abs(x) > 24:
            dp.cheap_fir(W, (x, y, float(W.height(x, y)) - .3), W.rng.uniform(6, 13), W.rng)
    W.box((30, 120, float(W.height(30, 120)) - .5), (12, 9, 6), "halltimber" if "halltimber" in W.mats else "wood")
    p, d = road.at(200, 6.5)
    W.board((p[0], p[1], p[2] + 2.0), 3.6, 1.3, color=(.02, .16, .07))
    W.word("HOME", (p[0], p[1] - .08, p[2] + 2.25), .8, "flat", width=2.8)
    W.anchors["arm"] = (-4.0, 292.0, float(W.height(0, 292)) + 1.0)       # a barrier: hinge, then what moves
    with W.group("arm"):
        W.box((0, 292, W.anchors["arm"][2] - .08), (8, .1, .18), "steel", bottom=True)
    W.route("way", "lane", 0, road.length, 1.7)
