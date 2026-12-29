// Dövüş fiziği ve yapay zekâ. Ekrandan bağımsız; sabit adımla ilerler.
(function (g) {
const R = 10, RC = 1.9, cl = (x, a, b) => Math.max(a, Math.min(b, x)), hyp = Math.hypot;
const UC = .27, DIS0 = .38, DIS1 = .66; // cep açıları (kuzeyden): uçurum ve iki dış cep
function topac(b, x, z, oyuncu) { return { b, x, z, vx: 0, vz: 0, r: .95, oyuncu, spin: 100, kilit: 100, en: 100, ruh: b.mu.includes('ucgoz') ? 50 : 0, atilT: 0, atilCd: 0, siper: 0, siperT: 0, ray: 0, rayCd: 1, rayY: 1, et: {}, izler: [], son: 9, giris: { x: 0, z: 0, siper: false }, aiT: 0, yatik: 0 }; }
// ölçülmüş denge payları: gövde ve ruh gücü başına vuruş çarpanı (node test/denge.js ayarla)
const DENGE = { boru: 1.02, evren: 1.1, tugrul: 1.08, boga: 0.86, bag: 0.93, pars: 0.94, sigin: 1.14, uyuz: 0.91, ejder: 0.96, mamut: 0.9, timsah: 0.82, at: 1.05, orumcek: 1.05, yarasa: 1.12, ahtapot: 1.04, azrail: 1.05, seraf: 0.99, ofan: 1.05, ifrit: 0.84, karakura: 1.1, ates: 1.04, su: 1.04, yildirim: 0.98, toprak: 1.05, ruzgar: 1.04, buz: 1.02, golge: 0.91, isik: 0.91 };
const NOTR = { sal: 1, zir: 1, hiz: 1, don: 1, krit: 1, agir: 1, kirma: 1, day: 1 }; // parçasız topaç
function kurSim(b1, b2, r = Math.random) {
  const a = topac(b1, 0, 6.2, true), c = topac(b2, 0, -5, false), s = { a, c, t: 0, olay: [], bitti: null, r };
  const pw = (x, y, e) => Math.pow(x / y, e);
  [[a, c], [c, a]].forEach(([p, o]) => { const P = p.b.st, O = o.b.st, oz = k => p.b.ex.includes(k), mu = k => p.b.mu.includes(k), T1 = V.top(p.b), T2 = V.top(o.b);
    p.vur = pw(P[0] / T1, O[2] / T2, .62) * pw(T1, T2, .75) * (oz('boynuz') ? 1.08 : 1) * (DENGE[p.b.p.govde] || 1) * p.b.el.reduce((k, e) => k * (DENGE[e] || 1), 1); p.kir = oz('dis') ? 1.15 : 1; p.kor = oz('kabuk') ? .82 : 1;
    p.hiz = pw(P[1] / T1, .25, .7) * pw(T1, T2, .25); p.yon = oz('yelpaze') ? 1.22 : 1; p.azal = pw(.25, P[3] / T1, .8) * pw(T2, T1, .4) * (oz('catal') ? .76 : 1);
    p.atilE = 34 * (oz('kanat') ? .7 : 1); p.enH = 21 * (mu('cifte') ? 1.25 : 1); p.ruhH = oz('yele') ? 1.2 : 1; p.kis = oz('kiskac'); p.tir = oz('tirpan'); p.can = oz('altikanat'); p.goz = oz('halka'); p.alz = oz('alaz'); p.zar = oz('zar'); if (o.b.ex.includes('kabus')) p.yon *= .86; p.m = mu('dev') ? 1.35 : 1; p.sure = mu('tac') ? 1.2 : 1;
    const k = p.tk = p.b.tk || NOTR; p.vur *= k.sal; p.kor /= k.zir; p.hiz *= k.hiz; p.azal /= k.don; p.m *= k.agir; });
  return s;
}
function firlat(p, q) { p.spin = 72 + 28 * q; const h = 5 + 8 * q; p.vz = (p.z > 0 ? -1 : 1) * h * .6; p.vx = (p.z > 0 ? 1 : -1) * h; }
function hasar(s, p, o, n, sp) { // p -> o
  let k = n * p.vur * p.kir * o.kor * (p.et.dag ? 1.6 : 1) * (p.tir && o.spin < 35 ? 1.25 : 1) * (p.et.hortum ? 1.9 : 1) * (p.b.mu.includes('damar') && p.spin < 30 ? 1.25 : 1), d = sp * p.vur;
  if (o.giris.siper && o.en > 0) { k *= .32; d *= .4; if (o.b.mu.includes('diken')) p.kilit -= n * .3; }
  if (o.b.mu.includes('kristal')) p.kilit -= k * .15;
  o.kilit -= k; if (o.kilit <= 0 && o.can) { o.can = false; o.kilit = 18; s.olay.push({ t: 'can', p: o }); } if (p.alz && p.atilT > 0) o.kor2 = 1.6; o.spin -= d; o.son = 0; if (p.kis) { const c = Math.min(.35, d); o.spin -= c; p.spin = Math.min(100, p.spin + c); }
  p.ruh += (k * 1.3 + 1.5) * p.ruhH; o.ruh += k * 1.1 * o.ruhH; return k;
}
// Sert vuruşlar bazen kritik olur; kritik vuruş çok nadiren rakibin topacını kırar. İkisi de saldırı gücüne bağlıdır.
const KRIT = .06, KIRMA = .008;
function kritik(s, p, o, h, n) {
  if (h < 9 || s.bitti || s.r() >= KRIT * p.tk.krit * Math.min(1.5, (h - 5) / 8)) return n;
  s.olay.push({ t: 'krit', p, o, x: o.x, z: o.z });
  if (!o.et.dag && s.r() < KIRMA * Math.pow(p.vur, 1.5) * p.tk.kirma / o.tk.day * (o.giris.siper ? .3 : 1)) { o.kirildi = 1; bitir(s, p, 'kirik', 4); }
  return n * 1.7;
}
const GUC = {
  ates: (s, p, o, k) => { p.et.alev = 5 * k * p.sure; },
  su: (s, p, o, k) => { const d = hyp(o.x - p.x, o.z - p.z) || 1, f = (9 + 9 * k) / o.m / (o.et.dag ? 3 : 1); o.vx += (o.x - p.x) / d * f; o.vz += (o.z - p.z) / d * f; o.son = 0; hasar(s, p, o, 9 * k, 2); },
  yildirim: (s, p, o, k) => { p.et.cak = 3; p.et.cakT = .15; p.et.cakK = k * p.sure; },
  toprak: (s, p, o, k) => { p.et.dag = 6.5 * k * p.sure; },
  ruzgar: (s, p, o, k) => { p.et.hortum = 5 * k * p.sure; },
  buz: (s, p, o, k) => { o.et.don = 3.6 * k * p.sure; hasar(s, p, o, 9 * k, 2); },
  golge: (s, p, o, k) => { const n = Math.min(o.spin, 13 * k * p.sure); o.spin -= n; p.spin = Math.min(100, p.spin + n); hasar(s, p, o, 4 * k, 0); },
  isik: (s, p, o, k) => { p.spin = Math.min(100, p.spin + 13 * k * p.sure); p.kilit = Math.min(100, p.kilit + 16 * k * p.sure); }
};
function ruhKullan(s, p, o) { if (p.ruh < 100) return false; p.ruh = 0; p.b.el.forEach((e, i) => GUC[e](s, p, o, p.b.el.length === 1 ? 1.25 : i ? .65 : .9)); s.olay.push({ t: 'ruh', p }); return true; }
function atil(s, p) { if (p.en < p.atilE || p.atilCd > 0 || p.giris.siper) return false; let { x, z } = p.giris, l = hyp(x, z); if (l < .2) { x = p.vx; z = p.vz; l = hyp(x, z) || 1; } p.en -= p.atilE; p.vx = p.vx * .35 + x / l * 14.5 * p.hiz; p.vz = p.vz * .35 + z / l * 14.5 * p.hiz; p.atilT = .42; p.atilCd = .3; p.ray = 0; s.olay.push({ t: 'atil', p }); return true; }
const cep = p => { const a = Math.abs(Math.atan2(p.x, -p.z)); return a < UC ? 3 : a > DIS0 && a < DIS1 ? 2 : 0; };
function bitir(s, k, tur, puan) { if (!s.bitti) { s.bitti = { k, tur, puan }; s.olay.push({ t: 'bitis', p: k === s.a ? s.c : s.a, tur }); } }
function adim(s, dt) {
  s.t += dt;
  for (const [p, o] of [[s.a, s.c], [s.c, s.a]]) {
    const G = p.giris, e = p.et; p.son += dt; p.atilT -= dt; p.atilCd -= dt; p.rayCd -= dt;
    for (const k of ['alev', 'dag', 'hortum', 'don']) if (e[k]) { e[k] -= dt; if (e[k] <= 0) delete e[k]; }
    let x = G.x, z = G.z, l = hyp(x, z); if (l > 1) { x /= l; z /= l; }
    if (e.don) { const c = Math.cos(s.t * 5), q = Math.sin(s.t * 5); [x, z] = [(x * c - z * q) * .25, (x * q + z * c) * .25]; }
    if (G.siper && p.en > 0) { p.en -= 16 * dt; p.siperT += dt; x *= .35; z *= .35; if (p.en <= 0) { G.siper = false; p.en = 0; } } else { p.siperT = 0; p.en = Math.min(100, p.en + p.enH * dt); }
    const zay = p.spin < 25 ? .6 + p.spin / 62 : 1, A = 25 * p.hiz * p.yon * zay * (e.hortum ? 1.35 : 1);
    if (p.ray > 0) { // kenar rayı
      p.ray -= dt; const a = Math.atan2(p.z, p.x), v = 17 * Math.sqrt(p.hiz) * (p.zar ? 1.25 : 1), y = p.rayY; p.vx = -Math.sin(a) * v * y; p.vz = Math.cos(a) * v * y;
      if (p.ray <= 0) { const q = G.x || G.z ? [x, z] : [o.x - p.x, o.z - p.z], n = hyp(...q) || 1, ic = [-Math.cos(a), -Math.sin(a)]; let fx = q[0] / n + ic[0] * .5, fz = q[1] / n + ic[1] * .5; const m = hyp(fx, fz) || 1; p.vx = fx / m * v; p.vz = fz / m * v; p.atilT = .5; p.rayCd = 2.2; }
    } else { p.vx += (x * A - p.x * 1.15) * dt; p.vz += (z * A - p.z * 1.15) * dt; const f = Math.exp(-(p.atilT > 0 ? .5 : 2.1) * dt); p.vx *= f; p.vz *= f; const w = 1.1 * dt * (p.oyuncu ? 1 : -1); [p.vx, p.vz] = [p.vx - p.vz * w * .25, p.vz + p.vx * w * .25]; }
    if (e.hortum) { const dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz) || 1; if (!o.et.dag) { o.vx += dx / d * 12 * dt; o.vz += dz / d * 12 * dt; } }
    if (e.alev) { p.izT = (p.izT || 0) - dt; if (p.izT <= 0) { p.izT = .09; p.izler.push({ x: p.x, z: p.z, t: 2.2 }); } }
    p.izler = p.izler.filter(i => (i.t -= dt) > 0); if (p.izler.some(i => hyp(i.x - o.x, i.z - o.z) < 1.25)) { o.kilit -= 11 * dt * p.vur * o.kor; o.yan = .2; } o.yan = (o.yan || 0) - dt; if (p.kor2 > 0) { p.kor2 -= dt; p.kilit -= 2.4 * dt; p.yan = .2; }
    if (e.cak) { e.cakT -= dt; if (e.cakT <= 0) { e.cakT = .36; e.cak--; const a = s.r() * 6.28, nx = Math.cos(a), nz = Math.sin(a); p.x = cl(o.x - nx * 2, -8, 8); p.z = cl(o.z - nz * 2, -8, 8); p.vx = nx * 5; p.vz = nz * 5; const f = 5 * e.cakK / (o.et.dag ? 3 : 1); o.vx += nx * f; o.vz += nz * f; hasar(s, p, o, 3.6 * e.cakK, .8); s.olay.push({ t: 'cak', p, x: o.x, z: o.z }); if (!e.cak) delete e.cak; } }
    p.spin -= dt * (2 * p.azal + (G.siper ? .5 : 0) + s.t * .012); p.ruh = Math.min(100, p.ruh + 3 * p.ruhH * dt);
    p.x += p.vx * dt; p.z += p.vz * dt;
    const r = hyp(p.x, p.z), L = R - p.r * .55;
    if (r > L) { const nx = p.x / r, nz = p.z / r, vn = p.vx * nx + p.vz * nz, vt = -p.vx * nz + p.vz * nx, c = cep(p);
      if (c && p.ray <= 0 && vn > (p.son < 1.3 ? 5.6 : 13.5) * (p.goz ? 1.35 : 1)) { p.dusus = c; bitir(s, o, c === 3 ? 'ucurum' : 'dis', c); }
      else { p.x = nx * L; p.z = nz * L; if (p.ray <= 0) { if (vn > 0) { if (Math.abs(vt) > 4.2 && p.rayCd <= 0 && p.son > .35) { p.ray = .62; p.rayY = Math.sign(vt); s.olay.push({ t: 'ray', p }); } else { p.vx -= nx * vn * 1.55; p.vz -= nz * vn * 1.55; if (vn > 5) s.olay.push({ t: 'duvar', p, g: vn }); } } } } }
  }
  const { a, c } = s, dx = c.x - a.x, dz = c.z - a.z, d = hyp(dx, dz) || .01;
  if (d < RC && !s.bitti) { const nx = dx / d, nz = dz / d, va = a.vx * nx + a.vz * nz, vc = -(c.vx * nx + c.vz * nz), vn = va + vc;
    const ma = a.m * (a.et.dag ? 3 : 1) * (a.giris.siper ? 1.7 : 1), mc = c.m * (c.et.dag ? 3 : 1) * (c.giris.siper ? 1.7 : 1), M = ma + mc, it = RC - d; a.x -= nx * it * mc / M; a.z -= nz * it * mc / M; c.x += nx * it * ma / M; c.z += nz * it * ma / M;
    if (vn > .5) { const sa = Math.max(0, va), sc = Math.max(0, vc), pa = a.giris.siper && a.siperT < .24 && sc > 5, pc = c.giris.siper && c.siperT < .24 && sa > 5;
      const J = vn * 1.5 + 2.6, tx = -nz, tz = nx, sp = 1.3; const ka = clv(c.vur), kc = clv(a.vur);
      a.vx -= nx * J * mc / M * ka * (pa ? .25 : 1) - tx * sp; a.vz -= nz * J * mc / M * ka * (pa ? .25 : 1) - tz * sp; c.vx += nx * J * ma / M * kc * (pc ? .25 : 1) - tx * sp; c.vz += nz * J * ma / M * kc * (pc ? .25 : 1) - tz * sp;
      const f = q => (q * .15 + (q > 9 ? (q - 9) * .24 : 0));
      if (pa) { hasar(s, a, c, f(sc) * 1.1, 2); c.vx += nx * 7; c.vz += nz * 7; a.en = Math.min(100, a.en + 25); s.olay.push({ t: 'karsi', p: a }); } else hasar(s, c, a, kritik(s, c, a, sc, f(sc)) + vn * .035, vn * .06);
      if (pc) { hasar(s, c, a, f(sa) * 1.1, 2); a.vx -= nx * 7; a.vz -= nz * 7; c.en = Math.min(100, c.en + 25); s.olay.push({ t: 'karsi', p: c }); } else hasar(s, a, c, kritik(s, a, c, sa, f(sa)) + vn * .035, vn * .06);
      a.ray = c.ray = 0; s.olay.push({ t: 'vurus', x: a.x + nx * .95, z: a.z + nz * .95, g: vn, kim: sa > sc ? a : c }); } }
  if (!s.bitti) { const kir = [a, c].filter(p => p.kilit <= 0), dur = [a, c].filter(p => p.spin <= 0);
    if (kir.length) { const y = kir.length > 1 ? (a.kilit < c.kilit ? a : c) : kir[0]; y.kirildi = 1; bitir(s, y === a ? c : a, 'kilit', 2); }
    else if (dur.length) { const y = dur.length > 1 ? (a.spin < c.spin ? a : c) : dur[0]; y.durdu = 1; bitir(s, y === a ? c : a, 'omur', 1); } }
}
const clv = v => cl(v, .6, 1.6);
// us: 0..1 beceri
function yz(s, p, o, us, dt) {
  p.aiT -= dt; if (p.aiT > 0) return; p.aiT = .3 - us * .22 + s.r() * .08;
  const G = p.giris, dx = o.x - p.x, dz = o.z - p.z, d = hyp(dx, dz) || 1, t = cl(d / 16, 0, .5) * us, hx = dx + o.vx * t, hz = dz + o.vz * t, h = hyp(hx, hz) || 1; let x = hx / h, z = hz / h;
  const gel = -(o.vx * dx + o.vz * dz) / d; G.siper = gel > 9 && d < 5.2 && p.en > 20 && s.r() < us * .75;
  if (s.r() > us + .25) { const a = s.r() * 6.28; x = x * .4 + Math.cos(a) * .7; z = z * .4 + Math.sin(a) * .7; }
  else if (p.kilit < 35 && o.kilit > p.kilit + 10 && s.r() < us) { x = -x * .5 - z; z = -z * .5 + x; }
  else if (d > 6 && p.rayCd <= 0 && s.r() < .3 + us * .4) { const r = hyp(p.x, p.z) || 1; x = p.x / r - p.z / r * .9; z = p.z / r + p.x / r * .9; }
  if (p.z < -6 && Math.abs(p.x) < 7.6 && s.r() < us + .3) { z = Math.max(z, .7); }
  G.x = x; G.z = z;
  if (d < 7 && d > 2.2 && p.en > 45 && s.r() < .16 + us * .5) atil(s, p);
  if (p.ruh >= 100 && s.r() < .15 + us * .5) ruhKullan(s, p, o);
}
g.Sim = { DENGE, kurSim, firlat, adim, atil, ruhKullan, yz, R, UC, DIS0, DIS1 };
if (typeof module !== 'undefined') module.exports = g.Sim;
})(typeof window !== 'undefined' ? window : globalThis);
