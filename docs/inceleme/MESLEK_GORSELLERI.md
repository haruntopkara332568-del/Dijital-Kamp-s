# Hayalden Gerçeğe — Meslek Görselleri, Karakter ve Ses Denetimi

- Tarih: 16 Aralık 2026
- Dal: `denetim/meslek-gorselleri` (main `42ade9d` üzerinden)
- Kapsam: Yalnız inceleme. Kod, görsel, ses ve test değiştirilmedi. Bu dalda yalnız bu dosya ve `docs/inceleme/meslek/` altındaki küçültülmüş önizlemeler var.

## Yöntem

- **Kapaklar:** Salondaki 12 kapak tek bir atlas dosyasından gelir: `public/assets/walkable/career-portraits.webp` (1448×1086, 4 sütun × 3 satır). Hangi hücrenin hangi mesleğe ait olduğu `src/data/discoveryCareerConfig.ts:221-232` (`CAREER_LIST`, `portrait` alanı) içinde yazılı. Hücreleri tek tek kesip gözle inceledim.
- **İçerideki karakter:** Her sahnenin renderer, bileşen ve içerik dosyalarından hangi görselin çizildiğini buldum, görselleri gözle inceledim.
- **Ses:** Kayıtlı `.mp3` dosyalarını kulakla dinleyemedim. Yerine her dosyanın temel ses perdesini (F0, ortanca) ölçtüm. Bu dosyalarda iki grup net ayrışıyor: 184–262 Hz (kadın sesi aralığı) ve 103–176 Hz (erkek sesi aralığı; aynı klinikteki "Baba" kayıtları 142–144 Hz). Tablodaki ses cinsiyeti bu ölçüme ve koddaki açıklamalara dayanır; kulakla bir kez doğrulanması iyi olur.
- **Tarayıcı sesi (TTS):** `src/services/speech.ts` içindeki ortak seçim `findBestVoice` (satır 27) cinsiyete bakmaz; cihazda ilk bulunan/“doğal” adlı Türkçe sesi seçer. Bu yüzden kadın sesi seçen kod (`pickTurkishFemaleVoice`, satır 47; ya da Mimar'daki kendi `pickFemaleTurkishVoice` işlevi) kullanılmayan sahnelerde sesin cinsiyeti **cihaza bağlıdır**.
- Gözle emin olamadığım yerlere "belirsiz" yazdım.

## Özet tablo

| # | Meslek | Sahne | Kapak | İçerideki karakter | Ses | Tutarlı mı? |
|---|---|---|---|---|---|---|
| 1 | Astronot | `discovery_moon` | erkek | belirsiz (kasklı; öğrencinin kendisi) | yok | çelişki yok (içerisi belirsiz) |
| 2 | Doktor | `discovery_doctor` | kadın | kadın | kayıt, kadın | **evet** |
| 3 | Veteriner Hekim | `discovery_vet` | kadın | kadın | kayıt, kadın | **evet** |
| 4 | Pilot | `discovery_pilot` | erkek | erkek | TTS, erkek adlı ses | **evet** |
| 5 | Mimar | `discovery_architect` | erkek | kadın | kayıt, kadın (+ kadın TTS yedeği) | **hayır** |
| 6 | İtfaiyeci | `discovery_firefighter` | kadın | kadın (ekip lideri) | TTS, cinsiyet seçilmiyor | görsel evet, ses cihaza bağlı |
| 7 | Trafik Polisi | `discovery_traffic_officer` | erkek | kadın | kayıt, kadın (dosya adı "selin") | **hayır** |
| 8 | Arkeolog | `discovery_archaeologist` | kadın | kadın (Selin) | kayıt, kadın | **evet** |
| 9 | Yazılım Mühendisi | `discovery_software_engineer` | erkek | insan karakter yok (yalnız robot) | TTS, cinsiyet seçilmiyor | çelişki yok, ses cihaza bağlı |
| 10 | Bilim İnsanı | `discovery_scientist` | kadın | insan karakter yok | TTS anlatım, cinsiyet seçilmiyor | çelişki yok |
| 11 | Ziraat Mühendisi | `discovery_agricultural` | erkek (sakallı) | görünüş belirsiz; kod ve ses kadın | kayıt, kadın (+ kadın TTS yedeği) | **hayır** |
| 12 | Deniz Biyoloğu | `discovery_marine_biology` | kadın | erkek | kayıt, erkek (TTS yedeği cinsiyet seçmiyor) | **hayır** |

**Sonuç:** 4 meslek tutarlı (Doktor, Veteriner Hekim, Pilot, Arkeolog), 4 meslek uyuşmuyor (Mimar, Trafik Polisi, Ziraat Mühendisi, Deniz Biyoloğu). Kalan 4'ünde (Astronot, İtfaiyeci, Yazılım Mühendisi, Bilim İnsanı) kapak ile içerisi çelişmiyor ama içeride karakter ya yok ya belirsiz, ya da ses cihaza göre değişebiliyor.

## Ayrıntılı tablo

Kapak dosyası her meslek için aynı: `public/assets/walkable/career-portraits.webp`, parantez içinde hücre numarası (0'dan, soldan sağa, yukarıdan aşağı). Bir kapağı değiştirmek bu tek dosyada bir hücreyi yeniden çizmek demek.

### 1. Astronot — `discovery_moon`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 0 · **erkek** · ![](meslek/kapak-01-astronot.jpg) |
| İçerideki karakter | `public/assets/walkable/moon/astronaut-idle.webp` + `astronaut-walk-left-0..3.webp` + `astronaut-walk-right-0..3.webp` = **9 poz** (tanım: `src/features/walkable/engine/assetLoader.ts:96-107`). Astronot öğrencinin kendisidir (oyuncu). Kask vizörü kapalı, yüz görünmüyor · **belirsiz** · ![](meslek/ic-01-astronot.jpg) |
| Kullanılmayan görseller | `astronaut_real.png` ve `career_astronaut_card.png` `assetLoader.ts:90,92`'de tanımlı; başka dosyada kullanımı bulamadım. İkisi de gerçek fotoğraf, kasklı, belirsiz. |
| Diğer karakterler | Yok |
| Ses | Sahnede seslendirme yok (yalnız yazılı yönergeler, `discoveryCareerConfig.ts:208-213`). |
| Metinde cinsiyet ipucu | Yok |
| Tutarlı mı? | Çelişki yok. İçerisi belirsiz olduğu için kapak hangi cinsiyette olursa uyar. |
| Düzeltme maliyeti | Gerekmiyor. |

### 2. Doktor — `discovery_doctor`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 1 · **kadın** · ![](meslek/kapak-02-doktor.jpg) |
| İçerideki karakter | `public/assets/walkable/doctor-guide-atlas.png` (887×444), **2 poz** (duruş, el hareketi; `doctorRoomSceneRenderer.ts:129-134`) · **kadın** · ![](meslek/ic-02-doktor.jpg) |
| Diğer karakterler | Hasta çocuk: Deniz, öğrenci Deniz'i seçtiyse Arda (`doctorVisitContent.ts:43-50`). İkisi de öğrenci karakter atlaslarından, **erkek** çocuk görünüşlü. |
| Ses | Kayıt: `public/assets/walkable/doctor-voice/` (3 dosya: welcome, stethoscope, feedback; `doctorVisitContent.ts:61,66,73`). Ölçülen perde 200–211 Hz → **kadın**. TTS yedeği yok; kayıt çalmazsa yazıyla devam ediyor. |
| Metinde cinsiyet ipucu | Yok. Konuşan adı "Doktor" (`doctorVisitContent.ts:38`), metin "Ben doktorum" (`:60`). |
| Tutarlı mı? | **Evet.** |

### 3. Veteriner Hekim — `discovery_vet`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 2 · **kadın** · ![](meslek/kapak-03-veteriner-hekim.jpg) |
| İçerideki karakter | `public/assets/walkable/veterinary-adults-atlas.png` (4×2), veteriner 2. satır, **4 poz** (`veterinaryClinicSceneRenderer.ts:222`) · **kadın** · ![](meslek/ic-03-veteriner-hekim.jpg) |
| Diğer karakterler | Baba: aynı atlasın 1. satırı, 4 poz (`veterinaryClinicSceneRenderer.ts:230`) · **erkek** · ![](meslek/ic-03-baba.jpg). Köpek Boncuk (`boncuk-atlas.png`, 6 poz). |
| Ses | Kayıt: `public/assets/walkable/vet-voice/`. Veteriner (welcome, care, feedback) 232–235 Hz → **kadın**; Baba (father-mat, father-water) 142–144 Hz → **erkek**. TTS yedeği yok. |
| Metinde cinsiyet ipucu | "Baba" (`veterinaryClinicContent.ts:42`). Veteriner için yok ("Ben veteriner hekimim", `:50`). |
| Tutarlı mı? | **Evet.** |

### 4. Pilot — `discovery_pilot`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 3 · **erkek** · ![](meslek/kapak-04-pilot.jpg) |
| İçerideki karakter | `public/assets/walkable/pilot-captain-atlas.png` (4×2 = **8 kare**; yürüme, arka, oturma, el hareketi) · **erkek** · ![](meslek/ic-04-pilot.jpg) |
| Diğer karakterler | Kokpitte öğrencinin kendi karakteri. |
| Ses | Tarayıcı TTS. Kaptan için yalnız adı erkek olan sesler aranıyor: `tolga` / `ahmet` (`usePilotExperience.ts:38-39`). Bu sesler cihazda yoksa kaptan konuşmuyor, balon yazıyla kalıyor. `pickTurkishFemaleVoice` kullanılmıyor (gerekmiyor). |
| Metinde cinsiyet ipucu | "Kaptan pilotum" (`pilotExperienceContent.ts:17`), "Kaptan Pilot" (`PilotCockpit.tsx:301`, `WalkableCampusView.tsx:2289`). Cinsiyet belirtmiyor. |
| Tutarlı mı? | **Evet.** |

### 5. Mimar — `discovery_architect`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 4 · **erkek** (gözlüklü, kıvırcık saçlı) · ![](meslek/kapak-05-mimar.jpg) |
| İçerideki karakter | `public/assets/walkable/architect/mimar-character.webp` (284×720), **1 poz** (`architectExperienceConfig.ts:67`) · **kadın** · ![](meslek/ic-05-mimar.jpg) |
| Diğer karakterler | Yok |
| Ses | Kayıt: `public/assets/walkable/architect/mimar-intro.mp3`, `mimar-closing.mp3` (`architectExperienceConfig.ts:69-71`), 203–208 Hz → **kadın**. Kayıt çalmazsa yalnız kadın TTS sesi seçiliyor; erkek ses hiç seçilmiyor (`useArchitectExperience.ts:19-37`, kendi `pickFemaleTurkishVoice` işlevi; ortak `pickTurkishFemaleVoice` değil). |
| Metinde cinsiyet ipucu | Kodda: "Mimar kadın bir karakterdir" (`useArchitectExperience.ts:19`). Öğrencinin gördüğü metinde yok ("Merhaba, ben mimarım!", `architectExperienceConfig.ts:76`; konuşan adı "Mimar", `:90`). |
| Tutarlı mı? | **Hayır.** Kapak erkek; içerideki karakter, ses ve kod kadın. |
| Düzeltme maliyeti | Kapak: atlasın 1 hücresi (1 dosya). İçeri: 1 karakter görseli + 2 ses kaydı + `useArchitectExperience.ts` içindeki kadın-ses kuralı ve açıklaması (1 kod dosyası). |

### 6. İtfaiyeci — `discovery_firefighter`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 5 · **kadın** · ![](meslek/kapak-06-itfaiyeci.jpg) |
| İçerideki karakter | Ekip lideri: `public/assets/walkable/firefighter-leader.png` (252×512), **1 poz** (`firefighterStationContent.ts:9`) · **kadın** · ![](meslek/ic-06-itfaiyeci-ekip-lideri.jpg) |
| Diğer karakterler | Yok (öğrencinin kendi karakteri). |
| Ses | Tarayıcı TTS, kayıt yok. `getSpeechVoices` → `findBestVoice` kullanılıyor (`useFirefighterVisit.ts:152-155`); **cinsiyet seçilmiyor**, `pickTurkishFemaleVoice` kullanılmıyor. Windows'ta Tolga gibi bir erkek ses ilk sıradaysa kadın lider erkek sesle konuşabilir. |
| Metinde cinsiyet ipucu | Yok. "Ekip lideri" (`firefighterStationContent.ts:20`), "Merhaba, ben ekip lideriyim" (`:54`). |
| Tutarlı mı? | Görsel olarak **evet**; ses cihaza bağlı. |
| Düzeltme maliyeti | Ses için 1 kod dosyası (`useFirefighterVisit.ts`): Ziraat'taki gibi `pickTurkishFemaleVoice` ile kadın sesi seçmek. Görsel gerekmiyor. |

### 7. Trafik Polisi — `discovery_traffic_officer`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 6 · **erkek** · ![](meslek/kapak-07-trafik-polisi.jpg) |
| İçerideki karakter | Önden: `public/assets/walkable/traffic-police-poses.webp` (**3 poz**: duruş, el kaldırma, düdük). Arkadan: `traffic-police-back-poses.webp` (**2 poz**). Kod önden ve arkadan 0. ve 1. pozu kullanıyor (`TrafficOfficerScene.tsx:160-161`). · **kadın** (topuz saç) · ![](meslek/ic-07-trafik-polisi.jpg) |
| Diğer karakterler | Yayalar ve araçlar kodla çiziliyor; ayrı insan görseli bulamadım. |
| Ses | Kayıt: `public/assets/walkable/traffic-voice/selin-opening.mp3`, `selin-dress.mp3`, `selin-finish.mp3` (`trafficOfficerContent.ts:22-26`), 222–242 Hz → **kadın**. TTS yedeği yok. |
| Metinde cinsiyet ipucu | Ekranda yok ("Ben trafik polisiyim", `trafficOfficerContent.ts:14`). Ses dosyalarının adında "selin" geçiyor (`:23-25`); öğrenci bunu görmüyor. |
| Tutarlı mı? | **Hayır.** Kapak erkek; içerideki karakter ve ses kadın. |
| Düzeltme maliyeti | Kapak: atlasın 1 hücresi (1 dosya). İçeri: 2 poz dosyası (5 poz) + 3 ses kaydı. |

### 8. Arkeolog — `discovery_archaeologist`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 7 · **kadın** · ![](meslek/kapak-08-arkeolog.jpg) |
| İçerideki karakter | Rehber Selin: `public/assets/walkable/gobeklitepe/selin-pose-1.webp`, `selin-pose-2.webp` (**2 poz**; 3. poz 2. dosyayı kullanıyor, `gobeklitepeConfig.ts:61-63`) · **kadın** · ![](meslek/ic-08-arkeolog-selin.jpg) |
| Diğer karakterler | Öğrencinin kendi karakteri. Öğrenci profilinde Selin veya Kerem seçiliyse öğrenci Ece olarak çiziliyor (`gobeklitepeConfig.ts:24-38`). |
| Ses | Kayıt: `public/assets/walkable/gobeklitepe-voice/` (7 dosya), 188–211 Hz → **kadın**. Kodda "doğal Türkçe kadın sesi" (`gobeklitepeConfig.ts:323`). |
| Metinde cinsiyet ipucu | İsim "Selin" (`gobeklitepeConfig.ts:371`). |
| Tutarlı mı? | **Evet.** |

### 9. Yazılım Mühendisi — `discovery_software_engineer`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 8 · **erkek** (sakallı, gözlüklü) · ![](meslek/kapak-09-yazilim-muhendisi.jpg) |
| İçerideki karakter | **İnsan karakter çizilmiyor.** Sahnede robot var: `public/assets/walkable/yazilim/robot-on.webp`, `robot-yan.webp`, `robot-arka.webp` (3 görünüm) · ![](meslek/ic-09-yazilim-robot.jpg) |
| Diğer karakterler | Yok |
| Ses | Tarayıcı TTS, kayıt yok. `speakSegments` varsayılan sesle çağrılıyor (`useSoftwareEngineerExperience.ts:80,102`); **cinsiyet seçilmiyor**. |
| Metinde cinsiyet ipucu | Yok. "Hoş geldin, ben yazılım mühendisiyim" (`softwareEngineerContent.ts:79`). |
| Tutarlı mı? | Görsel çelişki yok. Mühendis konuşuyor ama ses cihaza göre kadın da erkek de çıkabilir. |
| Düzeltme maliyeti | Kapağı korumak için 1 kod dosyasında erkek sesi seçmek (Pilot'taki gibi). |

### 10. Bilim İnsanı — `discovery_scientist`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 9 · **kadın** · ![](meslek/kapak-10-bilim-insani.jpg) |
| İçerideki karakter | **İnsan karakter yok.** Sahnede masa, lamba ve oyuncak kirpi var (`public/assets/walkable/bilim/`). Önizleme eklenmedi. |
| Diğer karakterler | Yok |
| Ses | Tarayıcı TTS, tek cümlelik soru (`useScienceExperiment.ts:13`, metin `scienceExperimentContent.ts:40`); **cinsiyet seçilmiyor**. Kendini tanıtan bir konuşmacı yok. |
| Metinde cinsiyet ipucu | Yok |
| Tutarlı mı? | Çelişki yok. |
| Düzeltme maliyeti | Gerekmiyor. |

### 11. Ziraat Mühendisi — `discovery_agricultural`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 10 · **erkek** (sakallı) · ![](meslek/kapak-11-ziraat-muhendisi.jpg) |
| İçerideki karakter | `public/assets/walkable/ziraat-muhendisi-atlas.webp` (4×4 = **16 kare**, `assetLoader.ts:114`). Kare küçük (140×180), kısa kızıl saç ve tulum; yüzden cinsiyet okunamıyor · görünüş **belirsiz** · ![](meslek/ic-11-ziraat-muhendisi.jpg) |
| Diğer karakterler | Yok |
| Ses | Kayıt: `public/assets/walkable/ziraat-voice/` (22 dosya), 184–262 Hz → **kadın**. Kayıt çalmazsa `pickTurkishFemaleVoice` ile kadın TTS; erkek ses çıkarsa hiç konuşmuyor, yazıyla devam ediyor (`useAgriculturalEngineerVisit.ts:117,136-145`). |
| Metinde cinsiyet ipucu | Kodda: "Ziraat mühendisi bir kadın" (`useAgriculturalEngineerVisit.ts:136`). Öğrencinin gördüğü metinde yok ("Merhaba, ben ziraat mühendisiyim", `agriculturalEngineerContent.ts:40`). |
| Tutarlı mı? | **Hayır.** Kapak sakallı erkek; ses ve kod kadın; görsel belirsiz. |
| Düzeltme maliyeti | Kapak: atlasın 1 hücresi (1 dosya). İçeri: 16 karelik atlas + 22 ses kaydı + 1 kod dosyası. |

### 12. Deniz Biyoloğu — `discovery_marine_biology`

| Alan | Bulgu |
|---|---|
| Kapak | Hücre 11 · **kadın** · ![](meslek/kapak-12-deniz-biyologu.jpg) |
| İçerideki karakter | `public/assets/walkable/deniz/biyolog.webp` (283×640), **1 poz** (`assetLoader.ts:124`) · **erkek** · ![](meslek/ic-12-deniz-biyologu.jpg) |
| Diğer karakterler | Yok (deniz canlıları). |
| Ses | Kayıt: `public/assets/walkable/deniz/ses/` (54 dosya, ElevenLabs; `marineBiologistVoice.ts:3`), açılış ve kapanış 131–147 Hz, tüm dosyalar 103–176 Hz → **erkek**. Kayıt çalmazsa `speakSegments` varsayılan TTS'e düşüyor (`useMarineBiologistVisit.ts:134`); **cinsiyet seçilmiyor**, kadın ses de çıkabilir. |
| Metinde cinsiyet ipucu | Yok. "Merhaba, ben deniz biyoloğuyum" (`marineBiologistContent.ts:286`), etiket "Deniz Biyoloğu:" (`:282`). |
| Tutarlı mı? | **Hayır.** Kapak kadın; içerideki karakter ve ses erkek. |
| Düzeltme maliyeti | Kapak: atlasın 1 hücresi (1 dosya). İçeri: 1 karakter görseli + 54 ses kaydı. |

## Sayımlar

| | Kadın | Erkek | Belirsiz / yok |
|---|---|---|---|
| Kapak | 6 (Doktor, Veteriner Hekim, İtfaiyeci, Arkeolog, Bilim İnsanı, Deniz Biyoloğu) | 6 (Astronot, Pilot, Mimar, Trafik Polisi, Yazılım Mühendisi, Ziraat Mühendisi) | 0 |
| İçeride (görsel, kod ve ses birlikte) | 7 (Doktor, Veteriner Hekim, Mimar, İtfaiyeci, Trafik Polisi, Arkeolog, Ziraat Mühendisi*) | 2 (Pilot, Deniz Biyoloğu) | 3 (Astronot belirsiz; Yazılım Mühendisi ve Bilim İnsanı'nda karakter yok) |

\* Ziraat Mühendisi'nin görseli tek başına belirsiz; kadın sayılması ses kayıtlarına ve koddaki açıklamaya dayanıyor.

Kapaklar dengeli (6/6). İçerisi kadın ağırlıklı (7 kadın, 2 erkek).

## Uyuşmayanlar ve en ucuz düzeltme

| Meslek | Uyuşmazlık | En ucuz yol | Ne değişir |
|---|---|---|---|
| Mimar | Kapak erkek, içerisi kadın | Kapak hücresini kadın yapmak | `career-portraits.webp`, hücre 4 |
| Trafik Polisi | Kapak erkek, içerisi kadın | Kapak hücresini kadın yapmak | `career-portraits.webp`, hücre 6 |
| Ziraat Mühendisi | Kapak erkek, içerisi kadın | Kapak hücresini kadın yapmak | `career-portraits.webp`, hücre 10 |
| Deniz Biyoloğu | Kapak kadın, içerisi erkek | Kapak hücresini erkek yapmak | `career-portraits.webp`, hücre 11 |

Dördü de aynı atlas dosyasında. Tek bir yeni atlas ile hepsi birlikte düzeltilebilir; kod değişmez.

### Denge notu

Yalnız bu dört kapak değişirse kapaklar 8 kadın / 4 erkek olur. 6/6 dengesini korumanın en ucuz iki yolu:

1. **Mimar'ı içeriden erkek yapmak** (kapak erkek kalır): 1 karakter görseli + 2 ses kaydı + `useArchitectExperience.ts` içindeki kadın-ses kuralı. Uyuşmayan dört meslek içinde içeriden düzeltmesi en ucuz olan bu. Böylece kapaklar 7 kadın / 5 erkek olur.
2. **Bilim İnsanı kapağını erkek yapmak**: içeride karakter olmadığı için yalnız 1 atlas hücresi. 1. adımla birlikte kapaklar 6 kadın / 6 erkek olur.

Bu yolla içerideki karakterler 6 kadın (Doktor, Veteriner Hekim, İtfaiyeci, Trafik Polisi, Arkeolog, Ziraat Mühendisi) ve 3 erkek (Pilot, Mimar, Deniz Biyoloğu) olur; Astronot, Yazılım Mühendisi ve Bilim İnsanı'nda içeride görünen bir insan yok.

### Sesle ilgili ek bulgular (görselden bağımsız)

- **İtfaiyeci:** Kadın ekip lideri cinsiyet seçmeyen TTS ile konuşuyor; bazı cihazlarda erkek sesle konuşabilir. Düzeltme: `useFirefighterVisit.ts` (1 dosya) içinde `pickTurkishFemaleVoice` kullanmak.
- **Yazılım Mühendisi:** "Ben yazılım mühendisiyim" cümlesi cinsiyet seçmeyen TTS ile okunuyor; kapak erkek. Düzeltme: 1 kod dosyasında erkek ses seçmek (Pilot'taki kaptan sesi gibi).
- **Deniz Biyoloğu:** Kayıt çalmazsa yedek TTS cinsiyet seçmiyor; erkek biyolog kadın sesle konuşabilir.
- **Ortak servis:** `src/services/speech.ts` içinde yalnız `pickTurkishFemaleVoice` var; erkek ses seçen ortak bir işlev yok. Pilot kendi listesini kullanıyor (`usePilotExperience.ts:38-48`), Mimar da kendi kadın-ses işlevini (`useArchitectExperience.ts:23-37`).

## Öğretmen kılavuzu (`src/data/ogretmenKilavuzu.ts`)

Dosyada (230 satır) meslek karakterlerinin cinsiyetini belirten bir ifade bulamadım ("kadın", "erkek", "abla", "ağabey", "hanım", "bey", isim vb. geçmiyor). Mesleklerle ilgili geçen yerler:

- `:38` — "her sahnede bir yer, meslek veya konu kısa görevlerle tanıtılır" (cinsiyet yok)
- `:59` — "bazı mesleklerde kayıtlı Türkçe anlatım vardır" (cinsiyet yok)
- `:193` — "Doktor, veteriner ve ziraat sahnelerindeki kayıtlı anlatımlar yavaşlamaz." (cinsiyet yok)

Kapak veya içerik hangi yönde değişirse değişsin kılavuzda düzeltilecek metin yok.

## Önizlemeler

`docs/inceleme/meslek/` altında: 12 kapak (`kapak-01` … `kapak-12`) ve 12 iç karakter önizlemesi (`ic-01` … `ic-12`; Veteriner için Baba da eklendi, Bilim İnsanı'nda karakter olmadığından önizleme yok). Hepsi 200 px yükseklikte JPEG, toplam ~220 KB.
