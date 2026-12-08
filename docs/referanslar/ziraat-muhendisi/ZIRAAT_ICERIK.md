# Ziraat Mühendisi — "Toprak Nemi ve Sulama Kararı"

Hayalden Gerçeğe bölümü, Aksaray Deneme Bahçesi sahnesi. Öğrenci karakteriyle bahçede yürür, nem ölçeri toprağa kendisi yerleştirir ve vanayı kendisi açar. Rehber, kadın bir ziraat mühendisidir; açılışta nem ölçeri elinde tanıtır, öğrenci ilk ölçeri toprağa dikince elinden bırakır. Metinlerin uygulamadaki kaynağı `src/data/agriculturalEngineerContent.ts` dosyasıdır.

## Sınıf öğretmeni notu

> Değerler basitleştirilmiş örnektir; gerçek cihaz değerleri toprak ve ürüne göre değişir.

## Nasıl oynanır

- Yürüme: ok tuşları (ya da W-A-S-D), telefonda yön düğmeleri, tahtada yere dokunma.
- Etkileşim: halkaya gelince `E` tuşu ya da ekrandaki düğme. Kartlar dokunarak ya da `Tab` ve `Enter` ile seçilir.
- Öğrenci yazı yazmaz. Puan, rozet, ilerleme çubuğu ve "yanlış" dili yoktur; ilerleme kaydedilmez.

## Parsel modeli

| Parsel | Nem (örnek) | Bölge | Gösterim |
|---|---|---|---|
| Parsel 1 | %15 | Kuru | kahverengi + güneş simgesi + yazı |
| Parsel 2 | %45 | Uygun | yeşil + onay simgesi + yazı |
| Parsel 3 | %80 | Çok ıslak | mavi + damla simgesi + yazı |

Gösterge bölgeleri: %0–30 Kuru, %31–60 Uygun, %61–100 Çok ıslak. Sulamadan sonra Parsel 1'deki ölçer %45 (Uygun) gösterir.

## Akış ve metinler

### Açılış

- **Ziraat Mühendisi:** Merhaba, ben ziraat mühendisiyim. Seninle birlikte toprağın nemini ölçüp bitkilerin susayıp susamadığını bulma etkinliği yapacağız.
- **Ziraat Mühendisi:** Bu aletin adı toprak nem ölçer. Ucunu toprağa batırınca toprağın ne kadar ıslak olduğunu gösterir.
- **Ziraat Mühendisi:** Bir parselin yanına git ve ölçeri toprağa sen yerleştir.

### Adım 1 — Ölç (parseller istenen sırayla)

- **Ziraat Mühendisi:** Parsel 1'de toprak kuru görünüyor. Yapraklar da biraz sarkmış. Bitkiler su bekliyor olabilir.
- **Ziraat Mühendisi:** Parsel 2'de nem tam yerinde. Bitkiler rahat.
- **Ziraat Mühendisi:** Parsel 3'te toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister.

### Birlikte tekrar (adım sayılmaz)

- **Ziraat Mühendisi:** Kuru
- **Ziraat Mühendisi:** Uygun
- **Ziraat Mühendisi:** Çok ıslak

### Adım 2 — Yorumla (kartlar: Parsel 1, Parsel 2, Parsel 3)

- **Ziraat Mühendisi:** Sence hangi parselin şimdi suya ihtiyacı var?
- **Ziraat Mühendisi:** Evet! Parsel 1'in toprağı kuru, sulama zamanı.
- **Ziraat Mühendisi:** Parsel 2'nin nemi daha uygundu. Şimdi su vermeyelim. Birlikte tekrar bakalım.
- **Ziraat Mühendisi:** Parsel 3'ün toprağı zaten çok ıslaktı. Şimdi su vermeyelim. Birlikte tekrar bakalım.

Parsel 2 veya 3 seçilince o parselin değeri vurgulanır ve soru yeniden sorulur; deneme sınırı ve ceza yoktur.

### Adım 3 — Sula

- **Ziraat Mühendisi:** Parsel 1'in kırmızı vanasını açalım. Vananın yanına git.
- **Ziraat Mühendisi:** Damla sulama suyu tam köke götürür, boşa harcamaz. Biraz bekleyip yeniden ölçelim.
- **Ziraat Mühendisi:** Şimdi toprak uygun. Bitkiler su içti! Vanayı kapatalım.

Parsel 2 ve 3 vanaları yalnız bilgi verir:

- **Ziraat Mühendisi:** Bu parselin suyu şimdilik yeterli.

### Kapanış

- **Ziraat Mühendisi:** Bugün toprağı ölçtük, bitkinin neye ihtiyacı olduğunu anladık ve suyu doğru yere verdik. Ziraat mühendisleri toprağı, suyu ve bitkiyi birlikte düşünür.

### "Gerçek hayatta ziraat mühendisleri" kartı

- **Ziraat Mühendisi:** Toprağı inceler.
- **Ziraat Mühendisi:** Ürün için en uygun zamanı seçer.
- **Ziraat Mühendisi:** Sulama ve gübreyi planlar.
- **Ziraat Mühendisi:** Çiftçilere öneri verir.

## Ses

- Mühendisin sesi yapay zekâ ile üretilmiş doğal Türkçe kadın sesidir (Seslen TTS, Ayşe); bunu öğrencilere söyleyin. Cümlelerin listesi [ZIRAAT_SES_METINLERI.md](ZIRAAT_SES_METINLERI.md) dosyasındadır. Dosya yoksa tarayıcının Türkçe sesi (varsa kadın sesi) okur.
- Toprağa batırma, ölçüm, vana ve su sesleri cihazda üretilir. Üst çubuktaki ses düğmesi hepsini kapatır.
