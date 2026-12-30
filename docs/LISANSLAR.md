# Lisanslar ve Varlık Kaynakları

## 1. Yazı Tipleri
Uygulama çalışma zamanında Google Fonts veya başka bir harici yazı tipi servisine istek göndermez. İşletim sistemi üzerinde yer alan standart sans-serif yazı tipi ailesi (`Avenir Next`, `Segoe UI`, `SF Pro`, `system-ui`) kullanılır.

- **Lexend** (`public/fonts/lexend/lexend-latin-tr.woff2`, 18,9 KB): SIL Open Font License 1.1, lisans metni `public/fonts/lexend/OFL.txt`. Kaynak: google/fonts deposundaki `Lexend[wght].ttf`; ağırlık 400–700 aralığına daraltıldı ve Latin + Türkçe karakter alt kümesi alındı (fontTools). Yalnızca Erişilebilirlik panelinde "Okumayı kolaylaştır" açıkken kullanılır ve yalnızca o zaman indirilir; depodan sunulur, dış istek yapılmaz.

## 2. Görseller ve Çizimler
- **Kampüs Giriş Kapısı, Avlu, Rehber Karakter, Örnek Görev Kapıları, Aksaray Durakları (`HeritageStopSvg.tsx`) ve Anadolu Motif Gösterimi (`AnatolianMotifSvg.tsx`)**: Tamamı bu proje kapsamında özgün SVG bileşenleri (`src/components/svg/`) olarak üretilmiştir. Tarihî yapılar birebir kopyalanmamış, geometrik esinlenmeyle sadeleştirilmiş özgün çizimler oluşturulmuştur.
- Harici görsel CDN kullanılmamıştır. Aşağıda belirtilenler dışında stok fotoğraf yoktur.
- Gökyüzünün Ressamı'ndaki üç gökyüzü fotoğrafı (`public/assets/walkable/gokyuzu/`) proje sahibince sağlanmıştır; herkese açık, indirilebilir ve izinli olduğunu proje sahibi beyan etmiştir (15 Aralık 2026). Kaynak adresi ve lisans adı henüz kayıtlı değildir. `gece-gokyuzu.webp` içindeki İngilizce yazılar silinmiştir.

## 3. Simge Seti ve Açık Kaynak Bağımlılıklar
- **Lucide React (`lucide-react`)**: ISC Lisansı (yerel npm paketi olarak derlenir, çalışma zamanında harici istek yapmaz).
- **Pannellum (`pannellum` 2.5.7)**: MIT Lisansı. Gezi Yap masasındaki 360° sanal gezi görüntüleyicisi; yalnız masa açılınca yüklenen ayrı paket parçasında derlenir, harici istek yapmaz.
- **Vite, React, React Router, Tailwind CSS, Motion, Vitest, Playwright**: MIT / Apache-2.0 açık kaynak lisanslı paketler (`package.json` ve `package-lock.json` içinde sabitlenmiştir).

## 4. Ses Kayıtları

- Doktorun üç Türkçe repliği, [Seslen TTS](https://huggingface.co/seslen-tr/seslen-tts/tree/1fcd865) 0.3.16 modelinin Ayşe kadın sesiyle üretilmiş sentetik kayıtlardır. Kayıtlara seviye ayarı ve hafif filtre uygulanmıştır. 24 kHz mono WAV dosyaları [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ile sunulur ve uygulamanın kendi alan adından yüklenir.
- Veterinerin replikleri aynı modelin Selin sesiyle, babanın replikleri Ege sesiyle üretilmiştir. Seviye ayarı ve hafif filtre uygulanan 24 kHz mono WAV kayıtları [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ile sunulur.

- Trafik polisinin üç repliği, veterinerle aynı [Seslen TTS Selin sesiyle](https://huggingface.co/seslen-tr/seslen-tts/tree/1fcd8654817378f99ebcb79ca79e6187ea06404f) üretilmiş ve hafifçe filtrelenmiş 24 kHz mono WAV kayıtlarıdır. Dosyalar [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ile sunulur.
- Ziraat mühendisinin 22 repliği (`public/assets/walkable/ziraat-voice/*.mp3`), 25 Aralık 2026'da ElevenLabs Flash v2.5 modelinin **Elif** (kadın, Türkçe) sesiyle, Harun Topkara'nın ikinci **ücretsiz plan** hesabında üretilmiş sentetik kayıtlardır (1.517 kredi, ücret ödenmedi; liste `scripts/ziraat-cumleler.json`). Önceki Seslen TTS kayıtlarının yerine geçti. ElevenLabs ücretsiz plan koşulları geçerlidir: ticari kullanılamaz, kayıt çalarken köşede "Ses: elevenlabs.io" yazar. `scripts/generate_ziraat_voice.py` (Seslen TTS) artık kullanılmıyor.
- Bilim İnsanı deneyinin açılış repliği (2 cümle, `kayitli-ses/bilim-*.mp3`), 25 Aralık 2026'da Flash v2.5, Aras sesiyle aynı ikinci ücretsiz hesapta üretildi (84 kredi). Aynı koşullar geçerlidir.
- Yerden Göklere: "Dünya, Güneş ve Ay" eşleştirmesinin 6 geri bildirimi (`kayitli-ses/dgay-*.mp3`) ve Güneş Sistemi bilgi kartlarının 10 metni (`kayitli-ses/gunes-*.mp3`), 29 Aralık 2026'da Flash v2.5, Aras sesiyle ikinci **ücretsiz plan** hesabında üretildi (1.474 kredi, ücret ödenmedi). Aynı koşullar geçerlidir; kayıt çalarken "Ses: elevenlabs.io" yazar.
- Astronot Ay görevinin 4 yönergesi (`kayitli-ses/astronot-*.mp3`), 29 Aralık 2026'da Flash v2.5, Aras sesiyle ikinci **ücretsiz plan** hesabında üretildi (193 kredi, ücret ödenmedi). Aynı koşullar geçerlidir.
- "Dünya, Güneş ve Ay" keşif ekranları ve deneylerinin 29 metni (`kayitli-ses/dgay-*.mp3`), 30 Aralık 2026'da Flash v2.5, Aras sesiyle ikinci **ücretsiz plan** hesabında üretildi (1.184 kredi, ücret ödenmedi). Aynı koşullar geçerlidir.
- Deniz biyoloğunun 54 cümlesi (`public/assets/walkable/deniz/ses/`), 16 Aralık 2026'da [ElevenLabs](https://elevenlabs.io) Multilingual v2 modelinin Aras sesiyle, Harun Topkara'nın **ücretsiz plan** hesabında üretilmiş sentetik kayıtlardır. Ücretsiz planın sesleri ticari amaçla kullanılamaz ve kaynak gösterilir; bu yüzden sahnede "Ses: elevenlabs.io" yazar. Kayıtlar cümlelere bölünüp seviyeleri eşitlendi.
- Caminin anlatım cümleleri (415 cümle) ve yazılım mühendisinin 6 cümlesi (`public/assets/walkable/kayitli-ses/`), 17 Aralık 2026'da [ElevenLabs](https://elevenlabs.io) Flash v2.5 modelinin Aras sesiyle, Harun Topkara'nın **ücretsiz plan** hesabında üretilmiş sentetik kayıtlardır (yaklaşık 5.600 kredi, ücret ödenmedi). Ücretsiz planın sesleri ticari amaçla kullanılamaz ve kaynak gösterilir; bu yüzden kayıt çalarken sahnede "Ses: elevenlabs.io" yazar. Kayıtlar cümlelere bölünüp seviyeleri eşitlendi (24 kHz mono MP3). Metin → dosya eşlemesi: `src/data/recordedVoiceFiles.ts`.
- Tuz Gölü sanal gezisinin bilgi kartı cümleleri (25 cümle, `public/assets/walkable/kayitli-ses/tuz-*.mp3`), 18 Aralık 2026'da aynı model, ses ve **ücretsiz plan** hesabıyla üretilmiş sentetik kayıtlardır (654 kredi, ücret ödenmedi). Aynı koşullar geçerlidir; kayıt çalarken kartta "Ses: elevenlabs.io" yazar.
- Gökyüzünün Ressamı (15 cümle, `kayitli-ses/gokyuzu-*.mp3`) ve gözlemevi teleskobunun (2 cümle, `kayitli-ses/teleskop-*.mp3`) anlatımları, 18 Aralık 2026'da aynı model, ses ve **ücretsiz plan** hesabıyla üretilmiş sentetik kayıtlardır (377 kredi, ücret ödenmedi). Aynı koşullar geçerlidir; kayıt çalarken "Ses: elevenlabs.io" yazar.
- İtfaiye ekip liderinin 29 cümlesi (`kayitli-ses/itfaiye-*.mp3`), 18 Aralık 2026'da Flash v2.5 modelinin **Ayşe** sesiyle, aynı **ücretsiz plan** hesabında üretilmiş sentetik kayıtlardır (642 kredi, ücret ödenmedi). Kapanış cümlesi (`itfaiye-4c16c496.mp3`) 29 Aralık 2026'da aynı model, ses ve **ücretsiz plan** koşullarıyla yeniden üretilmiştir (53 kredi, ücret ödenmedi). Aynı koşullar geçerlidir; kayıt çalarken balonda "Ses: elevenlabs.io" yazar.
- Kaptan pilotun 18 cümlesi (`kayitli-ses/pilot-*.mp3`), 18 Aralık 2026'da Flash v2.5 modelinin Aras sesiyle, Harun Topkara'nın ikinci **ücretsiz plan** ElevenLabs hesabında üretilmiş sentetik kayıtlardır (781 kredi, ücret ödenmedi). Aynı koşullar geçerlidir; kayıt çalarken köşede "Ses: elevenlabs.io" yazar.

## 5. Dünya Keşfi

- Yüzey, bulut ve gece dokuları sırasıyla [NASA SVS Blue Marble](https://svs.gsfc.nasa.gov/2915/), [NASA Earth Observatory Blue Marble bulut birleşimi](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/) ve [NASA Earth Observatory Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) verilerinden yerel WebP olarak hazırlanmıştır.
- İşaretsiz Türkiye aramasında [Natural Earth 1:10m Admin 0 Countries](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/) v5.1.2 verisindeki Türkiye geometrisi kullanılır. [Natural Earth verileri kamu malıdır.](https://www.naturalearthdata.com/about/terms-of-use/)
- Konum işareti [BM Coğrafi Adlar Uzmanlar Grubu Ankara koordinatlarına](https://ungegn.un.org/dashboard/cities/details?id=76), katman kesiti [NASA'nın Dünya yapısı açıklamasına](https://science.nasa.gov/earth/facts/) ve [NASA eğitim kesitine](https://science.nasa.gov/wp-content/uploads/2024/01/lro-educator-resource-kit.pdf) dayanır.


## 6. Ay Keşfi

- Ay yüzey rengi (4096×2048) ve yükseltileri (2048×1024, 16 bit) [NASA Goddard SVS CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) içindeki LROC ve LOLA haritalarından yerel WebP olarak hazırlanmıştır. NASA Goddard Space Flight Center ve Lunar Reconnaissance Orbiter ekipleri kaynak gösterilir. [NASA medya kullanım kuralları](https://www.nasa.gov/nasa-brand-center/images-and-media/)
- Yüzey konumları IAU/USGS kayıtlarından alınmıştır. [Tycho](https://planetarynames.wr.usgs.gov/Feature/6163), [Copernicus](https://planetarynames.wr.usgs.gov/Feature/1296) ve [Mare Imbrium](https://planetarynames.wr.usgs.gov/Feature/3678)
- Evre gösterimi, Güneş’in aydınlattığı yarımküre ile Dünya’dan görülen kısmın kesişimini hesaplar. [NASA Moon Phases](https://science.nasa.gov/moon/moon-phases/)
- Tuz kristali modeli ve dokusu (`public/ar/`), 29 Aralık 2026'da bu proje için `scripts/tuz-kristali-modeli.py` betiğiyle üretilmiştir; üçüncü taraf model ya da görsel içermez.
