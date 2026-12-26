"""Which part of the picture a still camera must trace again: shared by the Blender step and the developer step."""
import numpy as np

import xray_core as xc
import xray_props as xp


def crop(f, s, i, things=None, margin=None):
    """picture box of everything that moves, with room for shadows; even numbers"""
    b = []
    for th in things or s["crop"]:
        for k in s["scene"].kids(th):
            if k.real and k.visible(i / xc.FPS):
                for d in (-0.5, 0.5):
                    for p in xp.cached(k.prop, k.args, f):
                        lo, hi = p["v"].min(0), p["v"].max(0)
                        c = np.array([[x, y, z, 1] for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]) @ k.world((i + d) / xc.FPS).T
                        b += [xc.project(f.camera(i), q[:3])[:2] for q in c]
    b = np.array(b)
    m = margin or s.get("margin", 110)
    x0, y0 = np.floor((b.min(0) - m) / 2) * 2
    x1, y1 = np.ceil((b.max(0) + m) / 2) * 2
    return max(0, int(x0)), max(0, int(y0)), min(xc.W, int(x1)), min(xc.H, int(y1))
