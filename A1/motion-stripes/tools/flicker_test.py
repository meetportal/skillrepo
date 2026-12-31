"""Measure when flat parallel colour bands flicker, blur or strobe after social-app compression.

Each clip is drawn with numpy, encoded twice (x264 1080x1920 at 1.9 Mbit/s, then 540x960 at
600 kbit/s), decoded at 270 px width and compared with the ideal clip at that size.

    .venv/bin/python tools/flicker_test.py [--quick] [--angle 20]

Every table value is the worst clip of its row, in % of the drawn contrast unless noted:
  keep    contrast left (brightness of the pattern's fundamental)
  error   rms brightness error against the ideal: ringing and soft edges
  fringe  the same over red, green and blue: colour bleeding across edges
  flick   rms frame-to-frame change of the error that does not travel with the bands
  seen    measured step per frame in periods; a minus sign means it runs backwards
  back    share of motion energy running backwards when each frame is held on the display
  swings  brightness swings of the whole frame per second (over 2 of 255 levels)
"""
import argparse
import os
import subprocess
import tempfile

import cv2
import numpy as np

W, H, FPS, SKIP = 1080, 1920, 30, 5
PAIRS = {"strong": ("#3A1F1A", "#F4E04D"), "middle": ("#33424A", "#F0B79A"), "low": ("#7F9183", "#F6F1E6")}
LUMA = np.array([0.114, 0.587, 0.299], np.float32)  # BGR
WIDTHS, SPEEDS = (8, 12, 16, 24, 36, 54, 72, 108), (0.05, 0.1, 0.2, 0.25, 0.33, 0.4, 0.5, 0.6)
MIN_KEEP, MAX_ERROR, MAX_FLICK, MAX_BACK = 90, 5, 1.5, 20  # what counts as clean, a judgement


def bgr(code):
    return np.array([int(code[i:i + 2], 16) for i in (5, 3, 1)], np.float32)


def distance(angle):
    """Position of every pixel along the direction of movement, in px."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    return x * np.cos(np.radians(angle)) + y * np.sin(np.radians(angle))


def draw(dist, width, shift, pair):
    """Equal bands with one-pixel antialiased edges; width None draws a single edge."""
    signed = shift - dist if width is None else np.abs(np.mod(dist - shift, 2 * width) - width) - width / 2
    cover = (np.clip(signed + 0.5, 0, 1) * 255).astype(np.uint8)
    a, b = map(bgr, pair)
    ramp = np.linspace(0, 1, 256)[:, None]
    return cv2.LUT(cv2.merge([cover] * 3), np.rint(a + (b - a) * ramp).astype(np.uint8)[None])


def ffmpeg(*args, **kw):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-filter_threads", "1", "-threads", "1", *args], **kw)


def x264(rate):
    return ["-c:v", "libx264", "-preset", "veryfast", "-threads", "2", "-pix_fmt", "yuv420p", "-g", "30", "-b:v",
            f"{rate}k", "-maxrate", f"{rate * 3 // 2}k", "-bufsize", f"{rate * 2}k"]


def through_app(dist, width, shifts, pair, tmp):
    """Return (ideal, decoded) clips as float arrays at 270x480."""
    one, two = f"{tmp}/1.mp4", f"{tmp}/2.mp4"
    enc = ffmpeg("-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", *x264(1900), one,
                 stdin=subprocess.PIPE)
    ideal = []
    for shift in shifts:
        frame = draw(dist, width, shift, pair)
        enc.stdin.write(frame.tobytes())
        ideal.append(cv2.resize(frame, (270, 480), interpolation=cv2.INTER_AREA))
    enc.stdin.close()
    if enc.wait() or ffmpeg("-i", one, "-vf", "scale=540:960", *x264(600), two).wait():
        raise SystemExit("ffmpeg could not encode")
    raw = ffmpeg("-i", two, "-vf", "scale=270:480:flags=area", "-f", "rawvideo", "-pix_fmt", "bgr24", "-",
                 stdout=subprocess.PIPE).communicate()[0]
    seen = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270, 3)
    return np.array(ideal, np.float32)[SKIP:], seen.astype(np.float32)[SKIP:]


def rms(a):
    return float(np.sqrt(np.mean(np.square(a))))


def measure(ideal, seen, small, width, shifts, pair):
    """The numbers of one clip; small is the distance map at 270x480 in full-size px."""
    a, b = map(bgr, pair)
    contrast, colour = abs((b - a) @ LUMA) / 100, rms(b - a) / 100
    luma = seen @ LUMA
    diff = luma - ideal @ LUMA
    # Take away the error that sits still relative to the bands, so only real flicker is left.
    place = small - np.asarray(shifts[SKIP:], np.float32)[:, None, None]
    place = np.clip(place, -64, 63) + 64 if width is None else np.mod(place, 2 * width) * 64 / width
    place = np.minimum(place, 127).astype(int)
    steady = np.bincount(place.ravel(), diff.ravel(), 128) / np.maximum(np.bincount(place.ravel(), minlength=128), 1)
    out = dict(error=rms(diff) / contrast, fringe=rms(seen - ideal) / colour,
               flick=rms(np.diff(diff - steady[place], axis=0)) / contrast)
    if width is None:
        return out
    # Phase step of harmonics 1, 3, 5 from frame to frame; a held frame adds copies at step + k.
    window = np.outer(np.hanning(480), np.hanning(270))
    ways, power = [0, 0], []
    for h in (h for h in (1, 3, 5) if h == 1 or h < width / 4):  # finer ones do not exist at 270 px
        z = np.tensordot(luma, window / window.sum() * np.exp(1j * np.pi * h * small / width), 2)
        step = np.angle(np.mean(z[1:] * z[:-1].conj())) / (2 * np.pi)
        power.append((np.mean(np.abs(z) ** 2), step))
        for f in step + np.arange(-3, 4):
            ways[int(f < 0)] += power[-1][0] * np.sinc(f) ** 2 * (abs(f) > 0.01)
    turns, last, way = 0, luma[0].mean(), 0
    for m in luma.mean((1, 2)):
        if abs(m - last) > 2 and np.sign(m - last) != way:
            turns, way, last = turns + 1, np.sign(m - last), m
        elif (m - last) * way > 0:
            last = m
    return dict(out, keep=np.sqrt(power[0][0]) * np.pi / contrast, seen=power[0][1],
                back=100 * ways[1] / max(sum(ways), 1e-9), swings=turns * FPS / len(luma))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--quick", action="store_true", help="few clips, strong pair only, under 60 s (all: 15 min)")
    ap.add_argument("--angle", type=float, default=20, help="direction of movement in degrees (0 = sideways)")
    ap.add_argument("--every", action="store_true", help="also print the numbers of every clip")
    opt = ap.parse_args()
    os.sched_setaffinity(0, sorted(os.sched_getaffinity(0))[:2])  # at most two cores, children included
    dist = distance(opt.angle)
    small = cv2.resize(dist, (270, 480), interpolation=cv2.INTER_AREA)
    if opt.quick:
        plan = [("strong", w, s) for w, s in [(w, s) for w in (8, 12, 16, 24) for s in (0, 0.1)] +
                [(36, 0.25), (36, 0.33), (36, 0.5), (36, 0.6), (None, 240)]]
    else:
        plan = [(p, w, s) for p in PAIRS for w in WIDTHS for s in (0, *SPEEDS)]
        plan += [(p, None, v) for p in PAIRS for v in (10, 30, 60, 120, 240)]
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        for name, width, speed in plan:
            shifts = np.arange(34) * speed * 2 * width if width else 200 + np.arange(34) * speed % 1200
            clip = through_app(dist, width, shifts, PAIRS[name], tmp)
            rows.append(dict(pair=name, width=width, speed=speed,
                             **measure(*clip, small, width, shifts, PAIRS[name])))
            if opt.every:
                print(*(f"{k}={v if isinstance(v, (str, int)) else round(float(v or 0), 2)}"
                        for k, v in rows[-1].items()), flush=True)

    def show(label, some, keys):
        """Print and return the worst value of each key."""
        worst = {k: (min if k == "keep" else max)((r[k] for r in some), key=abs, default=np.nan) for k in keys}
        print(f"{label:<22}" + "".join(f"{worst[k]:>8.{2 if k in ('seen', 'flick') else 0}f}" for k in keys))
        return worst

    def clean(m):
        return m["keep"] >= MIN_KEEP and m["error"] <= MAX_ERROR and m["flick"] <= MAX_FLICK

    codec, moving = ("keep", "error", "fringe", "flick"), ("seen", "back", "swings")
    bands, good = [r for r in rows if r["width"]], {"rest": [], "motion": []}
    print(f"{'':<22}" + "".join(f"{k:>8}" for k in codec))
    for state in good:
        for w in sorted({r["width"] for r in bands}):
            some = [r for r in bands if r["width"] == w and (r["speed"] > 0) == (state == "motion")]
            if some and clean(show(f"{w} px, {state}", some, codec)):
                good[state].append(w)
    for v in sorted({r["speed"] for r in rows if not r["width"]}):
        show(f"edge, {v} px/frame", [r for r in rows if not r["width"] and r["speed"] == v], codec[1:])
    print(f"{'':<22}" + "".join(f"{k:>8}" for k in moving))
    calm = []
    for s in sorted({r["speed"] for r in bands} - {0}):
        m = show(f"{s} period/frame", [r for r in bands if r["speed"] == s], moving)
        if m["seen"] > 0 and m["back"] <= MAX_BACK:
            calm.append(s)
    print(f"Limits: bands at rest from {min(good['rest'], default='?')} px, in motion from "
          f"{min(good['motion'], default='?')} px, speed up to {max(calm, default='?')} of a period per frame")


if __name__ == "__main__":
    main()
