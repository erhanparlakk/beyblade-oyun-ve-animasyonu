"""MakeHuman (CC0) verisinden oyunun insanlarını pişirir: js/kisiler.js.
Kullanım: python3 -I araclar/kisi.py ARA3D_DATA/assets ÇIKTI.js"""
import sys, gzip, json, struct, io, base64, numpy as np
from PIL import Image
D, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]
T = {'Uint32Array': np.uint32, 'Float32Array': np.float32, 'Uint8Array': np.uint8, 'Uint16Array': np.uint16}
def pak(f):
    b = gzip.decompress(open(D + f, 'rb').read()); n = struct.unpack_from('<I', b, 4)[0]; j = json.loads(b[8:8 + n]); return j['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], 8 + n + (-(8 + n)) % 4 + a['offset']) for a in j['arrays']}
BM, BA = pak('base.pack'); TM, TA = pak('targets.pack'); P0 = BA['positions'].reshape(-1, 3).astype(np.float64)
i16 = lambda a, b: (a.astype(np.uint16) | (b.astype(np.uint16) << 8)).astype(np.int16).astype(np.float64)
def hedef(ad):
    o, n, s = TM['targets'][ad]; q = slice(o, o + n); ix = TA['idx'][q].astype(int); 
    if (np.diff(ix) < 0).any(): ix = np.cumsum(ix) % 65536
    return ix, np.stack([i16(TA['xlo'][q], TA['xhi'][q]), i16(TA['ylo'][q], TA['yhi'][q]), i16(TA['zlo'][q], TA['zhi'][q])], 1) * s
KE = ['kok', 'bel', 'gogus', 'boyun', 'bas', 'kopL', 'kolL', 'onL', 'elL', 'kopR', 'kolR', 'onR', 'elR', 'butL', 'balL', 'ayaL', 'butR', 'balR', 'ayaR']; ATA = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17]
BAS = ['root', 'spine04', 'spine02', 'neck01', 'head', 'clavicle.L', 'upperarm01.L', 'lowerarm01.L', 'wrist.L', 'clavicle.R', 'upperarm01.R', 'lowerarm01.R', 'wrist.R', 'upperleg01.L', 'lowerleg01.L', 'foot.L', 'upperleg01.R', 'lowerleg01.R', 'foot.R']
kem = {b['name']: b for b in BM['bones']}; AD = [b['name'] for b in BM['bones']]
def esle(n):
    while n not in BAS: n = kem[n]['parent'] or 'root'
    return BAS.index(n)
W = np.zeros((len(P0), len(KE))); o = BA['wOff'].astype(int); ES = [esle(n) for n in AD]
sat = np.repeat(np.arange(len(P0)), np.diff(o)); np.add.at(W, (sat, np.array(ES)[BA['wBone']]), BA['wVal'][:len(sat)]); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
def ekl(P, n): return P[BM['joints'][kem[n]['head']]].mean(0)
def donme(e, a): e = np.array(e, float) / np.linalg.norm(e); c, s = np.cos(a), np.sin(a); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3) + s * K + (1 - c) * K @ K
def poz(P, J, W, R):
    G = []; 
    for k in range(len(KE)):
        M = np.eye(4); M[:3, :3] = R.get(KE[k], np.eye(3)); M[:3, 3] = J[k] - M[:3, :3] @ J[k]; G.append(M if ATA[k] < 0 else G[ATA[k]] @ M)
    G = np.array(G); H = np.c_[P, np.ones(len(P))]; return np.einsum('nk,kij,nj->ni', W, G, H)[:, :3], np.array([(G[k] @ np.r_[J[k], 1])[:3] for k in range(len(KE))])
def vekil(f, P):
    m, a = pak('proxies/' + f + '.pack'); r = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3).astype(float); s = np.array([abs(P[q[0]][k] - P[q[1]][k]) / q[2] for k, q in enumerate(m['scale'])]); X = (P[r] * w[..., None]).sum(1) + a['offsets'].reshape(-1, 3) * s; return X, (W[r] * w[..., None]).sum(1), a
def uclu(sz, fv, fu, tut=None):
    t = []; o = 0
    for n in map(int, sz):
        v = fv[o:o + n]; u = fu[o:o + n]; o += n
        if tut is not None and not all(tut[i] for i in v): continue
        for k in range(1, n - 1): t.append(((v[0], u[0]), (v[k], u[k]), (v[k + 1], u[k + 1])))
    return np.array(t, int).reshape(-1, 3, 2)
def norm(P, F): n = np.zeros_like(P); c = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); [np.add.at(n, F[:, k], c) for k in range(3)]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def ag(P, W, uv, tr, N=None):
    """(köşe,uv) çiftlerini birleştirir, sıkıştırır."""
    F = tr[..., 0]; N = norm(P, F) if N is None else N; q, inv = np.unique(tr.reshape(-1, 2), axis=0, return_inverse=True); inv = inv.reshape(-1); p = P[q[:, 0]]; w = W[q[:, 0]]; ix = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, ix, 1); ww /= ww.sum(1, keepdims=True); u = uv[q[:, 1]].copy(); return dict(p=p, n=N[q[:, 0]], u=u, i=inv.astype(np.uint16), b=ix.astype(np.uint8), w=ww)
def seyrek(m, h):
    """Uzak görünüm: köşeleri hücrelerde toplar, aynı köşe dizisine ikinci bir üçgen listesi yazar."""
    hh = h(m) if callable(h) else np.full(len(m['p']), h); an = np.c_[np.floor(m['p'] / hh[:, None]), np.floor(m['u'] * 3), (m['n'] > .5).astype(int) - (m['n'] < -.5)]; an[:, 3:5] *= m.get('uvb', 1); _, ilk, inv = np.unique(an, axis=0, return_index=True, return_inverse=True); t = ilk[inv.reshape(-1)][m['i'].astype(int)].reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; return np.unique(t, axis=0).astype(np.uint16)
SEY = dict(deri=lambda m: np.where(m['p'][:, 1] > 1.35, .021, .042), cizme=.07, pantolon=.08, kaftan=.062, ayakkabi=.06, sac=.034, goz=.02, kas=.03, kirpik=.05, pelerin=.12)
def b64(a): return base64.b64encode(a.tobytes()).decode()
def paketle(m, ad=''):
    mn, mx = m['p'].min(0), m['p'].max(0); u0, u1 = m['u'].min(0), m['u'].max(0); w = np.round(m['w'] * 255).astype(int); w[:, 0] += 255 - w.sum(1)
    return dict(n=len(m['p']), mn=mn.round(4).tolist(), mx=mx.round(4).tolist(), u0=u0.round(4).tolist(), u1=u1.round(4).tolist(), p=b64(((m['p'] - mn) / np.maximum(mx - mn, 1e-9) * 65535).astype(np.uint16)), nr=b64((m['n'] * 127).round().astype(np.int8)), u=b64(((m['u'] - u0) / np.maximum(u1 - u0, 1e-9) * 65535).astype(np.uint16)), i=b64(m['i']), il=b64(m['il']), b=b64(m['b']), w=b64(w.astype(np.uint8)))
def res(i, q=80, b='JPEG'): o = io.BytesIO(); i.save(o, b, quality=q); return 'data:image/%s;base64,' % b.lower() + base64.b64encode(o.getvalue()).decode()
def kumas(P, kaps, kok, sut, sat, adim=420, uz=1.24, ac=1.0):
    """Pelerin: omuzdan asılı Verlet kumaş, gövde kapsüllerine çarpar, dökümü gerçek kırışıklık verir."""
    X = np.zeros((sat, sut, 3)); u = np.linspace(-1, 1, sut); 
    for j in range(sat):
        v = j / (sat - 1); a = u * (1.75 + .1 * v) * ac; r = .175 + .33 * v ** .55; X[j] = np.c_[np.sin(a) * r * 1.35, np.full(sut, kok[1] - .02 - v * uz * .98), kok[2] - np.cos(a) * r * 1.0 - .01]
    # yaka: omuz eğrisi üstünde sabit
    a = u * 1.95; X[0] = np.c_[np.sin(a) * .15, kok[1] + .035 - .075 * np.abs(np.sin(a)) ** 2, kok[2] - np.cos(a) * .115 + .012]; X += np.random.RandomState(3).normal(0, .003, X.shape); O = X.copy(); sab = X[0].copy()
    dv = uz / (sat - 1); w_top = .30 * 1.9; gen = np.linspace(.62, 2.35, sat) / (sut - 1); L = [((slice(None, -1), slice(None)), (slice(1, None), slice(None)), dv), ((slice(None, -2), slice(None)), (slice(2, None), slice(None)), dv * 2)]
    def bag(a, b, d, s=1.0):
        q = X[b] - X[a]; l = np.linalg.norm(q, axis=2, keepdims=True); d = np.asarray(d); d = d[:, None, None] if d.ndim == 1 else d; f = q * (l - d) / np.maximum(l, 1e-6) * .5 * s; return f
    for it in range(adim):
        V = (X - O) * .985; O = X.copy(); X = X + V; X[..., 1] -= 9.8 / 3600 * 1.0
        for _ in range(9):
            for par in (0, 1):
                a, b = (slice(par, -1, 2), slice(None)), (slice(par + 1, None, 2), slice(None)); f = bag(a, b, dv); X[a] += f; X[b] -= f
                a, b = (slice(None), slice(par, -1, 2)), (slice(None), slice(par + 1, None, 2)); f = bag(a, b, gen); X[a] += f; X[b] -= f
            for p in ((0, 1)):
                for (a, b) in (((slice(p, -1, 2), slice(None, -1)), (slice(p + 1, None, 2), slice(1, None))), ((slice(p, -1, 2), slice(1, None)), (slice(p + 1, None, 2), slice(None, -1)))): f = bag(a, b, np.hypot(dv, gen[p:-1:2]), .25); X[a] += f; X[b] -= f
            a, b = (slice(None), slice(None, -3)), (slice(None), slice(3, None)); f = bag(a, b, gen * 2.9, .1); X[a] += f; X[b] -= f
            for A, B, r in kaps:
                AB = B - A; t = np.clip(((X - A) @ AB) / (AB @ AB), 0, 1)[..., None]; C = A + t * AB; q = X - C; l = np.linalg.norm(q, axis=2, keepdims=True); m = (l < r)[..., 0]; X[m] = (C + q / np.maximum(l, 1e-6) * r)[m]
            X[..., 1] = np.maximum(X[..., 1], .03); X[0] = sab
    return X
KISI, DOK = {}, {}
UZ = {}
def doku(ad, f, s, q=80, gri=False, bic='JPEG', kes=None):
    if ad in DOK: return
    i = Image.open(D + 'textures/' + f); i = i.convert('RGBA' if bic == 'WEBP' else 'RGB'); i = i.crop(kes) if kes else i; i = i.resize(s if isinstance(s, tuple) else (s, s), Image.LANCZOS); DOK[ad] = res(i, q, bic)
def cilt(ad, f, sakal=None, koyu=0):
    i = Image.open(D + 'textures/' + f).convert('RGB').resize((2048, 2048))
    if sakal:
        a = np.asarray(i).astype(np.float32); y, x = np.mgrid[0:2048, 0:2048].astype(np.float32); dy = np.abs(y - 1058); sm = lambda a_, b_, t: np.clip((t - a_) / (b_ - a_), 0, 1) ** 2 * (3 - 2 * np.clip((t - a_) / (b_ - a_), 0, 1)); alt = 1846 - np.clip((dy - 70) / 200, 0, 1) ** 1.4 * 150
        m = sm(-26, 26, x - alt) * (1 - sm(1935, 1985, x - dy * .05)) * (1 - sm(255, 300, dy)); b = sm(1812, 1822, x) * (1 - sm(1838, 1848, x)) * (1 - sm(72, 100, dy)); m = np.maximum(m, b) * sm(.8, 1.25, np.hypot((x - 1866) / 30, dy / 66)); r_ = np.random.RandomState(5); g = np.asarray(Image.fromarray((r_.rand(1024, 2048) * 255).astype(np.uint8)).resize((2048 * 3, 2048), Image.BICUBIC).crop((0, 0, 2048, 2048))).astype(np.float32) / 255; g = sm(.25, .8, g); m = (m * (koyu * (.55 + .45 * g)))[..., None]; a = a * (1 - m) + np.array(sakal) * (.55 + .7 * g[..., None]) * m; i = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    o = Image.new('RGB', (1024, 1024), i.getpixel((1000, 1000))); o.paste(i.crop((1280, 350, 2048, 1750)).resize((560, 1021), Image.LANCZOS), (0, 0)); o.paste(i.crop((700, 1600, 1440, 2048)).resize((460, 278), Image.LANCZOS), (562, 0)); o.paste(i.crop((0, 0, 1280, 800)).resize((460, 288), Image.LANCZOS), (562, 280)); DOK[ad] = res(o, 84)
def ciltuv(u):
    x, y = u[:, 0] * 2048, (1 - u[:, 1]) * 2048; el = (y > 1600) & (x < 1440); bas = (x > 1285) & (y > 350) & (y < 1750) & ~el; X = np.where(el, 562 + (x - 700) * 460 / 740, np.where(bas, (x - 1280) * 560 / 768, 562 + x.clip(8, 1270) * 460 / 1280)); Y = np.where(el, (y - 1600) * 278 / 448, np.where(bas, (y - 350) * 1021 / 1400, 280 + y.clip(8, 790) * 288 / 800)); return np.c_[X / 1024, 1 - Y / 1024]
def kisi(ad, cins, hed, sac, giy, ayk, boyu):
    global P0
    P = P0.copy()
    for t, k in hed:
        ix, d = hedef(t); P[ix] += d * k
    J = np.array([ekl(P, n) for n in BAS]); 
    # kollar iner, dirsek hafif bükülür
    R = {}
    for s, i in (('L', 1), ('R', -1)):
        d1, d2, d3 = [v / np.linalg.norm(v) for v in (J[KE.index('on' + s)] - J[KE.index('kol' + s)], J[KE.index('el' + s)] - J[KE.index('on' + s)], ekl(P, 'finger3-1.' + s) - J[KE.index('el' + s)])]
        hz = lambda a, b: donme(np.cross(a, b / np.linalg.norm(b)), np.arctan2(np.linalg.norm(np.cross(a, b / np.linalg.norm(b))), a @ (b / np.linalg.norm(b)))); q1 = hz(d1, np.array([i * .20, -1, -.03])); q2 = donme([0, 1, 0], -i * .5) @ hz(q1 @ d2, np.array([i * .06, -1, .20])) @ q1; q3 = hz(q2 @ d3, np.array([i * .0, -1, .22])) @ q2; R['kol' + s] = q1; R['on' + s] = q1.T @ q2; R['el' + s] = q2.T @ q3
    par = {}
    X, Wg, g = vekil(giy, P); XA, WA, ga = vekil(ayk, P); XS, WS, gs = vekil(sac, P); XE, WE, ge = vekil('eyes_low-poly', P); XK, WK, gk = vekil('eyebrows_eyebrow0' + ('01' if cins == 'e' else '05'), P); XL, WL, gl = vekil('eyelashes_eyelashes02', P)
    PP, JJ = poz(P, J, W, R); y0 = poz(XA, J, WA, R)[0][:, 1].min(); ol = boyu / (PP[:13378, 1].max() - y0); don = lambda Q, w: (poz(Q, J, w, R)[0] - [0, y0, 0]) * ol; B = don(P, W); J2 = (JJ - [0, y0, 0]) * ol
    def kis(Q):
        # etek diz altına kısalır ve daralır, çizme görünür
        Q = Q.copy(); be = J2[0][1] - .02; t = np.clip((be - Q[:, 1]) / (be + .08), 0, 1); alt = .33; Q[:, 1] = np.where(t > 0, be - t * (be - alt), Q[:, 1]); dr = 1 - .15 * t; Q[:, 0] *= dr; Q[:, 2] = J2[0][2] + (Q[:, 2] - J2[0][2]) * dr; return Q
    gov = BA['regions'] ; uv = BA['uvs'].reshape(-1, 2).astype(float); tut = np.ones(len(P), bool); tut[g['deleteVerts']] = 0; tut[ga['deleteVerts']] = 0; tut[13380:] = 0
    # görünür deri: baş, boyun, eller
    bol = W.argmax(1); de = np.isin(bol, [3, 4, 8, 12]) | ((B[:, 1] > J2[3][1] - .1) & np.isin(bol, [2, 5, 9]) & (np.abs(B[:, 0]) < .1)) | (W[:, [8, 12]].sum(1) > .01) | (np.isin(bol, [7, 11]) & (B[:, 1] < J2[7][1] - .1)); sz = np.full(13378, 4); tr = uclu(sz, BA['faceVerts'], BA['faceUVs'], tut & de); u2 = ciltuv(uv); nn_ = norm(B, uclu(sz, BA['faceVerts'], BA['faceUVs'], np.arange(len(P)) < 13380)[..., 0]); hw = W[:, [8, 12]].sum(1); B2 = B - nn_ * (np.where(np.isin(bol, [7, 11, 8, 12]), .016 * (1 - np.clip(hw * 1.6, 0, 1)), 0) + np.where(np.isin(bol, [2, 5, 9]), .012 * np.clip(np.abs(B[:, 0]) / .1 - .5, 0, 1), 0))[:, None]; par['deri'] = ag(B2, W, u2, tr, norm(B, uclu(sz, BA['faceVerts'], BA['faceUVs'], np.arange(len(P)) < 13380)[..., 0]))
    # pantolon ve çizme: bacak yüzeyi dışa itilir
    Nn = norm(B, uclu(sz, BA['faceVerts'], BA['faceUVs'], np.arange(len(P)) < 13380)[..., 0]); bac = np.isin(bol, [13, 14, 15, 16, 17, 18, 0]) & (np.arange(len(P)) < 13380) & (B[:, 1] > .07); yk = B[:, 1]; dis = B + Nn * (np.where(yk < J2[14][1] - .02, .021, .003) + .004 * np.sin(yk * 95) * (yk < J2[14][1] - .02))[:, None]; tr = uclu(sz, BA['faceVerts'], BA['faceUVs'], bac & (yk < .56 * boyu / 1.78)); alt = (yk[tr[..., 0]].mean(1) < J2[14][1] - .02); cuv = np.c_[uv * 7]
    par['cizme'] = ag(dis, W, cuv, tr[alt]); par['pantolon'] = ag(dis, W, cuv, tr[~alt])
    for n, (Q, w, a) in dict(kaftan=(X, Wg, g), ayakkabi=(XA, WA, ga), sac=(XS, WS, gs), goz=(XE, WE, ge), kas=(XK, WK, gk), kirpik=(XL, WL, gl)).items(): par[n] = ag(kis(don(Q, w)) if n == 'kaftan' else don(Q, w), w, a['uvs'].reshape(-1, 2).astype(float), uclu(a['faceSizes'], a['faceVerts'], a['faceUVs']))
    K = lambda a, b, r: (J2[KE.index(a)], J2[KE.index(b)], r * boyu / 1.78); el = [J2[KE.index('el' + s)] * 1.0 for s in 'LR']; q = J2
    ok = lambda a, d: q[KE.index(a)] + np.array(d); kaps = [K('bel', 'gogus', .175), K('gogus', 'boyun', .115), (ok('gogus', [-.09, .1, 0]), ok('gogus', [.09, .1, 0]), .125), (ok('kok', [-.06, 0, 0]), ok('kok', [.06, 0, 0]), .16)] + [K('kol' + s, 'on' + s, .078) for s in 'LR'] + [K('kop' + s, 'kol' + s, .075) for s in 'LR'] + [K('on' + s, 'el' + s, .07) for s in 'LR'] + [K('but' + s, 'bal' + s, .12) for s in 'LR'] + [K('bal' + s, 'aya' + s, .1) for s in 'LR']
    ko = J2[3] + [0, -.02, -.005]; st, sa = 45, 34; C = kumas(None, kaps, ko, st, sa, uz=boyu * .70); Pc = C.reshape(-1, 3); uvc = np.stack(np.meshgrid(np.linspace(0, 3.2, st), np.linspace(3, 0, sa)), 2).reshape(-1, 2); f = np.arange(st * sa).reshape(sa, st); quad = np.stack([f[:-1, :-1], f[1:, :-1], f[1:, 1:], f[:-1, 1:]], -1).reshape(-1, 4); tr = np.concatenate([quad[:, [0, 1, 2]], quad[:, [0, 2, 3]]]); tr = np.stack([tr, tr], 2); wc = np.zeros((len(Pc), len(KE))); v = np.repeat(np.linspace(0, 1, sa), st); yan = np.abs(np.tile(np.linspace(-1, 1, st), sa)); wc[:, 2] = np.clip(1 - v * 1.1, .12, 1); wc[:, 1] = 1 - wc[:, 2]
    nc = norm(Pc, tr[..., 0]); dis_ = (nc * ((Pc - [0, 0, ko[2]]) * [1, 0, 1])).sum(1).mean() > 0; tr = tr if dis_ else tr[:, ::-1]; nc = nc if dis_ else -nc; par['pelerin'] = ag(Pc, wc, uvc, tr, nc); par['pelerin']['v'] = v[np.unique(tr.reshape(-1, 2), axis=0)[:, 0]]
    for k, m in par.items(): m['il'] = seyrek(m, SEY[k])
    print(ad, 'uzak üçgen', {k: len(m['il']) for k, m in par.items()}, sum(len(m['il']) for m in par.values()))
    KISI[ad] = dict(boy=boyu, J=J2.round(4).tolist(), par={k: paketle(m) for k, m in par.items()}); KISI[ad]['par']['pelerin']['v'] = b64((par['pelerin']['v'] * 255).astype(np.uint8)); print(ad, {k: (len(m['p']), len(m['i']) // 3) for k, m in par.items()}, 'boy', B[:13380, 1].max().round(2), 'kaftan alt', don(X, Wg)[:, 1].min().round(2))
E1 = lambda c, y, k='averagemuscle-averageweight': [(f'macrodetails/caucasian-{c}-{y}', 1), (f'macrodetails/universal-{c}-{y}-{k}', 1), (f'macrodetails/proportions/{c}-{y}-{k}-idealproportions', .7)]
kisi('erkek', 'e', E1('male', 'young', 'maxmuscle-averageweight'), 'hair_culturalibre_hair_02', 'outfit_mindfront_kimono', 'shoes_shoes01', 1.80)
kisi('yasli', 'e', E1('male', 'old'), 'hair_culturalibre_hair_02', 'outfit_mindfront_kimono', 'shoes_shoes01', 1.74)
kisi('kadin', 'k', E1('female', 'young'), 'hair_long01', 'outfit_mindfront_kimono', 'shoes_shoes01', 1.69)
cilt('c_erkek', 'skin_middleage_caucasian_male.jpg', (52, 36, 26), .82); cilt('c_yasli', 'skin_old_caucasian_male.jpg', (176, 168, 158), .9); cilt('c_kadin', 'skin_young_caucasian_female.jpg')
for a, f in (('s_erkek', 'hair_culturalibre_hair_02_dye'), ('s_kadin', 'hair_long01_dye')): doku(a, f + '.png', 512, 80, bic='WEBP')
doku('k_erkek', 'eyebrows_eyebrow001.png', 256, 80, bic='WEBP'); doku('k_kadin', 'eyebrows_eyebrow005.png', 256, 80, bic='WEBP'); doku('kirpik', 'eyelashes_eyelashes02.png', 256, 80, bic='WEBP'); doku('goz', 'eyes_brown.png', 512, 86); doku('ayakkabi', 'outfit_shoes01.jpg', 512, 80)
json.dump(dict(kemik=KE, ata=ATA, kisi=KISI, doku=DOK), io.open(OUT + '.tmp', 'w')); t = open(OUT + '.tmp').read(); open(OUT, 'w').write('// araclar/kisi.py üretir, elle değiştirme. Kaynak: MakeHuman (CC0), bkz. LISANSLAR.md\nwindow.KISILER=' + t + ';\n'); import os; os.remove(OUT + '.tmp'); print(round(len(t) / 1e6, 2), 'MB')
