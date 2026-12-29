# beyblade-oyun-ve-animasyonu

Telefonda oynanan, dikey ekranlı bir topaç dövüş oyunu. Oyuncu topacını kendisi yönlendirir, yendiği rakibin kutsal canavarını kendi canavarıyla birleştirir. Rakipler de aynı şeyi oyuncudan bağımsız yapar. Yapım aşamasında: oynanabilir sürüm henüz yok.

- `js/veri.js`: elementler, türler, parça genleri, füzyon, rakiplerin yaşadığı diyar
- `js/sim.js`: dövüş fiziği ve yapay zekâ
- `js/doku.js`: dokular ve malzemeler
- `js/canavar.js`: canavarların 3B modelleri
- `arastirma.md`: Beyblade serisi ve oyunları üzerine araştırma

Testler: `node test/genetik.js` ve `node test/dovus.js 1` (1-4). Görüntü testi `test/sayfa.html` için three.js r128 dosyası `test/three.min.js` olarak indirilmeli (https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js).
