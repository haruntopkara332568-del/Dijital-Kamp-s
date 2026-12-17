# Dijital Eğitim Kampüsü

İlkokul 2–4. sınıf öğrencileri için hazırlanan, Aksaray ve Anadolu kültüründen esinlenen, cihaz içinde çalışan yürünebilir dijital öğrenme kampüsü. **Şu an yalnız 3. sınıf içeriği açıktır** (`src/data/gradeSelectionConfig.ts`).

Geliştirme kuralları için önce [AGENTS.md](AGENTS.md) dosyasını okuyun.

## Kampüste Neler Var
- **Giriş ve avlu**: Öğrenci takma adını ve karakterini seçer, `/yuruyus` sayfasında avluda yürüyerek binalara girer. Fareyle, dokunarak ve klavyeyle oynanır; telefonda sade düzen ve isteğe bağlı yön tuşları vardır.
- **İngilizce Öğreniyorum**: 3. sınıf için 5 aşamalı İngilizce sınıfı (KEŞFET → ÖĞREN → ÜRET → PAYLAŞ masaları, akıllı tahta, Sultanhanı'nda Alex ile konuşma).
- **Hayalden Gerçeğe**: 12 meslekle keşif sınıfı (astronottan deniz biyoloğuna).
- **Keşif Merkezi**: Atölye, Gezi Kulübü (Tuz Gölü sanal gezisi, Rota Aksaray) ve Basın ve Yayın Kulübü (Külliye Gazetesi, Merak Dergisi).
- **Yerden Göklere**: Gözlemevi; Dünya–Güneş–Ay deneyleri, Güneş Sistemi, Samanyolu ve Gökyüzünün Ressamı.
- **Kızıl Minareli Cami**: Avlu ve harim etkinlikleri (kitabe, pusula vb.).
- **Öğretmen kılavuzu**: `/ogretmen` sayfasında öğretmenler için binaları ve etkinlikleri anlatan kılavuz.
- **Gizlilik**: Uygulamanın kendi içeriği kişisel veri toplamaz; kayıtlar tarayıcıda (`localStorage` + `IndexedDB`) tutulur ve iki adımlı "Verilerimi Sil" ile temizlenir. Sitenin kaç kez ziyaret edildiğini görmek için çerez kullanmayan, kişileri tanıtmayan bir ziyaret sayacı (Vercel Web Analytics) kullanılır. "Rota Aksaray" ve atölye masasındaki bazı etkinlikler başka web sitelerini çerçeve içinde açar; o sitelerin veri davranışı ayrıca kontrol edilmelidir.

Bina adları tek kaynaktan gelir: `src/data/brandConfig.ts`.

## Kurulum ve Komutlar
```bash
npm ci
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

## GitHub Üzerinden Sürüm Yönetimi ve Güncelleme Süreci
- **Depo Yapısı ve Sürüm Sabitleme**: Proje kaynak kodları, çalışma zamanı Node.js sürümü (`.nvmrc` içinde `22`, `package.json` `engines` alanında `>=22.0.0 <23.0.0`) ve bağımlılık kilidi (`package-lock.json`) GitHub deposunda sürüm denetimi altında tutulur. `node_modules/`, `dist/`, `.env*` ve geçici test çıktıları `.gitignore` ile depo dışında bırakılır.
- **Güncelleme Akışı**:
  1. Yeni içerik, hata düzeltmesi veya iyileştirme çalışmaları ayrı bir geliştirme dalında (`branch`) yapılır; `main` dalına birleştirme yalnız proje sahibinin onayıyla yapılır.
  2. Eğitim içerikleri `src/data/` altında, görsel bileşenler `src/components/svg/` altında ve mimari/durum belgeleri `docs/` altında güncellenir.
  3. Onaylanmış karşılama metni, görev aşamaları (`KEŞFET → ÖĞREN → ÜRET → PAYLAŞ`) ve cihaz içi depolama anahtarları (`dek_campus_v1_state`, `dek_campus_db`) korunur.
  4. Öğrenci geçerli bir özgün ürün oluşturduğunda cihaz depolama hatası yaşansa bile öğrenme görevinden başarısız sayılmaması; ancak çalışmanın kalıcı kaydedilemediğinin açıkça bildirilip PNG indirme seçeneğinin sunulması ilkesi sürdürülür.
- **Birleştirme Öncesi Doğrulama**: Değişiklikler `main` dalına alınmadan önce yerel ortamda veya CI üzerinde aşağıdaki kontrollerin eksiksiz geçmesi gerekir:
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm run lint` (`eslint .`)
  - `npm run test` (`vitest run`)
  - `npm run build` (`vite build`)
  - `npm run test:e2e` (`playwright test`)
  - Gerçek komut çıktılarının `docs/DURUM.md` ve `docs/TEST_RAPORU.md` dosyalarına işlenmesi.

## Vercel Üzerinden Derleme ve Yayımlama Süreci
- **Statik SPA Yapılandırması (`vercel.json`)**:
  - **Framework**: `vite`
  - **Derleme Komutu (`buildCommand`)**: `npm run build`
  - **Çıktı Dizini (`outputDirectory`)**: `dist`
  - **Node.js Sürümü**: `.nvmrc` (`22`) ve `package.json` `engines` tanımı ile uyumlu `22.x`.
  - **İstemci Yönlendirme (`rewrites`)**: Tüm alt rotaların (`/harita`, `/yuruyus`, `/alan/:id`, `/gorev/:id`, `/yolculugum`, `/ogretmen`) doğrudan tarayıcıdan açıldığında hata vermemesi için `/(.*) -> /index.html` kuralı tanımlıdır.
  - **Güvenlik Başlıkları (`headers`)**: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` ve `Permissions-Policy: camera=(), microphone=(), geolocation=()` başlıkları `vercel.json` içinde yapılandırılmıştır.
- **Yayımlama Adımları**:
  1. GitHub deposu Vercel projesine bağlanır ve kök dizin proje kökü olarak bırakılır.
  2. İlk sürüm tamamen istemci tarafında çalıştığı için zorunlu bir sunucu ortam değişkeni veya API anahtarı bulunmaz (`.env.example` yalnız bunu not eder).
  3. Özellik dallarına açılan her Pull Request için Vercel otomatik önizleme yayımı (*Preview Deployment*) üretir; görsel ve rota kontrolleri bu önizleme üzerinden doğrulanır.
  4. `main` dalına yapılan birleştirmeler üretim ortamına (*Production Deployment*) aktarılır. Yayım sonrası giriş ekranı, doğrudan rota erişimleri ve PNG dışa aktarma akışı kontrol edilir.

## Hukuki Değerlendirme Gerektiren Konular
> **Not:** Bu bölüm, uygulamanın kamuya açık yayımı öncesinde ilgili alan uzmanları ve hukuk danışmanları tarafından incelenmesi gereken başlıkları listelemek amacıyla hazırlanmıştır. Burada yer alan maddeler kesinleşmiş bir hukuki uygunluk beyanı, resmî onay iddiası veya bağlayıcı mevzuat yorumu niteliği taşımaz.

1. **Kişisel Verilerin Korunması**:
   - Uygulama tasarım gereği öğrenci adı, soyadı, okul numarası, e-posta, telefon, adres, konum, kamera veya mikrofon verisi istemez; tercihler ve çalışmalar tarayıcı içinde (`localStorage` / `IndexedDB`) tutulur ve iki adımlı "Verilerimi Sil" işleviyle temizlenebilir. Uygulamanın kendi içeriği kişisel veri toplamaz; ziyaret sayısı çerez kullanmayan Vercel Web Analytics ile ölçülür ve bu sayaca öğrenci ya da profil bilgisi gönderilmez. Ancak "Rota Aksaray" ve atölye masasındaki bazı etkinlikler başka web sitelerini çerçeve içinde açar ve o sitelerin veri davranışı ayrıca kontrol edilmelidir.
   - Buna karşın kamuya açık bir eğitim platformu yayını öncesinde; cihaz içi saklanan verilerin uygulanacak kişisel veri mevzuatı kapsamındaki durumu, aydınlatma metni gereksinimi ve ebeveyn/okul bilgilendirme süreçleri hukuk uzmanlarınca değerlendirilmelidir.
2. **Çocukların Dijital Ortamda Güvenliği**:
   - Hedef kitle Türkiye'deki ilkokul 2–4. sınıf öğrencileri olduğundan; yaş grubuna uygunluk, reklamsız yapı (çerezsiz ziyaret sayacı dışında izleyici yoktur), herkese açık paylaşım/mesajlaşma kanallarının kapalı tutulması, cihaz içi seslendirme (`speechSynthesis`) kullanımının erişilebilirlik ve güvenlik boyutu ile veli/öğretmen yönlendirme metinlerinin çocukların çevrim içi güvenliği ilkeleri açısından gözden geçirilmesi gerekir.
3. **İçerik ve Görsel Telif Hakları**:
   - İlk sürümdeki SVG çizimler (`src/components/svg/`) proje kapsamında özgün olarak üretilmiş, tarihî yapılar birebir kopyalanmamış ve açık kaynak bağımlılıkların lisans bilgileri `docs/LISANSLAR.md` dosyasında belgelenmiştir.
   - İlerleyen aşamalarda eklenecek yeni eğitim içerikleri, kültürel anlatımlar, görseller veya örnek metinler için kaynak doğrulaması, alıntı/atıf kuralları ve fikrî mülkiyet hakları ayrıca incelenmelidir.
4. **Vercel Hizmetinin Veri İşleme ve Günlük Tutma Süreçleri**:
   - Uygulama arka uç veritabanı kullanmasa da statik dosyaların dağıtımı sırasında barındırma ve CDN sağlayıcısı olan Vercel altyapısında IP adresi, istek zamanı veya HTTP erişim günlükleri gibi teknik bağlantı verilerinin işlenip işlenmediği, günlük saklama süreleri, sunucu konumları ve hizmet sağlayıcı sözleşme/veri işleme ekleri yayım öncesinde değerlendirilmelidir.

