"""Sound of a paper town film: tools/board_sound.py (voice, marker friction, hall, ducking) plus the noises of card and small vans.
More kinds for "sound" in reels/<id>/film.json: flap (one card stands up or falls), flaps {secs,count,way}, horn {note}, horns {secs,count},
motor {secs}, rollout {secs} (the paper roll), slam (a big card lands), rattle {secs}."""
import math, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import board_sound as b
from board_sound import SR, noise, band, low, high, unit, damped, T


def flap(rng, e=None):
    n = int(.16 * SR); t = np.arange(n) / SR; k = rng.uniform(.8, 1.25)
    x = band(noise(rng, n), 500 * k, 4200) * np.exp(-t / .012) + .5 * damped(230 * k, .018, n) + .3 * damped(610 * k, .009, n)
    j = int(rng.uniform(.03, .05) * SR); x[j:] += .3 * band(noise(rng, n - j), 900, 5000) * np.exp(-t[:n - j] / .008); return unit(x), 0


def flaps(rng, e):
    d, c = e.get('secs', 1.), int(e.get('count', 14)); x = np.zeros(int((d + .3) * SR)); down = e.get('way') == 'down'
    for i in range(c):
        q = i / max(1, c - 1); f, _ = flap(rng); r = (1.25 - .5 * q) if down else (.8 + .45 * q); f = np.interp(np.arange(0, len(f) - 1, r), np.arange(len(f)), f); j = int(max(0, d * q ** (.8 if down else 1) + rng.uniform(-.015, .015)) * SR); x[j:j + len(f)] += f * rng.uniform(.5, 1)
    return unit(x), 0


def horn(rng, e):
    d = e.get('secs', .22); t = T(d); f = 392 * 2 ** (e.get('note', 0) / 12); x = sum(np.sign(np.sin(2 * math.pi * f * r * t)) * a for r, a in ((1, .6), (1.26, .5))); x = band(x, 350, 2600, 1)
    return unit(x * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .03)), 0


def horns(rng, e):
    d, c = e.get('secs', .8), int(e.get('count', 5)); x = np.zeros(int((d + .4) * SR))
    for i in range(c): h, _ = horn(rng, dict(secs=rng.uniform(.10, .3), note=int(rng.choice([-5, -2, 0, 3, 5])))); j = int(d * i / c * SR); x[j:j + len(h)] += h * rng.uniform(.5, 1)
    return unit(x), 0


def motor(rng, e):
    d = e.get('secs', 1.5); t = T(d); p = t / d; f = 62 + 26 * np.sin(math.pi * p) + 3 * np.sin(2 * math.pi * 6 * t); ph = np.cumsum(f) / SR; x = (1 - (ph % 1)) ** 5 - .16; x = low(x, 900) + .25 * band(noise(rng, len(t)), 200, 1200) * (1 - (ph % 1)) ** 2
    return unit(x * np.sin(math.pi * p) ** .7), 0


def rollout(rng, e):
    d = e.get('secs', 1.8); t = T(d); p = t / d; v = np.sin(math.pi * np.clip(p, 0, 1)) ** .8; x = band(noise(rng, len(t)), 700, 6000) * (.4 + np.abs(low(noise(rng, len(t)), 30)) * 12) * .6 + low(noise(rng, len(t)), 150) * 3.2 * (1 + .5 * np.sin(2 * math.pi * np.cumsum(1 + 5 * v) / SR))
    return unit(x * v), 0


def slam(rng, e=None):
    x, _ = b.thump(rng); f, _ = flap(rng); x = x.copy(); x[:len(f)] += .9 * f; return unit(x), 0


b.EVENTS.update(flap=(flap, -20, -13), flaps=(flaps, -19, -12), horn=(horn, -27, -12), horns=(horns, -25, -12), motor=(motor, -28, -18), rollout=(rollout, -18, -14), slam=(slam, -9, -12), rattle=(lambda r, e: flaps(r, dict(secs=e.get('secs', .4), count=9)), -24, -14))
if __name__ == '__main__': b.main()
