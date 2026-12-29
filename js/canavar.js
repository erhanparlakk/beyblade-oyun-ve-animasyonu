// Canavarı genlerinden üretir. Yumuşak gövde: kapsüllerin birleşimi (SDF) + yüzey ağı.
// Sert parçalar (göz, boynuz, diş, pençe, pul, tüy, kanat) ayrıca eklenir.
(function (g) {
const T = THREE, { EL } = V;
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const v3 = a => new T.Vector3(a[0], a[1], a[2]);
const ekle = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
function rng(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296); }

function uzak(P, x, y, z) { // kapsül ya da elipsoit
  if (P.e) { const a = (x - P.a[0]) / P.e[0], b = (y - P.a[1]) / P.e[1], c = (z - P.a[2]) / P.e[2]; return (Math.sqrt(a * a + b * b + c * c) - 1) * P.mn; }
  const px = x - P.a[0], py = y - P.a[1], pz = z - P.a[2], t = P.L ? cl((px * P.d[0] + py * P.d[1] + pz * P.d[2]) / P.L) : 0;
  const qx = px - P.d[0] * t, qy = py - P.d[1] * t, qz = pz - P.d[2] * t;
  return Math.sqrt(qx * qx + qy * qy + qz * qz) - (P.ra + (P.rb - P.ra) * t);
}
function alan(L) {
  L.forEach(P => {
    if (P.e) { P.mn = Math.min(...P.e); P.lo = P.a.map((v, i) => v - P.e[i]); P.hi = P.a.map((v, i) => v + P.e[i]); }
    else { P.b = P.b || P.a; P.rb = P.rb ?? P.ra; P.d = ekle(P.b, P.a, -1); P.L = P.d[0] ** 2 + P.d[1] ** 2 + P.d[2] ** 2;
      const R = Math.max(P.ra, P.rb); P.lo = P.a.map((v, i) => Math.min(v, P.b[i]) - R); P.hi = P.a.map((v, i) => Math.max(v, P.b[i]) + R); }
    P.k = P.k ?? .09;
  });
  return (x, y, z) => { let d = 9; for (const P of L) { const e = uzak(P, x, y, z), h = Math.max(P.k - Math.abs(d - e), 0) / P.k; d = Math.min(d, e) - h * h * P.k * .25; } return d; };
}
function yuzey(L, H) { // naive surface nets
  const f = alan(L), lo = [9, 9, 9], hi = [-9, -9, -9];
  L.forEach(P => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], P.lo[i]); hi[i] = Math.max(hi[i], P.hi[i]); } });
  const o = lo.map(v => v - 2 * H), N = hi.map((v, i) => Math.ceil((v - o[i]) / H) + 3), [nx, ny, nz] = N, D = new Float32Array(nx * ny * nz).fill(9), id = (i, j, k) => i + nx * (j + ny * k);
  for (const P of L) {
    const a = P.lo.map((v, i) => Math.max(0, Math.floor((v - .16 - o[i]) / H))), b = P.hi.map((v, i) => Math.min(N[i] - 1, Math.ceil((v + .16 - o[i]) / H)));
    for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) {
      const q = id(i, j, k), e = uzak(P, o[0] + i * H, o[1] + j * H, o[2] + k * H), d = D[q], h = Math.max(P.k - Math.abs(d - e), 0) / P.k;
      D[q] = Math.min(d, e) - h * h * P.k * .25;
    }
  }
  const vi = new Int32Array(D.length).fill(-1), pos = [], idx = [], st = [1, nx, nx * ny];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = id(i, j, k); let n = 0, X = 0, Y = 0, Z = 0, s = 0;
    for (let c = 0; c < 8; c++) if (D[q + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * st[2]] < 0) s |= 1 << c;
    if (s === 0 || s === 255) continue;
    for (let c = 0; c < 8; c++) for (let x = 0; x < 3; x++) { const e = c | 1 << x; if (e === c || (s >> c & 1) === (s >> e & 1)) continue;
      const da = D[q + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * st[2]], db = D[q + (e & 1) + (e >> 1 & 1) * nx + (e >> 2) * st[2]], t = da / (da - db);
      X += (c & 1) + (x === 0 ? t : 0); Y += (c >> 1 & 1) + (x === 1 ? t : 0); Z += (c >> 2) + (x === 2 ? t : 0); n++; }
    vi[q] = pos.length / 3; pos.push(o[0] + (i + X / n) * H, o[1] + (j + Y / n) * H, o[2] + (k + Z / n) * H);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = id(i, j, k), a = D[q] < 0;
    for (let x = 0; x < 3; x++) { if (a === D[q + st[x]] < 0) continue; const u = st[(x + 1) % 3], w = st[(x + 2) % 3], A = vi[q], B = vi[q - u], C = vi[q - u - w], E = vi[q - w];
      if (a) idx.push(A, B, C, A, C, E); else idx.push(A, C, B, A, E, C); }
  }
  return { f, pos, idx };
}

const R_ = h => new T.Color(h).convertSRGBToLinear(); // hex -> doğrusal renk
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: typeof c === 'string' ? R_(c) : c, roughness: .55, metalness: .05, ...o });
const koni = new T.ConeGeometry(1, 1, 7); koni.translate(0, .5, 0);
const kure = new T.SphereGeometry(1, 14, 10);
function egri(pts, r0, r1, seg = 14, yan = 7) { // incelen kıvrık boynuz / gaga / pençe
  const c = new T.CatmullRomCurve3(pts.map(v3)), G = new T.TubeGeometry(c, seg, 1, yan, false), p = G.attributes.position;
  for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), r = mix(r0, r1, i / seg); for (let j = 0; j <= yan; j++) { const q = i * (yan + 1) + j; p.setXYZ(q, o.x + (p.getX(q) - o.x) * r, o.y + (p.getY(q) - o.y) * r, o.z + (p.getZ(q) - o.z) * r); } }
  G.computeVertexNormals(); return G;
}
const tuyG = (() => { // yaprak biçimli, hafif kıvrık tüy; kökü 0'da, +y yönüne uzar
  const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.16, .12, .2, .6, .06, .96); s.quadraticCurveTo(0, 1.03, -.05, .95); s.bezierCurveTo(-.15, .6, -.12, .14, 0, 0);
  const G = new T.ShapeGeometry(s, 5), p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .1 * p.getY(i) ** 2 - Math.abs(p.getX(i)) * .35); G.computeVertexNormals(); return G; })();
const pulG = (() => { const G = new T.SphereGeometry(1, 6, 4); G.scale(.62, .95, .22); G.translate(0, .55, 0); return G; })();
const tutamG = (() => { const G = new T.ConeGeometry(.3, 1, 5); G.translate(0, .5, 0); return G; })();
const levhaG = (() => { const G = new T.IcosahedronGeometry(1, 0); G.scale(.8, .95, .3); G.translate(0, .4, 0); return G; })();

// ---- iskelet planları -------------------------------------------------
const DORT = { boru: { len: 1.2, ch: .4, hp: .29, L: .86, r: .1, n: .5, a: .85 }, pars: { len: 1.5, ch: .39, hp: .36, L: .7, r: .135, n: .4, a: .6 },
  boga: { len: 1.4, ch: .6, hp: .42, L: .68, r: .15, n: .42, a: .22 }, sigin: { len: 1.15, ch: .36, hp: .31, L: 1.12, r: .072, n: .78, a: 1.1 }, bag: { len: 1, ch: .5, hp: .48, L: .42, r: .17, n: .62, a: .35 } };
function plan(b, m) {
  const P = [], ayak = [], t = b.govde, bb = 1 - m; let R = {};
  const add = (a, bb2, ra, rb, c = 0, o = {}) => { P.push({ a, b: bb2, ra, rb, c, ...o }); };
  const cift = (a, b2, ra, rb, c, o) => [1, -1].forEach(s => add([a[0] * s, a[1], a[2]], b2 && [b2[0] * s, b2[1], b2[2]], ra, rb, c, o));
  if (DORT[t]) {
    const q = { ...DORT[t] }; q.L *= mix(1, .68, bb); q.len *= mix(1, .78, bb); q.r *= mix(1, 1.2, bb); q.ch *= mix(1.08, .92, bb); q.n *= mix(1, .8, bb);
    const y = q.L + .1, z = q.len / 2, G = [0, y + .06, z], K = [0, y, -z];
    add(G, K, q.ch, q.hp, 0, { h: 1, k: .15 }); add([0, y - q.ch * .32, z * .7], [0, y - q.hp * .2, -z * .7], q.ch * .8, q.hp * .82, 2);
    if (t === 'boga') add([0, y + .36, z * .8], [0, y + .18, 0], .36, .2, 0, { h: 1, k: .2 });
    if (t === 'boru') add([0, y - .02, z + .16], null, .3, .3, 2, { h: 1 });
    const N = [0, y + q.ch * .35, z + q.ch * .45], B = ekle(N, [0, Math.sin(q.a), Math.cos(q.a)], q.n); add(N, B, q.ch * .66, .2, 0, { h: 1, k: .16 });
    const fx = q.ch * .62, hx = q.hp * .7;
    cift([fx, y, z], [fx * 1.12, q.L * .5, z - .05], q.r * 1.9, q.r * 1.05, 0, { h: 1 }); cift([fx * 1.12, q.L * .5, z - .05], [fx * 1.1, .1, z + .03], q.r * 1.05, q.r * .85, 1);
    cift([hx, y, -z], [hx * 1.25, q.L * .52, -z + .14], q.hp * .72, q.r * 1.15, 0, { h: 1 }); cift([hx * 1.25, q.L * .52, -z + .14], [hx * 1.2, q.L * .26, -z - .12], q.r * 1.1, q.r * .82, 1); cift([hx * 1.2, q.L * .26, -z - .12], [hx * 1.2, .1, -z - .02], q.r * .82, q.r * .85, 1);
    [[fx * 1.1, z + .03], [hx * 1.2, -z - .02]].forEach(([x, zz]) => { cift([x, q.r * .85, zz], [x, q.r * .7, zz + q.r * 1.1], q.r * 1.15, q.r * 1.1, 1); ayak.push([x, zz + q.r * 1.9, q.r]); });
    R = { bas: B, tb: [0, y + q.hp * .35, -z - q.hp * .75], omuz: [q.ch * .55, y + q.ch * .7, z * .55], sirt: [[0, y + q.ch, z * .8], [0, y + q.hp, -z]], sr: q.ch, merkez: [0, y, 0], len: q.len, hp: q.hp, kd: 0 };
  } else if (t === 'tugrul') {
    const y = mix(.62, .85, m), G = [0, y + .42, .16], K = [0, y + .05, -.22];
    add(G, K, .4, .28, 0, { h: 1, k: .16 }); add([0, y + .3, .28], [0, y + .05, .02], .3, .22, 2, { h: 1 });
    const B = [0, y + mix(.92, 1.12, m), .34]; add([0, y + .62, .22], B, .28, .2, 0, { h: 1, k: .16 });
    cift([.2, y + .02, -.1], [.25, y * .48, .04], .2, .1, 0, { h: 1 }); cift([.25, y * .48, .04], [.25, .1, 0], .065, .055, 1);
    [[0, .2], [.13, .13], [-.13, .13], [0, -.17]].forEach(([dx, dz]) => cift([.25, .08, 0], [.25 + dx, .05, dz], .055, .04, 1)); ayak.push([.25, .2, .07, 'kus']);
    R = { bas: B, tb: [0, y + .02, -.45], omuz: [.3, y + .58, .02], sirt: [[0, y + .8, 0], [0, y + .3, -.4]], sr: .36, merkez: [0, y + .3, 0], len: .7, hp: .3, kd: -.35 };
  } else if (t === 'evren') {
    const n = 40, S = i => { const u = i / n; if (u < .62) { const a = u / .62 * 5.9 + .3, r = mix(.42, .74, u / .62); return [Math.cos(a) * r, .2 + .05 * Math.sin(u * 9), Math.sin(a) * r * .9 - .12]; } const w = (u - .62) / .38, A = S(24.7), h = Math.sin(w * Math.PI * .5); return [A[0] * (1 - w) ** 1.6, A[1] + h * mix(.95, 1.35, m), A[2] * (1 - w) + mix(0, .28, w) - Math.sin(w * Math.PI) * .3]; };
    const rr = i => mix(.07, .25, cl(i / 14)) * (i > 32 ? 1 - .22 * (i - 32) / 8 : 1), q = []; for (let i = 0; i <= n; i++) q.push(S(i));
    for (let i = 0; i < n; i++) add(q[i], q[i + 1], rr(i), rr(i + 1), 0, { h: 1, k: .04 });
    for (let i = 27; i < n; i++) add(ekle(q[i], [0, 0, .08]), ekle(q[i + 1], [0, 0, .08]), rr(i) * .86, rr(i + 1) * .86, 2, { k: .03 });
    R = { bas: ekle(q[n], [0, .06, .1]), tb: ekle(q[1], [0, .04, 0]), omuz: [.16, q[33][1], q[33][2] - .1], sirt: [ekle(q[38], [0, 0, -.18]), ekle(q[29], [0, 0, -.2])], sr: 0, merkez: [0, .7, 0], len: 1, hp: .15, kd: .1, dik: 1 };
  } else { // çayan
    const y = mix(.34, .42, m); add([0, y, .34], [0, y + .02, -.1], .33, .37, 0, { h: 1, e2: 1 }); add([0, y, -.1], [0, y, -.62], .37, .25, 0, { h: 1 }); add([0, y - .12, .3], [0, y - .1, -.5], .26, .22, 2);
    for (let i = 0; i < 3; i++) { const z = .3 - i * .3, f = (1 - i) * .3; cift([.26, y, z], [.68, y + .3, z + f * .6], .085, .07, 1); cift([.68, y + .3, z + f * .6], [.98, .04, z + f * 1.4], .065, .025, 1); }
    const B = [0, y + .14, .66]; add([0, y + .04, .4], B, .27, .2, 0);
    R = { bas: B, tb: [0, y + .08, -.82], omuz: [.24, y + .3, .05], sirt: [[0, y + .37, .3], [0, y + .27, -.6]], sr: .3, merkez: [0, y, 0], len: 1, hp: .25, kd: .2 };
  }
  return { P, ayak, R, add, cift };
}
// kuyruklar
function kuyruk(b, m, W, S) {
  const { P, R } = W, t = b.kuyruk, A = R.tb, ad = b.mu.includes('cifte') ? [.42, -.42] : [0], L = mix(.75, 1.1, m);
  if (b.govde === 'evren' && t !== 'uyuz') return;
  ad.forEach(yan => {
    const N = (x, y, z) => { const c = Math.cos(yan), s = Math.sin(yan); return ekle(A, [x * c + z * s, y, z * c - x * s], L); };
    const zin = (pts, rs, c, h) => { for (let i = 0; i < pts.length - 1; i++) P.push({ a: pts[i], b: pts[i + 1], ra: rs[i], rb: rs[i + 1], c: i >= c ? 1 : 0, h, k: .06 }); };
    if (t === 'boru') zin([A, N(0, .02, -.3), N(0, .14, -.62), N(0, .36, -.86)], [.1, .18, .17, .03], 2, 1);
    else if (t === 'pars') zin([A, N(0, -.12, -.3), N(0, -.16, -.62), N(0, .04, -.9), N(0, .32, -.96)], [.1, .08, .075, .08, .07], 3, 0);
    else if (t === 'boga') { zin([A, N(0, -.1, -.16), N(0, -.55, -.2)], [.07, .04, .04], 9, 0); zin([N(0, -.55, -.2), N(0, -.82, -.2)], [.09, .02], 0, 1); }
    else if (t === 'sigin') zin([A, N(0, .14, -.18)], [.11, .05], 0, 1);
    else if (t === 'bag') zin([A, N(0, -.12, -.3)], [.14, .03], 9, 0);
    else if (t === 'evren') { const q = [A, N(0, -.15, -.35), N(.1, -.22, -.75), N(-.06, -.1, -1.1), N(.05, .16, -1.35)]; zin(q, [.2, .16, .12, .08, .03], 3, 1); }
    else if (t === 'uyuz') { const q = [A, N(0, .3, -.3), N(0, .72, -.38), N(0, 1.08, -.2), N(0, 1.24, .12)]; for (let i = 0; i < 4; i++) P.push({ a: q[i], b: ekle(q[i], ekle(q[i + 1], q[i], -1), .62), ra: .15 - i * .012, rb: .13 - i * .012, c: 0, k: .02 }); P.push({ a: q[4], ra: .14, c: 1, k: .03 }); S.push(['egri', [q[4], ekle(q[4], [0, .04, .2]), ekle(q[4], [0, -.16, .34])], .075, .004, 'sert']); }
    else if (t === 'tugrul') S.push(['yelpaze', A, yan, L]);
  });
}
// başlar. Her tür kendi hayvanının yüz oranlarını taşır.
function bas(b, m, W, S) {
  const { P, R } = W, t = b.bas, s = mix(1.42, 1.02, m) * (b.govde === 'uyuz' ? .92 : 1), O = R.bas, w = (x, y, z) => ekle(O, [x, y, z], s);
  const a = (p, q, ra, rb, c, o = {}) => P.push({ a: w(...p), b: q && w(...q), ra: ra * s, rb: rb * s, c, k: .05, ...o });
  const c2 = (p, q, ra, rb, c, o) => [1, -1].forEach(i => a([p[0] * i, p[1], p[2]], q && [q[0] * i, q[1], q[2]], ra, rb, c, o));
  const sr = (...x) => S.push(x), E = (x, y, r, o = {}) => sr('goz', w(0, .04, 0), [x, y, 1], r * s * mix(1.22, 1, m), o), yn = [1, -1], fr = mix(.72, 1, m);
  if (t === 'boru') {
    a([0, .04, 0], null, .25, .25, 0, { h: 1 }); a([0, -.03, .12], [0, -.08, .5 * fr], .16, .085, 2); a([0, .03, .14], [0, -.02, .5 * fr], .1, .07, 0); a([0, -.14, .1], [0, -.17, .42 * fr], .09, .05, 2); c2([.2, -.05, -.04], [.24, -.16, -.12], .12, .07, 2, { h: 1 });
    a([0, -.01, .55 * fr], null, .055, .055, 3); yn.forEach(i => sr('kulak', w(.15 * i, .2, -.06), [.25 * i, 1, -.05], .13 * s, .34 * s)); E(.46, .2, .06);
    if (m > .2) yn.forEach(i => sr('dis', w(.055 * i, -.1, .46 * fr), [0, -1, .1], .017 * s, .1 * s));
  } else if (t === 'pars') {
    a([0, .03, 0], null, .28, .28, 0); c2([.07, -.09, .24], null, .11, .11, 2); a([0, -.17, .16], [0, -.19, .24], .1, .08, 2); a([0, .02, .2], [0, -.01, .3], .1, .075, 0); c2([.2, -.09, .03], null, .13, .13, 2, { h: 1 });
    a([0, -.005, .36], null, .045, .045, 3); yn.forEach(i => { a([.2 * i, .25, -.04], null, .1, .1, 0); a([.205 * i, .25, .035], null, .055, .055, 1); }); E(.48, .2, .062, { ince: 1 });
  } else if (t === 'tugrul') {
    a([0, .05, 0], null, .23, .23, 0, { h: 1 }); a([0, .03, .1], [0, .01, .2], .17, .12, 0); a([0, -.12, 0], null, .16, .16, 2, { h: 1 }); c2([.1, .13, .13], [.15, .15, 0], .05, .05, 0);
    sr('egri', [w(0, .02, .2), w(0, .05, .36), w(0, -.02, .49), w(0, -.15, .5)], .1 * s, .008 * s, 'gaga'); sr('egri', [w(0, -.05, .2), w(0, -.07, .32), w(0, -.09, .39)], .06 * s, .01 * s, 'gaga'); E(.62, .22, .058, { kus: 1 });
    [-.5, -.2, .1, .4].forEach((q, i) => sr('tuy', w(q * .16, .24, -.08 - i % 2 * .05), [q * .5, .75, -.9], .3 * s, 1));
  } else if (t === 'boga') {
    a([0, .05, -.02], null, .25, .25, 0, { h: 1 }); a([0, 0, .08], [0, -.14, .42 * fr], .2, .145, 0); a([0, -.15, .44 * fr], null, .15, .15, 2); a([0, -.2, .12], [0, -.25, .36 * fr], .11, .1, 2);
    c2([.24, .06, -.05], [.42, .02, -.1], .06, .035, 1); yn.forEach(i => sr('kure', w(.065 * i, -.11, .44 * fr + .135), .03 * s, 'koyu')); E(.78, .16, .055);
  } else if (t === 'sigin') {
    a([0, .05, 0], null, .2, .2, 0, { h: 1 }); a([0, .01, .06], [0, -.12, .5 * fr], .155, .075, 0); a([0, -.13, .12], [0, -.17, .44 * fr], .08, .05, 2); a([0, -.09, .55 * fr], null, .055, .055, 3);
    yn.forEach(i => sr('kulak', w(.16 * i, .1, -.08), [i, .3, -.35], .085 * s, .34 * s)); E(.85, .16, .062);
  } else if (t === 'bag') {
    a([0, .03, -.02], [0, 0, .14], .22, .19, 0); a([0, -.09, .08], [0, -.1, .22], .15, .11, 2); c2([.13, .12, .1], [.17, .1, 0], .05, .05, 0); sr('egri', [w(0, .02, .27), w(0, .01, .37), w(0, -.09, .4)], .09 * s, .01 * s, 'gaga'); E(.72, .3, .056);
  } else if (t === 'evren') {
    a([0, .05, -.02], null, .2, .2, 0, { h: 1 }); a([0, .02, .08], [0, -.03, .52 * fr], .17, .1, 0); a([0, -.12, .06], [0, -.15, .46 * fr], .11, .065, 2); c2([.12, .12, .12], [.14, .15, -.08], .055, .06, 0); c2([.06, .03, .52 * fr], null, .045, .045, 0);
    yn.forEach(i => { sr('egri', [w(.09 * i, -.03, .5 * fr), w(.24 * i, -.02, .62), w(.36 * i, -.2, .56), w(.42 * i, -.42, .4)], .016 * s, .004 * s, 'vurgu'); for (let q = 0; q < 4; q++) sr('dis', w((.12 - q * .014) * i, -.08, (.2 + q * .09) * fr), [.15 * i, -1, .1], .013 * s, mix(.05, .1, m) * s); }); E(.66, .3, .05, { ince: 1 });
  } else {
    a([0, 0, -.05], [0, -.03, .16], .22, .17, 0); c2([.09, -.06, .24], null, .075, .075, 1); yn.forEach(i => sr('egri', [w(.09 * i, -.06, .27), w(.15 * i, -.12, .38), w(.03 * i, -.18, .44)], .045 * s, .005 * s, 'sert')); E(.38, .52, .05, { kus: 1 }); E(.9, .5, .032, { kus: 1 }); E(.14, .8, .026, { kus: 1 });
  }
  if (m > .45 && (t === 'pars' || t === 'boru' || t === 'boga')) { const [z, h, e] = { pars: [.35, -.15, .1], boru: [.47 * fr, -.11, .06], boga: [.55 * fr, -.2, .11] }[t]; for (let q = -2; q <= 2; q++) sr('dis', w(q * e * .5, h, z - Math.abs(q) * .03), [0, q % 2 ? -1 : -.9, .25], .022 * s, (Math.abs(q) === 2 ? .15 : .08) * m * s); }
  if (b.mu.includes('ucgoz')) sr('goz', w(0, .04, 0), [0, mix(.95, .85, m), 1], .055 * s, { tek: 1 });
  W.bs = s; W.w = w;
}
function ekler(b, m, W, S) {
  const { P, R, w } = W, s = W.bs, yn = [1, -1], sr = (...x) => S.push(x), var_ = k => b.ex.includes(k), g2 = mix(.6, 1.25, m);
  if (var_('boynuz')) yn.forEach(i => sr('egri', [w(.16 * i, .16, -.04), w(.38 * i, .2, -.02), w(.5 * i * g2, .34, .12), w(.44 * i * g2, .58 * g2, .26)], .075 * s, .006, 'boynuz'));
  if (var_('catal')) yn.forEach(i => { const q = [[.09, .2, -.06], [.24, .44, -.16], [.44, .68, -.14], [.42, .98, .02]].map(p => w(p[0] * i * g2, .2 + (p[1] - .2) * g2, p[2])); sr('egri', q, .042 * s, .008, 'boynuz');
    [[.24, .44, -.16, .2, .66, .1], [.4, .62, -.15, .62, .8, -.2], [.45, .8, -.09, .28, .98, -.02]].forEach(c => sr('egri', [w(c[0] * i * g2, .2 + (c[1] - .2) * g2, c[2]), w((c[0] + c[3]) / 2 * i * g2 * 1.06, .2 + ((c[1] + c[4]) / 2 - .24) * g2, (c[2] + c[5]) / 2), w(c[3] * i * g2, .2 + (c[4] - .2) * g2, c[5])], .028 * s, .005, 'boynuz')); });
  if (var_('dis')) yn.forEach(i => { const z = { tugrul: .2, boga: .42, sigin: .36, bag: .22, evren: .4, uyuz: .2, boru: .36 }[b.bas] ?? .3; sr('egri', [w(.09 * i, -.12, z), w(.1 * i, -.12 - .2 * g2, z + .05), w(.085 * i, -.12 - .36 * g2, z - .02)], .034 * s, .004, 'sert'); });
  if (var_('yele')) sr('yele', R);
  if (var_('yelpaze')) yn.forEach(i => { for (let q = 0; q < 6; q++) sr('zar', w(.13 * i, .06 - q * .035, -.12), [i * mix(.75, 1, q / 5), 1.15 - q * .36, -.5], (.42 + .1 * Math.sin(q)) * g2 * s); });
  if (var_('kabuk')) { if (R.dik) P.push({ a: ekle(R.sirt[1], [0, .1, 0]), e: [.36, .5, .2], c: 1, k: .03 }); else { const e = [Math.max(.52, R.sr * 1.35), .42, R.len * .62]; if (b.govde === 'tugrul') P.push({ a: ekle(R.merkez, [0, .1, -.24]), e: [.4, .46, .3], c: 1, k: .03 }); else { P.push({ a: ekle(R.merkez, [0, R.sr * .52, -.04]), e, c: 1, k: .03 }); P.push({ a: ekle(R.merkez, [0, R.sr * .34, -.04]), e: [e[0] * 1.13, .12, e[2] * 1.1], c: 4, k: .02 }); } } W.kabuk = 1; }
  if (var_('kiskac')) yn.forEach(i => { const d = b.govde === 'uyuz', A = d ? [.24 * i, .42, .42] : [R.omuz[0] * i, R.omuz[1] - .22, R.omuz[2] + .15], B = ekle(A, [.42 * i, .1, .24], g2), C = ekle(B, [-.06 * i, .02, .4], g2); P.push({ a: A, b: B, ra: .08, rb: .075, c: 1 }, { a: B, b: ekle(B, [-.02 * i, .02, .16], g2), ra: .07, rb: .15 * g2, c: 0 }, { a: ekle(B, [-.03 * i, .02, .24], g2), ra: .17 * g2, c: 0 });
    sr('egri', [ekle(C, [.07 * i, 0, -.08]), ekle(C, [.14 * i, 0, .14], g2), ekle(C, [0, 0, .34], g2)], .085 * g2, .006, 'sert'); sr('egri', [ekle(C, [-.08 * i, 0, -.08]), ekle(C, [-.13 * i, 0, .1], g2), ekle(C, [-.03 * i, 0, .26], g2)], .06 * g2, .006, 'sert'); });
  if (var_('kanat')) sr('kanat', R.omuz, mix(.62, 1.15, m) * (b.govde === 'tugrul' ? 1.12 : 1));
  const hat = (n, f) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n; f(ekle(R.sirt[0], ekle(R.sirt[1], R.sirt[0], -1), u), u, i); } }, yon = R.dik ? [0, .25, -1] : [0, 1, -.45];
  if (b.mu.includes('kristal')) hat(5, (p, u, i) => { sr('kristal', ekle(p, yon, -.06), [yon[0] + (i % 2 ? .4 : -.4), yon[1], yon[2]], .085, (.5 - Math.abs(u - .4) * .4) * g2); });
  else if (b.mu.includes('diken') || m > .45) hat(b.mu.includes('diken') ? 8 : 6, (p, u) => sr('dis', ekle(p, yon, -.05), yon, .05, (b.mu.includes('diken') ? .42 : .24) * (1 - Math.abs(u - .35)) * g2, 'boynuz'));
  if (m > .7 && !R.dik) yn.forEach(i => [0, 1, 2].forEach(q => sr('dis', ekle(R.omuz, [R.omuz[0] * .55 * i - R.omuz[0] + (R.omuz[0]) * i * .75, -.08 - q * .1, .16 - q * .16]), [i, .8, -.4], .05, .3 - q * .05, 'boynuz')));
  if (b.mu.includes('tac')) for (let i = -2; i <= 2; i++) sr('dis', w(i * .075, .22, -.03), [i * .25, 1, -.15], .028 * s, (.3 - Math.abs(i) * .05) * s, 'altin');
}

function kur(b, kalite = 1) {
  const m = cl((b.nesil - 1) / 4), W = plan(b, m), S = [], G = new T.Group(), r = rng(b.id), [e1, e2] = b.el, C1 = EL[e1], C2 = EL[e2 || e1];
  kuyruk(b, m, W, S); bas(b, m, W, S); ekler(b, m, W, S);
  const ana = R_(C1.c), vur = R_(e2 ? C2.c : C1.c2), acik = ana.clone().lerp(R_('#fff4dc'), .68), koyu = R_('#2b1f26'), par = R_(e2 ? C2.c2 : C1.c2);
  if (!e2) vur.lerp(ana, .35); ana.offsetHSL(0, 0, mix(.03, -.045, m));
  const boya = [ana, vur, acik, koyu, par], { f, pos, idx } = yuzey(W.P, (b.govde === 'evren' ? .05 : .048) / kalite), n = pos.length / 3, col = new Float32Array(n * 3), nor = new Float32Array(n * 3), tag = new Uint8Array(n), c = new T.Color(), q = new T.Color(), by = W.R.merkez[1];
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], h = .012; let gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; nor.set([gx, gy, gz], i * 3);
    let tw = 0, best = 9, bp; c.setRGB(0, 0, 0); for (const P of W.P) { const d = uzak(P, x, y, z); if (d < best) { best = d; bp = P; } if (d < .12) { const a = Math.exp(-d * 55); tw += a; q.copy(boya[P.c]).multiplyScalar(a); c.add(q); } } if (tw) c.multiplyScalar(1 / tw); else c.copy(boya[bp.c]);
    if (bp.c === 0) { // hayvanın deseni
      const u = b.govde; let p = 0; if (u === 'pars') p = Math.sin(z * 15 + Math.sin(y * 7) * 1.6 + Math.abs(x) * 3) > .5 ? .85 : 0; else if (u === 'sigin') { const a = Math.sin(z * 14) * Math.sin(y * 15 + z * 5) * Math.sin(x * 13 + 1.5); if (a > .3) p = -.8; } else if (u === 'boru') p = cl((gy - .3) * 1.4) * .7; else if (u === 'evren') p = Math.sin(y * 16 + z * 6 + x * 5) > .55 ? .6 : 0; else if (u === 'tugrul') p = cl(-gz) * .5; else if (u === 'uyuz') p = Math.sin(z * 26) > .75 ? .6 : 0; else p = cl(gy - .4) * .5;
      if (p > 0) c.lerp(u === 'boru' || u === 'pars' ? koyu : vur, p * .8); else if (p < 0) c.lerp(acik, -p);
    }
    if (W.kabuk && bp.e && bp.c === 1) { const a = Math.atan2(z, x) * 3, k = Math.min(Math.abs(Math.sin(a)), Math.abs(Math.sin(Math.hypot(x, z) * 9))); if (k < .16) c.lerp(koyu, .75); }
    if (b.mu.includes('damar') && bp.c === 0) { const k = Math.abs(Math.sin(x * 6 + Math.sin(y * 9) * 1.4 + Math.sin(z * 7) * 1.3)); if (k < .1) c.copy(par).multiplyScalar(1.5); }
    c.multiplyScalar(mix(.72, 1.06, cl(gy * .5 + .5))); col.set([c.r, c.g, c.b], i * 3); tag[i] = bp.h ? 1 : 0;
  }
  const g3 = new T.BufferGeometry(); g3.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g3.setAttribute('normal', new T.BufferAttribute(nor, 3)); g3.setAttribute('color', new T.BufferAttribute(col, 3)); g3.setIndex(idx);
  G.add(new T.Mesh(g3, new T.MeshStandardMaterial({ vertexColors: true, roughness: b.deri === 'pul' || b.deri === 'zirh' ? .42 : .8, metalness: .03 })));

  // deri: kürk tutamı, pul, tüy ya da zırh levhası yüzeye akış yönünde dizilir
  { const D = { kurk: [tutamG, .085, .1, .16], pul: [pulG, .1, .075, .16], tuy: [tuyG, .1, .24, .22], zirh: [levhaG, .2, .15, .1] }[b.deri], ar = D[1] / Math.sqrt(kalite), al = [], ht = new Map(), an = (x, y, z) => (x / ar | 0) + ',' + (y / ar | 0) + ',' + (z / ar | 0);
    for (let j = 0; j < n && al.length < 1500; j++) { const i = (j * 7919) % n; if (!tag[i] || (nor[i * 3 + 1] < -.45)) continue; const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], k = an(x + 9, y + 9, z + 9); if (ht.has(k)) continue; ht.set(k, 1); al.push(i); }
    const M = new T.InstancedMesh(D[0], new T.MeshStandardMaterial({ roughness: b.deri === 'pul' ? .35 : .85, side: T.DoubleSide }), al.length), O = new T.Object3D(), N = new T.Vector3(), F = new T.Vector3(), X = new T.Vector3(), mt = new T.Matrix4();
    al.forEach((i, k) => { N.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); F.set(0, b.govde === 'evren' || pos[i * 3 + 2] > W.R.bas[2] - .5 ? -.8 : -.25, -1); F.addScaledVector(N, -F.dot(N)).normalize().addScaledVector(N, D[3] * (b.deri === 'kurk' ? 1.6 : 1)).normalize(); X.crossVectors(F, N).normalize(); N.crossVectors(X, F); mt.makeBasis(X, F, N); O.quaternion.setFromRotationMatrix(mt); O.position.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); const s = D[2] * (.8 + r() * .5) * mix(.85, 1.15, m); O.scale.set(s, s, s); O.updateMatrix(); M.setMatrixAt(k, O.matrix); c.setRGB(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]).multiplyScalar(.88 + r() * .3); M.setColorAt(k, c); }); G.add(M); }

  const ML = { sert: mat('#f3e6cc', { roughness: .3 }), boynuz: mat(m > .5 ? '#3a2c2a' : '#cdb48c', { roughness: .4 }), gaga: mat('#e8a32a', { roughness: .3 }), koyu: mat(koyu), altin: mat('#e7b53a', { metalness: .7, roughness: .25 }), vurgu: mat(vur), kr: mat(par, { emissive: par, emissiveIntensity: .35, roughness: .1, flatShading: true }), zar: mat(vur, { side: T.DoubleSide, roughness: .5 }) };
  const dik = (o, y) => { o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v3(y).normalize()); return o; }, kon = (p, y, ra, h, M) => { const o = dik(new T.Mesh(koni, M), y); o.position.set(...p); o.scale.set(ra, h, ra); G.add(o); return o; };
  const isin = (o, d) => { const D = v3(d).normalize(); let t = .9; for (let i = 0; i < 40; i++) { const e = f(o[0] + D.x * t, o[1] + D.y * t, o[2] + D.z * t); if (e < .003) break; t -= Math.max(e * .7, .004); } return [ekle(o, [D.x, D.y, D.z], t), D]; };
  const goz = (p, D, R, o, i) => { const E = new T.Group(), iris = R_(e2 ? C2.c2 : C1.c2), ek = (x, y, z, sx, sy, sz, M) => { const q = new T.Mesh(kure, M); q.position.set(x * R, y * R, z * R); q.scale.set(sx * R, sy * R, sz * R); E.add(q); };
    ek(0, 0, -.28, 1.22, 1.22, .7, ML.koyu); ek(0, 0, 0, 1, 1, .72, mat(o.kus || m > .6 ? iris : '#fffaf0', { roughness: .15, ...(m > .6 ? { emissive: iris, emissiveIntensity: .45 } : {}) })); if (!o.kus && m <= .6) ek(0, 0, .22, .72, .78, .55, mat(iris, { roughness: .15 }));
    ek(0, 0, .42, o.ince || m > .6 ? .2 : .46, .62, .36, mat('#120b10', { roughness: .1 })); ek(-.24, .3, .66, .2, .2, .14, new T.MeshBasicMaterial({ color: '#fff' }));
    if (m > .15 && !o.tek) { const k = new T.Mesh(kure, mat(ana.clone().multiplyScalar(.62))); k.scale.set(1.45 * R, .5 * R, 1.15 * R); k.position.set(0, mix(1.05, .62, m) * R, .15 * R); k.rotation.z = .45 * m * i; E.add(k); }
    E.position.set(...p); E.lookAt(p[0] + D.x * .75 + 0, p[1] + D.y * .4, p[2] + D.z + .25); G.add(E); };
  const yel1 = mat(vur, { roughness: .85 }), yel2 = mat(ana.clone().lerp(koyu, .35), { roughness: .85 }), vur2 = vur.clone().lerp(acik, .35), anaA = ana.clone().lerp(acik, .3);
  const tuyler = [], tuyAt = (h, p, d, up, L, en, renk) => tuyler.push([h, p, d, up, L, en, renk]);
  S.forEach(([t, ...a]) => {
    if (t === 'egri') G.add(new T.Mesh(egri(a[0], a[1], a[2]), ML[a[3]]));
    else if (t === 'dis') kon(a[0], a[1], a[2], a[3], ML[a[4] || 'sert']);
    else if (t === 'kure') { const o = new T.Mesh(kure, ML[a[2]]); o.position.set(...a[0]); o.scale.setScalar(a[1]); G.add(o); }
    else if (t === 'kristal') { const o = dik(new T.Mesh(new T.CylinderGeometry(.35, 1, 1, 6), ML.kr), a[1]); o.position.set(...a[0]); o.scale.set(a[2], a[3], a[2]); G.add(o); kon(ekle(a[0], v3(a[1]).normalize().toArray(), a[3] * .5), a[1], a[2] * .37, a[3] * .3, ML.kr); }
    else if (t === 'kulak') { const o = kon(a[0], a[1], a[2], a[3], mat(ana)); o.scale.z *= .5; const i = kon(ekle(a[0], [0, 0, a[2] * .34]), a[1], a[2] * .62, a[3] * .8, mat(vur)); i.scale.z *= .4; }
    else if (t === 'goz') { const [o, d, R, k] = a; (k.tek ? [0] : [1, -1]).forEach(i => { const [p0, D] = isin(o, k.tek ? d : [d[0] * i, d[1], d[2]]), p = ekle(p0, D.toArray(), -R * .38); goz(p, D, R, k, i); }); }
    else if (t === 'zar') { const o = new T.Mesh(tuyG, ML.zar), up = v3(a[1]).normalize(); o.position.set(...a[0]); const X = new T.Vector3(0, 0, 1).cross(up).normalize(), Z = X.clone().cross(up); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X, up, Z)); o.scale.set(a[2] * 1.3, a[2], a[2]); G.add(o); }
    else if (t === 'tuy') tuyAt(G, a[0], a[1], [0, 1, 1], a[2], 1.4, vur);
    else if (t === 'yelpaze') for (let i = -3; i <= 3; i++) tuyAt(G, ekle(a[0], [i * .035, 0, .06]), [Math.sin(i * .19 + a[1]), -.12, -Math.cos(i * .19 + a[1])], [0, 1, .2], .82 * a[2], 1.5, i % 2 ? vur : ana);
    else if (t === 'yele') { const B = W.R.bas, s = W.bs; for (let h = 0; h < 3; h++) for (let i = 0; i < 13; i++) { const u = (i / 12 - .5) * 5, L = (.34 + .12 * r()) * mix(.75, 1.15, m) * s; kon(ekle(B, [Math.sin(u) * (.2 + h * .045) * s, Math.cos(u) * (.21 + h * .03) * s - h * .09, -.14 * s - h * .13]), [Math.sin(u) * .8, Math.cos(u) * .75 - .15, -.8 - h * .15], .075 * s, L, h % 2 ? yel2 : yel1); } }
    else if (t === 'kanat') [1, -1].forEach(i => { // omuz, dirsek, bilek ve üç sıra tüy; gerçek kuş kanadı dizilişi
      const K = new T.Group(), s = a[1], p = (x, y, z) => [x * i * s, y * s, z * s], hat = [p(0, 0, 0), p(.32, .34, -.1), p(.62, .5, .02), p(.98, .62, -.12)], ce = new T.CatmullRomCurve3(hat.map(v3)); K.position.set(a[0][0] * i, a[0][1], a[0][2]); K.add(new T.Mesh(egri(hat, .095 * s, .03 * s), mat(ana)));
      for (let k = 0; k < 9; k++) { const u = k / 8, c0 = ce.getPointAt(.68 + u * .32).toArray(); tuyAt(K, c0, [i * mix(.42, 1.25, u), mix(-1, .5, u ** 1.3), -.45], [0, .2, 1], s * mix(.86, 1.08, Math.sin(u * 2.2)), .95, k % 2 ? vur : vur2); }
      for (let k = 0; k < 9; k++) { const u = k / 8; tuyAt(K, ce.getPointAt(.06 + u * .62).toArray(), [i * mix(.05, .4, u), -1, -.45], [0, .2, 1], s * mix(.55, .84, u), 1.15, k % 2 ? vur : vur2); }
      [[11, .46, .04], [13, .26, .08]].forEach(([n2, L, z], h) => { for (let k = 0; k < n2; k++) { const u = k / (n2 - 1), c0 = ce.getPointAt(.04 + u * .93).toArray(); c0[2] += z * s * .6; tuyAt(K, c0, [i * mix(.1, .95, u), mix(-1, -.35, u), -.3], [0, .3, 1], s * L, 1.5, h ? ana : anaA); } });
      G.add(K); (G.userData.kanat = G.userData.kanat || []).push([K, i]); });
  });
  function tuyBas() { const gr = new Map(); tuyler.forEach(q => { if (!gr.has(q[0])) gr.set(q[0], []); gr.get(q[0]).push(q); });
    gr.forEach((L, h) => { const M = new T.InstancedMesh(tuyG, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .75 }), L.length), mt = new T.Matrix4(), X = new T.Vector3(), Z = new T.Vector3(); L.forEach(([, p, d, up, l, en, renk], k) => { const Y = v3(d).normalize(); X.crossVectors(Y, v3(up)).normalize(); Z.crossVectors(X, Y); mt.makeBasis(X.multiplyScalar(l * en), Y.multiplyScalar(l), Z.multiplyScalar(l)); mt.setPosition(...p); M.setMatrixAt(k, mt); M.setColorAt(k, renk); }); h.add(M); }); }
  tuyBas();
  // pençe / toynak
  W.ayak.forEach(([x, z, R2, k]) => [1, -1].forEach(i => { if (k) [[0, .2], [.13, .13], [-.13, .13]].forEach(([dx, dz]) => kon([(x + dx) * i, .06, dz], [dx * 2 * i, -.3, 1], .03, .11 * mix(.7, 1.3, m), ML.koyu)); else if (b.govde !== 'boga' && b.govde !== 'sigin') [-1, 0, 1].forEach(j => kon([x * i + j * R2 * .75, R2 * .6, z + (j ? -.02 : 0)], [j * .15, -.35, 1], R2 * .26, R2 * mix(.5, 1.25, m), ML.sert)); else { const o = new T.Mesh(new T.CylinderGeometry(R2 * 1.1, R2 * 1.4, R2 * 1.3, 8), ML.koyu); o.position.set(x * i, R2 * .62, z - R2 * .85); G.add(o); } }));
  G.traverse(o => { if (o.isMesh) { o.castShadow = kalite >= 1; } });
  const kutu = new T.Box3().setFromObject(G), by2 = new T.Vector3(); kutu.getSize(by2); G.userData.boy = Math.min(by2.y, 3); G.userData.en = Math.max(by2.x, by2.z);
  if (b.mu.includes('dev')) G.scale.setScalar(1.14);
  return G;
}
g.Canavar = { renk: R_, kur, mat, egri, koni, kure, mix, cl };
})(window);
