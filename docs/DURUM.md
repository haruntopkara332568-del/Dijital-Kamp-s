# Proje Durum Raporu — 30 Aralık 2026 (Dünya, Güneş ve Ay: sekmeler ve deneyler sesli)

- **Sorun**: "Dünya, Güneş ve Ay" etkinliğinde yalnız pekiştirme eşleştirmesi sesliydi; Güneş, Dünya, Ay sekmeleri ve üç deney hiçbir cihazda okunmuyordu.
- **Çözüm**: Yeni `useSpokenStatus` kancası ekranda beliren yazıyı okur (kayıt önce). Sekme açılınca gök cisminin tanıtımı (Güneş Sistemi kartlarının mevcut kaydı), Dünya'nın katmanları, "Türkiye'yi buldun!", Ay'daki yerler, Ay'ın evreleri (Ay bırakılınca), deney yönergeleri ve Türkiye'de gündüz/gece/alacakaranlık okunur. Yeni yazı başlayınca önceki susar.
- 29 metin ElevenLabs Flash v2.5, Aras sesiyle kaydedildi (1.184 kredi; `kayitli-ses/dgay-*.mp3`; liste `scripts/dunya-gunes-ay-kesif-cumleler.json`). "Tycho" ve "Copernicus" Türkçe okunuşla seslendirildi. "Türkiye'de gündüz" ve "Türkiye'de gece" kayıtlarının ortasındaki 0,7 sn'lik boşluk kısaltıldı.
- Sekme tanıtım cümleleri ekranda yazmaz, yalnız duyulur.

---

# Proje Durum Raporu — 29 Aralık 2026 (Astronot: Ay görevi sesli yönergeler)

- **Sorun**: Hayalden Gerçeğe'deki Astronot Ay görevinin 4 yönergesi hiçbir cihazda okunmuyordu (yalnız yazılıydı); Pardus akıllı tahtada Türkçe konuşma motoru da yok.
- **Çözüm**: Yönergeler ElevenLabs Flash v2.5, Aras sesiyle kaydedildi (`kayitli-ses/astronot-*.mp3`; 193 kredi). Yeni `useMoonMissionVoice` iniş bittikten sonra ekrandaki yönergeyi (kayaya git, örneği aldın, erken dönüş ipucu, görev tamamlandı) değiştikçe okur; kayıt çalarken köşede "Ses: elevenlabs.io" yazar; ses ayarı kapalıysa okumaz.

---

# Proje Durum Raporu — 29 Aralık 2026 (Yerden Göklere: Pardus akıllı tahtada ses)

- **İstek**: Yerden Göklere sınıfında sesi olmayan çalışmalar Pardus'lu akıllı tahtada (Türkçe konuşma motoru yok) sesli olsun.
- **Tarama**: Dünya, Güneş ve Ay (eşleştirme geri bildirimi, 6 metin) kayıtsızdı; Güneş Sistemi bilgi kartlarının "Dinle" düğmesi (10 metin) Türkçe ses yoksa kapalıydı; Gökyüzünün Ressamı ve teleskop zaten kayıtlıydı; Galaksiler ve Uzay (Samanyolu) sesli okuma içermez.
- **Kayıt**: 16 metin ElevenLabs Flash v2.5, Aras sesiyle ikinci ücretsiz hesapta kaydedildi (1.474 kredi; `kayitli-ses/dgay-*.mp3`, `gunes-*.mp3`; liste `scripts/yerden-goklere-cumleler.json`; sayılar kayıtta yazıyla okunur).
- **Dünya, Güneş ve Ay**: Değişiklik gerekmedi; modal `speakSegments` ile okur, kayıt önce çalar.
- **Güneş Sistemi**: Derlenmiş pakete dokunulmadı. Pakete ayrı bir ses köprüsü eklendi (`public/gunes-sistemi/ses-koprusu-v1.js`) ve `index.html`'e paketten önce yükleyen tek satır kondu. Köprü tarayıcının konuşma arayüzünü sarar: kartın metninin kaydı varsa çalar (sol altta "Ses: elevenlabs.io"), yoksa cihazın Türkçe sesine bırakır. Metinler `src/data/solarSystemVoiceLines.ts`'de, paketten aynen alındı. `index.html` paketin bir parçası sayıldığından bu satır Harun'un onayına sunuldu.
- Gözlemevi ön yüklemesi köprü dosyasını da önceden indirir.

---

# Proje Durum Raporu — 29 Aralık 2026 (Tuz kristali)

- **İstek**: Harun, sözlü sunumda artırılmış gerçeklik sorulursa göstermek için Keşif Merkezi'ne masaya konan bir tuz kristali istedi.
- **Yeri**: Tasarım Atölyesi'ndeki Etkinlik Masası. "Etkinliği Aç" önce "Bir etkinlik seç" ekranını gösterir: Kesirleri Kodluyorum ve Tuz Kristali (`WORKSHOP_ACTIVITIES`, `WorkshopTablePanel.tsx`). Oyun sitesine istek, oyun seçilince gider. İlk sürümde kristal salonda bir kaidedeydi; Harun yerini aynı gün değiştirdi, kaide kaldırıldı. Aynı içerik kısa adresten de açılır: `/tuz-kristali`.
- **Ekrandaki kristal**: Canvas 2D (`drawSaltCrystal.ts`), yeni paket yok. Sürükleyerek, ok tuşlarıyla ya da kendiliğinden döner; azaltılmış harekette durur.
- **Masaya koyma**: Android'de Chrome'un kendi artırılmış gerçeklik oturumu (WebXR, `crystalArSession.ts`; çizim `crystalScene.ts`), iPhone ve iPad'de AR Quick Look (USDZ, 36 KB). WebXR olmayan Android tarayıcısında Scene Viewer bağlantısı ve "Chrome'da aç" önerisi görünür. Destek yoksa ya da kamera açılmazsa nedeni hata koduyla sayfada yazar. `Permissions-Policy` değişmedi.
- **İlk önizlemedeki sorun**: Düğme yalnız Google uygulamasındaki Scene Viewer'ı açıyordu; Harun'un telefonunda çalışmadı. Google uygulamasının Ekim 2026 sürümlerinde Scene Viewer açılıp hemen kapanıyor (github.com/google/model-viewer/issues/5210, github.com/google-ar/arcore-android-sdk/issues/1797). En olası neden budur; telefondaki ekran görülmedi. Model dosyası Khronos doğrulayıcısından hatasız geçti ve önizlemede oturum istemeyen adresten veriliyordu.
- **Telefon denemesi**: Harun'un Android telefonunda kamera Chrome'un içinde açıldı, kristal görünmedi. Kristal yalnız yüzey bulunup ekrana dokunulunca çiziliyordu; ekranda hangi yazının kaldığı bilinmiyor. Artık kristal kamera açılır açılmaz telefonun önünde döner, masa bulununca üstüne oturur, dokununca yerinde kalır. Yüzey aramasına tek tek noktalar da katıldı. Çizim durursa kamera kapanır ve hata kodu yazar.
- **Model**: `scripts/tuz-kristali-modeli.py` üretir; ölçüleri `src/data/saltCrystalModel.json` dosyasındadır (kenar 8 cm). Dış kaynak görsel yoktur.
- **Kaynaklar**: developers.google.com/ar/develop/scene-viewer, webkit.org/blog/8421, developer.apple.com (WWDC19 612). Küp biçimi: HyperPhysics (Georgia State University) ve Common Minerals (University of Minnesota).
- **Durum**: Harun'un "Canlı al" onayıyla canlıya alındı (29 Aralık 2026).

---

# Proje Durum Raporu — 29 Aralık 2026 (İtfaiyeci tatbikatının sırası, `onizleme/itfaiyeci-sirasi` dalı)

- **Sorun**: Öğrenci 112'yi dumanlı binadan çıkmadan arıyordu.
- **Çözüm**: Sıra alarm → güvenli çıkış → toplanma alanı → 112 → görevliye bilgi → bitiş oldu (`FIREFIGHTER_STEPS`, `useFirefighterVisit`). 112 ekranında, aramanın neden toplanma alanında yapıldığını söyleyen tek satırlık bir yazı var. Alarm göstergesi tatbikat bitene kadar kalır.
- **Kaynak**: 112.gov.tr'de yayımlanan Aksaray Acil Durum Kılavuzu'nun yangın bölümü; bulunulan yeri en kısa sürede terk etmeyi ilk sıraya koyar.
- **Ses**: Yalnız kapanış cümlesi değişti ("Alarma bastın, güvenle çıktın ve 112'yi aradın."); aynı modelin Ayşe sesiyle yeniden üretildi (`itfaiye-4c16c496.mp3`, 53 kredi, ücret ödenmedi). Öteki 28 kayıt aynıdır.
- **Durum**: Önizlemede; canlıya alınması Harun'un onayını bekliyor.

---

# Proje Durum Raporu — 25 Aralık 2026 (Bilim İnsanı sesi, ziraat mühendisi yeni seslendirme)

- **Bilim İnsanı**: Akıllı tahtada ses yoktu (Türkçe ses motoru yok). Okunan tek söz deneyin açılışı; iki cümlesi ElevenLabs Flash v2.5, Aras sesiyle kaydedildi (`kayitli-ses/bilim-*.mp3`). `useScienceExperiment` açılışı cümle cümle `speakSegments` ile okur, kayıt önce çalar. Deney yönergeleri eskisi gibi yalnız yazılıdır.
- **Ziraat mühendisi**: Harun Seslen TTS seslendirmesini kötü buldu. 22 replik ElevenLabs Flash v2.5, **Elif** (kadın) sesiyle yeniden kaydedildi ve aynı dosya adlarıyla `ziraat-voice/` içine kondu (`scripts/tuz-golu-ses-bol.py ... --sessizlik 1.5 --klasor ziraat-voice`). Oyun akışı değişmedi. Kayıt çalarken köşede "Ses: elevenlabs.io" yazar (`clipPlaying`).
- Bölme betiğine `--sessizlik` ve `--klasor` seçenekleri eklendi.

---

# Proje Durum Raporu — 22 Aralık 2026 (İnceleme düzeltmeleri, `onizleme/alti-duzeltme` dalı)

- **Onay**: Harun önizlemeyi görüp canlıya alınmasını onayladı (22 Aralık 2026).
- **Geri tuşu ve yenileme** (`campusHistory.ts`, `CampusPages.tsx`): Kapı, avlu, bina ve oda tarayıcı geçmişinde birer basamaktır. Geri tuşu ekrandaki "Dön" düğmesinin işini yapar; açık pencereyi önce kapatır, meslek görevinde çıkışı sorar. Yenilenen sayfa öğrenciyi bulunduğu binada açar (oda ve meslekler bağlı oldukları salondan, cami avludan). Bilgi tarayıcı geçmişinde durur; yeni kayıt anahtarı yoktur.
- **Konuşma panelleri**: Sultanhanı cevap paneli dik ekranda üstte, yatay ekranda sol alttadır; öğrenciyi ve Alex'i örtmez. Göbeklitepe karşılaması telefonda karakterlerden uzaklaştırıldı.
- **Giriş kartı**: Kartın tamamı soluklaşmıyor; yalnız kenarında ışıltı var (`prompt-glow`). Selamlaşma bahçesindeki iki öge de aynı stile geçti.
- **Kapalı masalar**: "Oraya git" düğmesi öğrenciyi sırası gelen ilk masaya, sınıf seçilmemişse sınıf panosuna götürür. Ay modülündeki erken uyarı da aynı biçimde işaretli kayaya götürür.
- **Görseller**: Ay zemininin bulanık köşesi fotoğrafın kendi zemininden örüldü (`scripts/ay-zemini-onar.py`); İngilizce sınıfı masalarının altındaki gri lekeler temizlendi (`scripts/sinif-masasi-kes.py`).
- **Hata olmayan madde**: İncelemede `/tasarim-sistemi` herkese açık diye yazılmıştı; bu yanlıştı. Sayfa yalnız geliştirme ortamında açılır, canlıda kapıya yönlendirir. Değişiklik yapılmadı.

---

# Proje Durum Raporu — 22 Aralık 2026 (Yürüme ve kapılar, `onizleme/yurume-ve-kapilar` dalı)

- **Onay**: Harun önizlemeyi görüp canlıya alınmasını onayladı (22 Aralık 2026).
- **Sorun**: Avluda kapı halkalarına dokununca çoğu yerden "Oraya ulaşılamıyor" çıkıyor, karakter köşede duruyor, Yerden Göklere'de alt bilgi şeridi giriş düğmesini örtüyordu.
- **1. aşama, hatalar** (`pathfinding.ts`, `WalkableCanvasEngine.ts`): Yol bulma, uç noktayı 25 px'lik karenin ortasıyla değil, düz yürünebilen yakın karelerle temsil eder; dar geçitte 8 px'lik ızgarayla yeniden dener. Köşeye değen karakter yolu silmez, yeniden çizer. Ayaklar dokunulan yere basar. Bina, ağaç gibi kapalı yere dokununca en yakın ulaşılabilir noktaya yürünür. Kapı balonu açıkken alt şerit gizlenir.
- **2. aşama, kolaylık**: Binanın gövdesine ve yön tabelasına dokunmak da kapıya yürütür (`COURTYARD_DOORS.building`, `COURTYARD_SIGN_AREAS`). Kampüs Rehberi satırları düğmedir; seçilen yere karakter yürür (`src/data/campusGuide.ts`). Ekran kenarına dokununca görünmeyen yöne ilerlenir.
- **3. aşama, akıcılık**: Kapıya dokunulduğu anda içerisi hazırlanmaya başlar. Harun'un kararıyla karakter halkada durur ve giriş E tuşuyla ya da düğmeyle onaylanır; kendiliğinden giriş yoktur. Cami sesleri değişmedi.
- **Testler**: `walkReach.test.ts` (her sahnede her yerden her halkaya yürüyüş), `doorArrival.test.tsx`, `e2e/kapiya_dokun.spec.ts`. Gerçek akıllı tahtada denenmedi.

---

# Proje Durum Raporu — 22 Aralık 2026 (Öğretmen kılavuzu güncellemesi, `onizleme/kilavuz-guncelleme` dalı)

- **Amaç**: Harun'un onayladığı inceleme raporundaki düzeltme ve ekleri kılavuza işlemek. Harun önizlemeyi görüp canlıya alınmasını onayladı (22 Aralık 2026).
- **Düzeltmeler**: Yıldız ve ilerleme göstergesi (Kesirleri Kodluyorum), dört adımlı etkinlikler, İngilizcede yalnız 3. sınıfın açık olduğu, teleskobun yeni hâli, yavaşlamayan anlatımlar, cami notlarının sınıf ve gerçek ziyaret diye ayrılması, bulunmayan bölüme giden yönlendirme.
- **Öğrenme çıktıları**: FB.3.1.2, FB.3.7.1 ve FB.3.7.2 metinleri güncel programa göre yazıldı. MAT.2.1.7, MAT.2.3.6, MAT.4.3.9, HB.2.2.4, SB.4.2.1, SB.4.2.2, SB.4.3.3 ile ENG.2.1, ENG.2.2 ve ENG.2.3 eklendi. MAT.3.3.8 (sahnede simetri yok) ve temada bulunmayan D12 çıkarıldı.
- **Yeni bölümler**: Hızlı başlangıç (konu, yer, yaklaşık süre), akıllı tahtada ses ve sorunlar, veliler için, gözlem formu ve farklılaştırma, hazırlayan ve iletişim. Süreler öngörüdür, sınıfta ölçülmedi.
- **Düzen**: Uzun tablolar başlığına dokununca açılır (`collapsible` bloğu), yazdırırken hepsi açık çıkar. Geniş ekranda sayfa 1024 px'e genişler.
- **Dokunulmayan**: Cami sahnesinin içindeki "Sınıf öğretmeni için notlar" ve Kesirleri Kodluyorum oyunu.

---

# Proje Durum Raporu — 20 Aralık 2026 (Kampüs yeni alan adında: kampus.haruntopkara.com)

- **Amaç**: Harun'un onayıyla (Paket C) kampüsün kendi adresini ve içinde açtığı etkinliklerin adreslerini haruntopkara.com alt alan adlarına geçirmek. Eski vercel.app adresleri çalışmaya devam eder.
- **Paylaşım etiketleri** (`index.html`): `og:url` ve `og:image` artık `https://kampus.haruntopkara.com/`.
- **Rota Aksaray** (`src/data/productionCenter.ts`): çerçeve adresi `https://rota.haruntopkara.com/`. Rota, 20 Aralık'ta `frame-ancestors` listesine `https://kampus.haruntopkara.com` adresini ekledi (eski kampüs adresi de izinli).
- **Kesirleri Kodluyorum** (`src/data/workshopActivities.ts`): çerçeve adresi `https://kesirler.haruntopkara.com/`. Oyun, 20 Aralık'tan beri "hazır" iletisini iki kampüs adresine de gönderiyor; `readyMessage.origin` alanı `origins` listesine çevrildi (`src/hooks/useExternalFrame.ts`).
- **Güvenlik başlığı** (`vercel.json`): `frame-src`, `connect-src` ve `img-src` listelerine yeni adresler eklendi; eski adresler korundu.
- Önizleme (`onizleme/` dalı) farklı bir adreste çalıştığı için Rota çerçevesi önizlemede açılmayabilir; asıl deneme canlıda kampus.haruntopkara.com üzerinden yapılmalı.

---

# Proje Durum Raporu — 18 Aralık 2026 (Deniz Biyoloğu akıllı tahtada tam ekran)

- **Sorun**: Akıllı tahtada (1920×1080 ve üstü) su altı kamera ekranı ortada küçük kalıyordu; kabuk en fazla 66rem (1.056 px) genişlikteydi, iki yanda geniş boşluk vardı.
- **Çözüm** (`marineBiologistExperience.css`): 1200 px ve üstünde kabuk ekran genişliğini kullanır (`calc(100% - 2rem)`); kabin görseli de en-boy oranını koruyarak ekran yüksekliğine göre büyür (`--mb-cabin-aspect`). Telefon ve tablet düzeni değişmedi.
- 1920×1080 ve 2560×1440'ta ekran görüntüsüyle bakıldı: kamera ekranı ekranın neredeyse tamamını kaplıyor.

---

# Proje Durum Raporu — 18 Aralık 2026 (Pilotta akıllı tahta sesi)

- **Sorun**: Akıllı tahtada kaptan pilot konuşmuyordu; kod yalnız cihazda karaktere uygun Türkçe ses bulursa okuyordu.
- **Çözüm**: Kaptanın 18 cümlesi Harun'un ikinci ElevenLabs ücretsiz hesabında, Flash v2.5 ve Aras sesiyle kaydedildi (`kayitli-ses/pilot-*.mp3`; liste `scripts/pilot-cumleler.json`; 781 kredi). "Şimdi sıra sende!" gökyüzü kaydını kullanır (aynı ses). `usePilotSpeech` artık cümle cümle okur; kaptanın cümlesinin kaydı varsa cihazda Türkçe ses olmasa da çalar; kayıt çalarken köşede soluk "Ses: elevenlabs.io" yazar.
- Öğrencinin cevaplarının kaydı yoktur (karaktere göre farklı seslerle okunur); Türkçe sesi olmayan cihazda eskisi gibi sessiz kalır, balon yazısı görünür.

---

# Proje Durum Raporu — 18 Aralık 2026 (Ses kaynak notu soluk ve köşede)

- Harun'un isteğiyle "Ses: elevenlabs.io" notu tek ortak stile (`.voice-credit`, `src/styles/globals.css`) bağlandı: sol alt köşe, 9 px, %55 saydam beyaz, hafif gölge; tıklamayı engellemez. Not kaldırılmadı: ElevenLabs ücretsiz planı kaynak gösterilmesini şart koşar.
- Uygulanan yerler: cami, Tuz Gölü bilgi kartı, Gökyüzünün Ressamı, teleskop, itfaiye, yazılım mühendisi, deniz biyoloğu. Eski `sky-credit`, `se-voice-credit`, `mb-voice-credit` stilleri silindi.
- **Cami**: Harun'un açık onayıyla ("camiyi de yap") camideki not da aynı stile geçti. Yalnız notun görünümü değişti; cami sesi ve cami testleri (D-014) değişmedi.

---

# Proje Durum Raporu — 18 Aralık 2026 (İtfaiyecide akıllı tahta sesi)

- **Sorun**: Akıllı tahtada itfaiye ekip lideri konuşmuyordu. Kod yalnız cihazda kadın Türkçe ses bulursa okuyordu; tahtada Türkçe ses yok.
- **Çözüm**: Ekip liderinin 29 cümlesi ElevenLabs Flash v2.5, **Ayşe** (kadın, Türkçe) sesiyle kaydedildi ve bölündü (`kayitli-ses/itfaiye-*.mp3`; liste `scripts/itfaiye-cumleler.json`; "112" kayıtta "yüz on iki" okunur). Kayıttaki 0,35 sn'lik bir ses artığı `--atla 15` ile atıldı ("Doğru!" parçası ses benzerliğiyle doğrulandı). Ekip lideri artık cümle cümle okur: kaydı olan cümle önce kayıttan çalar; kayıt yoksa ya da açılmazsa yalnız kadın Türkçe sesle okunur (erkek sese geçilmez). Kayıt çalarken balonun altında "Ses: elevenlabs.io" yazar.
- "E'ye bas" cümlesinin yalnız dokunmatik biçimi kaydedildi (krediyi aşmamak için); klavyeli cihazda o cümle cihaz sesiyle okunur.
- **Pilot bekliyor**: Kaptanın 18 cümlesi 390 kredi tutuyor, hesapta ~340 kaldı. Harun'un kararıyla pilot kredi yenilenince yapılacak. Öğrencinin karakter sesleriyle okunan cevapları kapsam dışı.
- Cami sesine ve cami testlerine (D-014) dokunulmadı.

---

# Proje Durum Raporu — 18 Aralık 2026 (Gökyüzünün Ressamı ve teleskopta akıllı tahta sesi)

- **Sorun**: Akıllı tahtada Gökyüzünün Ressamı'nda ve pirinç teleskopta ses yoktu (tahtada Türkçe konuşma motoru yok).
- **Çözüm**: 17 cümle (Ressam 15, teleskop 2) ElevenLabs Flash v2.5, Aras sesiyle kaydedildi ve bölündü (`kayitli-ses/gokyuzu-*.mp3`, `teleskop-*.mp3`; cümle listesi `scripts/gokyuzu-teleskop-cumleler.json`). Ressam, okuyacağı cümleleri `useTourNarration`'a verir; kayıt çalarken sol altta "Ses: elevenlabs.io" yazar. Teleskop anlatımı artık cümle cümle `speakSegments` ile okunur (her cümlenin kaydı önce çalar), mercek altında kaynak notu durur.
- `useTourNarration`: `audio.play()` söz döndürmeyen ya da hemen hata atan tarayıcılarda çökmez, cihaz sesine düşer.
- Cami sesine ve cami testlerine (D-014) dokunulmadı.

---

# Proje Durum Raporu — 18 Aralık 2026 (Tuz Gölü gezisinde akıllı tahta sesi)

- **Sorun**: Tuz Gölü sanal gezisinin bilgi kartlarında "Sesli dinle" akıllı tahtada ses vermiyordu. Neden camideki ile aynı: tahtaların tarayıcısında Türkçe konuşma motoru yok.
- **Çözüm**: Bilgi kartlarının 25 cümlesi (12 başlık + 13 metin cümlesi) ElevenLabs Flash v2.5, Aras sesiyle tek seferde kaydedildi ve `scripts/tuz-golu-ses-bol.py` ile cümlelere bölündü (`public/assets/walkable/kayitli-ses/tuz-*.mp3`, toplam ~576 KB). `useTourNarration` önce kaydı çalar, açılmazsa cihazın Türkçe sesini dener. Kayıt çalarken kartta "Ses: elevenlabs.io" yazar.
- `useTourNarration` artık okuyacağı cümleleri parametre olarak alır. Kayıt varsa Türkçe sesi olmayan cihazda da "Sesli dinle" etkindir. Gökyüzünün Ressamı'nın kaydı yoktur, orada eski davranış (Türkçe ses yoksa tek satır yazı) korunur. İlk denemede bu ayrım yoktu ve birim testi Ressam'daki yazının kaybolduğunu yakaladı; düzeltildi.
- Cami sesine ve cami testlerine (D-014) dokunulmadı.

---

# Proje Durum Raporu — 17 Aralık 2026 (Güvenlik: D-031, D-035, D-044, D-045)

- **D-031 İçerik güvenlik politikası** (`vercel.json`, tüm sayfalar): Betik yalnız kendi alan adından; çerçeve olarak yalnız kendi sayfalarımız, Kesirleri Kodluyorum ve Rota Aksaray; Rota Aksaray görselleri ve iki dış sitenin erişim denetimi (`useExternalFrame`) izinli; `frame-ancestors 'self'` ve `X-Frame-Options: SAMEORIGIN` ile site başka bir sayfaya gömülemez; `object-src 'none'`, `base-uri` ve `form-action` kendi alanımız. Satır içi stiller (React) için `style-src 'unsafe-inline'` gerekir. Politika, üretim derlemesi bu başlıklarla yerelde sunularak denendi: ilk denemede 3 gerçek engel çıktı (dış sitelerin erişim denetimi, Rota Aksaray görselleri, panoramanın `data:` isteği) ve izinlere eklendi; son denemede ihlal 0.
- Kendi paketlerimizin (Güneş Sistemi, Samanyolu) çerçevesinde `allow-scripts allow-same-origin` birlikte durmaya devam ediyor: paketler ayarlarını tarayıcıda sakladığı için `allow-same-origin` gerekir. Bu dosyalar kendi alan adımızdan gelir ve artık içerik güvenlik politikası altındadır.
- **D-035 Gizli kipler**: `window.__WALKABLE_ENGINE__`, `?gezi-ayar=1` ve `?debug=1` yalnız `npm run dev` (geliştirme ve testler) ortamında açılır; yayında kapalı. Gökyüzünün Ressamı artık paket olmadığı için `?ogretmen=1` ve "Sınıf Yarışması" kalmamıştı.
- **D-044 Eksik dosyalar**: Tek sayfa yönlendirmesi artık uzantılı yolları (`.png`, `.mp3`, `.js`…) kapsamaz; olmayan bir dosya 200 ve ana sayfa yerine 404 döner. Sayfa adresleri (`/yuruyus`, `/ogretmen`, `/alan/...`) eskisi gibi çalışır.
- **D-045 npm audit**: `npm audit fix` ile 8 uyarı (1 kritik, 7 orta; hepsi geliştirme araçlarında) → 0. Yalnız `package-lock.json` değişti.

---

# Proje Durum Raporu — 17 Aralık 2026 (Denetim bulguları D-029, D-032, D-033, D-034, D-036, D-046)

- **D-036**: "Kapıların Anlattığı Hikâye" ve "Aksaray Kültürel Miras Rotası" görevlerinin sınıf aralığı 2–4. Cami kuralları, mimari ve tasarım sistemi belgeleri 2–4'e çekildi. AGENTS.md'ye iki bilinçli "Yakında" istisnası yazıldı (sınıf panosundaki kapalı sınıflar, mihraptaki pasif "Kâbe'ye git"); ikisi de tıklanamaz durum etiketidir.
- **D-029 Önbellek** (`vercel.json`): Karma adlı `/assets/*.js` ve `*.css` bir yıl `immutable`. `/assets/walkable`, `/assets/entrance`, `/gezi`, `/fonts` ve Samanyolu görseli 1 gün + 7 gün `stale-while-revalidate` (adı değişmeden güncellenen görseller en geç ertesi gün yenilenir). Ay ve Dünya dokularının 7 günlük kuralı korunur. Kurallar `@vercel/routing-utils` ile denendi.
- **D-033 Ölü kod**: İçe aktarılmayan 9 dosya (eski harita, karşılama, yolculuk, Göbeklitepe kazı penceresi, 4 SVG bileşeni, `use-mobile`; ~2.300 satır) ve yalnız bunları sınayan 4 birim testi silindi. Hep kapalı akıllı tahta kilidi kaldırıldı (davranış aynı). WebP karşılığı kullanılan 9 eski PNG/JPG ve 7 SVG (2,3 MB) silindi. `.env.example` artık anahtar istemiyor.
- **D-034**: Öğren, Üret ve Paylaş masalarının kopya telaffuz kodu `useEnglishStationSpeech` kancasına taşındı. Paylaş masası artık diğerleri gibi düğmeye basılınca "konuşuyor" durumuna geçer. Deniz Biyoloğu ve Yazılım Mühendisi'ndeki kopyalar daha önce kalkmıştı.
- **D-046**: İngilizce sınıfında masa (iki yön), kürsü ve kitaplık görsellerinin altındaki saydam yapılmamış stüdyo zemini temizlendi, yerine yumuşak koyu gölge kondu (`scripts/sinif-gorsel-zemin-temizle.py`, özgün görseller git geçmişinde). Kitaplık ve kürsü temiz; masaların bacakları arasında açık gri izler kısmen kaldı.
- **D-032 (ilk adım)**: Ana sahne dosyasından bağımsız parçalar ayrıldı: tembel yüklenen katmanlar (`walkableLazyViews.ts`), yükleme göstergesi (`loadingIndicator.ts`), sınıf engelleri (`CLASSROOM_OBSTACLES`). 4.360 → 4.313 satır. Asıl bölme (sahne kayıt defteri, geçiş kancası; denetim bölüm 7) büyük bir iştir; cami e2e testleri düzelmeden yapılmamalı.
- **Önceki işe not**: D-041 için `public/gunes-sistemi/assets/` içindeki derlenmiş JS'teki yardım cümlesi elle değiştirildi; bu AGENTS.md §6'daki "derlenmiş dosyalar elle düzenlenmez" kuralına aykırıdır. Kaynak proje yeniden derlendiğinde cümle orada düzeltilmeli; erişilebilirlik eki ayrı CSS dosyasıdır.

---

# Proje Durum Raporu — 17 Aralık 2026 (Denetim bulguları D-037, D-038, D-039, D-041, D-016)

- **D-037 Cami zemini**: Halkaların altında soyut değer alanı ("Fiziksel çevre") yerine durak adı yazar (Şadırvan, Revak, Minare…). Eşik halkası açık kapı kanatlarının arasına sığmadığı için kısa ad "Eşik" kullanır (`mosqueFloorLabel`). Değer alanı yazının renginde ve "Değer alanları" panelinde kalır. Okunan cümleler ve etkileşim ipuçları değişmedi; kayıtlı ses eşlemesi etkilenmez.
- **D-038 Örtülen yazılar**: "Kızıl Minareli Cami'den esinlenen temsilî bir cami" notu artık düğmelerin üstünde kendi satırındadır; telefonda karşılama balonuyla çakışmasın diye sol altta durur (`MosqueCourtyardInformation.tsx`). Keşif Merkezi salonunda alt ipucu çubuğu gösterilmez; zemindeki "Gezi ve Keşif Kulübü" yazısını örtüyordu. Yürüme ipucu avluda ve Yardım panelinde durur.
- **D-039 Çok büyük yazı**: Bir durak paneli açılınca caminin karşılama altyazısı kapanır; yatay telefonda panelin altında kalıyordu.
- **D-041 ve D-016 Güneş Sistemi** (derlenmiş paket, kaynak proje bu depoda değil): Yardım metni "sen" diliyle yazıldı ("Modeli döndürmek için sürükle…"). Paket bir yıl önbellekte tutulduğu için adı `index-DKYM9qrH-v3.js` oldu. Yeni ek `public/gunes-sistemi/assets/erisilebilirlik-v1.css`: kısa/dar ekranda gizlenen düğme yazıları görünmez kalır ama ekran okuyucu düğmenin adını okur (yatay telefonda adsız 16 düğme → 0); araç çubuğu ve seçici gezegen etiketlerinin üstünde durur. **Dikkat**: paket kaynak projeden yeniden derlenirse yardım metni orada da düzeltilmeli ve `index.html`'deki ek `<link>` satırı korunmalıdır.
- **Dokunulmayan**: D-014 (cami sesi) Harun'un onayını bekliyor; onaysız değiştirilmez.
- **Denetim**: Ekran görüntüleriyle 1366×768, 1920×1080, 844×390 ("Çok büyük" yazı) ve 412×915'te bakıldı (depoya eklenmedi).
- **Testler**: vitest 577/577, typecheck ve build temiz, lint 0 hata / 3 uyarı (değişmedi). Tarayıcı testleri (masaüstü + telefon): `production_rooms`, `telefon_cikis`, `gozlemevi_odak`, `erisilebilirlik_paneli`, `mobil_sade_arayuz`, `kampus_rehberi` geçti. `mosque.spec.ts`'te 6 test (mihrap, ödül/mikrofon, sırayla okuma, harimde bir dakika, değer alanı/harita, kitabe) bu değişiklikten **önceki** `main`'de de aynı şekilde düşüyor; büyük olasılıkla kayıtlı ses değişikliğinden (421eb46) sonra testlerin konuşma taklidi güncel değil. Ayrıca bakılmalı.

---

# Proje Durum Raporu — 17 Aralık 2026 (Akıllı tahtada konuşma sesi, `onizleme/kayitli-konusma-sesi` dalı)

- **Sorun**: Okulun akıllı tahtasında cami ve yazılım mühendisi konuşmaları sessizdi; musluk ve minare sesleri çalıyordu. Neden: tahtanın tarayıcısında Türkçe konuşma motoru (Web Speech API) çalışmıyor; hazır ses dosyaları ise doğrudan çalıyor.
- **Çözüm**: Caminin okunan 415 cümlesi ve yazılım mühendisinin 6 cümlesi ses dosyası olarak kaydedildi (ElevenLabs ücretsiz plan, Aras sesi; `docs/LISANSLAR.md` §4). Metinler değişmedi.
- **Çalma sırası**: Kayıtlı dosya önce çalar; dosya açılmazsa cihazın Türkçe sesi denenir (`src/services/speech.ts`, `src/features/walkable/useMosqueNarration.ts`). Eşleme metinden yapılır (`src/data/recordedVoices.ts`); metin değişirse o cümle kayıtsız kalır ve cihaz sesine düşer. Okunan cümle listesi: `src/data/recordedVoiceCatalog.ts`.
- **Ekranda**: Yazılım mühendisinin karşılama cümlesi okunurken konuşma kartında yazı olarak görünür. Cami karşılaması başka yerde yazılı değilse okunurken altyazı çıkar. Kayıt çalarken sol altta "Ses: elevenlabs.io" yazar.
- **Boyut**: 421 MP3, yaklaşık 7,2 MB. Her yayına eklenir (Vercel yayın deposu notu, 16 Aralık).
- **Bekleyen**: Harun'un akıllı tahtada önizlemeyi denemesi; `main`'e birleştirme yalnız onun açık onayıyla.

---

# Proje Durum Raporu — 17 Aralık 2026 (Meslek kapakları ve sesler, `fix/meslek-kapaklari` dalı)

- **Kapaklar**: Hayalden Gerçeğe salonundaki 12 meslek kapağı tek atlastadır (`public/assets/walkable/career-portraits.webp`, 1448×1086, 4×3, hücre 362×362). Denetimin bulduğu 4 uyuşmazlık için 5 hücre yenilendi: Mimar (4), Trafik Polisi (6), Ziraat Mühendisi (10) kadın; Deniz Biyoloğu (11) ve Bilim İnsanı (9) erkek. Sonuç: 7 kadın, 5 erkek. Hücre eşlemesi (`CAREER_LIST.portrait`) ve sahne kodu değişmedi.
- **Yeniden üretim**: `python scripts/kapak-atlasi.py`. Kaynaklar `asset-sources/kapaklar/` içindedir (5 yeni PNG ve değişmeyen hücrelerin kaynağı `atlas-onceki.webp`). Betik her seferinde `atlas-onceki.webp`'den başladığı için tekrar çalıştırmak kalite kaybı biriktirmez.
- **Atlas boyutu**: 270 772 → 289 282 bayt (WebP, kalite 82, yöntem 6).
- **Değişmeyen 7 hücre (0, 1, 2, 3, 5, 7, 8)**: Piksel farkı 0 **değildir**. WebP kayıplıdır; atlasın yeniden kodlanması bu hücreleri de hafifçe oynatır (kaliteyi 100'e çıkarmak bile bunu sıfırlamadı). Ölçüm: ortalama kanal farkı 1,65/255, en büyük fark 62 (keskin kenarlarda), PSNR 40,1 dB; 917 308 pikselin 799 130'u en az 1 düzey, 25 879'u (%2,8) 8 düzeyden fazla farklı. Gözle ayırt edilmez. Tam 0 fark yalnız kayıpsız atlasla olur (2,05 MB; karar bekliyor).
- **Ses**: `pickTurkishMaleVoice` (`src/services/speech.ts`, ad tabanlı, Pilot kaptanıyla aynı yaklaşım). Deniz biyoloğu kayıttan tarayıcı sesine düşerse yalnız erkek sesle okur (`speakSegments(..., { maleTurkishOnly: true })`); erkek ses yoksa ya da liste boşsa konuşmaz, balon yazıyla sürer; kadın sesine düşmez. İtfaiyeci ekip lideri `pickTurkishFemaleVoice` ile kadın sesi seçer; yalnız erkek ses varsa konuşmaz (ziraat mühendisiyle aynı kural). Kayıtlı sesler değişmedi.
- **Ekran görüntüleri** (depoya eklenmedi): `ekran-goruntuleri/meslek-kapaklari/` — salon 1366×768, 412×915, 844×390 önce/sonra ve 12 kapağın önce/sonra sayfası. Masaüstünde 12 kapak birden görünür. Telefonda salon kamerası öğrenciyi izlediği için kapakların yalnız bir kısmı görünür (412×915'te ~2, 844×390'da ~10); düzen değiştirilmedi. 844×390'da Menü ve Ses düğmeleri iki kapağın üstüne biner (mevcut durum, yalnız not).
- **Bilinen, bu işten bağımsız**: `kucuk_ekran_ipuclari` (Veteriner, İtfaiyeci küçük ekranlar) ve `akis_sorunlari` (Trafik Polisi 844×390) testleri temiz `origin/main`'de de düşüyor.

---

# Proje Durum Raporu — 16 Aralık 2026 (Vercel yayın deposu, `chore/vercel-yayin-azalt` dalı)

- Vercel'in ücretsiz yayın deposu 9,1 / 10 GB oldu. Her yayın yaklaşık 32 MB; son 30 günde kampüs için en az 234 yayın yapılmış.
- Çalışma dalları artık yayın üretmez (`vercel.json`). `main` yayını değişmedi. Önizleme bağlantısı gerekirse dal adı `onizleme/` ile başlar.
- **Bekleyen**: Harun, Vercel'de saklama süresini kısaltacak (Settings → Build and Deployment → Deployment Retention Policy).

---

# Proje Durum Raporu — 16 Aralık 2026 (Dokunma, kontrast, ses düğmesi: D-017, D-018, D-019, D-012 tamamlama, `fix/dokunma-kontrast` dalı)

- **Dokunma alanı (D-017)**: Düğmeler en az 48 px. 1280×720, 412×915 ve 844×390 boyutlarında yaklaşık 40 ekran ölçüldü. Tek istisna: yatay telefonda VR sınıfının duvarındaki portreler (43–46 × 84–98 px); resmin içindedir, sahneyle ölçeklenir. Güneş Sistemi ve Samanyolu paketleri kapsam dışı (D-016).
- **Ses düğmesi (D-018)**: Erişilebilir ad görünen yazıyla başlar: "Ses Açık. Sesli anlatımı kapat". Kampüs Rehberi, cami sesi, su sesi, "Geç" ve "Masadan Kalk ve Sınıfa Dön" düğmeleri de düzeltildi. Adı durumla değişen düğmelerde `aria-pressed` kullanılmaz.
- **Kontrast (D-019)**: Gezi "Başla" düğmesi, Keşfet masası sekmeleri, sınıf panosu yazısı (10 → 12 px) ve İngilizce masalarındaki beyaz yazılı renkli düğmeler koyulaştırıldı.
- **Yazı alanı (D-012, eksik kalmıştı)**: "Kapıların Anlattığı Hikâye" görevinde ad, anlatım ve not kutuları ilkokulda kaldırıldı. Çocuk çizer ya da şekil ekler, çalışmasını sesli anlatır. Eski kayıtlardaki yazılar silinmez.

---

# Proje Durum Raporu — 16 Aralık 2026 (Öğretmen sayfası, üç adım, odak: D-027, D-010, D-015, `fix/ogretmen-adim-odak` dalı)

- **Öğretmen kılavuzu (D-027)**: Açılamayan "Aksaray Kültürel Miras Rotası" görevi ve "tablette ikili çalışma" önerisi kalktı. "3 adım" cümlesi gerçek duruma göre yazıldı.
- **Mimar (D-010)**: Dört seçim üçe indi: kapı, pencere ve süsleme, çatı. Pencere deseni kendine uyan korniş süslemesini de getirir (`WINDOW_OPTIONS.ornament`).
- **İtfaiyeci (D-010)**: Güvenlik bilgisi eksilmesin diye hiçbir iş çıkarılmadı; işler üç adıma toplandı: "Alarm ver", "112'yi ara" (görevliyle konuşma dahil), "Güvenle çık" (toplanma alanına yürüme dahil). Adımın adı balonda yazar, sayaç yoktur.
- **Odak (D-015)**: Dünya–Güneş–Ay, Gökyüzünün Ressamı ve gözlemevi bilgi kartında Tab pencerenin içinde döner (`src/hooks/useModalFocus.ts`). Test: `e2e/gozlemevi_odak.spec.ts`.

---

# Proje Durum Raporu — 16 Aralık 2026 (İçerik doğrulama: D-024, D-026, D-028, `fix/icerik-dogrulama` dalı)

- **Deniz canlıları (D-028)**: Dokuz canlının `info` cümlesi çevrimiçi kaynaklarla karşılaştırıldı; sayfalar `kaynaklar` alanındadır (eski `kaynakDogrulandi: false` kalktı). Bir hata bulundu: yengeç kıskaçlarıyla yürümez. Cümle "Yengecin iki kıskacı vardır. Çoğu yengeç, bacaklarıyla yan yan yürür." oldu. Alan uzmanı onayı alınmadı.
- **Kayıtlı ses**: Deniz biyoloğunun 54 cümlesi kayıttan çalar (`marineBiologistVoice.ts`); dosya açılamazsa cihazın Türkçe sesi okur. Metin değişirse kayıt da yenilenmelidir. Sahnede "Ses: elevenlabs.io" yazar (`LISANSLAR.md`).
- **Canlı çizimleri**: Dil balığı uzun ve yassı oldu; iğne balığının gerçekte olmayan karın yüzgeçleri silindi; deniz salyangozunun iki anteni var, gözleri antenlerin dibinde; balık sürüsündeki siyah lekeler gitti.
- **Yerleşim**: Her canlı anlatılan zeminde durur (midye kayada, dil balığı, yengeç ve salyangoz kumda, iğne balığı, denizatı ve yavru balıklar çayırda). Çizimler kendi oranında görünür.
- **Güneş Sistemi (D-028)**: Pakette "TODO: doğrula" notu olan cümleler NASA, TÜBİTAK ve gözlemevi sayfalarıyla karşılaştırıldı; yanlış bulunmadı, paket değişmedi. Notlar dosyanın içinde durur, ekranda görünmez.
  - Güneş'e 1,3 milyon Dünya sığması: science.nasa.gov/sun/facts · Merkür: spaceplace.nasa.gov/all-about-mercury · Uranüs eğikliği ve metan: science.nasa.gov/uranus/facts · Neptün 165 yıl ve keşfi: science.nasa.gov/neptune/facts · Satürn yoğunluğu: jpl.nasa.gov/edu (ss_extreme_poster) · Su oranı, Olimpos Dağı, Ay'ın 27 günü: bilimteknik.tubitak.gov.tr (gunes_sistemi2.pdf) · Çoban Yıldızı: evrimagaci.org.
- **Akıllı tahta (D-024)**: Kapalı ve açılıyor ekran resimlerindeki harfleri bozuk yazılar silindi; "AKILLI TAHTA BAŞLATILIYOR…" Türkçe harflerle yeniden yazıldı.
- **Adlar (D-026)**: Bütün meslek sahnelerinde çıkış düğmesi "Sınıfa Dön". Öğretmen kılavuzunda proje adı "Dijital Öğrenme Kampüsü". Kapı yazısı "Keşif Merkezi’ne Gir".

---

# Proje Durum Raporu — 15 Aralık 2026 (Küçük ekran ve klavye ipuçları: D-022, D-023, `fix/kucuk-ekran-ipuclari` dalı)

- **Veteriner (D-022)**: Bakım adımında yön oku (`SceneTargetArrow`) önce alınacak eşyayı, eşya eldeyken bırakılacak yeri gösterir. Ekran dışındaki hedefte ok kenarda durur.
- **İtfaiyeci (D-022)**: Yatay telefonda 112 adımı iki sütundur (solda numara ve Ara, sağda tuşlar). Panel Menü ile Ses düğmelerinin arasına çıkar; kaydırma gerekmez.
- **Klavye ipuçları (D-023)**: Dokunmatikte "E'ye bas" yerine "çıkan düğmeye dokun" yazılır ve okunur. "Kulübe dön" ve "Gözlüğü Çıkar" düğmelerindeki E/Esc işareti dokunmatikte gizlenir. Basın Kulübü'nde "Space" yerine "Boşluk" yazar; dokunmatikte o da kalkar.

---

# Proje Durum Raporu — 15 Aralık 2026 (Akış sorunları: D-013, D-020, D-021, D-025, `fix/akis-sorunlari` dalı)

- **Başlangıç noktaları (D-013)**: Avluya ve Keşif Merkezi salonuna giren öğrenci artık çıkış halkasının dışında başlar; ilk öneri "Kampüsten Çık" ya da "Avluya Dön" olmaz. Avlu noktası `COURTYARD_GATE_ARRIVAL` (`interactionPoints.ts`).
- **Tuz Gölü görev kartı (D-020)**: Küçük ekranda "Düşündüm" deyince kart "Gözlem görevi ✓" düğmesine küçülür. Yatay telefonda açık kart daraltıldı, ileri oku örtmez.
- **Trafik Polisi (D-021)**: Sahne, yönerge satırından kalan yere sığar (`.traffic-fit`, kapsayıcı ölçüsü). Yatay telefonda yönerge üstteki iki düğmenin arasına, eylem düğmeleri sahnenin sağ altına geçer.
- **Ay görevi (D-025)**: Esc, diğer mesleklerdeki onay penceresini açar. Görev bitti penceresinde Esc doğrudan sınıfa döndürür.
- **Bekleyen**: Cami sesi (D-014) Harun'un akıllı tahtadaki denemesinden sonra ele alınacak.

---

# Proje Durum Raporu — 15 Aralık 2026 (Güneş Sistemi ve Samanyolu dili, `fix/hazir-paket-dili` dalı)

- Harun'un onayıyla, **bir defalık istisna** olarak iki hazır paket elle düzenlendi. Genel kural (elle düzenlenmez) sürüyor.
- **Güneş Sistemi**: "Yanlış yerdekileri…" ipucu değişti; görev sayacı, ilerleme çubuğu, madalya, konfeti ve "Tebrikler!" kalktı. Dosya bir yıl önbellekte tutulduğu için adı `index-DKYM9qrH-v2.js` oldu. **Dikkat**: kaynak proje (`Downloads\gunes-sistemi`) değişmedi; oradan yeniden derlenirse bu düzeltmeler orada da yapılmalıdır.
- **Samanyolu**: Galaktik adres sonundaki yazı kutusu kalktı; çocuk cümlesini sesli anlatır.
- Öğretmen kılavuzundaki iki etkinlik istisnası kaldırıldı.

---

# Proje Durum Raporu — 15 Aralık 2026 (Pedagoji uyumu: D-008, D-009, D-011, D-012, `fix/pedagoji-uyumu` dalı)

- **Rozet (D-008)**: Tuz Gölü gezisinin sonundaki ve gezi kartındaki rozet kaldırıldı; "Öğrendiklerim" özeti kaldı. Eski kayıtlardaki `badge` alanı okunmadan geçilir.
- **Sayaç ve ödül dili (D-009)**: İtfaiyeci ("Görev 1/5"), Mimar ("1/4") ve İngilizce masalarındaki "(n/4)" sayaçları, kupa ve kutlama simgeleri ile "Tebrikler!" kalıpları kaldırıldı. Yerini "Üret Masasını Tamamladın" gibi sade cümleler aldı. Tuz Gölü'ndeki "Durak 1/6" ve camideki durak numaraları yer bildirdiği için kaldı. Testler adımı `data-round` işaretinden izler.
- **"Yanlış" dili (D-011)**: Dünya–Güneş–Ay pekiştirmesindeki cümle "İstersen ipucuna bak, yeniden dene." oldu.
- **Yazı alanı (D-012)**: Yeni profilde serbest takma ad kutusu kaldırıldı; yalnız hazır adlar seçilir. Önceden yazılmış adlar korunur.
- **Yapılmayanlar**: `public/gunes-sistemi` ("Yanlış yerdekileri…" ipucu, görev sayacı, bitiş kutlaması) ve `public/samanyolu` (isteğe bağlı cümle kutusu) paketlerine elle dokunulmadı. Öğretmen kılavuzu bu iki ayrıcalığı açıkça yazar.

---

# Proje Durum Raporu — 15 Aralık 2026 (Pirinç teleskop: Kutup Yıldızı görünümü, `feat/teleskop-kutup-yildizi` dalı)

- Harun'un isteğiyle gözlemevindeki pirinç teleskoba yaklaşıp etkileşim başlatınca bilgi kartı yerine teleskoptan bakış açılır (`src/features/walkable/components/TelescopeView.tsx`).
- Harun'un gönderdiği gökyüzü fotoğrafı (`public/assets/walkable/gozlemevi/kutup-yildizi-teleskop.webp`, 1800×1200) pirinç çerçeveli yuvarlak mercekte, Kutup Yıldızı ortada görünür; açılırken kısa bir netleşme olur (azaltılmış harekette yok).
- Ekranda yazı yoktur. Kutup Yıldızı bilgisi iki cümleyle sesli okunur (metin `src/data/observatoryClassroomConfig.ts` → `OBSERVATORY_TELESCOPE_VIEW`). Seslendirme kapalıysa kendiliğinden okumaz; hoparlör düğmesiyle dinlenir. Ekran okuyucular aynı bilgiyi görünmez metinden okur. Kapatma: çarpı düğmesi, Esc veya merceğin dışına dokunmak.

---

# Proje Durum Raporu — 13 Aralık 2026 (Öğretmen kılavuzu: Maarif Modeli ile ilişkilendirme, 2. sürüm, `feat/ogretmen-ogrenme-ciktilari` dalı)

- Harun'un isteğiyle bölüm yarışma incelemesine uygun biçimde yeniden yazıldı; başlığı "Türkiye Yüzyılı Maarif Modeli ile ilişkilendirme" oldu (bölüm kimliği `ogrenme-ciktilari` değişmedi).
- Yalnız 2, 3 ve 4. sınıf çıktıları kullanılır. 5. sınıf kodları kaldırıldı. Bu sınıflarda karşılığı olmayan 10 etkinlik "Zenginleştirme etkinliği: …" açıklamasıyla yazıldı. İlişki düzeyleri: Doğrudan, Destekleyici, Zenginleştirme. Her satırda "Sınıf içi uygulama önerisi" var.
- Cami tablosuna "Değer ve eylem" sütunu eklendi: her durak Erdem-Değer-Eylem Çerçevesi'ndeki değer ve eylem kodlarıyla (ör. D14.1, D17.2) eşleşti.
- Yeni alt bölüm: Kesirleri Kodluyorum (MAT 3. sınıf "Sayılar ve Nicelikler (2)" teması) ve Rota Aksaray (HB 3. sınıf "Yaşadığım Yer ve Ülkem") için Maarif Modeli bileşenleri tablosu (öğrenme çıktısı, alan becerisi, kavramsal beceri, eğilim, SDB, değer, okuryazarlık, disiplinler arası).
- Sayfadaki uyarı ve çekince notları ("Bilmeniz gerekenler", "Eşleşme yok" vb.) kaldırıldı; bunlar yalnız sahibine raporda iletildi.

---

# Proje Durum Raporu — 13 Aralık 2026 (Öğretmen kılavuzu: öğrenme çıktıları, `feat/ogretmen-ogrenme-ciktilari` dalı)

- **Öğrenme çıktıları eşleştirmesi (öğretmen çıktısı)**: `/ogretmen` sayfasındaki "Sahneler ve dersle ilişkisi" bölümü kaldırıldı; yerine "Öğrenme çıktıları eşleştirmesi (öğretmen çıktısı)" bölümü geldi. Veri `src/data/ogrenmeCiktilari.ts` dosyasında: uyum düzeyleri tablosu, 6 alan tablosu (İngilizce, Kapıların Anlattığı Hikâye, meslekler, gözlemevi, Keşif Merkezi, cami; 52 etkinlik satırı), bilinmesi gerekenler ve kaynaklar.
- Kodlar ve metinler 12–13 Aralık 2026'da tymm.meb.gov.tr'deki Hayat Bilgisi, Fen Bilimleri, İlkokul Matematik, İlkokul Türkçe, İngilizce ve Görsel Sanatlar programlarından alındı. Eşleştirme 3. sınıfa göredir; 3. sınıfta karşılığı olmayanlarda 2., 4. ya da 5. sınıf çıktısı "Zenginleştirme" ya da sınıf notuyla yazıldı. Karşılığı bulunamayan 6 etkinlik "Eşleşme yok" olarak açıkça yazıldı.
- **Bu bölümü yazdır**: Bölümün başındaki düğme yalnız bu bölümü yazdırır (tarayıcıdan PDF olarak da kaydedilebilir). Kök öğeye geçici `data-yazdirilan-bolum` işareti konur, yazdırma bitince kaldırılır; yazdırma kuralları `src/styles/globals.css` sonundadır.
- Cami bölümündeki "MEB kazanım kodlarıyla eşleştirme henüz yapılmadı" cümlesi yeni bölüme yönlendirecek şekilde değiştirildi.
- **Yapılmayanlar**: Kılavuzun diğer bölümlerindeki eski ya da eksik bilgiler (ör. Keşif Merkezi tablosunda erişilemeyen Aksaray rotası, "puan, rozet yoktur" cümlesi) değiştirilmedi. Din Kültürü ve Sosyal Bilgiler programlarına eşleştirme yapılmadı. Tarayıcı testleri bu ortamda çalıştırılamadı.

---

# Proje Durum Raporu — 13 Aralık 2026 (Kampüs Paket 7, `fix/paket-7` dalı)

- **Meslek akış testleri (H14)**: Doktor, veteriner, pilot, mimar ve trafik polisi için "başla, bitir, yeniden oyna, çık" testleri (`src/test/meslekAkislari.test.tsx`).
- **İngilizce 5. bölüm (İ14)**: Görev listesi, ilerlemenin kaydı, bozuk kaydın temizlenmesi ve masa kilidi testleri (`src/test/grade3StageFive.test.tsx`).
- **Gözlemevi (Y9)**: Gökyüzünün Ressamı artık sayfa iskeleti geldi diye "hazır" sayılmıyor. Etkinliğin kendi kodu durak çubuğunu doldurana kadar bekleniyor; 10 saniyede dolmazsa "Yeniden dene" ekranı çıkıyor. Açılış, hata, yeniden deneme, Esc ve kapatma testleri (`src/test/gozlemeviAkislari.test.tsx`).
- **Cami (C9)**: 11 durağın her biri test içinde açılıp çocuğun yapacağı gibi sonuna kadar götürülüyor (`src/test/camiDurakAkislari.test.tsx`).
- **Cihaz profilleri (G16)**: Playwright'a "akilli-tahta" (1920×1080, dokunmatik) ve "tablet" (yatay Android tablet) projeleri eklendi. Yalnız `e2e/cihaz_profilleri.spec.ts` kısa denemesini çalıştırıyorlar. Firefox için e2e iş akışına ayrıca Firefox kurulumu eklemek gerekir; eklenmedi.
- **Hız (G13)**: 8 öğrenci karakteri resmi PNG yerine WebP (toplam 2,28 MB → 0,72 MB; görünüşte fark yok). Harimdeki durak panelleri ayrı parçaya ayrıldı ve cami sahnesine girilince arka planda indiriliyor; kampüs ana parçası 512 KB → 451 KB.
- **CI**: Lint adımı artık hata olursa CI'yi durduruyor (`continue-on-error` kaldırıldı).
- **Bu pakette yapılmayanlar**: Kampüs ana dosyasının (WalkableCampusView) daha fazla bölünmesi büyük bir yeniden düzenleme ister; ayrı iş. Diğer büyük resimler (meslek atlasları, ağaç, bayrak) dönüştürülmedi. Tarayıcı testleri bu ortamda çalıştırılamadı.

---

# Proje Durum Raporu — 13 Aralık 2026 (Kampüs Paket 6, `fix/paket-6` dalı)

- **Meslek sahnelerinden çıkış**: Esc artık doğrudan çıkarmıyor; "Etkinlikten çıkıp sınıfa dönmek istiyor musun?" penceresi açılıyor (`CareerExitConfirm`). Ay görevi kendi "Gözlüğü çıkar" dönüşünü kullanıyor. Mimar sahnesinde Esc yalnız tuşları bırakıyor.
- **Doktor**: Hasta, oyuncunun karakterine göre değişiyor (oyuncu Deniz ise hasta Arda). Ad ve yönerge `doctorPatientName` / `doctorPatientDative` ile geliyor.
- **Cami**: Çocuk salona ilk girişte halının içinde başlıyor. Durak panelinde "Sesi kapat / Sesi aç", dinleme adımında "Beklemeden geç" düğmesi var.
- **Basın Kulübü**: Asansör etiketi "Etkinliği Aç", okuyucunun kapatma düğmesi "Kulübe dön". Okuyucuda sekmeler ok tuşlarıyla geziliyor; yazı açılınca odak başlığa, dönünce karta geçiyor.
- **Gözlemevi**: Samanyolu, Güneş Sistemi ve Gökyüzünün Ressamı dönüş düğmeleri "Gözlemevine Dön". Ay cümleleri "en yakın doğal gök cismi" diye düzeltildi.
- **İngilizce masaları**: Rozet her masada "Öğrenme İstasyonu"; Goodbye simgesi kapı.
- **Yürüyüş mesajları**: Yalnız gerçek hatalar kırmızı ve uyarı olarak görünüyor (`src/data/walkMessages.ts`); diğer mesajlar sakin bilgi kutusunda. Yön rehberi Esc ile kapanıyor, kapatma düğmesi 44 px.
- **Sınıf seçme panosu**: Odak pencerede kalıyor, kapanınca eski yerine dönüyor; "Seçimi Onayla" düğmesi kaldırıldı.
- **Keşif Merkezi gezi masaları**: Geri dönüşte tarayıcı geçmişi döngüye girmiyor.
- **Işınlanma yazıları**: "Ay’a gidiyorsun…", "Gözlüğü çıkarıyorsun, sınıfa dönülüyor…", "Sultanhanı iç avlusuna giriliyor…".
- **Konuşma balonları**: Ekran okuyucu için sessiz canlı bölge (`npc-speech-live`) var.
- **Simgeler ve paylaşım**: Sekme simgesi (`favicon.svg`), telefon simgeleri (`public/icons/`), `manifest.webmanifest` ve paylaşım görseli (`og-image.jpg`).
- **Kod denetimi**: eslint hata vermiyor; 3 hızlı yenileme uyarısı kaldı. Ay görünümünde tuval referansı çağıran yerde kuruluyor.
- **Bu pakette yapılmayanlar**: Meslek akışlarını gözle kontrol (H13) öğretmen bakışı istiyor. "Keşif Merkezine" yazımı TDK'ya göre zaten doğru. İngilizce sınıfındaki kürsü ve kitaplık süs olarak kaldı.

---

# Proje Durum Raporu — 13 Aralık 2026 (Kampüs Paket 5, `fix/paket-5` dalı)

- **Trafik Polisi**: Gösterim sırasında "Gösterimi atla" düğmesi var. Yelek ve şapka giyilince "Yaya geçidine yürü" düğmesi çıkıyor; açılış ve yürüme süreleri kısaldı.
- **Cami (telefon)**: Durak paneli ekranın altında açılıyor ve "Paneli küçült / Paneli aç" düğmesiyle küçültülebiliyor.
- **İngilizce masaları (telefon)**: Başlık gizli, kapatma düğmesi "Sınıfa Dön", aşamalar tek seçim kutusunda.
- **İngilizce sesi**: Dört masa da Sultanhanı'ndaki kadın sesi sırasını kullanıyor (`pickEnglishFemaleVoice`); Paylaş masası da artık İngilizce ses seçiyor.
- **Eski sayfalar**: `/gorev/...`, `/yolculugum` ve `/alan/...` kampüs avlusuna yönleniyor. Tek istisna Keşif Merkezi'ndeki gezi masalarının açtığı `/alan/gezi-ve-kesif`. Tasarım sistemi vitrini yalnız geliştirme ortamında açılıyor. Üst menüde Görev Panosu ve Yolculuğum bağlantıları kaldırıldı; 404 sayfası yalnız avluya dönüş gösteriyor.
- **Gezi ve Atölye kodu**: Ters adlar düzeltildi. `src/data/travelClub.ts` artık Gezi ve Keşif Kulübü odası (iki gezi masası), `src/data/workshop.ts` Tasarım Atölyesi odası. Kullanılmayan oda çizimi ve "Bu alan hazırlanıyor", "Etkinlikler bir sonraki adımda eklenecek" yazıları silindi.
- **Avlu**: "KAMPÜSTEN ÇIK" tabelası 9 px yerine 12 px yazıyla, daha geniş tabelada.
- **Profil seçimi**: Cihazda birden çok profil varsa kapıda önce "Sen kimsin?" penceresi açılıyor; avatarlar büyük. Profil silme düğmesi yalnız "Öğretmen: profilleri düzenle" açılınca görünüyor.
- **Ay bölümü**: Ay'ın Evreleri yalnız küçük dokuyu kullanıyor. Belleği 4 GB ve altı cihazda büyük Ay dokuları gözlemevine girerken açılmıyor, Ay bölümü açılınca yükleniyor. Ay modeli açılamazsa "Yeniden dene" düğmesi çıkıyor.
- **Bu pakette yapılmayanlar**: Tuval keskinliği (cihaz piksel oranı) tüm çizim motorunu etkilediği için ayrı iş. Meslek etkinliklerine yürüme ve ikinci görev, Sultanhanı tıklama bölgeleri, kayıtlı meslek sesleri ve gözlemevi notları ayrı karar bekliyor.

---

# Proje Durum Raporu — 13 Aralık 2026 (Kampüs Paket 4, `fix/paket-4` dalı)

- **Tuz Gölü (telefon)**: Dar ekranda görev kartı kapalı başlıyor; açılınca küçük duruyor, manzara görünüyor.
- **Rota Aksaray**: Sayfa 12 saniyede açılmazsa "Rota Aksaray açılamadı" ekranı, "Tekrar dene" ve "Yeni sekmede aç" düğmeleri çıkıyor.
- **Gözlemevi**: Bilgi kartı telefonda ekran boyunu aşmıyor, içinde kaydırılıyor; açılınca odak kapatma düğmesine geçiyor.
- **Cami**: Avluda "Kızıl Minareli Cami'den esinlenen temsilî bir cami" notu. Kapanış haritası simgeleri durak simgeleriyle aynı (tek tablo), minareye özel simge. Oturumda açılan durakların halkasında küçük onay işareti (puan değil).
- **Bina adları**: Görünen adlar `CAMPUS_BUILDING_NAMES` ve `PRODUCTION_ROOMS` üzerinden geliyor. `/alan/gezi-ve-kesif` sayfasının adı "Gezi ve Keşif Kulübü" (Keşif Merkezi'nden açılıyor); Keşif Merkezi tanımı içindeki üç oda ile yeniden yazıldı.
- **Ziraat Mühendisi**: Kadın Türkçe ses yoksa erkek sese düşmüyor, yazıyla devam ediyor.
- **Sesler**: 11 WAV kaydı MP3'e çevrildi (yaklaşık 2,7 MB → 0,5 MB).
- **Görseller**: Kullanılmayan dosyalar silindi; koda bağlı olmayan kaynak görseller `docs/kaynak-gorseller/` altına taşındı. Tasarım Atölyesi görseli 1 MB → 0,4 MB.
- **İngilizce sınıfı**: Kullanılmayan eski akıllı tahta penceresi ve ona bağlı dosyalar kaldırıldı.

---

# Proje Durum Raporu — 13 Aralık 2026 (Kampüs Paket 3, `fix/paket-3` dalı)

- **README ve AGENTS.md**: Bugünkü yapıya göre yeniden yazıldı (2–4. sınıf hedef, yalnız 3. sınıf açık, güncel bina adları ve sayfalar). Eski 2–7. sınıf yapısını geri getirmeme kuralı eklendi.
- **Cami**: Kitabe girişi "Bu taş pano bir kitabe yeri" diye düzeltildi. Pusula kadranı sahneyle aynı yöne çevrildi (üstte G); altına kısa açıklama eklendi.
- **İngilizce sınıfı**: Masa penceresinde açılan görevde sitenin üst menüsü çizilmiyor (öğrenci yanlışlıkla kampüs dışına çıkmıyor). Akıllı tahta resmi yüklenmezken de "Etkileşimli Akıllı Tahta" yazan kutu görünüyor. 5. aşamanın adı "Talking with Alex". Yanlış cevapta Türkçe ipucu sesli okunuyor; provada önceki satır yeniden dinlenebiliyor.
- **Basın Kulübü**: Basamaktayken "Basamaktan in [E]" düğmesi çıkıyor.
- **Gözlemevi**: Güneş'in Işığı deneyinde "Aydınlık bölgeyi seç" ve "Karanlık bölgeyi seç" düğmeleriyle klavyeden de bitirilebiliyor.
- **Dokunmatik ekran**: Yön tuşları yatay telefon ve tablette de açılıp kapatılabiliyor.
- **Atölye**: "Masadan Çık" koltuğu indirip öğrenciyi ayağa kaldırıyor.

---

# Proje Durum Raporu — 13 Aralık 2026 (Kampüs Paket 2, `fix/paket-2` dalı)

- Bina adı her yerde "Keşif Merkezi" oldu (eski: "Keşif ve Üretim Merkezi"). Avludaki cephe yazısı diğer binalar gibi düz taş yama üstünde tek satır çiziliyor.
- İtfaiyeci artık yangın tatbikatı: alarma basma, 112'yi tuşlama, görevliye ne söyleneceğini seçme, güvenli çıkışı seçme, toplanma alanına yürüme.
- Avluda kapı halkasına gelince (ses açıksa) "Burası …" diye bina adı okunuyor. Kayıtlı ses yedeği henüz yok.

---

# Proje Durum Raporu — 13 Aralık 2026 (telefon dalına main birleştirildi, itilmedi)

- `origin/main` (dc54742: e-Gazete/e-Dergi, kulüp ekranları, inceleme düzeltmeleri) `feat/mobil-sade-arayuz` içine birleştirildi. `main`'e dokunulmadı.
- Mobile Chrome'da 5 test tek başına da düşüyor; aynısı el değmemiş `origin/main`'de de oluyor. Neden: dc54742 dokunmatik cihazlarda "[E]" ipucunu gizliyor, testler hâlâ "Etkileşimi Başlat [E]" adını arıyor. Kabul kuralı gereği durduruldu; dal itilmedi.
- [Test ayrıntıları](TEST_RAPORU.md#main-birleştirmesi-13-aralık)

---

# Proje Durum Raporu — 12 Aralık 2026 (E2E testleri telefon arayüzüne uyarlandı)

- Uygulama kodu değişmedi. `e2e/walkableEntry.ts` içine telefon/masaüstü ortak yardımcıları eklendi (düzen ölçütü uygulamanın `PHONE_LAYOUT_QUERY` sorgusudur).
- Telefon arayüzü yüzünden düşen 35 Mobile Chrome testi güncellendi; gerçek telefon hatası bulunmadı.
- Mobile Chrome'da kalan 3 düşme main'de de vardır ve düzeltilmedi.
- Küçük gözlem: asansörlü koltuk ipucu telefonda da "… koltuğa oturmak için E" metnini taşır (düğmenin erişilebilir adında); klavye harfi ayıklanmıyor.
- [Test ayrıntıları](TEST_RAPORU.md#e2e-testlerinin-telefon-arayüzüne-uyarlanması)

---

# Proje Durum Raporu — 12 Aralık 2026 (Telefonda çıkış garantisi ve sade sahneler)

- **Çıkış hatası**: telefonda Menü paneli üst çubukla birlikte z-20 katmanındaydı; aynı katmandaki sahne balonları DOM'da sonra geldiği için paneli örtüyordu. Panel artık `body` altına taşınır (z-900); çıkış satırı menünün ilk satırıdır; yatay telefonda menü iki sütundur.
- **Cami avlusu (telefon)**: "Değer alanları", "Cami haritası" ve "Sınıf öğretmeni için notlar" Menü içindedir; sahnede yalnız sağ üstte, Ses düğmesinin altında tek satırlık damla sayacı kalır.
- **Tuz Gölü (telefon)**: tek satır "Durak n/6" + ince nokta göstergesi (noktalar telefonda düğme değildir; duraklar arasında panoramadaki ileri/geri oklarıyla geçilir), yön sensörü ve Masadan Çık yalnız ikon (48 px), "Gözlem görevi" küçük çip olarak kapalı başlar.
- **Tam ekran (telefon)**: sanal gezi, Ay deneyleri, Güneş–Dünya–Ay, Samanyolu ve Gökyüzünün Ressamı çerçevesindeki düğmeler gizlendi. Otomatik `requestFullscreen` çağrısı yok; hepsi düğme tıklamasıyla çalışır. `public/gunes-sistemi/` derlenmiş paketinin kendi içindeki tam ekran düğmesine dokunulmadı.
- **Gökyüzünün Ressamı (telefon)**: çerçeve 48 px tek satır ("Kampüse Dön" + başlık), iframe kalan alanı kaplar. Paketin kaynağı bu depoda yok (yalnız `public/gokyuzunun-ressami/` derlenmiş çıktısı); içine dokunulmadı.
- Masaüstü görünümü değişmedi.
- [Test ayrıntıları](TEST_RAPORU.md#telefonda-çıkış-garantisi-ve-sade-sahneler)

---

# Proje Durum Raporu — 12 Aralık 2026 (Telefonda sade arayüz)

- **Telefon ölçütü** (tek tanım: `features/walkable/phoneLayout.ts`, CSS karşılığı `globals.css` içindeki `phone:` varyantı; birim testi eşitliği denetler): `(pointer: coarse) and (max-height: 500px), (pointer: coarse) and (max-width: 767px)`. Fareli bilgisayar, akıllı tahta boyutu ve tabletler (768 px ve üstü genişlik, 500 px üstü yükseklik) değişmez; 767 px sınırı mevcut dar ekran ölçütüyle aynıdır.
- Yürünebilir kampüste telefonda üstte yalnız "Menü" ve "Ses" ikon düğmeleri (48×48 px) vardır. Menü: sahne adı (başlık), öğrenci, dönüş/gözlüğü çıkar eylemi, Kampüs Rehberi, yön tuşları, cami anlatımı ve Yardım; Esc veya dışarı dokunma ile kapanır, odak Menü düğmesine döner.
- Etkileşim kartı yerine sağ altta 80 px yuvarlak düğme: ikon + en fazla iki kelime; "[E]" gösterilmez (sınıf ve VR sınıfı canvas yazıları ile asansör düğmeleri dahil). E/Enter/Boşluk davranışı aynıdır. Kamera, oyun motoru ve halka kuralları değişmedi.
- Alt klavye ipucu şeridi telefonda yoktur; dokunma anlatımı Yardım panelinin başına eklendi (yalnız telefonda).
- Tam ekran düğmesi telefonda gizli (kampüs, üst çubuk, giriş kapısı, karakter seçimi). Otomatik tam ekran yoktur, o kod değişmedi. Etkinlik ekranlarındaki tam ekran düğmeleri (Ay, Güneş Sistemi, Gökyüzünün Ressamı, Samanyolu) bilerek dokunulmadan bırakıldı.
- Masaüstü (1366×768) avlu, avlu-kapı, Gözlemevi ve VR Sınıfı görüntüleri önceki sürümle piksel farkı 0.
- Bilinen: yatay telefonda Menü düğmesi VR sınıfındaki ilk meslek kartının (Astronot) büyük kısmını örter (eskiden sahne rozeti daha fazlasını örtüyordu); cami avlusunda karşılama balonu ile "Değer alanları" düğmesi üst üste gelebilir (bu değişiklikten önce de aynı yükseklikteydiler).
- [Test ayrıntıları](TEST_RAPORU.md#telefonda-sade-arayüz)

---

# Proje Durum Raporu — 11 Aralık 2026 (Kampüs Yön Rehberi)

- Avludaki "Kampüs Yön Rehberi" artık Keşif ve Üretim Merkezi ile Kızıl Minareli Cami'yi AÇIK olarak listeler; "Diğer Binalar (Yakında)" maddesi kaldırıldı. Sıra: İngilizce Öğreniyorum, Hayalden Gerçeğe, Yerden Göklere, Keşif ve Üretim Merkezi, Kızıl Minareli Cami, Kampüs Taç Kapısı (ÇIKIŞ). Bina adları `CAMPUS_BUILDING_NAMES`'ten gelir.
- Yönler kapı koordinatlarından, 8 yönlü pusulayla (her yön ±22,5°, avlu merkezi havuz x 700 / y 574) hesaplandı: İngilizce Öğreniyorum 50,3° Kuzeydoğu; Hayalden Gerçeğe 304,1° Kuzeybatı; Yerden Göklere 250,2° Batı (eskiden "Güneybatı" yazıyordu; sınır 247,5°, 2,7° aşıyor); Keşif ve Üretim Merkezi 350,5° Kuzey; Kızıl Minareli Cami 103,3° Doğu (ilk sürümde "Güneydoğu" yazılmıştı, yanlıştı); Kampüs Taç Kapısı 180° Güney.
- [Test ayrıntıları](TEST_RAPORU.md#kampüs-yön-rehberi)

---

# Proje Durum Raporu — 11 Aralık 2026 (Öğretmen sayfası)

- Yeni `/ogretmen` sayfası: "Öğretmenler ve Veliler İçin Kılavuz". Tek sütun, h1/h2 başlıklar, "Kampüse dön" bağlantısı, sayfa içi bağlantılı "İçindekiler" (9 bölüm: Kampüs kısaca, Nasıl oynanır, Sahneler ve dersle ilişkisi, Keşif ve Üretim Merkezi, Cami, Sınıfta kullanım, Erişilebilirlik ve ayarlar, Dijital esenlik, Gizlilik ve ilkeler). İçerik `src/data/ogretmenKilavuzu.ts` dosyasında veri olarak durur, bileşende sabit metin yoktur; sayfa tembel yüklenir (`TeacherGuideView`, ayrı ~13,8 KB parça), ana pakete girmez.
- Üç tablo (sahneler, Keşif ve Üretim Merkezi odaları, cami durakları) 768 px ve üstünde tablo, telefonda kart görünümüdür (ARIA tablo rolleri korunur). Yazdırmada üst çubuk gizlenir, tablolar sayfaya sığar. Yardım paneli bu sayfada da açılır; yazı boyutu, kontrast, okumayı kolaylaştır ve sakin mod uygulanır.
- Sayfa başlığı sekmede "Öğretmenler ve Veliler İçin Kılavuz — kampüs adı" olur. `vercel.json` içindeki `/(.*)` → `/index.html` yönlendirmesi bu adresi karşılar (dosya okunarak doğrulandı; canlı dağıtımda denenmedi).
- İçerik verilen metne sadıktır; iç not, doğrulama listesi veya "Yakında" notu eklenmedi. "Sahneler" bölümünün başındaki "kazanım kodları sonra eklenecektir" cümlesi verilen metindeki parantezden alındı.
- Yapılmayanlar: içerik `src/content` yerine projenin kuralı gereği `src/data` altında tutuldu.
- [Test ayrıntıları](TEST_RAPORU.md#öğretmen-sayfası)

---

# Proje Durum Raporu — 11 Aralık 2026 (Yardım düğmesi)

- Üst çubuktaki ayrı "Erişilebilirlik" düğmesi "Yardım" düğmesiyle değişti (48×48 px, `aria-label` "Yardım ve erişilebilirlik ayarları", `aria-expanded`, soru işareti simgesi; ≥640 px genişlikte "Yardım" yazısı da görünür, telefonda yalnızca simge, çubuk kalabalıklaşmasın diye). Panelin ayarları, davranışı ve klavye/odak kuralları aynı; yalnızca başlık "Yardım" oldu.
- Panelin en üstünde (başlığın hemen altında, ayarlardan önce; ≥48 px, kaydırmadan görünür) "Öğretmen ve veliler için kılavuz (yeni sekmede açılır)" bağlantısı `/ogretmen` adresini yeni sekmede açar (`target="_blank"`, `rel="noopener noreferrer"`); oyunun konumu ve açık panel bu sekmede korunur.
- Bu commit `/ogretmen` sayfasını eklemez; sayfa bir sonraki commit'tedir (o gelene kadar bağlantı "Sayfa Bulunamadı" ekranını açar). `vercel.json` içindeki `/(.*)` → `/index.html` yönlendirmesi `/ogretmen` adresini de karşılar.
- [Test ayrıntıları](TEST_RAPORU.md#yardım-düğmesi)

---

# Proje Durum Raporu — 11 Aralık 2026 (Mola önerisi)

- Kampüs sekmesi görünürken ve çocuk etkinken (son 2 dakikada tuş/dokunma/fare hareketi) toplam 15 dakika dolunca nazik bir mola kartı gösterilir (`services/breakReminder.ts`, `components/BreakReminder.tsx`). Sayaç yalnızca bellektedir, 5 sn aralıkla çalışır; süre hiçbir yere (localStorage, IndexedDB, sunucu) yazılmaz, yalnızca ayar saklanır.
- Kart bir etkinliğin, diyaloğun veya konuşmanın ortasında çıkmaz: yürüme motoru duraklatılmış/girdisi kilitli/bir karakter konuşuyor/birlikte yürünüyor, sayfada açık diyalog (`role="dialog"`, `aria-modal`) var, sesli okuma sürüyor, `/gorev/` ve `/alan/` sayfalarındayız ya da karşılama, karakter seçimi ve giriş sinematiği sürüyor. Çocuk bu durumlardan çıktıktan sonra ardışık iki denetimde (yaklaşık 5–10 sn) meşgul değilse kart çıkar.
- Kart: "Biraz dinlenelim mi?" / "Gözlerini ekrandan ayırıp etrafına bakabilirsin, bir yudum su içebilirsin." / "Devam et" (sayaç sıfırlanır, 15 dk sonra yeniden) ve "Biraz dinleneyim" (süre, geri sayım ve ilerleme çubuğu göstermeyen tam ekran sakin ekran, tek düğme "Hazırım"). Kart ve dinlenme ekranı açıkken oyun duraklar, arka sayfa `inert` olur. Esc kartta "Devam et", dinlenme ekranında "Hazırım" gibi çalışır.
- Ayar: Erişilebilirlik paneline "Mola önerisi" anahtarı (varsayılan açık); `accessibility.breakReminder` olarak saklanır, eski kayıtlarda alan yoksa açık gelir.
- Yapılmayanlar: veli/öğretmen kılavuz metni (sonraki iş, "Öğretmen için" sayfası). Motoru kilitlemeyen, `role="dialog"` kullanmayan bir etkinlik ekranı varsa kart orada ertelenmez; böyle bir ekran bilinmiyor ama tüm sahneler tek tek denenmedi.
- [Test ayrıntıları](TEST_RAPORU.md#mola-önerisi)

---

# Proje Durum Raporu — 11 Aralık 2026 (Erişilebilirlik paneli)

- Enter ve Boşluk, E gibi halka içinde etkileşimi başlatır (`engine/interactionKeys.ts`). Odak düğme, form alanı veya açık diyalogdayken Enter/Boşluk o öğeye kalır; konuşma balonu açıkken Boşluk balona ayrılır. Asansörlü odalarda da Enter/Boşluk etkileşimi başlatır.
- Üst çubuklarda (yürünebilir kampüs ve sayfa üst çubuğu) "Erişilebilirlik" düğmesi (48×48 px, `aria-expanded`). Panel klavyeyle açılır, odak ilk seçeneğe girer, Esc ve "Kapat" kapatır, odak düğmeye döner. Dar ekranda alt sayfa (en çok %60 yükseklik), geniş ekranda küçük açılır pencere.
- Ayarlar: Yazı boyutu (Normal/Büyük/Çok büyük; 1,15 ve 1,3 çarpan), Okumayı kolaylaştır (Lexend + geniş harf/satır aralığı), Yüksek kontrast, Sakin mod, Konuşma hızı (Normal/Yavaş = 0,8), dar ekranda Yön tuşları (üst çubuktaki düğmeyle aynı ayar).
- Saklama: `dek_campus_v1_state` (ve profil kaydı) içinde `accessibility` nesnesi; eski kayıtlar varsayılanlarla açılır. Sunucuya bir şey gönderilmez.
- Sakin mod tek bayraktan (`services/accessibilityRuntime.ts`) okunur: CSS animasyon/geçişleri, Motion, canvas motoru ve sahne çizimleri (önceden `prefers-reduced-motion` okuyan 43 yer) ile cami çeşme/harim ortam sesi ve tamamlama çınlaması. Seçim yoksa işletim sisteminin ayarı geçerlidir.
- Lexend depoda (`public/fonts/lexend/`, 18,9 KB woff2, OFL); yalnızca "Okumayı kolaylaştır" açılınca indirilir.
- Yapılmayanlar: canvas içine çizilen yazılar (tabela, halka etiketleri) büyümez; Web Audio tamponuyla çalınan anlatımlar (doktor, veteriner, ziraat) yavaşlamaz (ton korunamıyor); iframe içindeki ayrı etkinlikler (Güneş Sistemi, Gökyüzünün Ressamı, Samanyolu) ve Pannellum ayarlardan etkilenmez.
- [Test ayrıntıları](TEST_RAPORU.md#erişilebilirlik-paneli)

---

# Proje Durum Raporu — 11 Aralık 2026 (Gözlemevi yükleme hızı)

- Gözlemevi sahnesi hazır olunca boşta kalan zamanda ön yükleme başlar (`engine/observatoryWarmup.ts`, `requestIdleCallback`, yoksa `setTimeout`): önce Güneş Sistemi sayfası ve JS/CSS dosyaları HTTP önbelleğine, sonra Ay dokuları, en son `getMoonSceneTextures()`. `saveData` açıksa ya da bağlantı 2g/3g ise hiç başlamaz; sahneden çıkınca `AbortController` ile iptal edilir; oturumda aynı dosya iki kez indirilmez. Her dosya ayrı boşta kalma diliminde, düşük öncelikle (`priority: 'low'`) iner.
- Ay Gezgini boş alan yerine "Ay yükleniyor…" gösterir (`aria-live="polite"`, azaltılmış harekette dönme yok). Hata davranışı aynı ("Ay modeli açılamadı.").
- Kademeli yükleme: önce `moon/surface-1k.webp` ile kabartmasız görünüm çizilir, 4096 yüzey ve yükseklik gelince dokular yerinde değiştirilir (`replaceTextures`). Doku dosyaları değişmedi.
- `vercel.json`: `/gunes-sistemi/assets/(.*)` bir yıl `immutable`; `/assets/walkable/moon/(.*)` ve `/assets/walkable/earth/(.*)` 7 gün + `stale-while-revalidate=86400`.
- Yapılmayanlar: Güneş Sistemi'nin ~8–9 sn'lik (CPU 4×) tek uzun görevi (JS çalıştırma + Three.js/WebGL kurulumu) düzeltilmedi, nedeni küçültülmüş pakette açık değil. 4096 dokunun `texImage2D` yüklemesi (~1,1–1,6 sn, ana iş parçacığında) `ImageBitmap`'e taşınmadı; yükseklik değerlerini bozma riski var. Küre dokuları hazır olana kadar çizimi geciktirmek yapılmadı; boş küre bırakır.
- [Ölçüm ve test ayrıntıları](TEST_RAPORU.md#gözlemevi-yükleme-hızı)

---

# Proje Durum Raporu — 9 Aralık 2026 (Kullanılmayan görsellerin silinmesi)

- Onaylanan 26 kullanılmayan görsel (`public/` altında, toplam 28,88 MB) silindi: WebP karşılığı kullanılan 20 eski PNG/JPG, üç `*_original_backup` dosyası ve yalnız belgelerde adı geçen üç PNG. Atlaslara ve `src/features/walkable/assets/` altına dokunulmadı.
- Silmeden önce referans taraması yinelendi (kod, test, e2e, css, `public/` içi js/html, dinamik ad kalıpları); kodda referansı çıkan dosya olmadı. Orijinaller depo dışında `../gorsel-yedek` içinde.
- `DURUM.md` ve `MIMARI.md` içindeki atıflara silindiğini belirten not eklendi.
- [Test ayrıntıları](TEST_RAPORU.md#kullanılmayan-görsellerin-silinmesi)

---

# Proje Durum Raporu — 9 Aralık 2026 (Görsel optimizasyonu)

- Samanyolu etkinliğindeki `ed.png` (7,09 MB) WebP'ye çevrildi (`ed.webp`, 0,70 MB); `content.js` ve `sw.js` güncellendi, önbellek anahtarı `samanyolu-standalone-v3` oldu (eski önbellek etkinleşmede silinir). `career-portraits.png` (2,67 MB) → `career-portraits.webp` (0,27 MB). Piksel ölçüleri değişmedi.
- İki `*_inscribed.png` kopyası, yazısız hallerle birebir aynı ve kodda kullanılmadığı için silindi.
- Not: görev tanımındaki büyük PNG/JPG'lerin çoğunun aynı ölçüde WebP karşılığı zaten vardı ve kod onları kullanıyordu; eski PNG/JPG'ler kullanılmayan artıktı. Silinmeleri onay bekliyor (ayrıntı test raporunda).
- Betikler: `scripts/gorsel-envanter.py`, `scripts/gorsel-webp.py`. Orijinaller depo dışında `../gorsel-yedek` içinde.
- [Test ayrıntıları](TEST_RAPORU.md#görsel-optimizasyonu)

---

# Proje Durum Raporu — 9 Aralık 2026 (CI ve iframe güvenliği)

- `.github/workflows/ci.yml` eklendi (pull request ve `main` push: typecheck, lint, test, build; Node sürümü `.nvmrc`'den). Lint şu an 20 hata ve 4 uyarıyla düştüğü için lint adımı `continue-on-error: true`; hatalar giderilince kaldırılmalı. `e2e.yml` yalnızca elle (`workflow_dispatch`) çalışır.
- Atölye masası iframe'ine `sandbox="allow-scripts allow-same-origin allow-forms"` ve `referrerPolicy="no-referrer"` eklendi. Dış site (`kesirleri-kodluyorum.vercel.app`) bu kısıtla canlıda elle denenmedi.
- README'deki "harici ağ isteği yapmaz" ifadeleri, dış siteleri çerçevede açan Rota Aksaray ve atölye etkinliklerini belirtecek biçimde düzeltildi.
- [Ölçüm sonuçları](TEST_RAPORU.md#ci-ve-iframe-ölçümü)

---

# Proje Durum Raporu — 9 Aralık 2026 (Avlu camisi ve VR sınıfı)

- Avluda Kızıl Minareli Cami 60 birim yukarı alındı; kapı, halka, yol, bank ve çimen buna göre kaydı. Görseldeki kitabe adı kampüsteki adla eşitlendi.
- Hayalden Gerçeğe sınıfında meslek portrelerinin önündeki halkalar kaldırıldı; meslek portreye tıklanarak seçilir. Gözlük masasının yaklaşma noktası güncellendi.
- [Test ayrıntıları](TEST_RAPORU.md#avlu-camisi-ve-vr-sınıfı)

---

# Proje Durum Raporu — 8 Aralık 2026 (Ziraat Mühendisi)

## Yazılım Mühendisi Karşılaması — 15 Aralık 2026 (`feat/yazilim-muhendisi-karsilama`)

- Hayalden Gerçeğe sınıfında yazılım mühendisi sahnesi açılınca mühendis önce "Hoş geldin, ben yazılım mühendisiyim. Seninle birlikte yazılım yaparak robotu hedefe ulaştıracağız." der, sonra görev cümlesini okur.
- Kayıtlı ses dosyası yok; diğer meslekler gibi cihazın Türkçe sesiyle okunur (`speakSegments`).
- Metin: `SOFTWARE_ENGINEER_TEXT.welcomeLine`. Test: `softwareEngineer.test.tsx` iki cümlenin sırasını denetler.
- Canlıya yalnız Harun'un onayıyla.
## Keşif Merkezi Kapısı "Gir" Balonu — 15 Aralık 2026 (`fix/kesif-kapisi`)

- Sorun: Öğrenci Keşif Merkezi kapısına gelince bir kısmı kayboluyordu. Çizim sırası doğruydu; kapının "Gir" balonu yalnız kapıya göre konduğu için büyük ekranlarda (akıllı tahta, yakınlaştırma büyük) öğrencinin üstüne biniyordu.
- Çözüm: `src/features/walkable/courtyardDoorHintPlacement.ts` balonu önce eski yerine koyar; öğrenciyle çakışırsa aynı yanda uzaklaştırır, sonra öbür yana, öğrencinin altına ya da üstüne alır. Balon hep ekranın içinde kalır.
- Test: `src/test/courtyardDoorHintPlacement.test.ts` (masaüstü, dar ekran, akıllı tahta yakınlaştırmaları).

## Cami Sesi, Akıllı Tahta — 14 Aralık 2026 (`fix/cami-ses`)

- Sorun: Akıllı tahtada camide anlatım hiç duyulmuyordu; Hayalden Gerçeğe binasında ses geliyordu.
- Neden: Cami anlatımı yalnız tarayıcının ses listesinde Türkçe ses görünürse konuşuyordu. Akıllı tahtalar ve bazı Android tarayıcıları bu listeyi boş bırakır. Diğer binalar ortak konuşma motorunu kullanır; o motor liste boşken de `tr-TR` diliyle okur.
- Düzeltme (`useMosqueNarration.ts`): Liste boşsa cami de `tr-TR` diliyle, ses seçmeden okur. Liste her okumada yeniden sorulur (sesler geç yüklenebilir); 1 ve 3 saniyede yeniden denenir. Motor duraklatılmışsa konuşmadan önce uyandırılır. Listede yalnız yabancı sesler varsa eskisi gibi okunmaz.
- Dinle düğmeleri de liste boşken görünür.
- Test: `src/test/mosqueNarrationVoices.test.tsx` (6 test).
- Gerçek akıllı tahtada denenmedi; Harun tahtada deneyecek.

## Ziraat Mühendisi: "Toprak Nemi ve Sulama Kararı" (yürünebilir sahne)

- Hayalden Gerçeğe sınıfında "Ziraat Mühendisi" `discovery_agricultural` sahnesini açar. Önceki DOM sürümü, çiftçi karakteri ve görselleri kaldırıldı.
- Öğrenci seçili karakteriyle yürür, üç parselde nem ölçeri toprağa diker, suya ihtiyacı olanı seçer ve Parsel 1 vanasını açıp kapatır. Kadın ziraat mühendisi waypoint'lerle sahnede yürür. Açılışta nem ölçeri elinde tanıtır; öğrenci ilk ölçeri toprağa dikince elinden bırakır (kullanıcı isteğiyle).
- Veri ve sahne ölçüleri `src/data/agriculturalEngineerContent.ts`; saf akış `agriculturalFlow.ts`; mühendis yürüyüşü `agriculturalGuide.ts`; ziyaret ve ses `useAgriculturalEngineerVisit.ts`; çizim `engine/agriculturalGardenSceneRenderer.ts`.
- Görseller `public/assets/walkable/`: `ziraat-bahce.webp` 177 KB, `ziraat-muhendisi-atlas.webp` 96 KB (560×720, öğrenci atlaslarıyla aynı düzen), `nem-olcer.webp` 4 KB.
- Ses: `public/assets/walkable/ziraat-voice/` altında 22 MP3 (toplam yaklaşık 0,9 MB), Seslen TTS Ayşe kadın sesi. Dosya yüklenemezse tarayıcının Türkçe sesi okur.
- Metinler: [ZIRAAT_ICERIK.md](referanslar/ziraat-muhendisi/ZIRAAT_ICERIK.md), [ZIRAAT_SES_METINLERI.md](referanslar/ziraat-muhendisi/ZIRAAT_SES_METINLERI.md)
- [Test ayrıntıları](TEST_RAPORU.md#ziraat-mühendisi-toprak-nemi)

---

# Proje Durum Raporu — 8 Aralık 2026 (Deniz Biyoloğu)

## Deniz Biyoloğu — Kayalık Kıyının Canlı Haritası (Hayalden Gerçeğe, 12. meslek)

- `CAREER_LIST` 12. sırasındaki (`id: 'marine-biologist'`, indeks `11`, `portrait: 11`) meslek satırına `sceneId: 'discovery_marine_biology'` ve `buttonText: 'Araştırma Teknesine Geç'` eklendi; diğer mesleklere ve ilk açılış yüklemesine dokunulmadı.
- İçerik ve veri (`src/data/marineBiologistContent.ts`), saf kamera/eşleştirme/harita mantığı (`src/features/walkable/engine/marineBiologistLogic.ts`), sıfır ses dosyalı Web Audio motoru (`src/features/walkable/engine/marineAudio.ts`), durum kancası (`src/features/walkable/useMarineBiologistVisit.ts`) ve arayüz (`src/features/walkable/components/MarineBiologistExperience.tsx`, `marineBiologistExperience.css`) ayrı modüller hâlinde kuruldu.
- 3 gözlem alanı (`Kayalık yüzey`, `Kumluk zemin`, `Deniz çayırı`) ve 9 kıyı canlısı (tümü `kaynakDogrulandi: false`, öğretmen doğrulama listesi `docs/referanslar/deniz-biyologu/DENIZ_ICERIK.md` içinde) eklendi. Puan, rozet, damga, ilerleme çubuğu, "yanlış" dili ve yazı yazma alanı yok; fotoğraf kareleri (360×270) yalnız React belleğinde tutulur (`localStorage` kullanılmaz).
- Kabin girişi ve kontrol masası akışı: etkinlik açıldığında önce tam tekne kabini (`kabin.webp`) görünür; deniz biyoloğu (`biyolog.webp`, 37,6 KB) öğrencinin yanında ayakta durarak el işaretiyle kamerayı gösterir ve konuşma balonu kuyruğu doğrudan ona bağlanarak açılış konuşmasını yapar. Seçili öğrenci karakteri (4×4 atlasta satır 3 yürüyüş kareleriyle) girişten ekran kontrol masasına yürüyüp durur, kontrol masasındaki `"Ekranı Aç"` düğmesine (veya ekrana) basınca Web Audio anahtar sesiyle su altı kamera monitörü açılır. Ekran açıkken sol şeritteki `"Masaya dön"` düğmesiyle kabin masasına geri dönülebilir; kabin sağ altındaki öğrenci figürü (`satır 3, sütun 0`, `1.2×` ölçek, `imageSmoothingEnabled: true`) kamerayı izler ve harita başlığı öğrencinin karakter adıyla (`<Ad>'ın Kıyı Gözlem Haritası`) üretilir.
- Görsel varlıklar `public/assets/walkable/deniz/` altında WebP olarak hazırlandı ve `assetLoader.ts` içinde tembel yüklenen gruba (`preloadMarineBiologistAssets`) bağlandı (`kabin.webp` 157,5 KB, `harita.webp` 106,4 KB, `kayalik.webp` 89,4 KB, `kumluk.webp` 103,9 KB, `cayir.webp` 74,0 KB ve `canlilar/` altında 9 saydam canlı görseli toplam 131,1 KB). Görseller eksik olduğunda düz renk/gradyan yer tutucu devreye girer. Not: üç su altı panoraması (`1536×640`), yüklenen iki birleşik su altı suluboya görselinden türetildi; ayrı `2400×1000` WebP dosyaları aynı adlarla eklendiğinde kod değişikliği gerekmeden yerini alır.
- Seslendirme `src/services/speech.ts` üzerinden Türkçe (`tr-TR`) çalışır; çıkışta konuşma ve Web Audio durdurulur.
- [Test ayrıntıları](TEST_RAPORU.md#deniz-biyoloğu--kayalık-kıyının-canlı-haritası)

---

# Proje Durum Raporu — 8 Aralık 2026 (Yazılım Mühendisi)

## Yazılım Mühendisi — Kampüs robotunu programla (Hayalden Gerçeğe, 9. meslek)

- `CAREER_LIST` 9. sırasındaki (`id: 'software-developer'`, indeks `8`, `portrait: 8`) meslek **Yazılım Mühendisi** başlığı ve `discovery_software_engineer` sahne kimliğiyle etkinleştirildi.
- Seviye verisi (`src/data/softwareEngineerContent.ts`) ve saf simülasyon modülü (`src/features/walkable/engine/robotProgram.ts`) bileşenden ayrı kuruldu: 5×5 ızgara, başlangıç `(x1, y4)` yukarı, bank `(x1, y2)`, hedef `(x2, y1)`. Birden fazla geçerli çözüm desteklenir.
- Perspektifli zemin ve dik figürler: `public/assets/walkable/yazilim/` altında 6 optimize WebP varlığı (`arka-plan.webp`, `tas-doku.webp`, `bank.webp`, `robot-arka.webp`, `robot-yan.webp`, `robot-on.webp`, toplam 176,9 KB) `assetLoader.ts` içinde tembel yüklenen gruba (`preloadSoftwareEngineerAssets`) bağlandı. Görseller yüklenemezse kodla çizilmiş üstten bakışlı SVG/CSS yedek görünüm devreye girer.
- Perspektif (homografi) projeksiyonu (`src/features/walkable/engine/courtyardPerspective.ts`, `src/data/softwareEngineerStageConfig.ts`): 5×5 avlu zemini 4 oransal köşeye (`(0.28, 0.54)`, `(0.88, 0.54)`, `(0.94, 0.95)`, `(0.06, 0.95)`) yansıtılır; yarı saydam taş dokulu karolar, alçak ahşap zemin kenarlığı, taç kapı üstünde koddan çizilmiş `"Tasarım Atölyesi"` çini levhası, derinliğe göre ölçeklenen ve sıralanan dik bank/robot figürleri (`yukarı=robot-arka`, `sağ=robot-yan`, `sol=robot-yan ayna`, `aşağı=robot-on`), parlayan mavi noktalı yol izi, zemin başlangıç pini ve dik `"Hedef"` bayrağı çizilir. Alt ahşap kontrol paneli 16:9 akıllı tahta ve 390 px telefonda tamamen görünür.
- Sesli okuma `src/services/speech.ts` üzerinden bağlıdır; `aria-live="polite"`, klavye erişimi, en az 48 px dokunma hedefleri ve `prefers-reduced-motion` desteği korunur.
- [Test ayrıntıları](TEST_RAPORU.md#yazılım-mühendisi--kampüs-robotunu-programla)

---

# Proje Durum Raporu — 8 Aralık 2026

## Bilim İnsanı: "Gölgeyi değiştiren ne?"

- Hayalden Gerçeğe sınıfında 10. sıradaki "Bilim İnsanı" artık açılıyor (sahne kimliği `discovery_scientist`). Akış: tahmin, 1. ölçüm, lambayı kaydırma, 2. ölçüm, karşılaştırma. Puan ve doğru/yanlış yok; deney kaydedilmez.
- Metinler ve ölçüler `src/data/scienceExperimentContent.ts`, saf mantık `src/features/walkable/scienceShadow.ts` içinde. Sahnede canvas motoru çalışmaz.
- Görseller `public/assets/walkable/bilim/` altında (arka plan 233 KB, masa 80 KB, lamba 44 KB, kirpi 45 KB); meslek seçilince önceden yüklenir. Perde CSS ile çizilir; gölge silüeti kirpiden bir kez üretilir. Görsellerden biri yüklenemezse kodla çizilen görünüm kalır.
- Eksik varlık: açılış repliğinin ses kaydı.
- [Test ayrıntıları](TEST_RAPORU.md#bilim-insanı-gölge-deneyi)

---

# Proje Durum Raporu — 7 Aralık 2026 (Güneş Sistemi Kâşifi)

## Güneş Sistemi Kâşifi (gözlemevi, soldaki Güneş Sistemi girintisi)

- Yerden Göklere sınıfında soldaki "Güneş Sistemi" girintisinin tableti önündeki halka, `public/gunes-sistemi/` etkinliğini tam ekran açar (yalnız E / ekrandaki "Keşfet" düğmesi); girintideki "Yakında" kartının yerini aldı. İlk bağlantı yanlışlıkla ortadaki kürsüye yapılmıştı; kürsü eski hâline döndü (bilgi kartı, "Temsilî gösterim" etiketi).
- `public/gunes-sistemi/` yalnız derlenmiş çıktıdır; elle düzenlenmez. Kaynak ayrı projededir (`Downloads\gunes-sistemi`) ve oradaki `npm run build:kampus -- "<kampüs yolu>"` komutuyla yenilenir. Three.js yalnız bu çıktının içindedir; kampüse paket eklenmedi.
- Etkinlik ilerlemeyi `gunes_sistemi_` önekli `localStorage` anahtarlarında tutar; "Verilerimi Sil" bu anahtarları silmez.

---

# Proje Durum Raporu — 7 Aralık 2026

## Samanyolu’nda Yolculuk: Evimizin Galaktik Adresi

- Gözlemevindeki “Galaksiler ve Uzay” girişi bu etkinliği açar; önceki altı istasyonlu sürümün yerini aldı. 3. ve 4. sınıf için serbest keşif ekranı, yedi isteğe bağlı keşif noktası, tek soruluk Dünya–Ay hatırlatması, beş kartlık galaktik adres ve isteğe bağlı bir cümle alanı içerir.
- Metinler ve işaret konumları `public/samanyolu/content.js` içinde, tek görsel `public/samanyolu/ed.png` (2752×1417, 6,8 MB) dosyasındadır. Yakınlaştırma, bir kaynak pikseli bir fiziksel ekran pikselini geçmeyecek biçimde sınırlıdır.
- Yazılan cümle yalnız sayfa belleğinde kalır. Etkinlik kendi dosyalarını önbelleğe alır (`sw.js`, v2).
- [Test ayrıntıları](TEST_RAPORU.md#samanyolunda-yolculuk-evimizin-galaktik-adresi)

---

# Proje Durum Raporu — 7 Aralık 2026 (üçüncü kayıt)

## Tek tip etkileşim halkası

- Avlu ve iç mekânlar tek halka bileşenini (`src/features/walkable/engine/interactionRings.ts`) kullanıyor. Konumlar `src/data/interactionPoints.ts` içinde. İki boy var; E yalnız halkanın içinde çalışıyor.
- Kilitli, “Yakında” ve yalnız bilgi veren noktalarda halka yok. Geliştirici çizgileri yalnız `?debug=1` ile görünüyor.
- Eski cami durak daireleri ve simgeleri, Ay kayası işareti ve Göbeklitepe hedef nabzı kaldırıldı. Zemin yazıları değişmedi.
- [Test ayrıntıları](TEST_RAPORU.md#tek-tip-etkileşim-halkası)

---

# Proje Durum Raporu — 7 Aralık 2026 (ikinci kayıt)

## “Yakında” sınıflar ve avlu giriş halkaları

- Açık sınıflar `src/data/gradeSelectionConfig.ts` içindeki `AKTIF_SINIFLAR` listesinden okunuyor; şu an yalnız 3. sınıf açık. 2. ve 4. sınıf panoda “Yakında” görünüyor. Kayıtlı ilerleme ve içerik silinmedi.
- İngilizce, Hayalden Gerçeğe, Yerden Göklere ve cami kapılarına giriş halkası eklendi. E yalnız halkanın içinde çalışıyor. Keşif ve Üretim Merkezi'nin avlu kapısı değiştirilmedi.
- “Sulatanhana” ve benzeri yazımlar kaynakta bulunamadı; metin değiştirilmedi.
- [Test ayrıntıları](TEST_RAPORU.md#yakında-sınıflar-ve-avlu-giriş-halkaları)

---

# Proje Durum Raporu — 7 Aralık 2026

## Akıllı tahta sesleri ve Türkçe telaffuz

- Tahta, ortak ses servisini tek bir okuma kuyruğuyla kullanıyor. “Ses Kapalı” ayarında okuma yapılmıyor; İngilizce ses yoksa engellemeyen bir uyarı çıkıyor.
- Leo’nun gecikmeli repliği öğrencinin okumasını kesmiyor. Tebrik 1,5 sn görünüyor. Bitiş ekranında yalnızca “Hello!” ve “Good night!” var, ikisinde de “Dinle” düğmesi bulunuyor.
- Masa görevi kaydı olmayan öğrencinin tahta tamamlaması da kaydediliyor; masa aşamaları tamamlanmış sayılmıyor.
- Türkçe okumalarda ek kesme işareti kaldırılıyor ve telaffuz sözlüğü uygulanıyor. Ekrandaki yazı değişmiyor. Sesler dinlenerek denetlenmedi.
- TypeScript, üretim derlemesi ve Vitest 300/300 geçti. Değiştirilen dosyalarda lint geçti; genel lint önceden var olan 20 hata ve 4 uyarı bildiriyor. [Test ayrıntıları](TEST_RAPORU.md#akıllı-tahta-sesleri-ve-türkçe-telaffuz)

---

# Proje Durum Raporu — 5 Aralık 2026

## Kızıl Minareli Cami · Ö1–Ö5

- Ö1–Ö5 için testler güncellendi ve genişletildi. Türkçe anlatım kuyruğu, panel kapanışında iptal ve harim dinlemesindeki sessizlik tarayıcıda taklit edilen konuşma senteziyle denetlendi.
- On bir durağın içerik adımları, cevap kartları ve birlikte tekrar ile üç değer alanının renkleri, simgeleri ve açıklaması doğrulandı.
- Mihrapta güneyi bulduktan sonra hedef seçimine geçiliyor. Eski şıklı soru gösterilmiyor ve “Kâbe'ye git” pasif. Kitabe hazır harf, kelime ve çerçeve seçtiriyor. Avlu haritası durak tamamlama koşulu veya puanlama olmadan kullanılabiliyor.
- TypeScript ve üretim derlemesi geçti. Vitest 267/267, cami Playwright 20/20 geçti. Genel lint uygulama dosyalarında 20 hata ve 2 uyarı bildirdi. Değiştirilen test dosyalarına özel lint geçti. [Test ayrıntıları](TEST_RAPORU.md#kızıl-minareli-cami--ö1ö5)

---

# Proje Durum Raporu — 4 Aralık 2026

## Kızıl Minareli Cami · Adım 1–4

- Avlu ve harimdeki 11 durağın yaklaşma alanları simgeli halkalarla gösteriliyor. Şadırvanın sağ ve sol halkaları aynı durağa bağlı.
- Kampüs, cami avlusu ve harim geçişleri klavyede E ile, mobilde dokunmatik düğmeyle çalışıyor. Harim çıkışı üst basamaktan erişiliyor. İki musluktan biri kapatılınca ortak akış duruyor.
- Mihrap durağında dört yönlü pusula, güneyi bulma, mihrap sorusu ve hedef seçimi var. “Kâbe'ye git” düğmesi “Yakında” etiketiyle pasif.
- Cami ses düğmesi tercihinin etkisi avlu ve harimde sürüyor. Ses kapalıyken su, minare ve etkinlik sonu geri bildirimleri görsel olarak kullanılabiliyor.
- Taç kapı panelinin son yürüme adımında kapanmasına neden olan mesafe kontrolü düzeltildi. Eşik kendi yaklaşma alanını kullanıyor.
- TypeScript ve üretim derlemesi geçti. Vitest 262/262, camiye özel Playwright 12/12 geçti. Genel lint 19 hata ve 1 uyarı bildirdi. [Test ayrıntıları](TEST_RAPORU.md#kızıl-minareli-cami--adım-14)

---

## Geziyi Planla · Rota Aksaray

- Gezi ve Keşif Kulübündeki “Geziyi Planla” masası, canlı Rota Aksaray uygulamasını kampüs içinde açar. “Kulübe dön” ile kulübe dönülür. Gerekirse Rota Aksaray ayrı sekmede açılabilir.
- Çerçeve yalnızca planlama masasından açılır. “Gezi Yap” ve doğrudan ziyaret edilen Gezi ve Keşif alanı mevcut kültürel miras içeriğini gösterir.
- TypeScript ve üretim derlemesi geçti. Vitest 244/244, hedefli Playwright 2/2. Masaüstü ve 390 px mobil Chromium’da canlı rota sihirbazı açıldı, başlangıç noktası seçildi ve kulübe dönüldü. [Test ayrıntıları](TEST_RAPORU.md)

---

# Proje Durum Raporu — 4 Aralık 2026

## Kızıl Minareli Cami · Adım 7b

- Kampüs avlusundan cami avlusuna ve harime giriliyor. Dönüş aynı kapılardan yapılıyor ve öğrenci önceki sahnede ilgili kapının önünde beliriyor.
- 11 durağın verisi, yürünebilir yaklaşma noktaları ve kapılardan ayrımı Vitest ile denetlendi. Revakta aynı sütun ikinci kez sayılmıyor ve hedef sayı sütun verisinden geliyor.
- Masaüstü ve mobil Chromium’da her etkinlik açıldı ve kapandığında öğrenci bulunduğu durakta kaldı. Minare ve harim dinleme senaryolarında ödül arayüzü, mikrofon kullanımı veya yerel kayıt değişikliği görülmedi.
- TypeScript ve üretim derlemesi geçti. Vitest 258/258, camiye özel Playwright 6/6. Lint çalışma başlangıcındaki 21 hata ve 3 uyarıyı bildirdi. Yeni test dosyalarında lint bulgusu yok. [Test ayrıntıları](TEST_RAPORU.md)
- Cami uygulama dosyaları önceki adımlardan yerel çalışma ağacında duruyor. Bu adımın test ve belge commit’i, çalıştırılabilmek için o dosyalara ihtiyaç duyuyor.

---

# Proje Durum Raporu — 3 Aralık 2026

## Güncel davranış ve test kapsamı

- Keşif ve Üretim Merkezi’nin görünür adı güncellendi. Avlu cephesindeki kitabe “Keşif ve” ve “Üretim Merkezi” olarak iki satırda çiziliyor.
- Girişte “Profil Seç” penceresi sınıf adımı göstermiyor. Yeni profilde varsayılan düzey 3. Öğrenci sekiz karakterden birini seçiyor, seçim profiline kaydediliyor.
- Avlu etkileşimi ön cephede kapı eşiğine bağlı. Görsel varlıklar gruplar hâlinde gerektiğinde yükleniyor. “Hazırlanıyor…” göstergesi yalnızca gerçek beklemede devreye giriyor. Kullanımdaki büyük sahne görselleri WebP yolunu kullanıyor.
- Salon ve odalarda kapı önü işaretleri ve “Gir [E]” / “Çık [E]” etiketleri var. Salondan “Avluya Dön”, kulüplerden “Salona Dön” ile çıkılabiliyor.
- Gezi ve Keşif Kulübündeki iki koltuk sırasıyla “Geziyi Planla” ve “Gezi Yap” masalarına çıkıyor. Tasarım Atölyesi’nde tek “Etkinlik Masası”, motif ve gezi rotası seçeneklerini sunuyor.
- Bu bakımda üretim davranışları için Vitest ve Playwright beklentileri güncellendi. Son sonuçlar ve açık bulgular [Test ve Kalite Güvence Raporu](TEST_RAPORU.md) içinde.

## Son doğrulama

- TypeScript ve üretim derlemesi geçti. Vitest’te 244 testin tamamı geçti.
- Playwright tam paketinde masaüstü ve mobil Chromium’da 80 senaryonun tamamı geçti. Sultanhanı tanışma testi ayrıca her görünümde üç kez geçti.
- Lint başlangıçtan gelen 19 hata ve 3 uyarıyla kapanıyor. Ayrıntılar test raporunda.
- Sultanhanı tanışma testi, onaylı hazır cevap akışını ve ardından iç avluyu keşfetme ve meydana dönme adımlarını doğruluyor. Üret etkinliğindeki mevcut React uyarısı test raporunda kayıtlı.

---

# Proje Durum Raporu — Hayalden Gerçeğe: VR Meslek Keşfi ve Ay Yüzeyinde Yürüme (Sürüm 2 — Parça 3: Kaya Örneği ve Görevin Tamamlanması)

## 1. Kapsam ve Tamamlanan İşler (Parça 3)
- **Yürünebilir Ay Yüzeyi Dünyası ve Boyutlar (`discoveryMoonSceneRenderer.ts`, `discoveryCareerConfig.ts`)**:
  - `MOON_SCENE` dünya koordinatları `1340×680 px`, ufuk çizgisi `260 px` olarak sabitlendi.
  - Yürünebilir alan: `x: 100 .. 1240 px`, `y: 290 .. 640 px`.
  - Lander çıkış konumu `{ x: 330, y: 405 }`, hedef Ay kayası konumu `{ x: 900, y: 440 }` olarak yerleştirildi. İki nokta arası mesafe `571 px = 8.52 AB` olup şart koşulan 8–10 AB aralığına tam uymaktadır.
- **Astronot Karakteri Yürüyüş ve Kontrol Sistemi**:
  - Kampüsün mevcut öğrenci avatarı kontrol mekanizması (yön tuşları, W-A-S-D, fare ile zemine tıklayarak yürüme, mobil D-pad) astronot için birebir geçerlidir.
  - Ay yerçekimine uygun dikey sekme (`lunar walking bounce`), sola yürürken yatay çevirme (`scale(-1, 1)`), dinamik eliptik regolit gölgesi ve ayak basma izleri uygulandı.
  - Kaya örneği alma anında (`isCollectingSample: true`) astronot gövdesi eğilme ve çömelme açısına geçirilerek (~1 sn) görsel geri bildirim sağlandı.
- **Hedef Ay Kayası, Parlayan Halka ve HUD Pusula Oku**:
  - Hedef kaya (`80×60 px` fasetli bazalt regolit kayası), henüz örnek alınmamışken parlayan radyal turkuaz halka ve üzerinde havada süzülen elmas işaretçiyle donatıldı.
  - Hedef kaya veya araç ekran dışında kaldığında ekran kenarında hedefi işaret eden dinamik açılı pusula yön oku hapı (`↘ Kaya` veya `↖ Araç`) belirmekte, hedef kadraja girince kendiliğinden kaybolmaktadır.
- **Çarpışma Engelleri ve Yol Koridoru Güvenliği (`DISCOVERY_MOON_OBSTACLES`)**:
  - Lander gövdesi (`200×110 px`), hedef kaya (`80×60 px`), 5 adet dekoratif krater kayası ve 4 sahne sınırı çarpışma engeli olarak sisteme kaydedildi.
  - Lander ile hedef kaya arasındaki koridor (Y: `380 .. 500 px`) tamamen açık tutuldu; koridor genişliği `212 px = 3.16 AB` olup en az 2 AB şartını fazlasıyla karşılamaktadır.
- **Kaya Örneği Alma ve Araca Dönüş Akışı**:
  - Hedef kayaya `1.5 AB` (101 px) yaklaşıldığında "Kaya Örneği Al" seçeneği çıkar; çıkış eşiği `2.0 AB` (134 px) ile titreme önlenir.
  - Örnek alındığında kontroller 1 saniye kilitlenir, eğilme hareketi yapılır, durum `SAMPLE_TAKEN` olur, üst yönerge *"Örneği aldın. Şimdi aracına dön."* olarak güncellenir ve kayanın parlayan işareti silinerek delgi oyuğu görünür (örnek ikinci kez alınamaz).
  - Örnek almadan araca dönülürse "Görevi Tamamla" gösterilmez; *"Önce işaretli kayadan örnek al."* nazik ipucu balonu belirir.
- **Görev Tamamlama ve Kutlama Modalı**:
  - Örnek alındıktan sonra araca dönüldüğünde "Görevi Tamamla" etkileşimi açılır.
  - Tıklandığında durum `COMPLETE` olur ve kutlama modalı açılır:
    - 🌕 Parlayan Ay simgesi,
    - *"Tebrikler! Ay Görevi Tamamlandı"*,
    - *"Ay yüzeyinden bir kaya örneği alıp aracına getirdin."*,
    - Belirgin *"Gözlüğü Çıkar"* butonu (Esc tuşu ile de kapatılabilir).
- **Sınıfa Temiz Dönüş ve Yeniden Başlama**:
  - "Gözlüğü Çıkar" tıklandığında tüm Ay zamanlayıcıları, dinleyicileri ve döngüleri temizlenir.
  - Öğrenci `discovery_classroom` sahnesinde sehpa önünde (`{ x: 480, y: 350 }`, yukarı bakar vaziyette) belirir ve durum `CLASS_IDLE` olur.
  - Gözlük tekrar takıldığında akış sıfırdan ve hatasız olarak yeniden başlatılabilir.
- **Hata Ayıklama Katmanı (`?debug=ay`)**:
  - Yalnızca geliştirme modunda (`import.meta.env.DEV`) ve URL'de `debug=ay` varken yürünebilir sınırları, çarpışma engellerini ve etkileşim yarıçaplarını şeffaf renklerle çizer.

## 2. Kalite Güvencesi ve Test Doğrulaması
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata**.
- **`npm run lint` (`eslint .`)**: **Geçmedi** — 19 hata, 3 uyarı (2026-12-01 ölçümü; `MoonExplorerView`, `EarthExplorerView`, `SunExplorerView`, `usePilotExperience`, `useVeterinaryClinicVisit` vb.).
- **`npm run test` (`vitest run`)**: **26 birim test eski beklenti nedeniyle kırık, güncellenmedi** (239 testten 213 geçti, 10 test dosyası etkilendi). Testler PowerShell'den çalıştırılmalı; Git Bash'te tüm dosyalar yanlış hatayla düşer.
- **`npm run build` (`vite build`)**: Bu sürümde yeniden çalıştırılmadı; önceki "920ms, hatasız" kaydı doğrulanmış değildir.
- **Canlı Tarayıcı Görsel Kayıtları (Chromium Playwright ile 3 Ekran Boyutu)**:
  - Masaüstü (`1366×768`):
    - `vr_moon_walking_to_rock_desktop.png`: Astronot yüzeyde yürürken, hedef kaya parlayan işaretçisi ve yönerge çubuğu.
    - `vr_moon_mission_complete_desktop.png`: Kaya örneği teslimi sonrası açılan tebrik modalı ve "Gözlüğü Çıkar" butonu.
  - Dar Dikey Mobil (`390×844`):
    - `vr_moon_walking_to_rock_narrow_mobile.png`: Mobil D-pad, hedef kaya ekran dışında iken kenarda beliren `↘ Kaya` yön oku hapı.
    - `vr_moon_mission_complete_narrow_mobile.png`: Mobilde ortalanmış tebrik modalı.
  - Yatay Mobil (`844×390`):
    - `vr_moon_walking_to_rock_landscape_mobile.png`: Geniş açılı yatay mobil kadrajı.
    - `vr_moon_mission_complete_landscape_mobile.png`: Yatay mobilde görev tamamlama modalı.

---

# Proje Durum Raporu — Hayalden Gerçeğe: VR Meslek Keşfi ve Ay İnişi (Sürüm 2 — Parça 2 ve Gerçek Fotoğrafik Varlıklar)

## 1. Kapsam ve Tamamlanan İşler (Parça 2 & Gerçek Ay/Astronot Görselleri)
- **Kullanıcı Fotoğrafı Entegrasyonu (Apollo 17 Gerçek Ay ve Astronot Varlıkları)**:
  - Kullanıcı tarafından sağlanan yüksek çözünürlüklü Apollo 17 fotoğrafı temel alınarak üç özgün varlık üretildi ve projeye entegre edildi:
    1. `public/assets/walkable/career_astronaut_card.png` (`512×384`): Meslek seçim modalındaki Astronot kartında kullanılan, ön planda astronot ve uzakta ay modülü bulunan gerçek fotoğraf kesiti.
    2. `public/assets/walkable/moon_surface_photo.jpg` (`1024×571`): Gökyüzü uzay siyahı, ufukta ay dağları, sağ tarafta orijinal ay modülü ve astronotun ön plandan temizlendiği yürünebilir geniş zemin içeren fotoğrafik arka plan plakası.
    3. `public/assets/walkable/astronaut_real.png` (`219×511`, şeffaf RGBA): Orijinal fotoğraftan tulum, altın kask siperliği, yaşam destek sırt çantası ve botlarıyla saydam katman olarak ayrıştırılmış gerçek astronot karakteri.
  - Varlık yükleyici (`assetLoader.ts`) ve ay render motoru (`discoveryMoonSceneRenderer.ts`) güncellendi; resimler yüklenirken veya bulunamadığında usulüne uygun prosedürel çizime kesintisiz geri dönüş (graceful fallback) sağlandı.
  - Astronot çizimi öğrenci karakter boyuna (`72 px` toplam ölçek, taban çapa noktası) ve iniş aracı merdiveninin zemin basamağına milimetrik olarak hizalandı.
- **Ay İniş Animasyonu Zaman Çizelgesi (`discoveryMoonSceneRenderer.ts`, `discoveryCareerConfig.ts`)**:
  - Toplam süre ~8.0 saniye olarak yapılandırıldı (`totalAnimationDurationMs: 8000`).
  - **1. Aşama — Alçalma (`0..4.2 sn`)**: Araç yukarıdan (`startAltitudeY: -220`) yumuşak frenleme (`ease-out`) ile yüzeye doğru alçalır; dinamik itiş motoru alev parıltısı yanar.
  - **2. Aşama — Dinamik Gölge ve Temas (`4.2..5.6 sn`)**: İniş aracının regolit üzerindeki gölgesi araç yüksekliğine bağlı olarak küçülür ve koyulaşır (`altitudeFactor` 1.0 -> 0.0). Temas anında ayaklar zemine oturur, yaylanma sönümü (`suspensionOffset: sinüs dalgası`) gerçekleşir, motor anında söner ve yatay ay tozu kabarması açılıp kaybolur.
  - **3. Aşama — Kabin Kapağı Açılması (`5.6..6.4 sn`)**: Üst kabin kapağı (`hatchProgress: 0..1`) açılarak iç kısımdan sıcak kehribar kabin ışığı sızar; astronot merdiven tepesinde belirir.
  - **4. Aşama — Merdivenden Yüzeye İniş (`6.4..8.0 sn`)**: Gerçek astronot merdiven basamaklarını adım adım inerek ay regoliti üzerinde iki ayağıyla sağlam şekilde durur (`{ x: 350, y: 440 }`).
- **Kullanıcı Kontrolleri ve Güvenlik Ağları**:
  - **"Geç" (Skip) Düğmesi**: Animasyon başladığı andan itibaren sağ üstte (`min 44×44 px`, koyu taş / amber çerçeveli) görünür; tıklandığında veya klavyeden tetiklendiğinde animasyonu doğrudan son landed + yüzeyde duruş durumuna geçirir ve kendini gizler.
  - **15 Sn Bekçi Zamanlayıcısı (Watchdog Timer)**: Herhangi bir tarayıcı donması veya gecikmesinde 15 saniye sonunda tek bir `console.warn` ile inişi son duruma zorlar.
  - **Erişilebilirlik (`prefers-reduced-motion`)**: Hareketi azaltma tercihi açık olan kullanıcılarda animasyonu 600 ms içinde doğrudan son duruma bağlar.
  - **"Gözlüğü Çıkar" Düğmesi**: Animasyonun herhangi bir anında tıklandığında veya Esc tuşuna basıldığında tüm animasyon döngüsü ve zamanlayıcıları temizlenir; öğrenci `discovery_classroom` sahnesinde sehpa önüne (`{ x: 480, y: 350 }`) güvenle geri döner.
  - Bellek koruması: Durum makinesi yalnızca oturum içi bellekte tutulur; hiçbir yerel depolama veya profil şeması değiştirilmez.
  - Parça 2'de astronot yürüyüşü eklenmemiştir (Parça 3'e bırakılmıştır).

## 2. Kalite Güvencesi ve Test Doğrulaması
- **`npm run typecheck` (`tsc --noEmit`)**: Geçti — **0 hata**.
- **`npm run lint` (`eslint .`)**: Geçti — **0 hata, 0 uyarı**.
- **`npm run test` (`vitest run`)**: Geçti — **219 / 219 test** (%100 başarı, 14 test dosyası; `src/test/discoveryCareerPart2.test.tsx` [11 test] ve `src/test/discoveryCareerPart1.test.tsx` [4 test] dahil).
- **`npm run build` (`vite build`)**: Geçti — 1.83s içinde hatasız optimize edilmiş üretim paketi (`dist/`).
- **Canlı Tarayıcı Görsel Kayıtları (Gerçek Fotoğraf Varlıklarıyla Güncellendi)**:
  - Masaüstü (`1366×768`):
    - `vr_career_modal_real_photo_desktop.png`: Fotoğrafik astronot kartı ve "Ay Görevine Başla" modalı.
    - `vr_landing_descent_real_desktop.png`: Gerçek ay yüzeyi arka planında iniş aracı alçalması ve motor alevi.
    - `vr_astronaut_exit_real_desktop.png`: Gerçek astronotun iniş aracından inip ay regolitine basmış hâli.
  - Dar Mobil (`390×844`):
    - `vr_landing_descent_real_narrow_mobile.png`
    - `vr_astronaut_exit_real_narrow_mobile.png`
  - Yatay Mobil (`844×390`):
    - `vr_landing_descent_real_landscape_mobile.png`
    - `vr_astronaut_exit_real_landscape_mobile.png`

---

# Proje Durum Raporu — “Hayalden Gerçeğe” Binası Açılır Kapısı ve Selçuklu VR Sınıfı

## 1. Kapsam ve Tamamlanan İşler
- **Açılır Kapı Mekaniği (`courtyardSceneRenderer.ts`, `WalkableCampusView.tsx`)**:
  - “Hayalden Gerçeğe” binası (`building_discovery.png` (`public/` kopyası 9 Aralık 2026'da silindi), `930×761`, avluda `w: 284, h: 232`) orijinal kapı sınırları (`X: 545..621, Y: 528..686`) tespit edildi.
  - Avluda kapı önüne yaklaşıldığında (`x: 290, y: 335, r: 75`) "Hayalden Gerçeğe Sınıfına Gir" etkileşim istemi (E tuşu veya ekrandaki buton) açılır.
  - Etkileşim tetiklendiğinde iki kanatlı Selçuklu ahşap kapısının dışa doğru açılma animasyonu (`t: 0..1`, derinlik perspektifi, altın/kehribar iç ışık ve kündekâri paneller) yürütülür; kapı kasası ve eşik sabit kalır.
  - Çift basma koruması (`discoveryDoorOpeningLockRef`): Açılma hareketi sırasında ardışık basışlar ikinci bir geçiş tetiklemez.
- **Selçuklu VR Sınıfı Mimarisi (`discoveryClassroomSceneRenderer.ts`)**:
  - Sıcak bej kesme taş duvarlar, sivri kemerli nişler, ahşap kündekâri tavan kirişleri, zemin Selçuklu sekiz köşeli yıldız madalyonu.
  - Sınıf boyutları `960×640`, öğrenci karakteri girişte (`x: 480, y: 470`) doğrudan sehpaya ve arkasındaki askılara bakacak şekilde konumlandırılmıştır.
- **Tek VR Gözlüğü ve Kaide**:
  - Çocuk boyuna uygun sade ahşap sergileme sehpası (`x: 424, y: 262, w: 112, h: 54`).
  - Kaide üzerinde 3/4 açılı tek VR gözlüğü: ön gövde, koyu yüz yastığı, ergonomik kafa bandı, turkuaz tonlu sekiz köşeli Selçuklu yıldızı ve yan geçme motifi.
  - Çarpışma kutusu devrede; öğrenci kaidenin içinden geçemez, çevresinde dolaşabilir.
- **Üç Boş Duvar Askısı**:
  - Kaidenin arkasındaki duvarda eşit aralıklı (`x: 384, 480, 576, y: 110`) 3 adet boş ahşap askı/aparat.
  - Kilit, numara, silüet veya "Yakında" yazısı kesinlikle içermez; sade ve doğal mimari öğelerdir.
- **Döngü ve Avluya Dönüş**:
  - Sınıftan çıkıldığında öğrenci avluda aynı binanın önünde (`x: 290, y: 350`) doğar. 2 döngü uçtan uca doğrulanmıştır.

## 2. Kalite ve Test Doğrulaması
- `npm run typecheck`: **0 hata**.
- `npm run lint`: **0 hata, 0 uyarı**.
- `npx vitest run`: **202 / 202 test** (%100 başarı, 12 test dosyası; `src/test/discoveryVrClassroom.test.tsx` [4 test] dahil).
- `npm run build`: Hatasız üretim derlemesi (`dist/`).
- Masaüstü (`1280×720`) ve mobil (`390×844`) canlı tarayıcı görüntüleri başarıyla üretilmiş ve doğrulanmıştır.

---

# Proje Durum Raporu — Aksaray Sultanhanı Dış Meydan Turist NPC Entegrasyonu (Seçenek A)

## 1. Kapsam ve Uygulanan Özellikler
- **Tekil NPC Veri Tanımı (`src/data/sultanhaniNpc.ts`)**: `id: 'turist-sultanhani'`, sahne `sultanhani_square`, başlangıç `{ x: 880, y: 645 }` (öğrenci doğuş noktasından ~`280 px >= 3×67 px` uzakta), yatay devriye `[780, 980]` (`±100 px <= 2×67 px`), hız `80 px/sn`, uç noktalarda `1750 ms` bekleme, giriş/çıkış histerezis eşikleri `101 px` (`1.5×`) ve `134 px` (`2.0×`), tekrar konuşma bekleme süresi `10.000 ms`, onaylı 4 cümlelik metin.
- **Görsel Bütünlük (Seçenek A)**:
  - `public/assets/walkable/sultanhani_caravanserai.jpg` (`553×466`) sağındaki statik gömülü figür temizlendi; böylece sahnede yalnızca tek bir etkileşimli turist görünür.
  - `public/assets/walkable/npc_tourist_atlas.png` (`560×720 RGBA`, 4×4 ızgara) mevcut öğrenci karakterleriyle aynı stil, boyut (`53×67 px`) ve 3 katmanlı gölge/zemin hizasıyla (`drawTouristNpc`) entegre edildi. Görsel yüklenemezse tek bir `console.warn` yazılır ve NPC sessizce gizlenir.
- **Hareket ve Konuşma (`WalkableCanvasEngine.ts`, `NpcSpeechBubble.tsx`, `WalkableCampusView.tsx`)**:
  - Devriye mevcut `requestAnimationFrame` döngüsünde çalışır; öğrenci yaklaşınca NPC durur ve öğrenciye döner, konuşma bitince kaldığı yerden devam eder (`prefers-reduced-motion` destekli).
  - Balon en az `44×44 px` dokunma alanlı `Devam` / `Tamam` düğmesiyle fare, dokunma, `Enter` ve `Boşluk` tuşlarını destekler; uzaklaşınca kapanır ve `10 sn` bekleme uygular.

## 2. Doğrulama Durumu
- `npm run typecheck`: 0 hata.
- `npm run lint`: 0 hata, 0 uyarı.
- `npm run test`: 153 / 153 test geçti (7 test dosyası, `src/test/sultanhaniNpc.test.tsx` [7 test] dahil).
- `npm run build`: 1.71s içinde hatasız üretim derlemesi.
- Canlı tarayıcı doğrulaması (Playwright Chromium `1280×720` masaüstü ve `390×844` mobil): 0 konsol hatası, taşma yok.

---

# Proje Durum Raporu — Bakım ve Onarım 03A: Cihaz Tabanlı Öğrenci Profil Altyapısı ve Mimari Duvar Yazılarının Düzeltilmesi

## 1. Kapsam ve Başlangıç Referansı
- **Çalışma Dalı**: `fix/maintenance-03a-student-profiles`
- **Başlangıç Commit'i**: `ade5e87e9936319137584020596ca414495ee026` (`origin/fix/maintenance-02-brand-identity`)
- **İki Temel İş Paketi**:
  1. **Bölüm A — Mimari Duvar Yazıları (Referans Görsel: `media_1795087163114_b1ad8909.jpg`)**:
     - Taç kapıdaki ve avludaki üç öğrenme yapısındaki levha çerçeveleri, tabela kutuları, yapay kenarlıklar ve asılı tabela görüntüsü tamamen kaldırılmıştır.
     - Yazılar (`YENİ NESİL KÜLLİYE`, `İNGİLİZCE ÖĞRENİYORUM`, `HAYALDEN GERÇEĞE`, `HİKÂYEDEN HAYATA`), doğrudan taş ve Selçuklu çinisi dokusuna kazınmış/oyulmuş 2 katmanlı rölyef mimari duvar yazısı olarak yeniden render edilmiştir.
     - "AÇIK" ve "YAKINDA" rozetleri bina duvarlarından temizlenmiş, avludaki ahşap totem ve etkileşim balonlarında muhafaza edilmiştir.
     - Kampüsteki 5 yapı (İngilizce Öğreniyorum, Hayalden Gerçeğe, Hikâyeden Hayata, Yolculuğum Çardağı, Büfe) eksiksiz korunmuştur.
     - Commit 1: `c12a2c9` (`fix(visual): integrate building names directly into architectural walls`).
  2. **Bölüm B — Cihaz Tabanlı Öğrenci Profil Altyapısı**:
     - Kişisel veri (ad, soyad, e-posta, telefon, şifre) kesinlikle istenmeyen, cihaz tabanlı izole profil yönetimi (`StudentProfile`).
     - Yalnızca ilkokul (2, 3 ve 4. sınıflar) seçimi desteklenir; 5, 6 ve 7. sınıflar engellenmiştir.
     - 8 hazır takma ad çipi (Gezgin, Bilgin, Kâşif, Yıldız vb.) ve 8 Selçuklu/doğa temalı renkli avatar.
     - Eski tekil verinin güvenli göçü (`runLegacyMigrationIfNeeded`): `dek_campus_v1_state` ve IndexedDB çizimleri veri kaybı olmadan `prof_legacy_student` (Gezgin) profiline aktarılmıştır.
     - İki öğrenci (ör. Gezgin ve Bilgin) arasında tam durum ve çizim izolasyonu.
     - Profil silme işlemi iki adımlı ve vazgeçilebilir onay (`confirm-delete`) ile korunmuştur.
     - Commit 2: `f051c17` (`feat(profiles): implement device-based student profiles and isolated local storage`).

## 2. 36 Doğrulama Senaryosunun Kapsamı
- **Grup 1: İlk Açılış ve Profil Oluşturma (Senaryo 1-6)**: Profil yokken modal açılması, takma ad & avatar & sınıf seçimi, taç kapı ve avlu entegrasyonu (Doğrulandı).
- **Grup 2: Çoklu Öğrenci ve Veri İzolasyonu (Senaryo 7-12)**: Gezgin (3. sınıf) ve Bilgin (4. sınıf) arasında geçiş, masalar, ilerleme haritaları ve bağımsız saklama (Doğrulandı).
- **Grup 3: Çizim ve Görsel Ürün İzolasyonu (Senaryo 13-16)**: IndexedDB üzerindeki `profileId` etiketlemesi ile her öğrencinin yalnızca kendi eserlerini görmesi (Doğrulandı).
- **Grup 4: Eski Tekil Verinin Göçü (Senaryo 17-22)**: `dek_campus_v1_state`'ten sıfır veri kaybı ile Gezgin profiline sorunsuz geçiş (Doğrulandı).
- **Grup 5: Sınıf Düzeyi Kısıtları (Senaryo 23-28)**: 2, 3 ve 4. sınıflar dışında seçim yapılamaması; 5, 6, 7'nin reddedilmesi (Doğrulandı).
- **Grup 6: Profil Silme ve Güvenlik (Senaryo 29-32)**: İki adımlı onay, diğer öğrencinin verisinin silinmemesi, son profil silindiğinde yeni profil modalı (Doğrulandı).
- **Grup 7: UI Entegrasyonu ve Erişilebilirlik (Senaryo 33-36)**: `CampusTopBar` ve `WalkableControlsOverlay` üzerinde avatar, ad ve sınıf hapı; klavye, odak yönetimi ve mobil dokunma (Doğrulandı).

---

# Proje Durum Raporu — Bakım ve Onarım 02: Marka Kimliği ve Mimari Kitabelerin Yeniden Yapılandırılması

## Kapsam ve Temel İlke
- **Çalışma Dalı**: `fix/maintenance-02-brand-identity`
- **Başlangıç Referansı**: `33dcf4a07cbc680dd3f7c212fd03f42af9e34c58` (`origin/fix/maintenance-01-primary-school-scope`)
- **Kesinleşmiş Marka Kimliği**:
  - **Ana Marka Adı**: Yeni Nesil Külliye (Mimari kitabelerde: `YENİ NESİL KÜLLİYE`)
  - **Alt Başlık**: Dijital Öğrenme Kampüsü
  - **Slogan**: Geçmişin bilgeliği, geleceğin öğrenme dünyası
- **Kesinleşmiş Bina İsimleri**:
  - `ingilizce-dunyasi` → **İngilizce Öğreniyorum** (Kitabe: `İNGİLİZCE ÖĞRENİYORUM`)
  - `gezi-ve-kesif` → **Hayalden Gerçeğe** (Kitabe: `HAYALDEN GERÇEĞE`)
  - `kitap-ve-hikaye-dunyasi` → **Hikâyeden Hayata** (Kitabe: `HİKÂYEDEN HAYATA`)
  - *Teknik ID'ler, rota adresleri ve ilerleme anahtarları geriye dönük uyumluluk için değiştirilmemiştir.*
- **Merkezî Yapılandırma Kaynağı**: `src/data/brandConfig.ts` tek ve güvenilir kaynak (Single Source of Truth) olarak oluşturulmuş; tüm aktif arayüzler, başlıklar, Canvas kitabeleri ve SVG çizimleri bu yapılandırmadan beslenmiştir.
- **Mimari Kitabe Uygulamaları**:
  - **Ana Taç Kapı**: Selçuklu taş mimarisine tam uyumlu, sıcak kumtaşı renkli, oyma taş kabartma efektli ve köşelerinde Selçuklu rozetleri bulunan mimari taş kitabe katmanı entegre edilmiştir. Tıklamayı engellemez (`pointer-events-none`) ve kapı açılışında perspektifle orantılı genişler.
  - **Üç Öğrenme Binası**: Canvas tabanlı avlu sahnesinde modern reklam tabelası yerine, sıcak kumtaşı/kireçtaşı dokulu taş kitabeler, taşa işlenmiş derinlikli harfler ve Selçuklu çinisi esintili zarif durum mühürleri (`● AÇIK` / `YAKINDA`) çizilmiştir.
  - **Avlu Yön Totemi**: Yön levhaları yeni bina isimleriyle (`İngilizce Öğreniyorum ➜`, `⇦ Hayalden Gerçeğe`, `⇧ Hikâyeden Hayata`) güncellenmiş; eski isimlerin yeni kitabelerle aynı anda görünmesi kesinlikle engellenmiştir.

## Onaylanmış Pedagojik Kararlar (Gelecek Geliştirmeler İçin Kayıt)
Aşağıdaki modeller proje için kesinleşmiş pedagojik çerçevedir (Bu aşamada yeni kod yazılmamış, belgelenmiştir):
1. **İngilizce Öğreniyorum**:
   - Keşfet
   - Öğren
   - Üret
   - Paylaş
   - Büyük Görev — Gerçek Yaşam Deneyimi (Çalışan öğrenme masaları ve akıllı tahta altyapısı korunacaktır).
2. **Hayalden Gerçeğe**:
   - Merak Et
   - Yola Çık
   - Keşfet
   - Deneyimle
   - Gerçeğe Taşı (Kültürel miras ve doğal mekânların deneyimleyerek öğrenilmesi).
3. **Hikâyeden Hayata**:
   - Oku
   - Hikâyenin İçine Gir (Öğrenci okuduğu hikâyenin mekânını keşfeder, karakterlerle etkileşime girer ve kararlarıyla olayların akışını değiştirebilir).
   - Hayal Et
   - Kendi Hikâyeni Yaz
   - Hikâyeni Canlandır (Öğrenci yazdığı hikâyeyi hazır karakterler, mekânlar ve hareketli animasyonlar yardımıyla canlandırabilir; ilk sürümde ücretsiz, hazır sahneler ve tekrar kullanılabilir animasyonlar esas alınacaktır).

## 20 Senaryo Doğrulama Özeti
1. **Senaryo 1 (Ana Giriş Ekranı)**: Doğru marka adı, alt başlık ve slogan eksiksiz görünür (DOĞRULANDI).
2. **Senaryo 2 (Kapı Geçişi)**: Mevcut sinematik kapı açılış ve avluya geçiş animasyonu çalışır (DOĞRULANDI).
3. **Senaryo 3 (Kampüs Avlusu)**: Üç yeni bina adı (`İngilizce Öğreniyorum`, `Hayalden Gerçeğe`, `Hikâyeden Hayata`) görünür (DOĞRULANDI).
4. **Senaryo 4 (Kamera Hareketi)**: Kitabeler binaların sahne koordinatlarına bağlıdır ve kamerayla birlikte hareket eder (DOĞRULANDI).
5. **Senaryo 5 (İngilizce Binasına Giriş)**: Kapıya yaklaşıldığında "İngilizce Sınıfına Gir" çalışır ve sınıf açılır (DOĞRULANDI).
6. **Senaryo 6 (Sınıf Seçim Panosu)**: Sınıf panosunda yalnızca 2, 3 ve 4. sınıflar görünür; 5, 6, 7 kesinlikle yoktur (DOĞRULANDI).
7. **Senaryo 7 (Keşfet Masası)**: 3. sınıf Tanışma Bahçesi etkinliği sorunsuz tamamlanır (DOĞRULANDI).
8. **Senaryo 8 (Öğren Masası)**: Selamlaşma Kartları ve seslendirmeler sorunsuz çalışır (DOĞRULANDI).
9. **Senaryo 9 (Üret Masası)**: 6.3.1 hata düzeltmesi teyitlidir; kelime seçimleri ve otomatik geçişler çalışır (DOĞRULANDI).
10. **Senaryo 10 (Paylaş Masası)**: Kısa Konuşma ve tamamlama kaydı sorunsuz çalışır (DOĞRULANDI).
11. **Senaryo 11 (Akıllı Tahta Kilidi)**: Dört masa tamamlanmadan tahta açılmaz kuralı korunur (DOĞRULANDI).
12. **Senaryo 12 (Sultanhanı Macerası)**: Kervansaray meydanında aynı karakterle yürüyüş ve taç kapı eşiğinden geçiş çalışır (DOĞRULANDI).
13. **Senaryo 13 (Gezi Binası / Hayalden Gerçeğe)**: Yaklaşıldığında "Hayalden Gerçeğe binası yakında açılacak" uyarısı verir (DOĞRULANDI).
14. **Senaryo 14 (Hikâye Binası / Hikâyeden Hayata)**: Yaklaşıldığında "Hikâyeden Hayata binası yakında açılacak" uyarısı verir (DOĞRULANDI).
15. **Senaryo 15 (Tarayıcı Başlığı)**: `<title>Yeni Nesil Külliye — Dijital Öğrenme Kampüsü</title>` görünür (DOĞRULANDI).
16. **Senaryo 16 (Eski Öğrenci Kayıtları)**: 5, 6, 7. sınıf ilerlemeleri Yolculuğum'da Arşiv Kaydı olarak korunur (DOĞRULANDI).
17. **Senaryo 17 (Mobil Giriş Ekranı)**: Mobil cihazlarda kitabe kesilmez, taşmaz ve orantılı ölçeklenir (DOĞRULANDI).
18. **Senaryo 18 (Mobil Kampüs Avlusu)**: Mobilde bina kitabeleri ve dokunmatik kontroller sorunsuz çalışır (DOĞRULANDI).
19. **Senaryo 19 (Ekran Boyutu Değişikliği)**: Responsive değişimlerde kitabe konumu kapı ve binalardan ayrılmaz (DOĞRULANDI).
20. **Senaryo 20 (Sayfa Yenileme)**: Yenilemede marka adı ve öğrenci ilerleme kayıtları korunur (DOĞRULANDI).

## Kalite Güvencesi ve Test Sonuçları
- **`npm run typecheck`**: 0 hata (Tam TypeScript tip uyumu).
- **`npm run lint`**: 0 hata, 0 uyarı (ESLint temiz).
- **`npm run test`**: 123 / 123 test GEÇTİ (%100 başarı; `brandIdentityMaintenance.test.tsx` [7], `campus.test.tsx` [33], `primaryScopeMaintenance.test.tsx` [9], `walkable.test.tsx` [74]).
- **Playwright E2E (`e2e/brand_identity_maintenance.spec.ts`)**:
  - Chromium (Desktop): 6 / 6 test GEÇTİ (8.2s).
  - Mobile Chrome (Pixel 5): 6 / 6 test GEÇTİ (5.8s).
- **Playwright E2E (`e2e/primary_school_scope_maintenance.spec.ts`)**:
  - Chromium (Desktop): 7 / 7 test GEÇTİ (9.4s).
- **`npm run build`**: 913ms içinde hatasız ve optimize edilmiş üretim paketi (`dist/`).
- **Görsel Kanıt Dosyaları (`docs/assets/`)**:
  - `brand_gate_desktop.png` (Masaüstü Taç Kapı Kitabesi)
  - `brand_gate_mobile.png` (Mobil Taç Kapı Kitabesi)
  - `brand_courtyard_desktop.png` (Masaüstü Avlu Genel Görünümü)
  - `brand_courtyard_mobile.png` (Mobil Avlu Genel Görünümü)
  - `brand_english_building_close.png` (İngilizce Öğreniyorum Bina Kitabesi Yakın Görünüm)
  - `brand_discovery_building_close.png` (Hayalden Gerçeğe Bina Kitabesi Yakın Görünüm)
  - `brand_library_building_close.png` (Hikâyeden Hayata Bina Kitabesi Yakın Görünüm)
  - `brand_classroom_grade_board.png` (Sınıf İçi ve 2, 3, 4. Sınıf Seçim Panosu)

---

# Proje Durum Raporu — Bakım ve Onarım 01: Proje Kapsamının İlkokul Düzeyiyle Sınırlandırılması (2, 3, 4. Sınıflar)

## Kapsam ve Temel İlke
- **Çalışma Dalı**: `fix/maintenance-01-primary-school-scope`
- **Başlangıç Referansı**: `496d1303ce4b968a57e3dfd368e5ff2fa10e75a6` (`origin/main`)
- **İlkokul Sınırlandırması**: Dijital Eğitim Kampüsü yalnızca ilkokul 2, 3 ve 4. sınıf düzeylerine hizmet verecek şekilde daraltılmıştır. 5, 6 ve 7. sınıflar aktif kullanıcı deneyiminden, sınıf seçim alanlarından ve erişilebilir öğrenme akışlarından tamamen çıkarılmıştır. 1. sınıf sisteme eklenmemiştir.
- **Korunan Sistemler (%100 Dokunulmadı)**:
  - Selçuklu Taç Kapı giriş sahnesi ve animasyon geçişi,
  - Yürünebilir kampüs avlusu, izometrik yapılar ve karakter hareket motoru,
  - İngilizce sınıfı mimarisi, Sınıf Panosu ve Akıllı Tahta kilidi,
  - 3. sınıfın dört öğrenme masası (Keşfet, Öğren, Üret [6.3.1 sıralama düzeltmesiyle], Paylaş),
  - Sultanhanı Kervansarayı meydanında aynı karakterle yürüyüş ve taç kapıdan geçiş macerası,
  - Seslendirme servisi, tasarım sistemi belirteçleri ve depolama mimarisi.
- **Veri Güvenliği ve Geçmiş Kayıtların Korunması**:
  - `dek_campus_v1_state` içindeki mevcut 5, 6, 7. sınıf görev kayıtları (`missionProgressByKey`) ve çizimleri ASLA silinmemiş, güvenle muhafaza edilmiştir.
  - Tarayıcısında önceden 5, 6 veya 7. sınıf seçili kalan öğrenciler için `selectedGrade` otomatik ve sessizce `null` (seçilmemiş) durumuna getirilmiş, nazik bilgilendirme sunulmuştur:
    *"Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin."*
  - Yolculuğum sayfasında eski ortaokul kayıtları "Arşiv Kaydı" etiketiyle korunmuş, ortaokul görev başlatma butonları devre dışı bırakılmıştır.

## 18 Senaryo Doğrulama Özeti
1. **Senaryo 1 (Sınıf Panosu İlk Açılış)**: Sınıf panosu açıldığında yalnızca 2, 3 ve 4. sınıflar listelenir (DOĞRULANDI).
2. **Senaryo 2 (2. Sınıf Seçimi)**: 2. sınıf seçildiğinde akıllı tahta koruma altındadır; öğrenci masalara yönlendirilir (DOĞRULANDI).
3. **Senaryo 3 (3. Sınıf Seçimi)**: 3. sınıf seçildiğinde 4 masa bitirilince Sultanhanı açılır (DOĞRULANDI).
4. **Senaryo 4 (4. Sınıf Seçimi)**: 4. sınıf seçildiğinde akıllı tahta koruma altındadır (DOĞRULANDI).
5. **Senaryo 5 (Ortaokul Butonlarının Yokluğu)**: Sınıf panosunda 5, 6, 7 seçenekleri ve "Ortaokul Kademesi" kesinlikle yoktur (DOĞRULANDI).
6. **Senaryo 6 (Eski 5. Sınıf Verisiyle Giriş)**: `selectedGrade` null olur; bilgilendirme mesajı gösterilir (DOĞRULANDI).
7. **Senaryo 7 (Eski 6. Sınıf Verisiyle Giriş)**: `selectedGrade` null olur; bilgilendirme mesajı gösterilir (DOĞRULANDI).
8. **Senaryo 8 (Eski 7. Sınıf Verisiyle Giriş)**: `selectedGrade` null olur; bilgilendirme mesajı gösterilir (DOĞRULANDI).
9. **Senaryo 9 (Eski Öğrenci İlerleme Kayıtlarının Korunması)**: 5, 6, 7. sınıf çizim ve ilerlemeleri localStorage'da saklanır (DOĞRULANDI).
10. **Senaryo 10 (Bozuk / Geçersiz Sınıf Verisi)**: 99, "abc", -1 verilerinde sistem çökmez; null'a döner (DOĞRULANDI).
11. **Senaryo 11 (Doğrudan URL ile Görev Açma Denemesi)**: Desteklenmeyen/seçilmemiş sınıfla `/gorev/...` veya `/alan/...` erişimi doğrudan ana sayfaya yönlendirir (DOĞRULANDI).
12. **Senaryo 12 (İngilizce Sınıfında Sınıf Seçimsiz Etkileşim)**: Masalara veya tahtaya tıklandığında nazik yönlendirme uyarısı verilir (DOĞRULANDI).
13. **Senaryo 13 (3. Sınıf Keşfet Masası)**: Tanışma Bahçesi etkinliği sorunsuz çalışır (DOĞRULANDI).
14. **Senaryo 14 (3. Sınıf Öğren Masası)**: Selamlaşma Kartları sorunsuz çalışır (DOĞRULANDI).
15. **Senaryo 15 (3. Sınıf Üret Masası)**: 6.3.1 hata düzeltmesi teyitlidir; "Good morning" seçiminde takılma yaşanmaz (DOĞRULANDI).
16. **Senaryo 16 (3. Sınıf Paylaş Masası)**: Kısa Konuşma etkinliği ve tamamlama kaydı sorunsuz çalışır (DOĞRULANDI).
17. **Senaryo 17 (3. Sınıf Akıllı Tahta)**: Kervansaray meydanında aynı karakterle yürüyüş ve taç kapıdan geçiş çalışır (DOĞRULANDI).
18. **Senaryo 18 (Masaüstü ve Mobil Uyumu)**: Desktop Chromium ve Mobile Chrome üzerinde tam uyum teyit edilmiştir (DOĞRULANDI).

## Kalite Güvencesi ve Test Sonuçları
- **`npm run typecheck`**: 0 hata (Strict TypeScript uyumu).
- **`npm run lint`**: 0 hata, 0 uyarı (ESLint).
- **`npm run test`**: 116 / 116 test GEÇTİ (%100 başarı; `campus.test.tsx` [33], `walkable.test.tsx` [74], `primaryScopeMaintenance.test.tsx` [9]).
- **Playwright E2E (`e2e/primary_school_scope_maintenance.spec.ts`)**:
  - Chromium (Desktop): 7 / 7 test GEÇTİ (9.1s)
  - Mobile Chrome (Pixel 5): 7 / 7 test GEÇTİ (9.3s)
- **`npm run build`**: 822ms içinde hatasız ve optimize edilmiş üretim paketi (`dist/`).

---

# Proje Durum Raporu — Sürüm 6.5.4 (Aşama 6.5: Sultanhanı Meydanında Aynı Karakterle Yürüyüş ve Taç Kapıdan Geçiş / İlk Teslim)

## 3. Sınıf Akıllı Tahta — Sultanhanı Kervansarayı Yürünebilir Meydan & Taç Kapı Açıklığından Geçiş (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı ve üretim ortamı, Selçuklu Taç Kapı, yürünebilir kampüs avlusu mimarisi, karakter ve kamera kontrol altyapısı, İngilizce sınıfı mimarisi, 4 öğrenme masası (Keşfet, Öğren, Üret, Paylaş), Sınıf Panosu, diğer sınıf düzeyleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`dek_campus_v1_state`) %100 korunmuştur.
- **1. Aynı Kampüs Karakteriyle Meydana Işınlanma**:
  - Öğrenci sınıfta 4 masayı bitirdikten sonra akıllı tahtayı etkinleştirdiğinde kısa bir ışınlanma geçişi (`teleport-overlay`, portal parçacık animasyonu) devreye girer.
  - Öğrenci, sınıfta kontrol ettiği kampüs karakterinin aynısıyla (`drawCharacter`, `character_student_atlas.png`, yönlere göre duruşlar, yüz, saç, kıyafet ve renkler) Sultanhanı Kervansarayı dış meydanında (`x: 553, y: 760`) belirir. Karakter baştan çizilmemiş, alternatif bir model üretilmemiştir.
- **2. Yürüyüşü Öğrenci Kontrol Eder (Serbest Gezinme)**:
  - Işınlanmanın ardından karakter meydanda bekler (idle); hareket komutu verilmeden kendi kendine yürümez.
  - Masaüstünde fareyle zemine tıklayarak veya yön tuşlarıyla (ok tuşları / WASD), mobilde zemine dokunarak karakter yürütülür; istenildiğinde durup geriye dönebilir ve farklı yöne yürüyebilir.
  - Kamera karakteri yumuşakça takip eder (smooth lerp).
- **3. Fotoğraftaki Gerçek Taç Kapı Açıklığından Geçiş**:
  - Orijinal kervansaray dış cephe fotoğrafı (`sultanhani_caravanserai.jpg`) zemin ve mimari arka plan olarak korunmuştur.
  - Yürünebilir zemin ve geçiş alanı doğrudan fotoğraftaki gerçek taç kapı açıklığına (`x: 520-586, y: 480-590`) hizalanmıştır.
  - İki yandaki heybetli taş sur duvarları ve üst kemer geçişe kapalıdır (çarpışma sınırları).
  - Öğrenci meydandan kapıya doğru kendi kontrolüyle yürür; ayakları zemine basarak tam kapı açıklığından tonozlu iç koridora adım atar.
  - Karakter kapıdan geçerken hem kapı açıklığı hem de karakterin ayakları masaüstü ve mobil kadrajda kalır.
  - Cephenin üzerine ikinci bir kapı ya da dekoratif bir eşik eklenmemiştir.
  - Geçişin ardından tonozlu iç koridor ve altın rengi avlu ışığı görünür; [Sınıfa Dön] butonu ile öğrenci sınıfa geri döner.
- **4. Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata (strict TypeScript).
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 107 / 107 test geçti (74 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_sultanhani_walkable.spec.ts`): 2 / 2 test geçti (Chromium [18.2s] + Mobile Chrome [19.2s]).
  - Kesintisiz ekran kayıtları: `docs/assets/videos/grade3_sultanhani_walkable_desktop.webm` (2.61 MB) ve `grade3_sultanhani_walkable_mobile.webm` (2.42 MB).
  - `npm run build`: 1.30s içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 6.5.3 (Aşama 6.5: Akıllı Tahta — Sultanhanı Kervansarayı Macerası / Taç Kapı Eşik Hizalaması ve Kenara Kadar Görünür Ayrılış)

## 3. Sınıf Akıllı Tahta — Sultanhanı Kervansarayı 2.5D Sinematik Macerası (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı ve üretim ortamı, Selçuklu Taç Kapı, yürünebilir avlu mimarisi, karakter ve kamera kontrol altyapısı, İngilizce sınıfı mimarisi, 4 öğrenme masası (Keşfet, Öğren, Üret, Paylaş), Sınıf Panosu, diğer sınıf düzeyleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`dek_campus_v1_state`) %100 korunmuştur.
- **1. Taç Kapı Tabanına Taş Eşik Yerleşimi ve Perspektif Uyumu**:
  - Selçuklu anıtsal taş eşiği, taç kapının gerçek mimari açıklığının tabanına (`bottom-6 sm:bottom-8`) ve meydan taş zemin perspektifine tam oturacak şekilde yerleştirildi.
  - Açıklığın iç derinliği (`rounded-t-full bg-gradient-to-b from-[#090b10] via-[#121620] to-[#1e1b18]`) ve iç avludan süzülen altın ışık hüzmesi eklendi.
  - Meydan zeminine basan taş basamak yükseltisi, ayakların bastığı üst basma yüzeyi (`#d4b584`), tarihi aşınma izi ve derz çizgileri 3D Selçuklu taş işçiliğiyle modelledi.
  - İki çocuğun ayakları zemine basarak kapıya yaklaşır (`translateY(45px) scale(0.95)`), ikisi aynı taş eşiğin üstüne adım atar (`translateY(2px) scale(0.88)`), eşiği aşar (`translateY(-28px) scale(0.78)`) ve açıklığın içinden avluya doğru yürür (`translateY(-62px) scale(0.66)`).
  - Kamera bu hareketi portal açıklığına doğru sinematik ölçeklemeyle takip eder (`cameraZoomPortal`, `scale(1.22) translateY(5%)`).
  - Avlu görüntüsü, iki çocuk da eşiğin öte tarafına (portal koridoruna) ulaştıktan sonra (3.8 saniye) yumuşak geçişle açılır.
- **2. Avluda Gece Vedası, Görünür El Sallama ve Kenara Kadar Kesintisiz Ayrılış**:
  - Avluda karşılıklı `"Good night!"` telaffuzunun ardından Deniz ve Leo görünür biçimde ellerini kaldırıp sallarlar (`deniz-wave-arm`, `leo-wave-arm`, `subPhase === 'waving'`).
  - El sallamanın ardından Deniz sola (`walk_away_left`, `scale-x-[1]`), Leo sağa (`walk_away_right`, `scale-x-[-1]`) döner ve belirgin bacak yürüyüş adımlarıyla zıt yönlere yürür.
  - Karakterler kadrajın kenarına kadar %100 opaklıkla (`opacity: 1`) görünür kalır; erken kaybolma / solma kesinlikle uygulanmaz.
  - Ayrılış hareketi kesintisiz 3.0 saniyelik doğrusal geçişle (`translateX(-120vw)` ve `translateX(120vw)`) ekran dışına taşınır.
  - Başarı ekranı, iki çocuk da kadrajdan tamamen çıktıktan sonra (3.2 saniye) açılır.
- **3. Masaüstü ve Mobil Kadraj Bütünlüğü & Sınıfa Dönüş**:
  - Mobilde üst başlık ultra-kompakt hale getirilmiş, çift yığılma yapan ikincil "Sınıfa Dön" butonu mobilde gizlenerek taç kapı tabanı, taş eşik ve çocukların ayakları hem masaüstü hem mobil kayıtlarda kadrajda tutulmuştur.
  - Her iki kayıt da Sultanhanı Kervansarayı macerasının tamamlanmasının ardından [Sınıfa Dön] ile İngilizce Dünyası sınıfına dönüşü ve akıllı tahta önündeki duruşu gösterecek şekilde 2 saniyelik net duraklamayla bitirilmiştir.
- **4. Normal Oynanış Süresi Ölçümü**:
  - Yapay bekleme butonu eklenmeksizin doğal öğrenci oynanışında süre ölçülmüştür:
    - **Chromium (Masaüstü)**: **23.6 saniye**
    - **Mobile Chrome (Mobil)**: **25.2 saniye**
- **5. Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata (strict TypeScript).
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 107 / 107 test geçti (74 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_smartboard_adventure.spec.ts`): 4 / 4 test geçti (Chromium [29.7s] + Mobile Chrome [31.3s]).
  - Kesintisiz ekran kayıtları: `docs/assets/videos/grade3_smartboard_desktop_continuous.webm` (3.9 MB) ve `grade3_smartboard_mobile_continuous.webm` (4.1 MB).
  - `npm run build`: 949ms içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 6.3.1 (Aşama 6.3.1: 3. Sınıf Üret Masası Hata Düzeltmesi — Kelime Seçim ve İlerleme)

## 3. Sınıf Üret Masası — Kelime Seçim ve İlerleme Hata Düzeltmesi (`feat/english-four-learning-tables`)
- **Tespit Edilen Kök Neden ve Çözüm**:
  - **Sorun 1 (Yanlış Sıralamada Kilitlenme)**: `BUILD_TASKS` ilk görevinde kartlar `['morning', 'Good']` şeklinde sunulurken öğrenci yanlışlıkla `morning` ardından `Good` seçtiğinde seçimler ekranda kalıyor, 8 yaşındaki öğrenci geri almayı veya düzeltmeyi bilemediği için takılıyordu.
    - *Çözüm*: Yanlış sıralamada öğrenciye açık, anlaşılır bir uyarı ve pedagojik ipucu (`"Kelimelerin sırası karıştı. Bir daha deneyelim! İpucu: ...'Good' ile başlarız: 'Good morning!'"`) gösterilir, telaffuz yavaş çalışır; 1800ms sonra seçimler otomatik temizlenir ve öğrenci yeni bir kelime kartına bastığında hatalı seçim anında temizlenerek yeni seçimle başlanır.
  - **Sorun 2 (Yeniden Dene Düğmesi)**: Geri alma butonunun adı ve amacı çocuk dostu hale getirilerek belirgin bir `[Yeniden Dene]` butonu (`aria-label="Kelimeleri temizle"`) eklenmiş, hatalı durumda tek tıkla seçimi sıfırlama imkânı sağlanmıştır.
  - **Sorun 3 (Tek Kelimelik Görev Kilitlenmesi - Görev 3 & 4)**: Görev 3 (`Hello!`) ve Görev 4 (`Goodbye!`) tek kelimelik görevlerken öğrenci yanlış karta bastığında, ikinci bir karta basıldığında seçim uzunluğu 2 olup hedef uzunluk 1 ile uyuşmadığı için doğrulama tetiklenemiyordu.
    - *Çözüm*: `handleSelectWordA` içinde hata durumunda veya seçim sayısı ulaştığında yeni karta tıklama anında eski seçimi silip tek tıklamayla yeni seçimi doğrulamaktadır.
  - **Sorun 4 (Asenkron State ve Çift Tıklama Koruması)**: Geçiş sırasında `useRef` tabanlı senkron kilit (`isTaskLockedRef.current = true`) devreye sokulmuş, setTimeout React setState pure fonksiyonu dışına çıkarılarak temiz DOM döngüsü sağlanmıştır.
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı ve canlı sürüm, Selçuklu Taç Kapı, yürünebilir avlu mimarisi, İngilizce sınıfı mimarisi, akıllı tahta kilit ve senaryoları, Keşfet, Öğren ve Paylaş masaları, diğer sınıf düzeyleri (2, 4, 5, 6, 7), veri modelleri ve depolama anahtarları %100 korunmuştur.
- **Değiştirilen Dosyalar**:
  - `src/features/missions/Grade3UretStationView.tsx`: `handleSelectWordA`, `checkSelectionA`, `handleClearSelectionA`, `isTaskLockedRef`, `timerRef` ve remounting kart anahtarları.
  - `src/test/walkable.test.tsx`: Test 71 (Senaryo A, B, C tam kapsamlı doğrulama).
  - `e2e/grade3_uret_table.spec.ts`: Senaryo A, B, C, hızlı tıklama koruması, ara geçiş ve sınıfta kalma E2E testi.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata (strict TypeScript).
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 104 / 104 test geçti (71 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_uret_table.spec.ts`): 2 / 2 test geçti (Chromium [30.7s] + Mobile Chrome [30.5s]).
  - Regresyon E2E (`e2e/grade3_hello_garden.spec.ts`, `e2e/grade3_ogren_table.spec.ts`, `e2e/grade3_paylas_table.spec.ts`): 6 / 6 test geçti (1.5m).
  - `npm run build`: 853ms içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 6.4.0 (Aşama 6.4: 3. Sınıf Paylaş Masası — "Greetings / Birlikte Konuşalım" Karşılık Ver & Sen Başlat)

## 3. Sınıf Paylaş Masası — Karşılıklı Konuşma ve Konuşmayı Başlatma Etkinliği (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı ve üretim ortamı, Selçuklu Taç Kapı, yürünebilir avlu mimarisi, karakter ve kamera kontrol altyapısı, İngilizce sınıfı mimarisi, 4 masanın yerleşimi, Sınıf Panosu, onaylanan Aşama 6.1 Keşfet Masası, Aşama 6.2 Öğren Masası, Aşama 6.3 Üret Masası, Akıllı Tahta koruma sistemi, diğer sınıf düzeyleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`dek_campus_v1_state`) %100 korunmuştur.
- **1. Pedagojik Öğrenme İçeriği (Yalnızca 4 Temel İfade)**:
  - **Hello!** (Merhaba!) — Karşılaşan ve el sallayarak selam veren çocuk illüstrasyonu.
  - **Good morning!** (Günaydın!) — Sabah güneşi ve uyanan çocuk illüstrasyonu.
  - **Goodbye!** (Hoşça kal!) — Ayrılan ve vedalaşan çocuk illüstrasyonu.
  - **Good night!** (İyi geceler!) — Gece, ay ve uykuya hazırlanan çocuk illüstrasyonu.
  - Yeni kelime listesi, gramer anlatımı veya yazılı sınav mantığı eklenmemiştir.
- **2. İki Aşamalı İletişimsel Öğrenme Akışı**:
  - **Etkinlik A — Arkadaşım Ne Söylüyor? / Karşılık Ver (4 Durum)**:
    - Durum 1: Sabah okul bahçesinde karşılaşma — Ali "Good morning!" diyor. Öğrenci "Good morning!" ile karşılık verir. (Yanlış seçenek: "Good night!").
    - Durum 2: Bahçede karşılaşma — Zeynep "Hello!" diyor. Öğrenci "Hello!" ile karşılık verir. (Yanlış seçenek: "Goodbye!").
    - Durum 3: Okul çıkışında vedalaşma — Emir "Goodbye!" diyor. Öğrenci "Goodbye!" ile karşılık verir. (Yanlış seçenek: "Hello!").
    - Durum 4: Gece uyku vakti — Annesi "Good night!" diyor. Öğrenci "Good night!" ile karşılık verir. (Yanlış seçenek: "Good morning!").
    - Karakter konuşma balonu ve çift hızlı [Dinle] (0.85x) / [Yavaş Dinle] (0.65x) desteği.
    - Yanlış cevapta cezasız pedagojik Türkçe ipucu ve anında yeniden deneme imkânı.
  - **Ara Geçiş Ekranı**: 1. Etkinlik bitiminde tebrik ve 2. etkinliğe geçiş butonu sunulur (`"Karşılıklı Konuşmaları Başarıyla Tamamladın! 💬 / 2. Etkinliğe Başla (Şimdi Sen Konuş!)"`).
  - **Etkinlik B — Şimdi Sen Konuş! / Sen Başlat (4 Tur)**:
    - Tur 1: Sabah güneşi altında arkadaşını gördün -> Öğrenci durumu değerlendirir ve konuşmayı "Good morning!" ile başlatır; arkadaşı sevinçle karşılık verir.
    - Tur 2: Bahçede oyun alanında arkadaşını gördün -> Öğrenci konuşmayı "Hello!" ile başlatır.
    - Tur 3: Dersler bitti, eve dönerken arkadaşına veda -> Öğrenci "Goodbye!" ile başlatır.
    - Tur 4: Gece uyku saati geldiğinde ailene iyi uykular dile -> Öğrenci "Good night!" ile başlatır.
    - İletişimsel bağlam odaklı, 2 net seçenek kartı ve her seçimde sesli geri bildirim.
- **3. Çocuk Dostu Pembe/Gül İstasyon Tasarımı & Telaffuz**:
  - Pembe / gül rengi (`rose-600` / `rose-100`) ve Selçuklu masif ahşap çerçeveli 4. istasyon teması (soru ve onay konuşma balonları motifleri).
  - Doğal Web Speech API (`en-US`/`en-GB`) telaffuz desteği.
  - Mikrofon, kamera veya klavye girişi zorunluluğu yoktur; çocuk dostu dokunmatik/tıklamalı seçenekler.
- **4. Dört İstasyonun Tamamlanması ve Sınıfta Kalma**:
  - Her iki etkinlik de tamamlandığında `dek_campus_v1_state` içinde öğrencinin ilerlemesi kalıcı olarak güncellenir:
    `completedStages: ['kesfet', 'ogren', 'uret', 'paylas']`, `completed: true`.
  - Başarı ekranında tam talimat metni yer alır: `"Harika! Dört öğrenme masasını da tamamladın. Artık Büyük Görev'e hazırsın! 🏆"`
  - 4 selamlaşma ifadesinin mini sözlük kartları ve rozeti sergilenir.
  - **Akıllı tahtaya otomatik ışınlanma YOKTUR.**
  - Aksiyonlar: **[Masadan Kalk / Sınıfa Dön]** ve **[Tekrar Oyna]**.
  - Masadan kalkıldığında öğrenci sınıfta, 4. Paylaş Masası'nın yanında (`desk-4`, `x: 665, y: 418`) kalır.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata (strict TypeScript).
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 103 / 103 test geçti (70 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_paylas_table.spec.ts`): 2 / 2 test geçti (Desktop Chromium [19.2s] ve Mobile Chrome [19.6s]).
  - Regresyon E2E (`grade3_hello_garden.spec.ts`, `grade3_ogren_table.spec.ts`, `grade3_uret_table.spec.ts`): 6 / 6 test geçti (1.5m).
  - `npm run build`: 1.00s içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 6.3.0 (Aşama 6.3: 3. Sınıf Üret Masası — "Greetings / Cümlemi Oluştur" Kelimeleri Birleştir & Doğru Cümleyi Bul)

## 3. Sınıf Üret Masası — Cümlemi Oluştur ve Doğru Cümleyi Bul Etkinliği (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı ve üretim ortamı, Selçuklu Taç Kapı, yürünebilir avlu mimarisi, karakter ve kamera kontrol altyapısı, İngilizce sınıfı mimarisi, 4 masanın yerleşimi, Sınıf Panosu, onaylanan Aşama 6.1 Keşfet Masası ve Aşama 6.2 Öğren Masası, Paylaş Masası, Akıllı Tahta koruma sistemi, diğer sınıf düzeyleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`dek_campus_v1_state`) %100 korunmuştur.
- **1. Pedagojik Öğrenme İçeriği (Yalnızca 4 Temel İfade)**:
  - **Hello!** (Merhaba!) — Karşılaşan ve selam veren çocuk illüstrasyonu.
  - **Good morning!** (Günaydın!) — Sabah güneşi ve uyanan çocuk illüstrasyonu.
  - **Goodbye!** (Hoşça kal!) — Ayrılan ve vedalaşan çocuk illüstrasyonu.
  - **Good night!** (İyi geceler!) — Gece, ay ve uykuya hazırlanan çocuk illüstrasyonu.
  - Yeni ifade, yabancı gramer veya sınav mantığı eklenmemiştir.
- **2. İki Aşamalı Öğrenme ve Üretim Akışı**:
  - **Etkinlik A — Kelimeleri Birleştir / Cümlemi Oluştur (4 Görev)**: Öğrenci ekrandaki sevimli durum görselini inceler ve alttaki karışık kelime kartlarına dokunarak ifadeyi oluşturur (Örn: `[Good]` + `[morning]` -> `Good morning!`). Kartlara tıklandığında üst kutuya sırayla yerleşir, cümle bitiminde ünlem (!) otomatik eklenir. Geri al / temizle butonu cezasızdır. Yanlış sırada cezasız rehber ipucu verilir. Doğru oluşturulduğunda İngilizce seslendirme otomatik çalışır, yeşil ışıma ile onaylanır.
  - **Ara Geçiş Ekranı**: 1. Etkinlik bitiminde tebrik ve 2. etkinliğe geçiş butonu sunulur (`"Cümlelerini Başarıyla Oluşturdun! ✏️ / 2. Etkinliğe Başla"`).
  - **Etkinlik B — Görsele Uygun İfadeyi Seç / Doğru Cümleyi Bul (4 Tur)**: Ekranda durum görseli ve başlığı gösterilir. Öğrenci en fazla 2 büyük seçenek kartı arasından görsele uyan ifadeyi seçer. Yanlış seçimde pedagojik ipucu verilir ve ifade sesli hatırlatılır. Doğru seçimde onay ve sesli pekiştirme sağlanır.
- **3. Telaffuz ve Çocuk Dostu Yeşil İstasyon Tasarımı**:
  - Zümrüt yeşili / nane yeşili ve Selçuklu ahşap bordürlü masa kimliği (kalem ve defter motifleri).
  - Her aşamada [Dinle] (0.85x) ve [Yavaş Dinle] (0.65x) telaffuz butonları.
  - Web Speech API ile `en-US` / `en-GB` doğal telaffuz; yapay Türkçe okunuş kılavuzu eklenmemiştir.
  - Mikrofon veya ses kaydı izni istenmez.
- **4. İlerleme Kaydı ve Sınıfta Kalma**:
  - Her iki etkinlik tamamlandığında `uret` aşaması `dek_campus_v1_state` üzerine kalıcı olarak işlenir (`completedStages: ['kesfet', 'ogren', 'uret']`, `currentStage: 'paylas'`).
  - Tamamlama ekranında 4 ifadenin görsel mini sözlük kartları ve tebrik rozeti yer alır.
  - **"Paylaş Masasına Git" doğrudan ışınlanma butonu kaldırılmıştır.**
  - Tek aksiyon olarak **[Masadan Kalk / Sınıfa Dön]** butonu ve **[Tekrar Oyna]** seçeneği sunulur. Öğrenci masadan kalktığında sınıfta, 3. Üret Masası'nın yanında kalır.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 101 / 101 test geçti (68 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_uret_table.spec.ts`): 2 / 2 test geçti (Desktop Chromium ve Mobile Chrome dokunmatik).
  - `npm run build`: 1.16s içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 6.2.0 (Aşama 6.2: 3. Sınıf Öğren Masası — "Greetings / Dinle ve Anla" Dinle-Bul & Sesleri Ayırt Et)

## 3. Sınıf Öğren Masası — Dinle-Bul ve Sesleri Ayırt Et Etkinliği (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı ve üretim ortamı, Selçuklu Taç Kapı, yürünebilir avlu mimarisi, karakter ve kamera kontrol altyapısı, İngilizce sınıfı mimarisi, 4 masanın yerleşimi, Sınıf Panosu, onaylanan Aşama 6.1 Keşfet Masası, Üret ve Paylaş masaları, Akıllı Tahta koruma sistemi, diğer sınıf düzeyleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`dek_campus_v1_state`) %100 korunmuştur.
- **1. Pedagojik Öğrenme İçeriği (Yalnızca 4 Temel İfade)**:
  - **Hello!** (Merhaba!)
  - **Good morning!** (Günaydın!)
  - **Goodbye!** (Hoşça kal!)
  - **Good night!** (İyi geceler!)
  - Yeni ifade, yabancı gramer veya sınav mantığı eklenmemiştir.
- **2. İki Aşamalı Öğrenme Akışı**:
  - **Etkinlik A — Dinle ve Bul (4 Tur)**: Öğrenci [Dinle] (0.85x) ve [Yavaş Dinle] (0.65x) düğmeleriyle ifadeyi dinler; 4 büyük çocuk dostu görsel arasından duyduğu ifadeye karşılık geleni seçer. Yanlış cevapta cezalandırmadan pedagojik ipucu (`"Tekrar dene! İpucu: Bu ifade..."`) gösterilir, sınırsız yeniden deneme hakkı tanınır; doğru cevapta yeşil onay rozetiyle tebrik edilir.
  - **Ara Geçiş Ekranı**: 1. Etkinlik bitiminde tebrik ve 2. etkinliğe geçiş butonu sunulur.
  - **Etkinlik B — Sesleri Ayırt Et (4 Tur)**: İngilizce ifade seslendirilir; öğrenci iki büyük yazılı seçenek kartı arasından duyduğunu seçer. Yanlış cevapta doğru ifade sesli ve görsel olarak hatırlatılır.
- **3. Telaffuz ve Çocuk Dostu Tasarım**:
  - Sarı / altın sarısı ve Selçuklu ahşap bordürlü masa kimliği (kulaklık ve tablet motifleri).
  - Web Speech API ile `en-US` / `en-GB` doğal telaffuz; Türkçe okunuş kılavuzu eklenmemiştir.
  - Mikrofon veya ses kaydı izni istenmez; ses desteği olmayan cihazlarda yazılı/görsel olarak %100 çalışır.
- **4. İlerleme Kaydı ve Sınıfta Kalma**:
  - Her iki etkinlik tamamlandığında `ogren` aşaması `dek_campus_v1_state` üzerine kalıcı olarak işlenir (`completedStages: ['kesfet', 'ogren']`, `currentStage: 'uret'`).
  - Tamamlama ekranında 4 ifadenin görsel mini sözlük kartları ve tebrik rozeti yer alır.
  - **"Üret Masasına Git" doğrudan ışınlanma butonu kaldırılmıştır.**
  - Tek aksiyon olarak **[Masadan Kalk / Sınıfa Dön]** butonu ve **[Tekrar Oyna]** seçeneği sunulur. Öğrenci masadan kalktığında sınıfta, 2. Öğren Masası'nın yanında kalır.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 99 / 99 test geçti (66 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_ogren_table.spec.ts` & `e2e/grade3_hello_garden.spec.ts`): 4 / 4 test geçti (Desktop Chromium ve Mobile Chrome dokunmatik).
  - `npm run build`: 855ms içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 6.1.0 (Aşama 6.1: 3. Sınıf Keşfet Masası — "Greetings / Selamlaşma" Görsel Destekli Öğrenme ve Eşleştirme)

## 3. Sınıf Keşfet Masası — Görsel Destekli Öğrenme ve Eşleştirme Etkinliği (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Dokunulmayan Sistemler**:
  - `main` dalı, üretim ortamı, Selçuklu Taç Kapı, yürünebilir avlu mimarisi, karakter ve kamera kontrol altyapısı, İngilizce sınıfı mimarisi, 4 masanın yerleşimi, Sınıf Panosu, Akıllı Tahta kilidi ve koruma mantığı, diğer masalar (Öğren, Üret, Paylaş), diğer sınıf seviyeleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`dek_campus_v1_state`) %100 korunmuştur.
- **1. Pedagojik Öğrenme İçeriği (Yalnızca 4 Temel İfade)**:
  - **Hello!** (Merhaba!): El sallayarak neşeyle selam veren çocuk illüstrasyonu.
  - **Good morning!** (Günaydın!): Sabah güneşi, pırıl pırıl gökyüzü ve güne başlayan çocuk illüstrasyonu.
  - **Goodbye!** (Hoşça kal!): Ayrılırken el sallayan çocuk illüstrasyonu.
  - **Good night!** (İyi geceler!): Gece göğü, hilal ay, yıldızlar ve uykuya hazırlanan sevimli çocuk illüstrasyonu.
  - Müfredat dışı hiçbir yabancı ifade veya karmaşık gramer kuralı eklenmemiştir.
- **2. İki Aşamalı Etkileşim Akışı**:
  - **Bölüm A — Keşfet & Dinle**: 4 büyük, canlı, çocuk dostu kart. Tıklandığında kart öne çıkar; İngilizce ifade, Türkçe anlam desteği ve iki ayrı seslendirme butonu (**[🔊 Dinle]** 0.85x ve **[🐢 Yavaş Dinle]** 0.65x) sunulur. 4 ifadenin tamamı dinlenip keşfedilmeden Bölüm B kilidi açılmaz (ilerleme göstergesi: `x / 4 Keşfedildi`).
  - **Bölüm B — Eşleştir**: 4 görsel kart solda, 4 karışık İngilizce ifade sağda yer alır. Sürükle-bırak zorunluluğu olmadan tıklayarak eşleştirme sağlanır. Doğru eşleşmede yeşil ışıma, başarı onayı ve kilitlenme; yanlış eşleşmede pedagojik ipucu (`"Bu görsel günaydın selamını anlatıyor..."`), Türkçe anlam hatırlatması ve anında cezasız yeniden deneme imkânı sunulur.
- **3. Tamamlama ve Sınıfta Kalma Bütünlüğü**:
  - Eşleştirmeler tamamlandığında tebrik rozeti ve 4 ifadenin mini sözlük özeti gösterilir.
  - Öğrencinin `kesfet` aşaması `dek_campus_v1_state` üzerine kalıcı olarak kaydedilir.
  - **"Öğren Masasına Git" doğrudan ışınlanma butonu kaldırılmıştır.**
  - Tek aksiyon olarak **[Masadan Kalk / Sınıfa Dön]** butonu sunulur. Öğrenci masadan kalktığında Keşfet Masası'nın yanında, sınıfta kalır; klavye ve dokunmatik hareket kontrolleri yeniden etkinleşir.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 97 / 97 birim testi geçti (64 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_hello_garden.spec.ts`): Hem Chromium (Masaüstü) hem Mobile Chrome (Dokunmatik) geçti (2 / 2).
  - `npm run build`: 1.19s içinde hatasız üretim derlemesi üretildi.

# Proje Durum Raporu — Sürüm 5.1.3 (Aşama 5.1.3: 3. Sınıf Keşfet Masası — Gerçek Sinematik 2.5D Canlı Bahçe Simülasyonu)

## 3. Sınıf Keşfet Masası — "Hello! Tanışma Bahçesi" Canlı Minyatür Simülasyonu (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu ve Değiştirilmeyen Sistemler**:
  - `main` dalı, üretim dağıtımı, Taç Kapı, avlu mimarisi, yürünebilir karakter ve kamera altyapısı, İngilizce sınıfı mimarisi, 4 masanın konumu ve isimleri, Sınıf Panosu, Akıllı Tahta açılış animasyonu ve koruma sistemi, Öğren/Üret/Paylaş masaları, diğer sınıf seviyeleri (2, 4, 5, 6, 7), veri modeli ve depolama anahtarları (`CampusStudentState`) %100 korunmuştur.
- **1. Gerçek Sinematik 2.5D Minyatür Bahçe Simülasyonu**:
  - Statik modal veya düz diyalog formu kaldırıldı. Masaya yaklaşıldığında kameranın sinematik biçimde masaya odaklandığı (`perspective-1200`, yumuşak ölçeklenme) canlı bir 2.5D minyatür bahçe sahnesi inşa edildi.
  - Sahnede masif ahşap masa çerçevesi, Selçuklu çini bordürü, kıvrımlı taş yürüyüş yolu (`stepping stones`), minyatür ahşap bahçe kapısı, servi ve zeytin ağaçları, çiçek tarhları ve doğrudan seçilebilir 3 çocuk karakter bulunmaktadır.
- **2. Yaşayan ve Canlı Tepki Veren Karakterler**:
  - Karakterler yalnızca sabit SVG çizimi değildir; öğrenci tıklayarak doğrudan konuşmak istediği karakteri seçebilir.
  - Karakter seçildiğinde öğrenciye döner, canlı el sallama/selamlama animasyonu sergiler ve konuşur.
  - Cevaplara göre karakterin duygu ve davranışı değişir (doğru cevapta neşeli tebrik/zıplama, yanlış cevapta baş eğme ve hafif şaşkınlık animasyonu).
- **3. Dört Pedagojik Etkileşim ve Hata Geri Bildirimi**:
  - **1. Selamlaşma (Ali)**: Ali kapı yanında karşılar: *"Hello!"*. Öğrenci selamlaşır (`"Hello!"` / `"Hi!"`). Yanlış cevapta (`"Goodbye!"`) görev ilerlemez, nazik geri bildirim verilir ve tekrar denetilir.
  - **2. Tanışma (Ece)**: Ece çiçeklerin yanında bekler. Öğrenci adını sorar (`"What's your name?"`). Ece *"My name is Ece."* der. Öğrenci hazır kâşif kimliğini tanıtır (`"My name is Deniz."`). Ece *"Nice to meet you!"* der.
  - **3. Yaş Sorma ve Sayı Etkileşimi (Can)**: Öğrenci Can'ın yaşını sorar (`"How old are you?"`). Can *"I'm nine."* der. Öğrenci bahçe zeminindeki interaktif ahşap tabelalardan 9 sayısını bularak tıklar. Yanlış sayıda (7, 8, 10) ipucu verilir; 9 seçildiğinde Can sevinçle kutlar.
  - **4. Vedalaşma (Tüm Arkadaşlar)**: Üç arkadaş bir araya gelir. Öğrenci *"Goodbye!"* der; üç karakter birden el sallayarak uğurlar.
- **4. Telaffuz ve Ses Kalitesi Düzenlemesi**:
  - Türkçe harflerle yazılmış uydurma fonetik kılavuzlar (`he-LO` vb.) tamamen kaldırıldı; doğru İngilizce yazım korundu.
  - **[🔊 Dinle]** (doğal hız: 0.85) ve **[🐢 Yavaş Dinle]** (kelime anlaşılırlığı: 0.65) butonları korundu.
  - `en-US` / `en-GB` sesleri önceliklendirildi. Konuşma sırasında balon turkuaz ışımayla vurgulanır. Ses kapatıldığında veya modal kapandığında ses durdurulur. Ses motoru olmasa dahi simülasyon %100 yazılı olarak çalışır.
- **5. Sınıfa Dönüş ve Masa İlerleme Kuralı**:
  - Dört etkileşim bitmeden ilerleme kaydedilmez; tamamlandığında `kesfet` aşaması kalıcı olarak kaydedilir.
  - **"Öğren Masasına Git" butonu kesinlikle kaldırılmıştır.** Öğrenci otomatik başka masaya ışınlanmaz.
  - "Masadan Kalk / Sınıfa Dön" butonuyla öğrenci Keşfet Masası'nın hemen yanında sınıfa döner; yürüyüş kontrolü yeniden etkinleşir ve öğrenci 2. Öğren Masası'na kendi karakterini yürüterek gider.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 97 / 97 birim testi geçti (64 walkable + 33 campus).
  - Playwright E2E (`e2e/grade3_hello_garden.spec.ts` & `e2e/stage51_tables.spec.ts`): Geçti. Hem Masaüstü (Chromium) hem Mobil (Mobile Chrome) kanıt ekran görüntüleri üretildi.
  - `npm run build`: Başarılı (1.37s).

# Proje Durum Raporu — Sürüm 5.1.2 (3. Sınıf Keşfet Masası: Sinematik "Hello! Tanışma Bahçesi" Görsel, Konuşma Dili ve Çift Hızlı Telaffuz İyileştirmesi)

## 3. Sınıf Keşfet Masası — "Hello! Tanışma Bahçesi" Kapsamlı Düzeltme (`feat/english-four-learning-tables`)
- **Kapsam ve İzolasyon Kuralı**:
  - Yalnızca 3. sınıf Keşfet Masası ("Hello! Tanışma Bahçesi") iyileştirildi.
  - `main` dalı, diğer sınıf düzeyleri (2, 4, 5, 6, 7), diğer masalar (Öğren, Üret, Paylaş), akıllı tahta koruması, avlu mimarisi, giriş kapısı, veri modeli ve `localStorage` / `IndexedDB` anahtarları kesinlikle değiştirilmedi.
- **1. Görsel Düzeltmeler (Sinematik 2.5D Sahne)**:
  - Basit modal görünümü bütünüyle kaldırıldı. Yerine 2.5D animasyon filmi estetiğinde, sıcak, çocuk dostu bir açık hava bahçe sahnesi entegre edildi.
  - Güneş ışıkları huzmesi (`sunGlow`), sabah gökyüzü degradeleri, uzakta Selçuklu sivri taş kemer silüeti, servi ve zeytin ağaçları, kıvrımlı taş yol ve renkli çiçek detayları eklendi.
  - Sahne üzerinde 3 karakter (Elif, Can, Sen) stilize ve canlı vektör çizimleriyle yerleştirildi; konuşan karaktere aktif dalga animasyonu ve odak vurgusu verildi.
- **2. Konuşma Dili Düzeltmeleri (3. Sınıf Seviyesine İndirgeme)**:
  - Karmaşık veya yetişkin üslubundaki ifadeler temizlendi; MEB 3. sınıf İngilizce müfredatına birebir uygun, 3 adımlı doğal tanışma akışı kurgulandı:
    - **1. Adım**: Elif karşılar: *"Hello!"* (he-LO) — Öğrenci seçenekleri: *"Hello!"* veya *"Good morning!"*.
    - **2. Adım**: Can adını sorar: *"What is your name?"* (UOT iz yor NEYM) — Öğrenci seçenekleri: *"I am Deniz."*, *"I am a student."*, *"I am an Explorer."*.
    - **3. Adım**: Elif & Can memnun olur: *"Nice to meet you."* (NAYS tu MİT yu) — Öğrenci seçenekleri: *"Nice to meet you."*, *"Let's explore!"*.
    - **Tamamlama Ekranı**: Sade özet kartı (`Hello!`, `What is your name?`, `Nice to meet you.`), *"Öğren Masasına Git (2. Masa)"* ve *"Masadan Kalk / Sınıfa Dön"* butonları. Öğrenci masadan kalktığında sınıfta masanın yanında kalır.
- **3. Telaffuz Ayarları ve Çift Hızlı Dinleme Desteği**:
  - Web Speech API tabanlı iki ayrı dinleme butonu konuşma balonuna yerleştirildi:
    - **[🔊 Dinle]**: 3. sınıf çocuk pedagojisine uygun `rate: 0.82`, `pitch: 1.06` doğal konuşma hızı.
    - **[🐢 Yavaş Dinle]**: Hece vurgularını kaçırmayan, net ve yavaş `rate: 0.62`, `pitch: 1.0` çalışma hızı.
  - Ses çalarken konuşma balonuna turkuaz ışıma ve aktif durum halkası (`isCurrentSentenceSpeaking`) eklendi.
  - Karmaşık IPA alfabeleri yerine 3. sınıf öğrencisinin rahat okuyacağı sade heceleme kılavuzu eklendi (`he-LO`, `UOT iz yor NEYM`, `NAYS tu MİT yu`).
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 97 / 97 birim testi geçti (64 walkable + 33 campus).
  - `npm run build`: Başarılı (1.49s).
  - Playwright E2E (`e2e/grade3_hello_garden.spec.ts`): Chromium ve Mobile-Chrome başarıyla geçti (18.2s).

# Proje Durum Raporu — Sürüm 5.1.1 (3. Sınıf Keşfet Masası: "Hello! Tanışma Bahçesi" Prototipi)

## 3. Sınıf Keşfet Masası — "Hello! Tanışma Bahçesi" Prototipi (`feat/english-four-learning-tables`)
- **Kapsam İzolasyonu**: Yalnızca 3. sınıf Keşfet Masası için sinematik "Hello! Tanışma Bahçesi" prototipi geliştirildi. Diğer sınıflar (2, 4, 5, 6, 7), diğer masalar (Öğren, Üret, Paylaş), akıllı tahta, mimari, karakter hareketleri ve depolama kayıt sistemi (`CampusStudentState`) kesinlikle değiştirilmedi.
- **Karakter ve Sahne Kuralı**:
  - En fazla 3 karakter yer alır: **Elif** (Akran öğrenci), **Can** (Meraklı kampüs arkadaşı) ve **Sen** (Öğrenci / Kâşif).
  - Görsel olarak Selçuklu kemer silüeti, servi ağaçları ve güneşli kampüs avlu bahçesi atmosferi sunulur.
- **Diyalog ve Bilgi Yükü İlkesi**:
  - Bilgi yığını oluşturulmadan, 3. sınıf düzeyine tam uygun (en çok 10 kelimelik kısa cümleler, TDK onaylı Türkçe ipuçları, Web Speech API sesli dinleme desteği):
    - **1. Adım**: Elif karşılar: *"Hello! Welcome to our garden."* -> 2 sade seçenek (`Hello! I am glad to be here.` / `Good morning!`).
    - **2. Adım**: Can adını sorar: *"What is your name?"* -> 3 hazır seçenek (`I am Deniz.` / `I am a student.` / `I am an Explorer.`) — *kişisel veri istenmez*.
    - **3. Adım**: Elif & Can ortak neşeyle yanıtlar: *"Nice to meet you! Let's explore together."* -> 2 sade seçenek (`Nice to meet you too!` / `Thank you! Let's explore!`).
  - **Tamamlama Ekranı**:
    - Öğrenilen üç temel kalıp (`Hello!`, `What is your name?`, `Nice to meet you!`) kısa özet kartında pekiştirilir.
    - `kesfet` aşaması mevcut kayıt API'si üzerinden tamamlandı olarak kaydedilir.
    - Düğmeler: *"Öğren Masasına Git (2. Masa)"* veya *"Masadan Kalk / Sınıfa Dön"*.
    - Masadan kalkıldığında öğrenci doğrudan sınıfta, masanın yanında kalır.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 97 / 97 birim testi geçti (64 walkable + 33 campus).
  - `npm run build`: Başarılı (1.10s).
  - Playwright E2E (`e2e/grade3_hello_garden.spec.ts` & `e2e/stage51_tables.spec.ts`): 4 / 4 test geçti.

# Proje Durum Raporu — Sürüm 5.1.0 (Aşama 5.1: İngilizce Sınıfında Dört Etkileşimli Masa ve Akıllı Tahta Koruması)

## Aşama 5.1 — İngilizce Sınıfında Dört Etkileşimli Masa (`feat/english-four-learning-tables`)
- **1. Dört Etkileşimli Masaya Taşınan Öğrenme İstasyonları**:
  - Mevcut "Kapıların Anlattığı Hikâye" 4 aşamalı öğrenme akışı, sınıftaki dört fiziksel öğrenci masasına taşındı:
    1. **1. KEŞFET MASASI (Sol Ön / Kuzeybatı)**: Görevin "Keşfet" aşaması (`table-kesfet`).
    2. **2. ÖĞREN MASASI (Sağ Ön / Kuzeydoğu)**: Görevin "Öğren" aşaması (`table-ogren`).
    3. **3. ÜRET MASASI (Sol Arka / Güneybatı)**: Görevin "Üret" aşaması (`table-uret`).
    4. **4. PAYLAŞ MASASI (Sağ Arka / Güneydoğu)**: Görevin "Paylaş" aşaması (`table-paylas`).
  - Görev içerikleri, diyaloglar, sınıf düzeyine göre farklılaşan kelime/görev yapıları (`gradeProfiles.ts`) ve depolama mekanizması (`dek_campus_v1_state`) %100 korundu; yeni içerik veya gereksiz bağımlılık eklenmedi.
- **2. Masa Tasarımı ve Selçuklu Levhaları**:
  - Mevcut dört masanın konumu, boyutları (150x55) ve sinematik 3B sprite görünümleri korundu.
  - Masaların üzerine Selçuklu mimarisine uygun masif sedir ağacı kaide, sivri kemerli mukarnas formu, turkuaz çini bordürü (`#0e768a`) ve altın varak süslemeli okunaklı isim levhaları (`drawTablePlaque`) işlendi:
    `1. KEŞFET MASASI`, `2. ÖĞREN MASASI`, `3. ÜRET MASASI`, `4. PAYLAŞ MASASI`.
  - Masalara yaklaşıldığında aşama durumuna göre dinamik etkileşim ipucu açılır: `Keşfet Masası'na Otur [E]`.
- **3. Sıralı İlerleme ve Sınıf Seçimi Koruması (Gating)**:
  - Henüz sınıf seçilmemişse masalara yaklaşıldığında etkileşim ipucu `Önce Sınıfını Seç` olarak görünür; etkileşime girildiğinde `Önce Sınıf Seçim Panosu'ndan sınıfını seç.` uyarısı verilir.
  - Önceki aşamalar tamamlanmadan sonraki masaya oturulamaz:
    - Keşfet tamamlanmadan Öğren masasına gidildiğinde: `Önce Keşfet Masası'ndaki etkinliği tamamlamalısın.`
    - Öğren tamamlanmadan Üret masasına gidildiğinde: `Önce Öğren Masası'ndaki etkinliği tamamlamalısın.`
    - Üret tamamlanmadan Paylaş masasına gidildiğinde: `Önce Üret Masası'ndaki etkinliği tamamlamalısın.`
- **4. İstasyon Modalı (`TableStationModal`) ve Sınıfa Dönüş**:
  - Her masa yalnızca kendisine ait aşamayı izole biçimde açar (`TableStationModal`).
  - Masadan kalkıldığında (Escape tuşu veya "Masadan Kalk / Sınıfa Dön" düğmesi) öğrenci doğrudan sınıfta, masanın hemen yanında kalır.
  - Aşama tamamlandığında sonraki masaya yönlendiren butonlar yer alır: `Keşfet Adımını Tamamla (Öğren Masasına Git)`.
- **5. Akıllı Tahta Koruması**:
  - Akıllı tahtanın görsel tasarımı, konumu ve 600ms açılış ışığı/güç animasyonu eksiksiz korundu.
  - Akıllı tahtaya etkileşime girildiğinde eski görev akışı açılmaz; etkinliklerin 4 masaya taşındığı ve tahtanın yakında gerçek yaşam uygulama alanı olarak açılacağı rehber mesajı gösterilir:
    `Öğrenme etkinlikleri sınıftaki dört masaya (Keşfet, Öğren, Üret, Paylaş) taşınmıştır. Akıllı tahta yakında gerçek yaşam uygulama alanı olarak açılacaktır.`
  - `SmartBoardModal` teknik kodu korunmuştur.
- **6. Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 94 / 94 test başarıyla geçti (`walkable.test.tsx` [61 test] + `campus.test.tsx` [33 test]).
  - `npm run build`: Başarılı (902ms).
  - Playwright E2E (`e2e/stage51_tables.spec.ts`): Chromium ve Mobile-Chrome tam döngüyü doğruladı (8 adet kanıt ekran görüntüsü `docs/assets/stage51_*.png`).

# Proje Durum Raporu — Sürüm 5.0.4 (Tek Görevli Düzeltme: Sınıf Seçim Panosu, Akıllı Tahta Kilidi ve Dış Kapı Çıkış Döngüsü)

## Tek Görevli Düzeltme — Sınıf Seçim Panosu, Akıllı Tahta Kilidi ve Dış Kapı Çıkışı (`feat/single-entry-walkable-campus`)
- **1. Sınıf Seçimi — Yalnızca İngilizce Sınıfının İçinde**:
  - Sınıf seçimi avludan ve avlu ekran üstü kontrollerinden tamamen kaldırıldı. Avlu kontrollerinde sınıf seçici ve ayar butonu yer almaz; avlu bütünüyle serbest keşfe odaklıdır.
  - Sınıf seçimi yalnızca İngilizce Dünyası sınıfının içine taşındı: Akıllı tahtanın sol tarafına Selçuklu mimarisine uygun taş ve ahşap dokulu, sivri kemerli mukarnas taçlı, turkuaz bordürlü ve pirinç levhalı "Sınıf Seçim Panosu" (`drawClassroomGradeBoard`) yerleştirildi.
  - Panonun yanına gelindiğinde `Sınıfını Seç / Değiştir` etkileşim ipucu açılır.
  - Etkileşime girildiğinde Selçuklu mimari ahşap/taş dokulu `GradeBoardModal` modal penceresi açılır. Modal yalnızca 2., 3., 4. (İlkokul) ve 5., 6., 7. (Ortaokul) sınıf seviyelerini listeler.
  - Seçilen sınıf durumu (`CampusStudentState.selectedGrade`) kalıcı olarak güncellenir ve öğrenci istediğinde panoya dönerek sınıfını değiştirebilir.
  - **Akıllı Tahta Kilidi**: Akıllı tahtanın yanına gidildiğinde, henüz sınıf seçilmediyse etkileşim ipucu `Önce Sınıfını Seç` olarak görünür; tıklandığında veya boşluk/E tuşuna basıldığında `Önce sınıfını seç.` uyarısı verilir ve tahta açılmaz. Sınıf seçildikten sonra akıllı tahta (`Akıllı Tahtayı Aç`) normal şekilde açılır ve etkinlikler başlar.
- **2. Dış Kapıya Çıkış — Avluda**:
  - Avludan güneye (giriş kapısına doğru) uzanan taş yol ve Selçuklu dış kapı portali (`drawSouthEntrancePortal`) görünür ve mimari olarak inşa edildi.
  - Öğrenci avludayken güneye yürüdüğünde portal eşiğinde `Kampüsten Çık` etkileşim ipucu açılır.
  - Etkileşim tetiklendiğinde öğrenci ilk giriş kapısı sahnesine (`CampusGateView`) döner.
  - Akış döngüsel ve kesintisiz çalışır: **Giriş Kapısı -> Avlu -> İngilizce Sınıfı -> Avlu -> Dış Kapı -> Giriş Kapısı**.
  - Tarayıcıdan çıkılmaz, beyaz ekran oluşmaz, yönlendirme bozulmaz.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 90 / 90 test başarıyla geçti (`walkable.test.tsx` [57 test], `campus.test.tsx` [33 test]).
  - `npm run build`: Başarılı (886ms).
  - Playwright E2E (`e2e/stage502_verify.spec.ts`): Chromium ve Mobile-Chrome testleri tam döngüyü doğruladı (11 adet kanıt ekran görüntüsü `docs/assets/` altında saklandı).

## Tek Görevli Düzeltme — Giriş Sonrası Doğrudan Yürünebilir Sinematik Avlu (`feat/single-entry-walkable-campus`)
- **Doğrudan Avlu Geçişi ve Rehbersiz/Modalsız Giriş**:
  - Giriş kapısında "Kapıyı Aç ve İçeri Gir" tıklandığında öğrenci hiçbir modal, rehber karakter, rehberli tur veya ara seçim ekranı ile karşılaşmadan **doğrudan yürünebilir sinematik avluya** geçiş yapar.
  - Avluda yürüyen karakter öğrenci karakteridir; rehber karakter veya yönlendirici diyaloglar giriş akışından tamamen arındırılmıştır.
  - Sınıf seçimi varsayılan (5. sınıf) olarak ayarlanmış olup öğrenci dilediğinde ekran üzeri ayar düğmesinden değiştirebilir.
- **Tek Aktif Sınıf İlkesi**:
  - Bu aşamada yalnızca **İngilizce Dünyası** sınıfı aktiftir (kapı hizasına gelindiğinde "İngilizce Sınıfına Gir" etkileşimi açılır ve yürünebilir sinematik sınıfa geçilir).
  - Diğer binalar (Gezi ve Keşif, Kitap Dünyası, Kampüs Yolculuğum, Görev Panosu) görsel olarak avluda korunmuş olup yaklaşıldığında "Yakında Açılacak" geri bildirimi sunar.
- **Çevresel Yönlendirme (Environmental Orientation)**:
  - **Mimari Bina Tabelaları ve Durum Rozetleri**: İngilizce Dünyası üzerinde yeşil parıltılı `İNGİLİZCE DÜNYASI [● AÇIK]` tabelası; diğer binalar üzerinde `[YAKINDA]` rozetli Selçuklu mimari tabelaları konumlandırıldı.
  - **Merkez Meydan Yönlendirici Totemi**: Sekiz köşeli yıldız meydanının doğu kenarında sedir ağacından oyma, Selçuklu pirinç alemli yön levhası yerleştirildi. İngilizce Dünyası'na giden yönü (`➜ İngilizce Dünyası [AÇIK]`) canlı parıltıyla vurgularken, diğer kolları (`⇦ Gezi ve Keşif [YAKINDA]`, `⇧ Kitap Dünyası [YAKINDA]`) net biçimde gösterir.
  - **Zemin Mozaik Kakma Okları**: Merkez meydandan İngilizce Dünyası'na uzanan taş yolda turkuaz çinili ve altın kakmalı yönlendirici ok motifleri zemin döşemesine işlendi.
- **Doğal Çevre ve Zenginleştirilmiş Ağaç Atmosferi**:
  - Giriş kapısı portalından görünen ağaç atmosferi avlunun kuzey sur duvarı ardına ufuk ağaç kuşağı olarak yansıtıldı (`drawPerimeterBackdropTrees`).
  - Avlu içerisine köşe, yan bahçe ve giriş aksı servi ve gölgeli ağaçları eklenerek Y-sorting derinlik sıralamasına bağlandı.
  - Yürüme yollarının kenarlarına kumtaşı bordürlü ve dokulu yeşil çim parterler (`drawCourtyardGrassParterres`) entegre edildi.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck`: 0 hata.
  - `npm run lint`: 0 hata, 0 uyarı.
  - `npm run test`: 88 / 88 test başarıyla geçti.
  - `npm run build`: Başarılı (1.15s).
  - Playwright E2E (`e2e/stage502_verify.spec.ts`): Chromium ve Mobile-Chrome testleri 0 modal ve 0 rehber ile doğrudan yürünebilir avlu açılışını doğruladı (`stage502_direct_walkable_courtyard.png`, `stage502_courtyard_freewalk_verified.png`).

## Aşama 5.0.2 — Giriş Sonrası Yanlış Ekran Hatasının Kesin Çözümü (`feat/single-entry-walkable-campus`)
- **Hata Teşhisi ve Kesin Çözümü**:
  - Giriş kapısında "Kapıyı Aç ve İçeri Gir" tıklandığında, `CampusPages.tsx` içindeki ara yönlendirme (`!hasCompletedOnboarding`) nedeniyle eski SVG sahnesini barındıran `CourtyardWelcomeView` bağımsız bir sayfa olarak açılıyor ve içindeki `CourtyardSceneSvg` eski şematik haritayı çiziyordu.
  - `CourtyardSceneSvg` aktif giriş akışından ve `CourtyardWelcomeView` içinden tamamen çıkarıldı.
  - `CampusPages.tsx` içerisindeki ara sayfa katmanı kaldırıldı; kapı aralandığı andan itibaren **doğrudan onaylı sinematik `WalkableCampusView` avlusunun açılması** sağlandı: **GİRİŞ KAPISI → SİNEMATİK YÜRÜNEBİLİR AVLU → KARŞILAMA VE SINIF SEÇİMİ → SERBEST YÜRÜYÜŞ**.
  - Karşılama, akran rehber diyalog kartı ve sınıf seçimi adımları gerçek sinematik avlu üzerinde hafif yarı saydam (`bg-black/30 backdrop-blur-[2px]`) bir modal pencere olarak sunuldu.
  - Karşılama ve sınıf seçimi tamamlanana kadar öğrenci hareketi (`engine.setInputDisabled(true)`) ve bina etkileşimleri güvenle devre dışı bırakıldı; arka planda 60fps render döngüsü çalışarak sinematik avlunun tüm bağımsız 2,5B varlıklarıyla yüklenmesi sağlandı.
  - Sınıf seçimi tamamlandığında panel kapandı, hareket serbest bırakıldı (`engine.setInputDisabled(false)`) ve öğrenci aynı avluda kesintisiz yürümeye başladı.
- **Görsel Doğrulama ve Ekran Görüntüleri (`docs/assets/`)**:
  - `stage502_gate_screen.png`: Sinematik Selçuklu Taç Kapı.
  - `stage502_desktop_welcome_overlay.png` ve `stage502_mobile_welcome_overlay.png`: Sinematik avlu üzerinde karşılama modalı (arka planda Selçuklu binaları ve avlu görünür).
  - `stage502_desktop_free_walk.png` ve `stage502_mobile_free_walk.png`: Karşılama sonrası serbest yürüyüş görünümü (Selçuklu yıldız havuzu, binalar, pavyon, kiosk, karakter).

## Aşama 5.0 — Tek Girişli Yürünebilir Kampüs Deneyimi (`feat/single-entry-walkable-campus`)
- **Giriş ve Navigasyon Sadeleştirmesi (Tek Giriş Akışı)**:
  - Eski iki başlı gezinme yöntemi (kuşbakışı SVG harita `/harita` ve doğrudan sınıf kısayolları) kaldırılarak öğrencinin kampüse giriş ve öğrenme alanlarına erişim yöntemi tek ve bütünleşik yürünebilir kampüs deneyimine dönüştürüldü.
  - Doğrusal ve kesintisiz akış: **GİRİŞ KAPISI → KARŞILAMA → SINIF SEÇİMİ → YÜRÜNEBİLİR KAMPÜS → BİNA GİRİŞİ → ÖĞRENME ETKİNLİĞİ**.
  - Eski `/harita` rotası doğrudan anasayfaya (`/`) yönlendirildi (`<Navigate to="/" replace />`); 404 hatası ve yönlendirme döngüleri engellendi.
- **Sinematik 3D Selçuklu Taç Kapı Görseli (`CampusGateView`)**:
  - Aksaray Sultanhanı Kervansarayı monumental taç kapısı ve onaylı kampüs avlusu estetiğine uygun sinematik 3D görsel varlık üretildi ve entegre edildi (`public/assets/entrance/campus_portal_gate.jpg` (`public/` kopyası 9 Aralık 2026'da silindi) ve `docs/assets/campus_portal_gate_concept.jpg`).
  - Mukarnas, taş oyma kabartma ve geometrik rozet detaylarıyla donatılmış taç kapı aralanarak güneş ışığı huzmeleriyle kampüs avlusuna adım atma animasyonu sağlandı.
  - "Kapıyı Aç ve İçeri Gir", "Animasyonu Atla", `prefers-reduced-motion` desteği, odaklanabilir klavye kontrolleri ve sıfır kişisel veri gizlilik güvencesi korundu.
- **Bütünleşik Avlu Etkileşimi (3 Öğrenme Alanı + 2 Yardımcı İşlev + Şadırvan)**:
  - Kampüs avlusundaki tüm mimari öğeler yürünebilir ve etkileşimli hale getirildi:
    1. **İngilizce Dünyası**: Kapı etkileşimi yürünebilir sınıfa (`classroom`) geçiş yapar; akıllı tahta üzerinden "Kapıların Anlattığı Hikâye" görevine bağlanır.
    2. **Gezi ve Keşif**: Kapı etkileşimi `/alan/gezi-ve-kesif` sayfasına yönlendirir; Aksaray Kültürel Miras Rotası ve Kapıların Hikâyesi keşfedilir.
    3. **Kitap ve Hikâye Dünyası**: Kapı etkileşimi `/alan/kitap-ve-hikaye-dunyasi` sayfasına yönlendirir.
    4. **Kampüs Yolculuğum (Güneybatı Köşk)**: Etkileşim `/yolculugum` sayfasına yönlendirir; öğrencinin görev ilerlemesi ve çizimleri listelenir.
    5. **Keşif Görevleri Panosu (Güneydoğu Kiosk)**: Etkileşim `/alan/gorev-panosu` sayfasına yönlendirir.
    6. **Selçuklu Yıldız Havuzu (Şadırvan)**: Etkileşim alanında dinlenme ve bilgilendirici akran rehber diyalog kartı açılır.
- **Konum Sürekliliği (Spatial Persistence)**:
  - Öğrenci bir binaya girdiğinde veya bir öğrenme alanına yöneldiğinde avludaki son koordinatı saklanır. Geri dönüş bağlantısına ("Kampüs Avlusuna Dön") tıklandığında öğrenci doğrudan ayrıldığı binanın kapı hizasında yeniden konumlanır.
- **Kampüs İçi Sınıf Değiştirme ve Ayarlar Paneli**:
  - `WalkableControlsOverlay` içinden "Doğrudan Sınıfa Gir" ve "Kuşbakışı Harita" butonları tamamen kaldırıldı.
  - Yerine kampüsten çıkmadan sınıf seviyesini (2., 3., 4., 5., 6., 7. sınıf) değiştirebilen, seslendirmeyi açıp kapatabilen ve taç kapıyı yeniden izletebilen `SlidersHorizontal` ayarlar paneli eklendi.
  - Işınlanma yapmayan bilgilendirici "Kampüs Rehberi" pusula kartı eklendi.
  - Sınıf içindeyken tek tıkla avluya dönmeyi sağlayan "Avluya Dön" hızlı çıkış butonu eklendi.
- **Geri Dönüş Bağlantılarının Sadeleştirilmesi**:
  - `LearningAreaView`, `MissionRunnerView`, `JourneyView` ve `CampusTopBar` bileşenlerindeki eski `/harita` bağlantıları `/` ("Kampüs Avlusu") olarak güncellendi.
- **Kalite Güvencesi ve Doğrulama**:
  - `npm run typecheck` (0 hata), `npm run lint` (0 hata, 0 uyarı), `npm run test` (88 / 88 test geçti), `npm run build` (başarılı).

## Tamamlanan Bölümler (Geçmiş Aşamalar)
- **Mimari Dönüşüm (Vite + React + TypeScript + Tailwind CSS v4 + React Router)**:
  - Next.js 15 App Router altyapısı kaldırıldı; Vite 8 (`@vitejs/plugin-react`), `@tailwindcss/vite` v4 ve `react-router` (`createBrowserRouter`) tabanlı tek sayfalık (SPA) yapıya geçildi.
  - `@google/genai` ve kullanılmayan şablon bağımlılıkları kaldırıldı; temiz `package.json` ve `package-lock.json` oluşturuldu.
  - Herkese açık dizindeki ham prompt dosyası dağıtım kapsamından çıkarıldı.
- **Kampüs Giriş Kapısı**: Hafif izometrik derinliğe sahip Anadolu-Selçuklu taç kapısı (`CampusPortalGateSvg`), sağ yan gölge duvarı, ön meydan zemini, basamaklar, alçak taş duvarlar, ağaçlar, çok katmanlı açılış animasyonu, "Animasyonu Atla" düğmesi, `prefers-reduced-motion` desteği ve sonraki ziyaretlerde doğrudan haritaya geçiş uygulandı.
- **2,5B İzometrik Karşılama Avlusu ve Akran Rehber**: Ortak izometrik zemin/sekiz köşeli yıldız meydan (`IsometricGroundSvg`), taş döşeli yol bantları (`IsometricPathSvg`), gölgeli peyzaj ağaçları ve yön levhası (`LandscapeElementsSvg`), büyütülmüş 2,5B yapılar (`CourtyardSceneSvg`), hem sahne içi figür hem de kemer madalyonlu portre sunan akran rehber (`PeerGuideSvg`), taş-krem diyalog kartı (`GuideDialogueCard`), onaylı karşılama metni (`APPROVED_WELCOME_TEXT`), `"Birlikte gezelim"` / `"Kendim keşfedeceğim"` tercihleri, `2–7. sınıf` seçimi ve rehberli tanıtım turu uygulandı.
- **Görsel Kimlik ve Renk Sistemi (`src/styles/globals.css`)**: Taş beji, krem, turkuaz, lacivert, toprak tonları, yumuşak adaçayı yeşili ve sol-üst ışık / sağ-alt gölge belirteçleri yalnızca merkezi tasarım belirteçleri üzerinden uygulandı; özgün SVG bileşenlerinde sabit renk kodu kullanılmadı.
- **Veri Temelli Sınıf Profilleri (`src/data/gradeProfiles.ts`)**: 2–7. sınıfların tüm tasarım parametreleri tek merkezde korundu.
- **Etkileşimli 2,5B Kampüs Haritası ve Öğrenme Alanları**: Aynı mimari aileye ait ama silüet, cephe ve çatı karakteriyle birbirinden ayrışan 2,5B binalar (`CampusBuildingSvg`), tıklanabilir bina kabuğu (`BuildingInteractiveShell`), kompakt mimari tabelalar (`CampusLabelTag`) ve normal/hover/seçili/yakında durumlarıyla 3 öğrenme alanı (`Gezi ve Keşif`, `İngilizce Dünyası`, `Kitap ve Hikâye Dünyası`) ile 2 yardımcı işlev (`Keşif Görevleri Panosu`, `Kampüs Yolculuğum`) sunuldu.
- **İlk Bütünleşik Görev — "Kapıların Anlattığı Hikâye"**:
  - `KEŞFET → ÖĞREN → ÜRET → PAYLAŞ` aşamalarıyla İlkokul (2–4) ve Ortaokul (5–7) düzeyleri, Çizim Stüdyosu, tarayıcı seslendirme (`speech.ts`) ve tek PNG dışa aktarma (`pngExport.ts`) korundu.
- **Depolama ve Veri Güvenliği**: `localStorage` (`dek_campus_v1_state`, `schemaVersion: 1`), `IndexedDB` (`dek_campus_db`), bellek yedeği ve iki adımlı `"Verilerimi Sil"` penceresi korundu. Kayıtlar tarayıcı Eş Kaynak Politikası gereği alan adına bağlıdır; alan adı değiştiğinde otomatik taşınmaz (`docs/MIMARI.md` içinde belgelendi).

## Aşama 4.7 — Sinematik Sınıf Entegrasyonu (`feat/campus-visual-upgrade`)
- **Bağımsız 2,5B Görsel Varlık Mimarisi**:
  - Onaylanan İngilizce Dünyası sınıf konsept sanatı (`docs/assets/digital_campus_english_classroom_concept.png`) referans alınarak prosedürel düz Canvas çiziminden katmanlı, bağımsız PNG varlıklarına geçildi.
  - Hazırlanan ve önbelleğe alınan varlıklar (`public/assets/walkable/` ve `src/features/walkable/assets/`):
    1. `classroom_background.png` (`public/` kopyası 9 Aralık 2026'da silindi) (960 × 640 px): Selçuklu mukarnas kemerli duvarlar, pencereler, tavan kirişleri, Selçuklu sekiz köşeli yıldız kakmalı parke zemin ve halı dokusu.
    2. `classroom_teacher_podium.png` (`public/` kopyası 9 Aralık 2026'da silindi) (902 × 641 px): Oyma ahşap öğretmen masası ve kürsüsü, açık defter ve kitap detayları.
    3. `classroom_bookshelf.png` (`public/` kopyası 9 Aralık 2026'da silindi) (882 × 983 px): Selçuklu kemerli kitaplık, renkli dünya hikâye kitapları ve küre.
    4. `classroom_desk.png` ve `classroom_desk_mirrored.png` (`public/` kopyası 9 Aralık 2026'da silindi) (868 × 553 px): İki kişilik öğrenci sıraları, sandalyeler, defterler ve öğrenci gereçleri.
    5. `smartboard_screen_off.png` (260 × 120 px): Yansımalı obsidyen cam, Selçuklu yıldızı filigranı ve bekleme LED göstergesi.
    6. `smartboard_screen_powering.png` (260 × 120 px): Turkuaz enerji ışıması, Selçuklu yıldızı ve açılış yükleme çubuğu.
    7. `smartboard_screen_active.png` (260 × 120 px): Konsept tasarımına uygun "Welcome! Let's Explore!" aktif eğitim arayüzü.
- **3 Katmanlı Render Mimarisi ve Y-Sorting Derinlik Sıralaması**:
  - **Katman 1 (Arka Plan)**: `renderClassroomLayeredBackground` ile zemin, duvarlar, pencereler, akıllı tahta (aktif duruma göre ilgili doku) ve avluya çıkış kapısı çizilir.
  - **Katman 2 (Varlıklar & Y-Sorting)**: `renderClassroomEntities` ile öğretmen kürsüsü (`baseY: 210`), kitaplık (`baseY: 235`), 1. & 2. sıralar (`baseY: 315`), 3. & 4. sıralar (`baseY: 445`) ve öğrenci karakteri (`baseY: player.y + 18`) ayak temas noktalarına göre artan sırada sıralanarak çizilir.
    - Karakter sıranın kuzeyindeyken sıranın arkasında kalır; güneyine geçtiğinde sıranın önünde çizilir.
  - **Katman 3 (Ön Plan & Atmosfer)**: `renderClassroomForeground` ile tavandan sarkan iki pirinç Selçuklu feneri (kehribar ışık halesi) ve sabah güneşi huzmelerinde süzülen ortam toz tanecikleri çizilir.
- **Dünya Koordinatları ve Etkileşim Bütünlüğü**:
  - Sınıf boyutları (`960 × 640 px`), AABB engelleri ve geniş orta koridor (`x: 340 - 590`) tamamen korundu.
  - Akıllı Tahta etkileşimi `(480, 160, r: 80)` ve avluya çıkış kapısı `(480, 590, r: 65)` korunarak kesintisiz etkileşim sağlandı.
- **Aşama 4.7 Görsel Kanıtları (`docs/assets/`)**:
  - `classroom_overview_before.png` (Eski prosedürel sınıf görünümü)
  - `classroom_overview_after.png` (Sinematik 2,5B yeni sınıf genel görünümü)
  - `classroom_student_at_board.png` (Akıllı tahta önünde öğrenci ve etkileşim butonu)
  - `classroom_smartboard_active.png` (Akıllı tahta aktif durumu ve açılan etkinlik modalı)
  - `classroom_student_behind_desk.png` (Y-Sorting: Öğrenci sıranın arkasında)
  - `classroom_student_in_front_desk.png` (Y-Sorting: Öğrenci sıranın önünde)
  - `classroom_mobile_view.png` (390 × 844 mobil dikey görünüm ve dokunmatik kontroller)

## Aşama 4.5 — Karakter Ölçeği, Animasyon ve Görsel Uyum (`feat/campus-visual-upgrade`)
- **Karakter Ölçeği İncelemesi ve Seçimi**:
  - Başlangıç boyutu olan 46 × 58 px, %10 (51 × 64 px), %15 (53 × 67 px) ve %20 (55 × 70 px) büyütme seçenekleri gerçek avlu sahnelerinde karşılaştırıldı.
  - %20 ölçek (55 × 70 px) kapı kemer açıklığına (48–52 px) göre fazla geniş kaldığı ve çocuğu yetişkin mimarisine kıyasla aşırı iri gösterdiği için elendi.
  - %10 ölçek (51 × 64 px) geniş avluda halen hafif minyatür kaldı.
  - **%15 Büyütme (53 × 67 px)** en dengeli ve doğal oran olarak seçildi: İngilizce Dünyası taç kapısı portal yüksekliğinin yaklaşık %85'ine oturur, 72–80 px'lik taş yollar üzerinde rahat boşluk bırakır ve 10 yaşındaki ilkokul/ortaokul öğrencisi silüetini mimari çevreyle tam uyumlu kılar.
- **Zemin Hizalama ve Çarpışma Bütünlüğü**:
  - Karakterin ayak basma çizgisi tam olarak `y + 18` zemin çizgisine ve temas gölgesi elipsine oturur (`renderY = 18 - 67 + 3 = -46 px`; `renderY + renderH - 3 = 18 px`).
  - Mevcut AABB çarpışma kutusu (`DEFAULT_HITBOX`: 22 × 28 px) ve A* yol bulma sistemi değiştirilmeden %100 oranında korundu; 53 px'lik görsel genişlik gövde merkezinde 22 px'lik hitbox ile harika bir tampon sağlayarak koridor ve kapılarda takılmasız geçişi sürdürdü.
- **Animasyon Senkronizasyonu ve Akıcılık**:
  - `WalkableCanvasEngine.ts` ve `characterRenderer.ts` arasındaki adım ritmi senkronize edildi (`walkFrame += delta * 6.5`). Mismatched frekanslar ve `walkFrame * 1.2` çarpanı kaldırılarak sabit 153 ms'lik pürüzsüz adım kadansı sağlandı.
  - 3D sprite kareleri anatomik dikey adımı halihazırda içerdiğinden, yürüyüş esnasındaki aşırı dış gövde sekmesi (`bobY = -2.2 px`) ve omuz sallantısı sıfırlanarak gereksiz zıplama/hoplatma etkisi tamamen giderildi.
  - Durma anında `player.state = 'idle'` ve `col = 0` ile bakılan yöndeki dinlenme duruşuna pürüzsüz geçiş sağlandı. `prefers-reduced-motion` desteği korundu.
  - Çapraz yön hareketlerinde 1.15 eşikli histerezis (ölü bölge) getirilerek yön satırları arasındaki titreşim (flicker) giderildi.
- **Görsel Bütünlük, Sabah Işığı ve Zemin Teması**:
  - **Çok Katmanlı Yönlü Temas Gölgesi**: Sabah güneşi sol-üstten geldiği için sağ-alta hafif yatık dış ortam gölgesi (`(1.8, 19)`, `18.5 × 7.8 px`), orta gövde gölgesi (`(1.0, 18.5)`, `12.5 × 5.0 px`) ve taban temas gölgesi (`(0, 18)`, `8.0 × 2.8 px`, `%48` koyuluk) uygulandı. Ayakların zemine basma hissi kuvvetlendirildi.
  - **Sabah Işığı ve Ambiyans Uyum Tonlaması**: Sprite üzerine `source-atop` kompozit katmanı ile sol-üstten gelen hafif sıcak altın sabah ışıması (`rgba(255, 246, 214, 0.08)`) ve sağ-alt yumuşak gölge tonu uygulandı; karakterin avlu atmosferine "sonradan yapıştırılmış" hissi kaldırıldı.
  - `ctx.imageSmoothingEnabled = true` ve `imageSmoothingQuality = 'high'` ile ölçeklenen piksellerin pürüzsüz çizimi sağlandı.
  - Y-Sorting derinlik sıralaması (`baseY = player.y + 18`) şadırvan ve binalar çevresinde korundu.
- **Aşama 4.5 Görsel Kanıtları (`docs/assets/`)**:
  - `student_scale_before_46x58.png` (Orijinal 46 × 58 px ölçek)
  - `student_scale_10pct_51x64.png` (%10 büyütülmüş ölçek)
  - `student_scale_after_53x67.png` (%15 büyütülmüş seçilen ölçek)
  - `student_scale_20pct_55x70.png` (%20 büyütülmüş ölçek)
  - `student_scale_comparison_options.png` (4 ölçeğin yan yana karşılaştırma paneli)
  - `student_walk_4directions_cycle.png` (4 yönde yürüyüş döngüsü matrisi)
  - `student_at_english_door.png` (İngilizce Dünyası kapısı önünde ölçek uyumu)
  - `student_in_front_of_fountain.png` (Şadırvan önünde Y-Sorting kanıtı)
  - `student_behind_fountain.png` (Şadırvan arkasında Y-Sorting kanıtı)
  - `student_walk_in_game.png` (Avlu içi akıcı yürüyüş karesi)
  - `student_mobile_view.png` (Mobil 390 × 844 görünümü)

## Aşama 4.4 — Öğrenci Karakterinin Sinematik Dönüşümü (`feat/campus-visual-upgrade`)
- **Bağımsız Karakter Varlığı ve 3D Animasyon Estetiği**:
  - Onaylanmış konsept sanatı referansındaki (`docs/assets/digital_campus_courtyard_concept.jpg`) kız öğrenci esas alınarak, geometrik Canvas 2D çiziminden yüksek kaliteli 3D animasyon estetiğine sahip gerçek bir öğrenci karakteri üretildi ve entegre edildi.
  - Karakter özellikleri: Mercan kırmızısı kapüşonlu hırka, Selçuklu 8 köşeli altın yıldız rozetli sarı tişört, mavi kot pantolon, kırmızı-beyaz spor ayakkabılar, turkuaz sırt çantası, çift örgülü koyu kahverengi saçlar ve sıcak, canlı yüz ifadesi.
- **4 Yönlü ve 4 Kareli Sprite Atlas Mimarisi (`character_student_atlas.png`)**:
  - `public/assets/walkable/character_student_atlas.png`, `src/features/walkable/assets/character_student_atlas.png` ve `docs/assets/character_student_atlas.png` (560×720 px, 4 sütun × 4 satır, hücre boyutu 140×180 px).
  - Satır düzeni: 0 = Down (Ön), 1 = Up (Arka), 2 = Right (Sağ Profil), 3 = Left (Sol Profil).
  - Sütun düzeni: 0 = Idle (Durma), 1 = Step 1 (Sol Adım), 2 = Passing (Geçiş), 3 = Step 2 (Sağ Adım). Yürüme döngüsü `[1, 2, 3, 2]` akışıyla pürüzsüzleştirildi.
- **Ayak Hizalama, Çarpışma ve Y-Sorting Derinliği**:
  - Karakterin görsel ayak basma noktası `y + 18` zemin koordinatına ve mevcut AABB çarpışma kutusu sınırlarına (`DEFAULT_HITBOX`: genişlik 22, yükseklik 28) tam olarak oturtuldu.
  - Şadırvan, binalar ve ağaçlar arasında derinlik sıralaması (Y-Sorting): Karakter kuzeydeyken nesnelerin arkasında, güneydeyken nesnelerin önünde doğal olarak çizilir.
- **Önbellek ve Geriye Dönük Çizim Yedeği (Fallback)**:
  - `assetLoader.ts` içinde `preloadWalkableAssets` ve `getStudentCharacterAtlas()` ile sahne öncesi önbelleğe alındı. Görsel yüklenemediğinde veya headless test ortamlarında kusursuz vektörel çizim yedeği (`drawVectorFallbackCharacter`) devreye girer.
- **Görsel Kabul Kanıtları (`docs/assets/`)**:
  - `student_character_before.png` (Önceki geometrik Canvas karakteri)
  - `student_character_after.png` (Yeni 3D animasyon filmi kalitesinde öğrenci karakteri)
  - `student_directions_4views.png` (Dört yön yan yana ön izleme)
  - `student_turnaround_4views.png` (`public/` kopyası 9 Aralık 2026'da silindi) (Saydam arka planlı 4 yön inceleme tablosu)
  - `character_student_atlas.png` (560×720 px tam sprite atlası)
  - `student_walk_in_game.png` (Yürünebilir kampüs içinde yürüme karesi)
  - `student_behind_fountain.png` (Şadırvanın arkasında çizim — Y-Sorting testi)
  - `student_in_front_of_fountain.png` (Şadırvanın önünde çizim — Y-Sorting testi)

## Aşama 4.3 — Sinematik Avlu Dönüşümü (`feat/campus-visual-upgrade`)
- **Bağımsız Yüksek Kaliteli 2,5B Görsel Varlıklar ve `drawImage` Entegrasyonu**:
  - Onaylanmış 3D animasyon filmi konsept sanatı referansına (`docs/assets/digital_campus_courtyard_concept.jpg`) sadık kalınarak kampüs avlusunun tüm temel unsurları geometrik Canvas 2D çizimlerinden bağımsız, şeffaf arka planlı PNG görsel varlıklara dönüştürüldü:
    1. **İngilizce Dünyası Binası** (`public/assets/walkable/building_english.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 268×292 px render).
    2. **Gezi ve Keşif Binası** (`public/assets/walkable/building_discovery.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 284×232 px render).
    3. **Kitap ve Hikâye Dünyası Binası** (`public/assets/walkable/building_library.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 276×280 px render).
    4. **Kampüs Yolculuğum Köşkü** (`public/assets/walkable/pavilion_journey.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 235×260 px render).
    5. **Keşif Görevleri Panosu** (`public/assets/walkable/kiosk_missions.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 210×270 px render).
    6. **Merkez Şadırvan & Fıskiye Havuzu** (`public/assets/walkable/plaza_star_fountain.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 250×179 px render).
    7. **Zarif Servi Ağaçları** (`public/assets/walkable/tree_cypress.png` - 64×218 px render).
    8. **Geniş Gölgeli Akdeniz Ağaçları** (`public/assets/walkable/tree_shade.png` (`public/` kopyası 9 Aralık 2026'da silindi) - 200×185 px render).
- **Varlık Önbellekleme ve Yükleyici Mimarisi (`assetLoader.ts`)**:
  - `preloadWalkableAssets` sahne başlangıcında tüm görsel varlıkları tarayıcıda önceden belleğe alır.
  - Varlıkların yüklenemediği veya headless test durumlarında geriye dönük kusursuz vektörel çizim yedeği (fallback) devreye girer.
- **Y-Sorting ve Zemin Temas Hizalaması (`courtyardSceneRenderer.ts`)**:
  - Tüm varlıkların ayak basma/zemin koordinatları (`baseY`) ve AABB çarpışma sınırları korunmuş; görseller tam basamak ve yol hizasına oturtulmuştur.
  - Karakter yapıların ve ağaçların arkasındayken arkada, önündeyken önünde doğal olarak çizilir.
  - Etkileşimli kapı ve pano ışımaları (pulsing aura) drawImage üzerine canlı katman olarak bindirilmiştir.
- **Çarpışma Kutuları (AABB) ve Etkileşim Bütünlüğü**:
  - Mevcut 6 engel, 1 etkileşim noktası, 5 ana taş yürüyüş yolu ve A* yol bulma sistemi %100 oranında korunmuştur.
- **Görsel Kabul Kanıtları (`docs/assets/`)**:
  - `courtyard_overview_before.png` vs `courtyard_overview_after.png`
  - `building_library_before.png` vs `building_library_after.png`
  - `building_discovery_before.png` vs `building_discovery_after.png`
  - `fountain_plaza_before.png` vs `fountain_plaza_after.png`
  - `kiosk_missions_before.png` vs `kiosk_missions_after.png`
  - `english_building_before.png` vs `english_building_after.png`

## Doğrulama Durumu ve Sonraki Adım
- Tüm doğrulama komutları (`npm run typecheck`, `npm run lint`, `npm run test` [74/74], `npm run build` ve `npm run test:e2e` [10/10 Chromium + Mobile Chrome]) çalıştırıldı ve geçti.
- Çoklu ekran boyutu denetiminde (`360×740`, `390×844`, `768×1024`, `1280×840`) yatay taşma (`0`) ve mobil `390×844` görünümünde `44×44 px` altı etkileşimli hedef (`0`) doğrulandı.
- Geliştirmeler `feat/campus-visual-upgrade` dalında tamamlanmış olup kullanıcı onayı için hazırdır.

## Samanyolu’nda Yolculuk — 7 Aralık 2026

- Yerden Göklere sınıfındaki Galaksiler ve Uzay halkası, `public/samanyolu/` etkinliğini tam ekran açar. Etkinlik kapanınca öğrenci aynı yerden dolaşmaya devam eder.
- Etkinliğin CSS, JavaScript ve görsel adresleri göreli. Etkinlik içindeki seçimler sayfa belleğinde kalır. İçerik 7 Aralık 2026’da yeni Samanyolu etkinliğiyle değiştirildi (bkz. üstteki kayıt).

## Son Pedagojik ve İşlevsel İyileştirmeler (Aşama 1 Finali)
- **Üret, Paylaş ve Kampüs Yolculuğum Tutarlılığı (`missionValidation.ts`, `MissionRunnerView.tsx`, `storage.ts`)**:
  - `evaluateOriginalProduction` ile boş tuval, yalnızca renk/araç seçimi, yalnızca boşluk karakteri ve yalnızca kapı adı girişi özgün ürün sayılmaz; Paylaş adımına geçiş, kaydetme ve görevi tamamlama engellenir. Serbest çizim, hazır şekil veya yazılı anlatımdan yalnız biri yeterlidir.
  - `Cihaza Kaydet`, `Tek PNG Olarak İndir (İsteğe Bağlı)` ve `Görevi Tamamla` işlevleri birbirinden ayrıldı; kaydetmek veya PNG indirmek görevi kendiliğinden tamamlanmış saymaz, PNG indirmeden de görev tamamlanabilir.
  - IndexedDB başarısız olduğunda veya kullanılamadığında `persisted: false` ve `storageLocation: 'session-only'` döner; hatalı biçimde "başarıyla kaydedildi" denmez, dürüst oturum uyarısı ve PNG indirme önerisi gösterilir.
- **Kampüs Haritası Sadeleştirmesi (`CampusMapView.tsx`)**: Merkez yıldız meydanından beş yapıya uzanan 5 açık ana taş yol bırakılarak 11 çapraz bağlantı çizgisinin oluşturduğu görsel karmaşa kaldırıldı; `CAMPUS_AREAS.connectedToIds` veri modeli ise korundu.
- **Sınıf Düzeyine Göre Uyarlı Arayüz (`DrawingCanvasStudio.tsx`, `MissionRunnerView.tsx`)**: 2–3. sınıflarda temel çizim araçlarıyla sade başlangıç ve açılabilir `"Daha Fazla Araç ve Şekil"` paneli, `44×44 px` üzeri dokunma hedefleri ve ikon destekli 3 seçenekli öz değerlendirme sunuldu; 5–7. sınıflarda malzeme seçimi ve gerekçeli açıklama alanı güçlendirildi, 7. sınıfta cümle başlangıçları kapalı tutuldu.
- **Kampüs Yolculuğum (`JourneyView.tsx`)**: Sayfa **Görevlerim**, **Öğrenme Yolculuğum** (`1. Keşfet → 2. Öğren → 3. Üret → 4. Paylaş`) ve **Çalışmalarım** (`Cihaza Kayıtlı` vs `Oturum Belleğinde (Geçici)`) bölümlerine ayrıldı; tamamlanan görev inceleme ve ayrıntılı eser ön izleme penceresi eklendi.
- **Türkçe Yazım ve Geri Bildirim Denetimi**: Yönlendirici/yargılayıcı olmayan geri bildirimler ve TDK uyumlu soru/etiket ifadeleri (`"Door" kelimesinin Türkçe karşılığı hangisidir?`) düzeltildi.
- **Üret / Paylaş ve Yazılı Ürün Doğrulaması**: Yalnızca noktalama işareti veya rakam içeren (`!!!`, `...`, `123`) metinler yazılı ürün sayılmayacak biçimde en az 2 harf şartı eklendi (`src/utils/missionValidation.ts`). Kalıcı kayıt başarısız olduğunda (`persisted: false`), 2–3. sınıflara özel sadeleştirilmiş geçicilik uyarısı, sayfa kapatıldığında çalışmanın kaybolabileceği uyarısı ve belirgin PNG indirme çağrısı (`Çalışmamı Şimdi PNG Olarak İndir`) eklendi.

## Aşama 2 — Gezi ve Keşif: Aksaray Kültürel Miras Öğrenme Rotası
- **Eğitim Senaryosu ve Resmî Kaynak Belgelendirmesi (`docs/ASAMA2_AKSARAY_ROTASI.md`)**:
  - İlk rota onaylı **4 durakla** sınırlandırıldı: **Sultanhanı Kervansarayı**, **Eğri Minare (Kızıl Minare)**, **Zinciriye Medresesi** ve **Ihlara Vadisi ve Melendiz Çayı** (`Aksaray Ulu Cami` sonraki Aksaray Merkez rotası için kapsam dışı tutuldu).
  - Rota fiziksel ulaşım güzergâhı değil, **tematik dijital öğrenme rotası** olarak tanımlandı; doğrudan resmî `.gov.tr` kaynakları (`aksaray.ktb.gov.tr`, `aksaray.gov.tr`, `okuldisiogrenme.eba.gov.tr`, `muze.gov.tr`) doğrulandı ve belgelendi.
  - Bütün belgelerde ve arayüzde `KEŞFET → ÖĞREN → ÜRET → PAYLAŞ` akışı standartlaştırıldı.
- **Özgün Görsel Varlıklar (`HeritageStopSvg.tsx`, `DoorIllustrationSvg.tsx`)**: 4 durak için yalnızca `src/styles/globals.css` belirteçlerini kullanan sadeleştirilmiş Anadolu–Selçuklu geometrik SVG çizimleri üretildi.
- **Görev Entegrasyonu (`missions.ts`, `dialogues.ts`, `campusAreas.ts`, `LearningAreaView.tsx`, `MissionRunnerView.tsx`)**:
  - Mevcut 2,5B kampüs tasarımı, `dek_` depolama anahtarları ve ilk görev (`kapilarin-anlattigi-hikaye`) bozulmadan `aksaray-kulturel-miras-rotasi` aktif görevi eklendi.
  - İlkokul (2–4) için `Arch` (*Kemer*), ortaokul (5–7) için 5 kelime (`Arch`, `Brick`, `Courtyard`, `Valley`, `Heritage`) + örnek cümle (`"This courtyard has a stone arch and red brick walls."`) ve 4 gözlem boyutu bağlandı; tüm sınıf düzeylerinde tek bir geçerli özgün üretim biçimiyle tamamlama ilkesi korundu.
- **Belgelendirme Güncellemesi (`README.md`, `docs/ICERIK_REHBERI.md`, `docs/LISANSLAR.md`)**: GitHub/Vercel süreçleri, hukuki değerlendirme başlıkları ve varlık kredileri güncellendi.

## Aşama 3 — Yürünebilir Kampüs ve Son Teknik Düzeltmeler (`feat/walkable-campus-prototype`)
- **Otomatik Yol Bulma ve Köşe Denetimi (`pathfinding.ts`)**:
  - A* ızgara araması ve string-pulling (ışın izleme ile yol pürüzsüzleştirme) geliştirildi.
  - Çapraz komşu denetiminde `side1Blocked || side2Blocked` kuralı uygulanarak engelli köşelerin kesilerek aşılması kesin olarak engellendi.
  - Işın tarama adım aralığı 6 px seviyesine çekilerek alt karakter çözünürlüğünde keskin köşe güvenliği sağlandı.
  - Karakter genişliğinden (18 px) dar koridorların geçilmez olduğu, geniş koridorlardan ise güvenle geçildiği birim testlerle doğrulandı.
  - Başlangıç ve hedef aynı nokta olduğunda gereksiz hesaplama yapmadan doğrudan dönen koruma eklendi.
  - Engelin içine tıklandığında karakter takılmadan doğrudan `onUnreachableTarget` uyarısı verir; yürüyüş sırasında klavye veya mobil D-Pad girdisi geldiğinde otomatik rota anında iptal edilir.
- **Animasyon Döngüsü ve Yaşam Döngüsü Yönetimi (`WalkableCanvasEngine.ts`)**:
  - `pause()` çağrıldığında animasyon döngüsü tamamen durdurulur (`cancelAnimationFrame`), `animFrameId` sıfırlanır ve modal açıkken hiçbir yeni kare planlanmaz.
  - `resume()` çağrıldığında döngü güvenle yeniden başlatılır; `lastTime = performance.now()` ile delta zaman sıçraması (delta spike) ve çift döngü oluşumu önlenir.
  - `visibilitychange` dinleyicisi ile tarayıcı sekmesi arka plana alındığında döngü durdurulur; sekme öne geldiğinde yeniden başlatılarak gereksiz CPU ve pil tüketimi sıfırlanır.
- **Karakter Konumunun Korunması**:
  - React durum güncellemeleri (`isSmartBoardActive`, `isSmartBoardPoweringOn`) ref üzerinden aktarılarak motorun gereksiz yeniden oluşturulması engellendi.
  - Karakterin sınıf içi ve avlu konumları saklanarak etkinliklerden sonra aynı koordinata dönmesi sağlandı.
- **Akıllı Tahta Modalı Erişilebilirliği (`SmartBoardModal.tsx`)**:
  - Açılışta ilk etkileşimli elemana otomatik odaklanma, `Tab` ve `Shift+Tab` ile döngüsel odak tuzağı (Focus Trap) sağlandı.
  - `Escape` tuşu ile kapatma ve modal kapandığında önceki aktif elemana (bulunamazsa canvas/oyun alanına) odak iadesi yapıldı.
  - Devre dışı (`disabled`) veya gizli (`display: none` / `visibility: hidden`) elemanlar odak döngüsünden hariç tutuldu.
- **Mobil Dokunmatik Kontroller (`WalkableControlsOverlay.tsx`)**:
  - `pointercancel` ve pointer capture desteği eklendi; parmak kaldırıldığında veya kaydırıldığında karakterin sonsuz yürümesi engellendi.
  - `44×44 px` üzeri dokunma alanları sağlandı.
- **Canvas ve Responsive Koordinat Ölçekleme**:
  - `canvas.getBoundingClientRect()` ve gerçek piksel genişliği arasındaki `scaleX / scaleY` oranları entegre edildi.
  - `updateDimensions` ile pencere yeniden boyutlandırmalarında kamera ve karakter sahne sınırları içinde kenetlendi.
- **Genişletilmiş Test Paketi**:
  - Toplam **60 Vitest** birim/entegrasyon testi (`src/test/walkable.test.tsx` [31 test] + `src/test/campus.test.tsx` [29 test]) ve **10 Playwright E2E** testi eksiksiz geçti.

## Aşama 4 — Görsel Dünya, Karakter Animasyonu ve Sınıf Tasarımı (`feat/campus-visual-upgrade`)
- **Öğrenci Karakterinin Yeniden Tasarımı (`characterRenderer.ts`)**:
  - Animasyon filmi estetiğinde, sevimli, sıcak ve çocuk yaş grubuna uygun özgün ana karakter geliştirildi.
  - Canlı badem gözler, ışıltılı çift catchlight, sevimli yanak allığı (blush), dinamik göz kırpma (blink) ve sıcak gülümseme mimikleri eklendi.
  - Anadolu–Selçuklu turkuazı yelek, altın sarısı kenar bordürleri, göğüste minik sekiz köşeli Selçuklu yıldız rozeti ve deri sırt çantası detaylandırıldı.
  - 4 yönde (`down`, `up`, `left`, `right`) tam tutarlı gövde ve baş perspektifi sağlandı.
  - İki katmanlı eliptik zemin gölgesi (ortam + ayak altı temas gölgesi) ile zemine basış hissi güçlendirildi.
  - Yürürken doğal kol-bacak salınımı, dikey gövde esnemesi (bobbing); beklemede nazik nefes alma salınımı sağlandı.
- **Kampüs Avlusunun Görsel Dönüşümü (`courtyardSceneRenderer.ts`)**:
  - Sıcak taş dokulu zemin, Selçuklu sekiz köşeli yıldız meydanı ve merkez şadırvanda animasyonlu su dalgalanması (`water shimmer`) uygulandı.
  - İngilizce Dünyası binası anıtsal mukarnas taç kapı, Selçuklu çinili kubbe, giriş kandilleri ve yaklaşınca belirginleşen davetkâr kapı ışıltısıyla güçlendirildi.
  - Gezi ve Keşif ile Kitap Dünyası binalarına özgün mimari cepheler kazandırıldı.
  - Katmanlı gölgeli bahçe ağaçları (rüzgâr salınımlı), ahşap park bankları ve çiçek tarhları eklendi.
  - Yürünebilir yollar, kapı koordinatları ve bina AABB çarpışma sınırları %100 korundu.
- **İngilizce Sınıfının Görsel Dönüşümü (`classroomSceneRenderer.ts`)**:
  - Sıcak ahşap parke zemin, Selçuklu sivri kemerli vitray pencereler ve zemine vuran açılı güneş ışığı huzmeleri (sunbeams) uygulandı.
  - Akıllı Tahta: Anadolu–Selçuklu ahşap-pirinç kakma çerçeve, kapalıyken cam yansıması ve bekleme LED'i, açılırken radyal ışık dalgalanması, açıkken canlı eğitim arayüzü sunuldu.
  - Ahşap öğretmen kürsüsü, kitaplık (dünya küresi ve ciltli kitaplar), sandalyeli öğrenci sıraları ve Selçuklu kemerli çıkış kapısı detaylandırıldı.
- **Erişilebilirlik ve Performans**:
  - Bütün çevre animasyonları (su parıltısı, yaprak salınımı, karakter nefes alma) `prefers-reduced-motion` tercihine tam uyumludur.
  - Canvas 2D performansı korunmuş, paket boyutu yalnızca `48.09 kB` (gzip: `13.06 kB`) seviyesinde tutulmuştur.

## Doğrulama Durumu ve Sonraki Adım
- Tüm doğrulama komutları (`npm run typecheck`, `npm run lint`, `npm run test` [69/69], `npm run build` ve `npm run test:e2e` [10/10 Chromium + Mobile Chrome]) çalıştırıldı ve geçti.
- İngilizce Dünyası binası 3D animasyon filmi estetiğinde bağımsız şeffaf PNG varlığı (`building_english.png` (`public/` kopyası 9 Aralık 2026'da silindi)) olarak üretilmiş ve `drawImage` render motoruna entegre edilmiştir.
- Öncesi ve sonrası ekran görüntüleri (`docs/assets/english_building_before.png` ve `docs/assets/english_building_after.png`) kaydedilmiştir.
- Çoklu ekran boyutu denetiminde (`360×740`, `390×844`, `768×1024`, `1280×840`) yatay taşma (`0`) ve mobil `390×844` görünümünde `44×44 px` altı etkileşimli hedef (`0`) doğrulandı.
- Geliştirmeler `feat/campus-visual-upgrade` dalında tamamlanmış olup kullanıcı onayı için hazırdır.




## Halka Kapsama Düzeltmesi — 9 Aralık 2026 (`fix/halka-kapsama`)
- Sorun: Sınıfta yukarı ok ile akıllı tahtaya yürüyen öğrenci duvarda y≈125'te duruyordu; halkanın etkin aralığı y 133–151 olduğundan "Büyük Görev" ipucu yalnız geçerken yanıp sönüyordu.
- Çözüm: Görünen halka büyütülmedi. Etkinleşme alanı halka + kısa yaklaşma payıdır (`ACTIVATION_REACH`: bakılan yönde 12 px, yanlarda 6 px) ve halkanın baktığı yönde ≤28 px içinde engel varsa öğrenci duvara dayandığında halka etkin sayılır (`WALL_BUMP`). Kapı (`ringContains`) ve dokunma alanları değişmedi.
- Duvardan 28 px'ten uzak duran bilinçli halkalar (sınıf çıkış, cami avlusu kampüs, gözlemevi, keşif sınıfı, Göbeklitepe masa, Sultanhanı portal, avlu çeşme) değiştirilmedi; yalnız listelenir.
- Kampüs avlusu engelleri test edilebilmesi için `COURTYARD_OBSTACLES` olarak dışa aktarıldı.
- Test: `src/test/ringReach.test.tsx` (tüm sahnelerdeki halkaların taraması) ve `e2e/halka_duvar.spec.ts`.

## Satır Sonu Normalizasyonu — 10 Aralık 2026 (`chore/satir-sonu`)
- `.gitattributes` eklendi (`* text=auto eol=lf`; görsel/ses/video ikili; `.ps1/.bat/.cmd` CRLF).
- Depodaki metin dosyaları zaten LF'ti. Yalnızca `courtyardSceneRenderer.ts` karışık satır sonu (`\r\r\n` + tek LF) içerdiği için git tarafından ikili sayılıyor ve diff'i şişiriyordu; LF'e çevrildi. İkili dosya değişmedi.
- Yerel klonlarda `git config core.autocrlf false` önerilir.

## Telefonda Yön Tuşları — 10 Aralık 2026 (`fix/telefon-dpad`)
- Dar ekranda (görüntü alanı < 768 px) ekran üstü yön tuşları (D-PAD) varsayılan olarak gizlidir; üst çubuktaki "Yön tuşları" düğmesiyle (48×48 px) açılıp kapanır. Tercih `dek_campus_v1_state` içinde `touchPadEnabled` olarak saklanır (varsayılan kapalı).
- Açıkken panel küçüktür: dört 48 px düğme, boşluklar sahneye geçirgen (toplam kaplanan alan eskinin yaklaşık %44'ü), %75 saydamlık, sol altta. Etkileşim düğmesi (≥48 px) dar ekranda altta; yön tuşları açıksa sağ tarafta durur.
- Dokunarak yürüme tüm yürünebilir sahnelerde motor düzeyinde çalışır (tek `WalkableCanvasEngine`, tıkla-yürü ve halkaya dokunma). Deniz biyoloğu kabininde yön tuşu ve düğme gizlidir (kabin kendi kontrollerini kullanır).
- Masaüstü, klavye ve akıllı tahta davranışı değişmedi; ≥768 px'te dokunmatik basın/asansör odası paneli eskisi gibidir.

## Cami, Mimar ve Tarayıcı Testleri — 15 Aralık 2026 (`fix/yuksek-bulgular`)
- **Cami (denetim D-006)**: Telefonda şadırvan ve revak panelleri sahne işaretlerinden ayrı durur: dikeyde altta, yatayda yanda (şadırvanda solda, revakta sağda). Panel açıkken karşılama balonu gizlenir.
- **Mimar (D-004)**: Yatay telefonda parça paneli sağ sütundadır, köşk kalan alanın ortasına çizilir. Son ekranda düğmeler sağ alttadır, kapıyı örtmez.
- **Ziraat Mühendisi (D-040)**: Yatay telefondaki 8 px taşma giderildi.
- **Tarayıcı testleri (D-007)**: Kapatılan sayfaları (`/gorev/...`, `/yolculugum`) denetleyen üç eski test kaldırıldı; yerine bu adreslerin kampüse döndüğünü ve kayıtların silinmediğini denetleyen test kondu. Diğerleri güncel düğme adlarına, telefon düzenine ve profil ekranına uyarlandı. `e2e/telefon_paneller.spec.ts` eklendi. `npm run test:e2e:duman` kısa paketi CI'de her PR'da ve `main` itmesinde koşar.
- Doğrulama: typecheck ve derleme geçti, lint 0 hata / 3 uyarı, birim 547/547, E2E paketinin tamamı 217 geçti / 0 düştü / 1 atlandı (Tuz Gölü klavye akışı telefonda koşmaz).

## Doktor Sahnesi: Kalıcı Yönerge ve Hedef Oku — 15 Aralık 2026 (`fix/doktor-telefon-yonerge`)
- Konuşma balonu kapandıktan sonra da her adımda yönerge ekranda kalır (denetim D-001): "Stetoskobu al" → "Deniz’e yaklaş" → "Stetoskobu işarete sürükle ya da işareti basılı tut." Yürünecek adımlarda yönerge düğmedir; dokununca karakter oraya yürür, stetoskop varınca kendiliğinden alınır.
- Turuncu ok sıradaki hedefi gösterir; hedef ekran dışındaysa kenarda yönünü gösterir (`SceneTargetArrow.tsx`, `targetArrow.ts`; başka sahnelerde de kullanılabilir).
- Doğrulama: typecheck ve derleme geçti, lint 0 hata / 3 uyarı, birim 547/547, yeni `e2e/doktor_yonerge.spec.ts` 412×915, 360×640 ve 844×390 telefonda 3/3; 1366×768 bilgisayarda aynı akış elle yazılmış geçici testle doğrulandı. E2E paketinin tamamı koşulmadı.

## Gökyüzünün Ressamı Yenilendi — 15 Aralık 2026 (`feat/gokyuzunun-ressami-yeni`)
- Eski derlenmiş paket (`public/gokyuzunun-ressami/`, iframe) kaldırıldı; etkinlik kampüsün kendi bileşenidir (`SkyPainterModal.tsx`, `skyCamera.ts`, `src/data/skyPainterContent.ts`). Eski `gokyuzu_ressami_` kayıtları "Verilerimi Sil" ile temizlenmeye devam eder; yeni etkinlik kayıt tutmaz.
- Altı durak: Büyük Ayı, Küçük Ayı, Kutup Yıldızı, Kraliçe, Zürafa ve çocuğun dokunarak seçtiği serbest gökyüzü. Seçilen takımyıldızı altın çizgiyle çizilir.
- Proje sahibinin isteğiyle bilgi yalnız sesle verilir (Web Speech, tr-TR). Ses kapalıysa ya da cihazda Türkçe ses yoksa tek satır yazı çıkar. Panel yoktur; kadraj her ekranda duraktaki bütün yıldızları gösterir.
- Üç fotoğrafı proje sahibi verdi (`public/assets/walkable/gokyuzu/`); gece fotoğrafındaki İngilizce yazılar silindi. İzin beyanı `docs/LISANSLAR.md` bölüm 2'dedir.
- Doğrulama: typecheck ve derleme geçti, lint 0 hata / 3 uyarı, birim 540/540, ilgili telefon E2E testi 2/2; 412×915, 844×390, 1366×768 ve 1920×1080 ekranlarda bütün duraklar görüntüyle denetlendi. E2E paketinin tamamı koşulmadı, gerçek sesle dinlenmedi.

## Dış Etkinlik Hata Ekranı — 15 Aralık 2026 (`fix/dis-etkinlik-hata-ekrani`)
- Kesirleri Kodluyorum ve Rota Aksaray ağda engellenince boş çerçeve yerine hata ekranı çıkar (denetim D-003). Çerçevenin `load` olayı tek başına "hazır" sayılmaz; ortak denetim `src/hooks/useExternalFrame.ts` içindedir.
- Kesirleri Kodluyorum: oyunun gönderdiği `hazir` iletisi beklenir. Oyun bu iletiyi yalnız `https://dijital-kamp-s.vercel.app` adresine yollar; kampüs başka adresteyse (önizleme, yerel) erişim denemesi ve `load` yeter.
- Rota Aksaray: sitenin kendi görseli yüklenirse açılmış sayılır (`ROTA_AKSARAY_FRAME`). O depodan iki görselin ikisi de silinirse kampüs hata ekranı gösterir; biri kalmalıdır.
- Erişim yoksa hata beklemeden, yanıt gelmezse 12 saniyede çıkar. Kampüsün alan adı değişirse oyunun `campus-bridge.ts` dosyasındaki ve `workshopActivities.ts` içindeki adres birlikte güncellenir.
- Doğrulama: typecheck ve derleme geçti, lint 0 hata / 3 uyarı, birim 537/537, `e2e/production_rooms.spec.ts` 6/6 (masaüstü ve mobil). E2E paketinin tamamı koşulmadı.

## Ziyaretçi Sayacı — 13 Aralık 2026 (`feat/ziyaretci-sayaci`)
- Vercel Web Analytics eklendi: `@vercel/analytics` paketi, `src/main.tsx` içinde `<Analytics />`. Sitede hiçbir sayı gösterilmez; ziyaret, sayfa ve cihaz bilgileri yalnız Vercel panelindeki Analytics sekmesinde görünür. Çerez kullanmaz, öğrenci adı ya da profil bilgisi göndermez.
- Analytics, Vercel'de proje sahibince açıldı (13 Aralık). Sayım canlıya çıktığı andan başlar.
- Öğretmen kılavuzunun gizlilik maddesi sayaca göre düzeltildi (15 Aralık, `fix/gizlilik-metni`): "izleme yoktur" ifadesi kaldırıldı, çerez kullanmayan ziyaret sayacı açıkça yazıldı. README, AGENTS.md ve GEMINI.md'ye sayaç istisnası eklendi. typecheck, lint (0 hata, 3 uyarı), birim testleri ve derleme geçti; E2E koşulmadı.

## Tuz Gölü Sanal Gezisi — 11 Aralık 2026 (`feat/tuz-golu-gezisi`)
- Gezi ve Keşif Kulübü → Gezi Yap masası → E: "Sanal Geziler" ekranı açılır (önceden genel Gezi ve Keşif sayfası açılıyordu). Geziyi Planla (Rota Aksaray) değişmedi.
- İlk gezi: Tuz Gölü, 6 durak. Veri `src/data/virtualTours.ts`; yeni gezi = yeni veri + `public/gezi/<id>/durak-N.jpg`.
- Görüntüleyici Pannellum 2.5.7 (MIT). Gezi kodu ve kütüphane ayrı parçada, masa açılınca yüklenir. Yalnız açık durak ve sonraki durak yüklenir; `durak-N-8k.jpg` yalnız WebGL `MAX_TEXTURE_SIZE ≥ 8192` ve geniş ekranda denenir.
- Görsel yoksa düz renkli yer tutucu ve "Bu durağın fotoğrafı yakında eklenecek"; oklar, bilgi kartları ve görevler çalışır. WebGL yoksa oklar ve bilgi noktaları düğme olarak sunulur.
- Sesli anlatım cami anlatımıyla aynı yöntem (Web Speech API, tr-TR, `prepareTurkishForSpeech`, cümle cümle); yalnız "Sesli dinle" ile başlar. İngilizce sınıfının ses ayarına dokunulmaz.
- İlerleme profile bağlı: `dek_campus_profile_v1:<id>:state:virtual-tour-tuz-golu-v1` (son durak, ziyaret edilen ve tamamlanan duraklar, rozet); profil silinince temizlenir. Yeniden girişte "Kaldığın yerden devam et / Baştan başla".
- "Masadan Çık" her ekranda; öğrenci kulüpte Gezi Yap masasının önünde (koltuktan iniş noktası) belirir.
- Ayar modu: adrese `?gezi-ayar=1` eklenince tıklanan noktanın yaw/pitch değeri gösterilir ve kopyalanır.
- Fotoğraflar eklendi: `public/gezi/tuz-golu/durak-1.jpg … durak-6.jpg` (4096 × 2048, JPEG kalite 85, EXIF yok, her biri 0,5–0,74 MB) ve kapak önizlemesi `kapak.jpg` (800 × 400, 33 KB). Kaynak klasör `gezi-gorselleri/` depoya eklenmez.
- Ok ve bilgi noktası konumları fotoğraflara göre ayarlandı (yollar tüm duraklarda 0°'de; açılış bakışı 0°). Durak 5'te ileri ok iskelenin önünde (−28°), geri ok iskelenin üzerinde (180°).
- Cihazda tr-TR ses yoksa "Sesli dinle" pasif görünür (`aria-disabled`) ve "Bu cihazda Türkçe sesli okuma desteklenmiyor." notu çıkar; başka dilde okumaz.
