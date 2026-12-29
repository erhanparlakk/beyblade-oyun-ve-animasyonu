"""Fotoğraf dokularını oyuna gömer: js/foto.js üretir.
Kaynaklar (depoya konmaz): npm aframe-enviropacks, fitout-assets, @dgreenheck/ez-tree. Lisanslar: LISANSLAR.md
Kullanım: python3 -I araclar/doku.py NPM_KLASORU HDR_NPY_KLASORU ÇIKTI.js [ÖNİZLEME.png]"""
import sys, glob, io, base64, json, numpy as np
from PIL import Image, ImageFilter
N, H, OUT = sys.argv[1:4]; A = glob.glob(N + '/aframe*/package/asset')[0] + '/'; F = glob.glob(N + '/../fit')[0] + '/'; Z = glob.glob(N + '/dgreen*/package/src')[0] + '/'
rs = np.random.RandomState(7); OZ = {}
def ac(p, s=1024): return np.asarray(Image.open(p).convert('RGB').resize((s, s), Image.LANCZOS)).astype(np.float32) / 255
def bul(d, k): return sorted(glob.glob(A + d + '/*' + k + '*'))[0]
def lin(a): return a ** 2.2
def sr(a): return np.clip(a, 0, 1) ** (1 / 2.2)
def ort(a, hedef, doy=1.0, kon=1.0):
    """Fotoğrafı istenen ortalama renge taşır, ayrıntısı kalır."""
    l = a.mean(2, keepdims=True); b = l + (a - l) * doy; m = b.mean((0, 1)); return np.clip((b - m) * kon * (np.array(hedef) / np.maximum(m, .05)).clip(.4, 1.8) + np.array(hedef), 0, 1)
def bul2(a, r):
    P = np.pad(a, [(32, 32), (32, 32)] + ([(0, 0)] if a.ndim == 3 else []), 'wrap'); i = Image.fromarray((P * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)); return (np.asarray(i).astype(np.float32) / 255)[32:-32, 32:-32]
def duz(a, r=60):
    """Büyük lekeleri azaltır, döşeme tekrarı göze batmaz."""
    k = max(1, a.shape[0] // 16); s = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((16, 16), Image.BOX)).astype(np.float32) / 255; s = np.pad(s, ((2, 2), (2, 2), (0, 0)), 'wrap'); b = np.asarray(Image.fromarray((s * 255).astype(np.uint8)).resize((k * 20, k * 20), Image.BICUBIC)).astype(np.float32) / 255; b = b[2 * k:-2 * k, 2 * k:-2 * k]; return np.clip(a - (b - a.mean((0, 1))) * .75, 0, 1)
def nrm(h, g): dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * g; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * g; n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n * .5 + .5
def nkar(a, b): x = a * 2 - 1; y = b * 2 - 1; n = np.dstack([x[..., 0] + y[..., 0], x[..., 1] + y[..., 1], x[..., 2] * y[..., 2]]); return n / np.linalg.norm(n, axis=2, keepdims=True) * .5 + .5
def yaz(ad, a, s, q=78, bicim='JPEG'):
    i = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((s, s), Image.LANCZOS); b = io.BytesIO(); i.save(b, bicim, quality=q, **({'optimize': True} if bicim == 'JPEG' else {})); OZ[ad] = i.convert('RGB'); D[ad] = 'data:image/%s;base64,' % bicim.lower() + base64.b64encode(b.getvalue()).decode()
D = {}
# ---- fotoğraflar ----
kaya, kayan = duz(ac(bul('rock_05*', 'diff'))), ac(bul('rock_05*', 'nor')); yos, yosn = duz(ac(bul('mossy_rock*', 'diff'))), ac(bul('mossy_rock*', 'nor'))
kum, kumn = ac(bul('sandstone_cracks*', 'diff')), ac(bul('sandstone_cracks*', 'nor')); kar, karn = ac(bul('Snow003*', 'Color')), ac(bul('Snow003*', 'Normal'))
top, topn = duz(ac(bul('forrest*', 'diff'))), ac(bul('forrest*', 'nor')); kor, korn = duz(ac(Z + 'app/public/dirt_color.jpg')), ac(Z + 'app/public/dirt_normal.jpg'); cim = duz(ac(Z + 'app/public/grass.jpg'))
gri = lambda a: a.mean(2)
# çimen katmanı: çim + toprak lekesi + yosun tonu
l = gri(bul2(yos, 10)); m = np.clip((l - l.mean()) * 5 + .32, 0, 1)[..., None]; cimen = np.clip(cim * 1.35, 0, 1) * (1 - m * .7) + kor * 1.05 * m * .7
KAT = [('z_cimen', cimen, nrm(gri(cim), 5)), ('z_toprak', kor * 1.1, korn), ('z_kuru', top, topn), ('z_kaya', kaya, kayan), ('z_kum', kum, kumn), ('z_kar', kar * .97, karn), ('z_yosun', yos, yosn)]
# ---- örülmüş taş: her blok fotoğrafın başka yerinden kesilir ----
def orgu(sira, foto, hedef, n=1024, derz=.012, yuv=.05, egri=.006, kon=1.0, kub=False, derzr=.8):
    y, x = np.mgrid[0:n, 0:n] / n; w = lambda s, f: egri * (np.sin(2 * np.pi * (x * f + s)) * np.cos(2 * np.pi * (y * (f - 1) + s * 3)) + .5 * np.sin(2 * np.pi * (y * (f + 3) + s * 5)))
    X, Y = x + w(.1, 4), y + w(.7, 5); renk = np.zeros((n, n, 3), np.float32); hh = np.zeros((n, n), np.float32); hs = np.array(sira[0], float); hs /= hs.sum(); y0 = 0
    for r, hr in enumerate(hs):
        k = sira[1] + rs.randint(0, 2); ws = rs.uniform(.65, 1.4, k) if not kub else rs.uniform(.85, 1.15, k); ws /= ws.sum(); of = rs.rand(); yy = (Y - y0) % 1; a = yy < hr; x0 = 0; xx = (X + of) % 1
        for wd in ws:
            b = a & (xx >= x0) & (xx < x0 + wd); u = np.minimum(xx - x0, x0 + wd - xx)[b]; v = np.minimum(yy, hr - yy)[b]; ky = yuv * rs.uniform(.7, 1.3); d = np.where((u < ky) & (v < ky), ky - np.hypot(ky - np.minimum(u, ky), ky - np.minimum(v, ky)), np.minimum(u, v)); p = np.clip((d - derz * rs.uniform(.6, 1.4)) / (yuv * .55), 0, 1); p = 1 - (1 - p) ** 2.4
            sx, sy = rs.randint(0, n, 2); q = foto[rs.randint(len(foto))]; I = np.nonzero(b); c = q[(I[0] + sy) % n, (I[1] + sx) % n]; t = rs.normal(1, .09); ton = np.array([1 + rs.normal(0, .02), 1, 1 - rs.normal(0, .03)])
            c = c.mean(1, keepdims=True) * .55 + c * .45; c = ((c - q.mean((0, 1))) * kon + np.array(hedef) * t * ton); pp = p[:, None]; hr2 = np.array(hedef) * derzr; renk[I] = c * pp + hr2 * (.7 + .6 * gri(kor)[I][:, None]) * (1 - pp); hh[I] = p * (.8 + rs.uniform(-.12, .12)) + (c.mean(1) - c.mean()) * .5 * p + gri(kor)[I] * .1; x0 += wd
        y0 += hr
    ao = bul2(np.repeat(np.clip(hh, 0, 1)[..., None], 3, 2), 9)[..., 0]; renk *= np.clip(.62 + (hh - ao) * 1.0 + .38, .35, 1.25)[..., None]; return np.clip(renk, 0, 1), hh
r, h = orgu(([1, .8, 1.15, .9, 1.05, .85], 4), [kaya, yos, kum], [.60, .56, .49], kon=.8, yuv=.022, derz=.004, egri=.004); yaz('duvar', r, 1024); yaz('duvar_n', nrm(h, 5.5), 1024, 82)
r, h = orgu(([1] * 9, 7), [kaya, yos], [.50, .46, .41], kon=.7, yuv=.034, derz=.004, egri=.009, kub=True, derzr=.62); KAT.append(('z_kaldirim', r, nrm(h, 6)))
for ad, c, nn in KAT: yaz(ad, c, 1024 if ad not in ('z_kar', 'z_toprak') else 512, 70); yaz(ad + '_n', nn, 512, 76)
# ---- kiremit: yarım oluklar, sıralar bindirmeli ----
n = 1024; y, x = np.mgrid[0:n, 0:n] / n; sr_, st = 7, 9; tug = ac(F + 'wall.brick-red_0.webp'); kil = ac(F + 'wall.plaster-clay_0.webp'); renk = np.zeros((n, n, 3), np.float32); h = np.zeros((n, n), np.float32)
for i in range(st):
    for j in range(sr_):
        cx = (i + .5) / st + rs.normal(0, .0025); a = rs.normal(0, .025); yy = (y - j / sr_ + rs.normal(0, .006)) % 1; dx = (x - cx + .5) % 1 - .5 + (yy - .07) * a; w = .5 / st * (1.02 - .16 * yy * sr_); b = (np.abs(dx) < w) & (yy < 1.12 / sr_); p = np.sqrt(np.clip(1 - (dx / w) ** 2, 0, 1)); hh = p * .8 + (1.12 / sr_ - yy) * -1.6 + .35 + .02 * gri(kaya); uc = np.clip((1.12 / sr_ - yy) * 90, 0, 1); hh = hh * uc; b &= hh > h; sx, sy = rs.randint(0, n, 2); I = np.nonzero(b); c = kaya[(I[0] + sy) % n, (I[1] + sx) % n]; t = rs.normal(1, .11); tn = np.array([.55, .32 + rs.normal(0, .03), .22 + rs.normal(0, .025)]) * t; lk = yos[(I[0] + sx) % n, (I[1] + sy) % n]; m = np.clip((lk.mean(1) - .46) * 6, 0, .55)[:, None]; renk[I] = ((c - kaya.mean((0, 1))) * .8 + tn) * (1 - m) + lk * m * .85; h[I] = hh[I]
ao = bul2(np.repeat(np.clip(h, 0, 1)[..., None], 3, 2), 12)[..., 0]; renk *= np.clip(.95 + (h - ao) * 1.5, .22, 1.2)[..., None]; yaz('kiremit', renk, 1024, 74); yaz('kiremit_n', nrm(h, 7), 1024, 78)
# ---- düz malzemeler ----
siv = ac(F + 'wall.plaster-white_0.webp'); ck = np.clip((gri(yos) - .52) * 3, 0, 1)[..., None]; siv2 = ort(siv, [.80, .76, .69], .8, 1.9) * (1 - ck * .16); siv2 *= (.93 + .14 * gri(kum)[..., None] / gri(kum).mean()); yaz('siva', siv2, 1024, 72); yaz('siva_n', nkar(ac(F + 'wall.plaster-clay_1.webp'), kumn * .5 + .25 + np.array([0, 0, .25])), 512, 80)
pl, pln = ac(bul('brown_planks*', 'diff')), ac(bul('brown_planks*', 'nor')); yaz('ahsap', np.rot90(ort(pl, [.40, .30, .22], .9, 1.15)), 1024, 74); t = np.rot90(pln).copy(); g = t[..., 0].copy(); t[..., 0] = 1 - t[..., 1]; t[..., 1] = g; t[..., :2] -= t[..., :2].mean((0, 1)) - .5; yaz('ahsap_n', t, 512, 80)
yaz('metal_n', nkar(ac(bul('Metal009*', 'Normal')), nrm(gri(bul2(kaya, 1.2)), 2.2)), 512, 80); g = np.clip(.30 + (gri(yos) - gri(yos).mean()) * .9 + (1 - gri(ac(bul('Metal009*', 'Rough')))) * .1, .08, 1); yaz('metal_r', np.dstack([g] * 3), 512, 74)
yaz('keten', ort(ac(F + 'fabric.linen_0.webp', 512), [.8, .8, .8], 0, 1.6), 512, 80); yaz('keten_n', ac(F + 'fabric.linen_1.webp', 512), 512, 84); yaz('deri', ort(ac(F + 'fabric.leather_0.webp', 512), [.62, .62, .62], 0, 2.2), 512, 80); yaz('deri_n', ac(F + 'fabric.leather_1.webp', 512), 512, 84)
for ad, f in (('kabuk', 'oak'), ('kabuk2', 'pine')): yaz(ad, ac(Z + f'lib/assets/bark/{f}_color_1k.jpg'), 512, 78); yaz(ad + '_n', ac(Z + f'lib/assets/bark/{f}_normal_1k.jpg'), 512, 80)
for ad, f in (('y_mese', 'oak'), ('y_sari', 'aspen'), ('y_disbudak', 'ash'), ('y_cam', 'pine')):
    i = Image.open(Z + f'lib/assets/leaves/{f}_color.png').convert('RGBA'); a = np.asarray(i).astype(np.float32); al = a[..., 3:] / 255; m = (a[..., :3] * al).sum((0, 1)) / al.sum(); a[..., :3] = a[..., :3] * al + m * (1 - al); i = Image.fromarray(a.astype(np.uint8)).resize((512, 512), Image.LANCZOS); b = io.BytesIO(); i.save(b, 'WEBP', quality=76); D[ad] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); z = Image.new('RGB', (512, 512), '#889'); z.paste(i, mask=i.split()[3]); OZ[ad] = z
# ---- gökyüzü: üst yarı; RGBM (rgb karekök, a yerine ayrı parlaklık haritası) ----
def gok(ad, f, kes, w=2048, hh=512, poz=1.0, isik=1.0):
    a = np.load(H + '/' + f + '.npy').astype(np.float32); s = a[:int(a.shape[0] * kes)]; s *= poz / np.median(s.mean(2)); yy = np.linspace(0, 1, hh) ** 1.0 * (s.shape[0] - 1); s = s[yy.astype(int)]; s = np.stack([np.asarray(Image.fromarray(s[..., c]).resize((w, hh), Image.BICUBIC)) for c in range(3)], 2); s = np.maximum(s, 0); v = s / (1 + s * .22); yv = np.clip(v / 3.2, 0, 1) ** (1 / 2.2); b = io.BytesIO(); Image.fromarray((yv * 255).astype(np.uint8)).save(b, 'JPEG', quality=94); D[ad] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(); OZ[ad] = Image.open(b).resize((1024, 1024)); L = s.mean(2); L = np.asarray(Image.fromarray(L).resize((64, 16), Image.BOX)); j, i = np.unravel_index(L.argmax(), L.shape); print(ad, 'güneş u', (i + .5) / 64, 'yükseklik°', 90 * (1 - (j + .5) / 16), 'en parlak', s.max())
gok('g_altin', 'winter_lake_01_2k', .462, poz=.62); gok('g_kizil', 'the_sky_is_on_fire_2k', .405, poz=.5)
open(OUT, 'w').write('// araclar/doku.py üretir, elle değiştirme. Kaynak ve lisanslar: LISANSLAR.md\nwindow.FOTO=' + json.dumps(D) + ';\n'); print(round(sum(map(len, D.values())) / 1e6, 2), 'MB', {k: round(len(v) / 1000) for k, v in D.items()})
if len(sys.argv) > 4:
    L = list(OZ.items()); W = Image.new('RGB', (8 * 200, (len(L) + 7) // 8 * 200))
    for i, (k, v) in enumerate(L): W.paste(v.resize((196, 196)), (i % 8 * 200, i // 8 * 200))
    W.save(sys.argv[4])
