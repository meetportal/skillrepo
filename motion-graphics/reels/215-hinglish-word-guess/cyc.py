"""Renders the stepwell with Blender Cycles. scene(world) once, then shot(...) per picture."""
import bpy, numpy as np, os, math
from mathutils import Matrix, Vector
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(HERE, '../../out/b/tex')
OB = {}; HID = Matrix.Translation((0, 0, -500))

def material(n, d):
    m = bpy.data.materials.new(n); nt = m.node_tree; N = nt.nodes; K = nt.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = d.get('r', .5); c = (*d['c'], 1)
    if 'e' in d:
        b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = d['e']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); return m
    b.inputs['Metallic'].default_value = d.get('metal', 0); b.inputs['Coat Weight'].default_value = d.get('coat', 0) * .6; b.inputs['Coat Roughness'].default_value = .06
    tc = N.new('ShaderNodeTexCoord')
    if 'tex' in d:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/d['s'],)*3; K.new(tc.outputs['Object'], mp.inputs[0])
        def img(k, cs):
            i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f"{TEX}/{d['tex']}_{k}.jpg", check_existing=True); i.image.colorspace_settings.name = cs
            i.projection = 'BOX'; i.projection_blend = .15; K.new(mp.outputs[0], i.inputs[0]); return i
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        K.new(img('d', 'sRGB').outputs[0], mx.inputs['A']); mx.inputs['B'].default_value = c; mx.clamp_result = False
        ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .55; ns.inputs['Detail'].default_value = 5; K.new(tc.outputs['Object'], ns.inputs['Vector'])
        rp = N.new('ShaderNodeMapRange'); rp.inputs[1].default_value = .3; rp.inputs[2].default_value = .7; rp.inputs[3].default_value = .72; rp.inputs[4].default_value = 1.12; K.new(ns.outputs[0], rp.inputs[0])
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1; K.new(mx.outputs['Result'], m2.inputs['A']); K.new(rp.outputs[0], m2.inputs['B'])
        K.new(m2.outputs['Result'], b.inputs['Base Color'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .7; bp.inputs['Distance'].default_value = .03; K.new(img('h', 'Non-Color').outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    else:
        ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 7; ns.inputs['Detail'].default_value = 4; K.new(tc.outputs['Object'], ns.inputs['Vector'])
        rp = N.new('ShaderNodeMapRange'); rp.inputs[1].default_value = .3; rp.inputs[2].default_value = .7; rp.inputs[3].default_value = .8; rp.inputs[4].default_value = 1.1; K.new(ns.outputs[0], rp.inputs[0])
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1; m2.inputs['A'].default_value = c; K.new(rp.outputs[0], m2.inputs['B']); K.new(m2.outputs['Result'], b.inputs['Base Color'])
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .012; K.new(ns.outputs[0], bp.inputs['Height']); K.new(bp.outputs[0], b.inputs['Normal'])
    return m

def scene(w, mats):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; ms = {k: material(k, v) for k, v in mats.items()}
    for n, o in w.items():
        me = bpy.data.meshes.new(n); me.from_pydata(o['v'].tolist(), [], o['f'].tolist()); names = sorted(set(o['m']))
        for x in names: me.materials.append(ms[x])
        ix = {x: i for i, x in enumerate(names)}; me.polygons.foreach_set('material_index', np.array([ix[x] for x in o['m']], dtype=np.int32)); me.validate(); me.update()
        ob = bpy.data.objects.new(n, me); sc.collection.objects.link(ob); OB[n] = ob
        if 'at' in o: ob.location = o['at']
        if o.get('mover'): ob.matrix_world = HID
    s = bpy.data.lights.new('sun', 'SUN'); SUN = bpy.data.objects.new('sun', s); sc.collection.objects.link(SUN); OB['#sun'] = SUN
    wd = bpy.data.worlds.new('w'); sc.world = wd; nt = wd.node_tree; N = nt.nodes; K = nt.links; bg = N['Background']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.name = 'MP'; en = N.new('ShaderNodeTexEnvironment'); en.name = 'EN'; K.new(tc.outputs['Generated'], mp.inputs[0]); K.new(mp.outputs[0], en.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.name = 'TINT'; mx.inputs['Factor'].default_value = 1; K.new(en.outputs[0], mx.inputs['A']); K.new(mx.outputs['Result'], bg.inputs[0])
    c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); sc.collection.objects.link(cam); sc.camera = cam; OB['#cam'] = cam; c.sensor_fit = 'VERTICAL'; c.clip_end = 300
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.caustics_reflective = False; cy.sample_clamp_indirect = 4
    cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; cy.use_light_tree = True; cy.use_adaptive_sampling = False
    sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.threads_mode = 'FIXED'; sc.render.threads = 4

def lamp(n, at, power, color, size=.3, to=None):
    if n not in OB:
        l = bpy.data.lights.new(n, 'AREA' if to is not None else 'POINT'); o = bpy.data.objects.new(n, l); bpy.context.scene.collection.objects.link(o); OB[n] = o
    o = OB[n]; o.location = at; o.data.energy = power; o.data.color = color
    if to is not None: o.data.size = size; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    else: o.data.shadow_soft_size = size

def shot(path, eye, to, fov, mats=(), sun=None, sky=('qwantani_dusk_2_puresky', 1, 0, (1, 1, 1)), lamps=(), roll=0, ap=0, focus=None, size=(540, 960), spp=32, exposure=0):
    sc = bpy.context.scene; r = sc.render; r.resolution_x, r.resolution_y = size; r.resolution_percentage = 100; sc.cycles.samples = spp; sc.view_settings.exposure = exposure
    cam = OB['#cam']; e, t = Vector(eye), Vector(to); q = (t-e).to_track_quat('-Z', 'Y'); cam.matrix_world = Matrix.Translation(e) @ q.to_matrix().to_4x4() @ Matrix.Rotation(math.radians(roll), 4, 'Z')
    c = cam.data; c.angle = math.radians(fov); c.dof.use_dof = ap > 0
    if ap: c.dof.focus_distance = focus or (t-e).length; c.dof.aperture_fstop = c.lens/1000/ap
    for n, o in OB.items():
        if n.startswith('L_'): o.data.energy = 0
    for n, m in mats.items() if isinstance(mats, dict) else mats: OB[n].matrix_world = Matrix(np.asarray(m).tolist())
    S = OB['#sun']
    if sun:
        az, el, pw, col, ang = sun; d = Vector((math.sin(math.radians(az))*math.cos(math.radians(el)), math.cos(math.radians(az))*math.cos(math.radians(el)), math.sin(math.radians(el))))
        S.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); S.data.energy = pw; S.data.color = col; S.data.angle = math.radians(ang)
    else: S.data.energy = 0
    N = sc.world.node_tree.nodes; N['EN'].image = bpy.data.images.load(f'{TEX}/{sky[0]}.hdr', check_existing=True); N['Background'].inputs[1].default_value = sky[1]; N['MP'].inputs['Rotation'].default_value = (0, 0, math.radians(sky[2])); N['TINT'].inputs['B'].default_value = (*sky[3], 1)
    for l in lamps: lamp('L_'+l[0], *l[1:])
    r.filepath = path; r.image_settings.file_format = 'JPEG' if path.endswith('jpg') else 'PNG'; bpy.ops.render.render(write_still=True)
