"""Dökümhanenin, tezgâhın, maden damarlarının ve kayaların modellerini Blender'da kurar, kabartır ve pişirir: js/model.js
Yüksek ayrıntılı model (Displace + Bevel) düşük ayrıntılı modele normal, renk, gölgelenme/pürüz/metal ve ateş ışığı haritası olarak işlenir.
Kullanım: pip install bpy pillow ; python araclar/blender.py ENVIROPACKS/package/asset ÇIKTI.js [GEÇİCİ_KLASÖR] [hızlı]"""
import bpy, bmesh, sys, math, io, json, base64, os, numpy as np
from mathutils import Matrix, Vector, noise
from PIL import Image
A, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]; TMP = sys.argv[3] if len(sys.argv) > 3 else '/tmp'; HIZ = 'hızlı' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True); SC = bpy.context.scene; SC.render.engine = 'CYCLES'; SC.cycles.device = 'CPU'; SC.cycles.use_denoising = False
SC.world = bpy.data.worlds.new('w'); SC.world.use_nodes = True; rs = np.random.RandomState(4); PI = math.pi
R3 = lambda a, b: float(rs.uniform(a, b))
# ---- malzemeler: renk, pürüz, metal ayrı ayrı pişirilir ----
MZ = {}
def malzeme(ad, renk, puruz, metal, foto=None, olcek=.6, is_=0, asinma=(.9, .8, .7), asin=.5, oy=.5):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; N, L = t.nodes, t.links; N.clear()
    def mix(a, b, f, tip='MIX'):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = tip; x.clamp_result = False
        for s, v in ((x.inputs[0], f), (x.inputs[6], a), (x.inputs[7], b)):
            if hasattr(v, 'links'): L.new(v, s)
            else: s.default_value = v if not isinstance(v, tuple) else (*v, 1) if len(v) == 3 else v
        return x.outputs[2]
    def rampa(v, a, b): x = N.new('ShaderNodeMapRange'); x.inputs[1].default_value = a; x.inputs[2].default_value = b; L.new(v, x.inputs[0]); return x.outputs[0]
    def hes(op, a, b): x = N.new('ShaderNodeMath'); x.operation = op; [L.new(v, x.inputs[i]) if hasattr(v, 'links') else setattr(x.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return x.outputs[0]
    tc = N.new('ShaderNodeTexCoord').outputs['Object']; vc = N.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; g = N.new('ShaderNodeNewGeometry'); c = mix(renk, vc.outputs[0], 1, 'MULTIPLY')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.3; nz.inputs['Detail'].default_value = 8; L.new(tc, nz.inputs['Vector']); nf = nz.outputs[0]
    if foto:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (olcek,) * 3; L.new(tc, mp.inputs[0]); im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(A + foto); im.projection = 'BOX'; im.projection_blend = .3; L.new(mp.outputs[0], im.inputs[0])
        bw = N.new('ShaderNodeRGBToBW'); L.new(im.outputs[0], bw.inputs[0]); o = np.array(Image.open(A + foto).convert('RGB').resize((32, 32))).astype(float) / 255; o = (o ** 2.2).mean((0, 1)); k = N.new('ShaderNodeCombineColor'); q = mix(im.outputs[0], tuple(o), 1, 'DIVIDE'); c = mix(c, mix((1, 1, 1), q, .95), 1, 'MULTIPLY'); ph = bw.outputs[0]
    else: ph = nf
    c = mix(c, mix((.55, .55, .55), (1.3, 1.3, 1.3), nf), .8, 'MULTIPLY'); kn = rampa(g.outputs['Pointiness'], .52, .60); c = mix(c, asinma, hes('MULTIPLY', kn, asin)); cu = rampa(g.outputs['Pointiness'], .47, .40); c = mix(c, (.03, .025, .02), hes('MULTIPLY', cu, .6))
    if is_: # is ve kurum: ağzın üstü ile bacanın tepesi
        sx = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sx.inputs[0]); d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; L.new(g.outputs['Position'], d.inputs[0]); d.inputs[1].default_value = (0, -1.35, 1.75); a = hes('MULTIPLY', rampa(d.outputs['Value'], 1.25, .25), hes('ADD', nf, .35)); b = rampa(sx.outputs[2], 5.6, 7.0); c = mix(c, (.018, .016, .015), hes('MINIMUM', hes('MULTIPLY', hes('MAXIMUM', a, hes('MULTIPLY', b, .8)), is_), .94))
    rr = hes('ADD', hes('MULTIPLY', hes('SUBTRACT', ph, .5), -oy), puruz); rr = hes('SUBTRACT', rr, hes('MULTIPLY', kn, .22 * (1 if metal else 0))); em = N.new('ShaderNodeEmission'); df = N.new('ShaderNodeBsdfDiffuse'); ou = N.new('ShaderNodeOutputMaterial'); mt = N.new('ShaderNodeValue'); mt.outputs[0].default_value = metal
    MZ[ad] = (m, {'renk': c, 'puruz': rr, 'metal': mt.outputs[0]}, em, df, ou); return m
malzeme('tugla', (.30, .125, .075), .88, 0, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', .9, 1.15, (.52, .30, .20), .45)
malzeme('harc', (.20, .17, .14), .97, 0, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', .7, 1.1, (.3, .26, .22), .2)
malzeme('tas', (.27, .245, .21), .84, 0, 'mossy_rock_2k_jpg/mossy_rock_diff_2k.jpg', .5, .9, (.5, .46, .4), .5)
malzeme('demir', (.085, .088, .095), .52, 1, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', 1.1, 0, (.46, .46, .47), .9, .7)
malzeme('celik', (.42, .43, .45), .36, 1, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', 1.6, 0, (.75, .75, .76), .8, .5)
malzeme('pirinc', (.62, .40, .15), .34, 1, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', 1.6, 0, (.9, .68, .36), .7, .5)
malzeme('kulce', (1, 1, 1), .38, 1, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', 2.2, 0, (.8, .78, .74), .5, .5)
malzeme('ahsap', (.155, .083, .042), .74, 0, 'brown_planks_04_2k_jpg/brown_planks_04_diff_2k.jpg', .45, 0, (.34, .22, .13), .6)
malzeme('komur', (.016, .015, .015), .7, 0, None, 1, 0, (.07, .065, .06), .6)
malzeme('kagit', (.62, .49, .30), .9, 0, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', .8, 0, (.8, .7, .5), .2)
malzeme('kaya', (.25, .232, .205), .88, 0, 'rock_05_2k_jpg/rock_05_diff_2k.jpg', .42, 0, (.43, .41, .37), .4)
# ---- parça kurucu: her parça iki kez kurulur (düşük, yüksek) ----
DU, YU, KOR = [], [], []
def nesne(bm, ad, mz, renk=(1, 1, 1)):
    me = bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(ad, me); SC.collection.objects.link(o)
    if mz: me.materials.append(MZ[mz][0])
    a = me.color_attributes.get('Col') or me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
    if renk is not None: a.data.foreach_set('color', np.tile((*renk, 1), len(a.data)).astype(np.float32))
    return o
def uygula(o, *M):
    for tip, kw in M:
        kw = dict(kw); x = o.modifiers.new('m', tip)
        if 'doku' in kw: d = kw.pop('doku'); tx = bpy.data.textures.new('t', d[0]); [setattr(tx, k, v) for k, v in d[1].items()]; x.texture = tx; x.texture_coords = 'GLOBAL'
        [setattr(x, k, v) for k, v in kw.items()]
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; return o
def kutu(x, y, z, w, d, h, M=None, kes=0): # merkez x,y ; taban z
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
    if kes: [v.co.__setitem__(0, v.co.x * (1 - kes)) or v.co.__setitem__(1, v.co.y * (1 - kes)) for v in bm.verts if v.co.z > 0]
    bmesh.ops.transform(bm, matrix=Matrix.Translation((x, y, z + h / 2)) @ (M or Matrix()), verts=bm.verts); return bm
ROL = {'tas': (.035, .03, .25), 'ahsap': (.018, .010, .3), 'demir': (.018, .006, .18), 'celik': (.014, .002, .2), 'pirinc': (.012, .002, .2), 'kulce': (.016, .006, .15), 'kagit': (.002, .004, .3), 'komur': (.03, .03, .1)}
def parca(mz, bm, renk=(1, 1, 1), pah=None, dal=None, alt=3, dus=True):
    b, d, s = ROL[mz]; b = pah or b; k = bm.copy()
    if dus: DU.append(nesne(bm, 'd', None, renk))
    o = nesne(k, 'y', mz, renk); YU.append(uygula(o, ('BEVEL', dict(width=b, segments=3, limit_method='ANGLE', angle_limit=.6)), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=alt, render_levels=alt)), ('DISPLACE', dict(strength=dal or d, mid_level=.5, doku=('CLOUDS', dict(noise_scale=s, noise_depth=3))))))
def silindir(x, y, z, r0, r1, h, n=16, M=None): bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r0, radius2=r1, depth=h); bmesh.ops.transform(bm, matrix=Matrix.Translation((x, y, z + h / 2)) @ (M or Matrix()), verts=bm.verts); return bm
def halka(r, z, h, kal, n=40):
    bm = bmesh.new(); P = [[bm.verts.new((math.cos(i / n * 2 * PI) * q, math.sin(i / n * 2 * PI) * q, k)) for q, k in ((r, z), (r + kal, z), (r + kal, z + h), (r, z + h))] for i in range(n)]
    for i in range(n):
        for j in range(4): bm.faces.new((P[i][j], P[(i + 1) % n][j], P[(i + 1) % n][(j + 1) % 4], P[i][(j + 1) % 4]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def don(b, M): bmesh.ops.transform(b, matrix=M, verts=b.verts); return b
RX = lambda a: Matrix.Rotation(a, 4, 'X'); RY = lambda a: Matrix.Rotation(a, 4, 'Y'); RZ = lambda a: Matrix.Rotation(a, 4, 'Z')
# ---- fırın ----
PR = [(-.8, 1.66), (.0, 1.6), (.35, 1.56), (1.2, 1.38), (2.3, 1.2), (2.9, .95), (3.5, .66), (4.4, .6), (6.7, .52), (6.72, .66), (7.05, .68)]
def rr(z): return float(np.interp(z, [p[0] for p in PR], [p[1] for p in PR]))
def agiz(x, z, p=0): return abs(x) < .44 + p and .42 - p < z and (z < .98 or x * x + (z - .98) ** 2 < (.44 + p) ** 2)
def firin():
    n = 44; zs = [-.8, 0, .22, .42, .62, .8, .98, 1.15, 1.3, 1.44, 1.7, 2.3, 2.6, 2.9, 3.2, 3.5, 4.4, 5.5, 6.7, 6.72, 7.05]; bm = bmesh.new(); V = [[bm.verts.new((math.cos(i / n * 2 * PI) * rr(z), math.sin(i / n * 2 * PI) * rr(z), z)) for i in range(n)] for z in zs]
    for j in range(len(zs) - 1):
        for i in range(n):
            k = (V[j][i], V[j][(i + 1) % n], V[j + 1][(i + 1) % n], V[j + 1][i]); c = sum((v.co for v in k), Vector()) / 4
            if not (c.y < 0 and agiz(c.x, c.z, .1)): bm.faces.new(k)
    c = [bm.verts.new((math.cos(i / n * 2 * PI) * .45, math.sin(i / n * 2 * PI) * .45, 7.05)) for i in range(n)]; c2 = [bm.verts.new((v.co.x, v.co.y, 6.3)) for v in c]
    for i in range(n): j = (i + 1) % n; bm.faces.new((V[-1][i], V[-1][j], c[j], c[i])); bm.faces.new((c[i], c[j], c2[j], c2[i]))
    bm.faces.new(c2[::-1]); DU.append(nesne(bm, 'd', None))
    # yüksek: harç gövdesi + tek tek tuğla
    bm = bmesh.new(); zz = np.arange(-.8, 7.06, .05); m = 180; V = [[bm.verts.new((math.cos(i / m * 2 * PI) * (rr(z) - .035), math.sin(i / m * 2 * PI) * (rr(z) - .035), z)) for i in range(m)] for z in zz]
    for j in range(len(zz) - 1):
        for i in range(m):
            k = (V[j][i], V[j][(i + 1) % m], V[j + 1][(i + 1) % m], V[j + 1][i]); c = sum((v.co for v in k), Vector()) / 4
            if not (c.y < 0 and agiz(c.x, c.z, .05)): bm.faces.new(k)
    YU.append(uygula(nesne(bm, 'y', 'harc'), ('DISPLACE', dict(strength=.03, mid_level=.5, doku=('CLOUDS', dict(noise_scale=.06, noise_depth=2))))))
    bm = bmesh.new(); K = []; z = -.78; s = 0
    while z < 7.0:
        h = .125 if z < 3.5 else .105; r = rr(z + h / 2); nb = max(12, round(2 * PI * r / (.29 if z < 3.5 else .24))); of = .5 * (s % 2) + R3(-.08, .08); ta = math.atan2(rr(z + h) - rr(z), h) if 2.3 < z < 3.5 else 0
        for i in range(nb):
            a = (i + of) / nb * 2 * PI; w = 2 * PI * r / nb - .022; x, y = math.cos(a) * r, math.sin(a) * r
            if y < 0 and agiz(x, z + h / 2, .14): continue
            if rs.rand() < .012: continue
            dp = R3(-.022, .016); M = Matrix.Translation((math.cos(a) * (r - .09 + dp), math.sin(a) * (r - .09 + dp), z + h / 2)) @ RZ(a + R3(-.03, .03)) @ RY(ta * .75 + R3(-.02, .02)) @ RX(R3(-.018, .018)) @ Matrix.Diagonal((.2, w * R3(.95, 1), (h - .02) * R3(.94, 1), 1)); q = bmesh.ops.create_cube(bm, size=1, matrix=M); t = R3(.62, 1.35); K.append((t * R3(.95, 1.1), t * R3(.85, 1.1), t * R3(.8, 1.15)))
        z += h; s += 1
    me = nesne(bm, 'y', 'tugla', None); a = me.data.color_attributes['Col']; a.data.foreach_set('color', np.repeat(np.c_[np.array(K), np.ones(len(K))], 24, 0).ravel().astype(np.float32)); print('tuğla', len(K))
    YU.append(uygula(me, ('BEVEL', dict(width=.014, segments=2, limit_method='NONE')), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=1 if HIZ else 2, render_levels=2)), ('DISPLACE', dict(strength=.032, mid_level=.5, doku=('CLOUDS', dict(noise_scale=.09, noise_depth=4)))), ('DISPLACE', dict(strength=.012, mid_level=.5, doku=('VORONOI', dict(noise_scale=.05))))))
    # ağız kemeri, söveler, eşik
    F = -1.42; say = 9
    for i in range(say): a = (i + .5) / say * PI; parca('tas', don(kutu(0, 0, -.095, .34 if i != 4 else .42, .5 if i != 4 else .58, .19), Matrix.Translation((math.cos(a) * .60, F, .98 + math.sin(a) * .60)) @ RY(-a)), (R3(.8, 1.2),) * 3, .03)
    for s in (-1, 1):
        for j in range(3): parca('tas', kutu(s * .61, F - R3(0, .03), .40 + j * .197, .35, .5, .19), (R3(.8, 1.2),) * 3, .03)
    parca('tas', kutu(0, F - .12, .18, 1.75, .8, .22), (1, .98, .95), .04)
    for s in (-1, 1): parca('tas', kutu(s * .55, F - .1, -.7, .5, .62, .88), (.85, .85, .85), .05)
    # içerisi: kararmış ocak odası, köz yatağı
    bm = bmesh.new(); k = bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((0, -.85, .92)) @ Matrix.Diagonal((.98, 1.1, 1.05, 1))); f = [f for f in bm.faces if f.calc_center_median().y < -1.39]; bmesh.ops.delete(bm, geom=f, context='FACES'); bmesh.ops.reverse_faces(bm, faces=bm.faces); y = bm.copy(); DU.append(nesne(bm, 'd', None)); YU.append(uygula(nesne(y, 'y', 'harc', (.5, .45, .4)), ('SUBSURF', dict(subdivision_type='SIMPLE', levels=6, render_levels=6)), ('DISPLACE', dict(strength=.05, mid_level=.5, doku=('CLOUDS', dict(noise_scale=.15, noise_depth=3))))))
    for i in range(16): a, q = i * 2.4, .1 + .3 * (i / 16) ** .5; b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=1, radius=R3(.07, .12)); bmesh.ops.transform(b, matrix=Matrix.Translation((math.cos(a) * q, -1.02 + math.sin(a) * q * .8, .50 + .08 * (1 - q * 2))) @ RZ(a) @ Matrix.Diagonal((1, .8, .7, 1)), verts=b.verts); parca('komur', b, pah=.01)
    # demir kuşaklar, perçinler
    for z, h in ((.24, .13), (1.86, .13), (3.42, .11), (5.2, .08)):
        r = rr(z + h / 2) + .012
        if z < 1: # ağzın önünde kesilir
            bm = halka(r, z, h, .03); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -1.1 and abs(v.co.x) < .7], context='VERTS')
        else: bm = halka(r, z, h, .03)
        parca('demir', bm)
        m = max(8, int(r * 11)); 
        for i in range(m): a = (i + .5) / m * 2 * PI; b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=12, v_segments=8, radius=.028); bmesh.ops.transform(b, matrix=Matrix.Translation((math.cos(a) * (r + .03), math.sin(a) * (r + .03), z + h / 2)), verts=b.verts); (z < 1 and math.sin(a) < -.6) or YU.append(nesne(b, 'y', 'demir'))
    # akıtma oluğu ve pota
    for s in (-1, 1): parca('demir', kutu(s * .15, F - .62, .36, .05, .75, .1, RX(.16)))
    parca('demir', kutu(0, F - .62, .33, .3, .75, .05, RX(.16)))
    b = bmesh.new(); P = [(.27, 0), (.36, .16), (.4, .5), (.44, .54), (.36, .54), (.33, .46), (0, .46)]; n = 20; V = [[b.verts.new((math.cos(i / n * 2 * PI) * r, math.sin(i / n * 2 * PI) * r, z)) for i in range(n)] for r, z in P[:-1]]
    for j in range(len(V) - 1):
        for i in range(n): b.faces.new((V[j][i], V[j][(i + 1) % n], V[j + 1][(i + 1) % n], V[j + 1][i]))
    b.faces.new(V[0][::-1]); bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.transform(b, matrix=Matrix.Translation((0, F - 1.13, -.06)), verts=b.verts); parca('demir', b, (.7, .7, .75))
    for s in (-1, 1): parca('demir', kutu(s * .62, F - 1.13, .28, .5, .06, .06))
    # odun ve külçe yığını
    for j, (x, z) in enumerate(((0, 0), (.25, 0), (.5, 0), (.12, .2), (.38, .2), (.25, .4))): parca('ahsap', don(silindir(0, 0, -.5, .125, .12, 1.0, 9), Matrix.Translation((1.72 + x, -.45 + R3(-.05, .05), z + .11)) @ RX(PI / 2) @ RZ(R3(0, 3))), (R3(.7, 1.3),) * 3, .01, .03)
    # kor yüzeyleri (oyunda ışıldar)
    bm = bmesh.new(); g = bmesh.ops.create_grid(bm, x_segments=10, y_segments=10, size=.5, matrix=Matrix.Translation((0, -.88, .50)) @ Matrix.Diagonal((.9, 1.0, 1, 1))); [setattr(v.co, 'z', v.co.z + .05 * noise.noise(v.co * 6)) for v in bm.verts]; KOR.append(nesne(bm, 'k', None))
    KOR.append(nesne(kutu(0, F - .58, .385, .24, .8, .03, RX(.16)), 'k', None)); KOR.append(nesne(silindir(0, F - 1.13, .36, .335, .335, .03, 20), 'k', None))
def tezgah():
    for i in range(5): parca('ahsap', kutu(R3(-.02, .02), -.56 + i * .28, .86 + R3(-.006, .006), 3.1 + R3(-.05, .05), .27, .12), (R3(.75, 1.3),) * 3, .016)
    for s in (-1, 1):
        for y in (-.48, .48): parca('ahsap', kutu(s * 1.33, y, -.3, .2, .2, 1.16), (.8, .8, .8))
        parca('ahsap', kutu(s * 1.33, 0, .2, .12, .85, .14), (.9, .85, .8)); parca('ahsap', kutu(s * 1.33, 0, .72, .16, 1.2, .14), (.85, .8, .8))
    parca('ahsap', kutu(0, .48, .2, 2.5, .1, .14), (.9, .85, .8)); parca('ahsap', kutu(0, 0, .26, 2.5, .8, .05), (.7, .65, .6))
    # örs ve kütük
    parca('ahsap', silindir(-2.15, -.55, -.3, .36, .33, .82, 14), (.9, .9, .9), .02, .05)
    parca('demir', kutu(-2.15, -.55, .52, .42, .34, .1), (1.2, 1.2, 1.25)); parca('demir', kutu(-2.15, -.55, .62, .24, .2, .16), (1.1, 1.1, 1.15)); parca('celik', kutu(-2.1, -.55, .76, .62, .24, .16), (.75, .75, .78)); parca('celik', don(silindir(0, 0, -.2, .1, .015, .42, 12), Matrix.Translation((-2.62, -.55, .86)) @ RY(-PI / 2)), (.75, .75, .78))
    # çekiç, maşa, mengene, şablon kâğıdı, yarım topaç, külçeler
    T = .985
    def sap(x, y, a, l, k): parca('ahsap', kutu(x, y, T + .01, l, .05, .045, RZ(a)), (1.4, 1.3, 1.2), .014)
    sap(.95, -.36, .35, .62, 1); parca('celik', kutu(.95 + math.cos(.35) * .3, -.36 + math.sin(.35) * .3, T, .13, .3, .13, RZ(.35)), (.8, .8, .82))
    for s in (-1, 1): parca('demir', kutu(-.1, -.44 + s * .03, T + .01, .8, .03, .03, RZ(s * .07)), (1.3, 1.3, 1.3), .008)
    parca('demir', kutu(1.32, .28, T, .3, .26, .1)); parca('demir', kutu(1.24, .28, T + .1, .08, .26, .2), (1.2, 1.2, 1.2)); parca('demir', kutu(1.42, .28, T + .1, .08, .26, .2), (1.2, 1.2, 1.2)); parca('celik', don(silindir(0, 0, -.2, .025, .025, .5, 8), Matrix.Translation((1.5, .28, T + .17)) @ RY(PI / 2)), pah=.004)
    parca('kagit', kutu(.25, -.08, T, .72, .5, .012, RZ(-.12)), pah=.003)
    # yarım topaç: dişli disk
    b = bmesh.new(); n = 48; P = [(.30 + .05 * ((i % 16) / 16) + (.03 if i % 16 > 12 else 0)) for i in range(n)]; u = [b.verts.new((math.cos(i / n * 2 * PI) * P[i], math.sin(i / n * 2 * PI) * P[i], T + .02)) for i in range(n)]; f = b.faces.new(u); k = bmesh.ops.extrude_face_region(b, geom=[f]); [setattr(v.co, 'z', T + .09) for v in k['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(b, faces=b.faces); bmesh.ops.transform(b, matrix=Matrix.Translation((-.78, .1, 0)), verts=b.verts); parca('pirinc', b, pah=.008, alt=2)
    parca('celik', silindir(-.78, .1, T + .09, .16, .13, .07, 24), pah=.01); parca('celik', silindir(-.78, .1, T + .16, .05, .05, .05, 12), pah=.008)
    RK = [(.50, .51, .54), (.72, .33, .16), (.16, .22, .34), (.36, .24, .62), (.86, .82, .66)]
    for i in range(7): parca('kulce', kutu(-.15 + (i % 4) * .2 + (.1 if i > 3 else 0), .42, T + (.09 if i > 3 else 0), .17, .36, .085, RZ(R3(-.05, .05)), .2), RK[[0, 0, 1, 2, 0, 1, 3][i]])
# ---- kayalar ve cevher ----
def kaya(i, ol):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7 if not HIZ else 6, radius=1); of = Vector((i * 7.3, i * 3.1, 2)); rs2 = np.random.RandomState(20 + i); KS = [(Vector(rs2.normal(size=3)).normalized(), float(rs2.uniform(.56, .86))) for _ in range(13)]
    for v in bm.verts:
        d = v.co.normalized(); r = 1 + .22 * noise.fractal(d * 1.3 + of, 1, 2, 4)
        for n, k in KS: q = d.dot(n); r = min(r, k / q + .03 * noise.noise(d * 5 + of)) if q > .3 else r
        vd, _ = noise.voronoi(d * 3.1 + of); ck = max(0, 1 - (vd[1] - vd[0]) * 9); r -= .05 * ck ** 2; r += .07 * noise.ridged_multi_fractal(d * 2.6 + of, 1, 2.1, 6, 1, 2) * .5 + .022 * noise.fractal(d * 15 + of, .8, 2, 5); v.co = Vector((d.x * ol[0], d.y * ol[1], d.z * ol[2])) * r
    bm.verts.ensure_lookup_table(); y = nesne(bm, 'y', 'kaya'); d = y.copy(); d.data = y.data.copy(); SC.collection.objects.link(d); d.data.materials.clear(); uygula(d, ('DECIMATE', dict(ratio=900 / len(d.data.polygons)))); return d, y
def cevher(tip):
    L = []; r2 = np.random.RandomState(5 + tip)
    for i in range(15 if tip else 20):
        a = i * 2.399; q = .18 + .62 * ((i + .5) / 20) ** .5; b = bmesh.new()
        if tip: # billur: altıgen gövde, sivri uç
            h = r2.uniform(.35, .95) * (1.15 - q * .5); w = r2.uniform(.06, .13); V = [[b.verts.new((math.cos(k * PI / 3) * s * w, math.sin(k * PI / 3) * s * w, z)) for k in range(6)] for s, z in ((.8, -.2), (1, h * .62))]; u = b.verts.new((r2.uniform(-.3, .3) * w, r2.uniform(-.3, .3) * w, h))
            for k in range(6): b.faces.new((V[0][k], V[0][(k + 1) % 6], V[1][(k + 1) % 6], V[1][k])); b.faces.new((V[1][k], V[1][(k + 1) % 6], u))
            bmesh.ops.bevel(b, geom=list(b.edges), offset=w * .09, segments=1, affect='EDGES'); M = Matrix.Translation((math.cos(a) * q * .8, math.sin(a) * q * .8, .62 - q * .45)) @ RZ(a) @ RY(q * 1.0 + r2.uniform(-.2, .2)) @ RZ(r2.uniform(0, 3))
        else: # doğal metal: kayadan taşan yumrular
            bmesh.ops.create_icosphere(b, subdivisions=2, radius=r2.uniform(.11, .24))
            for v in b.verts: v.co *= 1 + .5 * noise.noise(v.co * 9 + Vector((i, 0, 0)))
            M = Matrix.Translation((math.cos(a) * q * .95, math.sin(a) * q * .95, .74 - q * q * .62)) @ RZ(a) @ Matrix.Diagonal((1.25, .9, .75, 1))
        bmesh.ops.transform(b, matrix=M, verts=b.verts); L.append(nesne(b, 'c', None))
    return birles(L)
# ---- pişirme ----
def sec(L, ak):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = ak
def birles(L): sec(L, L[0]); bpy.ops.object.join(); return bpy.context.view_layer.objects.active
def ac_uv(L, pay):
    sec(L, L[0]); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=pay, area_weight=.2, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
def baglan(ne):
    for m, s, em, df, ou in MZ.values():
        t = m.node_tree; [t.links.remove(l) for l in list(ou.inputs[0].links) + list(em.inputs[0].links)]
        if ne == 'gercek': t.links.new(s['renk'], df.inputs[0]); t.links.new(df.outputs[0], ou.inputs[0])
        else: t.links.new(s[ne], em.inputs[0]); t.links.new(em.outputs[0], ou.inputs[0])
def pisir(duz, yuk, n, ad, kafes, cift=None):
    R = {}; pm = bpy.data.materials.new('p'); pm.use_nodes = True; im = pm.node_tree.nodes.new('ShaderNodeTexImage'); pm.node_tree.nodes.active = im
    for o in duz: o.data.materials.clear(); o.data.materials.append(pm); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.9)
    yk = yuk if cift else [birles(yuk)]; ck = [(duz[i], [yk[i]]) for i in range(len(duz))] if cift else [(duz[0], yk)]
    def b(tip, k, orn=1, **o):
        I = bpy.data.images.new(ad + k, n, n, float_buffer=True, is_data=True); im.image = I; SC.cycles.samples = orn
        for j, (d, Y) in enumerate(ck):
            for q in yk: q.hide_render = q not in Y
            sec(Y + [d], d); bpy.ops.object.bake(type=tip, use_selected_to_active=True, cage_extrusion=kafes, max_ray_distance=kafes * 2.2, margin=8, use_clear=j == 0, **o)
        a = np.empty(n * n * 4, np.float32); I.pixels.foreach_get(a); R[k] = a.reshape(n, n, 4)[::-1, :, :3].copy(); print(ad, k, R[k].mean((0, 1)).round(3), flush=True)
    for o in duz: o.visible_diffuse = o.visible_shadow = False; o.visible_glossy = False
    for k in ('renk', 'puruz', 'metal'): baglan(k); b('EMIT', k)
    baglan('gercek'); b('NORMAL', 'normal', 1, normal_space='TANGENT'); SC.world.light_settings.distance = .9; b('AO', 'ao', 16 if HIZ else 64)
    if KOR and not cift:
        e = bpy.data.materials.new('e'); e.use_nodes = True; t = e.node_tree; t.nodes.clear(); q = t.nodes.new('ShaderNodeEmission'); q.inputs[0].default_value = (1, .27, .05, 1); q.inputs[1].default_value = 9; t.links.new(q.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0]); [o.data.materials.append(e) for o in KOR]; SC.world.node_tree.nodes['Background'].inputs[1].default_value = 0; SC.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1); SC.cycles.max_bounces = 4; b('DIFFUSE', 'isik', 48 if HIZ else 256, pass_filter={'DIRECT', 'INDIRECT'})
    R['normal'][R['normal'][..., 2] < .55] = (.5, .5, 1) # başka parçanın içinde kalan, görünmeyen yüzler
    return R
def jpg(a, s, q):
    i = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((s, s), Image.LANCZOS); b = io.BytesIO(); i.save(b, 'JPEG', quality=q, optimize=True, subsampling=0 if q > 80 else 2); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def paket(ad, R, s):
    yaz = {'renk': jpg(np.clip(R['renk'], 0, 1) ** (1 / 2.2), s, 80), 'normal': jpg(R['normal'], s, 86), 'orm': jpg(np.dstack([R['ao'][..., 0], R['puruz'][..., 0].clip(.05, 1), R['metal'][..., 0]]), s, 80)}
    if 'isik' in R: l = R['isik']; l = np.asarray(Image.fromarray((np.sqrt(np.clip(l / 6, 0, 1)) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS)) / 255; yaz['isik'] = jpg(l, 512, 82)
    return yaz
def b64(a): return base64.b64encode(a.tobytes()).decode()
def ver(L, uv=True): # konum int16, normal int8, uv uint16; oyun eksenleri (y yukarı)
    K, V = {}, []; I = []; k0 = 0
    for o in L:
        me = o.data; me.calc_loop_triangles(); no = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); u = np.zeros(len(me.loops) * 2, np.float32); uv and me.uv_layers.active.data.foreach_get('uv', u); u = u.reshape(-1, 2); M = o.matrix_world
        for t in me.loop_triangles:
            for l in t.loops:
                c = M @ me.vertices[me.loops[l].vertex_index].co; a = (round(c.x, 4), round(c.z, 4), round(-c.y, 4), round(float(no[l][0]), 2), round(float(no[l][2]), 2), round(float(-no[l][1]), 2), round(float(u[l][0]), 5), round(float(u[l][1]), 5)); j = K.setdefault(a, len(V)); j == len(V) and V.append(a); I.append(j)
    V = np.array(V); s = float(np.abs(V[:, :3]).max()); assert len(V) < 65536; print('model', len(V), 'köşe', len(I) // 3, 'üçgen', flush=True)
    return {'n': len(V), 's': s, 'p': b64((V[:, :3] / s * 32767).round().astype(np.int16)), 'N': b64(np.c_[(V[:, 3:6] * 127).round(), np.zeros(len(V))].astype(np.int8)), 'u': b64((V[:, 6:8].clip(0, 1) * 65535).round().astype(np.uint16)), 'i': b64(np.array(I, np.uint16))}
O = {'M': {}, 'D': {}}
# kayalar
ky = [kaya(0, (1.0, .95, .78)), kaya(1, (1.1, .8, .62)), kaya(2, (.85, .9, 1.05))]; dd, yy = [k[0] for k in ky], [k[1] for k in ky]; ac_uv(dd, .012); Rk = pisir(dd, yy, 1024 if HIZ else 1536, 'kaya', .07, True); O['D']['kaya'] = paket('kaya', Rk, 1024); [O['M'].__setitem__(f'kaya{i}', ver([d])) for i, d in enumerate(dd)]; [bpy.data.objects.remove(o) for o in dd + yy]
for t, ad in ((0, 'yumru'), (1, 'billur')):
    c = cevher(t); c.data.shade_smooth(); c.data.set_sharp_from_angle(angle=.5 if t else 1.2); ac_uv([c], .01); O['M'][ad] = ver([c]); bpy.data.objects.remove(c)
# dökümhane: fırın ve tezgâh aynı haritayı paylaşır, pişirirken birbirinden uzak dururlar
firin(); nf = len(DU); nk = len(YU); tezgah(); [o.location.__setitem__(0, 9) for o in DU[nf:] + YU[nk:]]; bpy.context.view_layer.update(); dus = birles(DU); bpy.ops.object.transform_apply(location=True); ac_uv([dus], .004); R = pisir([dus], YU, 1024 if HIZ else 2048, 'dok', .055); O['D']['dok'] = paket('dok', R, 1024 if HIZ else 1536)
bm = bmesh.new(); bm.from_mesh(dus.data); ay = {}
for ad, f in (('firin', lambda x: x < 5), ('tezgah', lambda x: x >= 5)):
    b = bm.copy(); bmesh.ops.delete(b, geom=[v for v in b.verts if not f(v.co.x)], context='VERTS'); ad == 'tezgah' and bmesh.ops.translate(b, vec=(-9, 0, 0), verts=b.verts); me = dus.data.copy(); b.to_mesh(me); o = bpy.data.objects.new(ad, me); SC.collection.objects.link(o); me.shade_smooth(); me.set_sharp_from_angle(angle=.9); O['M'][ad] = ver([o]); bpy.data.objects.remove(o)
k = birles(KOR); ac_uv([k], .01); k.data.shade_smooth(); O['M']['kor'] = ver([k])
json.dump(O, open(TMP + '/model.json', 'w')); open(OUT, 'w').write('// araclar/blender.py üretir, elle değiştirme. Kaynak ve lisanslar: LISANSLAR.md\nwindow.MODEL=' + json.dumps(O) + ';\n'); print(round(os.path.getsize(OUT) / 1e6, 2), 'MB', {a: {b: len(v) // 1000 for b, v in d.items()} for a, d in O['D'].items()})
for a, d in O['D'].items():
    for b, v in d.items(): open(f'{TMP}/{a}_{b}.jpg', 'wb').write(base64.b64decode(v.split(',')[1]))
