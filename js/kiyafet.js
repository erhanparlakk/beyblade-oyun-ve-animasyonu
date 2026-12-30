// Kıyafet: oyuncunun giysisi, hazır takımlar, kilitli parçalar ve diyardaki kişilerin kendi giysileri. Dövüş gücünü değiştirmez.
(function (g) {
const $ = id => document.getElementById(id), O = () => g.Oyun, D = () => g.Oyun.D, Se = Savas.Ses;
const ILK = { tip: 'erkek', ten: '#ffffff', sac: '#3a2a1e', boy: 'uzun', desen: 'sade', ic: '#4b4438', ic2: '#c8a25a', kol2: '', pelerin: 'uzun', renk: '#5e2f22', bas: '', basR: '#7a3b2a', basR2: '#c39a44', kusak: '', kusakR: '#8a2f22', omuz: '', omuzR: '#5a3a26', maske: '', maskeR: '#26242a', salvar: '', pant: '#2c2620', cizme: '#6b4a32' };
// Seçenekler: [değer, ad, akçe]. Fiyatı 'yan' olanlar yan görevle açılır.
const SEC = {
  tip: ['Beden', [['erkek', 'Genç 1'], ['kadin', 'Genç 2'], ['yasli', 'Yaşlı']]],
  boy: ['Boy', [['uzun', 'Uzun kaftan'], ['orta', 'Dizde'], ['kisa', 'Kısa ceket']]],
  desen: ['Desen', [['sade', 'Sade'], ['serit', 'Şeritli'], ['cizgi', 'Çizgili', 80], ['yarim', 'İki renk', 80], ['kare', 'Kareli', 120], ['baklava', 'Baklava', 160], ['dalga', 'Dalgalı', 'yan'], ['zirh', 'Pullu zırh', 500]]],
  pelerin: ['Pelerin', [['', 'Yok'], ['uzun', 'Uzun'], ['kisa', 'Kısa']]],
  bas: ['Başlık', [['', 'Yok'], ['bag', 'Alın bağı'], ['sapka', 'Yol şapkası', 120], ['sarik', 'Sarık', 160], ['kulah', 'Külah', 160], ['kapuson', 'Kapüşon', 200], ['bork', 'Kürklü börk', 240], ['migfer', 'Miğfer', 600], ['tac', 'Çember tacı', 'yan']]],
  kusak: ['Bel', [['', 'İp'], ['kusak', 'Kuşak'], ['kemer', 'Kemer', 90]]],
  omuz: ['Omuzluk', [['', 'Yok'], ['deri', 'Deri', 220], ['metal', 'Çelik', 'yan']]],
  maske: ['Yüz', [['', 'Açık'], ['1', 'Maske', 150]]],
  salvar: ['Pantolon', [['', 'Dar'], ['1', 'Şalvar']]]
};
const RAD = { ten: 'Ten', sac: 'Saç', ic: 'Kaftan rengi', ic2: 'Şerit ve desen rengi', kol2: 'Kol rengi', renk: 'Pelerin rengi', basR: 'Başlık rengi', basR2: 'Başlık süsü', kusakR: 'Bel rengi', omuzR: 'Omuzluk rengi', maskeR: 'Maske rengi', pant: 'Pantolon rengi', cizme: 'Çizme rengi' };
const TEN = ['#ffffff', '#f0dccb', '#e0c0a4', '#c9a68c', '#a07a5e', '#7a5a44'], SAC = ['#17120f', '#2a1a12', '#3a2a1e', '#5a3a22', '#8a5a2c', '#b98a4a', '#8a2f1a', '#9a968e', '#d8d4cc'];
const BOLUM = [['takim', 'Takımlar', []], ['beden', 'Beden', ['tip', 'ten', 'sac']], ['kaftan', 'Kaftan', ['boy', 'desen', 'ic', 'ic2', 'kol2']], ['pel', 'Pelerin', ['pelerin', 'renk']], ['bas', 'Başlık', ['bas', 'basR', 'basR2', 'maske', 'maskeR']], ['bel', 'Bel ve omuz', ['kusak', 'kusakR', 'omuz', 'omuzR']], ['alt', 'Pantolon', ['salvar', 'pant', 'cizme']]];
const TAKIM = [
  ['Çırak', {}],
  ['Yolcu', { boy: 'kisa', desen: 'kare', ic: '#5a4a2a', ic2: '#a86a2a', kol2: '#d8cfb8', pelerin: 'kisa', renk: '#3c4a36', bas: 'sapka', basR: '#4a3020', basR2: '#a86a2a', salvar: '1', pant: '#3a4a3a' }],
  ['Kervancı', { desen: 'serit', ic: '#a08a5a', ic2: '#8a2f22', renk: '#23405c', bas: 'sarik', basR: '#d8cfb8', kusak: 'kusak', kusakR: '#8a2f22' }],
  ['Değirmenci', { boy: 'orta', desen: 'cizgi', ic: '#2f5a4a', ic2: '#d8b25c', pelerin: '', bas: 'kulah', basR: '#8a5a33', basR2: '#23405c', kusak: 'kemer', kusakR: '#4a2c1a', pant: '#5a2230' }],
  ['Sokak savruncusu', { boy: 'kisa', desen: 'yarim', ic: '#2a2a2e', ic2: '#c4161c', pelerin: '', bas: 'bag', basR: '#c4161c', kusak: 'kusak', kusakR: '#c4161c', pant: '#1c1c20' }],
  ['Kırağı bekçisi', { boy: 'orta', desen: 'baklava', ic: '#24485a', ic2: '#d8e8ee', renk: '#dfe4e6', bas: 'bork', basR: '#24485a', basR2: '#cfc8ba', kusak: 'kemer', kusakR: '#2a1a12', omuz: 'deri', omuzR: '#3a4a56' }],
  ['Gölge', { boy: 'kisa', desen: 'serit', ic: '#23212a', ic2: '#8a5ac0', renk: '#3a2752', bas: 'kapuson', basR: '#3a2752', maske: '1', maskeR: '#1c1a1e', kusak: 'kusak', kusakR: '#8a5ac0', pant: '#1a181f' }],
  ['Göl ulağı', { desen: 'dalga', ic: '#1c5f94', ic2: '#d8e8ee', renk: '#e0d8c8', kusak: 'kusak', kusakR: '#d8e8ee', pant: '#22384a' }],
  ['Kale muhafızı', { boy: 'orta', desen: 'zirh', ic: '#2a3a5a', ic2: '#b8bcc4', renk: '#7a1b1b', bas: 'migfer', basR: '#9aa0a8', basR2: '#c39a44', omuz: 'metal', omuzR: '#8d929b', kusak: 'kemer', kusakR: '#3a2418' }],
  ['Çember ustası', { desen: 'dalga', ic: '#1a1822', ic2: '#d8b25c', renk: '#4a1230', bas: 'tac', basR: '#d8b25c', basR2: '#2fd8ff', omuz: 'metal', omuzR: '#2a2832', kusak: 'kusak', kusakR: '#4a1230' }]
];
// Diyardaki kişiler. Her biri kendi giysisiyle gezer.
const KISILER_ = {
  safiye: { tip: 'kadin', sac: '#77706a', pelerin: 0, ic: '#5b3a2a', ic2: '#c07a3a', desen: 'serit', boy: 'orta', kol2: '#cfc4ae', kusak: 'kemer', kusakR: '#3a2418', bas: 'bag', basR: '#b8552e', pant: '#3a2e28' },
  tosun: { ic: '#8a4a2c', ic2: '#e0b070', desen: 'cizgi', boy: 'kisa', pelerin: 0, salvar: 1, pant: '#3a2a20', kusak: 'kusak', kusakR: '#d8b25c', bas: 'bag', basR: '#d8b25c' },
  hizir: { tip: 'yasli', renk: '#2f6f74', ic: '#5a665e', desen: 'serit', ic2: '#cfc4ae', bas: 'kapuson', basR: '#2f6f74' },
  mira: { tip: 'kadin', sac: '#1c1412', renk: '#1c5f94', ic: '#d8e8ee', ic2: '#1c5f94', desen: 'dalga', kusak: 'kusak', kusakR: '#1c5f94' },
  kaya: { ic: '#6d5a48', ic2: '#a5937a', desen: 'kare', boy: 'orta', renk: '#4a3d30', omuz: 'deri', omuzR: '#5a3a26', kusak: 'kemer', kusakR: '#2a1a12', pant: '#3a322a' },
  cagri: { ic: '#23212a', ic2: '#ffd21a', desen: 'yarim', boy: 'kisa', pelerin: 'kisa', renk: '#a58a1c', bas: 'sapka', basR: '#2a2622', basR2: '#ffd21a', kusak: 'kemer', kusakR: '#1c1512', pant: '#1c1b20' },
  alp: { ic: '#4c7c98', ic2: '#e8f0f2', desen: 'baklava', boy: 'orta', renk: '#dfe4e6', bas: 'bork', basR: '#34566c', basR2: '#cfc8ba', kusak: 'kemer', kusakR: '#2a1a12' },
  suskun: { tip: 'yasli', sac: '#d8d4cc', renk: '#4c4063', ic: '#1f1b28', ic2: '#7a68a0', desen: 'serit', bas: 'kapuson', basR: '#4c4063', maske: 1, maskeR: '#1a1720' },
  zeynep: { tip: 'kadin', sac: '#5a3a22', pelerin: 'kisa', renk: '#c22a6a', ic: '#e0c8b0', ic2: '#c22a6a', desen: 'baklava', kusak: 'kusak', kusakR: '#c22a6a' },
  cemil: { ic: '#d88a2a', ic2: '#2f8f74', desen: 'yarim', boy: 'kisa', pelerin: 0, salvar: 1, pant: '#2a4a5a', bas: 'kulah', basR: '#2f8f74', basR2: '#d88a2a', kusak: 'kusak', kusakR: '#f0e0c0' },
  hacer: { tip: 'kadin', sac: '#8a8680', pelerin: 0, ic: '#2f5a5a', ic2: '#9ac0b8', desen: 'dalga', boy: 'orta', kol2: '#d8cfb8', bas: 'sapka', basR: '#a88a4a', basR2: '#2f5a5a', kusak: 'kemer', kusakR: '#4a3020' },
  dursun: { tip: 'yasli', ic: '#7a4632', ic2: '#d0a884', desen: 'cizgi', boy: 'orta', pelerin: 0, bas: 'sarik', basR: '#cfc4ae', kusak: 'kusak', kusakR: '#4a2418', omuz: 'deri' },
  nigar: { tip: 'kadin', sac: '#17120f', renk: '#5a3a1a', ic: '#1f2a3a', ic2: '#d8a24a', desen: 'kare', kusak: 'kemer', kusakR: '#5a3a1a', bas: 'tac', basR: '#b98a3a', basR2: '#ff8a1a' },
  yunus: { ic: '#8a2f2a', ic2: '#f0e8dc', desen: 'baklava', boy: 'kisa', pelerin: 'kisa', renk: '#6a5a4a', bas: 'bork', basR: '#8a2f2a', basR2: '#e8e2d4', pant: '#4a4238', kusak: 'kemer', kusakR: '#2a1a12' },
  feride: { tip: 'kadin', sac: '#d8d4cc', renk: '#20202a', ic: '#d8d0c0', ic2: '#3d2a7a', desen: 'serit', kusak: 'kusak', kusakR: '#3d2a7a' },
  yelda: { tip: 'kadin', sac: '#5a3a22', ic: '#2f8f74', ic2: '#e8f0dc', desen: 'cizgi', boy: 'kisa', pelerin: 'kisa', renk: '#d8e8dc', pant: '#24443a', bas: 'bag', basR: '#e8f0dc', kusak: 'kemer', kusakR: '#3a2418' },
  ruzgar: { ic: '#d0921b', ic2: '#2a2a2e', desen: 'baklava', boy: 'orta', renk: '#2a2a2e', bas: 'sapka', basR: '#2a2622', basR2: '#d0921b', kusak: 'kusak', kusakR: '#8a2f22' },
  buse: { tip: 'kadin', sac: '#17120f', ic: '#c22f3f', ic2: '#1c1a1e', desen: 'yarim', boy: 'kisa', pelerin: 0, pant: '#1c1a1e', omuz: 'metal', omuzR: '#5a1a22', kusak: 'kemer', kusakR: '#1c1512' }
};
// Şehirlerin renkleri ve sık giyilenleri: aynı şehrin halkı birbirine benzer ama aynı giyinmez
const YORE = [
  { r: ['#7a4a32', '#b8552e', '#4d5b43', '#8a6a3c', '#cfc4ae'], b: ['', 'bag', 'kulah', ''], d: ['sade', 'serit', 'cizgi'] },
  { r: ['#2f8f74', '#d8b25c', '#3f5a63', '#e8e0cc', '#c46a3a'], b: ['sapka', '', 'bag', 'kulah'], d: ['cizgi', 'yarim', 'serit'] },
  { r: ['#1c5f94', '#2f5a5a', '#9ac0b8', '#5b4a63', '#d8cfb8'], b: ['sapka', '', 'sarik'], d: ['dalga', 'sade', 'serit'] },
  { r: ['#8a3a22', '#c46a3a', '#6d5a48', '#d0a884', '#4a2418'], b: ['sarik', 'sarik', '', 'kapuson'], d: ['cizgi', 'kare', 'sade'] },
  { r: ['#a5792e', '#23405c', '#5a2230', '#2f3b4a', '#d8a24a'], b: ['kulah', '', 'bag', 'sapka'], d: ['kare', 'baklava', 'serit'] },
  { r: ['#4c7c98', '#dfe4e6', '#8a2f2a', '#34566c', '#6a5a4a'], b: ['bork', 'bork', 'kapuson', ''], d: ['baklava', 'serit', 'sade'] },
  { r: ['#4c4063', '#20202a', '#8c3b67', '#5b5868', '#cfc8ba'], b: ['kapuson', '', 'kapuson', 'tac'], d: ['serit', 'sade', 'dalga'] }
];
const h = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); }, sc = (L, x) => L[Math.min(L.length - 1, Math.floor(x * L.length))];
// Tohuma göre değişmez bir halk giysisi
function halk(i, k) { const Y = YORE[i], s = i * 31 + k * 7 + 3, r = n => h(s, n), a = Math.floor(r(1) * 5), R = n => Y.r[(a + n) % 5], boy = sc(['uzun', 'orta', 'kisa', 'kisa'], r(2)); return { boy, desen: sc(Y.d, r(3)), ic: R(0), ic2: R(1), kol2: r(4) < .3 ? R(2) : '', pelerin: r(5) < .3 ? 'uzun' : r(5) < .5 ? 'kisa' : 0, renk: R(3), bas: sc(Y.b, r(6)), basR: R(4), basR2: R(1), kusak: sc(['', 'kusak', 'kemer'], r(7)), kusakR: r(8) < .5 ? '#3a2418' : R(2), salvar: r(9) < .5 ? 1 : 0, pant: sc(['#2c2620', '#3a4a3a', '#2a3a4a', '#4a3a2a', '#3a2230'], r(10)) }; }
// Yol kesenler: yırtık pırtık, yüzü kapalı. Paslı Taç adamları tek örnek giyinir.
function haydut(n) { const r = k => h(n + 91, k), R = ['#8f4a3c', '#4c7274', '#92784a', '#746a64', '#a07a50', '#5f5880'], a = Math.floor(r(1) * 6), q = k => R[(a + k) % 6]; return { tip: r(2) < .35 ? 'kadin' : 'erkek', boy: sc(['orta', 'kisa', 'kisa'], r(3)), desen: sc(['sade', 'kare', 'cizgi', 'serit'], r(4)), ic: q(0), ic2: q(2), renk: q(1), pelerin: sc(['uzun', 'kisa', 0], r(5)), bas: sc(['kapuson', 'bag', 'sapka', 'sarik', ''], r(6)), basR: q(3), maske: r(7) < .6 ? 1 : 0, maskeR: q(4), kusak: r(8) < .5 ? 'kemer' : 'kusak', kusakR: '#3a2418', omuz: r(9) < .3 ? 'deri' : '', salvar: r(10) < .5 ? 1 : 0, pant: '#54493c' }; }
const pasli = n => ({ tip: n % 3 ? 'erkek' : 'kadin', renk: '#17181f', pelerin: n % 2 ? 'kisa' : 'uzun', ic: '#23222a', ic2: '#b02a4a', desen: n % 2 ? 'yarim' : 'serit', boy: 'kisa', pant: '#17181f', bas: ['kapuson', 'bag', 'migfer', 'kapuson'][n % 4], basR: n % 4 === 2 ? '#5a4038' : '#17181f', basR2: '#b02a4a', maske: n % 4 !== 2 ? 1 : 0, maskeR: '#5a2030', omuz: n % 4 === 2 ? 'metal' : 'deri', omuzR: '#5a4038', kusak: 'kemer', kusakR: '#3a1420' });
// ---- kayıt ----
function tamamla(d) { const k = d.kiyafet = d.kiyafet || {}; k.g = { ...ILK, ...(k.g || {}) }; k.ac = k.ac || []; return d; }
const duz = o => ({ ...o, pelerin: o.pelerin === 'uzun' ? 1 : o.pelerin || 0, salvar: +o.salvar || 0, maske: +o.maske || 0 }), giyili = () => duz(D() && D().kiyafet ? D().kiyafet.g : ILK);
const bul = (a, v) => SEC[a][1].find(q => q[0] === v), kilit = (a, v) => { const q = SEC[a] && bul(a, v); return q && q[2] && !D().kiyafet.ac.includes(a + ':' + v) ? q[2] : 0; };
const eksik = o => Object.keys(SEC).filter(a => kilit(a, o[a])).map(a => ({ a, v: o[a], ad: bul(a, o[a])[1], f: kilit(a, o[a]) }));
function kazan(L) { const k = D().kiyafet, y = L.filter(x => !k.ac.includes(x)); k.ac.push(...y); return y.map(x => { const [a, v] = x.split(':'); return bul(a, v)[1].toLocaleLowerCase('tr'); }); }
// ---- ekran ----
let G = null, bol = 'takim';
function manken() { const m = Insan.kur(duz(G)); Object.assign(m.userData, { boy: 1.8, isik: .55, yakin: .5, bas: [0, 1.66, .05], oynat: (() => { let o; return t => { const d = o === undefined ? .016 : Math.min(.05, t - o); o = t; m.userData.yuru(0, d); }; })() }); return m; }
function goster(ayni) { const v = O().vit; v.son = null; v.koy(manken(), ayni); if (!ayni) v.aci = .35; v.odak = bol === 'bas' ? 'bas' : bol === 'alt' ? 'alt' : 'tam'; }
const esit = o => Object.keys(ILK).every(k => o[k] === G[k]);
const serit = (k, s) => { const L = k === 'ten' ? TEN : k === 'sac' ? SAC : V.RENKLER; return `<h4>${RAD[k]}</h4><div class="cip bys" data-k="${k}" role="group" aria-label="${RAD[k]}">${k === 'kol2' ? `<button data-r="" class="${s ? '' : 'on'}">Kaftanla aynı</button>` : ''}${L.map(r => `<button data-r="${r}" class="ry ${s === r ? 'on' : ''}" style="--r:${r}" aria-label="Renk ${r}"></button>`).join('')}${k === 'ten' ? '' : `<label class="ryS ${s && !L.includes(s) ? 'on' : ''}" style="--r:${s || '#888888'}">Başka<input type="color" value="${s || '#888888'}" aria-label="${RAD[k]}, başka renk"></label>`}</div>`; };
const gizli = k => k === 'renk' && !G.pelerin || k === 'basR' && !G.bas || k === 'basR2' && ['', 'sarik', 'kapuson', 'bag'].includes(G.bas) || k === 'kusakR' && !G.kusak || k === 'omuzR' && !G.omuz || k === 'maskeR' && !G.maske || k === 'ic2' && G.desen === 'sade' || k === 'salvar' && G.boy !== 'kisa';
const etk = f => f === 'yan' ? 'Yan görev' : f ? f + ' akçe' : '';
function ciz() { const eski = {}; document.querySelectorAll('#maIc .cip').forEach(c => { eski[c.dataset.k || 'ust'] = c.scrollLeft; }); const kp = $('maIc').scrollTop, L = eksik(G), top = L.reduce((s, x) => s + (x.f === 'yan' ? 0 : x.f), 0), yan = L.filter(x => x.f === 'yan'), b = BOLUM.find(q => q[0] === bol);
  const ic = bol === 'takim' ? `<div class="sec2">${TAKIM.map(([ad, t], i) => { const o = { ...ILK, tip: G.tip, ten: G.ten, sac: G.sac, ...t }, e = eksik(o), y = e.some(x => x.f === 'yan'), f = e.reduce((s, x) => s + (+x.f || 0), 0); return `<button data-t="${i}" class="${esit(o) ? 'on' : ''}"><b>${ad}</b><small>${!e.length ? 'Senin' : [f ? f + ' akçe' : '', y ? 'yan görev' : ''].filter(Boolean).join(' ve ')}</small></button>`; }).join('')}</div>` : b[2].filter(k => !gizli(k)).map(k => SEC[k] ? `<h4>${SEC[k][0]}</h4><div class="kys2">${SEC[k][1].map(([v, ad]) => { const f = kilit(k, v); return `<button data-s="${k}" data-v="${v}" class="${G[k] === v ? 'on' : ''}">${ad}${f ? `<small>${etk(f)}</small>` : ''}</button>`; }).join('')}</div>` : serit(k, G[k])).join('') + (bol === 'alt' && G.boy !== 'kisa' ? '<p class="hab">Şalvar kısa ceketle giyilir. Uzun kaftanda pantolonun yalnız paçası görünür.</p>' : '');
  $('maAlt').textContent = L.length ? 'Deniyorsun, henüz senin değil' : 'Üstünde. Gücünü değiştirmez'; $('maIc').innerHTML = `<div class="cip" data-k="ust">${BOLUM.map(q => `<button data-b="${q[0]}" class="${q[0] === bol ? 'on' : ''}">${q[1]}</button>`).join('')}</div>${ic}${L.length ? `<div class="kyAlt"><p>${L.map(x => `${x.ad}: ${x.f === 'yan' ? 'yan görevle açılır' : x.f + ' akçe'}`).join('. ')}.</p><div class="iki"><button data-g="1">Vazgeç</button>${yan.length ? '<button class="ana" data-y="1">Yan görevlere bak</button>' : `<button class="ana" data-al="1" ${D().akce < top ? 'disabled' : ''}>${D().akce < top ? `${top} akçe gerekiyor, sende ${D().akce}` : `Satın al, ${top} akçe`}</button>`}</div></div>` : ''}`;
  document.querySelectorAll('#maIc .cip').forEach(c => { c.scrollLeft = eski[c.dataset.k || 'ust'] || 0; }); { const u = document.querySelector('#maIc .cip'), o = u.querySelector('.on'); if (o.offsetLeft < u.scrollLeft || o.offsetLeft + o.offsetWidth > u.scrollLeft + u.clientWidth) u.scrollLeft = o.offsetLeft - 60; } $('maIc').scrollTop = kp; requestAnimationFrame(O().yerlesim); }
function sec() { if (!eksik(G).length) { D().kiyafet.g = { ...G }; O().kaydet(); if (Dunya.giydir) Dunya.giydir(); } goster(true); ciz(); }
function tikla(e) { const q = e.target.closest('button'); if (!q || q.disabled) return; Se.baslat(); Se.bas(); const d = q.dataset;
  if (d.b) { bol = d.b; $('maIc').scrollTop = 0; O().vit.odak = bol === 'bas' ? 'bas' : bol === 'alt' ? 'alt' : 'tam'; ciz(); $('maIc').scrollTop = 0; } else if (d.t) { G = { ...ILK, tip: G.tip, ten: G.ten, sac: G.sac, ...TAKIM[+d.t][1] }; sec(); } else if (d.s) { G[d.s] = d.v; sec(); } else if (d.r !== undefined) { G[q.parentNode.dataset.k] = d.r; sec(); } else if (d.g) { G = { ...D().kiyafet.g }; sec(); } else if (d.y) Yan.ac(); else if (d.al) { const L = eksik(G), f = L.reduce((s, x) => s + (+x.f || 0), 0); if (D().akce < f || L.some(x => x.f === 'yan')) return; D().akce -= f; D().kiyafet.ac.push(...L.map(x => x.a + ':' + x.v)); Se.kazan(); sec(); } }
function ac(gr) { G = { ...D().kiyafet.g }; Macera.ekran('Kıyafet', 'Hazırlanıyor', '<p class="hab">Kumaşlar seriliyor.</p>', gr); Insan.yukle().then(() => { if ($('maceraE').hidden || $('maAd').textContent !== 'Kıyafet') return; goster(); ciz(); $('maIc').onclick = tikla; $('maIc').onchange = e => { if (e.target.type === 'color' && $('maAd').textContent === 'Kıyafet') { G[e.target.closest('.bys').dataset.k] = e.target.value; sec(); } }; }); }
g.Kiyafet = { ILK, SEC, TAKIM, KISI: KISILER_, tamamla, giyili, halk, haydut, pasli, kazan, eksik, ac, duz };
})(window);
