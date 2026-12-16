# Dijital Öğrenme Kampüsü — Genel Denetim

| | |
|---|---|
| **Denetlenen commit** | `c93ebee70ed20499f75353c694f4a9a60fe8fe7e` (`main`, 15 Aralık 2026 04:34 UTC) |
| **Canlı site** | Aynı derleme: canlıdaki giriş dosyası (`index-NlGUts5m.js`) yerel derlemeyle aynı karma adını taşıyor |
| **Denetim tarihi** | 15 Aralık 2026 |
| **Ortam** | Linux bulut makinesi (2 çekirdek, ekran kartı yok), Node 22, Chromium 158 (başsız), Playwright 1.65.1, axe-core, Lighthouse 13.8 |
| **Değişiklik** | Yalnız `docs/inceleme/` altına yazıldı. Kod, test, yapılandırma ve görsellere dokunulmadı |

## Ne yapılamadı

- **Gerçek cihaz denenmedi.** Telefon, akıllı tahta (Pardus) ve iOS/Safari yok. Boyut ve dokunma Chromium'da taklit edildi.
- **Ekran okuyucu denenmedi.** NVDA, TalkBack ve VoiceOver yok. Yalnız axe, erişilebilir adlar ve odak sırası ölçüldü.
- **Ses dinlenmedi.** Ses düğmesinin durumu her sahnede sınandı; Türkçe ses kalitesi, kadın/erkek ses değişimi ve kayıt hızı dinlenerek sınanmadı. Test tarayıcısında Türkçe ses yok.
- **Rota Aksaray ve Kesirleri Kodluyorum'un içi denetlenmedi.** Denetim ortamının ağı bu iki adrese kapalı. Bu sayede engelli ağda ne olduğu görüldü (D-003).
- **Canlı sitede Lighthouse koşulamadı.** Canlıda yalnız `/ogretmen` sayfası açıldı; başlıklar ve yükleme süresi alındı. Lighthouse yerel üretim derlemesinde koşuldu.
- **Her meslek tarayıcıda sonuna kadar oynanmadı.** Bitirilenler: Astronot, İtfaiyeci ve Mimar (köşkün tamamlanması), Tuz Gölü (yatay telefon hariç), Ziraat Mühendisi (e2e). Diğerlerinde giriş, ilk adımlar ve çıkış denendi; bitiş akışları yalnız birim testleriyle destekleniyor. İngilizce'de 1. aşama Keşfet masasının açılışı ve Sultanhanı diyalogları görüldü; 2–5. aşamalar ve cami duraklarının son adımları tarayıcıda tek tek bitirilmedi.
- **Bilimsel bilgiler kaynaktan doğrulanmadı.** Yalnız işaretlendi.
- Kaynak kodu bu depoda olmayan paketlerin (Gökyüzünün Ressamı, Güneş Sistemi) yalnız derlenmiş hâli incelendi.

## Yönetici özeti: en kritik 10 bulgu

1. **D-001** (15 Aralık'ta giderildi): Doktor sahnesinde telefonda çocuk yönergesiz kalıyor; alması gereken stetoskop ekranda görünmüyor.
2. **D-002** (15 Aralık'ta giderildi, önemi Düşük yapıldı): Kılavuz "izleme yoktur" diyordu ama canlı sitede Vercel ziyaret sayacı çalışıyor.
3. **D-003** (15 Aralık'ta giderildi): Okul ağı Kesirleri Kodluyorum'u ya da Rota Aksaray'ı engellerse çocuk boş ekran görüyor, hata iletisi çıkmıyor.
4. **D-004** (15 Aralık'ta giderildi): Mimar sahnesinde yatay telefonda seçim paneli köşkü tamamen kapatıyor.
5. **D-005** (15 Aralık'ta giderildi): Gökyüzünün Ressamı telefonda oynanamıyor; düzeltme dalı hâlâ birleştirilmemiş.
6. **D-006** (15 Aralık'ta giderildi): Cami şadırvan ve revak duraklarında işaretler telefonda yönergenin üstüne biniyor.
7. **D-007** (15 Aralık'ta giderildi): Tarayıcı testlerinin 49'u düşüyor; çoğu eski sayfaları denetliyor, yani güvenlik ağı büyük ölçüde çalışmıyor.
8. **D-013**: Çocuğun avluda gördüğü ilk öneri "Kampüsten Çık".
9. **D-024**: İngilizce sınıfındaki akıllı tahtada harfleri bozuk, üst üste binmiş yazı var.
10. **D-008 ve D-012**: Uygulama rozet veriyor ve çocuğa yazı yazdırıyor; kılavuz ikisinin de olmadığını söylüyor.

**Genel durum iyi.** 24 sahnenin hepsine dört boyutta girildi, çıkışsız ekran bulunmadı, denenen dönüşlerde konum doğru, ses düğmesi 92 denemenin 92'sinde çalıştı. Uygulamanın kendi dosyalarında 404 ya da çökme görülmedi. Lint 0 hata, 531 birim testinin hepsi geçiyor, bellek sızıntısı belirtisi yok.

## Bulgu sayıları

| Alan | Kritik | Yüksek | Orta | Düşük | Toplam |
|---|---|---|---|---|---|
| içerik | 0 | 0 | 5 | 3 | 8 |
| mobil | 1 | 3 | 2 | 1 | 7 |
| işlev | 0 | 1 | 4 | 1 | 6 |
| pedagoji | 0 | 0 | 5 | 1 | 6 |
| erişilebilirlik | 0 | 0 | 5 | 1 | 6 |
| kod | 0 | 0 | 1 | 4 | 5 |
| gizlilik | 0 | 0 | 1 | 3 | 4 |
| performans | 0 | 0 | 2 | 1 | 3 |
| test | 0 | 1 | 0 | 0 | 1 |
| **Toplam** | 1 | 5 | 25 | 15 | 46 |

## Bulgular

Önem ölçütü istekteki gibidir. D-001 "çocuk takılıyor" nedeniyle Kritik sayıldı. D-002 ilk raporda beyan riski nedeniyle Kritikti; proje sahibinin kararı ve metinlerin düzeltilmesi üzerine 15 Aralık 2026'da Düşük yapıldı. Emek: S yarım güne kadar, M 1–3 gün, L bir haftaya yakın (tahmin).

| Kimlik | Alan | Önem | Bulgu | Konum | Kanıt | Yeniden üretme | Önerilen çözüm | Emek | Bilinen |
|---|---|---|---|---|---|---|---|---|---|
| D-001 | mobil | Kritik | **[Giderildi, 15 Aralık 2026, `main` e6331bc] Doktor sahnesinde konuşma balonu kapanınca ekranda ne yapılacağını söyleyen yazı kalmıyor; telefonda stetoskop da ekran dışında ve yön oku yok. Görünen tek halka çıkış halkası.** | `src/features/walkable/useDoctorVisit.ts:268` (pickup adımı), `src/data/doctorVisitContent.ts:13`; sahne `discovery_doctor`, 412×915. Yatayda stetoskop Menü düğmesinin altında kalıyor. | [doktor-dikey](gorseller/doktor-dikey.jpg) [doktor-yatay](gorseller/doktor-yatay.jpg) | Telefon dikey → Hayalden Gerçeğe → Doktor → iki balonun kapanmasını bekle | "Stetoskobu al" yönergesini kalıcı göster; ekran dışı hedef için yön oku ekle (Ay ve Mimar sahnelerinde var) | S | hayır |
| D-002 | gizlilik | Düşük | **[Giderildi, 15 Aralık 2026, `main` 47009ef] Canlı sitede Vercel Web Analytics çalışıyor. Öğretmen kılavuzu "izleme yoktur" diyor, AGENTS.md "analitik veya izleyici eklenmez" diyor. Beyan ile gerçek uyuşmuyor. Koddaki nota göre çerez kullanmıyor; bu, ayrıca doğrulanmadı.** | `src/main.tsx:4,15`, `package.json`, `src/data/ogretmenKilavuzu.ts:222`, `AGENTS.md` §4.1 | Canlı sitede ağ kaydı: `/_vercel/insights/script.js` (200) ve `/_vercel/insights/view` isteği gönderildi | Canlı `/ogretmen` sayfasını aç → ağ sekmesinde `insights` ara | Proje sahibi karar vermeli: ya kaldır ya da kılavuz, AGENTS.md ve README metnini gerçeğe göre düzelt. **Yapılan:** sayaç kaldı; kılavuz, README, AGENTS.md ve GEMINI.md düzeltildi | S | hayır |
| D-003 | işlev | Yüksek | **[Giderildi, 15 Aralık 2026, `main` 1b856c9] Dış etkinlikler (Kesirleri Kodluyorum, Rota Aksaray) ağda engellenirse ekran boş kalıyor, hata ekranı çıkmıyor. Çerçevenin `load` olayı engelli sayfada da geldiği için durum "hazır" sayılıyor.** | `src/features/walkable/components/WorkshopTablePanel.tsx:45`, `src/features/learning-areas/LearningAreaView.tsx:67`; dört boyut | [atolye-bos](gorseller/atolye-bos.jpg) [rota-bos-dikey](gorseller/rota-bos-dikey.jpg); ağ kaydı: `ERR_TUNNEL_CONNECTION_FAILED`, 16 sn sonra da boş. Normal Chrome kendi hata sayfasını gösterebilir (tahmin). | İki adresi ağda engelle → masadan etkinliği aç | Etkinlikten `postMessage` ile "hazırım" iletisi bekle; gelmezse mevcut hata ekranını göster. **Yapılan:** Kesirleri Kodluyorum'da "hazır" iletisi, Rota Aksaray'da site görseli denetleniyor; gerçek okul ağında denenmedi | M | hayır |
| D-004 | mobil | Yüksek | **[Giderildi, 15 Aralık 2026, `main` 15df71a] Mimar sahnesinde yatay telefonda seçim paneli köşkün üstünü kaplıyor. Çocuk neyi tamamladığını göremiyor. Son ekranda "Sınıfa Dön" düğmesi köşkün kapısının önünde duruyor.** | `src/features/walkable/components/ArchitectExperienceView.tsx:661`; 844×390 | [mimar-yatay](gorseller/mimar-yatay.jpg) [mimar-son-yatay](gorseller/mimar-son-yatay.jpg) | Yatay telefon → Mimar → parça seçimi | Yatayda paneli yana al ya da tek satır küçük kart yap | M | hayır |
| D-005 | mobil | Yüksek | **[Giderildi, 15 Aralık 2026, `main` a1481f9: etkinlik baştan yapıldı, eski paket silindi] Gökyüzünün Ressamı telefonda kullanılamıyor: paneller gökyüzünü kapatıyor, alt çubuk "Dinle" düğmesinin üstüne biniyor; yatayda çizim alanı görünmüyor.** | `public/gokyuzunun-ressami/` (derlenmiş); 412×915 ve 844×390 | [ressam-dikey](gorseller/ressam-dikey.jpg) [ressam-yatay](gorseller/ressam-yatay.jpg) | Telefon → Gözlemevi → Yıldızlar ve Takımyıldızları | `fix/gokyuzu-ressami-telefon` dalını inceleyip birleştir | M | evet |
| D-006 | mobil | Yüksek | **[Giderildi, 15 Aralık 2026, `main` 15df71a] Cami şadırvan ve revak duraklarında sahne işaretleri telefonda panelin üstüne biniyor; yönerge metni ve yatayda "Dinle" düğmesi örtülüyor.** | `src/features/walkable/components/MosqueCourtyardActivities.tsx:12` (işaret stili `z-30`); duraklar 2 ve 3 | [cami-sadirvan-dikey](gorseller/cami-sadirvan-dikey.jpg) [cami-revak-dikey](gorseller/cami-revak-dikey.jpg) [cami-sadirvan-yatay](gorseller/cami-sadirvan-yatay.jpg) | Telefon → Cami avlusu → 2. veya 3. durak | Bu iki durakta da alt panel düzenini kullan (5, 6, 7, 9, 10 ve 11. duraklarda var) | S | hayır |
| D-007 | test | Yüksek | **[Giderildi, 15 Aralık 2026, `main` 15df71a] E2E paketi güncel uygulamayı denetlemiyor: 202 testten 149 geçti, 49 düştü, 4 koşmadı. Düşenler tek işçiyle yeniden koşuldu; 48'i yine düştü. Testler kapatılan sayfalara (`/yolculugum`, `/gorev/...`) ve değişen düğme adlarına bakıyor. Mola önerisinin çalışan tarayıcı testi kalmadı.** | `e2e/mola_onerisi.spec.ts:24`, `e2e/campus.spec.ts`, `e2e/production_rooms.spec.ts:57`, `e2e/student_profiles_maintenance.spec.ts`, `e2e/cihaz_profilleri.spec.ts` | İki e2e koşusu; ayrıntı bölüm 8 | `npx playwright test --workers=2`, sonra `--last-failed --workers=1` | Önce eski testleri güncelle veya sil, sonra CI'ye küçük bir duman paketi ekle | L | kısmen |
| D-008 | pedagoji | Orta | **[Giderildi, 15 Aralık 2026, `main` 3d76876] Tuz Gölü gezisi bitince "Tuz Gölü Kâşifi" rozeti veriliyor ve gezi kartında "Rozet: …" yazıyor. Kural ve kılavuz "rozet yoktur" diyor.** | `src/features/virtual-tours/VirtualToursView.tsx:131,169`, `src/data/virtualTours.ts:66` | [tuz-rozet](gorseller/tuz-rozet.jpg) | Gezi Yap → 6 durağı bitir | Rozeti kaldır, "Öğrendiklerim" özetini bırak | S | hayır |
| D-009 | pedagoji | Orta | **[Giderildi, 15 Aralık 2026, `main` 3d76876] Bazı etkinliklerde ilerleme sayacı ve ödül dili var: "Görev 1/5", "1/4", "(0/4)", "Tebrikler! … 🏆".** | `FirefighterVisitOverlay.tsx:30`, `src/data/architectExperienceConfig.ts:82`, `Grade3OgrenStationView.tsx:610`, `Grade3UretStationView.tsx:786`, `Grade3PaylasStationView.tsx:748` | [itfaiye-gorev-sayaci](gorseller/itfaiye-gorev-sayaci.jpg) [ingilizce-kesfet](gorseller/ingilizce-kesfet.jpg) | İtfaiyeci, Mimar, İngilizce masaları | Kuralın adım göstergesini kapsayıp kapsamadığına karar ver; kupa simgelerini kaldır | S | hayır |
| D-010 | pedagoji | Orta | **[Giderildi, 16 Aralık 2026, `main` 1495c6e] "En fazla 3 adım" kuralını aşan görevler: İtfaiyeci 5 adım, Mimar 4 seçim. Kılavuz "Her etkinlik en fazla 3 adımdır" diyor.** | `src/data/firefighterStationContent.ts:48-80`, `src/data/architectExperienceConfig.ts:82-85`, `src/data/ogretmenKilavuzu.ts:41` | [itfaiye-gorev-sayaci](gorseller/itfaiye-gorev-sayaci.jpg) [mimar-yatay](gorseller/mimar-yatay.jpg) | İki sahneyi baştan sona oyna | Adımları birleştir ya da kılavuz cümlesini düzelt | M | hayır |
| D-011 | pedagoji | Orta | **[Giderildi, 15 Aralık 2026, `main` 3d76876 ve 5779abb] "Yanlış" dili iki yerde geçiyor: "Yanlış seçimde ipucuna bakıp…" ve Güneş Sistemi'nde "Yanlış yerdekileri sıradan çıkarıp…".** | `src/data/earthSunMoonActivity.ts:55` (`EarthSunMoonModal.tsx:435`), `public/gunes-sistemi/assets/index-DKYM9qrH.js` | Metin taraması (4.057 metin parçası ve üç paket) | Gözlemevi → Kısa Pekiştirme; Güneş Sistemi → Görevler | Kalıbı "İstersen ipucuna bak, yeniden dene" biçimine çevir | S | hayır |
| D-012 | pedagoji | Orta | **[Giderildi, 15 Aralık 2026, `main` 3d76876, 5779abb ve 4112b29 (hikâye görevinin yazı kutuları ilk düzeltmede atlanmıştı)] Çocuk yazı yazabiliyor: serbest takma ad kutusu, "Kapıların Anlattığı Hikâye" yazı alanları, Samanyolu cümle kutusu. Takma ad kutusuna gerçek ad yazılabilir. Kılavuz "çocuk metin yazmaz" diyor.** | `src/features/profile/ProfileSelectionModal.tsx:319`, `src/features/missions/MissionRunnerView.tsx:1528,1847`, `public/samanyolu/index.html` (`#cumle`) | [yeni-profil](gorseller/yeni-profil.jpg) | İlk giriş → Yeni Profil Ekle | Serbest takma ad kutusunu kaldır; diğerlerini sesli anlatıma çevir ya da kılavuzu düzelt | S | hayır |
| D-013 | işlev | Orta | **[Giderildi, 15 Aralık 2026, `main` d528767] Çocuk avluya ve Keşif Merkezi salonuna çıkış halkasının dibinde giriyor. İlk gördüğü öneri "Kampüsten Çık" ya da "Avluya Dön"; E'ye basarsa geldiği yere dönüyor.** | `src/features/walkable/WalkableCampusView.tsx:235`, `src/data/productionCenter.ts` (`spawn`, `courtyardExit`); dört boyut | [avlu-ilk-ipucu](gorseller/avlu-ilk-ipucu.jpg) [salon-ilk-ipucu](gorseller/salon-ilk-ipucu.jpg) | Taç kapıdan gir → hiçbir yere yürüme | Başlangıç noktasını çıkış halkasından uzaklaştır ya da ilk yürüyüşe kadar çıkış ipucunu gizle | S | hayır |
| D-014 | işlev | Orta | **Genel ses kapalıyken cami sesli açılıyor. Camide "Sesli anlatım" ve "Ses" adlı iki ayrı düğme var; cami sesi genel ayarı okumuyor.** | `src/features/walkable/useMosqueAudio.ts:8` (`mosqueSoundEnabled = true`), `WalkableControlsOverlay.tsx:438` | [cami-avlu-masaustu](gorseller/cami-avlu-masaustu.jpg) | Avluda "Ses Kapalı" iken camiye gir | Cami sesinin ilk değerini genel ses ayarından al | S | hayır |
| D-015 | erişilebilirlik | Orta | **[Giderildi, 16 Aralık 2026, `main` 1495c6e] Üç pencere `aria-modal` olduğu halde Tab tuşu arkadaki sahneye kaçıyor; Dünya-Güneş-Ay penceresinde odak açılışta pencereye hiç girmiyor.** | `EarthSunMoonModal.tsx:243`, `SkyPainterModal.tsx:154`, `ObservatoryClassroomOverlay.tsx:211` (teleskop kartı) | Tab×30 denemesi: "Avluya dön", "Yardım", "Keşfet [E]" arkada odak aldı | Gözlemevi → alanı aç → Tab'a bas | `<dialog>.showModal()` kullan (Güneş Sistemi ve Samanyolu pencerelerinde var) | S | hayır |
| D-016 | erişilebilirlik | Orta | **Güneş Sistemi'nde yatay telefonda 16 düğmenin ekran okuyucu için adı yok (yalnız simge kalıyor); dikeyde 1 düğme. Bazı gezegen düğmeleri 24 px altında örtülüyor.** | `public/gunes-sistemi/`; 844×390, 412×915 | [gunes-yatay](gorseller/gunes-yatay.jpg); axe `button-name` 17 düğüm, `target-size` 10 düğüm | Yatay telefon → Güneş Sistemi | Düğmelere `aria-label` ekle (kaynak projede) | S | kısmen |
| D-017 | erişilebilirlik | Orta | **[Giderildi, 16 Aralık 2026, `main` 4112b29] 48 px dokunma kuralı uygulamanın genelinde tutmuyor: üst çubuk, cami paneli ve onay düğmeleri 44 px; İngilizce "Dinle/Yavaş" 38 px; itfaiyeci "Yeniden dinle" 36 px.** | `HelloGardenView.tsx:390,409`, `FirefighterVisitOverlay.tsx:136`, `WalkableControlsOverlay.tsx`, `CareerExitConfirm.tsx` | 553 ölçümün 400'ünde 48 px altında en az bir hedef var (çoğu 44 px); 24 px altı yalnız Güneş Sistemi'nde | Dört boyutta düğme ölçümü | Ortak düğme sınıfını 48 px yap; önce 36–38 px olanları düzelt | M | hayır |
| D-018 | erişilebilirlik | Orta | **[Giderildi, 16 Aralık 2026, `main` 4112b29] Ses düğmesinin görünen yazısı ile erişilebilir adı uyuşmuyor: ekranda "Ses Kapalı", ekran okuyucuda "Sesli anlatımı aç". Kampüs Rehberi ve cami sesi düğmelerinde de aynı (WCAG 2.5.3).** | `src/features/walkable/components/WalkableControlsOverlay.tsx:438` | axe `label-content-name-mismatch`: 163 düğüm, 124 ekran | Herhangi bir sahne → axe | Görünen yazıyı erişilebilir ada dahil et; durumu `aria-pressed` ile bildir | S | hayır |
| D-019 | erişilebilirlik | Orta | **[Giderildi, 16 Aralık 2026, `main` 4112b29] Kalıcı renk kontrastı sorunları: gezi "Başla" düğmesi 3,66:1; Keşfet masası seçili sekme 2,7:1; sınıf panosundaki 10 px "Gelişim" yazısı 2,87:1. Yüksek kontrastta son ikisi sürüyor.** | `VirtualToursView.tsx` (`bg-teal-600`), `HelloGardenView.tsx:305`, `GradeBoardModal.tsx:176` | [sinif-panosu](gorseller/sinif-panosu.jpg) [ingilizce-kesfet](gorseller/ingilizce-kesfet.jpg); axe `color-contrast`: 52 düğüm, 45 ekran. Kalanların çoğu sönme animasyonu sırasında ölçüldü, bulgu sayılmadı. | Ekranları aç → axe | Bu üç rengi koyulaştır, 10 px yazıyı büyüt | S | hayır |
| D-020 | mobil | Orta | **[Giderildi, 15 Aralık 2026, `main` d528767] Tuz Gölü'nde yatay telefonda açılan "Gözlem görevi" kartı ileri okunu örtüyor ve "Düşündüm" sonrası kapanmıyor. Çocuk kartı X ile kapatmadan okun ortasına dokunamıyor.** | `src/features/virtual-tours/VirtualToursView.tsx:400`; 844×390 | [tuz-yatay-kart](gorseller/tuz-yatay-kart.jpg); 2. duraktan sonra ok tıklaması 5 sn içinde başarısız | Yatay telefon → 2. durak → Gözlem görevi → Düşündüm | "Düşündüm"den sonra kartı küçült | S | hayır |
| D-021 | işlev | Orta | **[Giderildi, 15 Aralık 2026, `main` d528767] Trafik Polisi sahnesi 1366×768'de ve yatay telefonda ekrana sığmıyor; "Gösterimi atla" düğmesi altta kesiliyor.** | `src/features/walkable/components/trafficOfficerExperience.css`; 1366×768 ve 844×390 | [trafik-masaustu](gorseller/trafik-masaustu.jpg) [trafik-yatay](gorseller/trafik-yatay.jpg) | Trafik Polisi'ni aç, kaydırma | Sahne yüksekliğini ekran yüksekliğine bağla | S | hayır |
| D-022 | mobil | Orta | **[Giderildi, 16 Aralık 2026, `main` 936a491] Küçük ekranda hedefler görünmüyor: Veteriner'de su kabı ve minder ekran dışında (yazılı yönerge var, yön oku yok); İtfaiyeci'de yatayda tuş takımının alt yarısı ve "Ara" kaydırma istiyor.** | `VeterinaryClinicActivities.tsx`, `FirefighterVisitOverlay.tsx`; 412×915 ve 844×390 | [veteriner-dikey](gorseller/veteriner-dikey.jpg) [itfaiye-tuslar-yatay](gorseller/itfaiye-tuslar-yatay.jpg) | Telefon → Veteriner; yatay → İtfaiyeci 2. adım | Yön oku ekle; yatayda tuş takımını iki sütunlu düzene al | S | hayır |
| D-023 | içerik | Orta | **[Giderildi, 16 Aralık 2026, `main` 936a491] Dokunmatikte klavye ipucu kalıyor: "E'ye bas" (yazı ve ses), "Kulübe dön [E]", "Gözlüğü Çıkar Esc". Masaüstünde "Space · Basamağa çık" İngilizce.** | `src/data/firefighterStationContent.ts:76`, `LearningAreaView.tsx:168`, `pressClubStairs.ts:62`, `touchPadVisibility.ts:64-72` | [itfaiye-e-tusu-dikey](gorseller/itfaiye-e-tusu-dikey.jpg) [rota-bos-dikey](gorseller/rota-bos-dikey.jpg) [basin-space](gorseller/basin-space.jpg) | Telefon → İtfaiyeci 5. adım | `keyHintText` kalıplarını genişlet; "Space" yerine "Boşluk" yaz | S | hayır |
| D-024 | içerik | Orta | **[Giderildi, 16 Aralık 2026, `main` 64a872b] Sınıftaki akıllı tahtada iki yazı üst üste: kapalı ekran resminin içinde Türkçe harfleri bozuk "Yakla□ ve [E] ile a□" yazısı var, üstüne doğru yazı çiziliyor. Dokunmatikte de "[E]" görünüyor.** | `public/assets/walkable/smartboard_screen_off.png`, `classroomSceneRenderer.ts:675-691`; dört boyut | [akilli-tahta-cift-yazi](gorseller/akilli-tahta-cift-yazi.jpg) | İngilizce sınıfına gir → tahtaya bak | Resimden yazıyı çıkar | S | hayır |
| D-025 | işlev | Orta | **[Giderildi, 15 Aralık 2026, `main` d528767] Ay görevinde Esc, sormadan görevi bitirip sınıfa döndürüyor. Diğer 11 meslekte onay soruluyor.** | `src/features/walkable/WalkableCampusView.tsx:1994-2003` | Tur kaydı: 11 sahnede onay çıktı, `discovery_moon`da çıkmadı (dört boyut) | Astronot → kayayı al → Esc | Aynı onay penceresini kullan | S | hayır |
| D-026 | içerik | Orta | **[Giderildi, 16 Aralık 2026, `main` 64a872b] Adlar tutarsız: Ziraat, Deniz Biyoloğu ve Arkeolog'da "Kampüse dön" aslında sınıfa götürüyor; aynı iş için "Gözlüğü Çıkar", "Sınıfa Dön", "Kampüse dön" kullanılıyor. Kılavuzda proje adı "Dijital Eğitim Kampüsü", sitede "Dijital Öğrenme Kampüsü". Ek yazımı karışık: "Keşif Merkezine" / "Keşif Merkezi’nin".** | `agriculturalEngineerContent.ts:84`, `gobeklitepeConfig.ts:380`, `marineBiologistContent.ts:291`, `ogrenmeCiktilari.ts:157`, `WalkableCampusView.tsx:2793`, `pressPublications.ts` | Metin taraması; `e2e/agricultural_engineer.spec.ts` dönüşün sınıfa olduğunu doğruluyor | Ziraat Mühendisi → bitir → Kampüse dön | Tek çıkış adı seç; kesme işareti kuralını (TDK: kurum adları) tek biçime getir | S | hayır |
| D-027 | içerik | Orta | **[Giderildi, 16 Aralık 2026, `main` 1495c6e] `/ogretmen` gerçekle uyuşmuyor: "Aksaray Kültürel Miras Rotası" görevi anlatılıyor ama açılamıyor; "3 adım", "rozet yok", "çocuk yazmaz", "izleme yok" cümleleri doğru değil; "tablette ikili çalışma" öneriliyor, ilkokullarda tablet yok.** | `src/data/ogretmenKilavuzu.ts:85,41,163,222,223` ve "Sınıfta kullanım" bölümü; `CampusPages.tsx` (`/gorev` yönlendirmesi) | Kılavuz metni ile gezilen sahneler karşılaştırıldı (bölüm 5) | Kılavuzu aç → Keşif Merkezi tablosu | Beş cümleyi ve bir tablo satırını düzelt | S | hayır |
| D-028 | içerik | Orta | **[Giderildi, 16 Aralık 2026, `main` 64a872b] Kaynağı doğrulanmamış bilimsel bilgi çocuğa gösteriliyor: 9 deniz canlısı `kaynakDogrulandi: false`; Güneş Sistemi ve Gökyüzünün Ressamı paketlerinde "TODO: doğrula" notlu kayıtlar var. AGENTS.md §4.5 bunu yasaklıyor.** | `src/data/marineBiologistContent.ts:142-234`, iki derlenmiş paket | Bölüm 4'teki tablo | `grep kaynakDogrulandi` ve paket metni | Alan uzmanına tabloyu onaylat, sonra bayrakları güncelle | M | hayır |
| D-029 | performans | Orta | **Canlı sitede derleme karması taşıyan JS/CSS ve görsellerin çoğu `max-age=0, must-revalidate`. Her ziyarette her dosya yeniden sorgulanıyor. Uzun önbellek yalnız Ay, Dünya ve `/gunes-sistemi/assets` yollarında var.** | `vercel.json:26-56`; canlı `/assets/index-NlGUts5m.js`, `/gezi/…`, `/samanyolu/ed.webp` | Canlı HEAD istekleri, 15 Aralık 2026 | Canlı sitede ağ sekmesi | `/assets/*.js`, `/assets/*.css` için `immutable`; görseller için 7 gün | S | hayır |
| D-030 | performans | Orta | **Gözlemevine girince yaklaşık 5 MB iniyor; 4,5 MB'ı iki Ay dokusu. Ay bölümü açılmasa da boşta indiriliyor. Veri tasarrufu ve 2g/3g koruması var, 4g telefonda koruma yok.** | `src/features/walkable/engine/observatoryWarmup.ts`, `public/assets/walkable/moon/elevation.webp` (2,6 MB), `surface.webp` (1,9 MB) | 1920×1080 ölçümü: ilk girişte 5.233 KB | Gözlemevine gir → ağ sekmesi | Telefonda küçük doku kullan ya da indirmeyi Ay sekmesine bırak | M | hayır |
| D-031 | gizlilik | Orta | **İçerik güvenlik politikası (CSP) ve çerçeve koruması (`frame-ancestors` / `X-Frame-Options`) yok; site başka sayfaya gömülebilir. Kendi paketlerimizde `allow-scripts` + `allow-same-origin` birlikte olduğundan sandbox koruma sağlamıyor.** | `vercel.json:11-25`; `SkyPainterModal.tsx:224`, `SolarSystemActivityDialog.tsx:96`, `SamanyoluActivityDialog.tsx:79` | Canlı başlıklar; tarayıcı uyarısı "can escape its sandboxing" | Canlı başlıklara bak | Önce yalnız raporlayan CSP ekle; `frame-src` için iki dış adresi yaz | M | hayır |
| D-032 | kod | Orta | **`WalkableCampusView.tsx` 4.337 satır: 81 `useRef`, 43 `useState`, 38 `useEffect`, 63 `useCallback`. Yeni bir meslek bu dosyada 10–22 yere, ayrıca 3–4 ortak dosyaya dokunuyor.** | `src/features/walkable/WalkableCampusView.tsx` | `wc -l`, `grep -c` (bölüm 7) | — | Bölüm 7'deki bölme önerisi | L | evet |
| D-033 | kod | Düşük | **Ölü kod ve dosyalar: içe aktarılmayan 9 bileşen dosyası (yaklaşık 2.300 satır), hep kapalı kalan akıllı tahta kilidi, 9 eski PNG/JPG (2,3 MB) ve 7 SVG. `.env.example` hâlâ `GEMINI_API_KEY` istiyor.** | `JourneyView.tsx`, `CampusMapView.tsx`, `CourtyardWelcomeView.tsx`, `GobeklitepeExcavationModal.tsx` vb.; `WalkableCampusView.tsx:233`; bölüm 1 | İçe aktarma grafiği ve dosya adı taraması | — | Ayrı bir temizlik dalında sil | S | hayır |
| D-034 | kod | Düşük | **Dört İngilizce masası aynı ses, geri bildirim ve ipucu kodunu tekrar ediyor; Deniz Biyoloğu ve Yazılım Mühendisi'nde bileşen ile kanca arasında kopya bloklar var.** | `Grade3OgrenStationView.tsx:98` ↔ `Grade3UretStationView.tsx:187`; `MarineBiologistExperience.tsx:277` ↔ `useMarineBiologistVisit.ts:528` | 10 satırlık kayan pencere karşılaştırması | — | Ortak masa kancası çıkar | M | hayır |
| D-035 | kod | Düşük | **Geliştirici ve gizli kipler yayında açık: `window.__WALKABLE_ENGINE__`, `?gezi-ayar=1`, Gökyüzünün Ressamı `?ogretmen=1` paneli. Bu panelde "Sınıf Yarışması: En Hızlı Kepçe Çizme" var; yarışma ilkeye aykırı.** | `WalkableCampusView.tsx:3512`, `VirtualToursView.tsx:33`, `public/gokyuzunun-ressami/` | Paket metni; üretim derlemesinde motor nesnesi erişilebilir | Üretim derlemesinde konsoldan dene | Yalnız geliştirme ortamında aç; yarışmayı kaldır | S | hayır |
| D-036 | içerik | Düşük | **Belgeler eski: cami kuralları "2–7. sınıf" diyor, iki görevin `gradeRange` değeri 2–7. AGENTS.md "Yakında yazan sahte etkileşim" yasaklıyor ama sınıf panosu ve "Kâbe'ye git" düğmesi "Yakında" gösteriyor.** | `docs/referanslar/cami/CAMI_KURALLARI.md`, `src/data/missions.ts:15,213`, `GradeBoardModal.tsx:180`, `MosqueHallActivities.tsx:212` | [sinif-panosu](gorseller/sinif-panosu.jpg); kod okuma | İngilizce sınıfı → Sınıf Panosu | Belgeyi güncelle; "Yakında" için istisna yaz ya da kaldır | S | kısmen |
| D-037 | pedagoji | Düşük | **Cami zemininde durak adı yerine soyut değer alanı yazıyor; "Fiziksel çevre" avluda dört halkada tekrar ediyor. Çocuk hangi halkada ne olduğunu yazıdan anlayamıyor.** | `src/features/walkable/engine/mosqueSceneRenderer.ts:36-37` | [cami-avlu-masaustu](gorseller/cami-avlu-masaustu.jpg) | Cami avlusuna gir | Halkaya durak adını yaz; değer alanını öğretmen kılavuzunda tut | S | hayır |
| D-038 | işlev | Düşük | **Cami avlusunda "temsilî bir cami" notu "Değer alanları" düğmesinin altında kalıyor. Keşif salonunda alt ipucu çubuğu "Gezi ve Keşif Kulübü" zemin yazısını örtüyor.** | `WalkableControlsOverlay.tsx`; 1366×768 ve 1920×1080 (not), 1366×768 (salon) | [cami-avlu-masaustu](gorseller/cami-avlu-masaustu.jpg) [salon-ilk-ipucu](gorseller/salon-ilk-ipucu.jpg) | Sahnelere gir | Notu başlığın altına, düğmelerden ayrı satıra al | S | hayır |
| D-039 | erişilebilirlik | Düşük | **"Çok büyük" yazıda yatay telefonda cami karşılama balonu durak panelinin altında kalıyor; panel içeriği kaydırma istiyor. Denenen diğer ekranlarda yatay taşma yok, yalnız Basın Kulübü başlığı kısalıyor.** | Cami avlusu ve harim, 844×390 | [buyuk-yazi-cami-yatay](gorseller/buyuk-yazi-cami-yatay.jpg) [buyuk-yazi-mihrap-yatay](gorseller/buyuk-yazi-mihrap-yatay.jpg) | Yardım → Çok büyük → yatay telefonda cami | Panel açılınca balonu kapat | S | hayır |
| D-040 | mobil | Düşük | **[Giderildi, 15 Aralık 2026, `main` 15df71a] Ziraat Mühendisi'nde yatay telefonda kapanış paneli 8 px taşıyor; düğmeler tam görünmüyor.** | `agriculturalEngineer.css` (`.agri-panel`); yatay telefon | `e2e/agricultural_engineer.spec.ts:181`: beklenen 0, gelen 8 (iki projede, iki koşuda) | Yatay telefon → etkinliği bitir | Satır aralığını azalt | S | hayır |
| D-041 | içerik | Düşük | **Hitap değişiyor: kampüs "sen" diyor, Güneş Sistemi yardımı "sürükleyin, kullanın, tıklayın" diyor.** | `public/gunes-sistemi/assets/index-DKYM9qrH.js` | [gunes-yardim](gorseller/gunes-yardim.jpg) | Güneş Sistemi → Nasıl kullanılır? | Kaynak projede "sen" diline çevir | S | hayır |
| D-042 | içerik | Düşük | **Kılavuz çok uzun: masaüstünde yaklaşık 13.900 px, telefonda 27.700 px. 40 dakikalık hazır ders planı yok.** | `/ogretmen`; 1366×768 ve 412×915 | Sayfa yüksekliği ölçümü | Kılavuzu aç | Başa bir sayfalık "Yarın derste aç" özeti koy | M | hayır |
| D-043 | performans | Düşük | **Tuz Gölü panoramaları JPG (6 dosya, 3,7 MB). Kampüs ana parçası 452 KB, masa penceresi 360 KB, giriş parçası 368 KB (sıkıştırılmamış). Girişteki JS'in yaklaşık yarısı ilk ekranda kullanılmıyor.** | `public/gezi/tuz-golu/`, `dist/assets/` | Derleme çıktısı; Lighthouse "unused-javascript" 59 KB | `npm run build` | WebP'ye çevir; masa görevlerini ayrı parçalara böl | M | hayır |
| D-044 | gizlilik | Düşük | **Olmayan dosya istekleri 200 ve HTML döndürüyor (`/olmayan-dosya.png`). Eksik ses ya da görsel, kayıtlarda 404 olarak görünmez.** | `vercel.json:6-10` | Canlı HEAD isteği | Canlı sitede olmayan bir görsel adresi aç | Yönlendirmeden uzantılı yolları çıkar | S | hayır |
| D-045 | gizlilik | Düşük | **`npm audit`: 8 uyarı (1 kritik, 7 orta), hepsi geliştirme araçlarında. Yayına giden bağımlılıklarda uyarı yok.** | `package-lock.json` (`cross-spawn`, `minimatch`) | `npm audit`; `npm audit --omit=dev` → 0 | — | `npm audit fix` ve testler | S | hayır |
| D-046 | kod | Düşük | **Masa ve kitaplık görsellerinin kenarında arka plan artığı beyaz lekeler görünüyor.** | İngilizce sınıfı masa ve kitaplık görselleri; 1920×1080'de belirgin | [akilli-tahta-cift-yazi](gorseller/akilli-tahta-cift-yazi.jpg) | Akıllı tahtada İngilizce sınıfı | Görsellerin saydam kenarını temizle | S | hayır |

## Bilinen açık konuların durumu

| Konu | Bugünkü durum |
|---|---|
| Lint 20 hata / 4 uyarı | **Kapandı.** 0 hata, 3 uyarı; CI artık lint hatasında duruyor |
| `WalkableCampusView.tsx` ~4.250 satır | Sürüyor, 4.337 satır (D-032) |
| README hedefi 2–7 | **Kapandı.** 2–4 yazıyor. Cami kuralları belgesi hâlâ 2–7 (D-036) |
| Aksaray görevi `gradeRange` 2–7 | Sürüyor. Görev zaten açılamıyor; açılabilen "Kapıların Anlattığı Hikâye" de 2–7 |
| Deniz Biyoloğu sesi cihaza göre değişiyor | Dinlenerek denenmedi |
| Doktor/veteriner/ziraat kaydı yavaşlamıyor | Kılavuz ve `docs/DURUM.md` aynı sınırı yazıyor; dinlenerek denenmedi |
| Canvas yazıları büyümüyor | Sürüyor |
| Keşif Merkezi cephe yazısı okunaksız | **Düzelmiş görünüyor.** Tek satır, okunuyor. Binanın adı artık "Keşif Merkezi" |
| Güneş Sistemi telefonda düzenlenmedi | Sürüyor: açılıyor ve çalışıyor, ama düğme adları eksik (D-016) |
| `fix/gokyuzu-ressami-telefon` main'de değil | Sürüyor (D-005) |
| Mobile Chrome'da kararsız testler | Değişti: düşenlerin çoğu kararsız değil, **her koşuda** düşüyor (D-007) |
| CI e2e'yi otomatik koşmuyor | Sürüyor; elle başlatılıyor |
| Öğrenme çıktısı kodları `/ogretmen`'de eşleşmedi | **Kapandı.** 13 Aralık sürümünde tablolar var; kodların programla birebir uyumu bu denetimde kontrol edilmedi |

## 1. Envanter

### Rotalar

| Rota | Durum |
|---|---|
| `/`, `/yuruyus` | Taç kapı → profil → karakter → avlu |
| `/ogretmen` | Öğretmen kılavuzu |
| `/alan/gezi-ve-kesif` | Yalnız gezi masalarından açılır; doğrudan adres `/`'a döner |
| `/harita`, `/gorev/:id`, `/yolculugum`, diğer `/alan/:id` | `/`'a yönlenir |
| `/tasarim-sistemi` | Yalnız geliştirme ortamında |
| Diğer | "Sayfa Bulunamadı" |

Tanım: `src/app/router.tsx`, `src/app/CampusPages.tsx`.

### Sahneler ve etkileşim noktaları

Halka konumları `src/data/interactionPoints.ts` ve `src/data/mosque.ts` içindedir. "Halkasız" noktalar yaklaşınca çalışır ama zeminde halka göstermez.

| Sahne (`data-scene`) | Etkileşim noktaları | Ana dosyalar |
|---|---|---|
| Avlu `courtyard` | 5 bina kapısı, havuz, taç kapı | `engine/courtyardSceneRenderer.ts` |
| İngilizce sınıfı `classroom` | Sınıf panosu, akıllı tahta, 4 masa (kilitli masalar halkasız), çıkış | `engine/classroomSceneRenderer.ts`, `TableStationModal.tsx`, `src/features/missions/` |
| Sultanhanı `sultanhani_square`, `sultanhani_inner` | Taç kapı, sınıfa dönüş, iç avlu çıkışı; Alex diyaloğu | `sultanhaniDialogContent.ts`, `sultanhaniSpeechRunner.ts` |
| VR sınıfı `discovery_classroom` | Gözlük, çıkış, 12 meslek kartı | `discoveryCareerConfig.ts` |
| Astronot `discovery_moon` | Ay kayası, iniş aracı | `discoveryMoonSceneRenderer.ts` |
| Doktor `discovery_doctor` | Stetoskop, çıkış | `useDoctorVisit.ts` |
| Veteriner `discovery_vet` | Minder, su kabı (sürükle), çıkış | `useVeterinaryClinicVisit.ts` |
| Pilot `discovery_pilot` | 3 halka, iniş seçimi | `PilotCockpit.tsx` |
| Mimar `discovery_architect` | 4 parça seçimi, köşkün içi | `ArchitectExperienceView.tsx` |
| İtfaiyeci `discovery_firefighter` | Ekip lideri, toplanma alanı | `FirefighterVisitOverlay.tsx` |
| Trafik Polisi `discovery_traffic_officer` | Giysi seçimi, yaya geçidi | `TrafficOfficerExperience.tsx` |
| Arkeolog `discovery_archaeologist` | Tilki kabartması, kazı masası | `useGobeklitepeDiscovery.ts` |
| Yazılım Mühendisi `discovery_software_engineer` | Komut şeridi | `SoftwareEngineerExperience.tsx` |
| Bilim İnsanı `discovery_scientist` | Lamba, iki ölçüm | `ScienceExperimentView.tsx` |
| Ziraat Mühendisi `discovery_agricultural` | 3 parsel ölçümü, vanalar, çıkış | `AgriculturalGardenOverlay.tsx` |
| Deniz Biyoloğu `discovery_marine_biology` | 3 gözlem alanı, 9 canlı, harita | `MarineBiologistExperience.tsx` |
| Gözlemevi `observatory_classroom` | 4 alan, orta kürsü ve teleskop (halkasız), çıkış | `observatoryClassroomConfig.ts` |
| Keşif Merkezi salonu `production_center` | 3 kapı, çıkış | `productionCenter.ts` |
| Gezi ve Keşif Kulübü `production_travel` | Geziyi Planla, Gezi Yap (asansörlü koltuk) | `travelClub.ts`, `VirtualToursView.tsx` |
| Tasarım Atölyesi `production_workshop` | Etkinlik masası, 2 çıkış | `workshop.ts`, `WorkshopTablePanel.tsx` |
| Basın ve Yayın Kulübü `production_press` | 4 ekran, basamak (halkasız), çıkış | `pressPublications.ts`, `PressReaderPanel.tsx` |
| Cami avlusu `cami_avlusu` | Durak 1, 2 (iki nokta), 3, 10, 11; harim ve kampüs kapısı | `mosque.ts`, `mosqueContent.ts` |
| Harim `harim` | Durak 4–9, çıkış | `MosqueHallActivities.tsx` |

### Gömülü paketler

| Paket | Kaynak | Not |
|---|---|---|
| Güneş Sistemi Kâşifi | `public/gunes-sistemi/` (derlenmiş) | Kayıt öneki `gunes_sistemi_` |
| Gökyüzünün Ressamı | `public/gokyuzunun-ressami/` (derlenmiş) | Kayıt `gokyuzu_ressami_durum_v1`; gizli öğretmen paneli |
| Samanyolu | `public/samanyolu/` (kaynak okunabilir) | Servis çalışanı kendi 5 dosyasını önbelleğe alıyor |
| Kesirleri Kodluyorum | `kesirleri-kodluyorum.vercel.app` | Dış site |
| Rota Aksaray | `okul-disi-ogrenme-ortamlari.vercel.app` | Dış site |

### Ayarlar

Yazı boyutu, okumayı kolaylaştır, yüksek kontrast, sakin mod, konuşma hızı, mola önerisi, yön tuşları, verileri sil (`AccessibilityPanel.tsx`); genel ses; caminin kendi iki sesi; takma ad, avatar ve karakter.

### Kodda olup erişilemeyenler

- İçe aktarılmayan dosyalar: `JourneyView`, `CampusMapView`, `CourtyardWelcomeView`, `GobeklitepeExcavationModal`, `BuildingInteractiveShell`, `CourtyardSceneSvg`, `IsometricGroundSvg`, `IsometricPathSvg`, `use-mobile`.
- "Aksaray Kültürel Miras Rotası" görevi (`missions.ts:213`) ve `LearningAreaView.tsx` içindeki eski alan sayfaları.
- Akıllı tahtanın "önce dört masayı bitir" kilidi (`WalkableCampusView.tsx:233`, sabit `false`).
- `src` içinde adı geçmeyen görseller: `doctor-exam-room.jpg`, `pilot-cockpit.jpg`, `pilot-valley.jpg`, `veterinary-clinic.jpg`, `moon_surface_photo.jpg`, `sultanhani_inner_courtyard_scene.jpg`, `flag_turkey.png`, `observatory_solar_table.png`, `tree_cypress.png` ve 7 SVG. WebP karşılıkları kullanılıyor.

### Erişilebilir olup bitmemişler

- 2. ve 4. sınıf "Yakında" (`gradeSelectionConfig.ts`, bilinçli).
- Mihrap durağındaki "Kâbe'ye git — Yakında" düğmesi.
- Tasarım Atölyesi'nde tek etkinlik var; kılavuz "diğerleri sonra eklenecek" diyor.
- Boş oda bulunmadı.

## 2. İşlevsel tur

Dört boyut: 1366×768, 1920×1080 dokunmatik, 412×915, 844×390. 553 ekran ölçümü alındı. Karakter hedefe sınama komutuyla taşındı, etkileşim E tuşuyla başlatıldı; klavyeyle gerçek yürüyüş ayrıca denendi (bölüm 3).

| Deneme | Sonuç |
|---|---|
| Giriş (24 sahne × 4 boyut) | Hepsi açıldı |
| Çıkış | Ana mekânlar, 12 meslek ve masalar doğru yere döndü. Sultanhanı ile iki kulüp odasının çıkışı bu turda değil, geçen `telefon_cikis` e2e testiyle iki telefon boyutunda doğrulandı |
| Dönüş konumu | Avluda ilgili kapının önü, sınıfta gözlüğün önü |
| Esc | Pencereleri kapatıyor; 11 meslekte onay soruyor; Ay'da sormuyor (D-025); Kesirleri Kodluyorum'da bilinçli kapalı |
| Ses aç/kapat | 92/92 (23 sahne × 4 boyut; Sultanhanı iç avlusu denenmedi) |
| Menü (telefon) | Denenen her sahnede açıldı, ilk satır çıkış |
| Konsol ve ağ | Çökme yok. Yereldeki tek 404 Vercel sayaç dosyası (canlıda var). Güneş Sistemi'nde "focus-without-user-activation" hatası |
| Sonsuz yükleme | Yok; dış sitelerde boş ekran var (D-003) |
| Üst üste binme | D-004, D-005, D-006, D-020, D-038, D-039 |

## 3. Erişilebilirlik

**axe-core** (WCAG 2.2 A ve AA): 357 ekran tarandı, 217'sinde ihlal yok. Aynı düğme her ekranda yeniden sayıldığı için düğüm sayıları benzersiz sorun sayısı değildir.

| Kural | Düğüm | Ekran | Bulgu |
|---|---|---|---|
| label-content-name-mismatch | 163 | 124 | D-018 |
| color-contrast | 52 | 45 | D-019 (çoğu animasyon anı) |
| button-name | 17 | 2 | D-016 |
| target-size | 10 | 3 | D-016 |

- **Yalnız klavye:** Taç kapı, karakter seçimi, avluda ok tuşlarıyla Gözlemevi kapısına yürüyüş ve Enter ile giriş çalıştı. Kampüsün tamamı klavyeyle baştan sona gezilmedi.
- **Görünür odak:** Denenen bütün düğmelerde odak çizgisi var.
- **Odak tuzağı:** Keşfet masası, sınıf panosu, Güneş Sistemi, Samanyolu, mihrap ve basın okuyucusu doğru. Üç pencere hatalı (D-015). Yardım paneli modal olmadığı için odağın dışarı çıkması beklenen davranış.
- **aria-live:** Konuşma balonları, yönergeler ve yükleme durumları canlı bölgede. Ekran okuyucuyla sınanmadı.
- **Azaltılmış hareket:** Avlu ve Deniz Biyoloğu'nda CSS animasyonu sıfır, tuval duruyor. Doktor sahnesinde tuvalde 0,9 sn içinde değişiklik görüldü; nedeni ayrılmadı, **doğrulanmalı**.
- **Çok büyük yazı + yüksek kontrast + okuma kolaylığı:** 14–15 ekran üç boyutta denendi. Yatay taşma yok; D-039 dışında sorun yok.

## 4. Pedagoji ve içerik

Kurala uyanlar: cümleler kısa (yaklaşık 2.400 çocuk cümlesinden on kadarı 16 sözcük ve üstü, çoğu gazete listesi); geri bildirim dili çoğunlukla davetkâr; cami metinlerinde yasaklayıcı ya da puanlayan dil yok. `src` içinde ve paketlerde "kazanım" sözcüğü geçmiyor.

Kurala uymayanlar: D-008, D-009, D-010, D-011, D-012, D-035, D-037. Yazım ve ad tutarlılığı: D-023, D-024, D-026, D-041.

Yaşa göre zor olabilecek sözcükler (öğretmen görüşü gerekir): "Tuzcul", "mikroskobik", "revak", "harim", "atmosfer", "yüzde" (nem yüzdesi; 3. sınıf için erken olabilir).

### Kaynağı doğrulanmamış işaretli bilgiler (`kaynakDogrulandi: false`)

`src/data/marineBiologistContent.ts`: denizyıldızı, deniz kestanesi, midye, yengeç, dil balığı, deniz salyangozu, iğne balığı, denizatı, yavru balık sürüsü. Dokuzu da çocuğa gösteriliyor.

### Doğrulanmalı bilgiler

| Alan | İddia | Konum | Neden |
|---|---|---|---|
| Tuz Gölü | Türkiye'nin ikinci büyük **ve en sığ** gölü | `virtualTours.ts:75`, `pressPublications.ts:201` | Alan mevsime göre değişir; kaynak yazılı değil |
| Tuz Gölü | Türkiye'nin tuz ihtiyacının yaklaşık %70'i | `virtualTours.ts:114` | Oranın yılı ve kaynağı yok |
| Tuz Gölü | Flamingoların en önemli üreme alanlarından biri | `virtualTours.ts:125` | Kaynak yok |
| Tuz Gölü | Görseller | `public/gezi/tuz-golu/` | `docs/LISANSLAR.md` panoramaların kaynağını yazmıyor; gerçek fotoğraf mı temsilî mi, çocuğa belirtilmeli |
| Göbeklitepe | En eski yapıları yaklaşık 12 bin yıllık | `gobeklitepeConfig.ts:290` | Yuvarlama; kaynak yok |
| Göbeklitepe | "Burada **yaşayan** insanlar" | `gobeklitepeConfig.ts:297` | Alanın yerleşim olup olmadığı tartışmalı |
| Yıldızlar | Kutup Yıldızı ~430, Betelgeuse ~550–700, Alnilam ~2.000 yıl | Gökyüzünün Ressamı | Paketin kendisinde "TODO: doğrula" notu var |
| Gezegenler | Merkür, Venüs, Dünya, Jüpiter, Uranüs, Neptün bilgileri | Güneş Sistemi | Paketin kendisinde "TODO: doğrula" notu var |
| Gezegenler | "Gaz devleri… Buz devi denenler de bu gruba girer" | Güneş Sistemi | Sadeleştirme; öğretmen onayı gerekir |
| Ay | Krater genişlikleri 86 km ve 96 km | `moonExplorer.ts:3-4` | Kaynak bağlantısı `LISANSLAR.md`'de var; değerler karşılaştırılmadı |
| Cami | Kıble Türkiye'den "yaklaşık güney" | `mosqueContent.ts:290` | Şehre göre değişir; "yaklaşık" sözcüğü korunmalı |
| Cami | Mihrap önü kubbesi, revak ve taç kapı "Anadolu Selçuklu" düzeni | `cami/` görselleri | Alan uzmanı görmeli |
| Ziraat | "Fazla su köklere iyi gelmez; kökler nefes almak ister" | `agriculturalEngineerContent.ts:46` | Yaygın bilgi; dosyada kaynak yok |
| İtfaiye | Alarm → 112 → alçaktan çıkış → toplanma alanı sırası | `firefighterStationContent.ts:48-76` | Binada beklenip aranmamalı algısı doğabilir; AFAD ya da itfaiye onayı önerilir |

## 5. Öğretmen bakışı

**Doğru olanlar:** bina adları ve yönleri, Keşif Merkezi'nin üç odası, 11 cami durağı, Yardım panelinin ayarları, "gözlemevi kayıtları da silinir" bilgisi.

**Uyuşmayanlar (D-002, D-027):**

| Kılavuz ne diyor | Uygulamada ne var |
|---|---|
| "Aksaray Kültürel Miras Rotası" görevi oynanır | Görev açılamıyor; masa Rota Aksaray sitesini açıyor |
| Her etkinlik en fazla 3 adım | İtfaiyeci 5, Mimar 4 |
| Rozet yok | Tuz Gölü Kâşifi rozeti |
| "Yanlış" denmez | İki metinde geçiyor |
| Çocuk metin yazmaz | Üç yerde yazı alanı |
| Dış izleme yok | Vercel Web Analytics |
| Tablette ikili çalışma | İlkokullarda tablet yok |

### 40 dakikalık derse hazır mı?

Denetçi değerlendirmesidir; sınıfta gözlem yapılmadı. Akıllı tahta boyutundaki davranış, adım açıklığı ve içerik doğruluğu göz önüne alındı.

| Sahne | Durum | Not |
|---|---|---|
| İtfaiyeci | Hazır | Tahliye planıyla birleşince ders dolar; E tuşu cümlesi düzelmeli |
| Tuz Gölü gezisi | Hazır | 6 durak + 6 soru; rozet kaldırılmalı |
| Ziraat Mühendisi | Hazır | Tahmin, ölçme ve karar var |
| Bilim İnsanı | Hazır | El feneriyle sınıf deneyi eklenmeli |
| Yazılım Mühendisi | Hazır | Sırayla komut ekleme tahtaya uygun |
| Dünya, Güneş ve Ay | Hazır | 3 deney |
| İngilizce 1–5. aşama | Hazır (tek aşama tek ders) | Tahta yazısı düzelmeli (D-024) |
| Cami | Hazır (2–3 durak tek ders) | 11 durak bir derse sığmaz |
| Güneş Sistemi | Hazır | 3–4 sn açılış; bilgi onayı bekliyor |
| Deniz Biyoloğu | Koşullu | Kaynak onayı bekliyor |
| Arkeolog, Samanyolu, Gökyüzünün Ressamı | Koşullu | Tahtada çalışıyor; bilgi onayı ya da ek sınıf etkinliği ister |
| Astronot, Doktor, Veteriner, Pilot, Mimar, Trafik Polisi | Tek başına yetmez | Birkaç dakikalık giriş etkinliği olarak uygun |
| Kesirleri Kodluyorum, Rota Aksaray | Değerlendirilemedi | Dış site; okul ağında önceden denenmeli |
| Basın ve Yayın Kulübü | Koşullu | Okuma metni olarak uygun, etkinlik yok |

## 6. Performans

### Lighthouse (yerel üretim derlemesi, giriş ekranı, 3 koşu)

| | Performans | Erişilebilirlik | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| Mobil | 96 | 100 | 0,9 sn | 2,7 sn | 70–110 ms | 0 |
| Masaüstü | 100 | 100 | 0,2–0,3 sn | 0,6 sn | 0 ms | 0 |
| `/ogretmen` mobil (1 koşu) | 96 | 100 | 0,9 sn | 2,5 sn | 150 ms | 0 |

Canlı `/ogretmen`, kullanıcının bilgisayarındaki tarayıcı, tek açılış: TTFB 535 ms, yükleme 2,1 sn. Tek ölçüm olduğu için yalnız fikir verir.

### İndirme

- Giriş ekranı toplam 391 KB. Avlu açılınca yaklaşık 1,9 MB.
- İlk girişte ek indirme: İngilizce 736 KB, VR sınıfı 1.177 KB, Gözlemevi 5.233 KB, Keşif Merkezi 460 KB, cami 911 KB.

### En büyük 15 dosya

| Dosya | KB |
|---|---|
| `moon/elevation.webp` | 2.642 |
| `moon/surface.webp` | 1.941 |
| `gezi/tuz-golu/durak-1.jpg` | 756 |
| `gezi/tuz-golu/durak-4.jpg` | 736 |
| `gezi/tuz-golu/durak-5.jpg` | 688 |
| `samanyolu/ed.webp` | 686 |
| `gunes-sistemi/assets/index-DKYM9qrH.js` | 612 |
| `gezi/tuz-golu/durak-6.jpg` | 550 |
| `gezi/tuz-golu/durak-2.jpg` | 514 |
| `gezi/tuz-golu/durak-3.jpg` | 511 |
| `gobeklitepe/gobeklitepe-kazi-alani.webp` | 481 |
| `earth/clouds.webp` | 475 |
| `gokyuzunun-ressami/assets/three-CFPAGJln.js` | 467 |
| `cami/harim.webp` | 465 |
| `kesif-ve-uretim-merkezi-salon.webp` | 460 |

`public/` biçimleri: 109 WebP (17,0 MB), 16 JPG (5,8 MB), 18 PNG (3,1 MB), 42 MP3 (1,7 MB).

### JS parçaları (sıkıştırılmamış / gzip)

`WalkableCampusView` 453 / 142 KB · `index` 368 / 116 KB · `TableStationModal` 360 / 89 KB · `EarthSunMoonModal` 165 / 60 KB · `VirtualToursView` 78 / 25 KB. Sahnelerin çoğu ayrı parçada; tembel yükleme çalışıyor.

### Geçişler ve bellek (1920×1080, yerel ağ)

| Ölçüm | Sonuç |
|---|---|
| Avludan binaya | 0,2–1,6 sn |
| Avluya dönüş | 0,3–1,1 sn |
| Güneş Sistemi açılışı | 3,4–4,0 sn (ekran kartsız makine; gerçek cihazda farklı olur) |
| Gökyüzünün Ressamı | 0,5–1,5 sn |
| Samanyolu | 0,2 sn |
| Bellek | Başta 5,5 MB; 10 giriş-çıkış sonrası 7,8 MB; gözlemevi paketleri 4 kez açılınca 8,1 MB ve sabit |

Bellek artışı ilk turdan sonra duruyor; sızıntı belirtisi yok. Ölçüm yalnız JS belleğidir, görsel ve ekran kartı belleğini kapsamaz.

## 7. Kod kalitesi

- **TypeScript:** strict; `any` 0, `@ts-ignore` 0, testlerde 2 `@ts-expect-error`, 7 `as unknown as`, 5 `eslint-disable`.
- **Lint:** 0 hata, 3 uyarı; üçü de `react-refresh/only-export-components` (`MosqueHallLessonParts`, `TrafficOfficerExperience`, `TrafficOfficerScene`).

### En büyük 15 dosya (testler hariç)

| Dosya | Satır |
|---|---|
| `WalkableCampusView.tsx` | 4.337 |
| `courtyardSceneRenderer.ts` | 2.306 |
| `MissionRunnerView.tsx` | 1.954 |
| `WalkableCanvasEngine.ts` | 1.641 |
| `discoveryMoonSceneRenderer.ts` | 1.444 |
| `classroomSceneRenderer.ts` | 1.413 |
| `MarineBiologistExperience.tsx` | 1.204 |
| `marineBiologistExperience.css` | 1.096 |
| `CelestialGlobeCanvas.tsx` | 990 |
| `softwareEngineerExperience.css` | 977 |
| `architectPavilionRenderer.ts` | 950 |
| `storage.ts` | 908 |
| `characterRenderer.ts` | 847 |
| `Grade3UretStationView.tsx` | 834 |
| `Grade3PaylasStationView.tsx` | 796 |

### Yeni sahne ekleme maliyeti

Deniz Biyoloğu örneği: 6 yeni dosya. Ayrıca `WalkableCampusView.tsx` (12 yer), `WalkableControlsOverlay.tsx` (4), `discoveryCareerConfig.ts` (2), `CareerExitConfirm.tsx` (1) ve `DiscoveryCareerModal.tsx` (1). Bilim İnsanı ana dosyada 10, Ziraat Mühendisi 22 yere dokunuyor.

### `WalkableCampusView` için bölme önerisi (yalnız öneri)

1. **Sahne kayıt defteri:** Her sahne tek nesne olsun (kimlik, başlık, yapılandırma üretici, katman bileşeni, çıkış davranışı, Esc kuralı). Ana dosya listeyi dolaşsın. Yeni meslek tek dosya ve tek kayıt satırı olur.
2. **Geçiş makinesi:** Işınlanma, kapı, yükleme göstergesi ve zamanlayıcılar `useSceneTransition` kancasına.
3. **Bina modülleri:** Sultanhanı, İngilizce sınıfı, Keşif Merkezi, cami ve gözlemevi bölgeleri ayrı dosyalara.
4. **Katman seçici:** JSX'teki sahne koşulları `SceneOverlays` bileşenine.

Sıra: önce e2e duman paketi (D-007), sonra 2, 1, 3, 4. Testler düzelmeden bölmek riskli.

## 8. Testler ve CI

**Birim:** 55 dosya, 531 test, hepsi geçti (97 sn).

**E2E:** 28 dosya, 202 test. İki işçiyle 149 geçti, 49 düştü, 4 koşmadı (30,7 dk). Düşen 49 test tek işçiyle yeniden koşuldu: 48'i yine düştü, 1'i geçti. 48'in en az 3'ü denetim ortamından kaynaklanıyor. İlk koşuda makine başka denemelerle paylaşıldı.

| Düşme nedeni | Örnek |
|---|---|
| Kapatılan sayfalara gidiyor | `mola_onerisi` (4 test), `campus` (3), `cihaz_profilleri`, `brand_identity` ve `primary_school` (arşiv kaydı) |
| Düğme adı ya da metin değişti | `production_rooms` ("Etkinlikleri Aç" → "Etkinliği Aç"), `student_profiles` ("Profil Seç"), `stage51`, `mosque:385`, `grade3_smartboard` |
| Telefonda masaüstü düğmesi arıyor | `audit_stage48`, `erisilebilirlik_paneli:113`, `marine_biologist` (Mobile Chrome) |
| Gerçek sorun | `agricultural_engineer:181` (D-040) |
| Denetim ortamı | `grade3_sultanhani_walkable` (video aracı yok), `marine_biologist` masaüstü (sayaç adresi engelli) |

Kararsız görünen tek test `tuz_golu_gezisi:54` (masaüstü): yükte 53 sn'de düştü, tek başına 1,4 dk'da geçti. Olası neden, 360° görüntüleyicinin yazılımla çizilmesi ve süreye bağlı dönme beklemesi (tahmin).

**Kapsam boşlukları:**

- Samanyolu'nun ne birim ne e2e testi var.
- Güneş Sistemi'nin e2e testi yok.
- Baştan sona e2e testi olan meslek yalnız Ziraat Mühendisi ve Deniz Biyoloğu. Diğer 10 meslekte e2e yalnız telefonda giriş-çıkışı denetliyor.
- Mola önerisinin çalışan e2e testi kalmadı.

**CI:** Her PR ve `main` itmesinde typecheck, lint, birim test ve derleme koşuyor. E2E yalnız elle (`e2e.yml`). Erişilebilirlik taraması, boyut bütçesi ve `npm audit` yok.

**Öneri:** Her PR'de 5 dakikalık bir duman paketi: 24 sahneye giriş-çıkış (telefon + tahta), axe, mola kartı. Tam paket gece koşsun.

## 9. Gizlilik ve güvenlik

| Kayıt | İçerik |
|---|---|
| `dek_campus_v1_state`, `dek_campus_profile_v1:*:state` | Ayarlar, görev ilerlemesi, seçimler, çocuğun yazdığı metin |
| `dek_campus_profiles_v1` | Takma ad, avatar, karakter, sınıf |
| `dek_campus_active_profile_id_v1`, `dek_campus_migrated_v1` | Etkin profil, göç bayrağı |
| Profil altı anahtarlar | İngilizce aşamaları, veteriner, pilot, arkeolog, sanal gezi |
| IndexedDB `dek_campus_db` | Çizimler |
| `gunes_sistemi_*`, `gokyuzu_ressami_durum_v1` | Paket ayarları; "Verileri sil" bunları da kapsıyor |
| Samanyolu önbelleği | Yalnız kendi dosyaları, kişisel veri yok; "Verileri sil" kapsamında değil |

- **Dış istekler:** iki dış iframe ve Vercel sayacı (aynı alan adı altından). Dış yazı tipi ve CDN yok.
- **Iframe:** Kamera, mikrofon ve konum Rota Aksaray'da kapalı; iki dış sitede `no-referrer` var. Kendi paketlerimiz için D-031.
- **Başlıklar (canlı):** HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` var. CSP ve çerçeve koruması yok.
- **npm audit:** D-045.
- **Çocuk verisi riski:** düşük. Hesap ve sunucu yok. Kalan riskler: takma ad kutusuna gerçek ad yazılması (D-012), ortak tahtada profillerin kalması (silme düğmesi var) ve iki dış sitenin kendi veri davranışı (denetlenemedi).

## 10. Geliştirme fırsatları

| # | Öneri | Gerekçe | Emek |
|---|---|---|---|
| 1 | Her sahnede kalıcı "Şimdi ne yapacağım?" satırı ve ekran dışı hedef oku | Balonu kaçıran ya da okuyamayan çocuk takılmaz; Ay sahnesindeki ok iyi örnek | M |
| 2 | Yönergeyi yeniden dinleme düğmesi her sahnede aynı yerde | 2. sınıfta okuma hızı düşük; bazı sahnelerde var, bazısında yok | M |
| 3 | Kılavuza "Yarın derste aç" sayfası: sahne, süre, hazırlık, 3 soru | Öğretmen 17 ekranlık metni derste okuyamaz | M |
| 4 | Öğretmen için sahneye doğrudan bağlantı (`/yuruyus?sahne=itfaiyeci`) | Tahtada profil ve yürüyüş beklemeden derse başlanır | M |
| 5 | Kısa mesleklere ikinci tur: Doktor, Veteriner, Trafik Polisi | Birkaç dakikalık sahneler derse yayılır; görsel altyapı hazır | L |
| 6 | Tahtada "sırayla oyna" düzeni: her adımda "Sıradaki arkadaşın gelsin" | Tek tahta, çok öğrenci; puan gerektirmez | S |
| 7 | Dış etkinlikler için derste yedek: engel varsa "Çevrimdışı dene" yönlendirmesi | Okul ağı filtreleri derste sürpriz olmasın | M |
| 8 | Gezi ve mesleklerin sonunda tek bir konuşma sorusu | Cami duraklarındaki yansıma sorusu iyi çalışıyor; aynı kalıp yaygınlaşsın | S |
| 9 | Bilgi kartlarına öğretmen için kaynak satırı (kılavuzda) | Doğruluk onayı görünür olur | M |
| 10 | Başlangıçta 20 saniyelik yürüme alıştırması (tek halka) | İlk kez giren çocuk halka mantığını öğrenir, "Kampüsten Çık" sorunu da çözülür | S |

## Önerilen iş paketleri (öncelik sırasıyla)

| Sıra | Dal | Kapsam | Emek |
|---|---|---|---|
| 1 | `fix/telefon-takilmalar` | D-001, D-004, D-006, D-020, D-021, D-022, D-040 | M |
| 2 | `fix/beyan-ve-kilavuz` | D-027, D-036 (D-002 giderildi) | S |
| 3 | `fix/dis-etkinlik-hata-ekrani` | D-003 (giderildi) | M |
| 4 | `fix/pedagoji-kurallari` | D-008, D-009, D-010, D-011, D-012, D-037 | M |
| 5 | `test/e2e-guncelleme` | D-007; ardından CI duman paketi | L |
| 6 | `fix/ilk-izlenim` | D-013, D-014, D-023, D-024, D-025, D-026, D-038, D-046 | M |
| 7 | `fix/gokyuzu-ressami-telefon` (var olan dal) + Güneş Sistemi kaynağı | D-005, D-016, D-035, D-041 | M |
| 8 | `fix/erisilebilirlik-2` | D-015, D-017, D-018, D-019, D-039 | M |
| 9 | `chore/onbellek-ve-basliklar` | D-029, D-031, D-044, D-045 | S |
| 10 | `docs/bilgi-dogrulama` | D-028 ve bölüm 4 tablosu; uzman onayı | M |
| 11 | `perf/gorseller-ve-temizlik` | D-030, D-033, D-043 | M |
| 12 | `refactor/sahne-kayit-defteri` | D-032, D-034 (5. paketten sonra) | L |

D-042, öneri 3 ile birlikte ele alınmalıdır.
