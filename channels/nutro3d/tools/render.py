"""3D-рендер анатомии для канала НУТРО 3D (Blender bpy, Cycles CPU).
Модели: github.com/ashemag/human-atlas (BodyParts3D, CC BY 4.0).
python3 render.py <папка human-atlas> <сцена> <out.png> [scale%] [samples]"""
import sys, json, re, os, math
import bpy, numpy as np
from mathutils import Vector
ATLAS, SCENE, OUT = sys.argv[1:4]
PCT = int(sys.argv[4]) if len(sys.argv) > 4 else 100
SPP = int(sys.argv[5]) if len(sys.argv) > 5 else 96
M = os.path.join(ATLAS, 'public/models')
A = json.load(open(M + '/atlas.json'))
PARTS = {p['id']: p for p in A['parts']}
BUF = {}
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene

def concept(name):
    c = [c for c in A['concepts'] if c['name'].lower() == name.lower()]
    return set(c[0]['elements']) if c else set()
def ids(system=None, rx=None, no=None):
    return {i for i, p in PARTS.items() if (not system or p['system'] in system)
            and (not rx or re.search(rx, p['name'], re.I)) and not (no and re.search(no, p['name'], re.I))}
def center(i):
    b = np.array(PARTS[i]['bounds']); c = b.mean(0); return c[0], -c[2], c[1]

def mesh(name, idset, mat, smooth=0, keep=None):
    V, F, off = [], [], 0
    for i in sorted(idset):
        p = PARTS[i]; u = os.path.basename(A['chunks'][p['chunk']]['url'])
        b = BUF.setdefault(u, open(f'{M}/{u}', 'rb').read())
        v = np.frombuffer(b, np.float32, p['vertexCount'] * 3, p['positions']).reshape(-1, 3)
        f = np.frombuffer(b, np.uint32, p['indexCount'], p['indices']).reshape(-1, 3)
        V.append(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)); F.append(f.astype(np.int64) + off); off += len(v)
    if not V: print('ПУСТО', name); return None
    V, F = np.concatenate(V), np.concatenate(F)
    if keep is not None: F = F[keep(V)[F].all(1)]
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], F.tolist())
    me.shade_smooth(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); S.collection.objects.link(o)
    if smooth:
        w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = smooth
    return o

def tissue(name, c1, c2=None, rough=.28, sss=.25, bump=.25, scale=60, coat=.5, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links
    b = n['Principled BSDF']; c2 = c2 or tuple(x * .55 for x in c1)
    tc = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale
    no.inputs['Detail'].default_value = 7; l.new(tc.outputs['Object'], no.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    r.color_ramp.elements[0].color = (*c2, 1); r.color_ramp.elements[1].color = (*c1, 1)
    l.new(no.outputs[0], r.inputs[0]); l.new(r.outputs[0], b.inputs['Base Color'])
    n2 = n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = scale * 6; l.new(tc.outputs['Object'], n2.inputs['Vector'])
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .001
    l.new(n2.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (1, .3, .2); b.inputs['Subsurface Scale'].default_value = .006
    if emit: l.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = emit
    return m

def ghost(name, col, power=2.6, strength=1.6, base=.015):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear()
    out = n.new('ShaderNodeOutputMaterial'); lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    pw = n.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = power; l.new(lw.outputs['Facing'], pw.inputs[0])
    ad = n.new('ShaderNodeMath'); ad.inputs[1].default_value = base; l.new(pw.outputs[0], ad.inputs[0])
    geo = n.new('ShaderNodeNewGeometry'); inv = n.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; l.new(geo.outputs['Backfacing'], inv.inputs[1])
    mu = n.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.use_clamp = True; l.new(ad.outputs[0], mu.inputs[0]); l.new(inv.outputs[0], mu.inputs[1])
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = strength
    t = n.new('ShaderNodeBsdfTransparent'); mx = n.new('ShaderNodeMixShader')
    l.new(mu.outputs[0], mx.inputs[0]); l.new(t.outputs[0], mx.inputs[1]); l.new(e.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    return m

def light(loc, tgt, size, power, col):
    L = bpy.data.lights.new('L', 'AREA'); L.size = size; L.energy = power; L.color = col
    o = bpy.data.objects.new('L', L); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
def cam(loc, tgt, lens, res, fstop=0, shift=(0, 0)):
    c = bpy.data.cameras.new('C'); c.lens = lens; c.clip_start = .01; c.shift_x, c.shift_y = shift
    o = bpy.data.objects.new('C', c); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    S.collection.objects.link(o); S.camera = o; S.render.resolution_x, S.render.resolution_y = res
    if fstop: c.dof.use_dof = True; c.dof.focus_distance = (Vector(tgt) - Vector(loc)).length; c.dof.aperture_fstop = fstop
def rig(c, d, k=1, cy=1):
    """ключевой тёплый, бирюзовый и коралловый контровые; d — размер объекта, м"""
    c = Vector(c); e = d * d * k
    light(c + Vector((-1.6, -2.2, 1.8)) * d, c, 1.3 * d, 95 * e, (1, .93, .88))
    light(c + Vector((2.0, .9, 1.1)) * d, c, 1.0 * d, 190 * e * cy, (.12, .85, 1))
    light(c + Vector((-2.0, 1.2, -.3)) * d, c, 1.0 * d, 120 * e, (1, .25, .3))
    light(c + Vector((1.2, -2.4, -.8)) * d, c, 2.0 * d, 18 * e, (.5, .8, 1))
def bbox(s):
    b = np.array([PARTS[i]['bounds'] for i in s]); lo, hi = b[:, 0].min(0), b[:, 1].max(0); c = (lo + hi) / 2
    return Vector((c[0], -c[2], c[1])), Vector((hi[0] - lo[0], hi[2] - lo[2], hi[1] - lo[1]))

RED = lambda: tissue('muscle', (.62, .045, .035), (.30, .012, .014))
ART = lambda e=0: tissue('art', (.75, .03, .03), (.5, .01, .01), .22, .1, .05, emit=e)
VEN = lambda e=0: tissue('ven', (.05, .14, .55), (.02, .05, .3), .22, .1, .05, emit=e)
BONE = lambda: tissue('bone', (.86, .76, .6), (.62, .48, .33), .5, .2, .4, 45, .1)
BRAIN = lambda: tissue('brain', (.86, .25, .22), (.6, .08, .09), .34, .3, .2, 40, .3)

HEART = concept('heart')
def heart():
    hc, hs = bbox(ids(['cardiac'], 'Wall of'))
    mesh('wall', ids(['cardiac'], r'^Wall of ventricle'), RED(), 1)
    mesh('atria', ids(['cardiac'], r'^Wall of (left|right) atrium'), tissue('atr', (.62, .13, .11), (.36, .04, .045)), 1)
    near = lambda i: (Vector(center(i)) - hc).length < .13 and center(i)[2] < hc.z + .12
    cor = r'coronary|interventricular|ventricular branch|diagonal|circumflex'
    mesh('ca', ids(['arterial'], cor), ART(), 1)
    mesh('cv', ids(['venous'], r'coronary|cardiac vein|interventricular vein|vein of left ventricle|marginal vein'), VEN(), 1)
    mesh('aorta', ids(['arterial'], r'ascending aorta|arch of aorta|aortic arch', 'descending|branch of arch'), tissue('ao', (.8, .1, .08), (.55, .03, .03)), 1)
    mesh('pt', {i for i in ids(['arterial'], r'pulmonary (trunk|artery)') if near(i)}, tissue('pt', (.16, .24, .62), (.07, .1, .4)), 1)
    mesh('vc', {i for i in ids(['venous'], r'vena cava|pulmonary vein') if near(i)}, tissue('vc', (.12, .2, .6), (.05, .08, .36)), 1, lambda V: V[:, 2] > hc.z - .045)
    return hc, hs
def brain():
    b = concept('brain') - ids(['cardiac']); mesh('brain', b, BRAIN(), 1)
    return bbox(b)
def torso(emit=.05):
    nolimb = lambda s: s
    sk = ids(['skeletal']); mesh('bones', sk, BONE())
    mesh('skin', ids(['integumentary'], '^Skin'), ghost('g', (.02, .5, 1)))
    mesh('ca', ids(['cardiac'], 'Wall of'), RED())
    mesh('dig', ids(['digestive'], 'stomach|esophag'), tissue('sto', (.85, .33, .27), (.55, .13, .12)))
    mesh('gut', ids(['digestive'], 'ileum|jejun|duoden'), tissue('gut', (.88, .36, .3), (.62, .17, .15)))
    mesh('col', ids(['digestive'], 'colon|rectum|appendix|ileocec|cecum'), tissue('col', (.75, .25, .22), (.45, .1, .1)))
    mesh('liv', {i for i in concept('liver') } , tissue('liv', (.42, .05, .035), (.22, .02, .015)), 0)
    mesh('lung', ids(['respiratory']), tissue('lung', (.9, .45, .42), (.65, .22, .22)))
    mesh('br', concept('brain') - ids(['cardiac']), BRAIN())
    mesh('uri', ids(['urinary'], 'kidney|ureter|bladder'), RED())
    mesh('art', ids(['arterial'], no='penis|scrot|pudend') - concept('liver'), ART(emit * 4)); mesh('ven', ids(['venous'], no='penis|scrot|pudend|hepat|portal') - concept('liver'), VEN(emit * 6))

if SCENE in ('avatar', 'heart', 'heart_wide'):
    c, s = heart(); d = max(s); rig(c, d, 1.15)
    t = c + Vector((0, 0, .018))
    cam(t + Vector((.10, -.62, .03)), t, 105 if SCENE == 'avatar' else 80, (1600, 1600) if SCENE == 'avatar' else (1080, 1920) if SCENE == 'heart' else (1600, 1600))
elif SCENE == 'brain':
    c, s = brain(); d = max(s); rig(c, d, 1.1, .4)
    cam(c + Vector((.55, -.42, .14)), c, 72, (1080, 1920))
elif SCENE == 'brain_sq':
    c, s = brain(); d = max(s); rig(c, d, 1.1, .4)
    cam(c + Vector((.55, -.42, .14)), c, 100, (1600, 1600))
elif SCENE == 'body':
    torso(); t = Vector((0, 0, 1.375)); rig(t, .75, 1.1); cam((0, -2.6, 1.40), t, 108, (1500, 1800))
elif SCENE == 'hand':
    h = {i for i in ids(['skeletal']) if center(i)[0] > .15 and center(i)[2] < 1.02 and center(i)[2] > .6}
    h = {i for i in h if PARTS[i]['bounds'][1][1] < 1.15}
    print('hand', bbox(h), sorted(PARTS[i]['name'] for i in h))
    ring = {i for i in h if re.search('ring finger|fourth metac', PARTS[i]['name'])}
    mesh('ring', ring, tissue('hot', (1, .42, .03), (1, .25, .01), .4, .1, .2, emit=.9), 1)
    mesh('b', h - ring, BONE(), 1); c, s = bbox(h)
    mesh('skin', ids(['integumentary'], '^Skin'), ghost('g', (.02, .5, 1), 2.2, 1.5), 0, lambda V: (V[:, 0] > .185) & (V[:, 2] < 1.12))
    isn = lambda i: center(i)[0] > .15 and .6 < center(i)[2] < c.z + .1
    mesh('t', {i for i in ids(['muscular'], 'digitorum|digiti|lumbrical|interosse') if isn(i)}, RED())
    mesh('a', {i for i in ids(['arterial']) if isn(i)}, ART(.2)); rig(c, max(s), 1.1)
    c, s = bbox({i for i in h if 'phal' in PARTS[i]['name'] or 'metac' in PARTS[i]['name']}); c.z += .05
    cam(c + Vector((.30, -.75, 0)), c, 82, (1080, 1920))

S.render.engine = 'CYCLES'; S.cycles.samples = SPP; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'
S.cycles.max_bounces = 5; S.cycles.transparent_max_bounces = 24
S.render.film_transparent = True; S.render.resolution_percentage = PCT
S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = -.35
w = bpy.data.worlds.new('W'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.03, .08, .13, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.render.filepath = os.path.abspath(OUT)
bpy.ops.render.render(write_still=True)
