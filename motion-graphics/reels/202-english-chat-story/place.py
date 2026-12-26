"""Things only this film has."""
import math


def prop_belt(S, a):
    """a seat belt over the thing that must not leave: a flat band that hugs it, with stitching and a buckle"""
    import bpy
    root = bpy.data.objects.new("belt", None)
    S.sc.collection.objects.link(root)
    web = S.paint("web", "#17191E", 0.75, bump=0.7, bump_scale=1500)
    n, w, h, half = 80, a.get("wide", 0.040), a.get("high", 0.006), a.get("half", 0.062)
    V, F = [], []
    for i in range(n + 1):
        x = (i / n - 0.5) * a.get("long", 0.46)
        z = h / (1 + math.exp((abs(x) - half) / 0.006)) + 0.075 * max(0.0, (abs(x) - 0.165) / 0.10) ** 1.4 + 0.0008
        for y, dz in ((-w / 2, 0), (-w / 2 + 0.002, 0.0011), (w / 2 - 0.002, 0.0011), (w / 2, 0)):
            V.append((x, y, z + dz))
    for i in range(n):
        for k in range(3):
            q = i * 4 + k
            F.append((q, q + 4, q + 5, q + 1))
    S.mesh("web", V, F, web, smooth=True, parent=root)
    st = S.paint("stitch", "#3A3F4A", 0.8)
    for y in (-w * 0.36, w * 0.36):
        VV, FF = [], []
        for i in range(n + 1):
            x, _, z = V[i * 4 + 1]
            for q in (-0.0004, 0.0004):
                VV.append((x, y + q, z + 0.0002))
        for i in range(n):
            FF.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        S.mesh("st", VV, FF, st, parent=root)
    bk = S.paint("buckle", "#0B0C0F", 0.35, coat=0.3)
    S.slab_mesh("buckle", 0.050, 0.058, 0.016, 0.008, bk, 0.003, root).location = (0.118, 0, 0.0005)
    S.slab_mesh("press", 0.022, 0.040, 0.003, 0.004, S.paint("press", "#D8261C", 0.4, coat=0.2), 0.001, root).location = (0.128, 0, 0.0160)
    return root
