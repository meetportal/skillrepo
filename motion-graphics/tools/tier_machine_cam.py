"""The camera as plain numbers, for the steps that run without Blender. Same rules as tier_machine.camera and aim."""
import math

import numpy as np


def pinhole(v, W, H, over=1.0):
    """view -> position, axes (columns right, up, back), focal length in pixels, image centre; W, H the size of the rendered plate"""
    p = v["at"]
    t = np.array([p[0], 0.0, p[1]] if len(p) == 2 else p, float)
    lens = v.get("lens", 40)
    a, e = math.radians(v.get("az", 0)), math.radians(v.get("el", 0))
    b = np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])
    pos = t + v["across"] * lens / 24 * b
    r = np.cross([0, 0, 1], b)
    r /= np.linalg.norm(r)
    u = np.cross(b, r)
    k = math.radians(v.get("roll", 0))
    R = np.stack([r * math.cos(k) + u * math.sin(k), u * math.cos(k) - r * math.sin(k), b], 1)
    px = v.get("px", (540, 960))
    W0 = W / over
    return pos, R.astype(np.float32), W0 * lens / 24, W / 2 + (px[0] - 540) / 1080 * W0, H / 2 + (px[1] - 960) / 1080 * W0


def project(v, pts):
    """points (n,3) in metres -> pixels in the 1080 x 1920 frame"""
    pos, R, f, cx, cy = pinhole(v, 1080, 1920)
    q = (np.asarray(pts, float) - pos) @ R
    z = np.maximum(-q[:, 2], 1e-3)
    return np.stack([cx + f * q[:, 0] / z, cy - f * q[:, 1] / z], 1)
