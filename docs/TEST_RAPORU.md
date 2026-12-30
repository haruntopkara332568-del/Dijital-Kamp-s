# Test ve Kalite Güvence Raporu — 30 Aralık 2026 (Dünya, Güneş ve Ay sesi)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 73 dosya, 651/651 (yeni: `spokenStatus.test.tsx`; kapsam testine keşif ve deney metinleri eklendi); `npm run build` geçti.
- Yeni Playwright testi `dunya_gunes_ay_ses`: cihazda hiç ses yokken (Pardus tahta gibi) üç sekme, dört katman, Ay'daki görünür yerler ve ilk iki deneyde kayıt dosyalarının gerçekten çalmaya başladığı denetlenir (masaüstü + Mobile Chrome). Ay'ın Evreleri deneyi ve "Türkiye'yi buldun!" bu testte yoktur; kayıtlarının varlığı birim testiyle denetlenir.
- Kayıtlar kulakla ve gerçek tahtada denetlenmedi.

---

# Test ve Kalite Güvence Raporu — 29 Aralık 2026 (Astronot sesi)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 72 dosya, 645/645 (yeni: `astronotSesi.test.tsx`; kapsam testine Astronot eklendi); `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `akis_sorunlari` (Ay görevinde Esc) ve `telefon_cikis` (her sahnede Menü, Ay dahil) → 12/12 geçti.

---

# Test ve Kalite Güvence Raporu — 29 Aralık 2026 (Yerden Göklere ses)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 71 dosya, 641/641 (yeni: `gunesSistemiSesKoprusu.test.ts` — köprü ile uygulamanın dosya eşleşmesi, metinlerin paketteki metinlerle aynılığı, yükleme sırası, Türkçe ses yokken kaydın çalması, kayıtsız metnin cihaz sesine düşmesi; `observatoryWarmup` köprü dosyasıyla güncellendi; kapsam testine iki alan eklendi); `npm run build` geçti.
- Gerçek tarayıcı (sistem Chrome, Türkçe ses yok, vercel.json CSP'si uygulanmış yerel sunucu): Güneş Sistemi'nde "Dinle" açık, Jüpiter kaydı çaldı, kaynak notu göründü, CSP uyarısı yok.
- Playwright: `gozlemevi_odak`, `hazir_paket_dili`, `telefon_sahne_sade` → 18/18 geçti.
- Kayıtlar kulakla denetlenmedi; parça süreleri metinlerle uyumlu.

---

# Test ve Kalite Güvence Raporu — 29 Aralık 2026 (Tuz kristali)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 70 dosya, 634/634; `npm run build` geçti.
- Yeni testler (`saltCrystal.test.tsx`): GLB ve USDZ dosyalarının yapısı, modelin boyu ve masa üstünde duruşu, cihaza göre görüntüleyici seçimi, düğme ve açıklama metinleri, masadaki seçim ekranı ve geri dönüş. Kamera oturumu benzetimle denendi: yüzey arama, dokunup koyma, iki parmakla büyütme, masa bulunamayınca kristalin havada görünmesi, izin ya da çizim hatasında görünen açıklama.
- GLB dosyası Khronos doğrulayıcısından geçti (0 hata, 0 uyarı). Kamera üstüne çizim, başsız WebGL ile görüntü olarak incelendi.
- `/tuz-kristali` sayfası canlıda 1920, 1366 ve 500 piksel genişlikte incelendi.
- Yapılmayanlar: Playwright paketi, iPhone ve akıllı tahta denemesi.

---

# Test ve Kalite Güvence Raporu — 25 Aralık 2026 (Bilim İnsanı ve ziraat sesi)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 69 dosya, 617/617 (`scienceExperiment`: açılış kayıttan çalar; `kayitliSesKapsami`: Bilim İnsanı eklendi); `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `agricultural_engineer` → 8/8 geçti.
- Yeni ziraat kayıtlarının süreleri eskileriyle uyumlu (0,5–10,5 sn); kulakla denetlenmedi.

---

# Test ve Kalite Güvence Raporu — 22 Aralık 2026 (İnceleme düzeltmeleri)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 69 dosya, 616/616; `npm run build` geçti.
- Playwright paketinin tamamı (278 test, masaüstü + Mobile Chrome ve cihaz profilleri): 261 geçti, 2 atlandı, 15 düştü.
  - 12'si `mosque.spec.ts` (masaüstünde ve telefonda aynı altı test); bunlar main'de de düşüyor.
  - 2'si `production_rooms` ağ engeli testi: aynı adresi yeniden açmak artık kaldığı yerden açtığı için test uyarlandı, yeniden koşuldu, geçti.
  - 1'i `stage51_tables` mobil: önceki uyarının zamanlayıcısı yeni uyarıyı erken siliyordu. Kod düzeltildi; test 12 yinelemede 12 kez geçti.
  - Paketin tamamı bu son düzeltmeden sonra yeniden koşulmadı; birim testleri ve derleme yeniden koşuldu.
- Yeni testler: `campusHistory.test.ts`, `e2e/geri_tusu.spec.ts` (geri, ileri, yenileme, açık pencere, meslek sorusu), `e2e/panel_yeri.spec.ts` (dört ekran boyunda panel öğrenciyi örtmez; giriş kartının yazısı solmaz).
- Ekran görüntüsüyle bakılan boylar: 1366×768, 1920×1080, 390×844, 844×390. Gerçek akıllı tahtada ve gerçek telefonda denenmedi.

---

# Test ve Kalite Güvence Raporu — 22 Aralık 2026 (Yürüme ve kapılar)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 68 dosya, 612/612; `npm run build` geçti.
- Yürüme benzetimi (`YURUME_ADIMI=28`, 16 sahne, saniyede 60 ve 10 kare): bütün yürüyüşler hedefe vardı. Önceki sürümde avluda oran %66 idi.
- Gerçek Chrome'da kapıdan kapıya 20 yol: 1366×768'de 8 → 20, 1920×1080'de 9 → 20.
- Kapıda onay verdikten sonra içeri girme süresi (yerel derleme): hızlı bağlantıda en çok 1,1 → 0,8 sn; 1,5 Mbit benzetiminde en çok 6,2 → 3,4 sn.
- Kendiliğinden giriş kaldırıldıktan sonra (Harun'un kararı) `kapiya_dokun`, `kampus_rehberi`, `grade3_smartboard_adventure` ve `grade3_sultanhani_walkable` masaüstü ve telefonda yeniden koşuldu: 18/18. Paketin tamamı bu son değişiklikten önce koşuldu.
- Playwright paketinin tamamı (258 test, masaüstü + Mobile Chrome): 242 geçti, 1 atlandı, 15 düştü. Düşenlerin 12'si `mosque.spec.ts`: masaüstündeki altısı main'de de aynı biçimde düşüyor (telefondakiler main'de ayrıca koşulmadı). `akis_sorunlari` Trafik Polisi iki kez yinelendi, geçti. `grade3_smartboard_adventure` mobil iki test, dokunma noktası ekran kenarından içeri alınınca geçti. `grade3_sultanhani_walkable` mobil testi yinelemede bir kez düştü (kamera durmadan dokunuyordu); test beklemeye alındı, 6/6 geçti.
- `grade3_smartboard_adventure`, `grade3_sultanhani_walkable` ve `mosque` testleri yeni dokunma davranışına uyarlandı (ayak hizası).

---

# Test ve Kalite Güvence Raporu — 22 Aralık 2026 (Öğretmen kılavuzu güncellemesi)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 66 dosya, 583/583; `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `ogretmen_sayfasi` ve `erisilebilirlik_paneli` → 26/26 geçti. Öbür tarayıcı testleri çalıştırılmadı.
- Kılavuzdaki 50 öğrenme çıktısı kodu ve metni tymm.meb.gov.tr'deki güncel program dosyalarıyla karşılaştırıldı, fark yok (ENG temaları ayrıca bakıldı).
- 390 px telefonda sayfa yüksekliği 28.473 px'ten 14.615 px'e indi; yatay taşma yok.
- Akıllı tahtada ses denemesi yapılmadı.

---

# Test ve Kalite Güvence Raporu — 20 Aralık 2026 (Yeni alan adları)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 581/581; `npm run build` geçti.
- `externalFrame.test.tsx` ve `productionRooms.test.tsx` yeni `origins` alanına ve yeni Kesirler adresine göre güncellendi.
- Playwright çalıştırılmadı: bu ortamda tarayıcı yok. `e2e/production_rooms.spec.ts` içindeki adresler güncellendi ama denenmedi.
- Akıllı tahtada deneme yapılmadı (Harun'un adımı).

---

# Test ve Kalite Güvence Raporu — 18 Aralık 2026 (Deniz Biyoloğu geniş ekran)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 66 dosya, 581/581; `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `marine_biologist` → 6/6 geçti (1280×720 klavye akışı, 390 px mobil düzen, kayıtlı ses).

---

# Test ve Kalite Güvence Raporu — 18 Aralık 2026 (Pilot kayıtlı ses)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 66 dosya, 581/581 (yeni: `pilotKayitliSes.test.tsx`, kapsam testine kaptan eklendi); `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `telefon_cikis` "her sahnede Menü açılır" (pilot dahil bütün meslek sahneleri) → 4/4 geçti.
- Kayıtlar kulakla denetlenmedi; parça süreleri cümlelerle uyumlu (1,5–4,8 sn).

---

# Test ve Kalite Güvence Raporu — 18 Aralık 2026 (Ses kaynak notu)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 65 dosya, 578/578; `npm run build` geçti.
- Playwright (Mobile Chrome): Tuz Gölü "Türkçe ses yoksa kayıtlı ses çalar" ve İtfaiyeci küçük ekran testleri → 5/5 geçti; Tuz Gölü bilgi kartında not sol alt köşede, küçük ve soluk göründü (ekran görüntüsüyle bakıldı).

---

# Test ve Kalite Güvence Raporu — 18 Aralık 2026 (İtfaiye kayıtlı ses)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 65 dosya, 578/578; `npm run build` geçti.
- `firefighterStage2`: cümle cümle okumaya göre güncellendi; yeni test: Türkçe ses yokken kayıt çalar, kaynak notu görünür, İngilizce sesle okunmaz. `kayitliSesKapsami`: ekip liderinin her cümlesinin kaydı var.
- Playwright (sistem Chrome): `kucuk_ekran_ipuclari` ve `telefon_cikis` içindeki İtfaiyeci testleri → 7 geçti, 1 düştü. Düşen test (`chromium`, telefon 844×390) itfaiyeye girmeden, keşif sınıfına geçişte zaman aşımına uğruyor; aynı test değişiklik olmadan main'de de aynı yerde düşüyor (önceden var olan sorun).
- Kayıtlar akıllı tahtada kulakla denetlenmedi; parça süreleri cümlelerle uyumlu (1,8–5,7 sn).

---

# Test ve Kalite Güvence Raporu — 18 Aralık 2026 (Gökyüzü ve teleskop kayıtlı ses)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 65 dosya, 576/576; `npm run build` geçti.
- `kayitliSesKapsami.test.ts` (eski adı `tuzGoluKayitliSes`): Tuz Gölü, Gökyüzünün Ressamı ve teleskobun her cümlesinin kaydı ve dosyası var.
- `gozlemeviAkislari`: kayıt açılamazsa cihaz sesine düşülür (eski denetimler); Türkçe ses yoksa kayıt çalar, kaynak notu görünür. `telescopeView`: cümle cümle okuma ve kaynak notu.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `gozlemevi_odak`, `telefon_sahne_sade`, `tuz_golu_gezisi` → 17 geçti, 1 atlandı (bilerek).
- Kayıtlar akıllı tahtada kulakla denetlenmedi; parça süreleri cümlelerle uyumlu (2,1–6,6 sn).

---

# Test ve Kalite Güvence Raporu — 18 Aralık 2026 (Tuz Gölü kayıtlı ses)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 65 dosya, 574/574 (yeni: `tuzGoluKayitliSes.test.ts`, her bilgi kartı cümlesinin kaydı ve dosyası var); `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `tuz_golu_gezisi`, `telefon_sahne_sade`, `gozlemevi_*` → 17 geçti, 1 atlandı (klavye akışı telefonda bilerek atlanır).
- `tuz_golu_gezisi` güncellendi: kayıtlar taklit edilir; tam gezide her kartın başlık kaydının çaldığı, Türkçe ses olmayan cihazda düğmenin etkin olduğu, kaydın çaldığı, kaynak notunun göründüğü ve İngilizce sesle okuma yapılmadığı denetlenir.
- Kayıtların gerçek sesi akıllı tahtada dinlenerek denetlenmedi; parçaların süreleri cümle uzunluklarıyla uyumlu (2,0–6,9 sn).

---

# Test ve Kalite Güvence Raporu — 17 Aralık 2026 (Güvenlik: D-031, D-035, D-044, D-045)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı; `vitest run` 64 dosya, 573/573; `npm run build` geçti; `npm audit` 0 uyarı.
- İçerik güvenlik politikası: üretim derlemesi `vercel.json` başlıklarıyla yerel sunucuda sunuldu (Chrome). `production_rooms`, `tuz_golu_gezisi`, `gozlemevi_odak`, `grade3_ogren_table`, `telefon_cikis`, `erisilebilirlik_paneli` ve Güneş Sistemi/Samanyolu sayfaları gezildi; son koşuda politika ihlali 0. (Deniz Biyoloğu testi yerel sunucuda yalnız Vercel sayacı dosyası olmadığı için düştü; Vercel'de bu dosya vardır.)
- Geliştirme sunucusunda (masaüstü + Mobile Chrome): `telefon_cikis`, `production_rooms`, `tuz_golu_gezisi`, `grade3_ogren_table`, `kampus_rehberi`, `campus` → 23 geçti, 0 düştü.
- Yönlendirme kuralları `@vercel/routing-utils` ile denendi: `/olmayan-dosya.png` → 404; `/yuruyus`, `/ogretmen`, `/alan/...` → uygulama.

---

# Test ve Kalite Güvence Raporu — 17 Aralık 2026 (D-029, D-032, D-033, D-034, D-036, D-046)

- `tsc --noEmit` temiz; `eslint .` 0 hata, 3 uyarı (main ile aynı); `vitest run` 64 dosya, 573/573 (silinen 4 test eski görünümlerindi); `npm run build` geçti.
- Playwright (sistem Chrome, masaüstü + Mobile Chrome): `grade3_ogren_table`, `grade3_uret_table`, `grade3_paylas_table`, `grade3_smartboard_adventure`, `telefon_cikis`, `production_rooms`, `campus`, `primary_school_scope_maintenance` → 44/44 geçti.
- İngilizce sınıfı 1920×1080'de ekran görüntüsüyle kontrol edildi.

---

# Test ve Kalite Güvence Raporu — 17 Aralık 2026 (Akıllı tahtada konuşma sesi)

- `npm run typecheck` geçti; `npm run lint` 0 hata, 3 uyarı (main ile aynı); `npm run test` 63 dosya, 574/574; `npm run build` geçti.
- Yeni `src/test/recordedVoices.test.tsx` 5/5: her kayıt dosyasının `public` içinde bulunması ve adının metinden üretilmesi; caminin ve yazılım mühendisinin okunan tüm cümlelerinin kayıtlı olması; konuşma motoru olmayan cihazda Türkçe cümlenin kayıttan çalması; yazılım mühendisi karşılamasının kayıttan çalıp ekranda yazı olarak görünmesi; cami anlatımının motor olmadan ilk dokunuşla kayıttan başlaması.
- `mosqueNarrationVoices.test.tsx` artık kayıtları kapatıp cihaz sesi yolunu sınar; `softwareEngineer.test.tsx` kayıt açılamayınca cihaz sesine düşmeyi sınar.
- Akıllı tahtada deneme bekliyor (Harun). Tarayıcı (e2e) testleri bu ortamda çalıştırılamadı.

---

# Test ve Kalite Güvence Raporu — 17 Aralık 2026 (Meslek kapakları ve sesler)

- `tsc --noEmit` temiz; `npm run build` geçti; `npm run lint` 0 hata, 3 uyarı (main ile aynı); `vitest run` 62 dosya, 566/566 (PowerShell).
- Yeni birim testleri: `src/test/speechVoices.test.ts` (8 test: erkek ses seçimi, kadın adlı ya da Türkçe olmayan sesin seçilmemesi, kayıt açılamayınca erkek sesle okuma, yalnız kadın ses ya da boş liste varsa konuşmama, seçenek yokken eski davranış). `marineBiologist.test.tsx` (erkek sesle okuma; yalnız kadın ses varsa susma) ve `firefighterStage2.test.tsx` (kadın sesi seçimi; yalnız erkek ses varsa susma) genişletildi.
- Chromium e2e tamamı: 104 geçti, 20 düştü (yük altında, `--workers` varsayılan). Düşen dosyalar tek başına 2 kez koşuldu (`--workers=2`): 14 test iki koşuda da geçti (kararsız, yük); `kucuk_ekran_ipuclari` Veteriner 740×360 ve 844×390 ile İtfaiyeci 740×360 ve 844×390 iki koşuda da düştü; 360×640 ve `akis_sorunlari` 844×390 koşular arasında değişti.
- Mobile Chrome e2e tamamı: 116 geçti, 7 düştü (`akis_sorunlari` 844×390, `gozlemevi_odak`, `kucuk_ekran_ipuclari` 5 senaryo). Aynı dosyalar tek başına 2 kez: 6 ve 8 düşme; ikisinde de düşen: `kucuk_ekran_ipuclari` Veteriner 844×390, İtfaiyeci 740×360 ve 844×390. "Alex ile tanışır" ikinci koşuda düştü (eskiden de düşen bilinen test).
- **Temiz `origin/main` (42ade9d) karşılaştırması**: `kucuk_ekran_ipuclari` ve `akis_sorunlari` Chromium'da 8, Mobile Chrome'da 5 düşme verdi; yani bu düşmeler bu değişiklikten gelmiyor. `gozlemevi_odak` Mobile Chrome'da main'de 4/4 geçti, bu dalda tek başına koşularda 3/5 geçti (temiz kopyada 3/4); test sabit 700 ms bekleyip E'ye bastığı için zamanlamaya duyarlıdır, kapak ve ses değişiklikleriyle ilgisi bulunmadı. Kesin neden araştırılmadı.
- Önceki raporun 5 "[E] ipucu" düşmesi (`audit_stage48` C, `erisilebilirlik_paneli`, `marine_biologist`, `mola_onerisi`, `tuz_golu_gezisi`) bu koşuda geçti; main'e gelen `INTERACT_BUTTON` düzeltmesiyle giderilmiş.
- Atlas: 270 772 → 289 282 bayt; değişmeyen hücrelerde WebP yeniden kodlama farkı ölçüldü (ortalama 1,65, en çok 62, PSNR 40,1 dB), 0 değil. Ayrıntı `docs/DURUM.md`.

---

# Test ve Kalite Güvence Raporu — 15 Aralık 2026 (Pirinç teleskop: Kutup Yıldızı görünümü)

- `npm run typecheck` geçti; `npm run lint` 0 hata, 3 uyarı (main ile aynı); `npm run test` 542/542 (57 dosya); `npm run build` geçti.
- `src/test/telescopeView.test.tsx` 5/5: fotoğrafın mercekte görünmesi, ekranda görünür yazı olmaması, açılınca sesli okuma ve kapanınca susma, seslendirme kapalıyken yalnız düğmeyle okuma, kapat düğmesi, Kutup Yıldızı'nın merceği ortalaması.
- Tarayıcı testleri bu ortamda çalıştırılamadı (Playwright tarayıcısı yok).

---

# Test ve Kalite Güvence Raporu — 13 Aralık 2026 (Maarif Modeli ile ilişkilendirme, 2. sürüm)

- `npm run typecheck` geçti; `npm run lint` 0 hata, 3 uyarı (main ile aynı); `npm run test` 517/517 (53 dosya); `npm run build` geçti.
- `src/test/teacherGuide.test.tsx` 7/7: yeni başlık; 11 tablonun satır sayıları; her satırda Doğrudan/Destekleyici/Zenginleştirme; zenginleştirme dışındaki her satırda 2–4. sınıf kodu; her cami durağında bir değer kodu; 5. sınıf kodu, "Eşleşme yok", "Kısmi" ve uyarı notlarının bulunmaması.
- `e2e/ogretmen_sayfasi.spec.ts` yeni başlık ve 11 tabloya göre güncellendi. **Çalıştırılamadı**: bu ortamda Playwright tarayıcısı indirilemiyor.

---

# Test ve Kalite Güvence Raporu — 13 Aralık 2026 (Öğretmen kılavuzu: öğrenme çıktıları)

- `npm run typecheck` geçti; `npm run lint` 0 hata, 3 uyarı (main ile aynı); `npm run test` 517/517 (53 dosya); `npm run build` geçti.
- `src/test/teacherGuide.test.tsx` 7/7: yeni bölüm başlığı, 9 tablonun satır sayıları, her tabloda tek ilk hücre, her çıktı satırında bir program kodu ya da açık "Eşleşme yok", eski bina adlarının ve kampüste olmayan etkinliklerin bulunmaması, "Bu bölümü yazdır" düğmesinin yalnız bu bölümü işaretleyip yazdırma sonrası işareti kaldırması.
- `e2e/ogretmen_sayfasi.spec.ts` yeni tablolara göre güncellendi ve yalnız-bölüm yazdırma testi eklendi. **Çalıştırılamadı**: bu ortamda Playwright tarayıcısı indirilemiyor. Elle çalışan `e2e.yml` iş akışıyla ya da yerel makinede koşturulmalı.

---

# Test ve Kalite Güvence Raporu — 13 Aralık 2026 (main birleştirmesi)

## main birleştirmesi 13 Aralık

- `tsc --noEmit` geçti; `vitest` 474/474; `npm run build` geçti; `eslint` 20 hata, 4 uyarı (değişmedi).
- Chromium: 98/98. Mobile Chrome: 87 geçti, 7 düştü, 4 koşmadı.
- Bilinen iki düşme: "Alex ile tanışır", `tuz_golu_gezisi` "klavyeyle baştan sona".
- Tek başına 2/2 düşen 5 test (el değmemiş origin/main dc54742'de de düşüyor): `audit_stage48` Senaryo C, `erisilebilirlik_paneli` "Enter halka içinde…", `marine_biologist` klavye akışı, `mola_onerisi` "sınıf panosu açıkken…", `tuz_golu_gezisi` "Türkçe ses yoksa…".
- `telefon_cikis`: e-Gazete ve e-Dergi panelleri eklendi; 412×915 ve 844×390'da 25'er sahne, hata 0.
- Yeni ekranlarda (telefon) örtülen ya da taşan düğme yok. Gözlemler: okuma panelindeki "Sınıfa dön", sekmeler ve "Yazılara dön" 44 px (proje hedefi 48 px); kapatma düğmesi kulüpteyken "Sınıfa dön" yazıyor, Menü'de ise "Salona Dön"; yatay telefonda panel başlığı ve sekmeler okuma alanını 226 px'e indiriyor; yatay telefonda Menü düğmesi gazete ekranının başlığını, yön tuşları alttaki yazıyı kısmen örtüyor. Değiştirilmedi.

---

# Test ve Kalite Güvence Raporu — 12 Aralık 2026 (E2E testlerinin telefon arayüzüne uyarlanması)

## E2E testlerinin telefon arayüzüne uyarlanması

- 35 test, 17 dosyada güncellendi (cami 10, ziraat mühendisi 4, akıllı tahta 3, öğrenci profili 3, marka 2, üretim odaları 2; audit_stage48, campus, keşfet/öğren/üret/paylaş masaları, halka_duvar, deniz biyoloğu, ilkokul kapsamı, stage502, stage51 birer). Silme, `skip` ve zaman aşımı artırma yok. Hepsi yalnız "bulma yolu" değişikliğidir.
- Telefonda ipucunun tamamı ekranda yazı değildir (düğmede en fazla iki kelime); testler ipucunu düğmenin erişilebilir adından doğrular. Ses durumu telefonda yazı yerine hoparlör simgesi ve `aria-pressed` ile doğrulanır.
- **Mobile Chrome** (tam proje): 95 geçti, 3 düştü. Düşenler main'de de düşen üç testtir:
  - `grade3_smartboard_adventure` "Alex ile tanışır": "Sol" yön düğmesi yok (main ile aynı satır).
  - `tuz_golu_gezisi` "klavyeyle baştan sona": "Bilgi: Su Neden Pembe?" noktası görünmüyor (main ile aynı satır).
  - `grade3_sultanhani_walkable`: bu dalda 75. satırda (masaüstü metni) durur, main'de 103. satırda (geçiş perdesi) düşmüştü. Telefon yardımcılarıyla geçici bir kopyası uçtan uca geçti; asıl test değiştirilmedi. Sonradan asıl test de aynı yardımcılarla güncellendi; iki projede de ikişer tekrarda geçti (4/4).
- **Chromium** (tam proje): 95/98. Düşen 3 test tam koşuda yük altında zaman aşımına uğradı, tek işçiyle ikişer tekrarda geçti: akıllı tahta "Senaryo 1" (0 ve 3 masa; tek başına ~19 sn, sınır 30 sn) ve `telefon_cikis` 844×390 (Deniz Biyoloğu sahnesinde canvas 10 sn içinde açılmadı).
- Performans testi (`audit_stage48` 6): bu tam koşuda geçti, tek başına 3/3 geçti. Önceki birleşim koşusundaki düşme bir FPS eşiği değil, yük altında canvas'ın 10 sn içinde görünmemesiydi.
- `tsc --noEmit` geçti; `vitest` 458/458; `eslint` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti.
- **CI**: `.github/workflows/e2e.yml` yalnız elle çalışır (`workflow_dispatch`) ve `npm run test:e2e` ile iki projeyi de (Mobile Chrome dahil) koşar. `ci.yml` (PR ve main push) e2e koşmaz. İkisi de değiştirilmedi.
- Koşular 3000 portu doluyken geçici, depoya eklenmeyen bir ayarla 3100 portunda yapıldı.

---

# Test ve Kalite Güvence Raporu — 12 Aralık 2026 (Telefonda çıkış garantisi ve sade sahneler)

## Telefonda çıkış garantisi ve sade sahneler

- Düzeltmeden önce (35bcfc4) çıkış satırının örtüldüğü `elementFromPoint` ile yeniden üretildi: 412×915'te İtfaiyeci ve cami avlusu, 844×390'da Arkeolog ve Sultanhanı iç avlu.
- `e2e/telefon_cikis.spec.ts` (412×915 ve 844×390, her biri 23 sahne: 12 meslek — Astronot/Ay dahil —, İngilizce ve VR sınıfı, Gözlemevi, Keşif ve Üretim salonu ve 3 odası, cami avlusu, harim, Sultanhanı meydanı ve iç avlusu): Menü açılır, ilk satır çıkıştır, örtülü değildir ve çalışır. 46/46 sahne, hata 0.
- `e2e/telefon_sahne_sade.spec.ts`: cami avlusu, Tuz Gölü (6 durakta görünür bilgi noktaları örtülü değil), Gökyüzünün Ressamı çerçevesi.
- Birim (`phoneLayout.test.tsx`, +2): çıkış ilk satır ve panel sahne katmanının dışında; cami bilgi pencereleri menü satırı.
- `npx tsc --noEmit` geçti; `npx vitest run` 41 dosyada 458/458; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti; `npx playwright test --project=chromium --workers=2` 98/98.
- Masaüstü 1366×768 (hareket azaltılmış): cami avlusu, Tuz Gölü, Gökyüzünün Ressamı 0 piksel fark. İtfaiye sahnesinde yalnız itfaiyeci karakterinin kutusu (1224,406–1298,560) farklı; aynı kodla alınan iki çekim arasında da aynı kutu farklıydı (animasyon).
- **Mobile Chrome projesi**: tamamı çalıştırılmadı. `mosque.spec.ts` bu projede 10 testte düşüyor: testler telefonda artık bulunmayan masaüstü etkileşim kartını arıyor (35bcfc4'ten beri). Ayrıca "değer alanı" testi eski `details` öğesini arar; telefonda bu artık Menü içindedir.
- Denenmeyenler: gerçek telefon, iOS Safari, gerçek akıllı tahta, ekran okuyucu.
- Ekran görüntüleri: `ekran-goruntuleri/telefon-cikis/` (depoya eklenmez).

---

# Test ve Kalite Güvence Raporu — 12 Aralık 2026 (Telefonda sade arayüz)

## Telefonda sade arayüz

- Birim (`src/test/phoneLayout.test.tsx`): ölçütün CSS/TS eşitliği, "[E]" ayıklama, düğme etiketlerinin en fazla iki kelime olması, telefonda yalnız Menü ve Ses, menünün Esc/dışarı dokunma/odak davranışı, menüden Yardım ve rehber, dönüş eylemi, etkileşim düğmesi, telefon dışında eski arayüz.
- E2E (`e2e/mobil_sade_arayuz.spec.ts`): 844×390 ve 412×915 (dokunmatik) ile 1024×768 dokunmatik tablet.
- Telefon akışı değiştiği için güncellenen eski testler: `telefon_dpad.spec.ts` (yön tuşları menüden, etkileşim düğmesi), `erisilebilirlik_paneli.spec.ts` (telefonda Yardım menüden), `walkableEntry.ts` (iki düzeni de tanır), `walkable.test.tsx` 17 (sahte `matchMedia` yalnız dar ekran sorgusunu eşler).
- Masaüstü 1366×768: avlu, avlu-kapı, Gözlemevi, VR Sınıfı önce/sonra piksel farkı 0 (hareket azaltılmış; aynı kodda iki çekim de 0 fark).
- `npx tsc --noEmit` geçti; `npx vitest run` 41 dosyada 456/456; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti; `npx playwright test --project=chromium --workers=2` 90/90. Bir önceki tam koşuda `tuz_golu_gezisi` (masaüstü) ve `grade3_sultanhani_walkable` birer kez düştü; tek başına ve sonraki tam koşuda geçtiler (yük altında kararsızlık).
- Denenmeyenler: gerçek telefon, Mobile Chrome (Pixel 5) projesi, iOS Safari, gerçek akıllı tahta, ekran okuyucu; asansörlü odalar, Sultanhanı ve meslek sahnelerinin telefon görünümü görsel olarak incelenmedi.

---

# Test ve Kalite Güvence Raporu — 11 Aralık 2026 (Kampüs Yön Rehberi)

## Kampüs Yön Rehberi

- Birim (`src/test/campusGuide.test.tsx`, 4 test): "Yakında" ve "Diğer Binalar" kalmadığı, madde sırası, iki yeni maddenin metni ve yazılan yönlerin `COURTYARD_DOORS` koordinatlarından 8 yönlü (±22,5°) pusulayla hesaplanan yönlerle aynı olması. E2E (`e2e/kampus_rehberi.spec.ts`): rehber paneli 6 madde, iki yeni bina AÇIK, "Yakında" yok.
- Bu commit için: `npx tsc --noEmit` geçti; `walkable.test.tsx` + `campusGuide.test.tsx` 80/80. Tam paket son commit'ten sonra çalıştırıldı (aşağıdaki kayda bakın).

---

# Test ve Kalite Güvence Raporu — 11 Aralık 2026 (Öğretmen sayfası)

## Öğretmen sayfası

- Birim (`src/test/teacherGuide.test.tsx`, 5 test): h1, "Kampüse dön" ve yeni sekme bağlantısının hedefi ile yönlendirme kaydı, 9 bölümün h2 olarak çizilmesi ve içindekiler bağlantıları, üç tablonun satır/sütun sayıları ve hücre metinleri, verilen metnin aynen yer alması ile "Yakında"/iç not içermemesi, Yardım düğmesinin sayfada bulunması. Yardım panelinde öğretmen bağlantısının başlığın altında, ilk ayardan önce olması `accessibilitySettings.test.tsx` içinde.
- E2E (`e2e/ogretmen_sayfasi.spec.ts` + `erisilebilirlik_paneli.spec.ts`): Yardım bağlantısı `/ogretmen` adresini yeni sekmede açar, sayfa başlığı, içindekiler bağlantıları, yazdırma düzeni (menü gizli, üç tablo sığar), telefonda kart görünümü, "Çok büyük" yazı + okumayı kolaylaştır + yüksek kontrastta yatay taşma yok (1366, 700 ve 412 px), 412×915'te Yardım paneli ≤%60 ve öğretmen bağlantısı kaydırmadan görünür.
- Build farkı (main 89f5eff'e göre, tüm commit'ler birlikte): ilk yüklemede JS/CSS 579.699 → 583.880 bayt (+4,2 KB; gzip +0,8 KB). Tüm JS/CSS 2.187.720 → 2.205.548 (+17,8 KB; gzip +6,1 KB). Kılavuz ayrı parça (`TeacherGuideView`, 13.785 bayt) ve yalnızca `/ogretmen` açılınca indirilir.
- `npx tsc --noEmit` geçti; `npx vitest run` 40 dosyada 437/437; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti; `npx playwright test --project=chromium --workers=2` 81/81 geçti. Mobil Chrome projesi, gerçek akıllı tahta, Pardus ve ekran okuyucu denenmedi.

---

# Test ve Kalite Güvence Raporu — 11 Aralık 2026 (Yardım düğmesi)

## Yardım düğmesi

- Eski "Erişilebilirlik" etiketine bakan testler (`accessibilitySettings.test.tsx`, `erisilebilirlik_paneli.spec.ts`, `mola_onerisi.spec.ts`) yeni etikete göre güncellendi. Yeni birim test: düğme etiketi/yazısı ve bağlantının `href`, `target`, `rel`, not metni ve panelde ilk ayardan önce (başlığın altında) olması. 412×915 e2e: bağlantı kaydırmadan panelin görünen alanında ve ≥48 px. Yeni e2e: "Yardım" yazısı, bağlantının yeni sekmede `/ogretmen` açması ve oyun sekmesinin yerinde kalması, bağlantı yüksekliği ≥48 px.
- Bu commit için: `npx tsc --noEmit` geçti; `npx vitest run` 38 dosyada 428/428; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `erisilebilirlik_paneli` ve `mola_onerisi` e2e dosyaları 11/11. Tüm e2e son commit'ten sonra çalıştırıldı (aşağıdaki kayda bakın).

---

# Test ve Kalite Güvence Raporu — 11 Aralık 2026 (Mola önerisi)

## Mola önerisi

- Birim (`src/test/breakReminder.test.tsx`, 16 test; sahte saatle): 15 dakikalık etkin süre sayımı (14 dk'da çıkmaz, 15 dk + birkaç sn'de çıkar), gizli sekmede ve 2 dakikadan uzun etkileşimsizlikte durma, büyük zaman sıçramalarının sınırlanması, etkinlik/diyalog/görev sayfası açıkken erteleme ve kapanınca birkaç sn sonra çıkma, "Devam et" ve "Biraz dinleneyim"/"Hazırım" sonrası sayaç sıfırlanması, ayar kapalıyken çıkmama, kart/dinlenme ekranının metin, odak, Esc, `aria-modal`, `inert` ve ilerleme/süre göstermemesi, ayarın eski kayıtta varsayılan açık gelmesi, sayaç değerinin `localStorage`/IndexedDB/ağa yazılmaması.
- E2E (`e2e/mola_onerisi.spec.ts`, 5 test; `page.clock` ile): kartın 15 dakikada çıkışı ve 48 px düğmeler, "Devam et" (15 dk sonra yeniden), Esc, "Biraz dinleneyim"/"Hazırım" akışı, etkileşimsiz sürenin sayılmaması, panelden kapatma + yeniden yüklemede ayarın kalması + kullanım süresinin saklanmaması, sınıf panosu açıkken ertelenme ve kapanınca kartın çıkıp oyunu duraklatması, 412×915'te kompakt kart ve tam ekran dinlenme. Süre sabiti test için değiştirilmedi; üretim kodunda URL parametresi veya gizli kapı yok.
- Not: oyun görünümünde `page.clock.runFor` her kareyi sahte saatle çalıştırdığı için 15 dakika çok yavaştır (10 dakikayı aştı, iptal edildi); bu yüzden süre sayımı senaryoları oyun dışı sayfada (`/yolculugum`), erteleme senaryosu ise oyun içinde çalıştırıldı. Ekran görüntüleri için motor duraklatılıp saat ilerletildi.
- Build farkı (önceki main 97327fe'ye göre): ilk yüklemede index.html'in çektiği JS/CSS 567.250 → 579.699 bayt (+12,4 KB; gzip +3,9 KB). Tüm JS/CSS +9,2 KB (gzip +2,4 KB).
- `npm run typecheck` geçti; `npx vitest run` 38 dosyada 427/427; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti; `npx playwright test --project=chromium --workers=2` 73/73 geçti. Mobil Chrome projesi, gerçek akıllı tahta, Pardus ve ekran okuyucu denenmedi.

---

# Test ve Kalite Güvence Raporu — 11 Aralık 2026 (Erişilebilirlik paneli)

## Erişilebilirlik paneli

- Birim (`src/test/accessibilitySettings.test.tsx`, 14 test): eski kayıt göçü ve bozuk değerler, `accessibility` nesnesinin kaydı ve paneldeki seçimin kaydedilip uygulanması, Enter/Boşluk/E kuralları (düğme, input, select ve diyalog odağında tetiklememe), hız çarpanı (TTS `rate`, kayıtlı seste `playbackRate` + `preservesPitch`), sakin modun işletim sistemi ayarına göre önceliği.
- E2E (`e2e/erisilebilirlik_paneli.spec.ts`, 5 test): paneli klavyeyle açma/kapama ve odak dönüşü, "Çok büyük" yazının uygulanması ve yeniden yüklemede kalması, sakin mod (canvas motoru da görür, yeniden yüklemede kalır), Enter ile kapıdan giriş (odak düğmedeyken tetiklememe), 412×915'te alt sayfa ve yön tuşları anahtarı.
- Build farkı (main 5938d94'e göre): ilk yüklemede index.html'in çektiği JS/CSS 549.405 → 567.250 bayt (+17,8 KB; gzip +5,8 KB). Tüm JS/CSS +19,5 KB (gzip +6,2 KB). Lexend (18,9 KB) varsayılan açılışta indirilmez; Playwright'ta istek sayısı ayar açılmadan önce 0, açılınca 1.
- `npm run typecheck` geçti; `npx vitest run` 37 dosyada 411/411; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti; `npx playwright test --project=chromium --workers=2` 68/68 geçti. Mobil Chrome projesi, gerçek akıllı tahta, Pardus ve ekran okuyucu denenmedi.

---

# Test ve Kalite Güvence Raporu — 11 Aralık 2026 (Gözlemevi yükleme hızı)

## Gözlemevi yükleme hızı

Ölçüm: Playwright Chromium, CPU 4× yavaşlatma, `vite build` çıktısı `vercel.json` kurallarını uygulayan yerel sunucudan (ETag/304, gzip). Profiller: "wifi" (40 ms, 1,25 MB/sn) ve Fast 3G (562,5 ms, 180 KB/sn). Süreler tıklamadan itibaren ms; tek koşu.

**Güneş Sistemi (iframe görünene kadar)**

| Profil / ziyaret | Önce | Sonra | Not |
|---|---|---|---|
| wifi, ilk | 9332 | 8883 | sonra: JS önbellekten (aktarım 0, bitiş 687 → 120) |
| wifi, ikinci | 9574 | 9036 | |
| Fast 3G, ilk | 13430 | 13546 | ön yükleme 3g'de atlanır (JS indirme ~4,2 sn) |
| Fast 3G, ikinci | 9486 | 9207 | sonra: `immutable`, istek yok |

Sürenin ~8,1–9,2 sn'si tek uzun görev (JS çalıştırma + Three.js/WebGL kurulumu). Ön yükleme yalnız indirme süresini kazandırır.

**Ay Gezgini**

| Profil / ziyaret | Boş ekran (önce → sonra) | İlk Ay görüntüsü | Tam doku |
|---|---|---|---|
| wifi, ilk | 464 → 156 | 6287 → 2480 | 5598 → 1846 |
| wifi, ikinci | 440 → 119 | 2479 → 2152 | 1873 → 1515 |
| Fast 3G, ilk | 1104 → 152 | 31618 → **1425** (kademeli önizleme) | 30979 → 30931 |
| Fast 3G, ikinci | 715 → 175 | 4032 → 3100 | 3210 → 2645 |

- Döküm (önce, wifi ilk): yüzey indirme 3275, yükseklik 3863, `texImage2D` toplam 1709 (4096: 1208). Fast 3G ilk: yüzey indirme 24,6 sn. Sonra wifi ilkte tıklamada doku indirilmedi; Fast 3G ikincide 7 günlük önbellek sayesinde aktarım 0.
- Ölçüm ortamı sınırı: bu bilgisayarda (büyük olasılıkla virüs koruması) tarayıcı trafiği sıkıştırılmadan geliyor; Güneş Sistemi JS'si 631 KB aktarıldı (gzip 161 KB). WebP'ler etkilenmez. Gerçek ağda JS indirme süresi daha kısadır.
- Birim testleri (12 yeni): `observatoryWarmup.test.tsx` (saveData/3g ön yüklemeyi engeller, sıra, oturumda tekrar yok, sahneden çıkınca iptal), `moonExplorerLoading.test.tsx` (gösterge görünür, kademeli değiştirme, hata durumu aynı), `moonExplorerFallback.test.tsx` (Suspense yedeği).
- `npm run typecheck` geçti; `npx vitest run` 36 dosyada 397/397; `npx eslint .` 20 hata, 4 uyarı (değişmedi); `npm run build` geçti; `npx playwright test --project=chromium --workers=2` 63/63 geçti. Mobil Chrome projesi ve gerçek Pardus cihazı denenmedi; Vercel üzerindeki başlıklar canlıda doğrulanmadı.

---

# Test ve Kalite Güvence Raporu — 9 Aralık 2026 (e2e triyajı)

## E2E triyajı

- `main` (64752ea) üzerinde tüm `e2e/` (Chromium masaüstü, 18 dosya): 25 geçti, 28 düştü, 3 koşmadı (`audit_stage48` zincirinde). Düzeltmelerden sonra: **56/56 geçti** (`--workers=2`; 4 işçili bir koşu makine takılması yüzünden zaman aşımı gürültüsü verdi, sayılmadı).
- Uygulama koduna dokunulmadı. `npm run typecheck` geçti; `npm run test` 30 dosyada 367/367; `npm run lint` 20 hata, 4 uyarı (değişmedi). Mobil Chrome projesi bu görevde çalıştırılmadı.
- Sınıflar: (a) test eski, (b) gerçek hata, (c) kararsız.

| Spec | Düşen test | Hata / düştüğü adım | Sınıf ve kanıt |
|---|---|---|---|
| `campus` | Aşama 3 | "Büyük Görev: Kervansaray Macerası" görünmedi (akıllı tahta yaklaşma) | (a) `f0ecb74`: E yalnız halkanın içinde çalışır; test `(480,160)`'ta duruyordu, halka ayak hizası `y=160` (öğrenci `y=142`) |
| `stage502_verify` | Aşama 5.0.2 | aynı; sonra "Kampüsten Çık" | (a) `f0ecb74`: akıllı tahta ve `COURTYARD_POINTS.exitGate` halkaları (`(700,860)` kapı halkası) |
| `stage51_tables` | Aşama 5.1 | "Keşfet Masası'na Otur" görünmedi | (a) `f0ecb74`: masa halkaları `CLASSROOM_POINTS` (`y` 342/472) |
| `brand_identity_maintenance` | Senaryo 5, 6 | "Sınıfını Seç / Değiştir" görünmedi | (a) `f0ecb74`: sınıf panosu halkası `(270,160)` |
| `brand_identity_maintenance` | Senaryo 13, 14 | "Yakında Açılacak" görünmedi | (a) `7e8398d` (4 Aralık): cami açıldı. Ayrıca (c): `E` tuşu bazı koşularda kaçtı (grup koşusunda 2 kez düştü, tek başına geçti); düğme tıklamasına çevrilince 3/3 geçti |
| `primary_school_scope_maintenance` | Senaryo 1 & 5 | pano açılmadı; sonra bilgilendirme metni bulunamadı | (a) `f0ecb74` (pano halkası) ve `9c9d07c` (7 Aralık): yalnız 3. sınıf açıkken metin "Devam etmek için açık olan sınıfı seçebilirsin…" |
| `primary_school_scope_maintenance` | Senaryo 2 & 4, 3/13–17 | `sultanhani_square` / Keşfet masası bulunamadı | (a) `f0ecb74`: akıllı tahta ve masa halkaları |
| `grade3_hello_garden`, `grade3_ogren_table`, `grade3_paylas_table`, `grade3_uret_table` | masa akışları | masa istemi / `dialog` görünmedi | (a) `f0ecb74`: masa halkaları |
| `grade3_smartboard_adventure` | 4 test | "Büyük Görev" ve masa istemleri görünmedi | (a) `f0ecb74`; ayrıca sınıfa dönüşte öğrenci `(480,180)`'de belirir (halkanın 18 px altı) |
| `grade3_sultanhani_walkable` | masaüstü/mobil | akıllı tahta istemi | (a) `f0ecb74`; (c) `ArrowUp` bırakma gecikmesi (~16 px) halka payından büyük, öğrenci halkanın dışında kalıyor |
| `audit_stage48` | Senaryo D & E (3 test koşmadı) | "Büyük Görev" ve sınıf çıkışı | (a) `f0ecb74`: akıllı tahta ve `CLASSROOM_POINTS.exit` halkaları |
| `marine_biologist` | 2 test | 30 sn zaman aşımı ("Gözlüğü Tak") | (a) `0d1f83d` (9 Aralık): `DISCOVERY_PEDESTAL_APPROACH` `y` 516 → 494; test sabit `516` kullanıyordu |
| `mosque` | 6 test | `page.evaluate` "distanceTo" serileştirilemedi | (a) `f0ecb74`: `MOSQUE_DOORS.*` artık `distanceTo` işlevi taşıyor; test nesnenin tamamını geçiriyordu |
| `mosque` | avludan harime… | `harim-avlu-cikis` görünmedi | (a) `f0ecb74`: çıkış halkası `(585,768)`; eski iniş noktası halkanın yaklaşık 2 px üstünde kalıyor |
| `production_rooms` | 2 test | "Gir [E]" ve "Etkinlik seç" | (a) `f0ecb74` (`HALL_DOORS` halkaları) ve `e5a3909` (4 Aralık): Etkinlik Masası seçici açmaz, Kesirleri Kodluyorum'u doğrudan açar |

- (b) Gerçek hata olarak sınıflanan test yok. Gözlem (düzeltilmedi, ürün kararı gerekir): sınıfta `ArrowUp` basılı tutulunca öğrenci ön duvarda `y ≈ 125`'te durur; akıllı tahta halkasının içi `y` 133–151 olduğundan klavyeyle yukarı yürüyen öğrenci halkanın 8 px üstünde kalır ve "Büyük Görev" istemi yalnızca geçerken kısa süre görünür. Yeniden üretme: sınıfa gir, `ArrowUp`'ı bırakmadan tahtaya yürü, öğrenci durduktan sonra istem görünmez; tıklayarak yürümek veya kısa `ArrowDown` istemi getirir.
- Atölye iframe testi `page.route` ile dış site yanıtı taklit edilerek çalışır; gerçek `kesirleri-kodluyorum.vercel.app` bu görevde denenmedi.

---

# Test ve Kalite Güvence Raporu — 9 Aralık 2026 (Kullanılmayan görsellerin silinmesi)

## Kullanılmayan görsellerin silinmesi

- Silinen: 26 dosya, 28.878.223 bayt (28,88 MB). `public/`: 59.133.407 → 30.255.270 bayt. `dist/` (`npm run build`): 61.190.397 → 32.312.260 bayt (−28,88 MB).
- Referansı çıktığı için atlanan dosya yok.
- `npm run typecheck` ve `npm run build` geçti; `npm run test` 30 dosyada 367/367; `npm run lint` 20 hata, 4 uyarı (değişmedi).
- `vite preview` ile Chromium 1280×720: kampüs avlusu, Kızıl Minareli Cami avlusu, Hayalden Gerçeğe sınıfı, Keşif ve Üretim salonu ve Samanyolu etkinliği açıldı; 4xx isteği ve sayfa hatası yok, Samanyolu önbellek anahtarı yalnızca `samanyolu-standalone-v3`; ekranlar silmeden öncekiyle aynı görünüyor.
- Bu görevde Playwright senaryoları yeniden çalıştırılmadı (önceki kayıttaki 9 başarısız senaryo bu dalda incelenmedi); mobil görünüm ve gerçek cihaz denenmedi.
- Aşağıdaki tarihî kayıtlarda (`TEST_RAPORU.md`, eski test hata metinleri) dosya adları olduğu gibi bırakıldı.

---

# Test ve Kalite Güvence Raporu — 9 Aralık 2026 (Görsel optimizasyonu)

## Görsel optimizasyonu

| Dosya | Eski KB | Yeni KB | Not |
|---|---|---|---|
| `public/samanyolu/ed.png` → `ed.webp` | 7.091 | 702 | 2752×1417, kalite 85; PSNR 39,4 dB |
| `public/assets/walkable/career-portraits.png` → `.webp` | 2.668 | 270 | 1448×1086, kalite 82; PSNR 35,2 dB |
| `building_english_inscribed.png` | 1.136 | silindi | `building_english.png` ile aynı özet değeri |
| `building_discovery_inscribed.png` | 929 | silindi | `building_discovery.png` ile aynı özet değeri |

- `public/`: 69.984.634 → 59.133.407 bayt. `dist/` (`npm run build`): 72.041.623 → 61.190.397 bayt (yaklaşık −10,85 MB).
- `npm run typecheck` geçti; `npm run test` 30 dosyada 367/367; `npm run build` geçti. `npm run lint`: 20 hata, 4 uyarı (değişmedi).
- Gerçek tarayıcı (`vite preview`, Chromium 1280×720): kampüs avlusu, Kızıl Minareli Cami avlusu, Hayalden Gerçeğe sınıfı (portre atlası WebP olarak çiziliyor), Keşif ve Üretim salonu ve Samanyolu etkinliği açıldı; gözle görünür bozulma yok, 4xx isteği ve sayfa hatası yok, Samanyolu önbellek anahtarı yalnızca `samanyolu-standalone-v3`.
- Playwright (Chromium) `campus`, `mosque`, `marine_biologist`, `agricultural_engineer`: 12 geçti, 9 düştü (campus 1, marine_biologist 2, mosque 6). Aynı 9 test değişiklikler geri alınmış hâlde de düştü; yalnız bu dalda düşen test yok. Nedenleri incelenmedi.
- Mobil Chrome projesi, Pardus akıllı tahta ve gerçek cihazda hız ölçümü yapılmadı.

### Onay bekleyen silmeler (bu kayıt sırasında silinmemişti; sonradan onaylanıp silindi, yukarıdaki kayda bakın)
- Aynı ölçüde `.webp` karşılığı olan ve kodda adıyla geçmeyen 20 PNG/JPG (toplam 22.908 KB; WebP karşılıkları toplam 3.972 KB): `kesif-ve-uretim-merkezi-salon.jpg`, `kizil_minare_camii_v2.png`, `basin-ve-yayin-kulubu.png`, `kampus_yolculugum_gozlem_evi.png`, `classroom_bookshelf.png`, `building_english.png`, `building_library.png`, `tree_shade.png`, `classroom_teacher_podium.png`, `plaza_star_fountain.png`, `building_discovery.png`, `classroom_background.png`, `sultanhani_inner_courtyard.jpg`, `classroom_desk_mirrored.png`, `classroom_desk.png`, `discovery-career-room.jpg`, `observatory_classroom_bg.jpg`, `pilot-apron.jpg`, `firefighter-station.jpg` (`public/assets/walkable/`) ve `campus_portal_gate.jpg` (`public/assets/entrance/`).
- Üç `*_original_backup` dosyası (`building_english`, `building_discovery`, `campus_portal_gate`; yaklaşık 3,1 MB): hiçbir dosyayla birebir aynı değil, bu yüzden silinmedi.
- Yalnız belgelerde adı geçen: `pavilion_journey.png`, `kiosk_missions.png`, `student_turnaround_4views.png` (toplam yaklaşık 2,9 MB).
- Atlaslar (`character_*_atlas.png`, `*-atlas.png`, `npc_tourist_atlas.png`) kurala göre değiştirilmedi.

---

# Test ve Kalite Güvence Raporu — 9 Aralık 2026 (CI ve iframe)

## CI ve iframe ölçümü

- Ölçüm `main` üzerinde, değişiklikten önce yapıldı. `npm run typecheck`: geçti. `npm run test`: 30 dosyada 367/367 geçti. `npm run build`: geçti.
- `npm run lint`: başarısız, 20 hata ve 4 uyarı (24 sorun). Hatalar bu görevde düzeltilmedi.
- Değişiklikten sonra: typecheck geçti, build geçti. `npm run test`: ilk koşuda 366/367; `src/test/productionRooms.test.tsx` içindeki "Etkinlik Masası doğrudan Kesirleri Kodluyorum oyununu iframe ile açar…" testi `not.toHaveAttribute('sandbox')` bekliyordu. Test yeni davranışa uyduruldu (sandbox `allow-scripts`, `allow-same-origin`, `allow-forms` içerir; `referrerpolicy` `no-referrer`; `src`, `title`, `allow` aynı). Düzeltmeden sonra: 30 dosyada 367/367 geçti.
- `e2e/` ve GitHub Actions workflow'ları çalıştırılmadı; workflow'lar yalnızca yazıldı, GitHub'da denenmedi.
- Dış sitelere ağ erişimi denenmedi; sandbox kısıtıyla `kesirleri-kodluyorum.vercel.app` etkinliğinin çalışıp çalışmadığı canlıda elle test edilmelidir.

---

# Test ve Kalite Güvence Raporu — 9 Aralık 2026 (Avlu camisi ve VR sınıfı)

## Avlu camisi ve VR sınıfı

- `npm run typecheck` ve `npm run build` başarılı. `npm test`: 30 dosyada 367/367. `npx eslint .`: 20 hata, 4 uyarı (önceki sayıyla aynı).
- Chromium: `agricultural_engineer.spec.ts` 4/4; `mosque.spec.ts` 4 geçti, 6 düştü. Aynı `mosque.spec.ts` bu değişiklikler olmadan (9348673) 10/10 düştü.
- Diğer `e2e/` senaryoları ve gerçek cihaz denemesi yapılmadı.

---

# Test ve Kalite Güvence Raporu — 8 Aralık 2026 (Ziraat Mühendisi)

## Ziraat Mühendisi toprak nemi

- `src/test/agriculturalEngineer.test.tsx` (19 test): üç ölçümden sonra sorunun açılması, Parsel 1 ile sulama, Parsel 2/3 ile sorunun yinelenmesi, ölçerlerin dikili kalması, açılışta mühendisin ölçeri elinde tutması, mühendisin yürüyüşte engele girmemesi ve öğrenciden uzak durması, ses dosyası/efekt çağrıları, kadın ses seçimi.
- `e2e/agricultural_engineer.spec.ts`: Chromium masaüstü ve Pixel 5 emülasyonunda **8/8 geçti** (yalnız klavyeyle baştan sona, halkaya tıklayarak yürüme ve çıkış, 667×375'te kapanış, 390 px + azaltılmış hareket). Geliştirme sunucusu 3017 portunda geçici ayarla açıldı.
- `npm run typecheck` ve `npm run build` başarılı. `npm test`: 29 dosyada 361/361. `npx eslint .`: 20 hata, 4 uyarı; görev öncesiyle aynı sayı.
- Tüm `e2e/` takımı: bu dalda 42 geçti, 60 düştü, 6 çalışmadı. `main` (6b303f9) kopyasında aynı 60 test düştü; yalnız bu dalda düşen test yok. Bu 60 hata bu görevde incelenmedi.
- Ekran görüntüsü kontrolü: 1920×1080, 1280×720, 390×844, 844×390, 667×375; görseller engellendiğinde yer tutucular.
- Seslerin uygulamada çaldığı Chromium'da doğrulandı (ilk iki replik dosyadan, tarayıcı sesi devreye girmedi). Seslerin telaffuz ve tonu insan kulağıyla denetlenmedi.
- Fiziksel telefon, akıllı tahta, Pardus/ETAP, Safari, Firefox, tarayıcı yedek sesi, efektlerin duyulması ve ekran okuyucu denenmedi.

---

# Test ve Kalite Güvence Raporu — 8 Aralık 2026

## Deniz Biyoloğu — Kayalık Kıyının Canlı Haritası

8 Aralık 2026.

- `src/test/marineBiologist.test.tsx` (6 test): `CAREER_LIST` indeks 11 bağlantısı ve 9 canlıda `kaynakDogrulandi: false`, fotoğraf yakalama koşulu (≥%60 canlı kapsamı ve ≥1,6× yakınlaştırma), kart eşleştirme ve "yanlış" dili olmadan özellik ipucu, harita bölge eşleştirme ve yumuşak parıltı, tekrar fotoğraf karşılaştırması (`Yenisini kaydet` / `Eskisini koru`), haritanın yalnız 3 alanda en az birer kayıt olunca açılması, sesli/sessiz açılış ve karakter adıyla harita başlığı doğrulandı (**6 / 6 geçti**).
- `npm run test`: **29 dosya, 348 / 348 test geçti**.
- `npm run typecheck`: geçti (**0 hata**).
- `npx eslint` (eklenen ve değiştirilen 12 dosya): **0 hata**, 1 önceden mevcut uyarı (`WalkableCampusView.tsx:2775`).
- `npm run build`: geçti (**2,42 sn**; `MarineBiologistExperience` ayrı tembel parça: `27,90 kB`, gzip `8,65 kB`).
- Canlı Chromium doğrulaması (`1280×720` masaüstü ve `390×844` mobil, `0` konsol hatası, `0` başarısız ağ isteği): kampüs kapısından Ece seçimi → Hayalden Gerçeğe VR sınıfı → Deniz Biyoloğu → Araştırma Teknesi → kabinde deniz biyoloğunun (`biyolog.webp`) öğrencinin yanında ayakta durarak açılış konuşmasını yapması ve öğrencinin ekran kontrol masasına yürümesi → `"Ekranı Aç"` düğmesiyle monitörün açılması → klavye (`ArrowRight`, `ArrowLeft`, `ArrowDown`, `+`, `Space`, `Enter`) ve fare ile 3 gözlem alanında fotoğraf çekme, kart tanıma, "yanlış" dili olmadan tekrar deneme, haritaya yerleştirme, `Ece'nin Kıyı Gözlem Haritası` otomatik açılışı, işaretçi ayrıntısı, `"Masaya dön"` ve `"Kampüse dön"` akışları ile `390×844` mobil ekran düzeni (ekran görüntüsüyle kesilme/taşma olmadığı görülerek) doğrulandı.
- Notlar ve denenmeyenler: `docs/referanslar/cami/CAMI_KURALLARI.md` depoda bulunmadığından yönergedeki ve `AGENTS.md`/`GEMINI.md` içindeki kurallar uygulandı; fiziksel Pardus akıllı tahta, fiziksel telefon, Safari/Firefox ve gerçek ses çıkışı donanımda denenmedi; 9 canlı metni öğretmen doğrulaması bekliyor (`kaynakDogrulandi: false`).

## Yazılım Mühendisi — Kampüs robotunu programla

8 Aralık 2026.

- `src/test/softwareEngineer.test.tsx` (8 test): saf simülasyon (`runRobotProgram` — 6 komutluk en kısa çözüm, düz ileri bank durağı, ızgara kenarı, dizi sonu, birden fazla geçerli çözüm ve `CAREER_LIST` 9. sıra kaydı) ile `SoftwareEngineerExperience` bileşen testi (açılış seslendirmesi açık/kapalı, komut ekleme/değiştirme, bank açıklaması ve durulan komut işareti, hedef tesliminde komut dizisi ile parlayan yol izinin birlikte ekranda kalması, `aria-live` bildirimleri ve yeniden deneme).
- İlgili meslek testleri (`softwareEngineer`, `discoveryCareerPart1`, `discoveryCareerPart2`, `discoveryCareerPart3`, `discoveryVrClassroom`, `firefighterStage1`, `firefighterStage2`, `gobeklitepeArchaeologist`): **8 dosya, 63 / 63 test geçti**.
- `npm run typecheck`: geçti (0 hata). `npm run build`: geçti (4,36 sn).
- `npx eslint` (eklenen ve değiştirilen 9 dosya): 0 hata, 1 önceden mevcut uyarı (`WalkableCampusView.tsx:2730`).
- Perspektifli zemin ve dik figürler doğrulaması: `src/test/courtyardPerspective.test.ts` (**4 / 4 geçti** — 4 köşe eşleşmesi, derinlikle monoton hücre ölçeği, bitişik hücre sürekliliği ve 16:9 / 390 px levha sınırı), `src/test/softwareEngineer.test.tsx` dokunulmadan (**8 / 8 geçti**), `npm run typecheck` **0 hata**, `npx eslint` (eklenen ve değiştirilen 6 dosya) **0 hata, 0 uyarı**, `npm run build` **1,67 sn**.
- Canlı Chromium (Playwright) ekran doğrulaması (`1280×720` 16:9 akıllı tahta ve `390×844` telefon, `0` konsol hatası): perspektif modunda başlangıç, 6 komutla teslim ve alt paneldeki tüm düğmelerin (`Bir kare ilerle`, `Sağa dön`, `Sola dön`, `Geri al`, `Sıfırla`, `Çalıştır`) eksiksiz görünürlüğü doğrulandı. Fiziksel Pardus akıllı tahta ve fiziksel telefon cihazında denenmedi.

## Bilim İnsanı gölge deneyi

8 Aralık 2026.

- `scienceExperiment.test.tsx` (9 test): durak genişlikleri 3, 4, 5, 6; lamba yaklaşınca gölgenin küçülmemesi; ±0,5 kare tolerans; sonuç cümlesi; tahminin kilitlenmesi; sesli/sessiz açılış; tahmin tutmasa da tamamlanma.
- `npm run typecheck` ve `npm run build` başarılı. `npm test`: 26 dosyada 329/329. `npx eslint .`: önceden bulunan 20 hata ve 4 uyarı; yeni dosyalarda bulgu yok.
- Chromium (geliştirme sunucusu), kampüs girişinden: fare, dokunma emülasyonu ve yalnız klavye ile deneyin tamamlanması, gözlüğü çıkarınca sınıfa dönüş ve karakterin yürümesi; konsol hatası ve uyarısı yok. Ekranlar: 1920×1080, 1366×768, 390×780, 360×640, 780×390, 667×375, 932×430, 1280×800.
- Telefonda sonuç düğmeleri için aşağı kaydırmak gerekiyor.
- Görsel yenilemeden sonra: bilim insanı testleri 10/10 (yaklaşma yönlendirmesi için bir test eklendi), `npm test` 330/330, `typecheck` ve `build` başarılı, `eslint` aynı 20 hata ve 4 uyarı. Chromium'da aynı ekran boyutlarında akış yeniden doğrulandı; görseller engellendiğinde kodla çizilen görünümle ölçüm ve lamba çalıştı.
- Fiziksel telefon, akıllı tahta, Pardus/ETAP, Safari, Firefox, gerçek ses çıkışı ve ekran okuyucu denenmedi. Playwright `e2e/` senaryoları çalıştırılmadı.

## Güneş Sistemi Kâşifi

7 Aralık 2026.

- Etkinlik soldaki girintiye taşındı ve `origin/main` (Gökyüzünün Ressamı) dala alındı. Sonrasında `typecheck` ve `build` başarılı, `npm run test` 320/320, `npx eslint .` aynı 20 hata ve 4 uyarı. Chromium'da girintide tıklayarak ve klavyeyle halkaya ulaşma, E ile açılış, Esc ve "Kampüse Dön" ile aynı konumda dönüş, kürsünün eski bilgi kartı, diğer üç noktanın açılışı ve 390×780 / 1024×700 dokunmatik emülasyonu doğrulandı; konsol hatası yok (yalnız iframe sandbox uyarısı). Aşağıdaki ilk maddeler kürsüye bağlı önceki sürüme aittir.
- `npm run typecheck` ve `npm run build` başarılı. `npm run lint`: önceden bulunan 20 hata ve 4 uyarı. `npx vitest run`: 25 dosyada 320/320. İki ara çalıştırmada (arka planda ikinci bir geliştirme sunucusu açıkken) `firefighterStage2` ve `campus` testlerinde zaman aşımı kaynaklı 4–5 başarısızlık görüldü; sunucu kapatılınca tüm paket geçti.
- Tarayıcı (Chromium, geliştirme sunucusu): halkanın yalnız kürsü önünde etkin olması, gecikmeli iframe yüklemesi, iframe nitelikleri, iç pencere/kart açıkken Esc, Esc ve "Kampüse Dön" ile kapanış, iframe'in boşaltılması, aynı konumda dönüş, katman açıkken hareketin durması, yükleme hatası ve yeniden deneme, 390×780 ve 1024×700 dokunmatik emülasyonu doğrulandı. Soldaki girinti "Yakında" olarak açıldı.
- Pardus/ETAP cihazı, fiziksel mobil cihaz ve Vercel yayını denenmedi. Playwright `e2e/` senaryoları çalıştırılmadı.

## Samanyolu’nda Yolculuk: Evimizin Galaktik Adresi

7 Aralık 2026.

- `npm run typecheck` ve `npm run build` başarılı. `npm test`: 25 dosyada 320/320. `npx eslint .`: önceden bulunan 20 hata ve 4 uyarı.
- Chromium (geliştirme sunucusu), kampüs girişinden: sınıfa geçiş, “Galaksiler ve Uzay” ile açılış, tekerlek/düğme/klavye/iki parmak yakınlaştırmanın çözünürlük sınırında durması (oran 1,0000), imleç ve parmak ortasındaki ayrıntının yerinde kalması, sürükleme, yedi işaretin konumunu koruması (sapma < 1 piksel), kartlar, “Bütünü gör”, pencere boyutu, ekran döndürme ve tam ekran, Dünya–Ay sorusu, galaktik adres (ipucu ve geri alma), sınıfa dönüş, karakter kontrolü ve diğer gözlemevi noktaları doğrulandı.
- Ekran emülasyonu: 1400×900, 1920×1080, 820×1180 (dpr 2), 390×780 (dpr 3), 780×390.
- Üretim derlemesi önizlemesinde görsel ve sayfa yükleme hatası, yavaş görsel, çevrimdışı yeniden açılış ve harici istek olmaması doğrulandı.
- Fiziksel tablet/telefon, akıllı tahta, Pardus/ETAP, Safari, Firefox, ekran okuyucu ve Vercel yayını denenmedi. Playwright `e2e/` senaryoları çalıştırılmadı.

## Tek tip etkileşim halkası

7 Aralık 2026.

- `interactionRings.test.tsx` (18 test): halkaların üzerine basılabilmesi, üst üste binmemesi, avlu kapı oranı ve etkileşim sınırı.
- `npx vitest run`: 25 dosya, 320/320 geçti. `tsc --noEmit` ve `npm run build` geçti.
- `npm run lint`: 20 hata, 4 uyarı (değişiklik öncesiyle aynı sayı).
- Tarayıcıda (1400×960) avlu, salon, üç kulüp odası, cami avlusu, harim, gözlemevi, Hayalden Gerçeğe, İngilizce sınıfı gezildi; her halkada E içeride etkin, yanlarda kapalı. Doktor, veteriner, itfaiye, Ay ve Sultanhanı meydanında görünen halkalar da denendi; konsol uyarısı yok.
- Tarayıcıda denenmeyenler: Göbeklitepe durak halkaları, Sultanhanı iç avlu, Ay modülü ve stetoskop halkaları. Playwright `e2e/` senaryoları çalıştırılmadı. Telefon, tablet ve Pardus akıllı tahtada denenmedi.

## “Yakında” sınıflar ve avlu giriş halkaları

7 Aralık 2026.

- `gradeSoonAndDoorRings.test.tsx` (7 test): kapalı sınıf kartları, kayıtlı 4. sınıfın korunması, halka etkileşim sınırları.
- 2. ve 4. sınıf içeriğini sınayan eski testler bu sınıfları geçici olarak açarak (`src/test/allGrades.ts`) geçiyor.
- `npx vitest run`: 24 dosya, 307/307 geçti. `npm run typecheck` ve `npm run build` geçti.
- `npm run lint`: değiştirilen dosyalar dışında 20 hata, 4 uyarı. Değiştirilen dosyalar geçti.
- Tarayıcıda (1400×960) avlu görüntüsü alındı; cami ve İngilizce kapısında E halka içinde çıktı, dışında çıkmadı; konsol uyarısı yok. Diğer iki kapı yalnız birim testle sınandı. Tablet, telefon ve akıllı tahtada denenmedi.

## Akıllı tahta sesleri ve Türkçe telaffuz

7 Aralık 2026.

- `smartBoardSpeech.test.tsx` (8 test): ses kapalı, İngilizce ses seçimi ve yokluğu, kuyruk sırası, “Dinle” vurgusu, 1,5 sn tebrik, bitiş ekranı ve tamamlama kaydı. `speechSynthesis` taklit edildi.
- `turkishSpeechText.test.ts` (9 test): kesme işareti, sözlük, İngilizce parçanın değişmemesi, doğal ses seçimi.
- `npx vitest run`: 23 dosya, 300/300 geçti.
- `npm run typecheck` ve `npm run build`: geçti.
- `npm run lint`: 20 hata, 4 uyarı (değiştirilen dosyalar dışında). Değiştirilen dosyalara özel lint geçti.
- Playwright çalıştırılmadı. Gerçek cihazda ses dinlenmedi, görsel denetim yapılmadı.

## Kızıl Minareli Cami · Ö1–Ö5

- **`npm run typecheck` ve `npm run build`** geçti. İki komut da 0 çıkış koduyla tamamlandı.
- **`npm run test`** geçti. 19 dosyada 267 testin tamamı geçti. Cami testleri durak başına üç etkinlik adımı sınırını, hazır kart sayısını ve seçimi geri almayı, hikâyeyi yeniden dinlemeyi, Kısa Soru ve Birlikte Tekrar akışını, ayrıca her halkanın değer rengini ve yazısını denetliyor. [Durak testleri](../src/test/mosque.test.tsx) · [Öğretim testleri](../src/test/mosqueTeaching.test.tsx)
- **`npm run test:e2e -- e2e/mosque.spec.ts --workers=2`** geçti. Masaüstü Chromium ve Pixel 5 emülasyonunda 10'ar senaryo, toplam 20 test geçti. On bir durağın giriş ve çıkışı, serbest yazı alanının bulunmaması, mihrap hedefleri ve pasif Kâbe düğmesi, üç minare mesafesi, kitabe kartları ve puansız, kilitsiz harita akışı doğrulandı. Harita kontrolü sıra değiştirmeyi ve kapanışta konum ile yerel kayıtların korunmasını da kapsıyor. [Playwright senaryoları](../e2e/mosque.spec.ts)
- Anlatım kontrolünde `speechSynthesis` taklit edildi. Türkçe sesin seçildiği, cümlelerin sıralı iletildiği, panel kapanınca kuyruğun iptal edildiği ve eski bitiş olayının yeni konuşma başlatmadığı doğrulandı. Denetimli tarayıcı saatiyle harim sayacı boyunca yeni konuşma başlamadığı ve bitiş davetinin sayaçtan sonra okunduğu görüldü. Fiziksel hoparlör çıkışı ölçülmedi.
- **`npm run lint`** değiştirilmeyen uygulama dosyalarında 20 hata ve 2 uyarı bildirdi. Bunlar Ay, Dünya ve Güneş görünümleri, Pilot ve Veteriner kancaları, yürünebilir sahne ile kürsü ve ortak harim bileşenlerindeki mevcut bulgulardır. **`npx --no-install eslint e2e/mosque.spec.ts src/test/mosque.test.tsx src/test/mosqueTeaching.test.tsx`** 0 hata ve 0 uyarıyla geçti.

---

# Test ve Kalite Güvence Raporu — 4 Aralık 2026

## Kızıl Minareli Cami · Adım 1–4

- **`npm run typecheck` ve `npm run build`** geçti. Her iki komutun çıkış kodu 0.
- **`npm run test`** geçti. 18 dosyada 262 testin tamamı geçti. Cami dosyası, avlu ve harimde Canvas'a çizilen halkaların merkez ve yarıçapını, iki şadırvan noktasının ortak durak kimliğini ve eşik panelinin son adımda açık kalmasını denetliyor. [Vitest dosyası](../src/test/mosque.test.tsx)
- **`npm run lint`** 19 hata ve 1 uyarıyla kapandı. Genel bulgular Ay, Dünya ve Güneş görünümleri, Pilot ve Veteriner deneyimlerinin Hook kullanımı ve yürünebilir sahnedeki mevcut bağımlılık uyarısı. Güncellenen iki test dosyasına özel lint kontrolü 0 hata ve 0 uyarıyla geçti.
- **`npm run test:e2e -- e2e/mosque.spec.ts --workers=2`** geçti. 6 senaryo masaüstü Chromium’da ve 6 senaryo Pixel 5 emülasyonunda geçti. Kapılarda E ve dokunma, harimin görünen basamağından dönüş, iki musluğun kapatılması, güney görevi ve pasif Kâbe düğmesi ile avlu ve harim arasındaki ses tercihi doğrulandı. Ses düğmesi testi arayüz durumunu doğruluyor. Fiziksel hoparlör çıkışı ölçülmedi. [Playwright dosyası](../e2e/mosque.spec.ts)
- İlk turda eşik paneli şadırvanın mesafe sınırı uygulanınca kapanıyordu. Taç kapıya kendi mesafe sınırı geri verildi. Bir mobil senaryoda yeni sahnenin etiketi değiştikten sonra hareket komutu eski motora gidebiliyordu. Giriş yardımcıları artık yeni sahnenin başlangıç konumunu bekliyor.
- Şadırvanın sağından Revak’a tek hedef verilen hareket iki tarayıcı profilinde de sona ulaşmadı. 11 duraklık senaryo bu bölümde mevcut açık zemindeki iki ara noktayı kullanıyor.

---

## Geziyi Planla · Rota Aksaray

- **Canlı HTTP başlıkları.** `curl -sI` ile Rota Aksaray ve kampüs yayın adresleri `200 OK` döndürdü. Rota Aksaray yanıtı `Content-Security-Policy: frame-ancestors 'self' http://localhost:* https://dijital-kamp-s.vercel.app` içeriyor. `X-Frame-Options` başlığı yok.
- **Canlı tarayıcı.** Kampüsün yerel üretim derlemesi üzerinden masaüstü Chromium (1366 × 900) ve mobil emülasyonda (390 × 844) kulübe girildi, “Geziyi Planla” masasından gerçek Rota Aksaray açıldı, sihirbazda Aksaray Müzesi başlangıç noktası seçildi ve kulübe dönüldü. Çerçeve isteği masa seçilince gönderildi ve `Referer` içermedi.
- **Hedefli Playwright.** Ayrı masa kipleri, planlama çerçevesinin açılması ve iki geri dönüş yolu masaüstü ve mobil Chromium’da toplam 2/2 geçti. Bu senaryoda dış uygulama yanıtı sabit test verisiyle karşılandı. [Gezi masaları senaryosu](../e2e/production_rooms.spec.ts)
- **Proje kontrolleri.** `npm run typecheck` ve `npm run build` geçti. `npm run test` kapsamında 17 dosyada 244 test geçti. Genel `npm run lint` 19 hata ve 1 uyarı ile kapandı. Değiştirilen kod ve test dosyalarının lint kontrolü 0 hata ve 0 uyarıyla geçti.

---

# Test ve Kalite Güvence Raporu — 4 Aralık 2026

## Kızıl Minareli Cami · Adım 7b

- **`npm run typecheck`** geçti. Çıkış kodu 0.
- **`npm run test`** geçti. 18 dosyada 258 testin tamamı geçti. Yeni cami dosyasındaki 14 test, 11 benzersiz kimliği, durak ve kapı yarıçaplarının ayrımını, karakterin ayak hizasına göre yürünebilir yaklaşma noktalarını, üç nokta sınırını ve revak sayımını denetliyor. Sütun hedefi, testte sütun sayısı değiştirilerek de doğrulandı. [Vitest dosyası](../src/test/mosque.test.tsx)
- **`npm run test:e2e -- e2e/mosque.spec.ts --workers=2`** geçti. 3 senaryo masaüstü Chromium’da, 3 senaryo Pixel 5 emülasyonunda geçti. Normal kampüs girişinden camiye gidildi, harime geçildi ve aynı kapılardan dönüldü. 11 etkinlik ayrı ayrı açılıp kapatıldı ve karakterin konumu kapanışta korundu. Minare ve harim dinleme akışlarında puan veya ödül rozeti görünmedi, tarayıcının mikrofon API’leri çağrılmadı ve yerel kayıtlar değişmedi. Bu adımda Playwright’ın cami senaryoları çalıştırıldı. [Playwright dosyası](../e2e/mosque.spec.ts)
- **`npm run build`** geçti. Çıkış kodu 0.
- **`npm run lint`** mevcut 21 hata ve 3 uyarıyla kapandı. Önceki rapordaki 19 hata ve 3 uyarıya ek olarak, çalışma başlamadan önce [avlu etkinliklerinde](../src/features/walkable/components/MosqueCourtyardActivities.tsx#L56) `react-hooks/immutability`, [minber etkinliğinde](../src/features/walkable/components/MosqueHallActivities.tsx#L257) `react-hooks/purity` bulundu. İki yeni test dosyasına özel lint kontrolü 0 hata ve 0 uyarıyla geçti.

Yerel `main`, test ve belgeleri güncelleyen üç yayımlanmış commit’e ileri sarıldı. Uygulama dosyaları ve cami görselleri önceki çalışmadan yerel çalışma ağacında bulunuyor. Yeni cami testleri bu dosyaları gerektiriyor.

---

# Test ve Kalite Güvence Raporu — 3 Aralık 2026

## Sultanhanı tanışma senaryosu

`b728841` ile getirilen hazır cevap akışı onaylandı. [Playwright senaryosu](../e2e/grade3_smartboard_adventure.spec.ts#L314) artık öğrenci için üç tanışma seçeneğinin görünmesini, “My name is Gezgin. What's your name?” seçimini, Alex’in “My name is Alex. Nice to meet you!” yanıtını ve ardından “Nice to meet you, too!” seçimini doğruluyor. İlk iç avlu diyalogları tamamlanınca mevcut yürüme, keşif, meydana dönüş ve yeniden giriş kontrolleri devam ediyor. Önceki raporda eksik adım olarak yazılan serbest tanışma beklentisi, onaylı akışa göre güncellendi.

- Hedefli Playwright tekrarı üç turda masaüstü Chromium 3/3, mobil Chromium 3/3. Toplam 6/6 geçti.
- Tam Playwright paketi 80/80 geçti. Önceki sonuç 78/80’di.
- `npm run typecheck` ve `npm run build` geçti. Vitest 244/244 geçti.
- `npm run lint` önceki 19 hata ve 3 uyarıyı bildirdi. Güncellenen senaryo dosyasında 0 hata, 0 uyarı.
- Üret etkinliğinde `CampusProviders` durumunun başka bileşenin çizimi sırasında güncellenmesine ilişkin React uyarısı yeniden görüldü. Üret senaryosu geçti. [İlgili kaynak](../src/features/missions/Grade3UretStationView.tsx#L364)

---

# Test ve Kalite Güvence Raporu — 1–2 Aralık 2026

Kontrol edilen başlangıç sürümü `main` dalındaki `f73527a`. Bu çalışma Vitest ve Playwright testleri, test yardımcıları ve iki durum belgesini kapsar.

## 1. Çalıştırılan kontroller

| Komut | Başlangıç | Son kontrol |
| --- | --- | --- |
| `npm run typecheck` | Geçti | Geçti |
| `npm run lint` | 19 hata, 3 uyarı | 19 hata, 3 uyarı |
| `npm run test` | 239 test: 213 geçti, 26 başarısız | 244 test: 244 geçti, 0 başarısız |
| `npm run test:e2e` | 76 senaryo: 4 geçti, 62 başarısız, 10 çalışmadı | Tam tur: 80 senaryo, 77 geçti, 3 başarısız, 0 çalışmadı. Hedefli tekrar: 2/2 geçti. Güncel sonuç: 78/80 geçti, 2 başarısız. |
| `npm run build` | Geçti | Geçti |

Playwright masaüstü Chromium ve mobil Chromium emülasyonunda çalıştırıldı. Başlangıçta ilk denetim senaryosu kesilince seri grubun kalan beş senaryosu, her iki projede de, yürütülmedi. Tarayıcı çıktıları `test-results/` altında tutulur. Gerçek telefonda ve gerçek hoparlör çıkışıyla kontrol yapılmadı.

## 2. Test değişiklikleri

| Dosya | Senaryo | Sınıf | Düzenleme |
| --- | --- | --- | --- |
| `src/test/brandIdentityMaintenance.test.tsx` | 2–5: ad, kitabe, alan kimliği ve giriş | A | Yeni adı, iki satırı, aynı teknik kimliği ve WebP giriş görselini doğrular. |
| `src/test/campus.test.tsx` | Kapı ve tek giriş akışı | A/B | İlk girişte atlama düğmesinin olmadığını, yeniden girişte sinematik atlama davranışını ve sekiz karakter arasından kaydedilen seçimi denetler. |
| `src/test/discoveryCareerPart1.test.tsx` | 1–4: meslekler, VR gözlüğü, Ay geçiş ve dönüşü | A/B | On iki meslek, ön zemindeki etkileşim noktası ve histerezis kullanılır. Sınıfın görsel grubu ve çizicisi testte hazırlanır. |
| `src/test/discoveryCareerPart2.test.tsx` | Gözlüğü çıkarıp sınıfa dönme | B | Dönüş çizicisinin yüklenmesi beklenir. Sahne ve dönüş konumu denetlenir. |
| `src/test/discoveryVrClassroom.test.tsx` | 1, 3, 4: kapı efekti, çarpışma, çift giriş ve dönüş | A/B | WebP yolu, kitabe kırpması, güncel sehpa ve kapı önü kullanılır. Önbellek jsdom görselleriyle hazırlanır. |
| `src/test/firefighterStage1.test.tsx` | İtfaiyeci seçimi ve iki VR girişi | B | İlgili çizici hazırlanır, meslek normal yaklaşma etkileşimiyle seçilir. |
| `src/test/primaryScopeMaintenance.test.tsx` | Üst çubuk ve sınıf seçimi | A | Üst çubukta sınıf seçiminin gizli olduğunu doğrular. Sınıf içi fiziksel pano kapsamı korunur. |
| `src/test/studentProfilesMaintenance.test.tsx` | Üst çubuk ve profil oluşturma | A | Profil değiştirme erişilebilir adı, “Profil Seç” ve sınıf adımı olmadan varsayılan 3. sınıfın kaydı denetlenir. |
| `src/test/sultanhaniNpc.test.tsx` | Öğrenci ve Alex konuşması, ortak ses yedeği | A | Aynı yedek seste 0,85 okuma hızı ve konuşmacıları ayıran farklı ses perdesi doğrulanır. |
| `src/test/walkable.test.tsx` | 33, 34, 37–39, 41, 64 ve yeni kapı/kitabe testleri | A/B | Canvas taklidi gerçek çizim çağrılarını içerir. Sınıf filtresi kapalıyken etkinlik erişimi, kapı geometrisi ve iki satır denetlenir. |
| `src/test/walkableFixtures.ts` | Gruplu görsel yükleme düzeneği | B | jsdom çözemediği görselleri hazır olarak sağlar. Üretim yükleyicisi çalışır. |
| `src/test/productionRooms.test.tsx` | Gezi masaları ve Atölye seçimi | A/B | Gerçek oda yapılandırması ile iki masa adı ve kip, Atölye seçicisi ve Escape denetlenir. |
| `e2e/walkableEntry.ts` | Ortak giriş ve İngilizce kapısı | A/B | Taç kapı, profil, karakter ve motor hazırlığı sırasını takip eder. Kapı önü kaynak geometrisini kullanır. |
| `e2e/audit_stage48.spec.ts` | Altı avlu, sınıf, depolama ve performans senaryosu | A/B | Kapı, tahta ve profil kurtarma akışı güncellendi. Klavye hareketinin gerçekten başlaması beklenir. Ortak ölçüm raporu test çıktı klasörüne yazılır. |
| `e2e/brand_identity_maintenance.spec.ts` | Marka, kapı, kitabe, sınıf ve bina etkileşimleri | A/B | Başlık ve WebP, güncel bina adı, fiziksel sınıf panosu ve açık VR sınıfı doğrulanır. |
| `e2e/campus.spec.ts` | Beş genel kampüs yolculuğu | A/B | Kaldırılan rehberli giriş ve kuşbakışı kısayol yerine yürünebilir avlu kullanılır. Öğrenme ve üretim kontrolleri desteklenen sınıfların metinleriyle çalışır. |
| `e2e/grade3_hello_garden.spec.ts` | Keşfet | A/B | Sınıf seçim adımı kaldırıldı. Dinleme, eşleştirme ve sınıfa dönüş beklentileri korunur. |
| `e2e/grade3_ogren_table.spec.ts` | Öğren | A/B | Giriş ve profil anahtarı güncellendi. Zamanlanmış iki etkinlik ve ilerleme kaydı aynı beklentilerle doğrulanır. |
| `e2e/grade3_uret_table.spec.ts` | Üret | A/B | Giriş ve profil anahtarı güncellendi. Tekrar oynama, tamamlama ve ilerleme beklentileri korunur. |
| `e2e/grade3_paylas_table.spec.ts` | Paylaş | A/B | Giriş ve profil anahtarı güncellendi. Zamanlanmış etkinlikler, sınıfa dönüş ve ilerleme aynı beklentilerle denetlenir. |
| `e2e/grade3_smartboard_adventure.spec.ts` | Tahta, Alex, geri dönüş | A/B | Yeni kapı önü, etkinlik aşamaları ve profil takma adı kullanılır. Öğrencinin kendi adını söyleme beklentisi korunur. |
| `e2e/grade3_sultanhani_walkable.spec.ts` | Sınıftan dış meydana geçiş, hareket ve portal | A/B | Serbest yürüyüş, mevcut tanışma tamamlanıp dış meydana dönüldüğünde ölçülür. Dokunma ve tıklama, kamera yakınlaştırmasını kullanır. Video test çıktısına yazılır. |
| `e2e/primary_school_scope_maintenance.spec.ts` | Pano, arşivlenen sınıflar, rota koruması ve akıllı tahta | A/B | Ortak giriş ve güncel tahta davranışı doğrulanır. Eski verinin korunması ve fiziksel panonun sınırları test edilir. |
| `e2e/stage502_verify.spec.ts` | Kampüse giriş ve çıkış döngüsü | A/B | Önceden zorunlu sınıf seçimi ve eski tahta penceresi, güncel Sultanhanı geçişi ve sınıfa dönüşle değiştirildi. Fiziksel sınıf panosu diğer kapsam testlerinde açıkça denetlenir. |
| `e2e/stage51_tables.spec.ts` | Dört masa ve akıllı tahta | A/B | Tahtaya geçmek için dört masayı bitirme beklentisi kaldırıldı. Masa etkinliklerinin kendi ön koşulları dört masa üzerinden sınanır. |
| `e2e/student_profiles_maintenance.spec.ts` | Oluşturma, profil değiştirme, silme ve kayıt yalıtımı | A/B | Yeni profil adımları, varsayılan sınıf, aktif profil deposu ve silme sonrası açık profil penceresi kullanılır. |
| `e2e/production_rooms.spec.ts` | Gezi ve Atölye normal sahne yolu | A | Salon kapıları, iki Gezi kipi, masadan çıkış, Atölye seçicisi ve koltuktan kalkma sınanır. |

## 3. Eklenen hedefli kapsam

- Merkezin yeni adı ve Canvas cephesinde üstten alta “Keşif ve” ve “Üretim Merkezi” satırları.
- “Profil Seç” başlığı, sınıf seçim adımının yokluğu ve varsayılan üçüncü sınıfın kaydı.
- İngilizce binasının önünde E ile etkileşim, yanında ve arkasında etkinleşmeme.
- Atölye “Etkinlik Masası” seçicisinde “Motifi Tamamla” ve “Gezi Rotamı Oluştur”, panelden çıkış.
- Gezi masalarında “Geziyi Planla” ve “Gezi Yap” adları, `planla` / `yap` kipleri ve kulübe dönüş.

## 4. C sınıfı ve bilinen açık sonuçlar

- **C — Sultanhanı tanışmasında öğrencinin kendi adını sözlü söyleme adımı eksik.** Masaüstü ve mobil Chromium’da ilk üç replik ve Alex’in “My name is Alex. Nice to meet you!” yanıtı açılıyor. Sonraki adım doğrudan “Nice to meet you, too!” seçeneği. Alex’in “What is your name?” sorusu ve öğrencinin kendi cevabını vermesi için duraklama yok. [Diyalog tanımları](../src/data/sultanhaniDialogContent.ts#L525) ve [yanıt sonrası geçiş](../src/features/walkable/WalkableCampusView.tsx#L841). Bu beklenti tarayıcı testinde tutuldu.
- **C — Üret etkinliği son turunda React uyarısı.** `Grade3UretStationView.tsx:364` içindeki durum güncelleyicisi `campus.saveMissionProgress` ile `CampusProviders` durumunu çizim sırasında değiştiriyor (satır 405). Chromium çalıştırmasında React, `Cannot update a component (CampusProviders) while rendering a different component (Grade3UretStationView)` bildirdi. İlerleme doğrulaması yine de geçti. [Üret etkinliği](../src/features/missions/Grade3UretStationView.tsx#L364)
- **B — Mobil Sultanhanı portal testinin dokunma koordinatı.** Tam turda mobil test Canvas boyutunu ve yaklaşık kamera konumunu ayrı okuduğu için kapı merkezine hedeflediği dokunma sapabiliyordu. Test artık çizim motorunun ölçek ve ofset değerlerini Canvas ölçüsüyle aynı anda okuyor, bir sonraki dokunmadan önce hareketin bitmesini bekliyor. Hedefli tekrar masaüstü ve mobilde geçti. Tam turun sonuçları ve bu tekrar birlikte değerlendirildiğinde aynı Sultanhanı diyalog testi iki projede başarısız kaldı.

Lint başlangıçta ve son kontrolde **19 hata ve 3 uyarı** bildirdi. Hatalar `EarthExplorerView.tsx` ve `SunExplorerView.tsx` içindeki `useFallback` çağrılarına, `MoonExplorerView.tsx` içindeki çizim sırasında referans okumalarına, `usePilotExperience.ts` ve `useVeterinaryClinicVisit.ts` içindeki efekt sırasında eşzamanlı durum güncellemelerine ait. Uyarılar `WalkableCampusView.tsx` içindeki gereksiz Hook bağımlılığına ve `WorkshopActivities.tsx` içindeki iki Fast Refresh dışa aktarımına ait. Güncellenen test dosyalarında lint bulgusu çıkmadı.

## 5. Başlangıç hata dökümü

### Başlangıçtaki başarısız senaryolar

A, ürünün bilerek değişen davranışını, B test kurulumundaki veya yardımcısındaki sorunu, C üretim kodundaki hatayı gösterir. Başlangıçta giriş yardımcısında kesilen tarayıcı senaryoları B olarak işaretlendi. Bu senaryoların sonraki beklentileri ayrıca incelendi.

#### Vitest

| Dosya (`src/test/`) | Test | Sınıf | İlk hata |
| --- | --- | --- | --- |
| `brandIdentityMaintenance.test.tsx` | 2. Kesinleşmiş bina isimleri (CAMPUS_BUILDING_NAMES) doğru tanımlanmıştır | A | AssertionError: expected 'Keşif ve Üretim Merkezi' to be 'Hikâyeden Hayata' |
| `brandIdentityMaintenance.test.tsx` | 3. Mimari kitabeler onaylı yazım biçimlerini korur | A | AssertionError: expected 'Keşif ve Üretim Merkezi' to be 'Hikâyeden Hayata' |
| `brandIdentityMaintenance.test.tsx` | 4. CAMPUS_AREAS veri modelinde teknik ID korunurken kullanıcı başlıkları yeni isimlerle güncellenmiştir | A | AssertionError: expected 'Keşif ve Üretim Merkezi' to be 'Hikâyeden Hayata' |
| `brandIdentityMaintenance.test.tsx` | 5. Ana giriş ekranı (CampusGateView) yeni marka adı, alt başlık, slogan ve mimari kitabeyi eksiksiz render eder | A | Error: expect(element).toHaveAttribute("src", "/assets/entrance/campus_portal_gate.jpg") // element.getAttribute("src") === "/assets/entrance/campus_portal_gate.jpg" |
| `campus.test.tsx` | Giriş kapısı animasyonu atlama düğmesi ile doğrudan avluya geçer | A | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name `/Animasyonu Atla/i` |
| `campus.test.tsx` | 1. Sinematik Taç Kapı Giriş Sahnesi: Aksaray Sultanhanı esinli görsel ve animasyonu atla düğmesi içerir | A | TestingLibraryElementError: Unable to find an accessible element with the role "button" and name `/Animasyonu Atla/i` |
| `campus.test.tsx` | 2. Tek giriş akışı: Taç kapıdan sonra karakter seçilir ve takip eden girişte korunur | B | TestingLibraryElementError: Unable to find role="heading" and name "Karakterini Seç" |
| `discoveryCareerPart1.test.tsx` | 1. Yapılandırma ve meslek veri listesi: İlk sürümde tek Astronot kartı ve histerezis eşikleri (1.5x / 2.0x) | A | AssertionError: expected [ { id: 'astronaut', …(4) }, …(11) ] to have a length of 1 but got 12 |
| `discoveryCareerPart1.test.tsx` | 2. Sehpaya yaklaşınca "VR Gözlüğünü Tak" görünür, uzaklaşınca kaybolur (histerezis eşikleri) | B | AssertionError: expected undefined to be defined |
| `discoveryCareerPart1.test.tsx` | 3. Meslek ekranında tek Astronot kartı, "Ay Görevine Başla" ve "Gözlüğü Çıkar/Esc" çalışır | B | TypeError: Cannot read properties of undefined (reading 'setPosition') |
| `discoveryCareerPart1.test.tsx` | 4. Tam akış: Gözlüğü tak -> Mesleği seç -> Ay sahnesi iskeletine geç -> Gözlüğü çıkar -> Sehpa önüne dön (2 kez tekrarlanır) | B | TypeError: Cannot read properties of undefined (reading 'setPosition') |
| `discoveryCareerPart2.test.tsx` | "Gözlüğü Çıkar" butonuna tıklandığında sahne sınıfa döner ve öğrenci sehpada yer alır | B | TypeError: Cannot destructure property 'DISCOVERY_CLASSROOM' of 'interiorRenderers.discovery' as it is undefined. |
| `discoveryVrClassroom.test.tsx` | 1. Bina kapı sınırları building_discovery.png üzerindeki gerçek kapı açıklığıyla örtüşür ve açılma efekti yalnız bu bölgeye uygulanır | A | AssertionError: expected "vi.fn()" to not be called at all, but actually been called 1 times |
| `discoveryVrClassroom.test.tsx` | 3. Öğrenci sehpanın içinden geçemez (çarpışma aktif), gözlüğe yaklaşabilir ve çıkış kapısına dönebilir | A | AssertionError: expected true to be false |
| `discoveryVrClassroom.test.tsx` | 4. Avluda kapıya yaklaşınca "Hayalden Gerçeğe Sınıfına Gir" görünür, art arda basılması ikinci geçiş başlatmaz, çıkışta aynı binanın önünde doğar (2 kez tekrarlanır) | A | TestingLibraryElementError: Unable to find an element with the text: Hayalden Gerçeğe Sınıfına Gir. |
| `firefighterStage1.test.tsx` | 3. İtfaiyeci seçimi -> istasyona giriş -> Gözlüğü Çıkar dönüşü -> ikinci kez tekrar giriş akışı çalışır | B | TypeError: Cannot read properties of null (reading 'dataset') |
| `primaryScopeMaintenance.test.tsx` | 4. Üst Gezinme Çubuğu (CampusTopBar) menüsünde yalnızca 2, 3 ve 4 seçenekleri sunulur | A | TestingLibraryElementError: Unable to find an accessible element with the role "group" and name "Sınıf seçimi" |
| `studentProfilesMaintenance.test.tsx` | CampusTopBar: Aktif öğrenci adını ve sınıfını gösterir ve Öğrenci Değiştir düğmesi sunar | A | TestingLibraryElementError: Unable to find an element with the text: 3. Sınıf. |
| `sultanhaniNpc.test.tsx` | 2. Öğrenci adı, dış/iç mekân diyalog sırası, cinsiyet sesi ayrımı ve Türkçe isim parçalama kuralları doğrudur | A | AssertionError: expected 0.85 not to be 0.85 |
| `walkable.test.tsx` | 33. prefers-reduced-motion aktifken karakter ve çevre animasyonları güvenle çizilir | B | AssertionError: expected [Function] to not throw an error but 'TypeError: ctx.rect is not a function' was thrown |
| `walkable.test.tsx` | 34. Kampüs avlusu zemin, Selçuklu yıldız meydanı, binalar ve peyzaj unsurları hatasız çizilir | B | AssertionError: expected [Function] to not throw an error but 'TypeError: ctx.rect is not a function' was thrown |
| `walkable.test.tsx` | 37. Aşama 4.2 Katmanlı zemin, Y-Sorting varlıklar ve ön plan saçağı hatasız çizilir | B | AssertionError: expected [Function] to not throw an error but 'TypeError: ctx.rect is not a function' was thrown |
| `walkable.test.tsx` | 38. Aşama 4.2 Y-Sorting derinlik sıralaması: Karakter kuzeydeyken varlığın arkasında, güneydeyken önünde çizilir | B | TypeError: ctx.rect is not a function |
| `walkable.test.tsx` | 39. İngilizce Dünyası binası görsel varlık yüklendiğinde drawImage ile çizilir | B | TypeError: ctx.rect is not a function |
| `walkable.test.tsx` | 41. Aşama 4.3: Tüm bağımsız 2,5B avlu varlıkları (Keşif, Kütüphane, Şadırvan, Pano, Köşk, Ağaçlar) yüklendiğinde drawImage ile çizilir | B | TypeError: ctx.rect is not a function |
| `walkable.test.tsx` | 64. Diğer sınıflar veya diğer masalar Tanışma Bahçesi prototipinden etkilenmez, orijinal akışlarını korur | A | Error: expect(element).not.toBeInTheDocument() |

#### Playwright

Aynı test ve hata iki tarayıcı projesinde de görülüyorsa tek satırda gösterilir. `M`, masaüstü Chromium; `T`, mobil Chromium emülasyonudur.

| Dosya (`e2e/`) | Test | Proje | Sınıf | İlk hata |
| --- | --- | --- | --- | --- |
| `audit_stage48.spec.ts` | 1. Senaryo A & B: Avlu Hareketi, Çarpışmalar ve Sınıf Girişi | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `brand_identity_maintenance.spec.ts` | Senaryo 1 & 15: Ana Giriş Ekranı ve Tarayıcı Başlığı yeni marka kimliğini doğru sunar | M, T | A | Error: expect(locator).toBeVisible() failed Locator: getByText('YENİ NESİL KÜLLİYE') |
| `brand_identity_maintenance.spec.ts` | Senaryo 2: Kapı geçiş animasyonu ve avluya adım atma kesintisiz çalışır | M, T | A | Test timeout of 30000ms exceeded. - waiting for getByTestId('grade-btn-3') |
| `brand_identity_maintenance.spec.ts` | Senaryo 3, 4, 18: Kampüs Avlusu, Bina Kitabeleri ve Kamera Hareketi | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `brand_identity_maintenance.spec.ts` | Senaryo 5, 6: İngilizce Öğreniyorum binasına giriş ve Sınıf Seçim Panosu | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `brand_identity_maintenance.spec.ts` | Senaryo 13, 14: Yakında açılacak binalara yaklaşıldığında yeni isimlerle bildirim verilir | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `campus.spec.ts` | İlk ziyaret: kapı → karşılama → 5. sınıf → rehberli tur → harita → boş üretim engeli → üretim/kaydet/tamamla → yolculuğum → silme | M, T | A | Error: expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Dijital Eğitim Kampüsü' }) |
| `campus.spec.ts` | 2. sınıf akışı (basit çizim + serbest çizim + isteğe bağlı yazı), klavye erişimi ve 4 ekran boyutunda taşmasızlık | M, T | A | Test timeout of 30000ms exceeded. - waiting for getByRole('button', { name: /Animasyonu Atla/i }) |
| `campus.spec.ts` | Aşama 2: Aksaray Kültürel Miras Rotası (4 durak, 5. sınıf KEŞFET → ÖĞREN → ÜRET → PAYLAŞ ve taşmasızlık) | M, T | A | Test timeout of 30000ms exceeded. - waiting for getByRole('button', { name: /Animasyonu Atla/i }) |
| `campus.spec.ts` | Tasarım Sistemi ön izlemesi (/tasarim-sistemi): sınıf uyarlama, motifler ve mobil dokunma/taşma denetimi | M, T | A | Error: expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: 'Dijital Eğitim Kampüsü Tasarım Sistemi' }) |
| `campus.spec.ts` | Aşama 3: Yürünebilir kampüs avlusu, İngilizce sınıfı, akıllı tahta ve harita geçişi | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_hello_garden.spec.ts` | 3. Sınıf Seçimi -> Keşfet Masasına Otur -> Bölüm A (4 Kartı Dinle) -> Bölüm B (Eşleştir) -> Hata İpucu -> Tamamlama -> Sınıfta Kalma | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_ogren_table.spec.ts` | 3. Sınıf Seçimi -> Keşfet Tamamlama -> Öğren Masasına Yürüyüş -> Etkinlik A -> Etkinlik B -> Tamamlama -> Sınıfta Kalma | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_paylas_table.spec.ts` | 3. Sınıf Seçimi -> Keşfet, Öğren ve Üret Tamamlanmış -> Paylaş Masasına Yürüyüş -> Etkinlik A -> Etkinlik B -> Tamamlama -> Sınıfta Kalma | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_smartboard_adventure.spec.ts` | Senaryo 1: Akıllı tahta 0 tamamlanmış masayla açılır | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_smartboard_adventure.spec.ts` | Senaryo 1: Akıllı tahta 3 tamamlanmış masayla açılır | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_smartboard_adventure.spec.ts` | Akıllı tahtadan gelen öğrenci Alex ile tanışır, iç avluyu gezer ve meydana döner | M, T | A | Test timeout of 85000ms exceeded. - waiting for getByRole('button', { name: 'Animasyonu Atla' }) |
| `grade3_smartboard_adventure.spec.ts` | Yaklaşma veya replik sırasında sınıfa dönüldüğünde sonraki açılış temiz başlar | M, T | A | Test timeout of 60000ms exceeded. - waiting for getByRole('button', { name: 'Animasyonu Atla' }) |
| `grade3_sultanhani_walkable.spec.ts` | Masaüstü ve Mobil: Sınıftan ışınlanma, öğrenci kontrollü yürüyüş ve taç kapıdan geçiş | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `grade3_uret_table.spec.ts` | 3. Sınıf Seçimi -> Keşfet ve Öğren Tamamlanmış -> Üret Masasına Yürüyüş -> Senaryo A, B, C Doğrulama -> Etkinlik B -> Tekrar Oyna -> Tamamlama -> Sınıfta Kalma | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `primary_school_scope_maintenance.spec.ts` | Senaryo 1 & 5: Sınıf Seçim Panosu yalnızca 2, 3 ve 4. sınıfları sunar; 5, 6, 7 kesinlikle yoktur | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `primary_school_scope_maintenance.spec.ts` | Senaryo 10: Bozuk veya geçersiz sınıf verisi uygulamanın çökmesini engeller | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `primary_school_scope_maintenance.spec.ts` | Senaryo 11: Desteklenmeyen veya seçilmemiş sınıfla doğrudan görev URL erişimi ana sayfaya yönlendirir | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `primary_school_scope_maintenance.spec.ts` | Senaryo 12: Sınıf seçilmemişken masalara veya tahtaya yaklaşıldığında yönlendirme mesajı sunulur | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `primary_school_scope_maintenance.spec.ts` | Senaryo 2 & 4: 2. ve 4. sınıflar için akıllı tahta koruma altındadır | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `primary_school_scope_maintenance.spec.ts` | Senaryo 3, 13, 14, 15, 16, 17: 3. Sınıf 4 Masası ve Sultanhanı Kervansarayı taç kapı yürüyüşü | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `stage502_verify.spec.ts` | Tam Döngü: Giriş Kapısı -> Avlu -> İngilizce Sınıfı -> Pano Seçimi -> Akıllı Tahta -> Avlu -> Dış Kapı -> Giriş Kapısı | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `stage51_tables.spec.ts` | Tam Döngü: Giriş Kapısı -> Avlu -> İngilizce Sınıfı -> Sınıf Panosu -> 4 Masa Kontrolü -> Akıllı Tahta Koruması -> Avluya Dönüş | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `student_profiles_maintenance.spec.ts` | Senaryo 1-3 & 34: İlk girişte profil oluşturma, taç kapı ve üst bar entegrasyonu | M, T | A | Error: expect(locator).toBeVisible() failed Locator: getByRole('heading', { name: /Yeni Öğrenci Profili Ekle\|Külliyemize Hoş Geldin/i }) |
| `student_profiles_maintenance.spec.ts` | Senaryo 7-12: İki Öğrenci (Gezgin & Bilgin) profil değişimi ve veri izolasyonu | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |
| `student_profiles_maintenance.spec.ts` | Senaryo 29-32: Profil Silme Onayı ve İzolasyonu | M, T | B | Error: expect(locator).toBeVisible() failed Locator: giriş yardımcısının Canvas/profil/karakter bekleme seçicisi |

---

# Test ve Kalite Güvence Raporu — Hayalden Gerçeğe: VR Meslek Keşfi ve Ay Yüzeyinde Yürüme (Sürüm 2 — Parça 3: Kaya Örneği ve Görevin Tamamlanması)

## 1. Çalıştırma Sonuçları (2026-12-01 güncellemesi)
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (Tam TypeScript tip güvenliği).
- **`npm run lint` (`eslint .`)**: **Geçmedi** — 19 hata, 3 uyarı (`react-hooks/refs` 14, `rules-of-hooks` 2, `set-state-in-effect` 3, `exhaustive-deps` 1, `only-export-components` 2).
- **`npm run test` (`vitest run`)**: **26 birim test eski beklenti nedeniyle kırık, güncellenmedi** (239 testten 213 geçti, 10 test dosyası etkilendi). Testler PowerShell'den çalıştırılmalı; Git Bash'te tüm dosyalar yanlış hatayla düşer. Aşağıdaki dosya bazlı sayımlar bu güncellemeden önceki kayıttır:
  - `src/test/discoveryCareerPart3.test.tsx`: **17 / 17 test** —
    1. `MOON_SCENE` ölçüleri yapılandırmayla tam uyumludur (1340×680 px, ufuk çizgisi 260 px).
    2. Lander çıkışı ile hedef kaya arasındaki mesafe 8-10 AB aralığındadır (571 px = 8.52 AB).
    3. Hedef kaya etkileşim giriş eşiği 1.5 AB (101 px) ve çıkış eşiği 2.0 AB (134 px) histerezisli olarak tanımlıdır.
    4. Araç dönüş etkileşim giriş eşiği 1.5 AB (101 px) ve çıkış eşiği 2.0 AB (134 px) olarak tanımlıdır.
    5. Araç ile kaya arasında en az 2 AB genişliğinde (212 px = 3.16 AB) engelsiz bir yürüyüş koridoru bulunur.
    6. Görev yönergeleri ve ipucu metinleri eksiksiz tanımlıdır ("İşaretli Ay kayasına yürü ve bir örnek al.", "Örneği aldın. Şimdi aracına dön.", "Önce işaretli kayadan örnek al.").
    7. `DISCOVERY_MOON_OBSTACLES`: Lander gövdesi, hedef kaya, 5 dekoratif kaya ve 4 sınır duvarı engelleri içerir.
    8. Astronotun iniş noktası ({ x: 330, y: 405 }) hiçbir engelin içinde kalmaz.
    9. `drawTargetMoonRock` örnek alınmadan (parlayan halka + elmas imleç) ve alındıktan sonra (delgi oyuklu) hatasız çizilir.
    10. `drawDecorativeBoulders` 5 adet krater kayasını hatasız render eder.
    11. `drawAstronautPlayer` normal yürüme, sola dönüş (yatay çevirme) ve örnek alma eğilme/çömelme modlarında hatasız çizilir.
    12. `drawMoonDebugOverlay` `?debug=ay` modunda şeffaf engelleri ve bölgeleri çizer.
    13. `renderDiscoveryMoonWalkableScene` tüm sahneyi tek seferde eksiksiz render eder.
    14. Ay sahnesi açıldığında üstte yönerge çubuğu ve Gözlüğü Çıkar butonu görünür.
    15. Örnek almadan araca yaklaşılınca "Görevi Tamamla" ÇIKMAZ, ipucu ("Önce işaretli kayadan örnek al.") gösterilir.
    16. Kayaya yaklaşıldığında "Kaya Örneği Al" çıkar, tıklanınca 1 sn eğilme animasyonuyla `SAMPLE_TAKEN` durumuna geçer.
    17. Örnek alındıktan sonra araca dönülünce "Görevi Tamamla" çıkar ve kutlama modalı açılır; "Gözlüğü Çıkar" ile sınıfa temiz dönüş sağlanır.
  - `src/test/discoveryCareerPart2.test.tsx`: **11 / 11 test**.
  - `src/test/discoveryCareerPart1.test.tsx`: **4 / 4 test**.
  - `src/test/discoveryVrClassroom.test.tsx`: **4 / 4 test**.
  - `src/test/sultanhaniNpc.test.tsx`: **9 / 9 test**.
  - `src/test/walkable.test.tsx`: **74 / 74 test**.
  - `src/test/campus.test.tsx`: **33 / 33 test**.
  - `src/test/studentProfilesMaintenance.test.tsx`: **14 / 14 test**.
  - `src/test/primaryScopeMaintenance.test.tsx`: **9 / 9 test**.
  - `src/test/grade3StageTwoSpeech.test.tsx`: **17 / 17 test**.
  - `src/test/grade3StageThree.test.tsx`: **13 / 13 test**.
  - `src/test/grade3StageFour.test.tsx`: **5 / 5 test**.
  - `src/test/fullscreen.test.tsx`: **9 / 9 test**.
  - `src/test/brandIdentityMaintenance.test.tsx`: **7 / 7 test**.
- **`npm run build` (`vite build`)**: Geçti — **920ms** içinde hatasız üretim derlemesi (`dist/`).
- **Canlı Görsel Doğrulama (Chromium Playwright ile 3 Ekran Boyutu)**:
  - Masaüstü (`1366×768`):
    - `vr_moon_walking_to_rock_desktop.png`: Astronot yüzeyde yürüyor, hedef kaya üzerinde parlayan halka ve elmas işaretçi, üst yönerge çubuğu, "Gözlüğü Çıkar" butonu.
    - `vr_moon_mission_complete_desktop.png`: Kaya örneği alınıp araca dönüldükten sonra açılan tebrik modalı ("Tebrikler! Ay Görevi Tamamlandı", "Ay yüzeyinden bir kaya örneği alıp aracına getirdin." ve "Gözlüğü Çıkar" butonu).
  - Dar Mobil Dikey (`390×844`):
    - `vr_moon_walking_to_rock_narrow_mobile.png`: Mobil D-pad kontrolleri, hedef kaya ekran dışında kaldığında sağ kenarda beliren `↘ Kaya` pusula yön oku hapı ve yönerge.
    - `vr_moon_mission_complete_narrow_mobile.png`: Mobilde kutlama modalı ve kolay dokunulabilir buton.
  - Yatay Mobil (`844×390`):
    - `vr_moon_walking_to_rock_landscape_mobile.png`: Geniş açılı kadrajda araç, astronot, kaya ve engellerin kusursuz yerleşimi.
    - `vr_moon_mission_complete_landscape_mobile.png`: Yatay mobilde ortalanmış tebrik modalı.

---

# Test ve Kalite Güvence Raporu — Hayalden Gerçeğe: VR Meslek Keşfi ve Ay İnişi (Sürüm 2 — Parça 2 ve Gerçek Fotoğrafik Varlıklar)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata**.
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **219 / 219 test** (%100 başarı, 14 test dosyası):
  - `src/test/discoveryCareerPart2.test.tsx`: **11 / 11 test** —
    1. Toplam animasyon süresi 7-9 sn (~8.0 sn) ve evre süreleri (alçalma 4.2 sn, temas 1.4 sn, kapak 0.8 sn, merdiven 1.6 sn).
    2. Alçalma evresinde araç yukarıdan iner, motor alevi aktiftir, kapak kapalıdır.
    3. Temas ve yaylanma evresinde motor anında söner, yaylanma ve toz oluşur.
    4. Kapak açılma evresinde kapak açılır ve astronot görünür.
    5. Merdiven iniş evresinde astronot basamaklardan yüzeye iner ve iki ayağıyla basar.
    6. "Geç" seçeneği veya prefers-reduced-motion doğrudan son duruma sıçratır.
    7. `drawMoonLanderShadow` yüksekliğe göre gölgeyi küçültüp koyulaştırır.
    8. `drawMoonLander`, `drawTouchdownDust` ve `drawAstronautCharacter` hatasız render alır.
    9. `renderDiscoveryMoonEntities` kesintisiz Canvas komutlarını yürütür.
    10. Ay sahnesinde iniş sürerken "Geç" düğmesi ve "Gözlüğü Çıkar" butonu aktiftir; "Geç" basılınca düğme kaybolur.
    11. "Gözlüğü Çıkar" butonuna tıklandığında sahne sınıfa döner ve öğrenci sehpa önünde belirir.
  - `src/test/discoveryCareerPart1.test.tsx`: **4 / 4 test**.
  - `src/test/discoveryVrClassroom.test.tsx`: **4 / 4 test**.
  - `src/test/sultanhaniNpc.test.tsx`: **9 / 9 test**.
  - `src/test/walkable.test.tsx`: **74 / 74 test**.
  - `src/test/campus.test.tsx`: **33 / 33 test**.
  - `src/test/studentProfilesMaintenance.test.tsx`: **14 / 14 test**.
  - `src/test/primaryScopeMaintenance.test.tsx`: **9 / 9 test**.
  - `src/test/grade3StageTwoSpeech.test.tsx`: **17 / 17 test**.
  - `src/test/grade3StageThree.test.tsx`: **13 / 13 test**.
  - `src/test/grade3StageFour.test.tsx`: **5 / 5 test**.
  - `src/test/fullscreen.test.tsx`: **9 / 9 test**.
  - `src/test/brandIdentityMaintenance.test.tsx`: **7 / 7 test**.
- **`npm run build` (`vite build`)**: Geçti — **1.83s** içinde hatasız üretim derlemesi (`dist/`).
- **Canlı Görsel Doğrulama (Gerçek Fotoğraf Varlıklarıyla Chromium Playwright)**:
  - Masaüstü (`1366×768`):
    - `vr_career_modal_real_photo_desktop.png`: Kullanıcı fotoğrafından üretilen Astronot kartı ve modal görünümü.
    - `vr_landing_descent_real_desktop.png`: Gerçek ay yüzeyi üzerinde iniş aracı alçalması.
    - `vr_astronaut_exit_real_desktop.png`: Gerçek kasklı ve yaşam destek üniteli Apollo astronotu regolitte.
  - Dar Mobil (`390×844`):
    - `vr_landing_descent_real_narrow_mobile.png`
    - `vr_astronaut_exit_real_narrow_mobile.png`
  - Yatay Mobil (`844×390`):
    - `vr_landing_descent_real_landscape_mobile.png`
    - `vr_astronaut_exit_real_landscape_mobile.png`

---

# Test ve Kalite Güvence Raporu — “Hayalden Gerçeğe” Binası Açılır Kapısı ve Selçuklu VR Sınıfı

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata**.
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **202 / 202 test** (%100 başarı, 12 test dosyası):
  - `src/test/discoveryVrClassroom.test.tsx`: **4 / 4 test** —
    1. Hayalden Gerçeğe binası kapı sınırları (`X: 545..621, Y: 528..686`) ve avludaki kapı yaklaşım koordinatları (`x: 290, y: 335, r: 75`).
    2. VR sınıfı Selçuklu mimarisi, tek VR gözlüğü (`x: 424, y: 262`) ve 3 boş duvar askısı (`x: 384, 480, 576`, kilit/numara/metin içermeme garantisi).
    3. Kaide çarpışma engeli (`x: 424, y: 262, w: 112, h: 54`), oyuncunun kaide içine girmesini engeller.
    4. Tam döngü: Avluda yaklaşma -> E ile kapı açılması -> VR sınıfına giriş -> kaideye yaklaşma -> Avluya Dönüş -> aynı binanın önünde doğuş (`x: 290, y: 350`) — 2 kez ardışık doğrulandı.
  - `src/test/sultanhaniNpc.test.tsx`: **9 / 9 test**.
  - `src/test/walkable.test.tsx`: **74 / 74 test**.
  - `src/test/campus.test.tsx`: **33 / 33 test**.
  - `src/test/studentProfilesMaintenance.test.tsx`: **14 / 14 test**.
  - `src/test/primaryScopeMaintenance.test.tsx`: **9 / 9 test**.
  - `src/test/grade3StageTwoSpeech.test.tsx`: **17 / 17 test**.
  - `src/test/grade3StageThree.test.tsx`: **13 / 13 test**.
  - `src/test/grade3StageFour.test.tsx`: **5 / 5 test**.
  - `src/test/fullscreen.test.tsx`: **9 / 9 test**.
  - `src/test/brandIdentityMaintenance.test.tsx`: **7 / 7 test**.
- **`npm run build` (`vite build`)**: Geçti — **990 ms** içinde hatasız üretim derlemesi.
- **Canlı Görsel Doğrulama (Chromium Playwright Engine)**:
  - `hayalden_gercege_prompt_desktop.png`: Kapıya yaklaşınca "Hayalden Gerçeğe Sınıfına Gir" buton ve rehber metni.
  - `hayalden_gercege_door_opening_desktop.png` & `_mobile.png`: İki kanatlı Selçuklu kapısının dışa doğru açılma animasyonu ve içten yansıyan altın/amber kündekâri ışıma.
  - `hayalden_gercege_vr_classroom_desktop.png` & `_mobile.png`: Selçuklu kesme taş duvarları, sivri kemerli nişler, tek kaide üstü VR gözlüğü ve arkasındaki 3 boş askı.
  - `hayalden_gercege_vr_closeup_desktop.png`: VR gözlüğündeki turkuaz sekiz köşeli Selçuklu yıldızı ve geometrik yan şerit detayları.

---

# Test ve Kalite Güvence Raporu — Aksaray Sultanhanı Dış Meydan Turist NPC Entegrasyonu

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata**.
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **153 / 153 test** (%100 başarı, 7 test dosyası):
  - `src/test/sultanhaniNpc.test.tsx`: **7 / 7 test** — NPC veri kuralları, yatay devriye ve sınır güvenliği, `1.5×`/`2.0×` histerezis eşiği, öğrenciye dönme, `Devam`/`Tamam` ve klavye/fare/dokunma akışı, `prefers-reduced-motion` sabit duruşu, görsel yüklenemediğinde tek `console.warn` + sessiz gizleme, `10 sn` cooldown ve sahneye yeniden girişte tek NPC.
  - `src/test/fullscreen.test.tsx`: **9 / 9 test**.
  - `src/test/brandIdentityMaintenance.test.tsx`: **7 / 7 test**.
  - `src/test/studentProfilesMaintenance.test.tsx`: **14 / 14 test**.
  - `src/test/primaryScopeMaintenance.test.tsx`: **9 / 9 test**.
  - `src/test/campus.test.tsx`: **33 / 33 test**.
  - `src/test/walkable.test.tsx`: **74 / 74 test**.
- **`npm run build` (`vite build`)**: Geçti — **1.71s** içinde hatasız üretim derlemesi.
- **Canlı Playwright Doğrulaması (`http://localhost:3000/`)**: `1280×720` masaüstü ve `390×844` mobilde `0` konsol hatası, taşma olmadan balon yerleşimi doğrulandı.

---

# Test ve Kalite Güvence Raporu — Bakım ve Onarım 03A: Cihaz Tabanlı Öğrenci Profil Altyapısı ve Mimari Duvar Yazılarının Düzeltilmesi

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (Strict TypeScript tip denetimi tam uyumlu).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı** (React 19 render-phase kuralları ve storage no-empty dahil tam uyumlu).
- **`npm run test` (`vitest run`)**: Geçti — **137 / 137 test** (%100 başarı, 5 test dosyası):
  - `src/test/studentProfilesMaintenance.test.tsx`: **14 / 14 test** (`540ms`) — İki öğrenci (Gezgin & Bilgin) veri izolasyonu, IndexedDB çizim izolasyonu, eski tekil veri göçü (legacy migration), profil silme güvenliği ve React Context entegrasyonu.
  - `src/test/brandIdentityMaintenance.test.tsx`: **7 / 7 test** (`481ms`) — Marka kimliği ve kitabe render doğrulaması.
  - `src/test/primaryScopeMaintenance.test.tsx`: **9 / 9 test** (`867ms`) — İlkokul 2, 3 ve 4. sınıf kapsam doğrulaması.
  - `src/test/campus.test.tsx`: **33 / 33 test** (`5.7s`) — Depolama güvenliği, seslendirme ve görev rotaları.
  - `src/test/walkable.test.tsx`: **74 / 74 test** (`45.1s`) — Yürünebilir kampüs avlusu, 4 öğrenme masası ve Sultanhanı macerası.
- **`npx playwright test e2e/student_profiles_maintenance.spec.ts`**: Geçti — **6 / 6 test** (Desktop Chromium & Mobile Chrome Pixel 5):
  - Senaryo 1-3 & 34: İlk girişte profil oluşturma, taç kapı ve üst bar entegrasyonu (Geçti).
  - Senaryo 7-12: İki Öğrenci (Gezgin & Bilgin) profil değişimi ve veri izolasyonu (Geçti).
  - Senaryo 29-32: Profil Silme Onayı ve İzolasyonu (Geçti).
- **`npx playwright test e2e/primary_school_scope_maintenance.spec.ts --project=chromium`**: Geçti — **7 / 7 test** (`14.2s`) (Geriye dönük uyumluluk ve ilkokul kapsamı tam doğrulandı).
- **`npx playwright test e2e/brand_identity_maintenance.spec.ts`**: Geçti — **12 / 12 test** (Desktop ve Mobile Chrome'da mimari kitabeler ve marka kimliği doğrulandı).
- **`npm run build` (`vite build`)**: Geçti — **1.22s** içinde hatasız ve optimize edilmiş üretim paketi (`dist/`) üretildi.
- **Doğrulanan Gerçek Görsel Varlıklar (`docs/assets/`)**:
  - `profile_created_desktop.png` (485 KB)
  - `profile_created_mobile.png` (642 KB)
  - `profile_modal_create_desktop.png` (45 KB)
  - `profile_modal_select_desktop.png` (235 KB)
  - `profile_switch_bilgin_desktop.png` (1.08 MB)
  - `profile_switch_bilgin_mobile.png` (643 KB)

---

# Test ve Kalite Güvence Raporu — Bakım ve Onarım 02: Marka Kimliği ve Mimari Kitabelerin Yeniden Yapılandırılması

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (Strict TypeScript tip denetimi).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı** (ESLint kuralları tam uyumlu).
- **`npm run test` (`vitest run`)**: Geçti — **123 / 123 test** (%100 başarı):
  - `src/test/brandIdentityMaintenance.test.tsx`: **7 / 7 test** (`98ms`).
  - `src/test/primaryScopeMaintenance.test.tsx`: **9 / 9 test** (`278ms`).
  - `src/test/campus.test.tsx`: **33 / 33 test** (`3.7s`).
  - `src/test/walkable.test.tsx`: **74 / 74 test** (`42.1s`).
- **`npx playwright test e2e/brand_identity_maintenance.spec.ts --project=chromium`**: Geçti — **6 / 6 test** (`8.2s`):
  - Senaryo 1 & 15: Ana Giriş Ekranı ve Tarayıcı Başlığı yeni marka kimliğini doğru sunar (Geçti).
  - Senaryo 2: Kapı geçiş animasyonu ve avluya adım atma kesintisiz çalışır (Geçti).
  - Senaryo 3, 4, 18: Kampüs Avlusu, Bina Kitabeleri ve Kamera Hareketi (Geçti).
  - Senaryo 5, 6: İngilizce Öğreniyorum binasına giriş ve Sınıf Seçim Panosu (Geçti).
  - Senaryo 13, 14: Yakında açılacak binalara yaklaşıldığında yeni isimlerle bildirim verilir (Geçti).
  - Senaryo 16, 20: Eski öğrenci kayıtları ve sayfa yenileme bütünlüğü korunur (Geçti).
- **`npx playwright test e2e/brand_identity_maintenance.spec.ts --project=mobile-chrome`**: Geçti — **6 / 6 test** (`5.8s`):
  - Senaryo 17, 18: Mobil Chrome (Pixel 5) üzerinde ana giriş, bina kitabeleri ve dokunmatik avlu akışı (Geçti).
- **`npx playwright test e2e/primary_school_scope_maintenance.spec.ts --project=chromium`**: Geçti — **7 / 7 test** (`9.4s`) (Onarım 01 ilkokul kapsamı regresyonsuz korundu).
- **`npm run build` (`vite build`)**: Geçti — **913ms** içinde optimize edilmiş üretim derlemesi üretildi.
- **Doğrulanan Gerçek Görsel Varlıklar (`docs/assets/`)**:
  - `brand_gate_desktop.png` (542 KB)
  - `brand_gate_mobile.png` (881 KB)
  - `brand_courtyard_desktop.png` (1.06 MB)
  - `brand_courtyard_mobile.png` (1.33 MB)
  - `brand_english_building_close.png` (1.13 MB)
  - `brand_discovery_building_close.png` (1.16 MB)
  - `brand_library_building_close.png` (1.16 MB)
  - `brand_classroom_grade_board.png` (243 KB)

---

# Test ve Kalite Güvence Raporu — Bakım ve Onarım 01: Proje Kapsamının İlkokul Düzeyiyle Sınırlandırılması (2, 3, 4. Sınıflar)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (Strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **116 / 116 test** (`src/test/primaryScopeMaintenance.test.tsx` [9 test] + `src/test/walkable.test.tsx` [74 test] + `src/test/campus.test.tsx` [33 test], `45.24s`).
- **`npx playwright test e2e/primary_school_scope_maintenance.spec.ts --project=chromium`**: Geçti — **7 / 7 test** (`9.1s`):
  - Senaryo 1 & 5: Sınıf Seçim Panosu yalnızca 2, 3 ve 4. sınıfları sunar; 5, 6, 7 kesinlikle yoktur (Geçti).
  - Senaryo 6, 7, 8, 9: Eski 5, 6 veya 7. sınıf öğrencisinin verisi korunur, selectedGrade null olur ve bilgilendirme sunulur (Geçti).
  - Senaryo 10: Bozuk veya geçersiz sınıf verisi uygulamanın çökmesini engeller (Geçti).
  - Senaryo 11: Desteklenmeyen veya seçilmemiş sınıfla doğrudan görev URL erişimi ana sayfaya yönlendirir (Geçti).
  - Senaryo 12: Sınıf seçilmemişken masalara veya tahtaya yaklaşıldığında yönlendirme mesajı sunulur (Geçti).
  - Senaryo 2 & 4: 2. ve 4. sınıflar için akıllı tahta koruma altındadır (Geçti).
  - Senaryo 3, 13, 14, 15, 16, 17: 3. Sınıf 4 Masası ve Sultanhanı Kervansarayı taç kapı yürüyüşü (Geçti).
- **`npx playwright test e2e/primary_school_scope_maintenance.spec.ts --project=mobile-chrome`**: Geçti — **7 / 7 test** (`9.3s`):
  - Senaryo 18: Mobil Chrome (Pixel 5) emülatöründe tüm 18 senaryonun mobil dokunma, kadraj ve arayüz uyumluluğu (Geçti).
- **`npm run build` (`vite build`)**: Geçti — **822ms** içinde hatasız ve optimize edilmiş üretim derlemesi üretildi.

---

# Test ve Kalite Güvence Raporu — Sürüm 6.5.4 (Aşama 6.5: Sultanhanı Meydanında Aynı Karakterle Yürüyüş ve Taç Kapıdan Geçiş / İlk Teslim)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **107 / 107 test** (`src/test/walkable.test.tsx` [74 test] + `src/test/campus.test.tsx` [33 test], `45.99s`).
- **`npx playwright test e2e/grade3_sultanhani_walkable.spec.ts --project=chromium`**: Geçti — **1 / 1 test** (`18.2s`).
- **`npx playwright test e2e/grade3_sultanhani_walkable.spec.ts --project=mobile-chrome`**: Geçti — **1 / 1 test** (`19.2s`).
  - Doğrulama 1: Sınıftan akıllı tahta tetiklendiğinde teleport efekti devreye girer, aynı kampüs karakteri (`drawCharacter`) Sultanhanı Kervansarayı meydanında belirir.
  - Doğrulama 2: Karakter meydanda başlangıç noktasında (`x: 553, y: 760`) bekler; öğrenci komut vermeden hareket etmez.
  - Doğrulama 3: Öğrenci tıklama ve yön kontrolleriyle karakteri serbestçe yönlendirir, durdurur, geriye döndürür.
  - Doğrulama 4: Karakter fotoğraftaki gerçek taç kapı açıklığına (`x: 520-586, y: 480-590`) doğru yürür, ayakları zemine basarak tam kapı açıklığından tonozlu iç koridora adım atar. Yan duvarlar çarpışmaya kapalıdır.
  - Doğrulama 5: Geçiş boyunca kapı açıklığı ve karakterin ayakları hem masaüstü hem de mobil kadrajda kalır (`isFeetInView === true`).
  - Doğrulama 6: [Sınıfa Dön] düğmesiyle sınıf ortamına kesintisiz dönüş sağlanır.
  - Kesintisiz ekran kayıtları: `docs/assets/videos/grade3_sultanhani_walkable_desktop.webm` (2.61 MB) ve `grade3_sultanhani_walkable_mobile.webm` (2.42 MB).
- **`npm run build` (`vite build`)**: Geçti — **1.30s** içinde hatasız üretim derlemesi üretildi.

# Test ve Kalite Güvence Raporu — Sürüm 6.5.3 (Aşama 6.5: Akıllı Tahta — Sultanhanı Kervansarayı Macerası / Taç Kapı Eşik Hizalaması ve Kenara Kadar Görünür Ayrılış)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **107 / 107 test** (`src/test/walkable.test.tsx` [74 test] + `src/test/campus.test.tsx` [33 test], `46.7s`):
  - 72. Aşama 6.5: `SmartBoardModal` 3. sınıf seçiminde `Grade3SmartBoardAdventureView` (Aksaray Sultanhanı Kervansarayı, Taç Kapı, Gezgin Çocuk Leo ve harita) açar.
  - 73. Aşama 6.5: `Grade3SmartBoardAdventureView` tekil hikaye akışı (Meydanda belirgin yürüyüş, kapıda duruş ve Leo ile "Hello!", kamera takibi ile ayaklarıyla aynı taş eşiği geçiş, avluda gece vedalaşması ve "Good night!", görünür el sallama, kadrajdan çıkış ve tamamlama ekranı), sesli telaffuz desteği, cezasız ipucu toleransı, tamamlama ve sınıfa dönüş sunar.
  - 74. Aşama 6.5: `renderClassroomLayeredBackground` 3. sınıf için 4 masa tamamlandığında davetkâr parıltıyı (`#38bdf8` gölge ve altın çerçeve) çizer; 4 masa tamamlanmadan çizmez.
  - 63, 68, 70, 71: Keşfet, Öğren, Üret ve Paylaş masaları %100 korundu.
- **`npx playwright test e2e/grade3_smartboard_adventure.spec.ts --project=chromium`**: Geçti — **2 / 2 test** (`29.7s`, toplam oynanış süresi: **23.6s**).
- **`npx playwright test e2e/grade3_smartboard_adventure.spec.ts --project=mobile-chrome`**: Geçti — **2 / 2 test** (`31.3s`, toplam oynanış süresi: **25.2s**).
  - Senaryo 1 (Kilitli Durum): 4 masa tamamlanmadan Akıllı Tahtaya gidildiğinde modal açılmaz; bilgilendirme uyarısı gösterilir.
  - Senaryo 2 (Tamamlanmış Masalar & Kesintisiz Video Kaydı):
    - Meydana giriş ve taç kapıya belirgin adımlarla yürüyüş (`grade3_smartboard_square_arrival.png`).
    - Kapının önünde duruş, Leo'ya dönüş ve "Hello!" konuşması (`grade3_smartboard_sultanhani_arrival.png`).
    - Taç kapı açıklığı tabanında 3D Selçuklu taş eşiği; iki çocuğun ayaklarının taş zemine basarak kapıya yaklaşması, aynı eşiği aşması ve açıklığın içinden yürümesi (`grade3_smartboard_threshold_crossing.png`).
    - Eşik geçildikten sonra avlunun açılışı, gece ışığı ve "Good night!" vedası (`grade3_smartboard_courtyard_farewell.png`).
    - Görünür biçimde el sallama ve çocukların belirgin adımlarla kadrajın kenarına kadar %100 görünür ayrılışı (`grade3_smartboard_waving_departure.png`).
    - Ayrılış tamamlandıktan sonra açılan başarı ekranı (`grade3_smartboard_adventure_completed.png`).
    - Sınıfa dönüş ve tahtanın önünde kalış (`grade3_smartboard_return_classroom.png`).
    - Kesintisiz video kayıtları: `docs/assets/videos/grade3_smartboard_desktop_continuous.webm` (3.9 MB) ve `grade3_smartboard_mobile_continuous.webm` (4.1 MB).
- **`npm run build` (`vite build`)**: Geçti — **949ms** içinde hatasız üretim derlemesi üretildi.

# Test ve Kalite Güvence Raporu — Sürüm 6.3.1 (Aşama 6.3.1: 3. Sınıf Üret Masası Hata Düzeltmesi — Kelime Seçim ve İlerleme)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **104 / 104 test** (`src/test/walkable.test.tsx` [71 test] + `src/test/campus.test.tsx` [33 test], `30.7s`):
  - 71. Aşama 6.3.1: 3. Sınıf Üret Masası hata düzeltmesi: Senaryo A (doğru sıralama ile otomatik ilerleme), Senaryo B (yanlış sıralamada açık uyarı, ipucu ve Yeniden Dene düğmesi ile tek tıkla kurtarma), Senaryo C (tek kelimelik 3. ve 4. görevlerde yanlış seçim sonrası anında düzeltme ve takılmama).
  - 68. Aşama 6.3: 3. Sınıf Üret Masası: Etkinlik A (Cümlemi Oluştur), Etkinlik B (Doğru Cümleyi Bul), uret kaydı ve sınıfa dönüş.
  - 63, 66, 70: Keşfet, Öğren ve Paylaş masaları tam regülasyon uyumuyla korundu.
- **`npx playwright test e2e/grade3_uret_table.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [30.7s] + `mobile-chrome` [30.5s], toplam `1.1m`):
  - Senaryo B: Görev 1'de öğrenci önce "morning" sonra "Good" seçtiğinde yanlış sıralama uyarısı ve pedagojik ipucu gösterildi; belirgin [Yeniden Dene] butonuna basıldığında seçim ve uyarının anında temizlendiği doğrulandı.
  - Senaryo A: Görev 1'de "Good" ve ardından "morning" seçildiğinde doğru kabul edildi, sesli okuma tetiklendi ve 1200ms sonra öğrenci müdahalesine gerek kalmadan 2. göreve ("Good night!") geçildiği doğrulandı. Hızlı çift tıklamanın çift geçişe yol açmadığı doğrulandı.
  - Senaryo C: Görev 3'te ("Hello!") öğrenci yanlışlıkla "Goodbye!" seçtiğinde uyarı verildi; ardından doğrudan doğru "Hello!" kartına dokunduğunda takılmadan seçimin yenilendiği ve görevin tamamlandığı doğrulandı.
  - 4 görevin tamamlanması -> Ara geçiş ekranı -> Etkinlik B (4 tur) -> Başarı ekranı -> [Tekrar Oyna] sıfırlaması -> [Masadan Kalk / Sınıfa Dön] ile öğrencinin sınıfta kalması başarıyla doğrulandı.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts e2e/grade3_ogren_table.spec.ts e2e/grade3_paylas_table.spec.ts --workers=1`**: Geçti — **6 / 6 test** (`1.5m`):
  - Keşfet Masası (2 / 2 test geçti).
  - Öğren Masası (2 / 2 test geçti).
  - Paylaş Masası (2 / 2 test geçti).
  - Sıfır regresyon sağlandı.
- **`npm run build` (`vite build`)**: Geçti — **853ms** içinde hatasız üretim derlemesi üretildi.

# Test ve Kalite Güvence Raporu — Sürüm 6.4.0 (Aşama 6.4: 3. Sınıf Paylaş Masası — "Greetings / Birlikte Konuşalım" Karşılık Ver & Sen Başlat)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **103 / 103 test** (`src/test/walkable.test.tsx` [70 test] + `src/test/campus.test.tsx` [33 test], `25.7s`):
  - 69. 3. Sınıf Paylaş Masası: "GREETINGS (BİRLİKTE KONUŞALIM)" başlığını ve pembe/rose istasyon temasını açar.
  - 70. 3. Sınıf Paylaş Masası: Etkinlik A (Arkadaşım Ne Söylüyor?: 4 durum, karakter balonu, karşılık seçimi, ipucu), Etkinlik B (Şimdi Sen Konuş!: 4 tur, durum değerlendirme, sen başlat, arkadaş cevabı), 4 aşama tamamlama kaydı ve sınıfa dönüş sunar.
  - 64. Diğer sınıflar veya diğer masalar bu akıştan etkilenmez, orijinal durumlarını korur.
- **`npx playwright test e2e/grade3_paylas_table.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [19.2s] + `mobile-chrome` [19.6s], toplam `41.7s`):
  - 1. Selçuklu Taç Kapı açıldı -> Yürünebilir Kampüs Avlusu'na girildi -> İngilizce Dünyası binasına girildi.
  - 2. 3. Sınıf seçildi ve Keşfet, Öğren ve Üret başarıları sonrası 4. Paylaş Masası'na (x: 665, y: 418) yüründü.
  - 3. 4. PAYLAŞ MASASI — GREETINGS (BİRLİKTE KONUŞALIM) modalı açıldı (`docs/assets/grade3_paylas_desktop_modal.png` / `docs/assets/grade3_paylas_mobile_modal.png`).
  - 4. [Dinle] (0.85x) ve [Yavaş Dinle] (0.65x) düğmeleri test edildi.
  - 5. Etkinlik A (Arkadaşım Ne Söylüyor?): 4 durum boyunca arkadaşların selamlarına doğru karşılıklar seçildi; yanlış seçimde tolerans ve cezasız Türkçe ipucu sağlandı.
  - 6. Ara geçiş ekranı ("Karşılıklı Konuşmaları Başarıyla Tamamladın! 💬 / 2. Etkinliğe Başla (Şimdi Sen Konuş!)") doğrulandı.
  - 7. Etkinlik B (Şimdi Sen Konuş!): 4 tur boyunca durum değerlendirilip konuşma başlatıldı; arkadaşın sevinçli karşılık vermesi doğrulandı.
  - 8. Tamamlama ekranı: Dört selamlaşma ifadesinin görsel mini sözlük kartları ve rozeti doğrulandı (`docs/assets/grade3_paylas_desktop_completed.png` / `docs/assets/grade3_paylas_mobile_completed.png`).
  - 9. Tamamlama metninin tam olarak `"Harika! Dört öğrenme masasını da tamamladın. Artık Büyük Görev'e hazırsın! 🏆"` olduğu doğrulandı.
  - 10. **Akıllı tahtaya otomatik ışınlanmanın OLMADIĞI** doğrulandı.
  - 11. Masadan kalkıldığında öğrencinin sınıfta, 4. Paylaş Masası'nın yanında (`desk-4`, `x: 665, y: 418`) kaldığı doğrulandı (`docs/assets/grade3_paylas_desktop_return_classroom.png` / `docs/assets/grade3_paylas_mobile_return_classroom.png`).
  - 12. `localStorage` üzerinde `dek_campus_v1_state` içinde 4 aşamanın tamamlandığı (`completedStages: ['kesfet', 'ogren', 'uret', 'paylas']`) ve `completed: true` olarak işlendiği doğrulandı.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts e2e/grade3_ogren_table.spec.ts e2e/grade3_uret_table.spec.ts --workers=1`**: Geçti — **6 / 6 test** (`1.5m`):
  - Keşfet Masası (2 / 2 test geçti).
  - Öğren Masası (2 / 2 test geçti).
  - Üret Masası (2 / 2 test geçti).
  - Sıfır regresyon sağlandı.
- **`npm run build` (`vite build`)**: Geçti — **1.00s** içinde hatasız üretim derlemesi üretildi.

## 2. Kanıt Ekran Görüntüleri (`docs/assets/`):
- **Masaüstü (Chromium)**:
  - `grade3_paylas_desktop_modal.png`: 4. Paylaş Masası Karşılık Ver arayüzü, gül/pembe teması, [Dinle] ve [Yavaş Dinle] butonları, karakter konuşma balonu.
  - `grade3_paylas_desktop_completed.png`: İki etkinlik tamamlandıktan sonraki 4 aşama tamamlama başarı ekranı ve 4 ifadenin özeti.
  - `grade3_paylas_desktop_return_classroom.png`: Masadan kalkış sonrası sınıfta 4. Paylaş Masası'nın yanında kalış.
- **Mobil Dokunmatik (Mobile Chrome)**:
  - `grade3_paylas_mobile_modal.png`: Mobil dokunmatik arayüzde Arkadaşım Ne Söylüyor? paneli.
  - `grade3_paylas_mobile_completed.png`: Mobilde 4 aşama başarı ve tamamlama ekranı.
  - `grade3_paylas_mobile_return_classroom.png`: Mobilde masadan kalkış sonrası sınıfta kalma durumu.

# Test ve Kalite Güvence Raporu — Sürüm 6.3.0 (Aşama 6.3: 3. Sınıf Üret Masası — "Greetings / Cümlemi Oluştur" Kelimeleri Birleştir & Doğru Cümleyi Bul)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **101 / 101 test** (`src/test/walkable.test.tsx` [68 test] + `src/test/campus.test.tsx` [33 test], `4.6s`):
  - 67. 3. Sınıf Üret Masası: "GREETINGS (CÜMLEMİ OLUŞTUR)" başlığını ve yeşil istasyon temasını açar.
  - 68. 3. Sınıf Üret Masası: Etkinlik A (Cümlemi Oluştur: 4 görev, kelime seçimi, geri alma, otomatik noktalama, ipucu), Etkinlik B (Doğru Cümleyi Bul: 2 seçenek), uret aşaması kaydı ve sınıfa dönüş sunar.
  - 64. Diğer sınıflar veya diğer masalar bu akıştan etkilenmez, orijinal durumlarını korur.
- **`npx playwright test e2e/grade3_uret_table.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` + `mobile-chrome` dokunmatik, `32.9s`):
  - 1. Selçuklu Taç Kapı açıldı -> Yürünebilir Kampüs Avlusu'na girildi -> İngilizce Dünyası binasına girildi.
  - 2. 3. Sınıf seçildi ve Keşfet & Öğren başarıları sonrası 3. Üret Masası'na (x: 265, y: 418) yüründü.
  - 3. 3. ÜRET MASASI — GREETINGS (CÜMLEMİ OLUŞTUR) modalı açıldı.
  - 4. [Dinle] (0.85x) ve [Yavaş Dinle] (0.65x) düğmeleri test edildi.
  - 5. Etkinlik A (Cümlemi Oluştur): 4 görev boyunca kelime kartları seçildi, yanlış sıralamada geri alma test edildi, doğru sıralama onaylandı ve seslendirildi.
  - 6. Ara geçiş ekranı ("Cümlelerini Başarıyla Oluşturdun! ✏️ / 2. Etkinliğe Başla") doğrulandı.
  - 7. Etkinlik B (Doğru Cümleyi Bul): 4 tur boyunca 2 seçenek arasından görsele uyan ifade seçildi; yanlış seçimde tolerans sağlandı.
  - 8. Tamamlama ekranı ve 4 ifadenin görsel mini sözlük özeti doğrulandı.
  - 9. "Paylaş Masasına Git" doğrudan ışınlanma butonunun OLMADIĞI ve tek çıkışın "Masadan Kalk / Sınıfa Dön" olduğu doğrulandı.
  - 10. Masadan kalkıldığında öğrencinin sınıfta, Üret Masası'nın yanında kaldığı doğrulandı.
  - 11. `localStorage` üzerinde `dek_campus_v1_state` içinde `"uret"` aşamasının kalıcı olarak kaydedildiği ve sıradaki aşamanın `"paylas"` olduğu doğrulandı.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts --workers=1`**: Geçti — **2 / 2 test** (Keşfet Masası'nın bozulmadığı doğrulandı).
- **`npx playwright test e2e/grade3_ogren_table.spec.ts --workers=1`**: Geçti — **2 / 2 test** (Öğren Masası'nın bozulmadığı doğrulandı).
- **`npm run build` (`vite build`)**: Geçti — **1.16s** içinde hatasız üretim derlemesi üretildi.

## 2. Kanıt Ekran Görüntüleri (`docs/assets/`):
- **Masaüstü (Chromium)**:
  - `grade3_uret_desktop_modal.png`: 3. Üret Masası Cümlemi Oluştur arayüzü, zümrüt yeşili teması, [Dinle] ve [Yavaş Dinle] butonları, kelime blokları.
  - `grade3_uret_desktop_completed.png`: İki etkinlik tamamlandıktan sonraki başarı ekranı ve 4 ifadenin mini sözlük özeti.
  - `grade3_uret_desktop_return_classroom.png`: Masadan kalkış sonrası sınıfta Üret Masası'nın yanında kalış.
- **Mobil Dokunmatik (Mobile Chrome)**:
  - `grade3_uret_mobile_modal.png`: Mobil dokunmatik arayüzde Cümlemi Oluştur paneli.
  - `grade3_uret_mobile_completed.png`: Mobilde başarı ve tamamlama ekranı.
  - `grade3_uret_mobile_return_classroom.png`: Mobilde masadan kalkış sonrası sınıfta kalma durumu.

# Test ve Kalite Güvence Raporu — Sürüm 6.2.0 (Aşama 6.2: 3. Sınıf Öğren Masası — "Greetings / Dinle ve Anla" Dinle-Bul & Sesleri Ayırt Et)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **99 / 99 test** (`src/test/walkable.test.tsx` [66 test] + `src/test/campus.test.tsx` [33 test], `4.6s`):
  - 65. 3. Sınıf Öğren Masası: "GREETINGS (DİNLE VE ANLA)" başlığını ve sarı istasyon temasını açar.
  - 66. 3. Sınıf Öğren Masası: Etkinlik A (Dinle ve Bul: 4 görsel, ipucu, hata toleransı), Etkinlik B (Sesleri Ayırt Et: 2 seçenek), ilerleme kaydı ve sınıfa dönüş sunar.
  - 64. Diğer sınıflar veya diğer masalar bu akıştan etkilenmez, orijinal durumlarını korur.
- **`npx playwright test e2e/grade3_ogren_table.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [17.0s] + `mobile-chrome` [17.2s], toplam `37.4s`):
  - 1. Selçuklu Taç Kapı açıldı -> Yürünebilir Kampüs Avlusu'na girildi -> İngilizce Dünyası binasına girildi.
  - 2. 3. Sınıf seçildi ve Keşfet Masası başarısı sonrası 2. Öğren Masası'na (x: 665, y: 288) yüründü.
  - 3. 2. ÖĞREN MASASI — GREETINGS (DİNLE VE ANLA) modalı açıldı (`docs/assets/grade3_ogren_desktop_modal.png` / `docs/assets/grade3_ogren_mobile_modal.png`).
  - 4. [Dinle] (0.85x) ve [Yavaş Dinle] (0.65x) düğmeleri test edildi.
  - 5. Etkinlik A (Dinle ve Bul): 4 tur boyunca sesler dinlenip 4 görsel arasından doğru olan seçildi; yanlış seçimde pedagojik ipucu ("Tekrar dene! İpucu: ...") gösterildi.
  - 6. Ara geçiş ekranı ("Harika Başardın! 🎉 / 2. Etkinliğe Başla") doğrulandı.
  - 7. Etkinlik B (Sesleri Ayırt Et): 4 tur boyunca sesler dinlenip 2 yazılı seçenek arasından doğru olan seçildi; yanlış seçimde telafi sağlandı.
  - 8. Tamamlama ekranı ve 4 ifadenin görsel mini sözlük özeti doğrulandı (`docs/assets/grade3_ogren_desktop_completed.png` / `docs/assets/grade3_ogren_mobile_completed.png`).
  - 9. "Üret Masasına Git" doğrudan ışınlanma butonunun OLMADIĞI ve tek çıkışın "Masadan Kalk / Sınıfa Dön" olduğu doğrulandı.
  - 10. Masadan kalkıldığında öğrencinin sınıfta, Öğren Masası'nın yanında kaldığı doğrulandı (`docs/assets/grade3_ogren_desktop_return_classroom.png` / `docs/assets/grade3_ogren_mobile_return_classroom.png`).
  - 11. `localStorage` üzerinde `dek_campus_v1_state` içinde `"ogren"` aşamasının kalıcı olarak kaydedildiği doğrulandı.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [7.9s] + `mobile-chrome` [7.7s]): Keşfet Masası'nın bozulmadan %100 çalıştığı doğrulandı.
- **`npm run build` (`vite build`)**: Geçti — **855ms** içinde hatasız üretim derlemesi üretildi.

## 2. Kanıt Ekran Görüntüleri (`docs/assets/`):
- **Masaüstü (Chromium)**:
  - `grade3_ogren_desktop_modal.png`: 2. Öğren Masası Dinle ve Bul arayüzü, sarı/altın teması, [Dinle] ve [Yavaş Dinle] butonları.
  - `grade3_ogren_desktop_completed.png`: İki etkinlik tamamlandıktan sonraki başarı ekranı ve 4 ifadenin özeti.
  - `grade3_ogren_desktop_return_classroom.png`: Masadan kalkış sonrası sınıfta Öğren Masası'nın yanında kalış.
- **Mobil Dokunmatik (Mobile Chrome)**:
  - `grade3_ogren_mobile_modal.png`: Mobil dokunmatik arayüzde Dinle ve Bul paneli.
  - `grade3_ogren_mobile_completed.png`: Mobilde başarı ve tamamlama ekranı.
  - `grade3_ogren_mobile_return_classroom.png`: Mobilde masadan kalkış sonrası sınıfta kalma durumu.

# Test ve Kalite Güvence Raporu — Sürüm 6.1.0 (Aşama 6.1: 3. Sınıf Keşfet Masası — "Greetings / Selamlaşma" Görsel Destekli Öğrenme ve Eşleştirme)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **97 / 97 test** (`src/test/walkable.test.tsx` [64 test] + `src/test/campus.test.tsx` [33 test], `4.8s`):
  - 62. 3. Sınıf Keşfet Masası: "GREETINGS (SELAMLAŞMA)" istasyon başlığı ve özel rozetini açar.
  - 63. "Greetings (Selamlaşma)": Bölüm A Keşfet (4 kart, Dinle/Yavaş), Bölüm B Eşleştir (ipucu, hata toleransı) ve sınıfa dönüş sunar.
  - 64. Diğer sınıflar veya diğer masalar bu akıştan etkilenmez, orijinal durumlarını korur.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [11.2s] + `mobile-chrome` [10.4s], toplam `26.8s`):
  - 1. Selçuklu Taç Kapı açıldı -> Yürünebilir Kampüs Avlusu'na girildi -> İngilizce Dünyası binasına girildi.
  - 2. Sınıf Seçim Panosu'ndan 3. Sınıf seçildi.
  - 3. 1. Keşfet Masası'na yüründü ve oturuldu.
  - 4. Bölüm A (Keşfet): 4 büyük çocuk dostu SVG görsel kartı (Hello, Good morning, Goodbye, Good night) görüntülendi (`docs/assets/grade3_greetings_desktop_modal.png` / `docs/assets/grade3_greetings_mobile_modal.png`).
  - 5. 4 kart tek tek dinlendi ([Dinle] ve [Yavaş Dinle] çift hızlı telaffuz desteği doğrulandı) ve Bölüm B kilidi açıldı.
  - 6. Bölüm B (Eşleştir): Karışık sırada sunulan İngilizce ifadeler ile görseller eşleştirildi; yanlış eşleşmede pedagojik ipucu ("Bu görsel günaydın selamını anlatıyor...") gösterildi, doğru eşleşmede kartlar kilitlendi.
  - 7. Tamamlama ekranı ve 4 ifadenin özet tablosu doğrulandı (`docs/assets/grade3_greetings_desktop_completed.png` / `docs/assets/grade3_greetings_mobile_completed.png`).
  - 8. "Öğren Masasına Git" doğrudan ışınlanma butonunun kaldırıldığı ve tek aksiyonun "Masadan Kalk / Sınıfa Dön" olduğu doğrulandı.
  - 9. Masadan kalkıldığında öğrencinin sınıfta, Keşfet Masası'nın hemen yanında kaldığı ve avluya/başka yere fırlatılmadığı doğrulandı (`docs/assets/grade3_greetings_desktop_return_classroom.png` / `docs/assets/grade3_greetings_mobile_return_classroom.png`).
- **`npm run build` (`vite build`)**: Geçti — **1.19s** içinde hatasız üretim derlemesi üretildi.

## 2. Kanıt Ekran Görüntüleri (`docs/assets/`):
- **Masaüstü (Chromium)**:
  - `grade3_greetings_desktop_modal.png`: 4 kartlı görsel keşif ve telaffuz ekranı.
  - `grade3_greetings_desktop_completed.png`: Eşleştirme sonrası başarı ve tamamlama ekranı.
  - `grade3_greetings_desktop_return_classroom.png`: Masadan kalkış sonrası sınıfta Keşfet Masası'nın yanında kalış.
- **Mobil Dokunmatik (Mobile Chrome)**:
  - `grade3_greetings_mobile_modal.png`: Dokunmatik ekranda 4 kartlı görsel keşif arayüzü.
  - `grade3_greetings_mobile_completed.png`: Dokunmatik tamamlama ve pekiştirme kartı.
  - `grade3_greetings_mobile_return_classroom.png`: Mobilde sınıfta kalış durumu.

# Test ve Kalite Güvence Raporu — Sürüm 5.1.3 (Aşama 5.1.3: 3. Sınıf Keşfet Masası — Gerçek Sinematik 2.5D Canlı Bahçe Simülasyonu)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **97 / 97 test** (`src/test/walkable.test.tsx` [64 test] + `src/test/campus.test.tsx` [33 test], `10.9s`):
  - 62. 3. Sınıf Keşfet Masası: "Hello! Tanışma Bahçesi" minyatür simülasyon başlığını ve özel rozetini açar.
  - 63. "Hello! Tanışma Bahçesi": 3 karakter (Ali, Ece, Can), Dinle + Yavaş Dinle, hata geri bildirimi ve 4 etkileşimli minyatür bahçe simülasyonu sunar (Ali ile selamlaşma, Ece ile ad sorma & kendini tanıtma, Can ile yaş sorma & bahçede 9 sayısını seçme, vedalaşma ve sınıfa dönüş).
  - 64. Diğer sınıflar veya diğer masalar Tanışma Bahçesi prototipinden etkilenmez, orijinal akışlarını korur.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [11.4s] + `mobile-chrome` [10.6s], toplam `27.5s`):
  - 1. Kapıdan girildi -> Avluya varıldı -> İngilizce sınıfına girildi.
  - 2. Sınıf Seçim Panosu'ndan 3. Sınıf seçildi.
  - 3. 1. Keşfet Masası'na yüründü ve oturuldu.
  - 4. Masanın üzerinde sinematik 2.5D minyatür bahçe açıldı; taş yol, kemer kapı, ağaçlar, çiçekler ve 3 canlı çocuk karakter doğrulandı (`grade3_hello_garden_desktop_modal.png` / `grade3_hello_garden_mobile_modal.png`).
  - 5. Karakterler doğrudan seçilebilir: Ali, Ece ve Can.
  - 6. 1. Selamlaşma: Ali ile konuşuldu; yanlış cevap ("Goodbye!") verilince hata geri bildirimi alındı; doğru cevap ("Hello!") ile ilerlendi.
  - 7. 2. Tanışma: Ece ile ad sorma ("What's your name?") ve hazır kâşif kimliğini tanıtma ("My name is Deniz.") tamamlandı.
  - 8. 3. Yaş Sorma ve Sayı Etkileşimi: Can "I'm nine." dedi; bahçedeki 9 sayısı belirlendi ve Can tebrik etti.
  - 9. 4. Vedalaşma: Karakterlerle "Goodbye!" denilerek vedalaşıldı; karakterler el sallayarak uğurladı.
  - 10. Tamamlama ekranı ve 4 temel ifadenin özeti doğrulandı (`grade3_hello_garden_desktop_completed.png` / `grade3_hello_garden_mobile_completed.png`).
  - 11. "Öğren Masasına Git" butonu bulunmadığı doğrulandı.
  - 12. "Masadan Kalk / Sınıfa Dön" butonuna basıldığında modal kapandı ve öğrencinin sınıfta, Keşfet Masası'nın hemen yanında kaldığı doğrulandı (`grade3_hello_garden_desktop_return_classroom.png` / `grade3_hello_garden_mobile_return_classroom.png`).
- **`npx playwright test e2e/stage51_tables.spec.ts --project=chromium`**: Geçti — **1 / 1 test** (`chromium` [11.6s]): Diğer 4 masa genel döngüsü, akıllı tahta koruma sistemi ve dış kapı çıkış akışının bozulmadan çalıştığı doğrulandı.
- **`npm run build` (`vite build`)**: Geçti — **1.37s** içinde hatasız üretim derlemesi oluşturuldu.

## 2. Test Kanıt Ekran Görüntüleri (`docs/assets/`):
- **Masaüstü Kanıtları**:
  - `grade3_hello_garden_desktop_modal.png`: 2.5D minyatür bahçe sahnesi, 3 çocuk karakter (Ali, Ece, Can), ahşap masa çerçevesi, Dinle & Yavaş Dinle butonları.
  - `grade3_hello_garden_desktop_completed.png`: 4 etkileşim tamamlandıktan sonraki tamamlama ekranı ve pedagojik özet.
  - `grade3_hello_garden_desktop_return_classroom.png`: Masadan kalkıldığında öğrencinin sınıfta Keşfet Masası'nın yanında kalışı.
- **Mobil Dokunmatik Kanıtları**:
  - `grade3_hello_garden_mobile_modal.png`: Mobil ekran boyutunda 2.5D minyatür bahçe simülasyonu ve dokunmatik etkileşim butonları.
  - `grade3_hello_garden_mobile_completed.png`: Mobil tamamlama ve başarı ekranı.
  - `grade3_hello_garden_mobile_return_classroom.png`: Mobilde masadan kalkış sonrası sınıfta kalma durumu.

# Test ve Kalite Güvence Raporu — Sürüm 5.1.2 (3. Sınıf Keşfet Masası: "Hello! Tanışma Bahçesi" Görsel, Konuşma Dili ve Telaffuz Desteği)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **97 / 97 test** (`src/test/walkable.test.tsx` [64 test] + `src/test/campus.test.tsx` [33 test], `7.2s`):
  - 62. 3. Sınıf Keşfet Masası: "Hello! Tanışma Bahçesi" prototip başlığını ve özel prototip rozetini açar.
  - 63. "Hello! Tanışma Bahçesi": En fazla 3 karakter (Elif, Can, Sen), çift hızlı telaffuz (`Dinle` & `Yavaş Dinle`), hece kılavuzu ve 3 adımlı sade tanışma akışı sunar.
  - 64. Diğer sınıflar veya diğer masalar Tanışma Bahçesi prototipinden etkilenmez, orijinal akışlarını korur.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts --workers=1`**: Geçti — **2 / 2 test** (`chromium` [6.3s] + `mobile-chrome` [7.6s], toplam `18.2s`):
  - 1. Kapıdan girildi -> Avluya varıldı -> İngilizce sınıfına girildi.
  - 2. Sınıf Seçim Panosu'ndan 3. Sınıf seçildi.
  - 3. 1. Keşfet Masası'na yüründü ve oturuldu.
  - 4. "Hello! Tanışma Bahçesi" sinematik sahnesi açıldı; Elif, Can ve Sen karakterleri, `Dinle` ve `Yavaş Dinle` butonları, okunuş kılavuzu (`he-LO`) doğrulandı (`grade3_hello_garden_modal.png`).
  - 5. 3 adımlı sade diyalog tamamlandı: `Hello!`, `What is your name?`, `Nice to meet you.`.
  - 6. Tamamlama ekranı ve öğrenilen ifadeler özet kartı doğrulandı (`grade3_hello_garden_completed.png`).
  - 7. "Masadan Kalk / Sınıfa Dön" butonuna basıldığında modal kapandı ve öğrencinin sınıfta, masanın yanında kaldığı doğrulandı (`grade3_hello_garden_return_classroom.png`).
- **`npm run build` (`vite build`)**: Geçti — **1.49s** içinde hatasız üretim derlemesi oluşturuldu.

## 2. Test Kanıt Ekran Görüntüleri (`docs/assets/`):
- `grade3_hello_garden_modal.png`: 3. Sınıf Keşfet Masası "Hello! Tanışma Bahçesi" 2.5D bahçe sahnesi, 3 karakter, çift hızlı ses dinleme düğmeleri ve okunuş kılavuzu.
- `grade3_hello_garden_completed.png`: Tanışma Bahçesi tamamlama ve öğrenilen ifadeler özet kartı.
- `grade3_hello_garden_return_classroom.png`: Masadan kalkıldığında öğrencinin sınıfta, masanın hemen yanında kaldığını kanıtlayan ekran görüntüsü.

# Test ve Kalite Güvence Raporu — Sürüm 5.1.1 (3. Sınıf Keşfet Masası: "Hello! Tanışma Bahçesi" Prototipi)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **97 / 97 test** (`src/test/walkable.test.tsx` [64 test] + `src/test/campus.test.tsx` [33 test], toplam `5.6 s`):
  - 62. 3. Sınıf Keşfet Masası: "Hello! Tanışma Bahçesi" prototip başlığını ve özel prototip rozetini açar.
  - 63. "Hello! Tanışma Bahçesi": En fazla 3 karakter (Elif, Can, Sen) ve 3 adımlı sade tanışma akışı sunar.
  - 64. Diğer sınıflar veya diğer masalar Tanışma Bahçesi prototipinden etkilenmez, orijinal akışlarını korur.
- **`npx playwright test e2e/grade3_hello_garden.spec.ts e2e/stage51_tables.spec.ts --workers=1`**: Geçti — **4 / 4 test**:
  - `grade3_hello_garden.spec.ts` (chromium & mobile-chrome): 3. sınıf panodan seçildi, Keşfet Masasına oturuldu, 3 karakterli diyalog tamamlandı, başarı ekranı görüntülendi ve sınıfa dönüldü (`grade3_hello_garden_modal.png`, `grade3_hello_garden_completed.png`, `grade3_hello_garden_return_classroom.png`).
  - `stage51_tables.spec.ts` (chromium & mobile-chrome): 4 masa genel döngüsü, akıllı tahta koruması ve dış kapı çıkış akışı tam korundu.
- **`npm run build` (`vite build`)**: Geçti — **1.10s** içinde hatasız üretim derlemesi oluşturuldu.

## 2. 3. Sınıf "Hello! Tanışma Bahçesi" Test Kanıt Ekran Görüntüleri (`docs/assets/`):
- `grade3_hello_garden_modal.png`: 3. Sınıf Keşfet Masası "Hello! Tanışma Bahçesi" 3 karakterli diyalog modalı.
- `grade3_hello_garden_completed.png`: Tanışma Bahçesi tamamlama ve öğrenilen ifadeler özet ekranı.
- `grade3_hello_garden_return_classroom.png`: Masadan kalkıldığında sınıfta, masanın yanında kalındığını kanıtlayan ekran görüntüsü.

# Test ve Kalite Güvence Raporu — Sürüm 5.1.0 (Aşama 5.1: İngilizce Sınıfında Dört Etkileşimli Masa ve Akıllı Tahta Koruması)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **94 / 94 test** (`src/test/walkable.test.tsx` [61 test] + `src/test/campus.test.tsx` [33 test], toplam `4.6 s`):
  - 58. `TableStationModal` dört aşama için doğru Selçuklu başlığını ve masa adını görüntüler.
  - 59. `TableStationModal` Escape tuşu ve masadan kalk düğmesi ile sınıfa döner.
  - 60. `classroomSceneRenderer` dört masa için Selçuklu levhalarını çizer.
  - 61. Akıllı tahta modalı sınıfa dönme işlevini ve başlığını korur.
- **`npx playwright test e2e/stage51_tables.spec.ts`**: Geçti — **2 / 2 test** (`chromium` [9.0s] + `mobile-chrome` [10.0s]):
  - 1. Sinematik Selçuklu giriş kapısı açıldı (`stage51_1_gate.png`).
  - 2. Avluda yürünebilir sinematik avlu ve binalar açıldı (`stage51_2_courtyard.png`).
  - 3. İngilizce sınıfına girildi; 4 masa Selçuklu levhalarıyla doğrulandı (`stage51_3_classroom_tables.png`).
  - 4. Sınıf seçimi yapılmadan önce Keşfet Masası'na yaklaşıldığında "Önce Sınıf Seçim Panosu'ndan sınıfını seç." uyarısı verildi.
  - 5. Sınıf Seçim Panosundan 5. sınıf seçildi ve kaydedildi.
  - 6. Keşfet Masası'na oturuldu, `1. KEŞFET MASASI` başlığıyla istasyon modalı açıldı (`stage51_4_table_kesfet.png`).
  - 7. Keşfet tamamlanmadan Öğren Masası'na gidildiğinde "Önce Keşfet Masası'ndaki etkinliği tamamlamalısın." uyarısı ile sıralı ilerleme kuralı korundu (`stage51_5_table_ogren_gated.png`).
  - 8. Akıllı tahtaya yaklaşıldığında eski görev akışı açılmadı, açılış ışığı sonrası etkinliklerin sınıftaki 4 masaya taşındığı bilgisi gösterildi (`stage51_6_smartboard_protected.png`).
  - 9. Sınıftan avluya dönüldü (`stage51_7_return_courtyard.png`).
  - 10. Avludan güney dış kapıya yürünerek kampüsten çıkış ve ilk giriş kapısı sahnesine tam döngüsel varış doğrulandı (`stage51_8_full_cycle_at_gate.png`).
- **`npm run build` (`vite build`)**: Geçti — **902ms** içinde hatasız üretim derlemesi oluşturuldu.

## 2. Aşama 5.1 Test Kanıt Ekran Görüntüleri (`docs/assets/`):
- `stage51_1_gate.png`: Sinematik Selçuklu Taç Kapı başlangıcı.
- `stage51_2_courtyard.png`: Sinematik yürünebilir avlu ve yönlendirmeler.
- `stage51_3_classroom_tables.png`: İngilizce sınıfı ve Selçuklu levhalı 4 masa.
- `stage51_4_table_kesfet.png`: 1. Keşfet Masası istasyon modalı.
- `stage51_5_table_ogren_gated.png`: Sıralı ilerleme kuralı (Önce Keşfet Masası uyarısı).
- `stage51_6_smartboard_protected.png`: Akıllı tahta koruma mesajı (Etkinlikler masalara taşındı).
- `stage51_7_return_courtyard.png`: Sınıftan avluya dönüş.
- `stage51_8_full_cycle_at_gate.png`: Dış kapıdan çıkış sonrası giriş kapısına tam döngü.

# Test ve Kalite Güvence Raporu — Sürüm 5.0.4 (Tek Görevli Düzeltme: Sınıf Seçim Panosu, Akıllı Tahta Kilidi ve Dış Kapı Çıkış Döngüsü)

## 1. Çalıştırıldı ve Geçti
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata** (strict TypeScript).
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **90 / 90 test** (`src/test/walkable.test.tsx` [57 test] + `src/test/campus.test.tsx` [33 test], toplam `4.5 s`):
- **`npx playwright test e2e/stage502_verify.spec.ts`**: Geçti — **2 / 2 test** (`chromium` [8.9s] + `mobile-chrome` [11.7s]):
  - 1. Sinematik Selçuklu giriş kapısı açıldı (`stage502_1_gate_initial.png`).
  - 2. Avluda sınıf seçimi kontrolü olmadığı (`toHaveCount(0)`) ve avlunun serbest keşfe hazır olduğu doğrulandı (`stage502_2_courtyard_nograde.png`).
  - 3. İngilizce Dünyası binası önüne gelinip "İngilizce Sınıfına Gir" tetiklendi (`stage502_3_enter_english_prompt.png`).
  - 4. İngilizce sınıfına girildi (`stage502_4_classroom_initial.png`).
  - 5. Henüz sınıf seçilmemişken akıllı tahtaya yaklaşıldığında "Önce Sınıfını Seç" ipucu ve tıklandığında "Önce sınıfını seç." uyarısı verilerek tahta açılması engellendi (`stage502_5_smartboard_locked_warning.png`).
  - 6. Akıllı tahtanın solundaki Selçuklu Sınıf Seçim Panosu'na yaklaşıldığında "Sınıfını Seç / Değiştir" ipucu açıldı (`stage502_6_grade_board_prompt.png`).
  - 7. Panoyla etkileşime girilip Selçuklu mimari ahşap/taş dokulu modalda 5. sınıf seçildi, başarıyla kaydedildi (`stage502_7_grade_board_modal.png`).
  - 8. Sınıf seçildikten sonra akıllı tahtaya yaklaşıldığında "Akıllı Tahtayı Aç" ipucu göründü ve tahta sorunsuz açıldı (`stage502_8_smartboard_opened.png`).
  - 9. Tahta kapatılıp "Avluya Dön" ile avluya dönüldü (`stage502_9_back_in_courtyard.png`).
  - 10. Avluda güneye dış kapıya yürünerek "Kampüsten Çık" etkileşim ipucu açıldı (`stage502_10_exit_gate_prompt.png`).
  - 11. Dış kapıdan çıkıldığında beyaz ekran veya bozulma olmadan giriş kapısı sahnesine dönüldü (`stage502_11_cycle_completed_at_gate.png`).
- **`npm run build` (`vite build`)**: Geçti — **886ms** içinde hatasız derlendi.

## 2. Test Kanıt Ekran Görüntüleri (`docs/assets/`):
- `stage502_1_gate_initial.png`: Sinematik Selçuklu Taç Kapı başlangıcı.
- `stage502_2_courtyard_nograde.png`: Avluda sınıf seçimi butonunun bulunmadığı ve serbest avlu görünümü.
- `stage502_3_enter_english_prompt.png`: İngilizce Dünyası kapısında etkileşim ipucu.
- `stage502_4_classroom_initial.png`: İngilizce sınıfı iç görünümü.
- `stage502_5_smartboard_locked_warning.png`: Sınıf seçilmeden akıllı tahta kilidi ve uyarısı.
- `stage502_6_grade_board_prompt.png`: Akıllı tahtanın solundaki Sınıf Seçim Panosu etkileşimi.
- `stage502_7_grade_board_modal.png`: Selçuklu mimari ahşap/taş dokulu Sınıf Seçim Panosu modalı.
- `stage502_8_smartboard_opened.png`: Sınıf seçimi sonrası akıllı tahtanın başarıyla açılışı.
- `stage502_9_back_in_courtyard.png`: Sınıftan avluya geri dönüş.
- `stage502_10_exit_gate_prompt.png`: Avluda güney dış kapı portalı ve "Kampüsten Çık" etkileşimi.
- `stage502_11_cycle_completed_at_gate.png`: Dış kapıdan çıkış sonrası giriş kapısı sahnesine döngüsel varış.

### Birim ve Entegrasyon Test Detayları:
  - **Aşama 5.0 & 5.0.2 Tek Girişli Yürünebilir Kampüs & Navigasyon Testleri (`campus.test.tsx` — 33 Test)**:
    1. Sinematik Taç Kapı Giriş Sahnesi: Aksaray Sultanhanı esinli görsel ve animasyonu atla düğmesi içerir
    2. Tek Giriş Akışı: İlk girişte Taç Kapı -> Karşılama/Sınıf Seçimi -> Yürünebilir Kampüs (çift giriş ve kuşbakışı harita butonları kaldırıldı)
    3. `/harita` adresi yönlendirme döngüsü veya 404 olmadan doğrudan anasayfaya (`/`) yönlendirir
    4. Öğrenme alanları ve gezinme bileşenlerindeki geri dönüş düğmeleri "Kampüs Avlusuna Dön" (`/`) hedefini korur
  - **Aşama 5.0 Ekran Üstü Kontroller ve Avlu Etkileşimi (`walkable.test.tsx` — 55 Test)**:
    53. Ekran üstü kontrollerde Sınıf Seçimi ve Ayarlar menüsü çalışır (2–7. sınıf geçişi, sesli anlatım açma/kapama), eski çift giriş butonları bulunmaz
    54. Yürünebilir kampüs avlusundaki 6 etkileşimli alanın (3 bina, pavyon, kiosk, şadırvan) yapılandırması eksiksizdir
    55. Sınıf içindeyken "Avluya Dön" hızlı çıkış düğmesi görünür ve tetiklenir
  - **Aşama 3, 4, 4.5 & 4.7 Yürünebilir Kampüs, Karakter ve Sınıf Görsel Dünya Testleri (52 Test)**:
    1. Karakter yön tuşlarıyla ve W, A, S, D ile doğru yönde hareket eder
    2. Çapraz hareket hızı normal hareket hızından fazla olamaz (Normalizasyon)
    3. Karakter bina ve engel sınırlarının içinden geçemez (Çarpışma algılama)
    4. Tıklanan ulaşılabilir noktaya otomatik yürür ve manuel hareket otomatik yürümeyi iptal eder
    5. Ulaşılamayan bir engel içine tıklandığında hata geri bildirimi verir
    6. İngilizce Dünyası kapısına yaklaşıldığında etkileşim bölgesi tetiklenir ve E tuşuyla eylem çalışır
    7. Mobil dokunmatik sanal yön kontrolleri (`setVirtualDirection`) çalışır
    8. Kamera sınırların dışına taşmaz ve karakteri takip eder
    9. Engel arkasındaki ulaşılabilir hedefe A* yol bulma rotası ve ara noktalar oluşturma
    10. Ulaşılamayan hedef (engelin içi) doğrudan reddedilir ve `onUnreachableTarget` tetiklenir
    11. Otomatik yürürken klavye yön tuşuna basıldığında rota derhal iptal edilir
    12. Otomatik yürürken mobil D-Pad ile yön verildiğinde rota derhal iptal edilir
    13. Akıllı tahta modalı açıkken (`pause`) karakter klavye tuşlarına tepki vermez
    14. Akıllı tahta modalı kapandığında (`resume`) karakter önceki konumunu korur
    15. SmartBoardModal Escape tuşu ile güvenli biçimde kapanır
    16. SmartBoardModal odak yönetimi (Focus Trap) ve Tab döngüsü sağlar
    17. Mobilde pointercancel ve pointerleave sonrasında hareket tamamen durur
    18. Farklı Canvas ve CSS boyutlarında (Responsive scale) tıklama koordinatları doğru hesaplanır
    19. Ekran boyutu değiştiğinde `updateDimensions` karakter ve kamerayı sahne sınırında tutar
    20. Mevcut iki öğrenme görevi ve sınıf düzeyleri veri bütünlüğünü korur
    21. A* Tek taraflı engelli çapraz köşe geçişi testi (Köşe kesme engellenmelidir)
    22. A* İki tarafı engelli çapraz köşe geçişi testi (Köşegen geçiş engellenmelidir)
    23. Karakter genişliğinden (18px) daha dar koridor testi (Geçiş engellenmelidir)
    24. Karakter genişliğinden (18px) geniş güvenli koridor testi (Geçişe izin verilmelidir)
    25. Başlangıç ve hedef aynı nokta olduğunda gereksiz hesaplama yapmadan doğrudan döner
    26. Yol pürüzsüzleştirme (smoothPath) engelleri kesmeyen geçerli rotalar üretir
    27. Karakter ara noktaları sırayla takip ederek hedefe ulaşır ve hedefe varınca durur
    28. Animasyon döngüsü duraklatma (pause): rAF çağrısı durur, animFrameId sıfırlanır ve sıfır yeni kare planlanır
    29. Animasyon döngüsü devam ettirme (resume): rAF çağrısı yeniden başlar ve delta sıçraması olmaz
    30. Akıllı tahta modalı Shift+Tab ile ilk elemandan son elemana döner ve kapatıldığında önceki aktif elemana odak iade edilir
    31. Tarayıcı sekmesi arka plana alındığında (visibilitychange) döngü durur, öne gelince yeniden başlar
    32. **Aşama 4: Karakterin dört yönde (down, up, left, right) çizimi ve yürüme/bekleme durumları hatasız çalışır**
    33. **Aşama 4: prefers-reduced-motion aktifken karakter ve çevre animasyonları güvenle çizilir**
    34. **Aşama 4: Kampüs avlusu zemin, Selçuklu yıldız meydanı, binalar ve peyzaj unsurları hatasiz çizilir**
    35. **Aşama 4: İngilizce sınıfı zemin, pencereler, akıllı tahta (kapalı, açılıyor, açık) ve sıralar hatasız çizilir**
    36. **Aşama 4: Karakterin görsel temas noktası AABB çarpışma kutusu sınırlarıyla (DEFAULT_HITBOX) uyumludur**
    37. **Aşama 4.2: Katmanlı zemin, Y-Sorting varlıklar ve ön plan saçağı hatasız çizilir**
    38. **Aşama 4.2: Y-Sorting derinlik sıralaması: Karakter kuzeydeyken varlığın arkasında, güneydeyken önünde çizilir**
    39. **Aşama 4.2: İngilizce Dünyası binası görsel varlık yüklendiğinde drawImage ile çizilir**
    40. **Aşama 4.2: İngilizce Dünyası binası AABB çarpışma sınırları ve kapı etkileşim koordinatı doğrulanır**
    41. **Aşama 4.3: Tüm bağımsız 2,5B avlu varlıkları (Keşif, Kütüphane, Şadırvan, Pano, Köşk, Ağaçlar) yüklendiğinde drawImage ile çizilir**
    42. **Aşama 4.3: Avlu binaları ve etkileşimli unsurların AABB çarpışma ve konum hizalaması korunur**
    43. **Aşama 4.4: Öğrenci karakteri görsel atlası (character_student_atlas.png) yüklendiğinde drawImage ile kırpılarak çizilir**
    44. **Aşama 4.4: Karakter yönleri (down, up, right, left) sprite atlasında doğru satır indeksleriyle (0, 1, 2, 3) eşleşir**
    45. **Aşama 4.4: Karakter yürüme animasyon döngüsü ve bekleme (idle) durumu sprite atlası karelerini doğru sırayla kullanır**
    46. **Aşama 4.5: Karakter ölçek seçenekleri tanımlıdır ve seçilen %15 ölçek (53x67 px) zemin hizasını (y + 18) korur**
    47. **Aşama 4.5: Çapraz yön hareketinde histerezis eşiği gereksiz satır titremesini (jitter) önler**
    48. **Aşama 4.5: Çok katmanlı temas ve yönlü sabah güneşi gölgeleri çizilir**
    49. **Aşama 4.7: Sınıf arka planı, kürsü, kitaplık ve sıralar bağımsız PNG varlıklarıyla drawImage ile çizilir**
    50. **Aşama 4.7: Sınıf içi Y-Sorting derinlik sıralaması: Karakter sıranın kuzeyindeyken arkasında, güneyindeyken önünde çizilir**
    51. **Aşama 4.7: Akıllı tahtanın 3 bağımsız ekran durumu (kapalı, açılıyor, aktif) ilgili ekran görsel varlığıyla çizilir**
    52. **Aşama 4.7: Tavandan sarkan Selçuklu pirinç fenerleri ve ışık huzmesi atmosferi (renderClassroomForeground) hatasız çizilir**
  - **Mevcut Kampüs ve Pedagoji Testleri (`campus.test.tsx` — 29 Test)**:
    - 2–7. sınıf başlangıç parametrelerinin (`gradeProfiles.ts`) doğrulaması
    - Onaylı karşılama metni, karma dil seslendirme segmentleri (`tr-TR` / `en-US` / `tr-TR`) ve rehber sorularının harfiyen korunması
    - Görev aşamalarının (`KEŞFET → ÖĞREN → ÜRET → PAYLAŞ`) doğrulanması
    - 3 öğrenme alanı + 2 yardımcı işlev ayrımı
    - Ortaokul İngilizce 5 kelime ve örnek cümle doğrulaması (`Kapıların Anlattığı Hikâye` ve `Aksaray Kültürel Miras Rotası`)
    - Aksaray Kültürel Miras Rotası için onaylı 4 durak (Sultanhanı Kervansarayı, Eğri Minare / Kızıl Minare, Zinciriye Medresesi, Ihlara Vadisi ve Melendiz Çayı), Ulu Cami kapsam dışılığı, 2. sınıf (`Arch` + tek şekil) ve 6. sınıf (5 kelime + yalnızca yazılı anlatım) tam akış testleri
    - Tasarım Sistemi belirteçleri, 2–7. sınıf yaşa uyarlanabilir görsel dil kuralları, yeniden kullanılabilir UI bileşenleri (`CampusButton`, `CampusCard`, `CampusProgressBar`, `CampusBadge`), `AnatolianMotifSvg` ve `/tasarim-sistemi` ön izleme doğrulamaları
    - Bozuk `localStorage` JSON verisinde çökmeme ve bellek yedeğine geçiş
    - Bilinmeyen/gelecek şema sürümünde mevcut veriyi silmeme
    - `clearAllCampusData()` işlevinin yalnızca `dek_` önekli anahtarları silmesi
    - `IndexedDB` yokluğunda `saveArtifact()` çağrısının `persisted: false` ve `storageLocation: 'session-only'` dönmesi
    - `evaluateOriginalProduction()` ile boş tuval / noktasız çizim / boşluk veya yalnız noktalama/rakam (`!!!`, `...`, `12345`) metin engelinin ve tek mod geçerliliğinin doğrulanması
    - `MissionRunnerView` içinde boş/yalnızca isim/yalnızca noktalama girişiyle `Paylaş` adımının engellenmesi, 2. ve 7. sınıf araç/cümle başlangıcı farkı, kaydetme ile tamamlamanın ayrılması ve IndexedDB başarısızlığında kaybolma uyarısı + belirgin PNG düğmesi gösterimi
    - `CampusMapView` içinde 5 merkez taş yolunun (`plaza-*`) render edilmesi ve `connectedToIds` verisinin korunması
    - `JourneyView` içinde Görevlerim, Öğrenme Yolculuğum ve Çalışmalarım bölümlerinin render edilmesi
    - `speechSynthesis` olmayan ortamda seslendirme servisinin çökmeden metin yedeği dönmesi
    - `GuideDialogueCard` ekrandaki metinle aynı karma dil segmentlerini seslendirme servisine göndermesi
    - Giriş kapısı, karşılama avlusu, iki adımlı "Verilerimi Sil" ve üst gezinme çubuğu testleri
- **`npm run build` (`vite build`)**: Geçti — Vite 8.3.8 ile `860 ms` içinde derlendi (`2122` modül, dinamik `React.lazy` kod bölme etkin; `WalkableCampusView` parça boyutu A* ve Aşama 4 görsel çizicileri dahil yalnızca `48.09 kB` / `gzip: 13.06 kB`).
- **`npm run test:e2e` (`playwright test`)**: Geçti — `e2e/campus.spec.ts` **10 / 10** geçti (`16.4 s`, Chromium + Mobile Chrome):
  - `[chromium]` (`10.0 s`) ve `[mobile-chrome]` (`11.1 s`): Kapı → onaylı karşılama → 5. sınıf → rehberli tur → 5 yollu harita → keşfet → öğren (yönlendirici ve olumlu geri bildirim) → boş üretim engeli → alan gezintisinde ilerleme korunması → şekil/malzeme/gerekçeli anlatım üretimi → PNG indirmeden görevi tamamlama → Yolculuğum 3 bölüm ve eser inceleme penceresi → iki adımlı Verilerimi Sil ve boş durum doğrulaması.
  - `[chromium]` (`5.9 s`) ve `[mobile-chrome]` (`5.5 s`): 2. sınıf akışı (basit çizim araçları + fareyle serbest çizim + isteğe bağlı yazı), `360×740`, `390×844`, `768×1024`, `1280×840` ekranlarında `0` yatay taşma, `390 px` ekranda `44×44 px` altı hedef olmaması ve klavye yön tuşlarıyla şekil taşıma.
  - `[chromium]` (`8.5 s`) ve `[mobile-chrome]` (`7.3 s`): Aşama 2 Aksaray Kültürel Miras Rotası (`Gezi ve Keşif` 4 durak kontrolü, Ulu Cami'nin aktif rotada yer almayıp Yakında notunda kalması, 5. sınıf `KEŞFET → ÖĞREN → ÜRET → PAYLAŞ` akışı, tek yazılı üretimle tamamlama, `390×844` ve `1280×840` taşmasızlık kontrolü, `Yolculuğum` kaydı doğrulaması).
  - `[chromium]` (`2.2 s`) ve `[mobile-chrome]` (`1.7 s`): Tasarım Sistemi ön izlemesi (`/tasarim-sistemi`) sınıf uyarlama, motifler, ilerleme göstergesi, `390×844` / `1280×840` sıfır yatay taşma ve `44×44 px` altı hedef olmaması kontrolü.
  - `[chromium]` (`6.5 s`) ve `[mobile-chrome]` (`5.1 s`): **Aşama 3 Yürünebilir Kampüs ve Akıllı Tahta Entegrasyonu**: `/yuruyus` başlangıç görünümü ve canvas doğrulaması, `Doğrudan Sınıfa Gir` ile İngilizce sınıfına geçiş, sınıf içinde akıllı tahtaya yürüme, `[E] Etkileşimi Başlat` ile akıllı tahta açılış animasyonu, modal içinde `Kapıların Anlattığı Hikâye` görevinin açılması, **Escape tuşuyla güvenle modal kapatma**, `Kuşbakışı Harita` butonuna basılarak haritaya geçiş, haritadan `Yürüyerek Keşfet` ile avluya dönüş, mobil `390×844` ekranında dokunmatik D-Pad görünürlüğü.

## 2. Çalıştırılamayan Testler
- Yok. Birim/entegrasyon (`vitest`) ve uçtan uca tarayıcı (`playwright`) testlerinin tamamı çalıştırıldı ve geçti.

## 3. Gerçek Cihazda Elle Denenecekler
- 4 yıllık giriş seviyesi Android telefon ve tablet üzerinde dokunmatik yön tuşları (D-Pad), tıklayarak yürüme ve 44×44 px dokunma hedefleri.
- Gerçek cihaz tarayıcılarında `speechSynthesis` ile `tr-TR` ve `en-US` ses kalitesi ve ses bulunmadığında gösterilen yedek mesaj.
- İndirilen tek PNG çıktısında uzun Türkçe metinlerin (`ç, ğ, ı, İ, ö, ş, ü`) kesilmeden satır kaydırma ve görsel bütünlük kontrolü.
- Ekran okuyucu (TalkBack / VoiceOver / NVDA) ile klavye gezinmesi ve WCAG 2.2 AA kontrast/odak kontrolü.
- Akıllı tahta modalı açılış animasyonunun düşük donanımlı cihazlarda kare atlamadan (60fps) oynatılması.

## 4. Çizim ve Oyun Yüzeyinin Erişilebilirlik Sınırları
- `DrawingCanvasStudio` ve `WalkableCanvasEngine` içindeki `<canvas>` yüzeyleri doğası gereği grafik odaklıdır; pikseller ekran okuyucuya doğrudan metin olarak aktarılamaz.
- Bu sınırı aşmak amacıyla:
  - Yürünebilir sahnede ekran okuyucu ve klavyeyle yönlendirme yapamayan öğrenciler için `Doğrudan Sınıfa Gir` ve `Kuşbakışı Harita` gibi erişilebilir HTML buton alternatifleri sunulmuştur.
  - Akıllı tahta modalı `role="dialog"` ve `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, Focus Trap ve Escape desteği ile erişilebilir kılınmıştır.
  - Çizim stüdyosunda hazır şekiller, klavyeyle taşıma ve metin tabanlı gerekçeli anlatım alanları korunmaktadır.

## 5. Paket Boyutu Ölçümü (Vite Derleme Çıktısı — Kod Bölme Sonrası)
- `dist/index.html`: `1.01 kB` (`gzip: 0.47 kB`)
- `dist/assets/index-XN61vt9h.css`: `56.95 kB` (`gzip: 9.20 kB`)
- `dist/assets/index-Bg2oYn_I.js` (ana giriş paketi): `333.72 kB` (`gzip: 104.47 kB`) — sayfa bazlı dinamik `React.lazy` kod bölme ile başlangıç paketi son derece hafiftir.
- **Yürünebilir Sahne Paketi (`WalkableCampusView-BJjd90Vt.js`)**: Yalnızca **32.09 kB** (`gzip: 9.31 kB`) — A* yol bulma ve string-pulling dahil Phaser'a (1.28 MB) kıyasla ~35 kat daha küçüktür ve yalnızca `/yuruyus` rotasına girildiğinde yüklenir.
- İsteğe bağlı diğer sayfa parçaları: `MissionRunnerView` (`71.85 kB` / `gzip: 16.61 kB`), `DesignSystemPreviewView` (`23.55 kB` / `gzip: 7.03 kB`), `JourneyView` (`19.01 kB` / `gzip: 4.67 kB`), `CourtyardWelcomeView` (`13.97 kB` / `gzip: 3.68 kB`), `LearningAreaView` (`12.47 kB` / `gzip: 2.89 kB`), `CampusMapView` (`13.28 kB` / `gzip: 3.90 kB`), `CampusGateView` (`3.63 kB` / `gzip: 1.58 kB`).
- Harici yazı tipi, CDN, üçüncü taraf izleyici ve harici API isteği sıfırdır.

## Samanyolu’nda Yolculuk — 7 Aralık 2026

- Önceki altı istasyonlu sürümün kayıtlarıdır; güncel sonuçlar belgenin başındadır.

## Halka Kapsama Düzeltmesi — 9 Aralık 2026
- `npx tsc --noEmit`: hatasız. `eslint src`: 20 hata / 4 uyarı (önceki değerle aynı, yeni sorun yok).
- `vitest run` (PowerShell): tüm dosyalar; eski "halka tam kendisidir" varsayımını sınayan üç test yeni sözleşmeye (halka + yaklaşma payı) göre güncellendi.
- `e2e/halka_duvar.spec.ts` Chromium: geçti (yukarı ok basılı tut → ipucu kalır → E ile Kervansaray görevi açılır).

## Telefonda Yön Tuşları — 10 Aralık 2026
- typecheck temiz; lint 20 hata / 4 uyarı (değişmedi); build başarılı.
- vitest 378/378 (yeni: `touchPadVisibility.test.tsx`; 17. test dar ekran + açma düğmesiyle güncellendi).
- Chromium e2e (`--workers=2`): 61/61 (57 mevcut + `e2e/telefon_dpad.spec.ts` 4 senaryo). `campus.spec.ts` içindeki 390 px beklentisi "varsayılan gizli, düğmeyle açılır" olarak güncellendi.
- Ekran görüntüleri (360×640, 390×844, 412×915, 844×390; kapalı/açık): `ekran-goruntuleri/telefon-dpad/` (depoya eklenmedi).

## Tuz Gölü Sanal Gezisi — 11 Aralık 2026
- typecheck temiz; lint 20 hata / 4 uyarı (değişmedi); build başarılı (gezi parçası `VirtualToursView` ≈ 80 kB, gzip ≈ 26 kB).
- vitest 382/382 (yeni `virtualTours.test.tsx`: veri, açı dönüşümü, ilerleme kaydı/temizliği, liste ve görev ekranı).
- Chromium e2e (`--workers=2`) 58/58. Yeni `e2e/tuz_golu_gezisi.spec.ts` (1920×1080): masadan açılış, klavyeyle 6 durak, tüm bilgi kartları ve sesli dinle (konuşma motoru taklit), bitiş ve rozet, geri ok, ilerleme noktası, Masadan Çık → masa önü, yeniden girişte devam. `production_rooms.spec.ts` Gezi Yap beklentisi "Sanal Geziler" olarak güncellendi.
- Ekran görüntüleri (1920×1080, 390×844, 844×390; yer tutucu ve geçici örnek fotoğraflarla): `ekran-goruntuleri/tuz-golu/` (depoya eklenmedi). Örnek fotoğraflar denemeden sonra kaldırıldı.
- Elle denenmedi: gerçek akıllı tahta (Pardus ETAP), gerçek telefon/tablet, jiroskop izin akışı (iOS), gerçek ses motoru, 8K görsel seçimi.
- Gerçek fotoğraflarla (11 Aralık 2026, ikinci tur): typecheck temiz; lint 20 hata / 4 uyarı (hiçbiri bu dalın kodundan değil); build başarılı. `virtualTours.test.tsx` 7/7. `tuz_golu_gezisi.spec.ts` 2/2 (ana akış artık gerçek fotoğraflarla; yeni test: Türkçe ses yokken "Sesli dinle" pasif ve not görünür, fotoğraf 404 olunca yer tutucu görünür).
- Arkada kalan (bakıştan 90°'den uzak) sıcak noktaları Pannellum gizler; Tab yalnız görünenlere ulaşır, öğrenci ok tuşlarıyla dönerek diğerlerini bulur. e2e bu yüzden ok tuşuyla döner.
- Her durağın açılış ve sıcak nokta ekran görüntüleri: `ekran-goruntuleri/tuz-golu/{1920x1080,390x844,844x390}/` (depoya eklenmez). 1920×1080'de yalnız durak 6 geri ok görüntüsü alınamadı (otomatik döndürme yardımcısı hedefi ıskaladı); aynı ok telefon boyutlarında kontrol edildi.
