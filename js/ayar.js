// Ayarlar: görüntü kalitesi, kare hızı eşitlemesi, kasma önleme, ses. Telefona özeldir; ayrıca kayda da yazılır ki
// tarayıcı belleği silinirse geri gelsin. Panel açıkken oyun durur, arkadaki kare seçilen kaliteyle yeniden çizilir.
(function (g) {
const $ = id => document.getElementById(id), YER = 'kutsal-girdap-ayar', ILK = { kal: 2, hz: 0, kas: 1, ses: 100, sus: 0 };
const KAL = [['Düşük', 'En az pil harcar. Görüntü yumuşar, ışık efektleri kapanır.'], ['Orta', 'Eski ya da ısınan telefonlar için.'], ['Yüksek', 'Çoğu telefon için uygun.'], ['En iyi', 'En keskin görüntü. Şarjı daha çabuk bitirir, telefonu ısıtabilir.']];
const HZ = [[30, '30', 'Saniyede 30 kare. Şarjı en az harcayan seçenek, hareketler biraz daha az akıcı.'], [60, '60', 'Saniyede en çok 60 kare. Hızlı ekranlı telefonlarda şarjı korur.'], [0, 'Ekran hızı', 'Ekranın hızıyla eşitlenir. En akıcı seçenek.']];
const sayi = (v, a, b, y) => Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : y;
const duz = o => ({ kal: sayi(o.kal, 0, 3, ILK.kal), hz: [0, 30, 60].includes(o.hz) ? o.hz : ILK.hz, kas: o.kas === 0 ? 0 : 1, ses: sayi(o.ses, 0, 100, ILK.ses), sus: o.sus ? 1 : 0 });
let A = { ...ILK }, vardi = false, acik = false; try { const o = JSON.parse(g.localStorage.getItem(YER)); if (o && typeof o === 'object') { A = duz(o); vardi = true; } } catch (_) {}
function uygula(goruntu) { Savas.Ses.duzey(A.sus ? 0 : A.ses / 100); if (goruntu !== false) Sahne.ayar({ kalite: A.kal, hiz: A.hz, onle: !!A.kas }); }
function yaz() { vardi = true; try { g.localStorage.setItem(YER, JSON.stringify(A)); } catch (_) {} const D = g.Oyun && Oyun.D; if (D) { D.ayar = { ...A }; D.ses = A.sus ? 0 : 1; Oyun.kaydet(); } }
/** Kayıt açılınca: telefonda ayar yoksa kayıttakini, o da yoksa eski ses düğmesini kullanır. */
function kayittan(D) { if (!vardi) { if (D.ayar) A = duz(D.ayar); else if (D.ses === 0) A.sus = 1; } uygula(); }
const sec = (ad, L, i) => `<div class="sgm" role="group" aria-label="${ad}">${L.map((q, k) => `<button data-${ad === 'Kare hızı' ? 'hz' : 'kal'}="${k}" aria-pressed="${k === i}" class="${k === i ? 'on' : ''}">${q}</button>`).join('')}</div>`;
function ciz() { const h = HZ.findIndex(q => q[0] === A.hz); $('ayIc').innerHTML = `<div class="ayS"><h3>Görüntü kalitesi</h3>${sec('Görüntü kalitesi', KAL.map(q => q[0]), A.kal)}<p>${KAL[A.kal][1]}</p></div>
<div class="ayS"><h3>Senkronizasyon (kare hızı)</h3>${sec('Kare hızı', HZ.map(q => q[1]), h)}<p>${HZ[h][2]}</p></div>
<div class="ayS"><button class="ayA" id="ayKas" role="switch" aria-checked="${!!A.kas}"><span><b>Kasmayı önle</b><small>${A.kas ? 'Telefon zorlanınca efektleri ve çözünürlüğü kısar, rahatlayınca geri açar.' : 'Kapalı. Görüntü hep seçtiğin kalitede kalır, ağır yerlerde takılabilir.'}</small></span><i></i></button></div>
<div class="ayS"><h3><label for="aySes">Oyun sesi</label><output id="aySy">${A.sus ? 'Kapalı' : '%' + A.ses}</output></h3><div class="aySr"><input type="range" id="aySes" min="0" max="100" step="5" value="${A.sus ? 0 : A.ses}"><button id="aySus">${A.sus ? 'Sesi aç' : 'Sesi kapat'}</button></div></div>`; }
function ac() { if (acik) return; acik = true; Savas.Ses.baslat(); $('ayarP').hidden = false; ciz(); $('ayIc').scrollTop = 0; Sahne.dur(true); }
function kapa() { if (!acik) return; acik = false; $('ayarP').hidden = true; Sahne.dur(false); }
$('ayIc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.kal) A.kal = +b.dataset.kal; else if (b.dataset.hz) A.hz = HZ[+b.dataset.hz][0]; else if (b.id === 'ayKas') A.kas = A.kas ? 0 : 1; else if (b.id === 'aySus') { A.sus = A.sus ? 0 : 1; if (!A.sus && !A.ses) A.ses = 50; }
  const s = b.id ? '#' + b.id : `[data-${b.dataset.kal ? 'kal' : 'hz'}="${b.dataset.kal || b.dataset.hz}"]`; uygula(b.id !== 'aySus'); yaz(); ciz(); $('ayIc').querySelector(s).focus({ preventScroll: true }); Savas.Ses.bas(); });
$('ayIc').addEventListener('input', e => { if (e.target.id !== 'aySes') return; const v = +e.target.value; if (v) A.ses = v; A.sus = v ? 0 : 1; $('aySy').textContent = v ? '%' + v : 'Kapalı'; $('aySus').textContent = v ? 'Sesi kapat' : 'Sesi aç'; uygula(false); });
$('ayIc').addEventListener('change', e => { if (e.target.id === 'aySes') { yaz(); Savas.Ses.bas(); } });
$('ayKapa').onclick = $('ayArka').onclick = kapa; addEventListener('keydown', e => { if (e.key === 'Escape') kapa(); });
const DIS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';
for (const k of ['bAyar', 'dAyar', 'sAyar']) { $(k).innerHTML = DIS; $(k).onclick = ac; }
g.Ayar = { ac, kapa, uygula, kayittan, get A() { return A; }, get acik() { return acik; } };
})(window);
