"""Film A, one wire for the whole building: everything that is drawn on the loft window. Metres on the glass; x right, z up."""
import numpy as np

import board_ink as I
from board_core import h01

EYE_A = (0.0, -2.6, 0.0)      # from here the drawing lies exactly on the building across the street
EYE_B = (1.0, -2.6, 0.0)      # and from here on the three small houses
RISER = -0.48                 # the one wire


def on_glass(x, z, y, eye):
    """where a point of the street shows on the glass, seen from the eye"""
    k = -eye[1] / (y - eye[1])
    return eye[0] + (x - eye[0]) * k, eye[2] + (z - eye[2]) * k


def rects(place, group, eye):
    m = place.get("marks", {}).get(group)
    if not m:
        return []
    out = []
    for r in m:
        a, b = on_glass(r[0], r[3], 23.4, eye), on_glass(r[1], r[2], 23.4, eye)
        out.append((a[0], b[1], b[0], a[1]))                # x0, z0, x1, z1
    return out


def envelope(cx, cz, w, pen=0.012, seed=0, tilt=0.0, flap="shut", fill=None, **k):
    """an envelope as an illustrator draws it: body in one go, flap, the two folds; tilt in degrees"""
    h = w * 0.66
    a = np.radians(tilt)
    def R(p):
        p = np.asarray(p, float) * [w, h]
        return p @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) + [cx, cz]
    out = []
    if fill:
        out += I.hatch(R([(-0.47, -0.45), (0.47, -0.45), (0.47, 0.45), (-0.47, 0.45)]), pen * 1.8, 0.85, 28 + tilt, seed=f"{seed}f")
    out.append(I.pen(R([(-0.5, 0.5), (-0.505, -0.02), (-0.49, -0.5), (0.02, -0.515), (0.5, -0.49), (0.51, 0.0), (0.495, 0.5), (0, 0.51), (-0.53, 0.49)]), pen, False, seed=f"{seed}a", wob=w * 0.006, **k))
    if flap == "shut":
        out.append(I.pen(R([(-0.49, 0.48), (-0.06, -0.02), (0.0, -0.05), (0.06, -0.02), (0.49, 0.48)]), pen, False, seed=f"{seed}b", wob=w * 0.006, **k))
        out.append(I.pen(R([(-0.47, -0.47), (-0.13, 0.02)]), pen * 0.75, False, seed=f"{seed}c", wob=0, **k))
        out.append(I.pen(R([(0.47, -0.46), (0.13, 0.02)]), pen * 0.75, False, seed=f"{seed}d", wob=0, **k))
    else:
        out.append(I.pen(R([(-0.49, 0.5), (-0.05, 1.02), (0.05, 1.02), (0.49, 0.5)]), pen, False, seed=f"{seed}b", wob=w * 0.006, **k))
        out.append(I.pen(R([(-0.36, 0.42), (-0.36, 0.82), (0.36, 0.83), (0.36, 0.42)]), pen * 0.8, False, seed=f"{seed}e", wob=w * 0.004, **k))
    return out


def building(place):
    """the outline an architect would throw over the real house: long lines run past their corners"""
    s = []
    W = rects(place, "main", EYE_A)
    x0, x1, top, base = -0.83, 0.83, 1.27, -1.52
    if W:
        x0, x1 = min(w[0] for w in W) - 0.048, max(w[2] for w in W) + 0.048
        top = max(w[3] for w in W) + 0.10
    s.append(I.pen([(x0 - 0.01, base), (x0, 0.0), (x0, top)], 0.015, seed="bl", speed=5))
    s.append(I.pen([(x0 - 0.05, top), (0, top + 0.006), (x1 + 0.05, top)], 0.017, seed="bt", speed=5))
    s.append(I.pen([(x1, top + 0.03), (x1, 0.0), (x1 + 0.01, base)], 0.015, seed="br", speed=5))
    s.append(I.pen([(x0 - 0.035, top - 0.045), (x1 + 0.035, top - 0.043)], 0.009, seed="bc", speed=6))
    return s


def frames(place, ids, pen=0.0085, eye=EYE_A, group="main", grow=0.012):
    s = []
    W = rects(place, group, eye)
    for i in ids:
        x0, z0, x1, z1 = W[i]
        s += I.box(x0 - grow, z0 - grow, x1 + grow, z1 + grow, pen, 0.010, seed=f"w{group}{i}", speed=5)
    return s


def bill(cx, cz, w):
    """an invoice: a painted sheet with a torn foot, and in black ink BILL, lines, a total. Returns outline, paint, ink"""
    h = w * 1.18
    x0, x1, t, b = cx - w / 2, cx + w / 2, cz + h / 2, cz - h / 2
    teeth = [(x1 - (x1 - x0) * i / 8, b + (0.035 * w / 0.4 if i % 2 else 0)) for i in range(9)]
    line = [I.pen([(x0, b), (x0, t), (x1, t), *teeth], 0.015, False, seed="bill", speed=4)]
    paint = I.hatch([(x0, b + 0.01), (x0, t), (x1, t), (x1, b + 0.01)], 0.040, 0.62, 86, seed="bp", speed=14)
    s = I.write("BILL", cx, t - 0.42 * h, 0.29 * h, 0.026, "centre", seed="bl", speed=6)
    for j, (z, l) in enumerate(((0.56, 0.72), (0.68, 0.56))):
        s.append(I.pen([(x0 + 0.13 * w, t - z * h), (x0 + (0.13 + l) * w, t - z * h)], 0.011, False, seed=f"bl{j}", speed=5))
    s.append(I.pen([(x1 - 0.48 * w, t - 0.84 * h), (x1 - 0.13 * w, t - 0.835 * h)], 0.022, False, seed="tot", speed=5))
    return line, paint, s


def headset(cx, cz, w):
    """support: a head with a headset, talking"""
    r = w * 0.33
    s = [I.ring(cx, cz, r, r * 1.08, 0.015, start=60, turn=375, seed="head", speed=4)]
    s.append(I.pen([(cx - r * 1.12, cz + 0.1 * r), (cx - r * 0.95, cz + r * 0.95), (cx, cz + r * 1.42), (cx + r * 0.95, cz + r * 0.95), (cx + r * 1.12, cz + 0.1 * r)], 0.021, seed="band", speed=4))
    for q in (-1, 1):
        s += I.hatch([(cx + q * r * 0.98, cz + 0.32 * r), (cx + q * r * 1.40, cz + 0.32 * r), (cx + q * r * 1.40, cz - 0.42 * r), (cx + q * r * 0.98, cz - 0.42 * r)], 0.016, 0.7, 80, seed=f"ear{q}")
    s.append(I.pen([(cx + r * 1.2, cz - 0.42 * r), (cx + r * 1.0, cz - r * 0.95), (cx + r * 0.42, cz - r * 0.80)], 0.012, seed="mic", speed=4))
    s.append(I.pen([(cx - 0.38 * r, cz + 0.24 * r), (cx - 0.37 * r, cz + 0.02 * r)], 0.018, False, seed="e1"))
    s.append(I.pen([(cx + 0.34 * r, cz + 0.25 * r), (cx + 0.35 * r, cz + 0.03 * r)], 0.018, False, seed="e2"))
    smile = [I.pen([(cx - 0.42 * r, cz - 0.34 * r), (cx - 0.08 * r, cz - 0.56 * r), (cx + 0.36 * r, cz - 0.36 * r)], 0.014, seed="smile")]
    frown = [I.pen([(cx - 0.36 * r, cz - 0.56 * r), (cx - 0.04 * r, cz - 0.34 * r), (cx + 0.32 * r, cz - 0.54 * r)], 0.014, seed="frown")]
    return s, smile, frown


def hiring(cx, cz, w):
    """hiring: a painted sign on a cord. Returns lines, paint, ink"""
    s = [I.pen([(cx - 0.32 * w, cz + 0.43 * w), (cx, cz + 0.66 * w), (cx + 0.32 * w, cz + 0.43 * w)], 0.010, False, seed="cord", speed=4)]
    paint = I.hatch([(cx - w * 0.52, cz + 0.01 * w), (cx + w * 0.52, cz), (cx + w * 0.52, cz + 0.43 * w), (cx - w * 0.52, cz + 0.42 * w)], 0.040, 0.62, 3, seed="sp", speed=14)
    ink = I.write("HIRING", cx, cz + 0.105 * w, 0.23 * w, 0.022, "centre", seed="hi", speed=6)
    return s, paint, ink


def bubble(cx, cz, w, h, tail=-1, pen=0.014, seed="b"):
    a = [(-0.42, 0.44), (0.05, 0.50), (0.44, 0.42), (0.52, 0.0), (0.43, -0.42), (0.0, -0.47), (-0.16 * -tail, -0.47)]
    pts = [(cx - 0.12 * w, cz + 0.49 * h), (cx + 0.40 * w, cz + 0.46 * h), (cx + 0.50 * w, cz + 0.02 * h), (cx + 0.40 * w, cz - 0.44 * h), (cx + 0.02 * w, cz - 0.47 * h),
           (cx - 0.10 * w, cz - 0.47 * h), (cx - 0.27 * w, cz - 0.80 * h), (cx - 0.24 * w, cz - 0.44 * h), (cx - 0.44 * w, cz - 0.38 * h), (cx - 0.51 * w, cz + 0.02 * h), (cx - 0.41 * w, cz + 0.45 * h), (cx - 0.08 * w, cz + 0.50 * h)]
    return I.pen(pts, pen, seed=seed, speed=5)


def house(x0, z0, x1, z1, seed, pen=0.013):
    """a small house round a real one"""
    m = (x0 + x1) / 2
    return [I.pen([(x0, z0), (x0, z1), (m, z1 + (x1 - x0) * 0.42), (x1, z1), (x1 + 0.004, z0)], pen, False, seed=f"h{seed}", speed=4)]


def layers(place, spec):
    L = {}
    L["building"] = building(place)
    # the wire: out of an envelope at the foot, up the whole house
    up = [(RISER + 0.01, -1.19), (RISER - 0.012, -0.9), (RISER + 0.010, -0.45), (RISER - 0.008, 0.0), (RISER + 0.010, 0.5), (RISER - 0.004, 0.95), (RISER + 0.004, 1.17)]
    L["poster"] = I.write("ONE", 0.11, 0.79, 0.38, 0.064, "centre", seed="one", speed=9) + I.write("WIRE", 0.11, 0.31, 0.38, 0.064, "centre", seed="wi", speed=9)
    L["wire"] = {"strokes": [I.pen(up, 0.030, seed="wire", speed=2.4)], "ppm": 2000}
    # the same wire after it has snapped: a gap, both ends bent away
    L["wire_dead"] = {"strokes": [I.pen([(RISER + 0.004, 1.17), (RISER - 0.004, 0.95), (RISER + 0.010, 0.5), (RISER - 0.004, 0.20), (RISER + 0.030, 0.07), (RISER + 0.090, 0.02)], 0.030, seed="wu", press=(1, 0.35)),
                                  I.pen([(RISER - 0.085, -0.085), (RISER - 0.035, -0.12), (RISER + 0.002, -0.25), (RISER + 0.010, -0.45), (RISER - 0.012, -0.9), (RISER + 0.01, -1.19)], 0.030, seed="wl", press=(0.35, 1))], "ppm": 2000}
    br = []
    for j, z in enumerate((-0.86, -0.51, -0.16, 0.19, 0.54, 0.89)):
        br.append(I.pen([(RISER, z), (0.1, z + 0.008), (0.76, z)], 0.012, seed=f"br{j}", speed=6))
        br.append(I.pen([(RISER, z), (-0.62, z - 0.004), (-0.76, z)], 0.012, seed=f"bl{j}", speed=6))
    L["branches"] = br
    # one line that becomes an envelope
    a, z, w, h = RISER + 0.01, -1.34, 0.42, 0.28
    one = [(-1.09, -1.42), (-0.98, -1.30), (-0.86, -1.36), (-0.77, -1.24), (a - w / 2, z + h / 2)]
    l, r, t, b = a - w / 2, a + w / 2, z + h / 2, z - h / 2
    env = [(l, t), (l + 0.004, b), (r, b + 0.004), (r - 0.003, t), (l, t + 0.003), (a - 0.03, z + 0.012), (a, z), (a + 0.03, z + 0.012), (r, t)]
    p = np.vstack([I.smooth(one, 0.004), I.corners(env, 0.004)])
    L["oneline"] = {"strokes": [I.Stroke(p, 0.017, "one", wob=0.0016, speed=2.0)], "ppm": 3000}
    # what hangs on it
    b1, b2, b3 = bill(RISER + 0.40, -0.37, 0.42)
    L["billing"] = {"strokes": [I.pen([(RISER, -0.42), (RISER + 0.09, -0.40), (RISER + 0.17, -0.42)], 0.016, seed="tb")] + b1, "ppm": 2200}
    L["bill_paint"], L["bill_ink"] = {"strokes": b2, "ppm": 2200}, {"strokes": b3, "ppm": 2200}
    h1, h2, h3 = headset(RISER + 0.41, 0.14, 0.46)
    L["support"] = {"strokes": [I.pen([(RISER, 0.15), (RISER + 0.09, 0.17), (RISER + 0.17, 0.15)], 0.016, seed="ts")] + h1, "ppm": 2200}
    L["smile"], L["frown"] = {"strokes": h2, "ppm": 2200}, {"strokes": h3, "ppm": 2200}
    g1, g2, g3 = hiring(RISER + 0.41, 0.70, 0.46)
    L["hiring"] = {"strokes": [I.pen([(RISER, 0.76), (RISER + 0.08, 0.78), (RISER + 0.15, 0.76)], 0.016, seed="th")] + g1, "ppm": 2200}
    L["sign_paint"], L["sign_ink"] = {"strokes": g2, "ppm": 2200}, {"strokes": g3, "ppm": 2200}
    # the cold mail pushes in: a crowd of envelopes, all on the same line
    for i in range(9):
        w = 0.17 + 0.05 * h01("cw", i)
        L[f"cold{i}"] = {"strokes": envelope(0, 0, w, 0.0125, f"c{i}", tilt=-16 + 32 * h01("ct", i), fill=False, speed=7), "ppm": 2200}
    L["coldword"] = {"strokes": I.write("COLD", RISER + 0.20, -0.88, 0.22, 0.034, seed="co", speed=8) + I.write("EMAIL", RISER + 0.20, -1.16, 0.22, 0.034, seed="em", speed=8), "ppm": 2200}
    # the place where it gives way, drawn for a lens a hand's width away
    zc = 0.02
    f = lambda z: RISER - 0.008 + 0.012 * np.sin((z - zc) * 6)  # noqa: E731
    lo, hi = np.linspace(-0.62, zc - 0.004, 40), np.linspace(zc + 0.004, 0.66, 40)    # the round ends just touch
    L["hot_low"] = {"strokes": [I.Stroke(I.even(np.stack([f(lo), lo], 1), 0.002), 0.030, "hl", wob=0.0008, press=(1, 0.32), speed=9)], "ppm": 5200}
    L["hot_high"] = {"strokes": [I.Stroke(I.even(np.stack([f(hi), hi], 1), 0.002), 0.030, "hh", wob=0.0008, press=(0.32, 1), speed=9)], "ppm": 5200}
    rng = np.random.default_rng(4)
    def spark(i):
        q, r = 6.283 * h01("sq", i), 0.03 + 0.10 * h01("sr", i) ** 1.6
        t = np.linspace(0.12, 1, 14)
        x, z = f(zc) + r * np.cos(q) * t, zc + r * np.sin(q) * t - 0.05 * t * t * (0.4 + h01("sg", i))
        return I.Stroke(I.even(np.stack([x, z], 1), 0.0006), 0.0010 + 0.0022 * h01("sw", i) ** 2, f"sp{i}", wob=0, press=(0.9, 0.1), speed=1.0 + 1.4 * h01("sv", i))
    L["spray"] = {"strokes": [spark(i) for i in range(38)], "ppm": 5200}
    for s in L["spray"]["strokes"]:
        s.at = 0.0
    L["sweat"] = {"strokes": I.drips(np.stack([f(np.linspace(-0.05, 0.16, 40)), np.linspace(-0.05, 0.16, 40)], 1), 3, 0.0068, (0.05, 0.12), "sw3"), "ppm": 5200}
    # everything runs down the glass
    b = L["building"]
    dr = I.drips(b[1].p, 11, 0.012, (0.25, 1.30), "d1") + I.drips(b[3].p, 7, 0.009, (0.15, 0.9), "d2")
    for j in (0, 2, 4, 6, 8, 10):
        dr += I.drips(br[j].p, 4, 0.010, (0.12, 0.75), f"d3{j}")
    L["runs"] = dr
    L["wire_runs"] = I.drips(L["wire"]["strokes"][0].p[-60:], 2, 0.016, (0.5, 1.3), "wr")
    # the right way: three houses, three lines
    hw = place.get("marks", {}).get("houses")              # windows, three a floor, top floor first
    H = [[w[0] - 0.72, w[1] + 0.72, -8.4, 3.2] for w in hw[:3]] if hw else [[9.9, 12.8, -8, 3], [13.1, 16.0, -8, 3], [16.3, 19.2, -8, 3]]
    cs = []
    for j, b in enumerate(H[:3]):
        x0, z0 = on_glass(b[0], b[2], 23.4, EYE_B)
        x1, z1 = on_glass(b[1], b[3], 23.4, EYE_B)
        z0 = max(z0, -1.46)
        L[f"house{j}"] = house(x0 - 0.012, z0, x1 + 0.012, z1, j)
        cs.append(((x0 + x1) / 2, z0, z1, x0, x1))
    src = [cs[0][0] - 0.02, cs[1][0], cs[2][0] + 0.02]
    for j, (m, z0, z1, x0, x1) in enumerate(cs):
        zz = -1.15
        L[f"line{j}"] = {"strokes": [I.pen([(src[j], zz), (src[j] + 0.012, zz + 0.14), (m - 0.012, z0 - 0.12), (m, z0 + 0.13)], 0.026, seed=f"ln{j}", speed=1.6)], "ppm": 2000}
    L["first"] = {"strokes": [I.pen([(1.83, 0.43), (1.98, 0.36), (2.18, 0.44), (2.42, 0.38), (2.70, 0.46), (3.05, 0.41), (3.35, 0.44)], 0.032, seed="first", speed=1.7)], "ppm": 2600}
    for j, (m, z0, z1, x0, x1) in enumerate(cs):
        L[f"mail{j}"] = envelope(src[j], -1.24, 0.25, 0.013, f"ml{j}", speed=6)
        L[f"mailp{j}"] = I.hatch([(src[j] - 0.12, -1.32), (src[j] + 0.12, -1.32), (src[j] + 0.12, -1.16), (src[j] - 0.12, -1.16)], 0.035, 0.62, 4, seed=f"mp{j}", speed=16)
    L["lead"] = {"strokes": envelope(1.62, 0.44, 0.42, 0.018, "lead", tilt=-3, speed=6), "ppm": 2400}
    L["lead_paint"] = {"strokes": I.hatch([(1.42, 0.31), (1.82, 0.30), (1.83, 0.56), (1.42, 0.58)], 0.045, 0.62, 2, seed="ldp", speed=16), "ppm": 2400}
    L["own"] = I.write("OWN", 2.28, 1.05, 0.42, 0.068, "centre", seed="own", speed=9) + I.write("LINES", 2.30, 0.53, 0.42, 0.068, "centre", seed="lin", speed=9)
    # replies: bubbles over the windows of the big house
    W = rects(place, "main", EYE_A)
    L["frames"] = frames(place, range(len(W))) if W else []
    L["feeds"] = [I.pen([(1.09, z), (0.4, z + 0.010), (-0.74, z)], 0.020, seed=f"fd{j}", speed=5) for j, z in enumerate((0.89, -0.16, -0.86))]
    L["rep_fill"] = I.hatch([(-0.93, 0.16), (0.93, 0.18), (0.93, 0.72), (-0.93, 0.70)], 0.050, 0.62, 4, seed="rf", speed=16)
    L["rep"] = I.write("REPLIES", 0, 0.24, 0.402, 0.066, "centre", seed="rep", speed=9, track=0.15)
    for j, (x, z, w, h) in enumerate(((-0.44, 0.96, 0.50, 0.26), (0.40, -0.22, 0.56, 0.28), (-0.32, -0.60, 0.78, 0.28))):
        q = np.linspace(0, 6.283, 28, endpoint=False)
        r = lambda c: np.sign(c) * np.abs(c) ** 0.6  # noqa: E731
        L[f"yes{j}"] = [bubble(x, z, w, h, seed=f"y{j}", pen=0.018)] + I.hatch(np.stack([x + 0.5 * w * r(np.cos(q)), z + 0.49 * h * r(np.sin(q))], 1), 0.042, 0.6, 4, seed=f"yf{j}", speed=22)
        L[f"say{j}"] = I.write(("YES", "SURE", "CALL ME")[j], x, z - 0.068, 0.135, 0.026, "centre", seed=f"yt{j}", speed=8)
    # the offer, on the evening sky above the small houses
    cx = 2.30
    L["panel"] = I.hatch([(cx - 0.90, 0.285), (cx + 0.92, 0.265), (cx + 0.90, 1.47), (cx - 0.92, 1.455)], 0.085, 0.60, 3, seed="pn", speed=30)
    L["start"] = I.write("START", cx, 0.93, 0.46, 0.077, "centre", seed="st", speed=8)
    L["free"] = I.write("FREE", cx, 0.36, 0.46, 0.077, "centre", seed="fr", speed=8)
    L["swash"] = [I.pen([(cx - 0.80, 0.265), (cx - 0.2, 0.295), (cx + 0.82, 0.270)], 0.030, seed="sw", speed=5, dry=0.3)]
    L["slate"] = I.hatch([(cx - 0.92, -0.53), (cx + 0.92, -0.545), (cx + 0.90, 0.24), (cx - 0.92, 0.255)], 0.085, 0.55, 2, seed="sl", speed=34)
    L["address"] = I.write("MAILINFRA.CO", cx, -0.010, 0.215, 0.041, "centre", seed="ad", speed=8, track=0.155)
    L["pay1"] = I.write("YOU DON'T PAY", cx, -0.250, 0.170, 0.031, "centre", seed="p1", speed=8)
    L["pay2"] = I.write("UNTIL IT WORKS", cx, -0.475, 0.170, 0.031, "centre", seed="p2", speed=8)
    return L
