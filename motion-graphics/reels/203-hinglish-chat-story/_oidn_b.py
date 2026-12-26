import numpy as np
import pyoidn


def run(col, alb, nor):
    a = [np.ascontiguousarray(x, np.float32) for x in (col, alb, nor)]
    return np.asarray(pyoidn.denoise(a[0], albedo=a[1], normal=a[2], hdr=True)).clip(0, 6e4)
