"""The hand that films the phone. Pure numpy, used by the Blender plates (phone_scene.py) and by the compositor (phone_comp.py),
so the live screen always sits exactly on the rendered glass. One unit is 10 cm, z = 0 is the desk."""
import copy
import math

import numpy as np

W, H, FPS = 1080, 1920, 30
PHONE_W, PHONE_H, PHONE_T = 0.746, 1.522, 0.094  # with its case
SCREEN_W = 0.662
SCREEN_H = SCREEN_W * 2340 / 1080
GLASS_Z = 0.0955  # top of the glass, just above the case


def smooth(u):
    u = min(1.0, max(0.0, u))
    return u * u * u * (u * (6 * u - 15) + 10)


class Shot:
    """cam: [(frame, eye, target, roll, lens)], eased between keys. shake: 0 is a tripod, 1 a careful hand. phone: (x, y, degrees) on the desk."""

    def __init__(self, name, first, last, light, cam, shake=1.0, phone=(0, 0, 0), step=8, fstop=1.6, seed=1, focus=None, stage=None, lights=None):
        self.name, self.first, self.last, self.light, self.cam, self.shake = name, first, last, light, cam, shake
        self.phone, self.step, self.fstop, self.seed, self.focus = phone, step, fstop, seed, focus
        self.stage, self.lights = stage or {}, lights
        self.src, self.start, self.speed = self, first, 1.0
        rng = np.random.default_rng(seed)
        self.waves = [[(a, hz * rng.uniform(0.85, 1.15), rng.uniform(0, 6.28)) for hz, a in part] for part in
                      [((0.21, 0.020), (0.55, 0.008), (1.7, 0.0018))] * 3 + [((0.26, 0.24), (0.8, 0.10), (2.6, 0.035), (7.6, 0.012))] * 2 + [((0.18, 0.5), (0.6, 0.16), (3.0, 0.03))]]

    def clip(self, first, last, start=None, speed=None, name=None):
        """The same take in another edit: frames first..last show this shot from `start` on, so its plates are used again. Without a speed the whole take is fitted in."""
        c = copy.copy(self)
        c.start = self.first if start is None else start
        c.speed = (self.last - 1 - c.start) / (last - 1 - first) if speed is None else speed
        c.name, c.first, c.last, c.src = name or self.name, first, last, self
        if c.at(last - 1) > self.last - 1 + 1e-6:
            raise SystemExit(f"{c.name}: {last - first} frames asked, the take has {(self.last - c.start) / c.speed:.0f}")
        return c

    def at(self, f):
        """The frame of the take that frame f of the edit shows."""
        return self.start + (f - self.first) * self.speed if self.src is not self else f

    def wave(self, i, f):
        return self.shake * sum(a * math.sin(6.2832 * hz * f / FPS + p) for a, hz, p in self.waves[i])

    def pose(self, f):
        """Camera to world rotation (columns right, up, back), position, focal length in pixels of the finished picture."""
        k = self.cam
        a = b = k[0]
        u = 0.0
        for p, q in zip(k, k[1:]):
            if f >= p[0]:
                a, b, u = p, q, smooth((f - p[0]) / max(1, q[0] - p[0]))
        mix = lambda i: np.asarray(a[i], float) * (1 - u) + np.asarray(b[i], float) * u
        eye, target, roll, lens = mix(1), mix(2), float(mix(3)), float(mix(4))
        eye = eye + [self.wave(i, f) for i in range(3)]
        back = eye - target
        back /= np.linalg.norm(back)
        right = np.cross((0, 1, 0) if abs(back[2]) > 0.98 else (0, 0, 1), back)
        right /= np.linalg.norm(right)
        r = np.stack([right, np.cross(back, right), back], 1)
        for axis, deg in ((0, self.wave(3, f)), (1, self.wave(4, f)), (2, roll + self.wave(5, f))):
            c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
            m = np.eye(3)
            i, j = [(1, 2), (2, 0), (0, 1)][axis]
            m[i, i] = m[j, j] = c
            m[i, j], m[j, i] = -s, s
            r = r @ m
        return r, eye, lens / 36 * H

    def plates(self):
        """The frames whose room is rendered; the ones between are made from their neighbours."""
        n = max(1, math.ceil((self.last - 1 - self.first) / self.step))
        return sorted({round(self.first + (self.last - 1 - self.first) * i / n) for i in range(n + 1)})

    def rounds(self):
        """The same plates, coarse to fine: after every round there is a whole shot, and each round makes it better."""
        left, out = self.plates(), []
        for gap in (8, 4, 2, 1) if self.lights else (999, 2, 1):
            now = [f for i, f in enumerate(self.plates()) if f in left and (i % gap == 0 or f == self.plates()[-1])]
            left = [f for f in left if f not in now]
            out.append(now)
        return out

    def on_phone(self, u, v, z=GLASS_Z):
        """World position of a point of the screen, 0..1 from its top left corner."""
        x, y = (np.asarray(u, float) - 0.5) * SCREEN_W, (0.5 - np.asarray(v, float)) * SCREEN_H
        a = math.radians(self.phone[2])
        return np.stack([self.phone[0] + x * math.cos(a) - y * math.sin(a), self.phone[1] + x * math.sin(a) + y * math.cos(a), np.full_like(x, z)], -1)


def project(p, pose, scale=1.0, size=(W, H)):
    r, eye, f = pose
    q = (np.asarray(p, float) - eye) @ r
    return np.stack([size[0] / 2 + f * scale * q[..., 0] / -q[..., 2], size[1] / 2 - f * scale * q[..., 1] / -q[..., 2]], -1), -q[..., 2]
