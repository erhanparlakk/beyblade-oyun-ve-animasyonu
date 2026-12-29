// Kayıt: telefonda iki kopya, hesaba bağlı bulut deposunda bir ana kayıt, yedi günlük yedek ve çakışmada ayrılan kopyalar.
(function (g) {
const KOK = 'kutsal-girdap-1', YED = KOK + '-yedek', IZ = KOK + '-iz', OTURUM = Math.random().toString(36).slice(2, 10);
const dk = { get(k) { try { return JSON.parse(g.localStorage.getItem(k)); } catch (_) { return null; } }, set(k, v) { try { g.localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch (_) { return false; } } };
const gecerli = k => !!(k && k.v === 1 && Array.isArray(k.depo) && k.depo.length && k.d && Array.isArray(k.d.rakip));
const iz = dk.get(IZ) || {}; if (!iz.cihaz) { iz.cihaz = Math.random().toString(36).slice(2, 10); dk.set(IZ, iz); }
// iz: { cihaz, kimlik, sira } bu telefonun buluttaki kayıtla en son eşitlendiği nokta
let D = null, son = '', yedT = 0, kol = null, bulut, cevap = false, bagli = false, soruda = false, yaziyor = false, zaman = null, bekle = 0, sonGet = 0, sonYaz = 0, bulutSon = 0, durum = 'bekliyor', sebep = '', yerelTamam = true, cozucu, geldi = new Promise(r => { cozucu = r; });
const K = { sor: null, degis: null, haber: () => {} };
const de = (d, s = '') => { if (d !== durum || s !== sebep) { durum = d; sebep = s; K.haber(); } };
const govde = d => { const { son: _a, sira: _b, ...r } = d; return JSON.stringify(r); };
const kimlikle = d => { if (!d.kimlik) d.kimlik = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); d.sira = d.sira || 1; return d; };

// ---- telefon ----
function oku() { const a = dk.get(KOK), b = dk.get(YED), L = [a, b].filter(gecerli); if (!L.length) return null; return kimlikle(L.reduce((x, y) => (y.kimlik === x.kimlik && (y.sira || 0) > (x.sira || 0) ? y : x))); }
function yaz(d, acele) { D = kimlikle(d); const j = govde(d); if (j !== son) { if (son) d.sira++; son = j; } d.son = Date.now(); const t = Date.now(), eski = t - yedT > 120000 && dk.get(KOK); if (gecerli(eski)) { dk.set(YED, eski); yedT = t; } yerelTamam = dk.set(KOK, d); planla(acele ? 0 : Math.max(1500, 15000 - (t - sonYaz))); }

// ---- bulut ----
const b64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
async function paket(d) { const j = JSON.stringify(d), a = d.depo.find(x => x.id === d.aktif) || d.depo[0], p = { v: 1, kimlik: d.kimlik, sira: d.sira, son: d.son || Date.now(), cihaz: iz.cihaz, oturum: OTURUM, ozet: { ad: a.ad, n: d.depo.length, gal: d.gal || 0, bolum: (d.gorev && d.gorev.n || 0) + 1 } }; if (j.length * 1.4 > 200000 && g.CompressionStream) p.g = await b64(await new Response(new Blob([j]).stream().pipeThrough(new CompressionStream('gzip'))).blob()); else p.j = j; return p; }
async function ac(p) { try { let j = p && p.j; if (p && p.g) j = await new Response(new Blob([Uint8Array.from(atob(p.g), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); const d = JSON.parse(j); return gecerli(d) ? kimlikle(d) : null; } catch (_) { return null; } }
const sure = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r({ code: 'zaman' }), ms))]);
const isle = (kimlik, sira, oturum) => { iz.kimlik = kimlik; iz.sira = sira; iz.oturum = oturum; dk.set(IZ, iz); };
// hangi kayıt yeni: 'yerel' | 'bulut' | 'sor'
function karar(y, b) { if (!b) return 'yerel'; if (!y) return 'bulut'; if (y.kimlik !== b.kimlik) return 'sor'; const e = iz.kimlik === y.kimlik ? iz.sira || 0 : 0; if ((b.sira <= e && b.oturum === iz.oturum) || (b.cihaz === iz.cihaz && y.sira >= b.sira)) return 'yerel'; return y.sira <= e ? 'bulut' : 'sor'; }
function dinle() { let dur = null; dur = kol.doc('kayit').onSnapshot(s => { if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; gelen(s.exists ? s.data() : null); }, e => { dur = null; if (e.code === 'unavailable') setTimeout(dinle, 30000); if (!cevap) { de('hata', e.code); cozucu(false); } }); }
function gelen(p) { sonGet = Date.now(); bulut = p; if (p && p.son) bulutSon = p.son; if (!cevap) { cevap = true; cozucu(true); if (K.basladi) uzlas(); return; } if (bagli && !yaziyor && !uz && yabanci(p)) sure(kol.doc('kayit').get(), 20000).then(s => { const q = s.exists ? s.data() : null; if (!s.metadata.fromCache && !uz && yabanci(q)) { bulut = q; uzlas(); } }).catch(() => {}); }
const yabanci = p => !!(p && D && p.oturum !== OTURUM && !(p.kimlik === iz.kimlik && p.oturum === iz.oturum && p.sira <= (iz.sira || 0)));
async function baglan() { const c = g.claude; if (!c || !c.use) { de('yok'); cozucu(false); return; } try { const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = user && await user.id(); if (!db || !id) { de('yok'); cozucu(false); return; } kol = db.collection('data/users/' + id); dinle(); } catch (e) { de('hata', e && e.code); cozucu(false); } }
// Açılış: en yeni kaydı verir. sonuc.ulasilamadi: buluttan cevap gelmedi, sonradan gelirse uzlas() devreye girer.
async function ac2(yerel) { baglan(); await Promise.race([geldi, new Promise(r => setTimeout(r, yerel ? 7000 : 15000))]); D = yerel; let d = yerel; if (cevap) d = await sec(yerel); K.basladi = true; if (d) { D = d; son = govde(d); } if (cevap) { bagli = true; de('acik'); if (d) gunluk(d); } return { d, ulasilamadi: !cevap && durum !== 'yok' }; }
async function sec(yerel) { const b = bulut, k = karar(yerel, b); if (k === 'yerel') { if (b && yerel && b.kimlik === yerel.kimlik && b.sira <= yerel.sira) isle(b.kimlik, b.sira, b.oturum); return yerel; } const d = await ac(b); if (!d) { if (!yerel) { const L = await yedekler(); for (const y of L) { const z = await ac(y); if (z) { z.sira = Math.max(z.sira, b.sira) + 1; return z; } } } else if (b) yerel.sira = Math.max(yerel.sira, b.sira || 0) + 1; return yerel; }
  if (k === 'bulut') { isle(b.kimlik, b.sira, b.oturum); dk.set(KOK, d); return d; }
  soruda = true; const buluttan = await K.sor(ozet(yerel), { ...b.ozet, son: b.son }); const kalan = buluttan ? d : yerel, giden = buluttan ? yerel : d; await ayir(giden); if (kalan === yerel) { yerel.sira = Math.max(yerel.sira, b.sira) + 1; } isle(b.kimlik, b.sira, b.oturum); dk.set(KOK, kalan); soruda = false; return kalan; }
let uz = false; async function uzlas() { if (uz) return; uz = true; try { let y = D, d = await sec(y); if (!y && D) { y = D; d = await sec(y); } bagli = true; de('acik'); if (d && d !== y) { D = d; son = govde(d); K.degis(d); } else if (d) { isle(bulut ? bulut.kimlik : d.kimlik, bulut ? bulut.sira : 0, bulut && bulut.oturum); if (bulut) d.sira = Math.max(d.sira, bulut.sira) + 1; planla(0); } if (d) gunluk(d); } finally { uz = false; soruda = false; } }
const ozet = d => { const a = d.depo.find(x => x.id === d.aktif) || d.depo[0]; return { ad: a.ad, n: d.depo.length, gal: d.gal || 0, bolum: (d.gorev && d.gorev.n || 0) + 1, son: d.son }; };
function planla(ms) { if (!bagli || soruda) return; const t = Date.now() + Math.max(ms, bekle); if (zaman && zaman.t <= t) return; if (zaman) clearTimeout(zaman.h); zaman = { t, h: setTimeout(() => { zaman = null; gonder(); }, t - Date.now()) }; }
async function gonder() { if (!bagli || soruda || uz || yaziyor || !D) return; if (iz.kimlik === D.kimlik && iz.sira === D.sira) return; yaziyor = true; const d = D; try {
    if (bekle || Date.now() - sonGet > 45000) { const l = await sure(kol.doc('kilit').acquire({ holder: OTURUM, ttlMs: 15000 }), 20000); if (!l.acquired) { yaziyor = false; planla(6000); return; } const s = await sure(kol.doc('kayit').get(), 20000); if (!s.metadata || !s.metadata.fromCache) { sonGet = Date.now(); const p = s.exists ? s.data() : null; if (yabanci(p)) { bulut = p; yaziyor = false; uzlas(); return; } } }
    const p = await paket(d); await sure(kol.doc('kayit').set(p), 30000); isle(p.kimlik, p.sira, OTURUM); sonYaz = sonGet = bulutSon = Date.now(); bekle = 0; de('acik'); K.haber(); if (yedGun !== gun()) { yedGun = gun(); gunluk(d); }
  } catch (e) { const c = e && e.code; de('hata', c); bekle = Math.min(120000, bekle ? bekle * 2 : 5000); if (c === 'revoked' || c === 'not_granted' || c === 'capability_disabled' || c === 'capability_removed') bekle = 120000; }
  yaziyor = false; if (D && !(iz.kimlik === D.kimlik && iz.sira === D.sira)) planla(bekle || 8000); }
// ---- yedekler: her günün ilk açılışındaki hâl, yedi gün; çakışmada seçilmeyen kayıt ayrıca durur ----
let yedGun = 0; const gun = () => Math.floor(Date.now() / 864e5);
async function gunluk(d) { try { const n = gun(), r = kol.doc('yedek-' + n % 7), p = await paket(d), s = await sure(r.get(), 20000); if (s.exists && s.data().gun === n || s.metadata && s.metadata.fromCache) return; p.gun = n; p.tur = 'gun'; await r.set(p); } catch (_) {} }
async function ayir(d) { dk.set(KOK + '-ayrilan', d); if (!kol) return; try { const L = await yedekler(), bos = [0, 1, 2].map(i => 'ayrilan-' + i).map(id => ({ id, son: (L.find(x => x.id === id) || { yazildi: 0 }).yazildi || 0 })).sort((a, b) => a.son - b.son)[0], p = await paket(d); p.tur = 'ayrilan'; p.yazildi = Date.now(); await sure(kol.doc(bos.id).set(p), 20000); } catch (_) {} }
async function yedekler() { if (!kol) return []; const s = await sure(kol.get(), 20000); return s.docs.filter(x => /^(yedek|ayrilan)-/.test(x.id)).map(x => ({ id: x.id, ...x.data() })).sort((a, b) => b.son - a.son); }
async function geriAl(y) { const d = await ac(y); if (!d) return false; await ayir(D); d.sira = Math.max(d.sira, D.sira, iz.sira || 0) + 1; d.kimlik = D.kimlik; D = d; son = govde(d); dk.set(KOK, d); K.degis(d); planla(0); return true; }
if (g.document) { document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (Date.now() - sonGet > 45000 && bagli) kol.doc('kayit').get().then(s => { if (!s.metadata.fromCache) gelen(s.exists ? s.data() : null); }).catch(() => {}); planla(0); } }); g.addEventListener('online', () => { bekle = 0; planla(0); }); }
Object.defineProperty(K, 'durum', { get: () => ({ durum, sebep, bulutSon, yerelTamam, bekleyen: !!(D && !(iz.kimlik === D.kimlik && iz.sira === D.sira)) }) });
g.Kayit = Object.assign(K, { oku, yaz, ac: ac2, yedekler, geriAl, ozet, simdi: () => { bekle = 0; if (zaman) { clearTimeout(zaman.h); zaman = null; } return gonder(); } });
})(typeof window === 'undefined' ? globalThis : window);
