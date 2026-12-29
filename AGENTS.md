# AGENTS.md — Dijital Eğitim Kampüsü Çalışma Kuralları

Bu belge, projede çalışan tüm geliştiriciler ve yapay zekâ kodlama araçları (Antigravity, Gemini, Claude vb.) için bağlayıcıdır. Belge **bugünkü yapıyı** anlatır. Burada yazmayan eski bir yapıyı (2–7. sınıf, ortaokul içeriği, eski bina adları, eski giriş akışı) geri getirmeyin.

## 1. Proje Amacı ve Kapsamı
- **Hedef kitle**: İlkokul 2, 3 ve 4. sınıf öğrencileri (`SUPPORTED_GRADES = [2, 3, 4]`, `src/types/campus.ts`).
- **Şu an yalnız 3. sınıf açık**: `src/data/gradeSelectionConfig.ts` içinde `AKTIF_SINIFLAR = [3]` ve `SINIF_SECIMI_ACIK = false`. 2. veya 4. sınıfı açmak, sınıf seçimini geri getirmek ya da ortaokul (5–7. sınıf) içeriği eklemek proje sahibinin açık kararı olmadan yapılmaz.
- **Kişisel veri ilkesi**: Öğrenciden ad, soyad, e-posta, telefon, adres, fotoğraf, konum, mikrofon veya kamera izni istenmez. Öğrenci yalnız bir takma ad ve karakter seçer. Tuz Kristali etkinliğindeki "Kristali Masaya Koy" düğmesi de öğretmenin telefonu içindir: Chrome artırılmış gerçeklik iznini kendisi sorar, kamera görüntüsünü sayfaya vermez (W3C WebXR AR Module). `getUserMedia` kullanılmaz.

## 2. Ana Deneyim: Yürünebilir Kampüs
- Öğrenci `/yuruyus` sayfasında karakteriyle avluda yürür ve binalara girer. Motor `src/features/walkable/` altındadır (canvas motoru `engine/WalkableCanvasEngine.ts`, ana görünüm `WalkableCampusView.tsx`).
- **Binalar** (adlar tek kaynaktan gelir: `src/data/brandConfig.ts` → `CAMPUS_BUILDING_NAMES`; bina adını koda elle yazmayın):
  - **İngilizce Öğreniyorum**: İngilizce sınıfı. 3. sınıf için 5 aşama; her aşamada KEŞFET → ÖĞREN → ÜRET → PAYLAŞ masaları ve akıllı tahta. 4. ve 5. aşama Sultanhanı Kervansarayı'nda, Alex adlı turistle geçer.
  - **Hayalden Gerçeğe**: Meslek keşif sınıfı (astronot, doktor, veteriner hekim, pilot, mimar, itfaiyeci, trafik polisi, arkeolog, yazılım mühendisi, bilim insanı, ziraat mühendisi, deniz biyoloğu). Meslek listesi: `src/data/discoveryCareerConfig.ts`.
  - **Keşif Merkezi**: Salon, Atölye (etkinlik masası: Kesirleri Kodluyorum ve Tuz Kristali), Gezi Kulübü (Tuz Gölü sanal gezisi, Rota Aksaray) ve Basın ve Yayın Kulübü (Külliye Gazetesi, Merak Dergisi). Eski adları ("Keşif ve Üretim Merkezi", "Kitap ve Hikâye Dünyası") geri yazmayın.
  - **Yerden Göklere**: Gözlemevi; Dünya–Güneş–Ay deneyleri, Güneş Sistemi, Samanyolu ve Gökyüzünün Ressamı.
  - **Kızıl Minareli Cami**: Avlu ve harim etkinlikleri.
- Bina kapıları ve etkileşim halkaları `src/data/interactionPoints.ts` içindedir.
- **Telefon ve tablet**: Dar ve yatay telefonda sade düzen kullanılır (`src/features/walkable/phoneLayout.ts`). Dokunmatik cihazda "[E]" gibi klavye ipuçları `keyHintText` ile gizlenir. Yön tuşları her dokunmatik ekranda öğrencinin tercihiyle açılıp kapanır (`touchPadVisibility.ts`).

## 3. Klasör ve Modül Yapısı
- `index.html`, `src/main.tsx`: Vite SPA girişi.
- `src/app/`: Sağlayıcılar (`CampusProviders.tsx`) ve yönlendirme (`router.tsx`). Sayfalar: `/`, `/harita`, `/yuruyus`, `/alan/:id`, `/gorev/:id`, `/yolculugum`, `/ogretmen` (öğretmen kılavuzu), `/tuz-kristali` (Tuz Kristali etkinliğinin kısa adresi), `/tasarim-sistemi`.
- `src/data/`: Tüm içerik, metin, koordinat ve ayarlar. İçerik bileşen içine gömülmez.
- `src/features/`: Özellik modülleri (`walkable`, `missions`, `press-club`, `virtual-tours`, `teacher-guide`, `profile` vb.). Eski harita, karşılama ve yolculuk görünümleri 17 Aralık 2026'da silindi (D-033); `/harita` ve `/yolculugum` kampüse yönlendirir.
- `src/components/`: Ortak arayüz bileşenleri ve özgün SVG'ler.
- `src/services/`: Seslendirme (`speech.ts`), cihaz içi depolama (`storage.ts`) ve ilerleme kayıtları.
- `src/test/`: Vitest birim testleri. `e2e/`: Playwright testleri (masaüstü ve Mobile Chrome).
- `public/`: Hazır paketler. `public/gunes-sistemi/`, `public/samanyolu/` ve `public/gezi/` hazır paketlerdir; derlenmiş dosyalar elle düzenlenmez. Gökyüzünün Ressamı paket değildir: `SkyPainterModal.tsx` ve `src/data/skyPainterContent.ts`.
- `docs/`: Durum (`DURUM.md`), test raporu, mimari, içerik rehberi, lisanslar.

## 4. Mimari ve Güvenlik Kuralları
1. **Ağ kısıtı**: Uygulama kendi alan adından yüklenir. Google Fonts, harici CDN, analitik veya izleyici eklenmez. Tek istisna, proje sahibinin onayladığı çerezsiz ziyaret sayacı Vercel Web Analytics'tir (`src/main.tsx`); sahibinin onayı olmadan kaldırılmaz veya kapsamı genişletilmez. Başka siteyi çerçeve içinde açan yerler bellidir (Rota Aksaray, Atölye'deki Kesirleri Kodluyorum); yenisi proje sahibinin onayıyla eklenir.
2. **Cihaz içi depolama**: Tercih ve ilerlemeler `dek_` önekli `localStorage` anahtarlarında (`dek_campus_v1_state`, `dek_campus_profiles_v1`, `dek_campus_active_profile_id_v1`), çizimler `IndexedDB` (`dek_campus_db`) içinde tutulur. Anahtar adları değiştirilmez.
3. **Verilerimi Sil**: Yalnız `dek_` önekli anahtarları ve `dek_campus_db` veritabanını temizler; iki adımlı ve vazgeçilebilir onay ister.
4. **Onaylı metinler**: Karşılama metni ve görev metinleri veri dosyalarındaki biçimiyle korunur.
5. **Bilgi doğruluğu**: Kaynağı doğrulanmamış tarihî, kültürel veya bilimsel bilgi öğrenciye sunulmaz.
6. **Erişilebilirlik**: Her etkinlik fareyle, dokunarak ve klavyeyle bitirilebilir. Seslendirme kapalıyken metinden devam edilebilir.

## 5. Değişiklik ve Yayın Akışı
- Her değişiklik ayrı bir dalda yapılır. Vercel yalnız `main` dalını yayımlar; `fix/`, `feat/`, `feature/`, `chore/`, `denetim/`, `docs/`, `review/` ve `claude/` dalları yayın üretmez (`vercel.json` → `git.deploymentEnabled`; ücretsiz planın 10 GB yayın deposu dolmasın diye). Değişiklik proje sahibine ekran görüntüsüyle gösterilir. Önizleme bağlantısı gerçekten gerekirse dal adı `onizleme/` ile başlatılır.
- `main` dalına birleştirme (canlı yayın) **yalnız proje sahibinin açık onayıyla** yapılır.
- Birleştirme öncesi: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`; gerektiğinde `npm run test:e2e`. Gerçek sonuçlar `docs/DURUM.md` ve `docs/TEST_RAPORU.md` dosyalarına yazılır.

## 6. Yapılmayacaklar
- Eski 2–7. sınıf yapısını, sınıf seçimini ya da ortaokul içeriğini geri getirmek.
- Bina adlarını değiştirmek veya eski adları geri yazmak.
- `public/gunes-sistemi/` ve `public/samanyolu/` içindeki derlenmiş dosyaları elle düzenlemek.
- Öğretmen paneli, üyelik/hesap sistemi, herkese açık galeri, sıralama tablosu, mesajlaşma, reklam veya takip eklemek (onaylı ziyaret sayacı için bkz. §4.1).
- Yapay zekâ API'si (`@google/genai` vb.) ya da sunucu veritabanı bağlamak.
- İşlevsiz düğme veya "Yakında" yazan sahte etkileşim eklemek. İki bilinçli istisna vardır; bunlar tıklanamaz (pasif) durum etiketidir, sahte etkileşim değildir: sınıf panosunda henüz açılmayan sınıflar (`GradeBoardModal`) ve mihraptaki pasif "Kâbe'ye git" düğmesi (`MOSQUE_*`, `comingSoon`). Yenisi eklenmez.
- Çalıştırılmamış testi geçmiş gibi raporlamak.
