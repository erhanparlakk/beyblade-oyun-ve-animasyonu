// Dokular ve malzemeler. Yükseklik haritaları burada üretilir, dışarıdan resim gelmez.
(function (g) {
const T = THREE, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const hs = (x, y, z = 0) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const md = (a, n) => ((a % n) + n) % n;
function gur(x, y, z = 0, per = 0, py = per) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), a = f(x - X), b = f(y - Y), c = f(z - Z), h = (i, j, k) => per ? hs(md(X + i, per), md(Y + j, py), Z + k) : hs(X + i, Y + j, Z + k);
  const q = k => mix(mix(h(0, 0, k), h(1, 0, k), a), mix(h(0, 1, k), h(1, 1, k), a), b); return c ? mix(q(0), q(1), c) : q(0); }
const fbm = (x, y, z, o = 4, per = 0) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * gur(x, y, z + i * 17, per); x *= 2; y *= 2; z *= 2; per *= 2; a *= .5; } return s; };
function hucre(x, y, n, j = .8) { const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, dy = 0, id = 0; for (let i = -1; i < 2; i++) for (let k = -1; k < 2; k++) { const cx = X + i, cy = Y + k, u = md(cx, n), v = md(cy, n), px = cx + .5 + (hs(u, v, 3) - .5) * j, py = cy + .5 + (hs(u, v, 9) - .5) * j, d = Math.hypot(x - px, y - py); if (d < a) { b = a; a = d; dy = y - py; id = hs(u, v, 5); } else if (d < b) b = d; } return [a, b, dy, id]; }
const DOKU = {
  pul: (u, v) => { const [a, b, dy, id] = hucre(u * 10, v * 10, 10, .55), e = ss(.02, .22, b - a); return e * (.45 + .3 * (1 - a) + .35 * dy + id * .1) + .12 * fbm(u * 32, v * 32, 1, 2, 32); },
  kurk: (u, v) => { const w = fbm(u * 4, v * 4, 2, 2, 4) * 1.2; return .7 * gur(u * 64 + w * 6, v * 6, 4, 64, 6) + .3 * gur(u * 32 + w * 3, v * 8, 7, 32, 8); },
  cilt: (u, v) => { const w = fbm(u * 6, v * 6, 3, 3, 6), r = Math.abs(gur(u * 14, v * 5 + w * 3, 5, 14, 5) - .5) * 2, [a, b] = hucre(u * 22, v * 22, 22); return ss(0, .4, r) * .55 + ss(0, .3, b - a) * .25 + .25 * w; },
  tas: (u, v) => { const w = fbm(u * 8, v * 8, 1, 3, 8), [a, b, , id] = hucre(u * 5 + w * .35 - .17, v * 5 + w * .3 - .15, 5, 1); return ss(.0, .13, b - a) * (.45 + id * .3) + .45 * w * w + .1 * gur(u * 64, v * 64, 2, 64); },
  zirh: (u, v) => { const w = fbm(u * 8, v * 8, 6, 4, 8), [a, b, , id] = hucre(u * 3 + w * .2, v * 3 + w * .2, 3, 1); return ss(0, .06, b - a) * .4 + .35 * w + .12 * ss(.55, .75, gur(u * 40, v * 40, 3, 40)) + id * .1 + .15 * Math.abs(Math.sin((v + w * .12) * 40)); },
  kemik: (u, v) => { const w = fbm(u * 8, v * 8, 2, 3, 8); return .55 + .3 * Math.sin((u * 14 + w * 2.4) * 6.283) * .5 + .3 * w - .5 * ss(.72, .85, gur(u * 24, v * 24, 8, 24)); },
  altin: (u, v) => { const x = md(u * 4, 1) - .5, y = md(v * 4, 1) - .5, r = Math.hypot(x, y), a = Math.atan2(y, x), p = Math.abs(r - .3 - .08 * Math.cos(a * 6)), q = Math.abs(Math.sin(a * 4 + r * 26)); return .55 - .45 * (1 - ss(.012, .045, p)) - .3 * (1 - ss(.08, .3, q)) * ss(.42, .3, r) + .2 * fbm(u * 16, v * 16, 3, 3, 16) - .35 * ss(.47, .495, Math.max(Math.abs(x), Math.abs(y))); },
  kumas: (u, v) => .5 + .2 * Math.sin(u * 402) * Math.sin(v * 402) + .5 * (fbm(u * 6, v * 6, 4, 4, 6) - .5)
};
const T0 = {};
function doku(ad) {
  if (T0[ad]) return T0[ad]; const N = 256, f = DOKU[ad], h = new Float32Array(N * N), d = new Uint8Array(N * N * 4); let lo = 9, hi = -9;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = f(i / N, j / N); h[j * N + i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let k = 0; k < N * N; k++) h[k] = (h[k] - lo) / (hi - lo);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, dx = h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N], dy = h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i]; d[q * 4] = cl(.5 - dx * 1.6) * 255; d[q * 4 + 1] = cl(.5 - dy * 1.6) * 255; d[q * 4 + 2] = h[q] * 255; d[q * 4 + 3] = 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; katFoto(ad, t); return T0[ad] = t;
}
// Fotoğraflar yüklenince işlemsel yükseklikler gerçek deri, taş, metal ve kumaş ayrıntısıyla karışır.
const FT = { pul: ['deri', .75, .35, .5], cilt: ['deri', 1.3, .5, .6], tas: ['z_yosun', 1.5, .65, .45], zirh: ['z_kaya', 1.2, .5, .7], kemik: ['siva', 1.1, .5, .6], altin: ['z_yosun', .5, .3, .9], kumas: ['keten', 1.2, .5, .5] }; let foto2 = 0;
function katFoto(ad, t) { const q = FT[ad]; if (!q || !foto2) return; const n = 512, m = 256, oku = k => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(g.Sinema.D[k], 0, 0, n, n); return x.getImageData(0, 0, n, n).data; }, a = oku(q[0]), b = oku(q[0] + '_n'), e = t.image.data, d = new Uint8Array(n * n * 4); let or = 0, sp = 0; for (let i = 0; i < a.length; i += 4) or += a[i + 1]; or /= n * n; for (let i = 0; i < a.length; i += 4) sp += Math.abs(a[i + 1] - or); sp = sp / (n * n) || 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4, x = i / 2 - .25, y = j / 2 - .25, X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, al = h => { const A = (u, v) => e[(md(v, m) * m + md(u, m)) * 4 + h]; return mix(mix(A(X, Y), A(X + 1, Y), fx), mix(A(X, Y + 1), A(X + 1, Y + 1), fx), fy); }; d[k] = cl((al(0) - 127.5) * q[3] + 127.5 + (b[k] - 127.5) * q[1], 0, 255); d[k + 1] = cl((al(1) - 127.5) * q[3] + 127.5 + (b[k + 1] - 127.5) * q[1], 0, 255); d[k + 2] = cl(mix(al(2), 140 + (a[k + 1] - or) / sp * 42, q[2]), 0, 255); d[k + 3] = 255; } t.image = { data: d, width: n, height: n }; t.needsUpdate = true; }
function foto() { foto2 = 1; for (const ad in T0) if (DOKU[ad]) katFoto(ad, T0[ad]); }
// saçak (tüy tutamı) ve telek kartları: renk + saydamlık
function kart(ad) {
  if (T0[ad]) return T0[ad]; const W = 128, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (ad === 'sacak') { for (let i = 0; i < 95; i++) { const a = 14 + r() * 100, b = a + (r() - .5) * 46 + (a - 64) * .25, L = H * (.55 + r() * .44) * (1 - Math.abs(a - 64) / 190), g = 110 + r() * 145 | 0; x.fillStyle = `rgb(${g},${g},${g})`; const w = 1.5 + r() * 2.6; x.beginPath(); x.moveTo(a - w, H); x.quadraticCurveTo((a + b) / 2 - w + (r() - .5) * 14, H - L * .55, b, H - L); x.quadraticCurveTo((a + b) / 2 + w, H - L * .5, a + w, H); x.fill(); } }
  else { x.beginPath(); x.moveTo(64, H); x.bezierCurveTo(118, H - 40, 122, 70, 74, 3); x.bezierCurveTo(24, 30, 10, H - 60, 64, H); x.clip(); x.fillStyle = '#b9b9b9'; x.fillRect(0, 0, W, H); for (let i = 0; i < 230; i++) { const y = i * 1.25, k = 160 + r() * 62 | 0; x.strokeStyle = `rgba(${k},${k},${k},.8)`; x.lineWidth = 1.3; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(66, y + 26); x.quadraticCurveTo(66 + q * 28, y + 10, 66 + q * 62, y - 14); x.stroke(); } }
    x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const q = r() < .5 ? -1 : 1, y = 30 + r() * 170; x.beginPath(); x.moveTo(66 + q * 64, y - 16); x.lineTo(66 + q * (18 + r() * 16), y + 12); x.lineTo(66 + q * 64, y - 8); x.fill(); } x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#f2ead8'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, H); x.quadraticCurveTo(68, 100, 74, 6); x.stroke(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return T0[ad] = t;
}
function isilti() { if (T0.is) return T0.is; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return T0.is = new T.CanvasTexture(c); }
const zaman = { value: 0 };
// Üç eksenli detay: dünyaya değil gövdeye yapışır, UV gerekmez. pm = (pürüz, metal, kor)
function malz(ad, o = {}) {
  const M = new T.MeshStandardMaterial({ vertexColors: true, side: o.cift ? T.DoubleSide : T.FrontSide, envMapIntensity: o.cevre ?? 1 }), U = { uD: { value: doku(ad) }, uS: { value: o.s ?? 1.6 }, uN: { value: o.n ?? 1.4 }, uK: { value: o.kor || new T.Color(0) }, uC: { value: o.oyuk ?? .75 }, uT: zaman };
  M.userData.U = U;
  M.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute vec3 pm;varying vec3 vO,vP,vPm;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;vP=objectNormal;vPm=pm;');
    s.fragmentShader = 'uniform sampler2D uD;uniform float uS,uN,uC,uT;uniform vec3 uK;uniform mat3 normalMatrix;varying vec3 vO,vP,vPm;vec3 dN;float dH;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 nO=normalize(vP),w=pow(abs(nO),vec3(5.));w/=w.x+w.y+w.z;vec3 q=vO*uS;
        vec4 a=texture2D(uD,q.zy),b=texture2D(uD,q.xz),c=texture2D(uD,q.xy);vec4 a2=texture2D(uD,q.zy*3.1),b2=texture2D(uD,q.xz*3.1),c2=texture2D(uD,q.xy*3.1);
        a.xy=a.xy*2.-1.+(a2.xy-.5)*.7;b.xy=b.xy*2.-1.+(b2.xy-.5)*.7;c.xy=c.xy*2.-1.+(c2.xy-.5)*.7;
        dH=dot(w,vec3(a.z,b.z,c.z))*.8+dot(w,vec3(a2.z,b2.z,c2.z))*.2;
        dN=w.x*vec3(0.,a.y,a.x)+w.y*vec3(b.x,0.,b.y)+w.z*vec3(c.x,c.y,0.);
        diffuseColor.rgb*=mix(1.-uC,1.18,smoothstep(.05,.75,dH));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vPm.x+(.5-dH)*.45,.08,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vPm.y;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normalMatrix*normalize(nO+dN*uN));\n#ifdef DOUBLE_SIDED\nnormal*=(float(gl_FrontFacing)*2.-1.);\n#endif')
      .replace('#include <emissivemap_fragment>', 'float kr=vPm.z*smoothstep(.36,.08,dH)*(.75+.25*sin(uT*2.2+vO.y*4.));totalEmissiveRadiance+=uK*kr*2.6;'); };
  M.customProgramCacheKey = () => 'uc' + (o.cift ? 1 : 0); return M;
}
function kartMalz(ad, o = {}) { return new T.MeshStandardMaterial({ map: kart(ad), vertexColors: true, alphaTest: ad === 'sacak' ? .42 : .5, side: T.DoubleSide, roughness: ad === 'sacak' ? .78 : .55, envMapIntensity: .7, ...o }); }
// Stüdyo ortamı: üstte sıcak, yanlarda soğuk ışık kutusu
function ortam(R) { const S = new T.Scene(), k = (c, i, x, y, z, a, b) => { const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear().multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m); };
  S.background = new T.Color(.03, .024, .02); k('#ffd9a0', 9, 1, 8, 3, 7, 5); k('#8fc4ff', 7, -8, 2, -3, 3, 7); k('#ff9a50', 3.5, 8, 1, -4, 2, 6); k('#5a4028', 1, 0, -6, 0, 14, 14); const p = new T.PMREMGenerator(R), t = p.fromScene(S, .03).texture; p.dispose(); return t; }
g.Doku = { foto, malz, kartMalz, kart, isilti, ortam, gur, fbm, hs, zaman, ss };
})(window);
