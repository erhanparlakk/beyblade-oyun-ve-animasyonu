# beyblade-oyun-ve-animasyonu

Telefonda oynanan, dikey ekranlı, açık dünyalı bir topaç dövüş oyunu. Yedi şehir, yollarda düşmanlar, arenalar ve dokuz bölümlük bir hikâye var. Topacın dişlisi, haznesi ve topuzu değiştirilir, +9'a kadar basılır. Oyuncu topacını kendisi yönlendirir, yendiği rakibin kutsal canavarını kendi canavarıyla birleştirir. Rakipler de aynı şeyi oyuncudan bağımsız yapar. Telefonda `index.html` açılınca oynanır. İlerleme o tarayıcıda saklanır.

- `index.html`, `oyun.css`, `js/ana.js`: ekranlar, füzyon atölyesi, kayıt
- `js/katalog.js`: 150 canavar türü. Her satır bir tür: ad, elementler, başka türden aldığı parçalar
- `js/veri.js`: elementler, türler, parça genleri, füzyon, rakiplerin yaşadığı diyar
- `js/parca.js`: topaç parçaları, basma şansları, ganimet
- `js/hikaye.js`: şehirler, yollar, kişiler, görevler
- `js/dunya.js`: açık dünya, şehirler, halk, yol düşmanları, oyuncu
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

Testler: `node test/genetik.js` ve `node test/dovus.js 1` (1-5), soy dengesi için `node test/denge.js`. Tarayıcı testleri: `node test/oyna.js KLASÖR mac|fuz|kitap`, `node test/dunya.js KLASÖR gez|gorev|atolye|yol|gecit` ve `node test/cek.js KLASÖR k,0,4`. Görüntü kareleri: `test/gez.sh` ve `test/film.sh`. Bunlar için three.js r128 dosyası `test/three.min.js` olarak indirilmeli (https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js).
