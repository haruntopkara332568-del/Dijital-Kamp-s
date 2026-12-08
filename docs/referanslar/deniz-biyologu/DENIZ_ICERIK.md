# Deniz Biyoloğu — "Kayalık Kıyının Canlı Haritası" İçerik ve Öğretmen Notu

> [!IMPORTANT]
> **Öğretmen doğrulaması gerekir:** Aşağıdaki tüm canlı bilgileri `src/data/marineBiologistContent.ts` dosyasında `kaynakDogrulandi: false` olarak işaretlenmiştir. Sınıf içi kullanımda veya yayın öncesi alan/sınıf öğretmeni tarafından doğrulanmalıdır (`TODO: kaynak doğrulanacak`).

## 1. Etkinlik Akışı ve Tüm Metinler

### Açılış (Mentor sesli, sırayla)
1. "Merhaba, ben deniz biyoloğuyum."
2. "Su altı kamerasıyla kıyıyı incele. Gördüğün canlıları haritaya sen kaydet."
3. "Soldan bir gözlem alanı seç, kamerayı oraya çevirelim."

### Gözlem Alanları (herhangi sırayla seçilir)
- **Kayalık yüzey**
- **Kumluk zemin**
- **Deniz çayırı**

### Yönlendirme ve Geri Bildirim Metinleri (puan, rozet ve "yanlış" dili yoktur)
- **Alan seçilince:** "<Alan adı> alanına baktık. Kamerayı gezdir, bir canlıya yaklaşıp fotoğrafını çek."
- **Çerçevede canlı yoksa:** "Çerçevede henüz bir canlı yok. Kamerayı biraz gezdirelim."
- **Yakınlaşma yetersizse (< 1,6×):** "Biraz daha yakınlaşalım."
- **İpucu (düğme veya 15 sn hareketsizlik):** "Şuralarda küçük bir hareket var gibi."
- **Tanıma adımı:** "Fotoğraftaki canlı hangisi? Kartlardan seçelim."
- **Eşleşen kart:** "Evet, bu bir <canlı>! <bilgi cümlesi>" + **Birlikte tekrar** (sayılmaz, ad vurgulanır ve seslendirilir).
- **Başka kart seçilince:** "Fotoğrafa birlikte tekrar bakalım. <ayırt edici özellik>"
- **Haritaya yerleştirme:** "Bu fotoğrafı haritada <alan adı> bölgesine yerleştirelim."
- **Başka bölge seçilince:** "Bu fotoğrafı <alan adı> alanında çekmiştik. Haritada onu arayalım." (doğru bölge hafifçe parlar).
- **Tekrar fotoğraf:** "Bunu daha önce de görmüştük. Önceki fotoğrafına bakalım." — Düğmeler: `Yenisini kaydet`, `Eskisini koru`.
- **Kıyı Gözlem Haritam başlığı:** `<Ad>'ın Kıyı Gözlem Haritası` (ör. `Ece'nin Kıyı Gözlem Haritası`, `Elif'in Kıyı Gözlem Haritası`).
- **Mentor kapanış:** "Bugün kıyıdaki canlıları buldun, fotoğrafladın ve haritaya kaydettin. Deniz biyologları işte böyle gözlem yapar, belgeler ve yerini not eder."

---

## 2. Canlı Bilgileri (`kaynakDogrulandi: false` — öğretmen doğrulaması gerekir)

### Kayalık yüzey
| Canlı | Bilgi Cümlesi | Ayırt Edici Özellik | Doğrulama |
| --- | --- | --- | --- |
| **Denizyıldızı** | Denizyıldızının genellikle beş kolu vardır. Kayalara tutunarak yavaşça ilerler. | Bu canlının kolları yıldız gibi. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |
| **Deniz kestanesi** | Deniz kestanesinin vücudu dikenlerle kaplıdır. | Bu canlının üzeri diken diken. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |
| **Midye** | Midye iki kabuğu olan bir canlıdır ve kayalara tutunur. | Bu canlı iki kabuklu. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |

### Kumluk zemin
| Canlı | Bilgi Cümlesi | Ayırt Edici Özellik | Doğrulama |
| --- | --- | --- | --- |
| **Yengeç** | Yengeç kıskaçlarıyla ve bacaklarıyla yana doğru yürür. | Bu canlının kıskaçları var. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |
| **Dil balığı** | Dil balığı yassı bir balıktır; kumun üstünde kuma karışarak durur. | Bu canlı yassı ve kuma karışıyor. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |
| **Deniz salyangozu** | Deniz salyangozu kabuğunu sırtında taşır ve yavaşça ilerler. | Bu canlının sırtında kabuğu var. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |

### Deniz çayırı
| Canlı | Bilgi Cümlesi | Ayırt Edici Özellik | Doğrulama |
| --- | --- | --- | --- |
| **İğne balığı** | İğne balığı uzun ve ince vücuduyla çayır yapraklarının arasında saklanır. | Bu canlı uzun ve ince. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |
| **Denizatı** | Denizatı kuyruğuyla çayır yapraklarına tutunur. | Bu canlının kıvrık bir kuyruğu var. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |
| **Yavru balık sürüsü** | Deniz çayırı yavru balıklara saklanacak yer olur. | Bunlar küçük balıklar, birlikte yüzüyorlar. | `kaynakDogrulandi: false` (öğretmen doğrulaması gerekir) |

---

## 3. Sınıf Öğretmeni Notu

- **Hedef düzey:** İlkokul 3–4. sınıf (kısa, somut, en çok 2 cümlelik gözlem dili; yazı yazdırma yoktur).
- **Pedagojik yaklaşım:** Etkinlikte puan, rozet, damga, süre baskısı ve "yanlış" dili bulunmaz. Öğrenci kıyıdaki üç yaşam alanını (kayalık yüzey, kumluk zemin, deniz çayırı) dilediği sırayla inceleyerek bilimsel gözlem döngüsünü (**bul ve fotoğrafla → tanı → haritada yerini not et**) deneyimler.
- **Tahta ve sınıf içi kullanım:**
  - Akıllı tahtada bir öğrenci kamerayı yön tuşlarıyla veya sürükleyerek hareket ettirirken diğer öğrenciler canlının ayırt edici özelliğini sözlü olarak tartışabilir.
  - "Birlikte tekrar" anı puanlanmaz; sınıfça canlının adını söyleyip haritada hangi yaşam alanında bulunduğunu konuşmak için fırsat sunar.
  - Çekilen fotoğraflar yalnızca oturum belleğinde tutulur; cihazda kişisel veri veya fotoğraf saklanmaz.
- **Erişilebilirlik:** Tam klavye desteği (`Ok tuşları`, `+`/`-`, `Space`/`Enter`, `Tab`, `Esc`), `aria-live` ekran okuyucu duyuruları, isteğe bağlı kapatılabilir kısık su altı ortam sesi ve azaltılmış hareket (`prefers-reduced-motion`) desteği bulunur.
