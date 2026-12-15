# Kâbe Sanal Gezisi — Fotoğraflar ve Doğrulama

Cami harimindeki "Yönü bul" etkinliğinde hedef seçildikten sonra **Kâbe'ye git** düğmesi bu geziyi açar.
Veri: `src/data/virtualTours.ts` → `KABE_TOUR`. Gezi Yap masasının listesinde yer almaz.

## Fotoğraflar (14 Aralık 2026, öğretmen gönderdi)

Klasör: `public/gezi/kabe/`. Fotoğraflar 360° değil, düz fotoğraftır; her durakta `photo` alanı vardır
ve görüntüleyici yalnız fotoğrafın içinde gezdirir (Pannellum kısmi görsel: `haov`/`vaov`, uzun kenar 90°).

| Dosya | Durak | Kaynak dosya | Boyut |
|---|---|---|---|
| `durak-1.jpg` | Mescid-i Haram'ın Haritası | kabe tanıtım (etiketli şema) | 4096 × 2656 |
| `durak-2.jpg` | Mescid-i Haram'a Giriş | giriş | 3072 × 4096 |
| `durak-3.jpg` | Avludan Kâbe | kabe avlu | 4096 × 2315 |
| `durak-4.jpg` | Hacerü'l-Esved Köşesi | hacerul esved | 4096 × 3073 |
| `durak-5.jpg` | Kâbe'nin Kapısı | kabe kapısı | 3075 × 4096 |
| `durak-6.jpg` | Makam-ı İbrahim | makamı ibrahim | 4096 × 3072 |
| `durak-7.jpg` | Zemzem (müzedeki eski kuyu ağzı) | zemzem | 4096 × 3072 |
| `durak-8.jpg` | Safa ile Merve | safa merve | 4096 × 2713 |
| `kapak.jpg` | Kapak | kabe tepeden çekim (kırpıldı) | 800 × 400 |

- Kullanım hakkını öğretmen onayladı (14 Aralık 2026).
- "kabe avlu" görseli gerçek bir fotoğraf olmayabilir (boş avlu, arkada yakın dağlar); değiştirmek için `durak-3.jpg` yerine yeni dosya koymak yeterli.
- Ok ve bilgi noktaları fotoğraf üzerindeki oranlarla (`photoInfo`, `photoArrows`) yerleştirildi; ileri ok sağ altta, geri ok sol altta.

## Gerçek 360° görünümler (Google Haritalar)

Üç durakta "Gerçek 360° görünüm" düğmesi var. Düğmeye basınca Google Haritalar'ın ücretsiz "Haritayı yerleştir"
çerçevesi açılır (API anahtarı gerekmez). Çerçeve yalnız düğmeye basınca yüklenir. Görünümler ziyaretçilerin
Google Haritalar'a yüklediği 360° fotoğraflardır; yüzü yakın görünen insanlar az olanlar seçildi, ama kalabalık
fotoğraflardır. Veri: `KABE_TOUR` içinde her durağın `streetView` alanı.

| Durak | Google Haritalar fotoğraf kimliği | Çeken | Tarih |
|---|---|---|---|
| durak-2 Giriş (Kral Abdülaziz Kapısı, gece) | `CIHM0ogKEICAgIC4xrHs5QE` | Afyan Mat Rawi | Ağustos 2017 |
| durak-3 Avludan Kâbe (tavaf alanı, akşam) | `CIHM0ogKEICAgID4idqzdA` | İsa ÖZTAŞ | Nisan 2017 |
| durak-8 Safa ile Merve (sa'y yolu, yeşil ışıklı bölüm) | `CIHM0ogKEICAgID4r8mFbA` | Gazaly Samsadeen | Ocak 2017 |

- Bir görünüm Google Haritalar'dan kaldırılırsa çerçeve boş kalır; o durağın `streetView` alanı silinmeli ya da
  yeni bir kimlik yazılmalıdır.
- Hacerü'l-Esved, Kâbe'nin kapısı, Makam-ı İbrahim ve Zemzem için uygun, yakından insan yüzü göstermeyen bir
  görünüm bulunamadı.

## Öğretmen doğrulaması bekleyen metinler

Bilgi kartları, görevler ve "Öğrendiklerim" satırları `KABE_TOUR` içinde. Dinî içerik olduğu için yayından önce
öğretmen (ve gerekirse din kültürü öğretmeni) tarafından okunmalıdır. Rivayete dayanan bilgiler "inanılır",
"anlatılır" diye yazıldı.
