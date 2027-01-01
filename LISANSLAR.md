# Üçüncü taraf görseller ve lisansları

Oyundaki fotoğraf dokuları `js/foto.js`, insan modelleri `js/kisiler.js` dosyasına gömülü. İkisi de aşağıdaki kaynaklardan `araclar/` altındaki betiklerle üretildi. Fotoğraflar kırpıldı, renkleri değiştirildi, bazıları birbirine karıştırıldı. Örme duvar, kaldırım ve kiremit bu fotoğraflardan parça parça kuruldu.

## Fotoğraf dokuları ve gökyüzü

| Kaynak | Kullanılan | Lisans | Nereden alındı |
|---|---|---|---|
| Poly Haven | rock_05, mossy_rock, sandstone_cracks, forrest_ground_03, brown_planks_04 | CC0 1.0 | npm `aframe-enviropacks` 0.10.0 |
| ambientCG | Snow003, Metal009 | CC0 1.0 | npm `aframe-enviropacks` 0.10.0 |
| Poly Haven | large_red_bricks, white_plaster_02, brown_leather (Rob Tuytel), clay_plaster (Amal Kumar), rough_linen (colormass, Rico Cilliers) | CC0 1.0 | npm `fitout-assets` 1.2.0 |
| Poly Haven (HDRI) | gökyüzü ışığı | CC0 1.0 | npm `aframe-enviropacks` 0.10.0 |
| Poly Haven (HDRI) | winter_lake_01 (gökyüzü ışığı), colorful_studio (topaçların yansıttığı stüdyo); `js/isik.js` içinde HDR olarak | CC0 1.0 | npm `aframe-enviropacks` 0.10.0 |
| EZ-Tree, Daniel Greenheck | ağaç kabukları, yapraklar, çimen ve toprak | MIT | npm `@dgreenheck/ez-tree` 1.1.0 |

`aframe-enviropacks` paketi MIT lisanslı. Paketin kendisi görsellerin lisansını ayrıca yazmıyor; CC0 bilgisi, dosya adlarının ait olduğu Poly Haven ve ambientCG sitelerinin genel lisansına dayanıyor. EZ-Tree dokuları da paketin MIT lisansıyla alındı, paket bunlar için ayrı bir kaynak belirtmiyor.

## Blender modelleri

Fırın, yapım tezgâhı, kayalar ve cevherler (`js/model.js`) bu proje için `araclar/blender.py` ile Blender 5.3 içinde sıfırdan kuruldu; hazır model kullanılmadı. Yüzey dokularında yukarıdaki Poly Haven fotoğrafları (rock_05, mossy_rock, brown_planks_04) kullanıldı. Blender'ın kendisi dağıtılmıyor; GPL lisansı programla üretilen çıktıyı kapsamaz.

## İnsan modelleri

Gövdeler, iskelet, deri, saç ve giysiler MakeHuman'dan türetildi (http://www.makehumancommunity.org), CC0 1.0. Hak sahipleri: Data Collection AB, Joel Palmius, Jonas Hauquier. Bazı giysi ve saçlar MakeHuman topluluk paketlerinden, yine CC0: Margaret Toigo, Elvaerwyn, culturalibre, RehmanPolanski, aethelraed, mindfront, wdg. Dosyalar npm `ara3d-data` 1.4.0 paketinden alındı. Paketteki hareket kayıtları kullanılmadı.

CC0 1.0 metni: https://creativecommons.org/publicdomain/zero/1.0/

## EZ-Tree lisans metni

```
MIT License

Copyright (c) 2024 Daniel Greenheck

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```
