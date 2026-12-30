// Hikâye, şehirler ve görevler. Görev türleri: konus (k: kişi), yen (r: rakip), av (n: yol düşmanı), bas (n: basamak, y: yuva), fuz, sec.
(function (g) {
// x doğu, z güney. y: şehrin yüksekliği, sv: çevresindeki yol düşmanlarının seviyesi
const SEHIR = [
  { ad: 'Dişlihan',       x: 0,    z: 400,  y: 6,  sv: 1, r: [0],        arena: 'Çırak Meydanı',   ac: 'Safiye Usta\'nın ocağı burada.' },
  { ad: 'Uçurtma Burnu',  x: -360, z: 208,  y: 5,  sv: 2, r: [1, 4],     arena: 'Rüzgâr Çanağı',   ac: 'Değirmenleri denizden döner.' },
  { ad: 'Sazlık',         x: 344,  z: 240,  y: 2.4, sv: 3, r: [3],       arena: 'Göl Çanağı',      ac: 'Yarısı kara, yarısı su.' },
  { ad: 'Kızıl Vadi',     x: 371,  z: -128,  y: 13, sv: 4, r: [2, 5],     arena: 'Taşocağı Arenası', ac: 'Gök demiri bu kayalardan çıkar.' },
  { ad: 'Bakır Kule',     x: 8,    z: 24,   y: 10, sv: 5, r: [7],        arena: 'Kule Arenası',    ac: 'Diyarın ortası. Kuleden Girdap görünür.' },
  { ad: 'Kırağı Geçidi',  x: -344, z: -184, y: 25, sv: 6, r: [6],        arena: 'Buz Çanağı',      ac: 'Kar burada yazın da durur.' },
  { ad: 'Sessiz Çember',  x: 0,    z: -384, y: 17, sv: 7, r: [8, 9, 10], arena: 'Çember',          ac: 'Kimse yüksek sesle konuşmaz.' }
];
// Paslı Taç çetesinin ocakları. sv: çete adamlarının düzeyi, r: üyenin rengi
const KAMP = [
  { ad: 'Cıva Ocağı',      x: -212, z: 10,   y: 9,  sv: 2.6, renk: '#23d5ff' },
  { ad: 'Kantar Ocağı',    x: 212,  z: 46,   y: 8,  sv: 3.6, renk: '#ff9a1a' },
  { ad: 'Dikiş Ocağı',     x: 142,  z: -164, y: 13, sv: 4.6, renk: '#7dff5a' },
  { ad: 'İkizler Ocağı',   x: -132, z: -190, y: 19, sv: 5.8, renk: '#c06bff' },
  { ad: 'Taç Kalesi',      x: 456,  z: 60,   y: 24, sv: 7,   renk: '#ff2d6a', kale: 1 }
];
// Yolların uçları NOKTA listesine göre: 0-6 şehir, 7-11 ocak
const NOKTA = [...SEHIR, ...KAMP], GZ = -462;
const YOL = [[0, 4], [0, 1], [0, 2], [1, 4], [2, 4], [2, 3], [3, 4], [4, 5], [1, 5], [5, 6], [3, 6], [1, 7], [7, 4], [2, 8], [8, 4], [3, 9], [9, 6], [5, 10], [10, 6], [2, 11], [3, 11]];
// k: kişi adı, s: şehir, boş: görev yokken söylediği, renk: pelerin
const KISI = {
  safiye: { ad: 'Safiye Usta', s: 0, renk: '#7b3b28', bos: 'Demir acele sevmez. Sen de sevme.' },
  tosun:  { ad: 'Tosun Arıkan', s: 0, renk: '#b8552e', bos: 'Ocak yanıyor. Çekiç yerinde. Sen yoluna bak.' },
  hizir:  { ad: 'Bekçi Hızır', s: 1, renk: '#2f6f74', bos: 'Fener döndükçe gemi gelir. Gelmese de döner.' },
  mira:   { ad: 'Mira Göl', s: 2, renk: '#1c5f94', bos: 'Suyun sesini duyuyor musun? Dün duyulmuyordu.' },
  kaya:   { ad: 'Kaya Demirel', s: 3, renk: '#6d5a48', bos: 'Taş bekler. Ben de beklerim.' },
  cagri:  { ad: 'Çağrı Şimşek', s: 4, renk: '#a58a1c', bos: 'Kulenin tepesi rüzgârlı. Şapkanı tut.' },
  alp:    { ad: 'Alp Ayaz', s: 5, renk: '#5f8fae', bos: 'Sürüyü saydım. Hepsi burada.' },
  suskun: { ad: 'Suskun', s: 6, renk: '#4c4063', bos: '...' },
  // Yan görev verenler ve arenanın önünde duranlar. p: şehir ortasından yön farkı
  zeynep: { ad: 'Zeynep Terzi', s: 0, p: -.75, bos: 'Düğmen sağlam. Bak, bakmasan da sağlam.' },
  cemil:  { ad: 'Cemil Kanat', s: 1, p: -.75, bos: 'Uçurtma şimdi hangi ağaçta, onu düşünüyorum.' },
  hacer:  { ad: 'Kayıkçı Hacer', s: 2, p: -.75, bos: 'Karşıya geçirirdim ama karşısı da buraya benziyor.' },
  dursun: { ad: 'Dursun Dayı', s: 3, p: -.75, bos: 'Emekli oldum. Bugün üçüncü günü, dayanamıyorum.' },
  nigar:  { ad: 'Saatçi Nigar', s: 4, p: -.75, bos: 'Saat kaç diye sorma. Biliyorum ama sorma.' },
  yunus:  { ad: 'Çoban Yunus', s: 5, p: -.75, bos: 'Koyunlar iyi. Seni sordular.' },
  feride: { ad: 'Kâtip Feride', s: 6, p: -.75, bos: 'Seni yazdım. Yarım sayfa tuttu.' },
  yelda:  { ad: 'Yelda Sarp', s: 1, p: 1.5, bos: 'Dövüşmek istiyorsan çanağa in. Burada kuşlara bakıyorum.' },
  ruzgar: { ad: 'Rüzgar Tekin', s: 1, p: -1.7, bos: 'Un çuvalı taşıyorum. Topaç çevirmekten zor.' },
  buse:   { ad: 'Buse Karaca', s: 3, p: 1.5, bos: 'Üç nefes al, sonra konuş.' }
};
const S = 'safiye', TO = 'tosun', H = 'hizir', M = 'mira', K = 'kaya', C = 'cagri', A = 'alp', U = 'suskun';
const GOREV = [
  // 1
  { b: '1. Örsün sesi', t: 'konus', k: S, m: 'Safiye Usta ile konuş', d: [
    [S, 'Kalk, çırak. Örsü dinle. Eskiden vurunca yedi kez çınlardı, bu sabah dörtte kesildi.'],
    [S, 'Kuzeyde göğe yükselen o şeyi görüyorsun. Girdap. Dünya kurulalı beri döner, rüzgârı da suyu da o iter.'],
    [S, 'Yavaşlıyor. Yavaşladıkça bazı yerler duruyor. Mecaz yapmıyorum. Irmak duruyor, kuş havada kalıyor.'],
    [S, 'Şehirlerin altında birer mühür taşı var. Arenasında kazanan savruncu taşı döndürür. Taş dönerse şehir uyanır.'],
    [S, 'Topacın hazır. İçindeki canavar da sana alıştı. Yola çık, bir karşılaşma kazan, sonra bana gel.']] },
  { t: 'av', n: 1, s: 0, m: 'Yolda karşına çıkan bir düşmanı yen', odul: { akce: 80, toz: 6 } },
  { t: 'konus', k: S, m: 'Safiye Usta\'ya dön', d: [
    [S, 'Dişlinde çentik yok. İyi. Şimdi ocağa geç.'],
    [S, 'Topaç üç parçadır. Dişli vurur, hazne dayanır, topuz döndürür. Üçünü de değiştirebilir, üçünü de basabilirsin.'],
    [S, 'Altıya kadar demir seni affeder. Yediden sonra tutmazsa bir basamak geri düşer. Dokuzdan ötesini gören olmadı.']], odul: { akce: 60, toz: 6 } },
  { t: 'bas', n: 1, m: 'Demircide bir parçayı +1 yap', yer: 'demirci', s: 0 },
  { t: 'yen', r: 0, m: 'Çırak Meydanı\'nda Tosun Arıkan\'ı yen', once: [
    [TO, 'Safiye seni mi gönderdi? Boğam kıpırdamaz. Sen kıpırdarsın.']], d: [
    [TO, 'Kıpırdadı. İlk defa kıpırdadı.'],
    [TO, 'Duydun mu? Meydanın altındaki taş dönüyor. Git ustana söyle, sevinir.']], muhur: 0, odul: { akce: 150, toz: 10 } },
  // 2
  { b: '2. Havada kalan çekiç', t: 'konus', k: S, m: 'Haberi Safiye Usta\'ya ver', don: S, d: [
    [null, 'Safiye Usta örsün başında. Çekiç havada. Kıvılcımlar çekicin çevresinde asılı duruyor.'],
    [null, 'Seslenirsin. Gözünü kırpmaz.'],
    [TO, 'Taş dönüyor ama o durdu. Neden sadece o?'],
    [TO, 'Önlüğünün cebinde defteri var. Al. Ocağı ben yakarım, sen dönene kadar sönmez.'],
    [null, 'Defterin ilk sayfasında yüz elli isim yazılı. Çoğunun üstü çizilmiş. Son sayfada tek satır: "Hızır\'a sor, feneri kim durdurdu."']], odul: { akce: 100 } },
  { t: 'konus', k: H, m: 'Uçurtma Burnu\'nda Bekçi Hızır\'ı bul', d: [
    [H, 'Yukarı bak. Uçurtmalar iki aydır aynı yerde. İpi kessem düşmezler.'],
    [H, 'Koyu pelerinli bir adam geldi. Yelda ile dövüştü, kuşunu aldı. O gece fener durdu.'],
    [H, 'Yelda\'ya yeni bir kuş bulundu ama eskisi gibi ötmüyor. Çanakta seni bekler. Kimseye güvenmiyor, bilesin.']] },
  { b: '3. Rüzgârsız uçurtmalar', t: 'yen', r: 1, m: 'Rüzgâr Çanağı\'nda Yelda Sarp\'ı yen', once: [
    [null, 'Yelda pelerinine bakar, rengini seçmeye çalışır.'], ['Yelda Sarp', 'Koyu değil. Peki. Yine de yukarıdan bakınca hepiniz aynısınız.']], d: [
    ['Yelda Sarp', 'Kuşumu alan adamın adı Baran. Dövüşmeyi senin ustandan öğrenmiş, eli aynı.'],
    ['Yelda Sarp', 'Ona yenilince canım yanmadı. Kuşumun sesini unuttum. Yanan oydu.']], odul: { akce: 200, toz: 12 } },
  { t: 'yen', r: 4, m: 'Değirmenci Rüzgar Tekin\'i yen', once: [
    ['Rüzgar Tekin', 'Güzel canavar. Kaç tane bu? Bir mi, iki mi?']], d: [
    ['Rüzgar Tekin', 'Soruma cevap vermedin. Kaç tane dedim. Birleştirdiğin gün ikisinden biri sustu mu, sen ona bak.'],
    [H, 'Uçurtmalar! İp gerildi! Fener dönüyor, çırak, fener dönüyor!']], muhur: 1, odul: { akce: 220, toz: 14, parca: 'yarimay' } },
  // 4
  { b: '4. Sazların altı', t: 'konus', k: M, m: 'Sazlık\'ta Mira Göl ile konuş', d: [
    [M, 'Defteri görebilir miyim? Bu Safiye\'nin yazısı. Yüz elli canavar, dünyanın ilk günündeki liste.'],
    [M, 'Çizilenler ölmüş değil. Birleştirilmiş. İlk çizgi otuz yıllık, mürekkebi de Safiye\'nin.'],
    [M, 'İlk füzyonu o yapmış demek. Sana söylemedi mi?'],
    [null, 'Söylemedi.'],
    [M, 'Yollar kötü. Suyun durduğu yerde yabaniler saldırganlaşıyor. Üçünü geçebilirsen çanakta konuşuruz.']] },
  { t: 'av', n: 3, s: 2, m: 'Yollarda üç düşman yen', odul: { akce: 120, toz: 12 } },
  { t: 'yen', r: 3, m: 'Göl Çanağı\'nda Mira Göl\'ü yen', once: [
    [M, 'Su yolunu bulur. Canavarını da bulacak.']], d: [
    [M, 'Göl kıpırdadı. Balıkları saymayı bırakmıştım, yeniden başlayabilirim.'],
    [M, 'Baran, Safiye\'nin ilk çırağıydı. Ocaktan Kızıl Vadi yüzünden ayrılmış. Ne olduğunu Kaya bilir.']], muhur: 2, odul: { akce: 260, toz: 16 } },
  // 5
  { b: '5. Kızıl Vadi', t: 'konus', k: K, m: 'Kızıl Vadi\'de Kaya Demirel\'i bul', d: [
    [K, 'Baran\'ın bir kızı vardı. Elif. On yaşında. Vadide top oynuyordu, durdu.'],
    [K, 'Hâlâ orada. Topu da havada. Babası her bahar gelir, üstündeki tozu siler.'],
    [K, 'Şimdi neden canavar topladığını biliyorsun. Ona kızabilirsin. Ben beceremedim.']] },
  { t: 'yen', r: 2, m: 'Taşocağı Arenası\'nda Kaya Demirel\'i yen', once: [[K, 'Acelem yok. Durmanı bekleyeceğim.']], d: [
    [K, 'Durmadın. Bak bu işe yarar: gök demiri. Yumuşak görünür, kırılmaz.']], odul: { akce: 280, toz: 18, parca: 'gok' } },
  { t: 'yen', r: 5, m: 'Buse Karaca\'yı yen', once: [['Buse Karaca', 'Üç vuruş. Dördüncüye kalmazsın.']], d: [
    ['Buse Karaca', 'Dört oldu. Beş oldu. Tamam, saymayı bırakıyorum.'],
    ['Buse Karaca', 'Vadinin taşı dönüyor, ama Elif uyanmadı. Taş yetmiyor. Kuleden bak, nedenini görürsün.']], muhur: 3, odul: { akce: 300, toz: 20 } },
  // 6
  { b: '6. Kuleden görünen', t: 'konus', k: C, m: 'Bakır Kule\'de Çağrı Şimşek ile konuş', d: [
    [C, 'Dürbüne gel. Girdabın içinde ışıklar var. Yüz elliydi, her biri ayrı dönerdi. Say bakalım.'],
    [null, 'Sayarsın. On dokuz.'],
    [C, 'Bir canavar başka birine katılınca ışığı buradan kayboluyor. Girdap ışıklarla dönüyor, çırak. Kim söndürüyor sanıyorsun?'],
    [C, 'Baran söndürüyor. Ustan söndürdü. Ben söndürdüm. Sen de geçen hafta bir tane söndürdün.']] },
  { t: 'yen', r: 7, m: 'Kule Arenası\'nda Çağrı Şimşek\'i yen', once: [[C, 'Bunu bildiğin halde yine dövüşeceksin. Güzel. Göz kırparsan kaçırırsın.']], d: [
    [C, 'Kazandın. Ama dikkat ettin mi, vuruş anında haznenden iki ses geldi. Bir değil, iki.'],
    [C, 'Kırağı\'ya çık. Alp kurtların dilinden anlar. O sesi ona dinlet.']], muhur: 4, odul: { akce: 350, toz: 24 } },
  // 7
  { b: '7. Haznedeki sesler', t: 'konus', k: A, m: 'Kırağı Geçidi\'nde Alp Ayaz\'a haznenin sesini dinlet', d: [
    [A, 'Kulağımı dayayacağım. Kıpırdama.'],
    [A, 'Ölmemişler. İçeride dönüyorlar, her biri kendi hızında. Hazne sesi dışarı bırakmıyor, o kadar.'],
    [A, 'Duvarı sağlam bir hazne bu dönüşü Girdaba kadar taşıyabilir. İnce olursa yolda çatlar, hepsi dağılır.'],
    [A, 'Hazneni en az beşe bas. Sonra gel, sürüme karşı dene.']] },
  { t: 'bas', y: 'hazne', n: 5, m: 'Bir hazneyi +5 yap', yer: 'demirci', s: 5, odul: { akce: 150, toz: 10 } },
  { t: 'yen', r: 6, m: 'Buz Çanağı\'nda Alp Ayaz\'ı yen', once: [[A, 'Sürüm her yenilgiden sonra büyüdü. Bugün küçülmeye niyeti yok.']], d: [
    [A, 'Hazne çatlamadı. Taşıyacak.'],
    [A, 'Yirmi yıl önce Baran aynı şeyi denedi, haznesi ikideydi. Kızı o gün durdu. Bunu ona yalnız sen söyleyebilirsin.']], muhur: 5, odul: { akce: 420, toz: 30, parca: 'civa' } },
  // 8
  { b: '8. Sessiz Çember', t: 'konus', k: U, m: 'Sessiz Çember\'e gir, Suskun\'u bul', d: [
    [U, '...'], [null, 'Suskun topacını yere koyar. Çemberin kapısı açılır. Seninle konuşmayacak, seninle dövüşecek.']] },
  { t: 'yen', r: 8, m: 'Çember\'de Suskun\'u yen', d: [
    [U, 'Dokuz yıldır konuşmadım.'],
    [U, 'Canavarım sustu diye ben de sustum. Az önce, sen vurunca, sesini duydum. Teşekkür ederim.']], odul: { akce: 450, toz: 30 } },
  { t: 'yen', r: 9, m: 'Vera Sönmez\'i yen', once: [['Vera Sönmez', 'Çember, canavarları hak edene verir. Hak ettiğini nereden biliyorsun?']], d: [
    ['Vera Sönmez', 'Bilmiyormuşsun. Bilmeden de kazanılıyormuş.'],
    ['Vera Sönmez', 'Baran içeride. Kapıyı kilitlemedi. Bence seni bekliyordu.']], odul: { akce: 500, toz: 35 } },
  { t: 'yen', r: 10, m: 'Usta Baran\'ı yen', once: [
    ['Usta Baran', 'Safiye\'nin önlüğü sana büyük gelmiş.'],
    ['Usta Baran', 'Yüz elli ayrı ışık yorulur, söner. Tek bir canavar yorulmaz. Hepsini birleştirip Girdabın ortasına koyacağım. Elif uyanacak.'],
    ['Usta Baran', 'Seninki de bana lazım. Kusura bakma.']], d: [
    [null, 'Baran\'ın haznesinde boydan boya bir çatlak var. İçinden yüzden fazla ses geliyor.'],
    ['Usta Baran', 'Yirmi yıl. Hep hazneymiş. Ben daha büyük canavar aradım.'],
    ['Usta Baran', 'Seninki sağlam. Benimkileri de al içine. Girdaba kimin götüreceği fark etmez. Yeter ki dönsün.']], muhur: 6, odul: { akce: 800, toz: 50, parca: 'girdapD' } },
  { b: '9. Girdap', t: 'sec', s: 6, yer: 'girdap', m: 'Girdaba yürü', d: [
    [null, 'Girdabın dibi sessiz. Rüzgâr yüzüne değil, içine doğru esiyor. Haznen elinde titriyor.'],
    [null, 'Topacını bırakırsan içindekiler dönmeye devam edecek, ama geri gelip gelmeyeceğini kimse bilmiyor.']],
    sec: [
      { m: 'Topacı Girdaba bırak', d: [
        [null, 'Parmaklarını açarsın. Topaç bir an havada durur, sonra ışıklar tek tek yanmaya başlar. On dokuz, elli, yüz, yüz elli.'],
        [null, 'Kızıl Vadi\'de bir top yere düşer. Bir kız eğilip onu alır, karşısında ağlayan adama kim olduğunu sorar.'],
        [null, 'Dişlihan\'da çekiç iner. Örs yedi kez çınlar.'],
        [S, 'Neden bana öyle bakıyorsun, çırak? Altı üstü bir çekiç vurdum.'],
        [null, 'Üç gün sonra kapının önünde topacını bulursun. İçindeki canavar yerinde. Topuzu değişmiş.']], odul: { akce: 1000, toz: 60, parca: 'girdapT' }, son: 'a' },
      { m: 'Topacı sakla, Çember\'e otur', d: [
        [null, 'Topacını avucunda sıkarsın. Baran başını eğer. Bir şey söylemez.'],
        [null, 'Çemberin en yüksek taşı boş. Oturursun. Şehirler, taşlarını sen döndürdükçe dönecek. Sen durursan duracaklar.'],
        [null, 'Dişlihan\'da çekiç hâlâ havada. Tosun ocağı söndürmüyor.'],
        [U, 'Bekleriz. Fikrini değiştirirsen Girdap yerinde.']], odul: { akce: 2500, toz: 120, parca: 'durgun' }, son: 'b' }] }
];
{ let b = ''; GOREV.forEach(q => { if (q.b) b = q.b; q.bol = b; if (q.t === 'konus') q.s = KISI[q.k].s; if (q.t === 'yen') q.s = SEHIR.findIndex(s => s.r.includes(q.r)); }); }
g.Hikaye = { SEHIR, KAMP, NOKTA, GZ, YOL, KISI, GOREV };
if (typeof module !== 'undefined') module.exports = g.Hikaye;
})(typeof window !== 'undefined' ? window : globalThis);
