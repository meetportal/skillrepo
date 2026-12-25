"""Painted toy blocks: enamel over beech, corners rubbed to the wood, letters and marks printed on chosen faces."""
import bpy, math, os, numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import place, shapes
U = place.U; F = os.environ.get('SET181_FONTS', '/root/w/fonts'); OUT = os.environ.get('SET181_PRINTS', '/root/w/prints'); os.makedirs(OUT, exist_ok=True)
COL = dict(red=(.50, .016, .012), yel=(.83, .40, .015), grn=(.012, .22, .065), blu=(.010, .075, .36), org=(.72, .13, .010), crm=(.82, .68, .43),
           pnk=(.60, .040, .16), tur=(.006, .23, .25), blk=(.012, .011, .013), wood=(.50, .29, .125), gold=(.72, .40, .06))
CREAM, INK = (.90, .80, .58), (.020, .014, .016)
def font(sz): return ImageFont.truetype(f'{F}/AlfaSlabOne-Regular.ttf', sz)
def print_text(text, w, h, fill=.80):
    """letters cut to fill the face, a little ink missing at the edges, as from a rubber stamp"""
    fn = f'{OUT}/t_{text.replace(" ", "_").replace(".", "-").replace("|", "+")}_{w:.2f}x{h:.2f}.png'
    if os.path.exists(fn): return fn
    lines = text.split('|'); S = 1500/max(w, h); W, Hh = int(w*S), int(h*S); im = Image.new('L', (W, Hh), 0); f = font(600); n = len(lines)
    for i, t in enumerate(lines):
        b = f.getbbox(t); g = Image.new('L', (b[2]-b[0]+8, b[3]-b[1]+8), 0); ImageDraw.Draw(g).text((4-b[0], 4-b[1]), t, font=f, fill=255)
        tw, th = W*(fill if len(t) > 1 else .74)+(W*.07 if len(t) > 1 else W*.10), Hh*fill*(.92 if len(t) > 1 else 1.02)/n; k = min(tw/g.width, th/g.height); sx = min(tw, g.width*k*1.12); sy = min(th, g.height*k*1.55)
        g = g.resize((int(sx), int(sy)), Image.LANCZOS); im.paste(g, (int((W-g.width)/2), int(Hh*((i+.5)/n)+(.5-(i+.5)/n)*Hh*.06-g.height/2)))
    r = np.random.default_rng(abs(hash(text)) % 9999 if 0 else sum(map(ord, text))); a = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)), float)/255
    nz = np.asarray(Image.fromarray(r.normal(size=(Hh//5+1, W//5+1)).astype(np.float32)).resize((W, Hh), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)) if 0 else Image.fromarray((r.random((Hh//6+1, W//6+1))*255).astype(np.uint8)).resize((W, Hh), Image.BICUBIC), float)/255
    a = np.clip((a-.5+(nz-.5)*.22)*6+.5, 0, 1)*(1-.55*np.clip((nz-.90)*12, 0, 1)); Image.fromarray((a*255).astype(np.uint8)).save(fn); return fn
def print_mark(kind):
    fn = f'{OUT}/m_{kind}.png'
    if os.path.exists(fn): return fn
    S = 1000; im = Image.new('L', (S, S), 0); d = ImageDraw.Draw(im)
    if kind == 'mail':
        d.rounded_rectangle((130, 260, 870, 760), 50, fill=255); d.line([(165, 300), (500, 560), (835, 300)], fill=0, width=46, joint='curve'); d.line([(170, 725), (385, 500)], fill=0, width=34); d.line([(830, 725), (615, 500)], fill=0, width=34)
    if kind == 'rupee':
        d.ellipse((60, 60, 940, 940), outline=255, width=26); w = 62
        d.line([(320, 290), (690, 290)], fill=255, width=w); d.line([(320, 425), (690, 425)], fill=255, width=w); d.arc((300, 260, 600, 590), -90, 90, fill=255, width=w); d.line([(320, 560), (450, 560)], fill=255, width=w); d.line([(395, 555), (640, 790)], fill=255, width=w+6)
    im.save(fn); return fn

def enamel(name, col, dims, prints=(), gloss=.24, wear=1., seed=0):
    """prints: (file, axis 0..2, sign, turn in degrees, w, h, ink)"""
    m = place.M(name, gloss, spec=.5); n, l = m.n, m.l; tc = m.node('ShaderNodeTexCoord').outputs['Object']; c = COL[col]
    rnd = m.node('ShaderNodeCombineXYZ'); rnd.inputs[0].default_value = seed*1.37; rnd.inputs[1].default_value = seed*.73
    ad = m.node('ShaderNodeVectorMath', operation='ADD'); l.new(tc, ad.inputs[0]); l.new(rnd.outputs[0], ad.inputs[1]); pos = ad.outputs[0]
    def math_(op, a, b=0., c_=0.):
        x = m.node('ShaderNodeMath', operation=op)
        for s, v in zip(x.inputs, (a, b, c_)):
            if hasattr(v, 'links'): l.new(v, s)
            else: s.default_value = v
        return x.outputs[0]
    gm = m.node('ShaderNodeMapping'); gm.inputs['Scale'].default_value = (30, 420, 420) if dims[0] >= dims[2] else (420, 420, 30); l.new(pos, gm.inputs[0]); grain = m.noise(gm.outputs[0], 1.4, 6, .6)
    beech = m.ramp(grain, [(.30, (.30, .155, .060)), (.55, (.56, .34, .155)), (.75, (.70, .47, .24))]); blot = m.noise(pos, 28, 8, .65)
    if col == 'wood': base = beech; hide = None
    else:
        base = m.ramp(blot, [(.25, tuple(q*.80 for q in c)), (.55, c), (.8, tuple(min(1, q*1.12+.004) for q in c))])
    dot = lambda ax: (lambda x: (l.new(tc, x.inputs[0]), x.outputs[ax])[1])(m.node('ShaderNodeSeparateXYZ'))
    for (fn, ax, sg, turn, w, h, ink, *off) in prints:
        X = [dot(i) for i in range(3)]
        if len(off) > 1 and off[1]: b_ = math.radians(off[1]); X[0], X[1] = math_('ADD', math_('MULTIPLY', X[0], math.cos(b_)), math_('MULTIPLY', X[1], math.sin(b_))), math_('SUBTRACT', math_('MULTIPLY', X[1], math.cos(b_)), math_('MULTIPLY', X[0], math.sin(b_)))
        nrm = X[ax]; e = [i for i in range(3) if i != ax]
        # right hand system: seen from outside, u to the right, v up
        if ax == 2: uu, vv = (X[0], 1), (X[1], 1)
        elif ax == 1: uu, vv = (X[0], 1), (X[2], 1)                                  # sign -1 is the front
        else: uu, vv = (X[1], 1), (X[2], 1)
        flip = {(2, 1): 1, (2, -1): -1, (1, -1): 1, (1, 1): -1, (0, 1): 1, (0, -1): -1}[(ax, sg)]
        a = math.radians(turn); u0 = math_('MULTIPLY', uu[0], flip); v0 = math_('ADD', vv[0], -(off[0] if off else 0)*U)
        u = math_('ADD', math_('MULTIPLY', u0, math.cos(a)), math_('MULTIPLY', v0, math.sin(a))); v = math_('SUBTRACT', math_('MULTIPLY', v0, math.cos(a)), math_('MULTIPLY', u0, math.sin(a)))
        co = m.node('ShaderNodeCombineXYZ'); l.new(math_('MULTIPLY_ADD', u, 1/(w*U), .5), co.inputs[0]); l.new(math_('MULTIPLY_ADD', v, 1/(h*U), .5), co.inputs[1])
        t = m.node('ShaderNodeTexImage', extension='CLIP', interpolation='Cubic'); t.image = place.img(fn, True); l.new(co.outputs[0], t.inputs[0])
        side = math_('GREATER_THAN', math_('MULTIPLY', nrm, sg), dims[ax]*U*.40)
        base = m.mix(math_('MULTIPLY', math_('MULTIPLY', t.outputs[0], side), .97), base, ink)
    if col not in ('wood',):
        # how near is this point to an edge of the block (0 = on it), metres
        X = [math_('SUBTRACT', dims[i]*U/2, math_('ABSOLUTE', dot(i))) for i in range(3)]
        lo = math_('MINIMUM', math_('MAXIMUM', X[0], X[1]), math_('MINIMUM', math_('MAXIMUM', X[1], X[2]), math_('MAXIMUM', X[0], X[2])))
        nz = m.noise(pos, 95, 9, .72); w_ = math_('LESS_THAN', math_('ADD', lo, math_('MULTIPLY', math_('SUBTRACT', nz, .5), -.0135*wear)), .00005+.0009*wear)
        w2 = w_
        base = m.mix(w2, base, beech); m.set('Roughness', math_('ADD', math_('MULTIPLY', w2, .36), m.ramp(blot, [(.3, (gloss*.75,)*3), (.7, (gloss*1.6,)*3)])))
        m.bump(grain, .00006, .55)
    else: m.bump(grain, .0004, .5); m.b.inputs['Roughness'].default_value = .5
    m.set('Base Color', base); return m.m

def block(meta, prints=(), wear=1., seed=0, col=None):
    d = meta['size']; name = 'B_'+meta['id']; col = col or meta['col']
    if meta['shape'] == 'bell':
        k = d*U; v, f, p_, g = shapes.kettlebell(True); o = place.mesh(name, [tuple(q*k for q in w) for w in v], f, enamel(name, col, (d*4.7, d*2.0, d*shapes.HT), prints, .30, .0), True)
        o.data.materials.append(place.wood('grip', (.46, .25, .10), .34, (60, 60, 60))); o.data.materials.append(place.M('band', .25, colour=COL['red']).m)
        for i in g['handle']: o.data.polygons[i].material_index = 1
        for q in o.data.polygons:
            z = q.center.z/k+shapes.HT/2
            if q.index in g['body'] and (.50 < z < .74 or 3.55 < z < 3.75): q.material_index = 2
        return o
    if meta['shape'] == 'disc':
        r, h = d[0]/2*U, d[2]*U; b = .0025; o = place.lathe(name, [(0, -h/2), (r-b, -h/2), (r, -h/2+b), (r, h/2-b), (r-b, h/2), (0, h/2)], (0, 0, 0), enamel(name, col, d, prints, .3, .4, seed)); return o
    o = place.box(name, (0, 0, 0), [q*U-.0004 for q in d], enamel(name, col, d, prints, .24, wear, seed), .0034); o.modifiers['b'].segments = 4
    o.data.polygons.foreach_set('use_smooth', [True]*6); o.modifiers['b'].harden_normals = True; return o
