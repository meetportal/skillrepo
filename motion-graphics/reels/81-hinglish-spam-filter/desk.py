"""Reel 81: the spam filter introduces himself, and stamps whatever crosses his desk."""
import desk_props as props
import desk_scene as d
from desk_stage import ASSETS, Stage, reel

t = reel.t
END = 882
PRINTS = [("src/v4/reel81/art.tsx", "FilterArt", range(21))]
P = reel.work / "prints/FilterArt"
png = lambda i: P / f"f{i:04}.png"
MARK = (715 / 1080, 1 - 455 / 680)  # where the stamp sits on an envelope


def page(st, i, h=1528):
    return st.print(i, h, "FilterArt")


def slip(st, i, px, at, x, y, rz, z, seed, w=2.1, **k):
    return st.toss(page(st, i, px), at, x, y, rz, z, seed, w=w, h=w * px / 1080, **{"corner": 0.04, **k})


def hello(a):
    st = Stage(a, sun=(4.4, 140, 34))
    d.prop(ASSETS, "round_spectacles", 0.5, 2.62, -14)
    st.props(None, (-1.2, -2.12, 10))
    b = t(7) - 9
    st.toss(page(st, 0), -40, 0.0, 0.03, 1.5, 0.012, 11, covered=b + 10)
    st.toss(page(st, 1), b, -0.03, 0.0, -2.5, 0.06, 12)
    st.camera()
    return st


def flood(a):
    st = Stage(a, sun=(4.4, 150, 38))
    st.props((-0.95, 2.85, 100), None)
    st.toss(page(st, 2), t(14) - 9, 0.0, 0.3, 2, 0.012, 21, covered=t(14) + 8)
    fronts = [page(st, i, 680) for i in (3, 4, 5)]
    objs = [d.envelope(f"env{i}", fronts[i % 3], st.back, 1.3, 0.82) for i in range(10)]
    st.rain(objs, t(17) - 2, t(22) - 9, 0.035, 0.03, -0.85, 5, 8)
    st.camera((-0.35, -3.0, 4.75), (0.02, -0.15, 0.1), 40, 5.6)
    return st


def verdict(a):
    """Two thumps: the cold email, then the invoice that came from the same address."""
    st = Stage(a, sun=(4.4, 130, 34))
    m = page(st, 6, 680)
    s = st.toss(m, t(22) - 13, 0.0, 0.92, -2, 0.012, 31, w=2.1, h=2.1 * 680 / 1080, dur=8, corner=0.04)
    st.stamp(props.stamp("one", w=1.3, d=0.6), s, m, t(22) + 2, png(6), png(7), at=MARK, turn=5, size=0.42)
    n = page(st, 8, 860)
    q = st.toss(n, t(28) - 8, 0.02, -0.72, 2, 0.012, 32, w=2.1, h=2.1 * 860 / 1080, corner=0.04, covered=t(32) - 2)
    st.stamp(props.stamp("two", w=1.62, d=0.68), q, n, t(31) + 2, png(8), png(9), at=(560 / 1080, 1 - 520 / 860), turn=9, size=0.45)
    slip(st, 10, 334, t(32) - 1, 0.0, 1.42, 2.5, 0.075, 33, w=2.15)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.0, 0), 40)
    return st


def domains(a):
    """Shade, three senders dealt out, then the sun on 'aaram se'."""
    st = Stage(a, room=0.62, sun=(0.0, 140, 33), cool=0.6)
    slip(st, 11, 512, t(37) - 9, 0.0, 1.2, 1.5, 0.012, 41, covered=t(40) - 2)
    for i, (x, y, r) in enumerate([(-0.33, 0.2, -3), (0.33, -0.55, 2.5), (-0.3, -1.3, -2)]):
        st.deal(d.envelope(f"dom{i}", page(st, 13 + i, 680), st.back, 1.5, 0.944, 0.035), t(34) + 6 + i * 11, x, y, r, 0.024 + 0.045 * i, 60 + i)
    slip(st, 12, 512, t(40) - 9, 0.02, 1.2, -1.5, 0.06, 42)
    st.sunrise(t(40) - 4)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def go(a):
    """The other stamp, and the envelope is on its way."""
    st = Stage(a, room=0.62, sun=(10, 140, 33), cool=0.55)
    st.props((0.8, 2.78, 97), None)
    m = page(st, 16, 680)
    w = 2.3
    s = st.toss(m, t(45) - 18, 0.0, 0.35, -2, 0.012, 51, w=w, h=w * 680 / 1080, dur=8, corner=0.04, leave=t(48) - 16)
    st.stamp(props.stamp("in", w=1.42, d=0.66), s, m, t(45) + 3, png(16), png(17), at=MARK, turn=5, size=0.42)
    st.camera((0.1, -1.8, 5.0), (0.0, 0.1, 0), 40)
    return st


def setup(a):
    st = Stage(a, room=0.62, sun=(9, 140, 33), cool=0.5)
    st.props((-0.95, 2.85, 100), None)
    st.toss(page(st, 18), t(48) - 9, 0.0, 0.03, -2, 0.012, 61)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def close(a):
    st = Stage(a, sun=(6.4, 140, 33))
    d.prop(ASSETS, "round_spectacles", 0.5, 2.62, -14)
    st.toss(page(st, 19), t(54) - 9, 0.0, 0.1, 2, 0.012, 71, covered=t(58) + 2)
    slip(st, 20, 532, t(58) - 8, 0.03, -0.42, -3, 0.06, 72, w=2.15)
    st.camera((0.1, -1.9, 5.5), (0.0, 0.02, 0), 41)
    return st


BEATS = {
    "hello": (0, t(14) - 9, hello),
    "flood": (t(14) - 9, t(22) - 13, flood),
    "verdict": (t(22) - 13, t(34) - 6, verdict),
    "domains": (t(34) - 6, t(45) - 18, domains),
    "go": (t(45) - 18, t(48) - 9, go),
    "setup": (t(48) - 9, t(54) - 9, setup),
    "close": (t(54) - 9, END, close),
}
SLAMS = [t(22) + 2, t(31) + 2, t(45) + 3]
