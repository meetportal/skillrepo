import sys,json; sys.path.insert(0,'/tmp/w'); from proto import *; import setroom as S
U=.045
def scene(P,B,f,dawn=0,oy=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); S.room(); S.lights(dawn)
    cols=[(.72,.48,.27),(.63,.38,.19),(.80,.60,.38),(.52,.29,.14)]
    mats=[S.scan(f'w{i}','fine_grained_wood',.12,tint=tuple(min(1,v*1.7) for v in c),mul=1.5,bump=.3,rough=(.3,.7),box=True) for i,c in enumerate(cols)]
    red=S.plain('red',(.62,.03,.02),.38)
    rng=np.random.default_rng(1)
    for i,b in enumerate(B):
        me=mesh(b['shape'],b['dim']); o=S.link(bpy.data.objects.new(b['name'],me)); me.materials.append(red if b.get('colour')=='red' or b['name']=='SEND' else mats[rng.integers(4)])
        o.scale=[U*.985]*3; p=P[f,i]; o.location=(p[0]*U,(p[1]+oy)*U,p[2]*U); o.rotation_mode='QUATERNION'; o.rotation_quaternion=p[3:]
        bv=o.modifiers.new('b','BEVEL'); bv.width=.06; bv.segments=3; bv.limit_method='ANGLE'
def shoot(out,eye,at,lens=40,fstop=4,focus=None,s=24,scale=35):
    sc=bpy.context.scene; c=bpy.data.cameras.new('c'); o=S.link(bpy.data.objects.new('c',c)); c.sensor_fit='HORIZONTAL'; c.sensor_width=24; c.lens=lens; c.clip_start=.005
    e=Vector(eye)*U; a=Vector(at)*U; o.location=e; o.rotation_euler=(a-e).to_track_quat('-Z','Y').to_euler(); c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=((Vector(focus)*U if focus else a)-e).length
    sc.camera=o; r=sc.render; r.engine='CYCLES'; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=scale; sc.cycles.samples=s; sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
    r.filepath=out; t=time.time(); bpy.ops.render.render(write_still=True); print('render',out,round(time.time()-t,1)); bpy.data.objects.remove(o)
