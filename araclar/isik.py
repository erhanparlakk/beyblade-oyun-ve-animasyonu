"""Gerçek HDR ışığı ve zemin yükseklik haritalarını oyuna gömer: js/isik.js
HDR, parlaklık üssüyle (RGBE) kayıpsız PNG olarak saklanır: üst yarı renk, alt yarı üs. Yükseklikler js/foto.js içindeki normal haritalarından geri çıkarılır.
Kullanım: python araclar/isik.py ENVIROPACKS/package/asset/hdris js/foto.js ÇIKTI.js   (bpy, numpy ve pillow ister)"""
import bpy, sys, io, json, base64, re, numpy as np
from PIL import Image
H, F, OUT = sys.argv[1:4]; O = {'H': {}, 'Y': {}}
def oku(f): i = bpy.data.images.load(f'{H}/{f}.hdr'); w, h = i.size; a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); return a.reshape(h, w, 4)[::-1, :, :3].copy()
def kucult(a, w, h): y = (np.arange(h + 1) * a.shape[0] / h).astype(int); x = (np.arange(w + 1) * a.shape[1] / w).astype(int); return np.add.reduceat(np.add.reduceat(a, y[:-1], 0), x[:-1], 1) / (np.diff(y)[:, None, None] * np.diff(x)[None, :, None])
def yaz(ad, a):
    m = np.maximum(a.max(2), 1e-6); e = np.ceil(np.log2(m)).clip(-12, 12); c = (a / 2 ** e[..., None] * 255).round().clip(0, 255).astype(np.uint8); g = np.repeat((e + 128).astype(np.uint8)[..., None], 3, 2); b = io.BytesIO(); Image.fromarray(np.vstack([c, g])).save(b, 'PNG', optimize=True); O['H'][ad] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode(); print(ad, a.shape, 'en parlak', a.max().round(1), len(O['H'][ad]) // 1000, 'KB')
# gökyüzü: js/foto.js'teki g_altin ile aynı kesim ve poz, ama sıkıştırılmamış parlaklık
a = oku('winter_lake_01_2k'); a = a[:int(a.shape[0] * .462)]; a *= .62 / np.median(a.mean(2)); yaz('altin', kucult(a, 256, 64))
a = oku('colorful_studio_1k'); yaz('studyo', np.minimum(kucult(a, 512, 256), 60))
D = json.loads(re.search(r'window\.FOTO=(\{.*\});', open(F).read(), re.S)[1])
for k in ['z_cimen', 'z_toprak', 'z_kuru', 'z_kaya', 'z_kum', 'z_kar', 'z_yosun', 'z_kaldirim']:
    n = np.asarray(Image.open(io.BytesIO(base64.b64decode(D[k + '_n'].split(',')[1]))).convert('RGB').resize((256, 256), Image.LANCZOS)).astype(float) / 127.5 - 1; z = np.maximum(n[..., 2], .2); p, q = -n[..., 0] / z, n[..., 1] / z; p -= p.mean(); q -= q.mean(); u = np.fft.fftfreq(256) * 2 * np.pi; U, V = np.meshgrid(u, u); d = U ** 2 + V ** 2; d[0, 0] = 1
    h = np.real(np.fft.ifft2((-1j * U * np.fft.fft2(p) - 1j * V * np.fft.fft2(q)) / d * (d > .004))); l, r = np.percentile(h, (2, 98)); h = ((h - l) / (r - l)).clip(0, 1); b = io.BytesIO(); Image.fromarray((h * 255).astype(np.uint8)).save(b, 'JPEG', quality=84); O['Y'][k] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(); open(f'/tmp/h_{k}.jpg', 'wb').write(b.getvalue()) if '-g' in sys.argv else 0
open(OUT, 'w').write('// araclar/isik.py üretir, elle değiştirme. Kaynak ve lisanslar: LISANSLAR.md\nwindow.ISIK=' + json.dumps(O) + ';\n'); print({k: len(v) // 1000 for k, v in O['Y'].items()})
