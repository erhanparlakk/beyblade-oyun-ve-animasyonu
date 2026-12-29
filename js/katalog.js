// 150 canavar türü. Satır: Ad element vurgu [parça:kaynak ...] (x = o parça yok). Oran ve desen türün sırasından üretilir.
(function (g) {
const K = `
#boru
Ayazbörü buz buz
Külyele ates golge boynuz:ejder
Gökkurt yildirim buz boynuz:sigin
Kanpençe ates toprak dis:pars pence:ejder
Uluyan_Sis golge buz goz:azrail deri:cilt
Demirkürk toprak yildirim deri:zirh sirt:ejder
Börte isik ruzgar kanat:tugrul
#evren
Irmakevren su su
Şahmeran isik su boynuz:ifrit goz:ejder dis:ejder
Zehirkuşak ruzgar golge dis:karakura
Kumevren toprak ates deri:zirh boynuz:ejder sirt:ejder
Tüylü_Evren ruzgar isik deri:tuy kanat:tugrul sirt:x
Buzul_Yutan buz su bas:timsah dis:timsah
Magmaevren ates toprak deri:tas goz:ifrit
#tugrul
Yeltuğrul ruzgar ruzgar
Zümrüdüanka ates isik kuyruk:seraf boynuz:seraf
Fırtına_Doğanı yildirim su goz:seraf pence:ejder
Leşkanat golge toprak bas:azrail dis:azrail goz:azrail
Kargayel golge ruzgar kanat:ejder dis:karakura
Kutup_Baykuşu buz isik goz:ofan boynuz:ejder
Bakırgaga toprak yildirim deri:zirh kanat:seraf
#boga
Kayaboğa toprak toprak
Kızılböğür ates golge goz:ifrit aura:ifrit
Buzaltı_Yakı buz su sirt:boru boynuz:ifrit
Yıldırım_Toynak yildirim toprak deri:altin
Batak_Mandası su golge bas:mamut deri:cilt
Boz_Hödük toprak ruzgar sirt:bag dis:ifrit
Gök_Öküzü isik yildirim boynuz:sigin kanat:tugrul
#bag
Ayazbağa buz buz
Ada_Taşıyan toprak ruzgar boynuz:sigin
Korkubbe ates toprak deri:tas goz:ifrit
Çengelgaga su yildirim pence:pars dis:timsah
Mezartaşı golge golge bas:azrail dis:azrail goz:azrail deri:kemik
Billurkabuk isik buz boynuz:ejder kuyruk:ejder
Batakağız su toprak bas:ejder dis:ejder
#pars
Alevpars ates ates
Kılıçdiş toprak buz
Gecepençe golge golge pence:ejder kuyruk:ejder
Karbars buz isik sirt:boru
Benekli_Şimşek yildirim golge boynuz:ejder
Kum_Aslanı isik toprak sirt:boru bas:pars pence:ifrit
Kanatlı_Pars ruzgar ates kanat:ejder dis:karakura
#sigin
Işınsığın isik isik
Orman_Atası ruzgar toprak sirt:boru
Kemiktaç golge buz bas:azrail dis:azrail goz:azrail
Buzdal buz su sirt:ejder
Külgeyik ates golge deri:tas aura:ifrit
Fırtına_Boynuzu yildirim ruzgar kanat:tugrul
Yosunbacak su ruzgar bas:at pence:boga
#uyuz
Kayaçayan toprak toprak
Kor_İğne ates golge deri:tas goz:ifrit
Kumkıskaç toprak isik boynuz:ejder
Buziğne buz su sirt:ejder
Geceçayan golge yildirim goz:orumcek dis:orumcek
Kemikçayan isik golge deri:kemik bas:azrail dis:azrail goz:azrail
Mavi_Kuyruk su yildirim kuyruk:ejder kanat:yarasa
#ejder
Alazejder ates ates
Fırtına_Ejderi yildirim su
Kuzgun_Ejder golge ruzgar deri:tuy kanat:tugrul
Dağyutan toprak ates deri:tas sirt:bag kanat:x
Aybike buz isik sirt:evren boynuz:sigin
Zehirzar ruzgar golge kuyruk:uyuz dis:karakura
Altınpul isik ates deri:altin boynuz:ifrit
#mamut
Kocamamut buz buz
Kızıl_Fil ates toprak goz:ifrit
Taşhortum toprak toprak deri:tas sirt:bag
Fırtına_Fili yildirim su boynuz:ejder
Gece_Yürüyen golge golge goz:azrail deri:cilt
Tapınak_Fili isik toprak deri:altin boynuz:seraf
Bataklık_Ezeni su ruzgar pence:ejder kuyruk:bag
#timsah
Nehirçene su toprak
Lavçene ates toprak deri:tas
Kumtimsahı toprak isik kuyruk:bag
Buzçene buz buz boynuz:ejder
Yıldırımsırt yildirim golge sirt:ejder
Karanlık_Su golge su goz:karakura dis:karakura
Yelpullu ruzgar isik sirt:evren kuyruk:ejder
#at
Kâbusatı golge ates aura:ifrit goz:ifrit
Tulpar isik ruzgar kanat:tugrul
Alnıakıtma yildirim isik boynuz:ejder
Su_Aygırı su buz deri:pul kuyruk:evren sirt:evren
Kemiksağrı toprak golge bas:azrail dis:azrail goz:azrail deri:kemik
Kızılyele ates isik dis:boru
Kırağı buz ruzgar boynuz:sigin
#orumcek
Kanlıağ golge ates
Kristal_Dokuyan buz isik deri:kemik
Orman_Ağcısı ruzgar toprak boynuz:sigin
Bakırbacak toprak yildirim deri:zirh kol:uyuz
Zehirtorba yildirim ruzgar kuyruk:uyuz
Derin_Ağcı su golge deri:cilt goz:ofan
Kor_Ağcı ates toprak deri:tas sirt:ejder
#yarasa
Kanyarasa golge ates
Mağara_Çığlığı toprak golge goz:karakura dis:karakura
Kızılzar ates toprak boynuz:ejder kuyruk:ejder
Ay_Yarasası isik buz bas:tugrul dis:x
Fırtınazar yildirim su boynuz:ifrit
Yelkanat ruzgar ruzgar bas:pars dis:pars
Donzar buz golge kuyruk:pars pence:ejder
#ahtapot
Derinkol su golge
Mürekkep_Efendisi golge su goz:ofan aura:karakura
Kızılkol ates su dis:ejder boynuz:ejder
Mercan_Taçlı isik su boynuz:sigin
Buzul_Kolu buz buz bas:evren dis:evren
Fırtına_Kolu yildirim su sirt:evren bas:ejder dis:ejder
Bataklık_Anası ruzgar toprak goz:uyuz sirt:bag
#azrail
Geceazrail golge golge
Kızıl_Tırpan ates golge boynuz:ifrit goz:ifrit
Kuzgun_Azrail golge ruzgar kanat:tugrul bas:tugrul dis:x
Buz_Alıcı buz buz boynuz:sigin
Son_Nefes ruzgar isik kanat:yarasa
Kemik_Kral toprak isik boynuz:ejder deri:kemik kol:ifrit
Boğulmuş_Azrail su golge bas:ahtapot goz:azrail dis:x
Ak_Azrail isik isik boynuz:seraf kanat:seraf
Yıldırım_Biçen yildirim golge kuyruk:ejder
#seraf
Işınseraf isik isik
Alev_Seraf ates isik goz:ifrit
Savaş_Meleği yildirim isik kanat:tugrul kol:ifrit
Düşmüş_Melek golge ates boynuz:ifrit kanat:ejder deri:zirh goz:ifrit
Kar_Meleği buz isik kanat:tugrul
Aslan_Yüzlü isik toprak bas:pars dis:pars goz:seraf
Boğa_Yüzlü toprak isik bas:boga boynuz:boga
Kartal_Yüzlü ruzgar isik bas:tugrul goz:tugrul
Sessiz_Melek golge isik goz:karakura kol:azrail
#ofan
Işınofan isik isik
Yanan_Çark ates isik aura:ifrit
Fırtına_Çarkı yildirim su kanat:seraf
Gece_Çarkı golge golge goz:azrail bas:azrail dis:azrail
Buz_Çarkı buz isik boynuz:ejder
Taş_Çark toprak toprak deri:tas goz:ifrit
Derin_Göz su golge kol:ahtapot kuyruk:evren
Rüzgâr_Çarkı ruzgar isik kanat:tugrul
Dört_Yüzlü isik ates bas:pars dis:pars boynuz:boga kanat:seraf
#ifrit
Alazifrit ates ates
Dumansız_Ateş isik ates kanat:ejder
Kum_Cini toprak ruzgar deri:cilt boynuz:x
Deniz_Cini su su deri:pul boynuz:ejder aura:x
Buz_İfriti buz buz boynuz:sigin aura:x
Yıldırım_Cini yildirim yildirim goz:seraf
Karabasan golge golge bas:karakura dis:karakura goz:karakura aura:karakura
Marid su yildirim kol:seraf boynuz:seraf deri:altin
Taş_Dev toprak ates bas:boga boynuz:boga sirt:ejder
#karakura
Gecekarakura golge golge
Albastı ates golge sirt:at goz:ifrit
Gulyabani toprak golge deri:kurk dis:pars pence:ejder
Sırıtan golge isik goz:x
Su_İyesi su ruzgar deri:pul sirt:evren
Buzkaran buz golge boynuz:sigin
Çok_Gözlü golge ates goz:ofan bas:orumcek dis:orumcek
Hortlak ruzgar golge bas:azrail dis:azrail goz:azrail deri:kemik
Tepegöz toprak ates bas:ofan goz:ofan kol:ifrit dis:x deri:cilt
`;
const L = []; let t = '', n = 0; K.trim().split('\n').forEach(s => { if (s[0] === '#') { t = s.slice(1); n = 0; return; } const [ad, el, vur, ...o] = s.split(' '), i = L.length, h = k => { const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, p = {}; o.forEach(q => { const [k, v] = q.split(':'); if (v === 'x' && k === 'goz') return; p[k] = v === 'x' ? null : v; });
  const a = n ? .34 : .06; L.push({ no: i + 1, ad: ad.replace(/_/g, ' '), t, el, renk: [el, vur], p, oran: { l: 1 + (h(1) - .5) * a, b: 1 + (h(2) - .5) * a, g: 1 + (h(3) - .5) * a, n: 1 + (h(4) - .4) * a * 1.4, k: 1 + (h(5) - .5) * a * .7 }, ton: [n ? (h(6) - .5) * .09 : 0, n ? (h(7) - .5) * .1 : 0], desen: n ? ['cizgi', 'benek', 'yama', 'duz', 'halka'][Math.floor(h(8) * 5)] : null }); n++; });
g.KATALOG = L; if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
