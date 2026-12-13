# Kâbe Sanal Gezisi — Fotoğraflar ve Doğrulama

Cami harimindeki "Yönü bul" etkinliğinde hedef seçildikten sonra **Kâbe'ye git** düğmesi bu geziyi açar.
Veri: `src/data/virtualTours.ts` → `KABE_TOUR`. Gezi Yap masasının listesinde yer almaz.

## Fotoğraflar (öğretmen hazırlayacak)

Klasör: `public/gezi/kabe/`

| Dosya | Durak | Boyut |
|---|---|---|
| `durak-1.jpg` | Mescid-i Haram'a Giriş | 4096 × 2048, 360° |
| `durak-2.jpg` | Avludan Kâbe | 4096 × 2048, 360° |
| `durak-3.jpg` | Makam-ı İbrahim | 4096 × 2048, 360° |
| `durak-4.jpg` | Hacerü'l-Esved Köşesi | 4096 × 2048, 360° |
| `durak-5.jpg` | Zemzem | 4096 × 2048, 360° |
| `durak-6.jpg` | Safa ile Merve | 4096 × 2048, 360° |
| `kapak.jpg` | Kapak önizlemesi | 800 × 400 |

- 360° fotoğraflar eşdikdörtgen (equirectangular, en/boy 2:1), JPEG kalite 85 civarı, EXIF yok, her biri 1 MB'ın altında.
- Yürüme yönü fotoğrafın yatay ortasında (0°) olursa ileri ok doğru yerde durur.
- Kullanım hakkı açık olmayan ya da yapay zekâyla üretilmiş görsel eklenmez.
- Fotoğraf yoksa durak düz renkli yer tutucu ve "Bu durağın fotoğrafı yakında eklenecek" yazısıyla çalışır.
- Fotoğraflar eklenince ok ve bilgi noktası açıları `?gezi-ayar=1` ayar moduyla düzeltilmelidir (şu an varsayılan açılar).

## Öğretmen doğrulaması bekleyen metinler

Bilgi kartları, görevler ve "Öğrendiklerim" satırları `KABE_TOUR` içinde. Dinî içerik olduğu için yayından önce
öğretmen (ve gerekirse din kültürü öğretmeni) tarafından okunmalıdır. Rivayete dayanan bilgiler "inanılır",
"anlatılır" diye yazıldı.
