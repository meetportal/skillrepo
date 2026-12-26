"""Film B's place for the voice-notes engine: the attic room of room.py, with every lamp in its light layer.
No cable: words lie next to the phone. Layers: lamp (desk), night (city), dawn (sky), sun, fairy (string of bulbs over the bed), rain (light of the lit drops), phone."""
import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import bpy


def build(T, spec):
    import vnote_core as vc, vnote_places as vp, room, outside
    out = vc.OUT / spec["id"] / "outside"
    if not (out / "outside_dawn.hdr").exists(): out.mkdir(parents=True, exist_ok=True); outside.paint(out)
    room.GROUPS.clear(); room.room(out, phone=False, mark=T.mirrors)
    for g, items in room.GROUPS.items():
        vp.group(g)
        for kind, name, _ in items:
            if kind == "light": bpy.data.objects[name].lightgroup = g
            else:
                for o in bpy.data.objects:
                    if o.type == "MESH" and name in [m.name for m in o.data.materials if m]: o.lightgroup = g
    T.phone("main", (.008, -.216, 0), yaw=6)
