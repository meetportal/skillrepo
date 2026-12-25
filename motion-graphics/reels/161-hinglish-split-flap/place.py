"""The railway set of the skill with five changes: the board hangs from a beam of its own under the roof, the third crate stands on the
floor, the benches on the platform turn their long side to us, and the round trees behind the coach are left out, and the roof ends over the platform edge,
so the low sun reaches the fourth row of the board."""
import math

import flap_places

import bpy

BEAM = 5.93            # real metres over the floor
EDGE = 4.4             # where the roof sheets end on the track side


def build(spec, tools):
    s = flap_places.railway(spec, spec["theme"])
    for key in [k for k in s.parts if k[0] == "leaf"]:
        del s.parts[key]
    iron = next(m for (name, _), (m, _, _) in s.parts.items() if name == "iron")
    for (name, _), (_, v, _) in s.parts.items():
        if name == "rusty_corrugated_iron":
            for i, (x, yy, z) in enumerate(v):
                if x > EDGE:
                    v[i] = (EDGE, yy, z + 0.2361 * (x - EDGE))
    y = 0.25
    s.box((-0.6, y, BEAM), (4.3, 0.10, 0.13), iron)
    for k in (-1, 1):
        s.tube((-0.6 + k * 6.7, y, 4.7), (-0.6, y, 6.3), 0.045, iron, 8)
    for o in bpy.data.objects:
        if o.name.startswith("rod"):
            cut = (BEAM - s.drop) / 3 - o.location.z
            for v in o.data.vertices:
                v.co.z = min(v.co.z, cut)
        if o.name.startswith("wooden_crate") and o.type == "EMPTY" and o.location.z > 0.3:
            o.location = (-1.2, 11.0, 0)
        if o.name.startswith("painted_wooden_bench") and o.type == "EMPTY" and o.location.x > 0:
            o.rotation_euler[2] = math.radians(12)
    return s
