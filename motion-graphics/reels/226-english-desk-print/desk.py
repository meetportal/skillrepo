"""Reel 226: the printed pages of reel 225, on a real desk. Each beat is one take with one physical event."""
import math

import desk_scene as d
from desk_stage import Stage, reel

t = reel.t
END = 664
# what to print: entry, composition, frames. The pages come from the flat reel 225; envelopes and strips are this reel's own.
PRINTS = [
    ("src/v4/reel225/entry.ts", "RawPrint", [60, 110, 141, 222, 275, 310, 322, 331, 343, 349, 365, 552, 650]),
    ("src/v4/reel226/art.tsx", "DeskArt", range(12)),
]


def raw(st, frame):
    return st.print(frame, 1528, "RawPrint", top=150)


def pages(a):
    """One take: burning page, then the page that dries up, then the one that is snatched away."""
    st = Stage(a)
    st.props()
    st.burn(raw(st, 60), t(3) - 4, t(4), -0.02, 0.05, 2.5, 0.012, 3)
    st.toss(raw(st, 110), t(4) - 9, 0.05, 0.0, -3, 0.06, 11, covered=t(7) + 1)
    st.toss(raw(st, 141), t(7) - 9, -0.04, 0.04, 2, 0.11, 12, leave=t(8) + 9)
    st.camera()
    return st


def bounces(a):
    st = Stage(a, sun=(4.4, 150, 38))
    st.props((-0.95, 2.85, 100), None)
    st.toss(raw(st, 222), t(9) - 9, 0.0, 0.35, -2, 0.012, 21, covered=t(9) + 12)
    face = [st.print(i, 700) for i in range(3)]
    objs = [d.envelope(f"env{i}", face[i % 3], st.back, 1.3, 0.84) for i in range(9)]
    st.rain(objs, t(9) + 5, t(12) - 9, 0.035, 0.03, -0.75, 4, 8)
    st.camera((-0.35, -3.0, 4.75), (0.02, -0.15, 0.1), 40, 5.6)
    return st


def offer(a):
    st = Stage(a, sun=(4.4, 128, 32))
    st.props(None, (1.1, 2.25, 10))
    st.toss(raw(st, 275), t(12) - 9, 0.02, 0.0, 3, 0.012, 31)
    st.camera((0.25, -1.5, 5.4), (0.05, 0.02, 0), 41)
    return st


def one(a):
    st = Stage(a, sun=(4.4, 146, 36))
    st.props((0.8, 2.78, 97), None)
    beats = [(310, t(17) - 9), (322, t(20) - 7), (331, t(21) - 4), (343, t(22) - 6), (349, t(23) - 3), (365, t(24) + 1)]
    spots = [(0, 0.05, 2), (0.07, 0.0, -5), (-0.08, 0.1, 5), (0.07, 0.1, -3), (-0.05, -0.04, 4), (0.02, 0.03, -2)]
    for i, ((page, at), (x, y, r)) in enumerate(zip(beats, spots)):
        st.toss(raw(st, page), at, x, y, r, 0.012 + i * 0.045, 41 + i, dur=7, corner=0.07, covered=beats[i + 1][1] + 7 if i < 5 else None)
    st.camera((-0.15, -2.4, 5.2), (0.0, 0.0, 0), 40)
    return st


# where the six envelopes stop: x, y, degrees
GRID = [(-0.62, 0.42, 1.5), (0.64, 0.38, -2), (-0.64, -0.46, -1), (0.62, -0.5, 1), (-0.6, -1.33, 2), (0.65, -1.38, -1.5)]


def domains(a):
    """Shade for the setup, then the cloud moves and the sun arrives on 'warms'."""
    st = Stage(a, room=0.62, sun=(0.0, 140, 33), cool=0.6)
    for i, (x, y, r) in enumerate(GRID):
        o = d.envelope(f"dom{i}", st.print(3 + i, 700), st.back, 1.18, 0.765, 0.035)
        st.deal(o, t(25) + 4 + i * 8, x, y, r, 0.024, 60 + i)
    st.toss(st.print(9, 365), t(25) - 9, 0.0, 1.36, 1.5, 0.012, 51, 2.3, 2.3 * 365 / 1080, corner=0.04, covered=t(30))
    st.toss(st.print(10, 540), t(30) - 9, 0.02, 1.36, -1.5, 0.055, 52, 2.3, 1.15, corner=0.04, covered=t(32))
    st.toss(st.print(11, 545), t(32) - 9, -0.02, 1.36, 1, 0.095, 53, 2.3, 2.3 * 545 / 1080, corner=0.04)
    st.sunrise(t(32) - 4)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def limits(a):
    """The sun stays out. The page gets a bare desk: on top of white strips and envelopes its outline was lost."""
    st = Stage(a, room=0.62, sun=(11, 140, 33), cool=0.6)
    st.sun.data.angle = math.radians(1.6)
    st.props((-0.95, 2.85, 100), None)
    st.toss(raw(st, 552), t(37) - 9, 0.0, 0.03, -2.5, 0.012, 54)
    st.camera((0.1, -2.0, 5.5), (0.0, 0.02, 0), 40)
    return st


def close(a):
    st = Stage(a, sun=(6.4, 140, 33))
    st.props()
    st.toss(raw(st, 650), t(39) - 9, 0.0, 0.03, 2, 0.012, 71)
    st.camera((0.1, -1.9, 5.5), (0.0, 0.02, 0), 41)
    return st


# first frame, last frame, setup. Cuts sit just before a page leaves the hand.
BEATS = {
    "pages": (0, t(9) - 9, pages),
    "bounces": (t(9) - 9, t(12) - 9, bounces),
    "offer": (t(12) - 9, t(17) - 9, offer),
    "one": (t(17) - 9, t(25) - 9, one),
    "domains": (t(25) - 9, t(37) - 9, domains),
    "limits": (t(37) - 9, t(39) - 9, limits),
    "close": (t(39) - 9, END, close),
}
