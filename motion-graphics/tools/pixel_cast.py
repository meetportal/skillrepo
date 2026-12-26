"""The company of the pixel stage: envelope fighters, the gatekeeper with its hands, small props, and the paints they wear."""
import functools, math
import numpy as np
from pixel_core import Shape, Paint, V, along, clamp, ease, lerp, noise, rx, ry, rz, turn, text_grid


def paints():
    p = Paint()
    p.add("paper", "#46356A #8C72A2 #C9AFC2 #EEDCD0 #FDF3E0 #FFFFF4", "envelope", 1 / 0.78)
    p.add("sheet", "#5B4A7C #A08DB4 #D5C6D2 #F0E6DD #FFFAEE #FFFFFF")
    p.add("head", "#141C50 #1A2F7C #2446A8 #2F5CCB #4A7CE4 #7CA8F4").add("board", "#0B1238 #121C58 #1A2C7E #2340A4 #2F56C4 #4C78DC").add("leaf", "#082A2C #0C443C #11604A #187E54 #27A060 #56C878")
    p.add("invoice", "#5B4A7C #A08DB4 #D5C6D2 #F0E6DD #FFFAEE #FFFFFF", "lines", 1.0, alt="head")
    p.add("ink", "#0D0820 #171030 #221944 #33285E #4B3D7C #7567A8")
    p.add("glint", "#FFFFFF #FFFFFF", emis=1)
    p.add("boot", "#1E1238 #3A2050 #63324F #93503F #C67A48 #F0B26A")
    p.add("glove", "#3C1232 #7A1B3C #BC2A3C #EC4C40 #FF8258 #FFC48A")
    for n, r in {"blue": "#14205E #1F3E9C #2F68D8 #4C98FF #8CC8FF #DCF3FF", "teal": "#073A45 #0B6266 #129487 #2CC9A2 #7FF0C0 #DCFFE6", "amber": "#5A2312 #94400F #D26E12 #FFA022 #FFCD5C #FFF2B8",
                 "violet": "#2B145E #4B2798 #7443D2 #A06CF6 #CDA4FF #F3E4FF", "red": "#430C2C #7E1132 #C01C36 #F03A3C #FF7A5C #FFC4A0", "green": "#0B3A34 #10614A #1C9058 #3CC468 #92EC86 #E4FFC6",
                 "gold": "#4E2414 #8A4A14 #C8801C #F5B52E #FFE070 #FFFBD0", "cream": "#5A4468 #9C7F92 #D2B6A8 #F3DFC0 #FFF6DC #FFFFF4"}.items():
        p.add(n, r)
        p.add(n + "-cloth", r, "cloth", 1.4)
        p.add(n + "-glow", r.split()[2:], emis=0.62)
    p.add("stone", "#1A1536 #2D2756 #49457A #6C6C9C #9A9FC0 #D8DDE8", "blocks", 0.62)
    p.add("slab", "#140F2C #221C46 #353062 #4E4A80 #7070A2 #A4AAC8", "tiles", 0.62)
    p.add("rock", "#150F2C #251C48 #3C3268 #5B5288 #857FAC #BDBAD4", "rock", 0.8)
    p.add("skin", "#17142F #2A2650 #454371 #696B95 #9BA2BE #DDE4EA", "rock", 1.1)
    p.add("iron", "#120E28 #221D42 #393561 #5C5C88 #8E94B4 #DCE6F0", "metal", 0.7)
    p.add("brass", "#2E1526 #5C2A28 #94522A #CC8834 #F2C055 #FFF0A8")
    p.add("wood", "#1F1230 #3B1F3C #643646 #935248 #C47C52 #EFB573", "planks", 1.6)
    p.add("void", "#07040F #07040F")
    p.add("fire", "#C01C36 #F03A3C #FF7A2C #FFB02E #FFE070 #FFFBD0", emis=0.8)
    p.add("eye", "#430C2C #A81434 #E03038 #FF5A2C #FF9A38 #FFE09A", emis=0.72)
    p.add("tar", "#2A0620 #4C0A2C #7E1038 #BE1C40 #F2503E #FFC07A", emis=0.35, gloss=0.55)
    p.add("water", "#12305E #1D568A #2F87AE #54B8C4 #A0E6D4 #F4FFF0", gloss=0.7)
    return p


SKINS = {"main": ("blue", "glove"), "teal": ("teal", "teal"), "amber": ("amber", "amber"), "violet": ("violet", "violet"), "red": ("red", "red")}


@functools.lru_cache(64)
def envelope(m, small=False):
    s = Shape("env", line=0.0 if small else 1.0)
    return s.box(m, (0, 0, 0), (0.78, 0.54, 0.05 if small else 0.2), 0.03 if small else 0.09)


def limb(s, m, a, b, r, bend=(0, 0, 0)):
    c = (np.asarray(a, float) + b) / 2 + np.asarray(bend, float)
    s.cap(m, a, c, r).cap(m, c, b, r, op=1, k=r * 1.6)


def tails(s, m, root, t, wind=(0, 0.1, -1), n=4, length=0.27, seed=0.0, width=0.125):
    """Two flat ribbon ends that trail along the wind."""
    w = np.asarray(wind, float)
    for k in (0, 1):
        p = np.asarray(root, float) + V(0.09 * (1 - 2 * k), -0.03 * k, 0)
        for i in range(n - k):
            a = 0.12 + 0.10 * i
            d = w + V(math.sin(t * 9 - i * 0.9 + k * 1.7 + seed) * a * 0.6 + 0.22 * (1 - 2 * k), math.sin(t * 7.3 - i * 1.1 + k * 2.4 + seed) * a - 0.16 * i, 0)
            d = d / (np.linalg.norm(d) + 1e-6)
            q = p + d * length
            s.box(m, (p + q) / 2, (width, length / 2 + 0.03, 0.035), 0.03, along(d))
            p = q


POSE = dict(hands=((-0.95, -0.15, 0.55), (0.95, -0.05, 0.6)), feet=((-0.36, 0, 0.1), (0.36, 0, -0.1)), lift=0.0, pitch=0.0, roll=0.0, twist=0.0, squash=0.0, face="fierce", look=(0, 0), wind=(0.35, -0.45, -0.6), blink=0.0)
RUN = lambda t, hz=2.6: dict(feet=((-0.34, max(0, math.sin(t * hz * 6.283)) * 0.42, math.cos(t * hz * 6.283) * 0.62), (0.34, max(0, -math.sin(t * hz * 6.283)) * 0.42, -math.cos(t * hz * 6.283) * 0.62)),
                             hands=((-0.92, 0.0, -math.cos(t * hz * 6.283) * 0.6), (0.92, 0.0, math.cos(t * hz * 6.283) * 0.6)), lift=abs(math.sin(t * hz * 6.283)) * 0.16, pitch=0.22)


def blend(a, b, t):
    a, b = {**POSE, **a}, {**POSE, **b}
    return {k: (b if t > 0.5 else a)[k] if k == "face" else lerp(np.asarray(a[k], float), np.asarray(b[k], float), t) for k in a}


def fighter(S, at, yaw, t, pose={}, skin="main", bag=False, crown=False, size=1.0, flash=0.0, seed=0, emis=1.0, tail=True):
    """An envelope with gloves, boots and a headband. Its front is +z before `yaw`. Hands and feet are in its own space."""
    q = {**POSE, **pose}
    P, (band, glove) = S.paint, SKINS[skin]
    s = Shape("fighter", line=1.0)
    sq = float(q["squash"])
    body = turn(q["twist"], q["pitch"], q["roll"])
    c = V(0, 1.12 + float(q["lift"]) - sq * 0.22, 0)
    b = lambda *p: c + body @ (np.array(p, float) * (1 + sq * 0.16, 1 - sq * 0.3, 1 + sq * 0.16))
    hw, hh, hd = 0.78 * (1 + sq * 0.16), 0.54 * (1 - sq * 0.3), 0.21
    s.box(P["paper"], c, (hw, hh, hd), 0.1, body)
    s.box(P[band + "-cloth"], b(0, 0.31, 0), (hw + 0.035, 0.115, hd + 0.035), 0.06, body)
    if tail:
        s.ball(P[band], b(0.3, 0.31, -hd - 0.05), 0.11)
        tails(s, P[band], b(0.3, 0.31, -hd - 0.08), t, q["wind"], seed=seed)
    f, z, (lx, ly) = q["face"], hd + 0.0, q["look"]
    for e in (-1, 1):
        x, y = e * 0.27 + lx * 0.07, -0.05 + ly * 0.06
        if q["blink"] > 0.5 and f != "happy":
            s.cap(P["ink"], b(x - 0.1, y, z), b(x + 0.1, y, z), 0.034)
        elif f == "happy":
            s.cap(P["ink"], b(x - 0.1, y - 0.03, z), b(x, y + 0.06, z + 0.01), 0.034).cap(P["ink"], b(x, y + 0.06, z + 0.01), b(x + 0.1, y - 0.03, z), 0.034)
        elif f == "hurt":
            s.cap(P["ink"], b(x - e * -0.1, y + 0.09, z), b(x + e * -0.09, y, z), 0.032).cap(P["ink"], b(x + e * -0.09, y, z), b(x + e * 0.1, y - 0.09, z), 0.032)
        else:
            big = 1.28 if f == "shock" else 1.0
            s.ball(P["ink"], b(x, y, z), (0.095 * big, 0.155 * big, 0.05), body)
            s.ball(P["glint"], b(x - 0.03, y + 0.065 * big, z + 0.045), (0.036, 0.05, 0.025), body)
        if f == "fierce":
            s.cap(P["ink"], b(x + e * 0.13, y + 0.25, z + 0.04), b(x - e * 0.13, y + 0.14, z + 0.05), 0.04)
        if f == "shock":
            s.cap(P["ink"], b(x + e * 0.12, y + 0.24, z + 0.04), b(x - e * 0.08, y + 0.31, z + 0.05), 0.032)
    if f == "happy":
        s.ball(P["ink"], b(lx * 0.07, -0.27, z), (0.13, 0.09, 0.04), body).ball(P["red"], b(lx * 0.07, -0.31, z + 0.02), (0.07, 0.04, 0.035), body)
    elif f == "shock":
        s.ball(P["ink"], b(lx * 0.07, -0.31, z), (0.07, 0.1, 0.04), body)
    elif f == "hurt":
        s.ball(P["ink"], b(0, -0.3, z), (0.15, 0.05, 0.04), body)
    else:
        s.cap(P["ink"], b(-0.07 + lx * 0.07, -0.27, z), b(0.08 + lx * 0.07, -0.25, z), 0.03)
    for k, e in ((0, -1), (1, 1)):
        h = V(*q["hands"][k]) + V(0, float(q["lift"]) + 1.12, 0)
        sh = b(e * 0.74, -0.02, 0)
        limb(s, P["ink"], sh, h, 0.075, V(e * 0.16, -0.12, -0.05))
        s.ball(P[glove], h, (0.25, 0.235, 0.27)).cyl(P["cream"], h + (sh - h) * 0.26 / (np.linalg.norm(sh - h) + 0.2), 0.15, 0.06, 0.03, along(sh - h))
        ft = V(*q["feet"][k]) + V(0, 0.13, 0)
        hip = b(e * 0.34, -0.48, 0)
        limb(s, P["ink"], hip, ft + V(0, 0.08, -0.03), 0.085, V(0, 0, 0.07))
        s.ball(P["boot"], ft + V(0, 0, 0.07), (0.17, 0.14, 0.27))
    if bag:
        s.box(P["wood"], b(0, 0.02, -0.62), (0.55, 0.5, 0.36), 0.16, body).box(P["brass"], b(0, 0.12, -0.99), (0.13, 0.1, 0.04), 0.02, body)
        for i, (x, a, h) in enumerate(((-0.28, 0.18, 0.75), (0.05, -0.06, 0.92), (0.32, -0.24, 0.7))):
            s.box(P["invoice"], b(x, h, -0.55 - 0.08 * i), (0.27, 0.36, 0.02), 0.01, body @ rz(a))
    if crown:
        for i in range(5):
            s.cone(P["gold"], b((i - 2) * 0.16, 0.78 - abs(i - 2) * 0.02, 0), 0.13, 0.09, 0.015, body)
        s.box(P["gold"], b(0, 0.62, 0), (0.42, 0.08, 0.16), 0.03, body)
    return S.add(s, at, ry(yaw), size, emis=emis, flash=flash)


FIST, PALM, CUP, REST = (1.0, 1.0, 1.0, 1.0, 1.0), (0.04, 0.0, 0.0, 0.05, 0.1), (0.42, 0.4, 0.4, 0.44, 0.4), (0.25, 0.3, 0.35, 0.42, 0.35)
POINT = (0.0, 1, 1, 1, 0.9)


def hand(S, at, rot, side=1, curl=REST, spread=0.1, size=1.0, glow="eye", flash=0.0, heat=0.0):
    """One stone hand, about 4.4 high open. Palm looks to +z, fingers to +y. side 1 right, -1 left. curl 0 open, 1 closed, first four fingers then thumb."""
    P = S.paint
    s = Shape("hand", line=1.0, noise=(0.05, 1.6), seed=side)
    s.box(P["skin"], (0, 0, 0), (1.12, 1.15, 0.5), 0.34).box(P["iron"], (0, -0.1, -0.44), (0.86, 0.8, 0.16), 0.08)
    s.ring(P[glow], (0, 0, -0.6), 0.42, 0.075, rx(math.pi / 2)).ball(P[glow], (0, 0, -0.58), (0.15, 0.15, 0.07))
    s.cyl(P["brass"], (0, -1.34, 0), 0.86, 0.17, 0.08).cone(P["skin"], (0, -2.1, 0), 0.7, 1.15, 0.74).cyl(P["iron"], (0, -2.75, 0), 1.22, 0.28, 0.1)
    for i in range(4):
        x = (i - 1.5) * 0.58 * side
        a = curl[i] * 1.55
        p, n = V(x, 1.05, 0.02), (0.92, 1.06, 1.02, 0.84)[i]
        r = rz(-(i - 1.5) * spread * side)
        for j, (ln, th) in enumerate(((0.72, 0.29), (0.55, 0.265), (0.42, 0.24))):
            r = r @ rx(a * (0.9, 1.0, 0.75)[j])
            e = p + r @ V(0, ln * n, 0)
            s.box(P["skin"], (p + e) / 2, (th, ln * n / 2 + 0.07, th), 0.11, r)
            if j < 2:
                s.box(P["iron"], (p + e) / 2 - r @ V(0, 0, th * 0.75), (th * 0.72, ln * n * 0.3, 0.1), 0.05, r)
            p = e
    a = curl[4]
    r = rz(side * (0.95 - 0.35 * a)) @ ry(-side * a * 1.15) @ rx(a * 0.45)
    p = V(-side * 0.95, -0.35, 0.12)
    r = rz(side * (0.95 - 0.5 * a)) @ rx(a * 0.95)
    for ln, th in ((0.78, 0.32), (0.62, 0.28)):
        e = p + r @ V(0, ln, 0)
        s.box(P["skin"], (p + e) / 2, (th, ln / 2 + 0.08, th), 0.12, r)
        p, r = e, r @ rx(a * 0.7) @ rz(-side * a * 0.6)
    return S.add(s, at, rot, size, flash=flash, emis=1 + heat)


def boss(S, at, yaw, t, mood=0.0, look=(0, 0), lid=0.0, jaw=0.0, brow=0.0, tilt=0.0, nod=0.0, flash=0.0, size=1.0, blink=0.0, body=True):
    """The gatekeeper: a stone head with one eye and a grille for a mouth. mood 0 angry red, 1 calm green. lid 0 wide open, 1 shut. jaw opens the grille."""
    P = S.paint
    calm = mood > 0.5
    core, dark, lamp = (P["green-glow"], P["green"], "#7CFF9A") if calm else (P["eye"], P["red"], "#FF4A3C")
    R = turn(yaw, nod, tilt)
    s = Shape("head", line=1.0, noise=(0.07, 1.1), seed=2)
    s.box(P["skin"], (0, 0, 0), (2.7, 2.5, 1.9), 0.95).box(P["skin"], (0, -1.9, 0.15), (2.15, 1.0, 1.75), 0.55, op=1, k=0.6)
    s.ball(0, (0, 0.55, 2.0), (1.62, 1.42, 1.0), op=2)
    s.box(0, (0, -1.62, 2.0), (1.75, 0.62 + jaw * 0.3, 0.75), 0.2, op=2)
    S.add(s, at, R, size, flash=flash)
    s = Shape("face", line=1.0)
    s.ring(P["brass"], (0, 0.55, 1.62), 1.5, 0.2, rx(math.pi / 2))
    e = V(look[0] * 0.5, 0.55 + look[1] * 0.42, 1.08)
    s.ball(P["cream"], (0, 0.55, 0.95), (1.36, 1.24, 0.86))
    d = V(look[0] * 0.55, look[1] * 0.5, 1.0); d /= np.linalg.norm(d)
    p = V(0, 0.55, 0.95) + d * V(1.36, 1.24, 0.86) * 0.93
    f = along(d)
    s.cyl(dark, p, 0.82, 0.1, 0.03, f).cyl(core, p + d * 0.05, 0.68, 0.1, 0.03, f)
    s.box(P["void"], p + d * 0.1, (0.36 if calm else 0.56, 0.1, 0.32 if calm else 0.15), 0.05, f).ball(P["glint"], p + d * 0.2 + V(-0.3, 0.32, 0), (0.13, 0.13, 0.06))
    for i in range(7):
        s.cyl(P["iron"], ((i - 3) * 0.48, -1.62, 1.72), 0.12, 0.7 + jaw * 0.3, 0.03)
    s.box(core, (0, -1.62, 1.28), (1.7, 0.55, 0.06), 0.02)
    s.box(P["brass"], (0, -0.98 + jaw * 0.25, 1.82), (1.95, 0.13, 0.16), 0.06).box(P["brass"], (0, -2.28 - jaw * 0.3, 1.82), (1.95, 0.13, 0.16), 0.06)
    for x in (-1.8, 1.8):
        s.ball(P["brass"], (x, -0.98 + jaw * 0.25, 1.98), 0.13).ball(P["brass"], (x, -2.28 - jaw * 0.3, 1.98), 0.13)
    S.add(s, at, R, size, flash=flash)
    s = Shape("lids", line=1.0, noise=(0.03, 1.5), seed=5)
    shut = clamp(max(lid, blink))
    s.box(P["iron"], (0, 0.55 + lerp(1.75, 0.35, shut), 1.62), (1.55, 0.72, 0.5), 0.2, rz(0) @ rx(0.18))
    s.box(P["iron"], (0, 0.55 - lerp(1.42, 0.72, shut), 1.55), (1.3, lerp(0.16, 0.42, shut), 0.45), 0.18, rx(-0.1))
    for e in (-1, 1):
        s.box(P["skin"], (e * 1.12, 2.1 - brow * 0.35, 1.85), (1.25, 0.36, 0.42), 0.16, rz(e * lerp(-0.12, 0.42, brow)))
    S.add(s, at, R, size, flash=flash)
    s = Shape("crest", line=1.0, noise=(0.04, 1.3), seed=8)
    for e in (-1, 1):
        s.cyl(P["iron"], (e * 2.75, 0.4, -0.1), 0.95, 0.3, 0.12, rz(math.pi / 2)).cyl(P["brass"], (e * 3.05, 0.4, -0.1), 0.55, 0.16, 0.06, rz(math.pi / 2)).cyl(core, (e * 3.2, 0.4, -0.1), 0.3, 0.06, 0.02, rz(math.pi / 2))
        s.cone(P["skin"], (e * 2.15, 3.0, -0.5), 1.1, 0.6, 0.1, rz(-e * 0.42)).cyl(P["brass"], (e * 1.98, 2.55, -0.45), 0.6, 0.13, 0.05, rz(-e * 0.42))
    s.box(P["iron"], (0, 2.55, 0.2), (0.75, 0.42, 1.2), 0.15).box(core, (0, 2.62, 1.38), (0.34, 0.16, 0.08), 0.03)
    S.add(s, at, R, size, flash=flash)
    if body:
        s = Shape("chest", line=1.0, noise=(0.1, 0.8), seed=11)
        s.cone(P["skin"], (0, -7.6, -1.0), 4.6, 2.2, 3.7).cyl(P["brass"], (0, -3.15, -0.7), 2.3, 0.22, 0.08)
        for e in (-1, 1):
            s.ball(P["skin"], (e * 4.3, -4.2, -1.0), (2.1, 1.7, 1.9)).box(P["iron"], (e * 4.4, -3.4, -0.8), (1.7, 0.85, 1.6), 0.5, rz(-e * 0.3)).cone(P["brass"], (e * 4.9, -2.3, -0.8), 0.55, 0.4, 0.06, rz(-e * 0.3))
        for i in range(3):
            s.box(P["iron"], (0, -4.6 - i * 1.1, 1.7 + i * 0.14), (1.9 - i * 0.2, 0.36, 0.3), 0.12)
            s.box(core, (0, -4.6 - i * 1.1, 2.02 + i * 0.14), (1.2 - i * 0.2, 0.09, 0.03), 0.02)
        S.add(s, at + ry(yaw) @ V(0, 0, 0) * size, ry(yaw), size)
    up = np.asarray(at, float)
    if shut < 0.95:
        S.lamp(up + R @ V(0, 0.6, 4.4) * size, lamp, 0.42 * (1 - shut * 0.7), 9 * size)
    return S


# ---------- props ----------
def letters(S, text, mat, at, cell, depth=0.5, rot=None, tall=1.0, key=None, drop=None, side=None, rise=None, line=1.0, emis=1.0, gap=1.0, flash=None, turns=None, noise=(0, 1)):
    """A word as solid blocks, one shape a letter. drop/rise/turns/flash: functions of the letter number. Centre of the word at `at`."""
    from pixel_core import text_w
    P = S.paint
    r = np.eye(3) if rot is None else rot
    full = text_w(text) + (len(text) - 1) * (gap - 1)
    x = -full / 2
    boxes = []
    for i, ch in enumerate(text):
        if ch == " ":
            x += 4; continue
        w = text_w(ch)
        s = letter(ch, P[mat], P[side] if side else None, cell, depth, tall, line, noise)
        p = V((x + w / 2) * cell, 0, 0)
        if drop is not None: p = p + V(0, drop(i), 0)
        if rise is not None: p = p + np.asarray(rise(i), float)
        q = r if turns is None else r @ turns(i)
        S.add(s, np.asarray(at) + r @ p, q, emis=emis, flash=flash(i) if flash else 0.0, key=key)
        x += w + gap
    return S


def title(S, text, mat, x, y, wide, high, side="ink", depth=0.35, rot=None, key=True, tune=None, **o):
    """A word of solid letters in front of the picture. x, y centre, wide and high in picture pixels (270 x 480)."""
    from pixel_core import Cam, text_w
    if not hasattr(S, "front"):
        S.front = S.layer()
        S.front.cam = Cam((0, 0, 20), (0, 0, 0), 40)
        S.front.tune = dict(key=dict(dir=(-0.45, 0.7, 0.65), color="#FFF6E0", power=0.62), ambient=("#C8C4F0", 0.34), bloom=0, fog=dict([("from", 90), ("to", 200), ("color", "#000000")]), sea=None)
    u = 32.97
    cell = wide / u / text_w(text)
    return letters(S.front, text, mat, ((x - 135) / u, (240 - y) / u, 0), cell, depth, rot, high / u / (10 * cell), key=text if key else None, side=side, **o)


def plaque(S, x, y, wide, high, mat="ink", rot=None, z=-0.75, rise=(0, 0, 0)):
    """A dark board behind titles when the picture there is busy. Use it after the first title of the frame."""
    u = 32.97
    b = Shape("plaque", line=1.0).box(S.paint[mat], (0, 0, 0), (wide / u / 2, high / u / 2, 0.12), 0.1)
    S.front.add(b, V((x - 135) / u, (240 - y) / u, z) + np.asarray(rise, float), rot)


@functools.lru_cache(400)
def letter(ch, m, side, cell, depth, tall, line, noise=(0, 1)):
    s = Shape("letter", line=line, noise=noise, seed=ord(ch))
    if side is not None:
        g = text_grid(ch)
        s.flat(side, "t:" + ch, g, (0, 0, -0.06), cell, depth, tall=tall)
        k = np.kron(np.pad(g, 1), np.ones((3, 3), bool))
        import cv2
        k = cv2.erode(k.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        s.flat(m, "f:" + ch, k, (0, 0, depth * 0.5), cell / 3, depth * 0.62, tall=tall)
        return s
    return s.flat(m, "t:" + ch, text_grid(ch), (0, 0, 0), cell, depth, tall=tall)


@functools.lru_cache(16)
def invoice(m, head, ink):
    s = Shape("invoice", line=1.0)
    s.box(m, (0, 0, 0), (1.0, 1.3, 0.03), 0.02)
    return s.word(ink, "INVOICE", (0, 0.99, 0.035), 0.036, 0.012, tall=1.35)


@functools.lru_cache(16)
def coin(m, rim, tick):
    s = Shape("coin", line=1.0).cyl(m, (0, 0, 0), 1.0, 0.13, 0.03, rx(math.pi / 2)).ring(rim, (0, 0, 0), 0.94, 0.14, rx(math.pi / 2))
    for z in (0.15, -0.15):
        s.cap(rim, (-0.42, 0.0, z), (-0.1, -0.34, z), 0.1).cap(rim, (-0.1, -0.34, z), (0.46, 0.36, z), 0.1)
    return s


def swarm(S, centres, spins, mat="paper", size=0.6, emis=1.0):
    """Many small envelopes, each a real solid."""
    e = envelope(S.paint[mat], True)
    for c, a in zip(centres, spins):
        S.add(e, c, turn(*a), size, emis=emis)


def company():
    """A sheet of everybody: python tools/pixel_cast.py"""
    import cv2, pathlib
    from pixel_core import Stage, Cam
    import pixel_places as Q
    P, out = paints(), []
    for t, faces in ((0.3, ("fierce", "calm", "happy")), (0.7, ("shock", "hurt", "fierce"))):
        S = Stage(P, Q.LOOKS["day"], t); S.cam = Cam((0, 2.2, 13), (0, 2.6, 0), 40)
        S.add(Q.platform(P), (0, 0, -3))
        for i, f in enumerate(faces):
            fighter(S, ((i - 1) * 1.75, 0, 0), 0.2 - 0.2 * i, t, dict(face=f), ("main", "teal", "amber", "violet", "red", "main")[i + 3 * (t > 0.5)], bag=i == 0, crown=i == 1, size=0.8)
        for i, (n, c) in enumerate((("fist", FIST), ("palm", PALM), ("cup", CUP))):
            hand(S, ((i - 1) * 1.8, 4.9, -1), turn(0.3), 1, c, size=0.42)
        out.append(S.render())
    for mood, kw in ((0, dict(brow=1, jaw=0.6)), (1, dict(brow=-0.1, lid=0.15))):
        S = Stage(P, Q.LOOKS["night" if not mood else "day"], 0.5); S.cam = Cam((1.5, 0, 16), (0, -0.8, 0), 40)
        boss(S, (0, 0, 0), 0.1, 0.5, mood=mood, **kw)
        out.append(S.render())
    f = pathlib.Path("out/pixel/cast.png"); f.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(f), np.repeat(np.repeat(np.hstack(out), 2, 0), 2, 1)[..., ::-1]); print(f)


if __name__ == "__main__":
    company()
