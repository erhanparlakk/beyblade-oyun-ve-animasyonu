// Topaç parçaları: dişli, hazne, topuz ve gövde (topacın kendisi). Altı sınıf var: D, C, B, A, S, SS. Her parça +9'a kadar basılır.
(function (g) {
const YUVA = { disli: { ad: 'Dişli', ac: 'Dış halka. Vuruş gücünü ve kritiği belirler.', ana: 'sal' }, hazne: { ad: 'Hazne', ac: 'Ortadaki metal gövde. Zırh ve kırılmaya direnç verir.', ana: 'zir' }, topuz: { ad: 'Topuz', ac: 'Yere basan uç. Hızı ve dönüşün ömrünü belirler.', ana: 'don' }, govde: { ad: 'Topaç', ac: 'Topacın kendisi. Diğer parçalar buna takılır, görünüşünü en çok bu değiştirir.', ana: 'sal' } };
const ETKI = { sal: 'Vuruş', zir: 'Zırh', hiz: 'Hız', don: 'Dönüş ömrü', krit: 'Kritik şansı', agir: 'Ağırlık', kirma: 'Kırma gücü', day: 'Kırılma direnci' };
// s: sınıf 1-6 (D, C, B, A, S, SS), g: görünüş bilgisi (savas.js çizer). Market en çok B satar.
const PARCA = {
  cirak:   { y: 'disli', ad: 'Çırak dişlisi', s: 1, e: {}, g: { n: 3, uz: .34, uc: .1 } },
  kut:     { y: 'disli', ad: 'Küt dişli', s: 1, e: { zir: 2 }, ana: 'zir', g: { n: 5, uz: .24, uc: .13 } },
  kurt:    { y: 'disli', ad: 'Kurt ağzı', s: 2, e: { sal: 4, krit: 10 }, g: { n: 4, uz: .42, uc: .02 } },
  yarimay: { y: 'disli', ad: 'Yarımay', s: 2, e: { sal: 5, hiz: 4 }, g: { n: 2, uz: .95, uc: .03 } },
  testere: { y: 'disli', ad: 'Testere', s: 3, e: { sal: 4, krit: 35 }, g: { n: 12, uz: .2, uc: .01 } },
  kalkan:  { y: 'disli', ad: 'Kalkan kenar', s: 3, e: { zir: 9, day: 15 }, ana: 'zir', g: { n: 6, uz: .3, uc: .2 } },
  kanca:   { y: 'disli', ad: 'Kanca diş', s: 4, e: { sal: 9, krit: 20, don: -3 }, g: { n: 3, uz: .8, uc: .01 } },
  sekiz:   { y: 'disli', ad: 'Sekiz köşe', s: 4, e: { sal: 6, zir: 6, krit: 10 }, g: { n: 8, uz: .26, uc: .03 } },
  girdapD: { y: 'disli', ad: 'Girdap dişlisi', s: 5, e: { sal: 11, krit: 35, hiz: 4, kirma: 25 }, g: { n: 5, uz: .9, uc: .008 } },
  buzagiz: { y: 'disli', ad: 'Buzul ağzı', s: 5, e: { zir: 9, sal: 7, day: 30 }, ana: 'zir', g: { n: 9, uz: .5, uc: .02 } },
  gokdis:  { y: 'disli', ad: 'Göğün dişi', s: 6, e: { sal: 14, krit: 45, hiz: 6, kirma: 35 }, g: { n: 7, uz: 1.05, uc: .005 } },
  ham:     { y: 'hazne', ad: 'Ham demir hazne', s: 1, e: {}, g: { k: '#6d7075', p: .5 } },
  dokum:   { y: 'hazne', ad: 'Döküm hazne', s: 1, e: { agir: 5 }, g: { k: '#504a45', p: .6 } },
  bakir:   { y: 'hazne', ad: 'Bakır hazne', s: 2, e: { don: 4, zir: 1 }, g: { k: '#b0653a', p: .35 } },
  pirinc:  { y: 'hazne', ad: 'Pirinç hazne', s: 2, e: { zir: 6 }, g: { k: '#c19a45', p: .28 } },
  cift:    { y: 'hazne', ad: 'Çift cidarlı hazne', s: 3, e: { zir: 9, day: 25, hiz: -3 }, g: { k: '#8d9298', p: .3, kat: 1 } },
  kursun:  { y: 'hazne', ad: 'Kurşun dolgu', s: 3, e: { agir: 16, sal: 4, hiz: -4 }, g: { k: '#4b4f5a', p: .55 } },
  gok:     { y: 'hazne', ad: 'Gök demiri hazne', s: 4, e: { zir: 8, sal: 6, day: 20 }, g: { k: '#3f5f86', p: .22 } },
  civa:    { y: 'hazne', ad: 'Cıva haznesi', s: 4, e: { hiz: 6, don: 7 }, g: { k: '#c9d3da', p: .08 } },
  durgun:  { y: 'hazne', ad: 'Durgun hazne', s: 5, e: { zir: 13, don: 8, day: 45 }, g: { k: '#2d2b38', p: .18, kat: 1 } },
  cekirdek:{ y: 'hazne', ad: 'Girdap çekirdeği', s: 6, e: { zir: 14, don: 9, sal: 6, day: 60 }, g: { k: '#5c1d16', p: .12, kat: 1 } },
  bilye:   { y: 'topuz', ad: 'Bilye topuz', s: 1, e: {}, g: { t: 'top' } },
  sivri:   { y: 'topuz', ad: 'Sivri topuz', s: 1, e: { don: 4 }, g: { t: 'sivri' } },
  yassi:   { y: 'topuz', ad: 'Yassı topuz', s: 2, e: { zir: 5, agir: 8 }, g: { t: 'yassi' } },
  kaucuk:  { y: 'topuz', ad: 'Kauçuk topuz', s: 2, e: { hiz: 9, don: -4 }, ana: 'hiz', g: { t: 'yassi', k: '#2a2422' } },
  seramik: { y: 'topuz', ad: 'Seramik topuz', s: 3, e: { don: 9 }, g: { t: 'top', k: '#d9d2c4' } },
  yayli:   { y: 'topuz', ad: 'Yaylı topuz', s: 3, e: { hiz: 7, krit: 12 }, ana: 'hiz', g: { t: 'mil', k: '#7f97b3' } },
  mil:     { y: 'topuz', ad: 'Rulmanlı mil', s: 4, e: { don: 12 }, g: { t: 'mil' } },
  elmas:   { y: 'topuz', ad: 'Elmas uç', s: 4, e: { don: 8, hiz: 6 }, g: { t: 'sivri', k: '#a9d8dd' } },
  girdapT: { y: 'topuz', ad: 'Girdap topuzu', s: 5, e: { hiz: 10, don: 10, krit: 15 }, g: { t: 'mil', k: '#d8b25c' } },
  bosluk:  { y: 'topuz', ad: 'Boşluk ucu', s: 6, e: { hiz: 12, don: 14, krit: 20 }, g: { t: 'sivri', k: '#ff5a36' } },
  // gövdeler. f: çevre biçimi, n: kol sayısı, r: yarıçap, d: girinti, b: burgu, k: iki renk (yoksa canavarın rengi)
  cinar:   { y: 'govde', ad: 'Çınar topaç', s: 1, e: {}, g: { f: 'daire', n: 8, r: .7, d: .02, b: 0, k: ['#6b4526', '#3e2614'], odun: 1 } },
  tunc:    { y: 'govde', ad: 'Çırak tuncu', s: 1, e: { zir: 1 }, ana: 'zir', g: { f: 'dalga', n: 6, r: .72, d: .05, b: 0, k: ['#7a6040', '#4b3a26'] } },
  degirmen:{ y: 'govde', ad: 'Değirmen', s: 2, e: { hiz: 4 }, ana: 'hiz', g: { f: 'pervane', n: 4, r: .9, d: .26, b: .5, k: ['#8c8f8a', '#7a4a2a'] } },
  kirpi:   { y: 'govde', ad: 'Kirpi', s: 2, e: { sal: 3, krit: 8 }, g: { f: 'yildiz', n: 11, r: .9, d: .2, b: 0, k: ['#5f6a52', '#a08a55'] } },
  sahin:   { y: 'govde', ad: 'Şahin', s: 3, e: { sal: 5, hiz: 3 }, g: { f: 'kanat', n: 3, r: 1.02, d: .42, b: .55 } },
  hisar:   { y: 'govde', ad: 'Hisar', s: 3, e: { zir: 7, agir: 6 }, ana: 'zir', g: { f: 'burc', n: 6, r: .94, d: .13, b: 0, k: ['#7b8794', '#3e5570'] } },
  sarkac:  { y: 'govde', ad: 'Sarkaç', s: 3, e: { don: 7 }, ana: 'don', g: { f: 'dalga', n: 3, r: .9, d: .11, b: 0, k: ['#4d7f8d', '#c7ad6e'] } },
  terazi:  { y: 'govde', ad: 'Terazi', s: 3, e: { sal: 3, zir: 3, don: 2 }, g: { f: 'pervane', n: 2, r: .98, d: .3, b: .35, k: ['#b98a52', '#5a7a68'] } },
  gokyay:  { y: 'govde', ad: 'Gökyayı', s: 4, e: { sal: 7, krit: 20, hiz: 3 }, g: { f: 'kanat', n: 4, r: 1.06, d: .44, b: .8, kat: 1 } },
  karakale:{ y: 'govde', ad: 'Kara kale', s: 4, e: { zir: 9, day: 25, agir: 8 }, ana: 'zir', g: { f: 'burc', n: 8, r: 1, d: .17, b: 0, k: ['#26242c', '#8c6fc0'], kat: 1 } },
  kumsaati:{ y: 'govde', ad: 'Kum saati', s: 4, e: { don: 10, zir: 3 }, ana: 'don', g: { f: 'hilal', n: 3, r: 1, d: .3, b: .4, k: ['#c8a56a', '#6a4b8c'], kat: 1 } },
  pusula:  { y: 'govde', ad: 'Pusula', s: 4, e: { sal: 4, zir: 4, hiz: 3, don: 3 }, g: { f: 'yildiz', n: 8, r: 1.06, d: .36, b: 0, k: ['#8f7bb8', '#d8c48a'], kat: 1 } },
  boran:   { y: 'govde', ad: 'Boran', s: 5, e: { sal: 10, krit: 25, hiz: 5 }, g: { f: 'pervane', n: 6, r: 1.1, d: .44, b: .9, k: ['#d3dbe6', '#2f63c9'], kat: 1, tas: 1 } },
  tutulma: { y: 'govde', ad: 'Ay tutulması', s: 5, e: { don: 11, zir: 7 }, ana: 'don', g: { f: 'hilal', n: 2, r: 1.06, d: .4, b: .7, k: ['#17141f', '#e6b84a'], kat: 1, tas: 1 } },
  gokkusak:{ y: 'govde', ad: 'Alkım', s: 5, e: { sal: 6, zir: 6, hiz: 5, don: 5, krit: 10 }, g: { f: 'dalga', n: 7, r: 1.08, d: .24, b: .5, k: ['#4fb3a2', '#e0608a'], kat: 1, tas: 7 } },
  yedimuhur:{ y: 'govde', ad: 'Yedi Mühür', s: 6, e: { zir: 11, don: 10, sal: 6, day: 40 }, ana: 'zir', g: { f: 'burc', n: 7, r: 1.1, d: .22, b: .25, k: ['#cfa13d', '#7a1712'], kat: 2, tas: 7 } },
  girdapkalbi:{ y: 'govde', ad: 'Girdabın Kalbi', s: 6, e: { sal: 13, hiz: 8, krit: 35, kirma: 25 }, g: { f: 'kanat', n: 7, r: 1.16, d: .5, b: 1.15, k: ['#120d12', '#ff5a2a'], kat: 2, tas: 1 } }
};
// El yapımı parçalar: her yuva ve sınıf için boş bir kalıp. Etkisi (e), görünüşü (g), adı (ad) ve tipi (tp) parçanın kendisinde durur.
const YUVA_AD = { govde: 'El yapımı topaç', disli: 'El yapımı dişli', hazne: 'El yapımı hazne', topuz: 'El yapımı topuz' };
for (const y in YUVA_AD) for (let s = 1; s <= 6; s++) PARCA[`el_${y}${s}`] = { y, s, el: 1, ad: YUVA_AD[y], e: {}, g: {} };
// Malzemeler, sınıf sırasıyla. o: alaşıma kattığı özellik, dk: damarın yeniden dolma süresi (dakika), v: bir damardan çıkan
const MAL = { demir: { ad: 'Demir', s: 1, c: '#8b9099', o: 'agir', dk: 8, v: [3, 5] }, bakir: { ad: 'Bakır', s: 2, c: '#d2703a', o: 'don', dk: 10, v: [2, 4] }, karacelik: { ad: 'Kara çelik', s: 3, c: '#4f6f9e', o: 'zir', dk: 15, v: [2, 3] }, gokdemir: { ad: 'Gök demiri', s: 4, c: '#9a7bff', o: 'sal', dk: 35, v: [1, 2] }, aygumus: { ad: 'Ay gümüşü', s: 5, c: '#ffe27a', o: 'hiz', dk: 90, v: [1, 1] }, girdapcam: { ad: 'Girdap camı', s: 6, c: '#ff5a2a', o: 'krit', dk: 240, v: [1, 1] } }, MALK = Object.keys(MAL);
// Potanın sınıfı: içindekilerin en az onda altısı o sınıftan ya da üstünden olmalı.
const PAY = .6; function potaSinif(pt) { const n = MALK.reduce((a, k) => a + (pt[k] || 0), 0); if (!n) return 0; let u = 0; for (let s = 6; s > 0; s--) { u += pt[MALK[s - 1]] || 0; if (u >= n * PAY - 1e-9) return s; } return 1; }
// Alaşım özellikleri: potada en çok yer tutan malzemeler kendi özelliğini verir
function alasim(pt, s) { return MALK.filter(k => pt[k]).sort((a, b) => pt[b] - pt[a] || MAL[b].s - MAL[a].s).slice(0, EKN[s]).map(k => [MAL[k].o, Math.round(EKB[s] * EK[MAL[k].o][1] * 10) / 10]); }
// Eritince: hazır parça kendi sınıfından iki üç malzeme, el yapımı parça potasının onda dördünü geri verir.
function eritMal(p) { const T = PARCA[p.t], o = {}; if (p.pt) { for (const k in p.pt) { const n = Math.floor(p.pt[k] * .4); if (n) o[k] = n; } if (!Object.keys(o).length) o[MALK[T.s - 1]] = 1; } else o[MALK[T.s - 1]] = T.s < 4 ? 3 : 2; return o; }
// Dövüşten ve sandıktan çıkan malzeme: düzey arttıkça üst sınıf açılır, nadirler nadir kalır
function malzeme(sv, kat = 1, r = Math.random) { const W = MALK.map((_, i) => [40, 26, 13, 4, .7, .12][i] * Math.pow(1 + Math.min(8, sv) * .12, i) * (i > sv * .75 + 1.2 ? 0 : 1)), o = {}, n = Math.max(1, Math.round((1 + r() * 1.6) * kat)), tp = W.reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) { let x = r() * tp, k = 0; while (k < 5 && (x -= W[k]) > 0) k++; o[MALK[k]] = (o[MALK[k]] || 0) + 1; } return o; }
const malYaz = o => MALK.filter(k => o[k]).map(k => `${o[k]} ${MAL[k].ad.toLocaleLowerCase('tr')}`).join(', ');
const SINIF = ['', 'D', 'C', 'B', 'A', 'S', 'SS'], NADIR = ['', 'Sıradan', 'Düzgün işçilik', 'Usta işi', 'Nadir', 'Efsane', 'Kadim'], MARKET = 3;
// Gövdenin tipi dövüş tarzını belirler, A ve üstü gövdelerde beceri yuvası bulunur.
const TIP = { saldiri: { ad: 'Saldırı', ac: 'Zincir: art arda sert vuruşlar %27\'ye kadar güçlenir' }, savunma: { ad: 'Savunma', ac: 'Kalkan: sıkışınca turda iki kez açılır, hasarın çoğunu keser' }, dayanik: { ad: 'Dayanıklılık', ac: 'Her vuruşta rakibin dönüşünden çalar' }, denge: { ad: 'Denge', ac: 'Kombo: üç farklı hamle enerji verir, sonraki vuruş %32 güçlenir' } };
for (const k in PARCA) if (PARCA[k].y === 'govde') PARCA[k].tip = { cinar: 'denge', tunc: 'savunma', degirmen: 'dayanik', kirpi: 'saldiri', sahin: 'saldiri', hisar: 'savunma', sarkac: 'dayanik', terazi: 'denge', gokyay: 'saldiri', karakale: 'savunma', kumsaati: 'dayanik', pusula: 'denge', boran: 'saldiri', tutulma: 'dayanik', yedimuhur: 'savunma', girdapkalbi: 'saldiri', gokkusak: 'denge' }[k];
const BECERI = { kalkis: { ad: 'Hızlı kalkış', ac: 'Tura ray göstergesi %45 dolu başlar' }, ray: { ad: 'Raycı', ac: 'Ray göstergesi %40 hızlı dolar' }, kabuk: { ad: 'Kalın kabuk', ac: 'Siper %40 daha az enerji yer' }, goz: { ad: 'Keskin göz', ac: 'Kritik şansı %35 artar' }, hirsiz: { ad: 'Dönüş hırsızı', ac: 'Kritik vuruş rakipten 4 dönüş çalar' }, nefes: { ad: 'İkinci nefes', ac: 'Dönüş %20 altına inince bir kez 13 geri gelir' }, kok: { ad: 'Kök salan', ac: '%20 daha ağırdır, zor itilir' }, intikam: { ad: 'İntikam', ac: 'Kritik yiyince sonraki vuruş %40 güçlenir' }, tuy: { ad: 'Tüy gibi', ac: 'Atılma %15 daha az enerji yer' }, cagri: { ad: 'Ruh çağrısı', ac: 'Ruh göstergesi %15 hızlı dolar' } };
const yuva = p => p.bos || PARCA[p.t].y !== 'govde' ? 0 : Math.max(0, PARCA[p.t].s - 3), tipK = p => p.tp || PARCA[p.t].tip, tipi = p => TIP[tipK(p)], gor = p => p.g || PARCA[p.t].g;
// Kaplama: gövdenin rengi ve deseni. Boyası, yenilen canavarların bıraktığı özden çıkar.
const BOYA = { ates: { ad: 'Kor kızılı', k: ['#a8321c', '#ff9a3a'] }, su: { ad: 'Derin mavi', k: ['#1f5f9e', '#8fe0ee'] }, yildirim: { ad: 'Şimşek sarısı', k: ['#c99a12', '#2a2620'] }, toprak: { ad: 'Bakır toprağı', k: ['#8a5a33', '#d9a866'] }, ruzgar: { ad: 'Yel yeşili', k: ['#2f7d62', '#d2efdc'] }, buz: { ad: 'Kırağı beyazı', k: ['#a9cfe0', '#34607c'] }, golge: { ad: 'Gece moru', k: ['#3a2752', '#c06be0'] }, isik: { ad: 'Fildişi', k: ['#e9dfc4', '#c9962e'] } };
const DESEN = { sade: { ad: 'Sade', oz: 0 }, halka: { ad: 'Halkalı', oz: 3 }, burgu: { ad: 'Burgulu', oz: 5 }, perçin: { ad: 'Perçinli', oz: 5 }, pençe: { ad: 'Pençe izi', oz: 8 }, gunes: { ad: 'Güneş', oz: 12 } };
// Ek özellikler: sınıf yükseldikçe parçaya rastgele özellik işlenir. Sayısı ve büyüklüğü sınıfa bağlıdır.
const EK = { sal: ['Keskin', 1], zir: ['Sağlam', 1], hiz: ['Çevik', .9], don: ['Kararlı', 1], krit: ['Isırgan', 4], agir: ['Tok', 2], kirma: ['Ezici', 5], day: ['Kırılmaz', 5] }, EKN = [0, 0, 1, 1, 2, 2, 3], EKB = [0, 0, 1.5, 2, 2.5, 3, 4];
function ekle(s, r) { const K = Object.keys(EK), o = []; for (let i = 0; i < EKN[s]; i++) { const k = K.splice(Math.floor(r() * K.length), 1)[0]; o.push([k, Math.round(EKB[s] * EK[k][1] * (.8 + r() * .5) * 10) / 10]); } return o; }
const ART = [0, 1.5, 3, 5, 7, 9.5, 12.5, 16, 20, 25], SANS = [1, 1, 1, .85, .7, .6, .5, .4, .3], TOZ = [1, 2, 3, 4, 6, 8, 11, 15, 20], AKCE = [20, 35, 55, 80, 120, 170, 240, 330, 450];
let sn = 0; const yeni = (t, n = 0, r = Math.random) => ({ id: 'p' + Date.now().toString(36) + (sn++).toString(36) + Math.floor(Math.random() * 1296).toString(36), t, n, o: ekle(PARCA[t].s, r) });
const baslangic = () => [yeni('cirak'), yeni('ham'), yeni('bilye'), yeni('cinar')];
// Boş yuva: çıkarılan parçanın yerinde kaba bir parça durur, biraz güç eksiltir.
const KABA = { disli: 'cirak', hazne: 'ham', topuz: 'bilye', govde: 'cinar' }, bos = y => ({ id: 'bos', t: KABA[y], n: 0, bos: 1 });
function tekEtki(p) { const T = PARCA[p.t], E = p.e || T.e, AN = p.a || T.ana || YUVA[T.y].ana, o = {}; if (p.kirik || p.bos) { o[AN] = p.bos ? -4 : -6; return o; } for (const k in E) o[k] = E[k] > 0 ? E[k] * (1 + .06 * p.n) : E[k]; const a = AN; o[a] = (o[a] || 0) + ART[p.n] * (T.y === 'govde' ? .4 : 1); (p.o || []).forEach(([k, v]) => { o[k] = (o[k] || 0) + v; }); if (T.y === 'hazne') o.day = (o.day || 0) + p.n * 5; if (T.y === 'disli') { o.krit = (o.krit || 0) + p.n * 3; o.kirma = (o.kirma || 0) + p.n * 4; } return o; }
// Üç parçanın dövüşteki çarpanları
function etki(L) { const o = { sal: 1, zir: 1, hiz: 1, don: 1, krit: 1, agir: 1, kirma: 1, day: 1 }; L.forEach(p => { if (!p) return; const e = tekEtki(p); for (const k in e) o[k] += e[k] / 100; if (PARCA[p.t].y === 'govde') { o.tip = p.kirik || p.bos ? undefined : tipK(p); o.bec = p.kirik ? [] : (p.b || []).slice(0, yuva(p)); } }); return o; }
const carpan = L => { const e = etki(L); return 1 + (e.sal - 1) * .55 + (e.zir - 1) * .45 + (e.hiz - 1) * .4 + (e.don - 1) * .4 + (e.krit - 1) * .06; };
const sans = p => Math.min(1, SANS[p.n] + (p.isi || 0) * .05);
const ucret = p => ({ toz: TOZ[p.n], akce: AKCE[p.n] }), onarim = p => ({ toz: 2 + p.n, akce: 40 + 35 * p.n });
// Tek basma denemesi. +6'dan sonra tutmazsa bir basamak düşer; her başarısız deneme sonraki şansı %5 artırır.
function bas(p, r = Math.random) { if (p.n >= 9 || p.kirik) return null; if (r() < sans(p)) { p.n++; p.isi = 0; return 'tuttu'; } p.isi = (p.isi || 0) + 1; if (p.n > 6) { p.n--; return 'dustu'; } return 'tutmadi'; }
const havuz = (y, enAz, enCok) => Object.keys(PARCA).filter(k => !PARCA[k].el && (!y || PARCA[k].y === y) && PARCA[k].s >= enAz && PARCA[k].s <= enCok);
const secL = (L, r) => L[Math.floor(r() * L.length)];
// Düşme ağırlıkları, D'den SS'ye. Diyarın ilerisinde (sv) üst sınıfların payı artar.
const DUSME = { yol: [70, 22, 6.5, 1.3, .16, .02], iri: [0, 58, 32, 8.4, 1.4, .2], arena: [32, 38, 23, 6, .9, .1], usta: [0, 0, 64, 29, 6.2, .8], kule: [0, 30, 48, 18, 3.4, .6], kale: [0, 10, 52, 30, 7, 1] };
const oranlar = (kaynak, sv = 1) => { const L = DUSME[kaynak].map((w, i) => w * Math.pow(1 + Math.min(8, sv) * .05, i)), n = L.reduce((a, b) => a + b, 0); return L.map(w => w / n); };
function ganimet(sv, kaynak = 'yol', r = Math.random) { const L = oranlar(kaynak, sv); let x = r(), s = 1; for (let i = 0; i < 6; i++) { if (L[i]) s = i + 1; if ((x -= L[i]) < 0) break; } return yeni(secL(havuz(null, s, s), r), Math.max(0, Math.min(5, Math.floor(r() * (1 + sv * .6)) - (s > 3 ? s - 3 : 0))), r); }
// Rakip topacı: sv arttıkça parça sınıfı ve basamağı yükselir. Aynı tohum aynı takımı verir.
function takimYap(sv, tohum) { let s = (tohum * 7919 + 17) % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); return Object.keys(YUVA).map(y => { const u = Math.max(1, Math.min(6, Math.round(.75 + sv * .46 + r() * .9 - .45))), p = yeni(secL(havuz(y, u, u), r), Math.max(0, Math.min(9, Math.round(sv - 1.2 + r() * 1.4))), r); p.id = 'r'; if (y === 'govde') p.b = Object.keys(BECERI).filter(() => r() < .5).slice(0, yuva(p)); return p; }); }
const sinif = p => p.bos ? '' : SINIF[PARCA[p.t].s], fiyat = p => Math.round([0, 70, 230, 680][PARCA[p.t].s] * (PARCA[p.t].y === 'govde' ? 1.5 : 1) * (1 + p.n * .25)), erit = p => [0, 2, 4, 8, 18, 45, 120][PARCA[p.t].s] + Math.round(p.n * p.n * .9);
const adi = p => p.bos ? 'Boş yuva' : (p.ad ? p.ad.replace(/[<>&"]/g, '') : PARCA[p.t].ad) + (p.n ? ' +' + p.n : '');
const ekYaz = p => (p.o || []).map(([k, v]) => `${EK[k][0]}: ${ETKI[k].toLocaleLowerCase('tr')} +%${Math.round(v)}`);
const adiS = p => adi(p) + (p.bos ? '' : ` (${sinif(p)})`);
const yaz = e => Object.keys(e).filter(k => Math.abs(e[k]) >= .5).map(k => `${ETKI[k]} ${e[k] > 0 ? '+' : ''}%${Math.round(e[k])}`.replace('+%', '+%').replace(/%-/, '-%'));
g.Parca = { MAL, MALK, PAY, potaSinif, alasim, eritMal, malzeme, malYaz, gor, BOYA, DESEN, TIP, BECERI, yuva, tipi, SINIF, MARKET, DUSME, oranlar, sinif, adiS, ekYaz, fiyat, erit, bos, ekle, YUVA, PARCA, ETKI, NADIR, SANS, yeni, baslangic, tekEtki, etki, carpan, sans, ucret, onarim, bas, havuz, ganimet, takimYap, adi, yaz };
if (typeof module !== 'undefined') module.exports = g.Parca;
})(typeof window !== 'undefined' ? window : globalThis);
