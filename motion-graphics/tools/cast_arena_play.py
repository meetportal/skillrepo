"""Playing a cue: how far the tip is from the ball at every moment. Shared by films with a cue sport"""
import math


def ease(u): u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)


def feather(t, hit, amp=.05, enter=None, follow=1.6):
    """small practice strokes, a pause, the pull, the blow, the follow through (follow = m/s, a little slower than the ball leaves) -> metres; None before the cue has come in"""
    d = hit - t; T = .62
    if d > .55: g = .012 + amp * (.5 - .5 * math.cos(2 * math.pi * (d - .55) / T)) if hit < 1e8 else .012 + amp * (.5 + .5 * math.cos(2 * math.pi * t / T))
    elif d > .24: g = .012 + .080 * ease((.55 - d) / .28)
    elif d > 0: g = .092 * (d / .24) ** 1.5
    else: g = max(-.045, d * follow)
    if enter is not None: g += .45 * (1 - ease((t - enter) / .35)) if t > enter else 9
    return g if g < 1 else None
