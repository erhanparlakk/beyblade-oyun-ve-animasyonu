# beyblade-oyun-ve-animasyonu

Telefonda oynanan, dikey ekranlı bir topaç dövüş oyunu. Oyuncu topacını kendisi yönlendirir, yendiği rakibin kutsal canavarını kendi canavarıyla birleştirir. Rakipler de aynı şeyi oyuncudan bağımsız yapar. Telefonda `index.html` açılınca oynanır. İlerleme o tarayıcıda saklanır.

- `index.html`, `oyun.css`, `js/ana.js`: ekranlar, füzyon atölyesi, kayıt
- `js/katalog.js`: 150 canavar türü. Her satır bir tür: ad, elementler, başka türden aldığı parçalar
- `js/veri.js`: elementler, türler, parça genleri, füzyon, rakiplerin yaşadığı diyar
- `js/sim.js`: dövüş fiziği ve yapay zekâ
- `js/savas.js`: arena, topaçlar, dokunmatik kumanda, sesler
- `js/sahne.js`: 3B çizici, canavar vitrini, küçük resimler
- `js/doku.js`: dokular ve malzemeler
- `js/canavar.js`: canavarların 3B modelleri
- `arastirma.md`: Beyblade serisi ve oyunları üzerine araştırma

Testler: `node test/genetik.js` ve `node test/dovus.js 1` (1-4), soy dengesi için `node test/denge.js`. Tarayıcı testleri: `node test/oyna.js KLASÖR mac|fuz|kitap` ve `node test/cek.js KLASÖR k,0,4`. Bunlar için three.js r128 dosyası `test/three.min.js` olarak indirilmeli (https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js).
