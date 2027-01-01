"""Measure when flat parallel colour bands flicker, blur or strobe after social-app compression.

Clips are drawn with numpy, encoded twice (x264 1080x1920 at 1.9 Mbit/s, then 540x960 at 600 kbit/s),
decoded at 270 px width and compared with the ideal. Quick: 40 s, strong pair only. All: about 13 min.
    .venv/bin/python tools/flicker_test.py [--quick] [--angle 20]

Each row shows its worst clip, in % of the drawn contrast:
  keep   contrast left              error  rms brightness error: ringing and soft edges
  fringe rms colour error           flick  rms frame-to-frame change of the error that does not travel along
and for speeds:
  right  % of frame steps where phase correlation finds the true direction
  back   % of motion energy that runs backwards when a display holds each frame
  swings brightness swings of the whole frame per second (over 2 of 255 levels)
"""
import argparse, os, subprocess, tempfile

import cv2
import numpy as np

W, H, FPS, FRAMES, SKIP = 1080, 1920, 30, 34, 5
PAIRS = {"strong": ("#3A1F1A", "#F4E04D"), "middle": ("#33424A", "#F0B79A"), "low": ("#7F9183", "#F6F1E6")}
WIDTHS, SPEEDS = (8, 12, 16, 24, 36, 54, 72, 108), (0.05, 0.1, 0.2, 0.25, 0.33, 0.4, 0.5, 0.6)
LUMA = np.array([0.114, 0.587, 0.299], np.float32)  # BGR
# What counts as clean (a judgement): least contrast kept, most flicker at rest and in motion, most backward energy.
MIN_KEEP, MAX_FLICK, MAX_BACK = 90, {"rest": 1.5, "motion": 6}, 20


def bgr(code):
    return np.array([int(code[i:i + 2], 16) for i in (5, 3, 1)], np.float32)


def rms(a):
    return float(np.sqrt(np.mean(np.square(a))))


def draw(dist, width, shift, pair):
    """Equal bands with one-pixel antialiased edges; width None draws a single edge."""
    signed = shift - dist if width is None else np.abs(np.mod(dist - shift, 2 * width) - width) - width / 2
    cover = (np.clip(signed + 0.5, 0, 1) * 255).astype(np.uint8)
    a, b = map(bgr, pair)
    ramp = a + (b - a) * np.linspace(0, 1, 256)[:, None]
    return cv2.LUT(cv2.merge([cover] * 3), np.rint(ramp).astype(np.uint8)[None])


def ffmpeg(args, rate=None, out="-", **kw):
    """Start ffmpeg; with a rate (kbit/s) it encodes H.264 to out."""
    x264 = f"-c:v libx264 -preset veryfast -threads 2 -pix_fmt yuv420p -g 30 -b:v {rate}k -maxrate {rate * 3 // 2}k " \
           f"-bufsize {rate * 2}k" if rate else ""
    return subprocess.Popen(f"ffmpeg -v error -y -filter_threads 1 -threads 1 {args} {x264}".split() + [out], **kw)


def through_app(dist, width, shifts, pair, tmp):
    """Return the ideal and the decoded clip as float arrays at 270x480."""
    one, two, ideal = f"{tmp}/1.mp4", f"{tmp}/2.mp4", []
    raw = "-f rawvideo -pix_fmt bgr24"
    enc = ffmpeg(f"{raw} -s {W}x{H} -r {FPS} -i -", 1900, one, stdin=subprocess.PIPE)
    for shift in shifts:
        frame = draw(dist, width, shift, pair)
        enc.stdin.write(frame.tobytes())
        ideal.append(cv2.resize(frame, (270, 480), interpolation=cv2.INTER_AREA))
    enc.stdin.close()
    if enc.wait() or ffmpeg(f"-i {one} -vf scale=540:960", 600, two).wait():
        raise SystemExit("ffmpeg could not encode")
    dec = ffmpeg(f"-i {two} -vf scale=270:480:flags=area {raw}", stdout=subprocess.PIPE)
    seen = np.frombuffer(dec.communicate()[0], np.uint8).reshape(-1, 480, 270, 3)
    return np.array(ideal, np.float32)[SKIP:], seen.astype(np.float32)[SKIP:]


def measure(ideal, seen, small, width, shifts, pair):
    """The numbers of one clip; small is the distance map at 270x480 in full-size px."""
    step, luma = bgr(pair[1]) - bgr(pair[0]), seen @ LUMA
    contrast, diff = abs(step @ LUMA) / 100, luma - ideal @ LUMA
    # Take away the mean error at each place across a band, which travels along: real flicker is left.
    place = small - shifts[SKIP:, None, None]
    place = np.clip(place, -64, 63) + 64 if width is None else np.mod(place, 2 * width) * 64 / width
    place = np.minimum(place, 127).astype(int)
    steady = np.bincount(place.ravel(), diff.ravel(), 128) / np.maximum(np.bincount(place.ravel(), minlength=128), 1)
    out = dict(error=rms(diff) / contrast, fringe=rms(seen - ideal) / rms(step) * 100,
               flick=rms(np.diff(diff - steady[place], axis=0)) / contrast)
    if width is None:
        return out
    # Phase steps of harmonics 1, 3, 5 (those that exist at 270 px); a held frame adds copies at step + k.
    window, energy = np.outer(np.hanning(480), np.hanning(270)), {True: 0, False: 0}
    for h in [h for h in (1, 3, 5) if h == 1 or h < width / 4]:
        wave = np.tensordot(luma, window / window.sum() * np.exp(1j * np.pi * h * small / width), 2)
        turn = wave[1:] * wave[:-1].conj()
        if h == 1:
            out.update(keep=np.abs(wave).mean() * np.pi / contrast, right=100 * np.mean(turn.imag > 0))
        for f in np.angle(turn.mean()) / (2 * np.pi) + np.arange(-3, 4):
            energy[bool(f < 0)] += np.mean(np.abs(wave) ** 2) * np.sinc(f) ** 2
    turns, last, way = 0, luma[0].mean(), 0
    for m in luma.mean((1, 2)):
        if abs(m - last) > 2 and np.sign(m - last) != way:
            turns, way, last = turns + 1, np.sign(m - last), m
        elif (m - last) * way > 0:
            last = m
    return dict(out, back=100 * energy[True] / sum(energy.values()), swings=turns * FPS / len(luma))


def show(label, clips, keys):
    """Print and return the worst value of each key."""
    worst = {k: (min if k in ("keep", "right") else max)(c[k] for c in clips) for k in keys}
    print(f"{label:<18}" + "".join(f"{worst[k]:>8.1f}" for k in keys))
    return worst


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true", help="few clips, under 60 s")
    ap.add_argument("--angle", type=float, default=20, help="direction of movement in degrees (0 = sideways)")
    opt = ap.parse_args()
    os.sched_setaffinity(0, sorted(os.sched_getaffinity(0))[:2])  # at most two cores, ffmpeg included
    plan = [(p, w, s) for p in PAIRS for w in WIDTHS for s in (0, *SPEEDS)]
    plan += [(p, None, v) for p in PAIRS for v in (10, 30, 60, 120, 240)]
    if opt.quick:
        plan = [("strong", w, 0) for w in (8, 12, 24)] + [("strong", w, 0.1) for w in (12, 16, 24)]
        plan += [("strong", w, 0.05) for w in (36, 54)]  # the full run found about 3.5 px per frame the hardest
        plan += [("strong", 54, s) for s in (0.25, 0.33, 0.5, 0.6)] + [("strong", None, 240)]
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    dist = x * np.cos(np.radians(opt.angle)) + y * np.sin(np.radians(opt.angle))
    small, clips = cv2.resize(dist, (270, 480), interpolation=cv2.INTER_AREA), []
    with tempfile.TemporaryDirectory() as tmp:
        for name, width, speed in plan:
            shifts = np.arange(FRAMES) * speed * 2 * width if width else 200 + np.arange(FRAMES) * speed % 1200
            pictures = through_app(dist, width, shifts, PAIRS[name], tmp)
            clips.append(dict(measure(*pictures, small, width, shifts, PAIRS[name]), width=width, speed=speed))
    bands, edges = [c for c in clips if c["width"]], [c for c in clips if not c["width"]]
    good, bad, calm, codec, motion = {}, set(), [], ("error", "fringe", "flick", "keep"), ("right", "back", "swings")
    print(f"{'':<18}" + "".join(f"{k:>8}" for k in codec))
    for state in MAX_FLICK:
        for w in sorted({c["width"] for c in bands}, reverse=True):
            some = [c for c in bands if c["width"] == w and (c["speed"] > 0) == (state == "motion")]
            if some:
                worst = show(f"{w} px, {state}", some, codec)
                if worst["keep"] < MIN_KEEP or worst["flick"] > MAX_FLICK[state]:
                    bad.add(state)
                elif state not in bad:  # every wider band must be clean too
                    good[state] = w
    for v in sorted({c["speed"] for c in edges}):
        show(f"edge, {v} px/frame", [c for c in edges if c["speed"] == v], codec[:3])
    print(f"{'':<18}" + "".join(f"{k:>8}" for k in motion))
    for s in sorted({c["speed"] for c in bands} - {0}):
        worst = show(f"{s} period/frame", [c for c in bands if c["speed"] == s], motion)
        calm += [s] if worst["right"] == 100 and worst["back"] <= MAX_BACK else []
    fine = [c["speed"] for c in edges if c["flick"] <= MAX_FLICK["rest"]]
    print(f"Limits: bands from {good.get('rest')} px at rest and {good.get('motion')} px in motion; speed up to "
          f"{max(calm, default=None)} period per frame; a single edge is clean up to {max(fine, default=None)} px "
          "per frame (240 is the fastest tried)")


if __name__ == "__main__":
    main()
