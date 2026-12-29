// Topaç parçaları: dişli, hazne, topuz. Her parça +9'a kadar basılır. Etkiler yüzde olarak yazılır.
(function (g) {
const YUVA = { disli: { ad: 'Dişli', ac: 'Dış halka. Vuruş gücünü ve kritiği belirler.', ana: 'sal' }, hazne: { ad: 'Hazne', ac: 'Ortadaki metal gövde. Zırh ve kırılmaya direnç verir.', ana: 'zir' }, topuz: { ad: 'Topuz', ac: 'Yere basan uç. Hızı ve dönüşün ömrünü belirler.', ana: 'don' } };
const ETKI = { sal: 'Vuruş', zir: 'Zırh', hiz: 'Hız', don: 'Dönüş ömrü', krit: 'Kritik şansı', agir: 'Ağırlık', kirma: 'Kırma gücü', day: 'Kırılma direnci' };
// s: nadirlik 1-4, g: görünüş bilgisi (savas.js çizer)
const PARCA = {
  cirak:   { y: 'disli', ad: 'Çırak dişlisi', s: 1, e: {}, g: { n: 3, uz: .34, uc: .1 } },
  kurt:    { y: 'disli', ad: 'Kurt ağzı', s: 1, e: { sal: 4, krit: 10 }, g: { n: 4, uz: .42, uc: .02 } },
  yarimay: { y: 'disli', ad: 'Yarımay', s: 2, e: { sal: 5, hiz: 4 }, g: { n: 2, uz: .95, uc: .03 } },
  testere: { y: 'disli', ad: 'Testere', s: 2, e: { sal: 3, krit: 35 }, g: { n: 12, uz: .2, uc: .01 } },
  kalkan:  { y: 'disli', ad: 'Kalkan kenar', s: 2, e: { zir: 9, day: 15 }, ana: 'zir', g: { n: 6, uz: .3, uc: .2 } },
  kanca:   { y: 'disli', ad: 'Kanca diş', s: 3, e: { sal: 9, krit: 20, don: -3 }, g: { n: 3, uz: .8, uc: .01 } },
  sekiz:   { y: 'disli', ad: 'Sekiz köşe', s: 3, e: { sal: 6, zir: 6, krit: 10 }, g: { n: 8, uz: .26, uc: .03 } },
  girdapD: { y: 'disli', ad: 'Girdap dişlisi', s: 4, e: { sal: 11, krit: 35, hiz: 4, kirma: 25 }, g: { n: 5, uz: .9, uc: .008 } },
  ham:     { y: 'hazne', ad: 'Ham demir hazne', s: 1, e: {}, g: { k: '#6d7075', p: .5 } },
  bakir:   { y: 'hazne', ad: 'Bakır hazne', s: 1, e: { don: 4, zir: 1 }, g: { k: '#b0653a', p: .35 } },
  pirinc:  { y: 'hazne', ad: 'Pirinç hazne', s: 2, e: { zir: 6 }, g: { k: '#c19a45', p: .28 } },
  cift:    { y: 'hazne', ad: 'Çift cidarlı hazne', s: 2, e: { zir: 9, day: 25, hiz: -3 }, g: { k: '#8d9298', p: .3, kat: 1 } },
  kursun:  { y: 'hazne', ad: 'Kurşun dolgu', s: 2, e: { agir: 16, sal: 4, hiz: -4 }, g: { k: '#4b4f5a', p: .55 } },
  gok:     { y: 'hazne', ad: 'Gök demiri hazne', s: 3, e: { zir: 8, sal: 6, day: 20 }, g: { k: '#3f5f86', p: .22 } },
  civa:    { y: 'hazne', ad: 'Cıva haznesi', s: 3, e: { hiz: 6, don: 7 }, g: { k: '#c9d3da', p: .08 } },
  durgun:  { y: 'hazne', ad: 'Durgun hazne', s: 4, e: { zir: 13, don: 8, day: 45 }, g: { k: '#2d2b38', p: .18, kat: 1 } },
  bilye:   { y: 'topuz', ad: 'Bilye topuz', s: 1, e: {}, g: { t: 'top' } },
  sivri:   { y: 'topuz', ad: 'Sivri topuz', s: 1, e: { don: 6 }, g: { t: 'sivri' } },
  yassi:   { y: 'topuz', ad: 'Yassı topuz', s: 2, e: { zir: 5, agir: 8 }, g: { t: 'yassi' } },
  kaucuk:  { y: 'topuz', ad: 'Kauçuk topuz', s: 2, e: { hiz: 9, don: -4 }, ana: 'hiz', g: { t: 'yassi', k: '#2a2422' } },
  mil:     { y: 'topuz', ad: 'Rulmanlı mil', s: 3, e: { don: 12 }, g: { t: 'mil' } },
  elmas:   { y: 'topuz', ad: 'Elmas uç', s: 3, e: { don: 8, hiz: 6 }, g: { t: 'sivri', k: '#a9d8dd' } },
  girdapT: { y: 'topuz', ad: 'Girdap topuzu', s: 4, e: { hiz: 10, don: 10, krit: 15 }, g: { t: 'mil', k: '#d8b25c' } }
};
const NADIR = ['', 'Sıradan', 'İyi işçilik', 'Usta işi', 'Efsane'];
const ART = [0, 1.5, 3, 5, 7, 9.5, 12.5, 16, 20, 25], SANS = [1, 1, 1, .85, .7, .6, .5, .4, .3], TOZ = [1, 2, 3, 4, 6, 8, 11, 15, 20], AKCE = [20, 35, 55, 80, 120, 170, 240, 330, 450];
let sn = 0; const yeni = (t, n = 0) => ({ id: 'p' + Date.now().toString(36) + (sn++).toString(36) + Math.floor(Math.random() * 1296).toString(36), t, n });
const baslangic = () => [yeni('cirak'), yeni('ham'), yeni('bilye')];
function tekEtki(p) { const T = PARCA[p.t], o = {}; if (p.kirik) { o[T.ana || YUVA[T.y].ana] = -6; return o; } for (const k in T.e) o[k] = T.e[k] > 0 ? T.e[k] * (1 + .06 * p.n) : T.e[k]; const a = T.ana || YUVA[T.y].ana; o[a] = (o[a] || 0) + ART[p.n]; if (T.y === 'hazne') o.day = (o.day || 0) + p.n * 5; if (T.y === 'disli') { o.krit = (o.krit || 0) + p.n * 3; o.kirma = (o.kirma || 0) + p.n * 4; } return o; }
// Üç parçanın dövüşteki çarpanları
function etki(L) { const o = { sal: 1, zir: 1, hiz: 1, don: 1, krit: 1, agir: 1, kirma: 1, day: 1 }; L.forEach(p => { if (!p) return; const e = tekEtki(p); for (const k in e) o[k] += e[k] / 100; }); return o; }
const carpan = L => { const e = etki(L); return 1 + (e.sal - 1) * .55 + (e.zir - 1) * .45 + (e.hiz - 1) * .4 + (e.don - 1) * .4 + (e.krit - 1) * .06; };
const sans = p => Math.min(1, SANS[p.n] + (p.isi || 0) * .05);
const ucret = p => ({ toz: TOZ[p.n], akce: AKCE[p.n] }), onarim = p => ({ toz: 2 + p.n, akce: 40 + 35 * p.n });
// Tek basma denemesi. +6'dan sonra tutmazsa bir basamak düşer; her başarısız deneme sonraki şansı %5 artırır.
function bas(p, r = Math.random) { if (p.n >= 9 || p.kirik) return null; if (r() < sans(p)) { p.n++; p.isi = 0; return 'tuttu'; } p.isi = (p.isi || 0) + 1; if (p.n > 6) { p.n--; return 'dustu'; } return 'tutmadi'; }
const havuz = (y, enAz, enCok) => Object.keys(PARCA).filter(k => (!y || PARCA[k].y === y) && PARCA[k].s >= enAz && PARCA[k].s <= enCok);
const secL = (L, r) => L[Math.floor(r() * L.length)];
function ganimet(sv, r = Math.random) { const x = r(), s = sv >= 5 && x < .06 ? 4 : x < .04 + sv * .05 ? 3 : x < .35 + sv * .08 ? 2 : 1; return yeni(secL(havuz(null, s, s), r), Math.min(5, Math.floor(r() * (1 + sv * .6)))); }
// Rakip topacı: sv arttıkça parça kalitesi ve basamağı yükselir. Aynı tohum aynı takımı verir.
function takimYap(sv, tohum) { let s = (tohum * 7919 + 17) % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); return ['disli', 'hazne', 'topuz'].map(y => { const u = Math.max(1, Math.min(sv > 6.5 ? 4 : 3, Math.round(1 + sv * .36 + r() * .8 - .4))); return { id: 'r', t: secL(havuz(y, Math.max(1, u - 1), u), r), n: Math.max(0, Math.min(9, Math.round(sv - 1.2 + r() * 1.4))) }; }); }
const adi = p => PARCA[p.t].ad + (p.n ? ' +' + p.n : '');
const yaz = e => Object.keys(e).filter(k => Math.abs(e[k]) >= .5).map(k => `${ETKI[k]} ${e[k] > 0 ? '+' : ''}%${Math.round(e[k])}`.replace('+%', '+%').replace(/%-/, '-%'));
g.Parca = { YUVA, PARCA, ETKI, NADIR, SANS, yeni, baslangic, tekEtki, etki, carpan, sans, ucret, onarim, bas, havuz, ganimet, takimYap, adi, yaz };
if (typeof module !== 'undefined') module.exports = g.Parca;
})(typeof window !== 'undefined' ? window : globalThis);
