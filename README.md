# beyblade-oyun-ve-animasyonu

Telefonda oynanan, dikey ekranlı, açık dünyalı bir topaç dövüş oyunu. Yedi şehir, yollarda düşmanlar, arenalar ve dokuz bölümlük bir hikâye var. Topacın gövdesi, dişlisi, haznesi ve topuzu D'den SS'ye altı sınıfta toplanır, takılıp çıkarılır, +9'a kadar basılır; görünüşü takılana göre değişir. Oyuncu topacını kendisi yönlendirir, yendiği rakibin kutsal canavarını kendi canavarıyla birleştirir. Rakipler de aynı şeyi oyuncudan bağımsız yapar. Telefonda `index.html` açılınca oynanır. İlerleme o tarayıcıda, oyun Claude içinde açıldıysa ayrıca oynayanın hesabına bağlı bulut deposunda saklanır.

- `index.html`, `oyun.css`, `js/ana.js`: ekranlar, füzyon atölyesi, kayıt
- `js/katalog.js`: 150 canavar türü. Her satır bir tür: ad, elementler, başka türden aldığı parçalar
- `js/veri.js`: elementler, türler, parça genleri, füzyon, rakiplerin yaşadığı diyar
- `js/parca.js`: topaç parçaları, basma şansları, ganimet
- `js/hikaye.js`: şehirler, yollar, kişiler, görevler
- `js/dunya.js`: açık dünya, şehirler, halk, yol düşmanları, oyuncu
- `js/kayit.js`: kayıt. Telefonda iki kopya, Claude içinde açılınca hesaba bağlı bulut kaydı ve yedekler
- `js/macera.js`: Gök Kalesi, turnuva, dostluklar, takım, meydan, hedef talimi, kule, günlük görevler, kaplama ve beceriler
- `js/yol.js`: dünya göstergeleri, konuşmalar, görev akışı, demirci, harita
- `js/sim.js`: dövüş fiziği ve yapay zekâ
- `js/savas.js`: arena, topaçlar, dokunmatik kumanda, sesler
- `js/sahne.js`: 3B çizici, canavar vitrini, küçük resimler
- `js/doku.js`: dokular ve malzemeler
- `js/sinema.js`: fotoğraf dokuları, sis ve film kamerası etkileri
- `js/insan.js`: insan karakterler, yürüyüş, pelerin
- `js/foto.js`, `js/kisiler.js`: gömülü fotoğraflar ve insan modelleri. `araclar/doku.py` ile `araclar/kisi.py` üretir, kaynakları [LISANSLAR.md](LISANSLAR.md) dosyasında
- `js/canavar.js`: canavarların 3B modelleri
- `arastirma.md`: Beyblade serisi ve oyunları üzerine araştırma

Denge kuralları:

- Market yalnız D, C ve B satar. A, S ve SS dövüşlerden düşer: yol düşmanı, azgın canavar, arena rakibi, usta dövüşü. Oranlar `js/parca.js` içindeki `DUSME` tablosunda, oyunda Market ekranının altında yazar.
- Füzyonun ulaşabileceği güç "ruh sınırı" ile tutulur, sınır uyanan şehirle açılır (230'dan başlar, şehir başına 32). Bir canavarda en çok 3 özellik ve 2 mutasyon uyanık olur, fazlası uykuda bekler.
- Füzyona giren iki canavarın dış görünüşü envanterde kalır (en çok 400 kayıt). Kılık olarak giyilir ya da füzyonda parça olarak seçilir.

Testler: `node test/genetik.js` ve `node test/dovus.js 1` (1-5), soy dengesi için `node test/denge.js`. Kayıt mantığı: `node test/kayit.js`, tarayıcıda uçtan uca `node test/bulut.js KLASÖR`. Tarayıcı testleri: `node test/oyna.js KLASÖR mac|fuz|gorunus|kitap`, `node test/dunya.js KLASÖR gez|gorev|atolye|usta|yol|eski|gecit` ve `node test/cek.js KLASÖR k,0,4`. Topaç modelleri: `node test/topac.js ÇIKTI.jpg`. Görüntü kareleri: `test/gez.sh` ve `test/film.sh`. Bunlar için three.js r128 dosyası `test/three.min.js` olarak indirilmeli (https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js).
