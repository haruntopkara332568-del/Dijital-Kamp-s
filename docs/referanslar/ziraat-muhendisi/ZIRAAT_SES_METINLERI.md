# Ziraat Mühendisi — seslendirilecek metinler

Tek konuşan Ziraat Mühendisi (kadın). Aşağıdaki 22 cümlenin her biri ayrı bir ses dosyasıdır.

Dosyalar Seslen TTS (Ayşe sesi, yapay zekâ üretimi, CC BY-SA 4.0) ile üretildi ve klasörde hazır. Bir cümle değişirse `python scripts/generate_ziraat_voice.py` ile yeniden üretilir. Kendi kaydınızı kullanmak isterseniz aynı adlı dosyanın yerine koymanız yeterli.

- Klasör: `public/assets/walkable/ziraat-voice/`
- Dosya adı tablodaki gibi, uzantı `.mp3` ya da `.wav` (ikisi de çalışır; ikisi birden varsa `.mp3` kullanılır).
- Cümlenin başında ve sonunda uzun sessizlik bırakılmasın.
- Klasöre konan dosyayı uygulama kendiliğinden kullanır; kod değişikliği gerekmez. Eksik olan cümle tarayıcının Türkçe sesiyle okunur.

| Sıra | Dosya adı | Tam Türkçe cümle | Ses notu |
|---|---|---|---|
| 1 | `acilis-1` | Merhaba, ben ziraat mühendisiyim. Seninle birlikte toprağın nemini ölçüp bitkilerin susayıp susamadığını bulma etkinliği yapacağız. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 2 | `acilis-2` | Bu aletin adı toprak nem ölçer. Ucunu toprağa batırınca toprağın ne kadar ıslak olduğunu gösterir. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 3 | `acilis-3` | Bir parselin yanına git ve ölçeri toprağa sen yerleştir. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 4 | `parsel-1` | Parsel 1'de toprak kuru görünüyor. Yapraklar da biraz sarkmış. Bitkiler su bekliyor olabilir. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 5 | `parsel-2` | Parsel 2'de nem tam yerinde. Bitkiler rahat. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 6 | `parsel-3` | Parsel 3'te toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 7 | `tekrar-kuru` | Kuru | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 8 | `tekrar-uygun` | Uygun | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 9 | `tekrar-cok-islak` | Çok ıslak | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 10 | `soru` | Sence hangi parselin şimdi suya ihtiyacı var? | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 11 | `secim-1` | Evet! Parsel 1'in toprağı kuru, sulama zamanı. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 12 | `secim-2` | Parsel 2'nin nemi daha uygundu. Şimdi su vermeyelim. Birlikte tekrar bakalım. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 13 | `secim-3` | Parsel 3'ün toprağı zaten çok ıslaktı. Şimdi su vermeyelim. Birlikte tekrar bakalım. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 14 | `vana-git` | Parsel 1'in kırmızı vanasını açalım. Vananın yanına git. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 15 | `damla-sulama` | Damla sulama suyu tam köke götürür, boşa harcamaz. Biraz bekleyip yeniden ölçelim. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 16 | `toprak-uygun` | Şimdi toprak uygun. Bitkiler su içti! Vanayı kapatalım. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 17 | `kapanis` | Bugün toprağı ölçtük, bitkinin neye ihtiyacı olduğunu anladık ve suyu doğru yere verdik. Ziraat mühendisleri toprağı, suyu ve bitkiyi birlikte düşünür. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 18 | `meslek-1` | Toprağı inceler. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 19 | `meslek-2` | Ürün için en uygun zamanı seçer. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 20 | `meslek-3` | Sulama ve gübreyi planlar. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 21 | `meslek-4` | Çiftçilere öneri verir. | sıcak, sakin, çocuklara hitap eden kadın sesi |
| 22 | `vana-bilgi` | Bu parselin suyu şimdilik yeterli. | sıcak, sakin, çocuklara hitap eden kadın sesi |

## Sayılı cümlelerin okunuşu

Seslendirme aracı "Parsel 1'de" gibi yazımları yanlış okursa şu yazılışları kullanın:

| Dosya adı | Okunuş |
|---|---|
| `parsel-1` | Parsel birde toprak kuru görünüyor. Yapraklar da biraz sarkmış. Bitkiler su bekliyor olabilir. |
| `parsel-2` | Parsel ikide nem tam yerinde. Bitkiler rahat. |
| `parsel-3` | Parsel üçte toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister. |
| `secim-1` | Evet! Parsel birin toprağı kuru, sulama zamanı. |
| `secim-2` | Parsel ikinin nemi daha uygundu. Şimdi su vermeyelim. Birlikte tekrar bakalım. |
| `secim-3` | Parsel üçün toprağı zaten çok ıslaktı. Şimdi su vermeyelim. Birlikte tekrar bakalım. |
| `vana-git` | Parsel birin kırmızı vanasını açalım. Vananın yanına git. |
