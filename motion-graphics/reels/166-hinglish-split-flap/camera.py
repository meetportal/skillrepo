"""The camera of reel 166 in real metres."""
import math

import numpy as np

import flap_core as fc

K, DROP = 1 / 6, 3.25        # board space against the studio, height of the board centre over the floor


class RCam:
    """a camera in real metres of the studio: pos, to, fov (vertical), px (where `to` sits in the frame), ap (aperture, real millimetres), focus"""

    def __init__(self, v, scale=1.0, over=1.0):
        D = DROP
        b = lambda p: np.array([p[0] * K, p[1] * K, (p[2] - D) * K], float)  # noqa: E731
        self.pos, to = b(v["pos"]), b(v["to"])
        fwd = (to - self.pos) / np.linalg.norm(to - self.pos)
        right = np.cross(fwd, [0, 0, 1.0]); right /= np.linalg.norm(right)
        up = np.cross(right, fwd)
        a = math.radians(v.get("roll", 0))
        right, up = right * math.cos(a) + up * math.sin(a), up * math.cos(a) - right * math.sin(a)
        self.R = np.stack([right, -up, fwd])
        self.f = (fc.H / 2) / math.tan(math.radians(v["fov"]) / 2) * scale
        self.w, self.h = (int(round(q * over * scale / 2)) * 2 for q in (fc.W, fc.H))
        px = v.get("px", [540, 800])
        # the target is moved in the frame by lens shift, so upright things stay upright
        self.cx, self.cy = self.w / 2 + (px[0] - fc.W / 2) * scale, self.h / 2 + (px[1] - fc.H / 2) * scale
        self.ap = v.get("ap", 25) / 1000 * K
        self.zf = float((self.R @ (b(v.get("focus", (0, 0, D))) - self.pos))[2])

    project = fc.Cam.project
