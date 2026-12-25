"""Reel 82: nobody lifts the heaviest weight on day one. The page burns when a new inbox tries; a pen ticks off the slow way."""
import json
import math

import desk_props as props
import desk_scene as d
from desk_stage import ASSETS, Stage, reel
from mathutils import Vector

t = reel.t
END = 888
PRINTS = [("src/v4/reel82/art.tsx", "GymArt", range(12))]
P = reel.work / "prints"
WOOD = dict(wood="wood_table_001", tint=0.8)


def page(st, i, h=1528):
    return st.print(i, h, "GymArt")


def slip(st, i, px, at, x, y, rz, z, seed, w=2.1, **k):
    return st.toss(page(st, i, px), at, x, y, rz, z, seed, w=w, h=w * px / 1080, **{"corner": 0.04, **k})


def gym(a):
    st = Stage(a, sun=(4.4, 142, 34), **WOOD)
    st.props(None, (-1.2, -2.12, 10))
    b = t(8) - 8
    st.toss(page(st, 0), -40, 0.0, 0.03, -2, 0.012, 11, covered=b + 9)
    st.toss(page(st, 1), b, 0.03, 0.0, 3, 0.06, 12, dur=9)
    st.camera()
    return st


def burnt(a):
    st = Stage(a, sun=(4.4, 134, 34), **WOOD)
    st.props()
    st.burn(page(st, 2), t(17) - 2, t(22) + 1, -0.02, 0.05, 2, 0.012, 21, at=t(10) - 9)
    st.toss(page(st, 3), t(22) - 9, 0.03, 0.0, -2.5, 0.06, 22)
    st.camera()
    return st


def little(a):
    """Shade, then the sun comes out on 'warm-up'; a small card for today, a bigger one for tomorrow."""
    st = Stage(a, room=0.62, sun=(0.0, 140, 33), cool=0.6, **WOOD)
    slip(st, 4, 354, t(24) - 9, 0.0, 1.45, -1.5, 0.012, 31)
    slip(st, 5, 800, t(26) - 9, -0.3, 0.52, 2.5, 0.012, 32, w=1.45)
    slip(st, 6, 800, t(28) - 9, 0.08, -0.85, -2, 0.06, 33, w=2.1)
    st.sunrise(t(24) + 4)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def ticks(a):
    st = Stage(a, room=0.62, sun=(7, 140, 33), cool=0.5, **WOOD)
    j = json.loads((P / "ticks/ink.json").read_text())
    files = {int(k): P / "ticks" / v for k, v in j["files"].items()}
    lo, hi = min(files), max(files)
    crop = lambda v: 1 - (1 - v) * 1920 / 1528
    part = {int(k): (b[0], crop(b[1]), b[2], crop(b[3])) for k, b in j["changed"].items()}
    m = d.paper_material("calendar", files[lo], crop=(1 - 1528 / 1920, 1))
    s = st.toss(m, t(31) - 11, 0.0, 0.03, -1.5, 0.012, 41, corner=0.06)
    st.living(s, m, lambda f: files[max(lo, min(hi, f))], lambda f: part.get(f, (0.5, 0.5, 0.5, 0.5)))
    tips = {int(k): (u, crop(v), down) for k, (u, v, down) in j["tip"].items()}
    order = sorted(tips)
    away = Vector((2.6, -2.4, 1.3))
    for i, f in enumerate(order):
        if i == 0 or f - order[i - 1] > 1:
            st.sound(f, "06-pen-short", (-17, -18.5, -16.5)[i % 3])

    def tip(f):
        if f in tips:
            u, v, down = tips[f]
            return st.on(s, u, v, f, 0.004 if down else 0.05)
        before, after = [k for k in order if k < f], [k for k in order if k > f]
        if before and after:
            x, y = before[-1], after[0]
            u = (f - x) / (y - x)
            p = tip(x).lerp(tip(y), u * u * (3 - 2 * u))
            p.z += min(0.32, 0.03 * (y - x)) * math.sin(math.pi * u)
            return p
        if after and after[0] - f <= 11:
            u = 1 - (after[0] - f) / 11
            return away.lerp(tip(after[0]), 1 - (1 - u) ** 2.4) + Vector((0, 0, 0.25 * math.sin(math.pi * u)))
        if before and f - before[-1] <= 11:
            u = (f - before[-1]) / 11
            return tip(before[-1]).lerp(away, u**2) + Vector((0, 0, 0.3 * math.sin(math.pi * u)))
        return None

    def pose(f):
        p = tip(f)
        return p and props.held(p, -40 + 5 * p.x + 2.2 * math.sin(f * 0.21), 47 + 2.0 * p.y, 30)

    st.movers.append((props.pen(), pose))
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def inbox(a):
    st = Stage(a, room=0.62, sun=(9, 140, 33), cool=0.5, **WOOD)
    st.props((-0.95, 2.85, 100), None)
    b = t(42) - 9
    st.toss(page(st, 8), t(39) - 11, 0.0, 0.03, 2, 0.012, 51, covered=b + 10)
    st.toss(page(st, 9), b, 0.0, 0.0, -2, 0.06, 52)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def close(a):
    st = Stage(a, sun=(6.4, 140, 33), **WOOD)
    st.props((0.8, 2.78, 97), None)
    st.toss(page(st, 10), t(48) - 9, 0.0, 0.1, 2, 0.012, 61, covered=t(52) + 2)
    slip(st, 11, 532, t(52) - 8, 0.03, -0.42, -3, 0.06, 62, w=2.15)
    st.camera((0.1, -1.9, 5.5), (0.0, 0.02, 0), 41)
    return st


BEATS = {
    "gym": (0, t(10) - 9, gym),
    "burnt": (t(10) - 9, t(24) - 9, burnt),
    "little": (t(24) - 9, t(31) - 11, little),
    "ticks": (t(31) - 11, t(39) - 11, ticks),
    "inbox": (t(39) - 11, t(48) - 9, inbox),
    "close": (t(48) - 9, END, close),
}
