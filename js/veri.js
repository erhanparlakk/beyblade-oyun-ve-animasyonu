// Veri ve genetik: elementler, türler, özellikler, füzyon, diyar simülasyonu.
// Tarayıcı ve node ortak kullanır; ekrana hiçbir şey çizmez.
(function (g) {
const KAT = g.KATALOG || require('./katalog.js');
const K = Object.keys;
const EL = {
  ates:    { ad: 'Ateş',    c: '#d63a24', c2: '#ffb13b', guc: 'Alev izi', ac: 'Rakip geçtiğin yerde yanar, kilidi aşınır.' },
  su:      { ad: 'Su',      c: '#1c6fc4', c2: '#7fe0ee', guc: 'Dalga',    ac: 'Rakibi kenara doğru fırlatır.' },
  yildirim:{ ad: 'Yıldırım',c: '#e2b007', c2: '#fff3a0', guc: 'Çakma',    ac: 'Rakibin üstüne üç kez ışınlanıp vurur.' },
  toprak:  { ad: 'Toprak',  c: '#8a5a33', c2: '#d9a866', guc: 'Dağ',      ac: 'Bir süre itilemezsin, vuruşların ağırlaşır.' },
  ruzgar:  { ad: 'Rüzgâr',  c: '#3d9b7c', c2: '#c9f2d6', guc: 'Hortum',   ac: 'Rakibi kendine çeker, hızlanırsın.' },
  buz:     { ad: 'Buz',     c: '#6fb4d8', c2: '#f0fbff', guc: 'Don',      ac: 'Rakip yönünü kaybeder.' },
  golge:   { ad: 'Gölge',   c: '#4b3568', c2: '#c06be0', guc: 'Sömürü',   ac: 'Rakibin dönüşünü çalarsın.' },
  isik:    { ad: 'Işık',    c: '#e9dfc4', c2: '#ffd34d', guc: 'Şifa',     ac: 'Dönüşün ve kilidin yenilenir.' }
};
const KARMA = { 'ates+su':'Buhar','ates+yildirim':'Plazma','ates+toprak':'Magma','ates+ruzgar':'Köz','ates+buz':'Sis','ates+golge':'Kül','ates+isik':'Güneş',
  'su+yildirim':'Fırtına','su+toprak':'Balçık','ruzgar+su':'Tayfun','buz+su':'Buzul','golge+su':'Derin','isik+su':'Alkım','toprak+yildirim':'Mıknatıs',
  'ruzgar+yildirim':'Bora','buz+yildirim':'Billur','golge+yildirim':'Karaşimşek','isik+yildirim':'Şafak','ruzgar+toprak':'Kum','buz+toprak':'Tundra',
  'golge+toprak':'Obsidyen','isik+toprak':'Altın','buz+ruzgar':'Tipi','golge+ruzgar':'Karayel','isik+ruzgar':'Seher','buz+golge':'Zifir','buz+isik':'Kutup','golge+isik':'Tutulma' };
const TEK = { ates:'Alaz', su:'Irmak', yildirim:'Çakın', toprak:'Kaya', ruzgar:'Yel', buz:'Ayaz', golge:'Gece', isik:'Işın' };
// st: güç, hız, zırh, ömür
const TUR = {
  boru:   { ad:'börü',   hayvan:'Kurt',       ex:'yele',   deri:'kurk',  st:[1.1,1.15,.8,.95] },
  evren:  { ad:'evren',  hayvan:'Yılan',      ex:'yelpaze',deri:'pul',   st:[1,1.2,.8,1] },
  tugrul: { ad:'tuğrul', hayvan:'Kartal',     ex:'kanat',  deri:'tuy',   st:[1.1,1.25,.8,.95] },
  boga:   { ad:'boğa',   hayvan:'Boğa',       ex:'boynuz', deri:'kurk',  st:[1.25,.85,1.05,.85] },
  bag:    { ad:'bağa',   hayvan:'Kaplumbağa', ex:'kabuk',  deri:'pul',   st:[.75,.65,1.45,1.15] },
  pars:   { ad:'pars',   hayvan:'Kaplan',     ex:'dis',    deri:'kurk',  st:[1.25,1.15,.75,.85] },
  sigin:  { ad:'sığın',  hayvan:'Geyik',      ex:'catal',  deri:'kurk',  st:[.95,1.05,.9,1.25] },
  uyuz:   { ad:'çayan',  hayvan:'Akrep',      ex:'kiskac', deri:'zirh',  st:[1.05,.85,1.15,.9] },
  ejder:  { ad:'ejder',  hayvan:'Ejderha',    ex:'zar',    deri:'pul',   st:[1.2,1.05,.95,.8] },
  mamut:  { ad:'mamut',  hayvan:'Mamut',      ex:'',       deri:'kurk',  st:[1.25,.65,1.2,.9] },
  timsah: { ad:'timsah', hayvan:'Timsah',     ex:'',       deri:'pul',   st:[1.2,.85,1.1,.85] },
  at:     { ad:'at',     hayvan:'Kâbus atı',  ex:'',       deri:'kurk',  st:[1,1.35,.75,.9] },
  orumcek:{ ad:'örümcek',hayvan:'Örümcek',    ex:'',       deri:'kurk',  st:[1.05,1.2,.85,.9] },
  yarasa: { ad:'yarasa', hayvan:'Yarasa',     ex:'',       deri:'kurk',  st:[1.05,1.35,.7,.9] },
  ahtapot:{ ad:'ahtapot',hayvan:'Ahtapot',    ex:'',       deri:'cilt',  st:[.95,.9,1,1.15] },
  // görünmeyen âlemden gelenler
  azrail: { ad:'azrail', hayvan:'Can alıcı',  ex:'tirpan', deri:'kemik', st:[1.3,1,.75,.95], ruh:1 },
  seraf:  { ad:'seraf',  hayvan:'Altı kanatlı melek', ex:'altikanat', deri:'altin', st:[.95,1.15,.95,.95], ruh:1 },
  ofan:   { ad:'ofan',   hayvan:'Çark melek', ex:'halka',  deri:'altin', st:[.85,1,1.05,1.1], ruh:1 },
  ifrit:  { ad:'ifrit',  hayvan:'Ateş cini',  ex:'alaz',   deri:'tas',   st:[1.3,.95,.95,.8], ruh:1 },
  karakura:{ad:'karakura',hayvan:'Kâbus cini',ex:'kabus',  deri:'cilt',  st:[1.1,1.2,.75,.95], ruh:1 }
};
// Parçalar: canavarın her yeri ayrı bir gendir. Değer tür adıdır, null o parçanın olmadığını söyler.
const PARCA = {
  govde:{ad:'Gövde'}, bas:{ad:'Kafa'}, goz:{ad:'Göz'}, dis:{ad:'Diş',yok:1,boy:1}, boynuz:{ad:'Boynuz',yok:1,boy:1}, kanat:{ad:'Kanat',yok:1,boy:1},
  kol:{ad:'Kol',yok:1,boy:1}, pence:{ad:'Pençe',boy:1}, sirt:{ad:'Sırt',yok:1,boy:1}, kuyruk:{ad:'Kuyruk',yok:1,boy:1}, deri:{ad:'Deri'}, aura:{ad:'Aura',yok:1}
};
const VAR = { boru:'dis sirt', evren:'dis sirt', tugrul:'kanat', boga:'boynuz', bag:'sirt', pars:'dis', sigin:'boynuz', uyuz:'kol', ejder:'dis boynuz kanat sirt',
  azrail:'dis kol', seraf:'kanat kol boynuz', ofan:'aura', ifrit:'dis boynuz kol aura', karakura:'dis kol aura', mamut:'dis', timsah:'dis sirt', at:'sirt', orumcek:'dis', yarasa:'dis kanat', ahtapot:'kol' };
// hangi parça hangi özelliği taşır
const PO = { 'sirt.boru':'yele','sirt.evren':'yelpaze','kanat.tugrul':'kanat','boynuz.boga':'boynuz','sirt.bag':'kabuk','dis.pars':'dis','boynuz.sigin':'catal','kol.uyuz':'kiskac',
  'kanat.ejder':'zar','kol.azrail':'tirpan','kanat.seraf':'altikanat','aura.ofan':'halka','aura.ifrit':'alaz','aura.karakura':'kabus',
  'dis.mamut':'boynuz','dis.timsah':'dis','sirt.timsah':'kabuk','sirt.at':'yele','dis.orumcek':'kiskac','kanat.yarasa':'zar','dis.yarasa':'kiskac','kol.ahtapot':'kiskac' };
const PAD = { // parçanın görünen adı
  goz:{boru:'Kurt gözü',evren:'Yılan gözü',tugrul:'Kartal gözü',boga:'Boğa gözü',bag:'Kaplumbağa gözü',pars:'Kaplan gözü',sigin:'Geyik gözü',uyuz:'Sekiz göz',ejder:'Ejder gözü',azrail:'Ölü ateşi',seraf:'Işık gözü',ofan:'Bin göz',ifrit:'Kor göz',karakura:'Kör göz',mamut:'Fil gözü',timsah:'Timsah gözü',at:'At gözü',orumcek:'Örümcek gözü',yarasa:'Yarasa gözü',ahtapot:'Ahtapot gözü'},
  dis:{boru:'Kurt dişi',evren:'Zehir dişi',pars:'Kılıç diş',ejder:'Ejder dişi',azrail:'Kurukafa dişi',ifrit:'İfrit azısı',karakura:'İğne diş',mamut:'Fil dişi',timsah:'Timsah dişi',orumcek:'Zehir kancası',yarasa:'Kan dişi'},
  boynuz:{boga:'Boğa boynuzu',sigin:'Dal boynuz',ejder:'Ejder boynuzu',seraf:'Hale',ifrit:'Koç boynuzu'}, kanat:{tugrul:'Kartal kanadı',ejder:'Zar kanat',seraf:'Altı kanat',yarasa:'Yarasa kanadı'},
  kol:{uyuz:'Kıskaç',azrail:'Tırpanlı kol',seraf:'Zırhlı kol',ifrit:'İfrit kolu',karakura:'Uzun kol',ahtapot:'Dokunaç'}, sirt:{boru:'Yele',evren:'Boyun yelesi',bag:'Kabuk',ejder:'Sırt dikeni',timsah:'Sırt levhası',at:'At yelesi'},
  aura:{ofan:'Gözlü çark',ifrit:'Alaz',karakura:'Kâbus dumanı'}, deri:{kurk:'Kürk',pul:'Pul',tuy:'Tüy',zirh:'Kitin zırh',kemik:'Kemik',altin:'Altın zırh',tas:'Kor taş',cilt:'Buruşuk cilt'}
};
const parcaAd = (k, v) => !v ? 'Yok' : PAD[k] && PAD[k][v] || TUR[v].hayvan;
const ozler = b => [...new Set(K(PARCA).map(k => PO[k + '.' + b.p[k]]).filter(Boolean))];
// Özelliğin hangi uzvun altında seçildiği. Görünüş özellik vermez: özellik canavarın soyundan gelir, uzvun biçimi ne olursa olsun durur.
const UZV = { yele:'sirt', yelpaze:'sirt', kabuk:'sirt', kanat:'kanat', zar:'kanat', altikanat:'kanat', boynuz:'boynuz', catal:'boynuz', dis:'dis', kiskac:'kol', tirpan:'kol', halka:'aura', alaz:'aura', kabus:'aura' };
// Uzuv boyaları
const RENKLER = ['#f2efe6', '#9aa0a8', '#4a4e57', '#17181c', '#7a4a2a', '#c08a52', '#d8b25c', '#ffd21a', '#ff8a1a', '#ff4a1a', '#c4161c', '#6e0f1a', '#ff5fa2', '#c22a8a', '#8a3cff', '#3d2a7a', '#2a4bd8', '#1c8fe0', '#2fd8ff', '#8fd6e8', '#1fb59a', '#2f9a3c', '#9be02a', '#4c5a24'];
const OZ = {
  yele:   { ad:'Yele',          ac:'Ruh göstergesi %20 hızlı dolar' },
  yelpaze:{ ad:'Boyun yelesi',  ac:'Yönlendirme %22 güçlenir' },
  kanat:  { ad:'Kanat',         ac:'Atılma %30 daha az enerji yer' },
  boynuz: { ad:'Boynuz',        ac:'Vuruş %8 güçlenir' },
  kabuk:  { ad:'Kabuk',         ac:'Kilit hasarı %18 azalır' },
  dis:    { ad:'Kılıç diş',     ac:'Rakibin kilidine %15 fazla hasar' },
  catal:  { ad:'Dal boynuz',    ac:'Dönüş %24 yavaş biter' },
  kiskac: { ad:'Kıskaç',        ac:'Her vuruşta biraz dönüş çalar' },
  zar:    { ad:'Zar kanat',     ac:'Kenar rayından %25 hızlı fırlar' },
  tirpan: { ad:'Tırpan',        ac:'Dönüşü %35 altındaki rakibe %25 fazla hasar' },
  altikanat:{ad:'Altı kanat',   ac:'Kilidi ilk bittiğinde bir kez 18 ile geri gelir' },
  halka:  { ad:'Gözlü çark',    ac:'Çukurlara düşmesi %35 daha zor' },
  alaz:   { ad:'Alaz',          ac:'Atılırken vurduğu rakip bir süre yanar' },
  kabus:  { ad:'Kâbus',         ac:'Rakibin yönlendirmesi %14 zayıflar' }
};
const MU = {
  ucgoz:  { ad:'Üç gözlü',   ac:'Ruh göstergesi yarı dolu başlar' },
  kristal:{ ad:'Kristal sırtlı', ac:'Aldığı hasarın %15\'ini geri yansıtır' },
  diken:  { ad:'Dikenli',    ac:'Siperdeyken çarpan rakip hasar alır' },
  damar:  { ad:'Kor damarlı',ac:'Dönüşü %30 altına inince güçlenir' },
  cifte:  { ad:'Çift kuyruklu', ac:'Atılma enerjisi %25 hızlı dolar' },
  dev:    { ad:'Dev',        ac:'Daha ağırdır, zor itilir' },
  tac:    { ad:'Taçlı',      ac:'Ruh saldırısı %20 uzun sürer' }
};
// Bir canavar en çok 3 özelliği ve 2 mutasyonu uyanık taşır. Fazlası kaybolmaz, uykuda bekler (exY, muY); dövüşte sayılmaz.
const EXS = 3, MUS = 2, TAVAN = 460, tek = L => [...new Set(L)];
function duzenle(b) { const e = tek([...b.ex, ...(b.exY || [])]), m = tek([...b.mu, ...(b.muY || [])]); const ex = e.filter(k => b.ex.includes(k)).slice(0, EXS), mu = m.filter(k => b.mu.includes(k)).slice(0, MUS); b.ex = ex; b.mu = mu; b.exY = e.filter(k => !ex.includes(k)); b.muY = m.filter(k => !mu.includes(k)); return b; }
function uyandir(b, tip, k) { const Y = tip + 'Y', n = tip === 'ex' ? EXS : MUS; if (!(b[Y] || []).includes(k)) return null; b[Y] = b[Y].filter(x => x !== k); b[tip].push(k); const cik = b[tip].length > n ? b[tip].shift() : null; if (cik) b[Y].push(cik); return cik; }
// Dış görünüş kaydı ve kılık: yaratığın gücüne dokunmadan yalnız çizimini değiştirir.
const kayitG = b => ({ id: b.id, ad: b.ad, no: b.no, nesil: b.nesil, p: { ...b.p }, boy: { ...b.boy }, renk: [...b.renk], oran: b.oran, ton: b.ton, desen: b.desen, ...(b.rk ? { rk: { ...b.rk } } : null), mu: tek([...b.mu, ...(b.muY || [])]) });
const gorunus = b => b.kilik ? { ...b.kilik, ex: [], el: b.el } : b.muY && b.muY.length ? { ...b, mu: [...b.mu, ...b.muY] } : b;
const STAT = ['Güç','Hız','Zırh','Ömür'];
let sayac = 0;
const yeniId = () => Date.now().toString(36) + (sayac++).toString(36) + Math.floor(Math.random()*1296).toString(36);
const sec = (a, r) => a[Math.floor(r() * a.length)];
const top = b => b.st.reduce((x, y) => x + y, 0);

function adla(b) {
  const [x, y] = b.el, kok = y ? KARMA[[x, y].sort().join('+')] : TEK[x];
  const son = b.mu.length ? MU[b.mu[b.mu.length - 1]].ad + ' ' : '';
  return son + kok + TUR[b.p.govde].ad;
}
function dogur(tur, el, toplam, r = Math.random) {
  const t = TUR[tur], s = t.st.map(v => v * (.92 + r() * .16)), n = s.reduce((a, b) => a + b, 0);
  const p = {}, v = VAR[tur].split(' '); K(PARCA).forEach(k => { p[k] = PARCA[k].yok && k !== 'kuyruk' && !v.includes(k) ? null : tur; }); p.deri = t.deri;
  const b = { id: yeniId(), nesil: 1, p, boy: {}, renk: [el, el], el: [el], mu: [], soy: null, st: s.map(v => Math.round(v / n * toplam)) };
  b.ex = ozler(b); b.ad = adla(b); return duzenle(b);
}
// katalogdaki 150 türden biri
const tur = ad => KAT.find(k => k.ad === ad);
function turden(k, toplam, r = Math.random) { const b = dogur(k.t, k.el, toplam, r); Object.assign(b.p, k.p); b.renk = [...k.renk]; b.oran = { ...k.oran }; b.ton = [...k.ton]; b.desen = k.desen; b.no = k.no; b.exY = []; b.ex = ozler(b); b.ad = k.ad; return duzenle(b); }
// a: ana canavar, b: alınan canavar. sc.p[parça]: 'a' | 'b' | 'yok', sc.boy[parça]: 0.75-1.4, sc.renk: [ana, vurgu], sc.el: 'a' | 'b' (hangi ruh gücü önde)
// sc.p[parça] 'g' ise sc.g[parça] görünüş envanterindeki kayıttır. sc.ex: uyanık kalacak özellikler. sc.tavan: ruh sınırı.
// Seçilmeyen parçalar rastgele gelir; rakipler hep böyle yapar.
function secenek(a, b, r = Math.random) { // rastgele, geçerli bir füzyon planı
  const p = {}; K(PARCA).forEach(k => { const x = a.p[k], y = b.p[k]; p[k] = !x && y ? (r() < .72 ? 'b' : 'a') : x && !y ? (r() < .72 ? 'a' : 'b') : r() < .5 ? 'a' : 'b'; });
  const q = r() < .5 ? [a, b] : [b, a]; return { p, boy: {}, renk: [q[0].renk[0], q[1].renk[0]], el: r() < .5 ? 'a' : 'b' };
}
function birlestir(a, b, sc = {}, r = Math.random, sans = .22) {
  const R = secenek(a, b, r), P = { ...R.p, ...(sc.p || {}) };
  const c = { id: yeniId(), nesil: Math.max(a.nesil, b.nesil) + 1, p: {}, boy: {}, renk: sc.renk || R.renk };
  const kay = k => P[k] === 'g' && sc.g && sc.g[k] || (P[k] === 'b' ? b : a);
  K(PARCA).forEach(k => { c.p[k] = P[k] === 'yok' && PARCA[k].yok ? null : kay(k).p[k]; const o = kay(k).boy[k] || 1, y = (sc.boy || {})[k]; const n = y || o; if (PARCA[k].boy && n !== 1) c.boy[k] = Math.max(.7, Math.min(1.5, n)); });
  const once = (sc.el || R.el) === 'b' ? [b, a] : [a, b];
  c.el = [...new Set([once[0].el[0], once[1].el[0], once[0].el[1], once[1].el[1]].filter(Boolean))].slice(0, 2);
  // Özellikler iki soydan gelir, seçilen parçalara bakmaz. Seçim yoksa uyanıklar arasından rastgele üçü kalır.
  { const h = tek([...a.ex, ...b.ex, ...(a.exY || []), ...(b.exY || [])]), u = sc.ex ? sc.ex.filter(k => h.includes(k)) : tek([...a.ex, ...b.ex]).map(k => [r(), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]); c.ex = tek(u).slice(0, EXS); c.exY = h.filter(k => !c.ex.includes(k)); }
  { const rk = {}; K(PARCA).forEach(k => { const v = sc.rk && k in sc.rk ? sc.rk[k] : (kay(k).rk || {})[k]; if (v && c.p[k]) rk[k] = v; }); if (K(rk).length) c.rk = rk; } const go = kay('govde'), ba = kay('bas'), re = c.renk[0] === a.renk[0] ? a : b;
  c.oran = { ...(go.oran || {}) }; if (ba.oran) c.oran.k = ba.oran.k; c.ton = re.ton; c.desen = kay('deri').desen;
  // En çok 2 mutasyon uyanık kalır, yenisi en eskisinin yerine geçer; toplam 4'ten fazlası unutulur.
  let M = tek([...a.mu, ...b.mu]), U = tek([...(a.muY || []), ...(b.muY || [])]).filter(m => !M.includes(m)), yeni = null;
  const kalan = K(MU).filter(m => !M.includes(m) && !U.includes(m));
  if (kalan.length && r() < sans * (M.length >= MUS ? .5 : 1)) { yeni = sec(kalan, r); M = [...M.slice(0, MUS - 1), yeni]; U = tek([...a.mu, ...b.mu, ...U]).filter(m => !M.includes(m)); }
  c.mu = M.slice(0, MUS); c.muY = tek([...M.slice(MUS), ...U]).slice(0, 4 - c.mu.length);
  // Her pay ebeveynlerin güçlü yanına çekilir; toplam güçlü ebeveynden aşağı düşmez, ruh sınırına yaklaştıkça artış küçülür.
  const ta = top(a), tb = top(b), pay = a.st.map((v, i) => Math.max(v / ta, b.st[i] / tb) * .7 + (once[0].st[i] / top(once[0])) * .3);
  const n = pay.reduce((x, y) => x + y, 0);
  const oran = Math.min(ta, tb) / Math.max(ta, tb); // zayıf canavar az katkı verir
  const en = Math.max(ta, tb), pay2 = (sc.tavan || TAVAN) - en, T = Math.round(en + (pay2 <= 0 ? 0 : Math.min(pay2, Math.max(1, (2 + 5 * oran * oran + r() * 2 + (yeni ? 3 : 0)) * Math.min(1, pay2 / 60)))));
  c.st = pay.map(v => Math.round(v / n * T)); c.st[c.st.indexOf(Math.max(...c.st))] += T - top(c);
  c.soy = [a.ad, b.ad]; c.yeniMu = yeni; c.ad = adla(c);
  return c;
}

const RAKIP = [
  { ad:'Tosun Arıkan',  yer:'Çömlek Ovası',  renk:'#b8552e', us:.35, tur:'Kayaboğa',  soz:'Benim boğam kıpırdamaz. Sen kıpırdarsın.' },
  { ad:'Yelda Sarp',    yer:'Uçurtma Burnu', renk:'#2f8f74', us:.42, tur:'Yeltuğrul',  soz:'Yukarıdan bakınca hepiniz aynısınız.' },
  { ad:'Kaya Demirel',  yer:'Taşocağı',      renk:'#6d5a48', us:.45, tur:'Ada Taşıyan',  soz:'Acelem yok. Durmanı bekleyeceğim.' },
  { ad:'Mira Göl',      yer:'Sazlık Köy',    renk:'#1c6fc4', us:.5,  tur:'Irmakevren',      soz:'Su yolunu bulur. Canavarını da bulacak.' },
  { ad:'Rüzgar Tekin',  yer:'Değirmenler',   renk:'#d0921b', us:.55, tur:'Işınofan',    soz:'Güzel canavar. Bende daha güzel durur.' },
  { ad:'Buse Karaca',   yer:'Kızıl Vadi',    renk:'#c22f3f', us:.6,  tur:'Alazifrit',    soz:'Üç vuruş. Dördüncüye kalmazsın.' },
  { ad:'Alp Ayaz',      yer:'Kırağı Geçidi', renk:'#4c9cc4', us:.66, tur:'Ayazbörü',     soz:'Sürüm her yenilgiden sonra büyüdü.' },
  { ad:'Çağrı Şimşek',  yer:'Bakır Kule',    renk:'#c9a400', us:.72, tur:'Savaş Meleği',soz:'Göz kırparsan kaçırırsın.' },
  { ad:'Suskun',        yer:'Sessiz Çember', renk:'#5b4a75', us:.76, tur:'Gecekarakura',   soz:'...', cember:1 },
  { ad:'Vera Sönmez',   yer:'Sessiz Çember', renk:'#8c3b67', us:.82, tur:'Kızıl Tırpan',   soz:'Çember, canavarları hak edene verir.', cember:1 },
  { ad:'Usta Baran',    yer:'Sessiz Çember', renk:'#33283f', us:.9,  tur:'Alazejder',    soz:'Hepsi tek canavarda birleşecek. Seninki de.', cember:1 }
];
function yeniDiyar(r = Math.random) {
  return { gun: 1, haber: [], rakip: RAKIP.map((t, i) => ({ i, g: 0, m: 0, b: turden(tur(t.tur), 176 + i * 9, r) })) };
}
const rTavan = (d, i) => Math.min(TAVAN, 235 + i * 14 + d.gun * .5); // rakiplerin ruh sınırı günle açılır
const orta = d => { const s = d.rakip.map(x => top(x.b)).sort((a, b) => a - b); return s[s.length >> 1]; };
const yabani = (d, r, kat = .84) => turden(sec(KAT, r), Math.min(TAVAN, 172 + d.gun * 2) * (kat + r() * .2), r);
function yaz(d, h) { d.haber.unshift({ gun: d.gun, ...h }); d.haber.length = Math.min(d.haber.length, 40); }

// Rakiplerin birbiriyle ya da yabani canavarla karşılaşması. Oyuncu gerekmez.
// hedef: oyuncunun gücü. Geride kalan kazananlar farkın bir kısmını kapatır (sıkı çalışma).
function diyarAdimi(d, r = Math.random, haric = -1, hedef = 0) {
  d.gun++;
  const calis = c => { const f = hedef * 1.06 - top(c); if (f > 0) { const o = 1 + f * .22 / top(c); c.st = c.st.map(v => Math.round(v * o)); } return c; };
  const L = d.rakip.filter(x => x.i !== haric), a = sec(L, r);
  if (r() < .22) { // tek başına av
    const y = yabani(d, r, .75), c = calis(birlestir(a.b, y, { tavan: rTavan(d, a.i) }, r));
    yaz(d, { tur: 'av', k: a.i, eski: a.b.ad, al: y.ad, yeni: c.ad, nesil: c.nesil, mu: c.yeniMu }); a.b = c; return a;
  }
  // güce yakın rakip seçer
  const o = L.filter(x => x !== a).sort((x, y) => Math.abs(top(x.b) - top(a.b)) - Math.abs(top(y.b) - top(a.b))).slice(0, 5), b = sec(o, r);
  const pa = top(a.b) ** 3 * (.6 + RAKIP[a.i].us), pb = top(b.b) ** 3 * (.6 + RAKIP[b.i].us);
  const [k, y] = r() < pa / (pa + pb) ? [a, b] : [b, a];
  const c = calis(birlestir(k.b, y.b, { tavan: rTavan(d, k.i) }, r));
  yaz(d, { tur: 'mac', k: k.i, y: y.i, eski: k.b.ad, al: y.b.ad, yeni: c.ad, nesil: c.nesil, mu: c.yeniMu });
  k.b = c; k.g++; y.m++; y.b = yabani(d, r);
  return k;
}
g.V = { EXS, MUS, TAVAN, rTavan, duzenle, uyandir, kayitG, gorunus, KAT, tur, turden, PARCA, parcaAd, ozler, UZV, RENKLER, secenek, EL, KARMA, TUR, OZ, MU, STAT, RAKIP, top, dogur, birlestir, yeniDiyar, diyarAdimi, yabani, orta, yaz, adla, sec };
if (typeof module !== 'undefined') module.exports = g.V;
})(typeof window !== 'undefined' ? window : globalThis);
