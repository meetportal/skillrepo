"""Extruded, bevelled words from a font with Blender. usage: python make_letters.py out.npz fontdir"""
import sys, bpy, numpy as np
out, fd = sys.argv[1:3]
JOBS = {  # name: (text, font file, extrude, bevel)
    'today': ('TODAY', 'x', .09, .012), 'setup': ('SETUP', 'x', .09, .012), 'spam': ('SPAM', 'x', .16, .02)}
FONT = sys.argv[3]
res = {}
for k, (txt, _, ex, bv) in JOBS.items():
    c = bpy.data.curves.new(k, 'FONT'); c.body = txt; c.font = bpy.data.fonts.load(f'{fd}/{FONT}'); c.extrude = ex; c.bevel_depth = bv; c.bevel_resolution = 2; c.align_x = 'CENTER'; c.resolution_u = 6
    o = bpy.data.objects.new(k, c); bpy.context.collection.objects.link(o); m = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    m.calc_loop_triangles(); v = np.array([x.co[:] for x in m.vertices]); f = np.array([t.vertices[:] for t in m.loop_triangles])
    h = v[:, 1].max() - v[:, 1].min(); v[:, 1] -= v[:, 1].min(); v /= h
    v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)  # stands up, reads for someone looking along +y
    res[k + '_v'] = v.astype('f4'); res[k + '_f'] = f.astype('i4'); print(k, len(f), 'width/height', np.ptp(v[:, 0]))
np.savez_compressed(out, **res)
