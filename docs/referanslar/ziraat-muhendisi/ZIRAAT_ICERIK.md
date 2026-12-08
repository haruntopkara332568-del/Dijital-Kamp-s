# Ziraat Mühendisi — "Toprak Nemi ve Sulama Kararı"

Hayalden Gerçeğe bölümü, Aksaray Deneme Bahçesi sahnesi. Metinlerin uygulamadaki kaynağı `src/data/agriculturalEngineerContent.ts` dosyasıdır.

## Sınıf öğretmeni notu

> Değerler basitleştirilmiş örnektir; gerçek cihaz değerleri toprak ve ürüne göre değişir.

## Parsel modeli

| Parsel | Nem (örnek) | Bölge | Gösterim |
|---|---|---|---|
| Parsel 1 | %15 | Kuru | kahverengi + güneş simgesi + yazı |
| Parsel 2 | %45 | Uygun | yeşil + onay simgesi + yazı |
| Parsel 3 | %80 | Çok ıslak | mavi + damla simgesi + yazı |

Gösterge bölgeleri: %0–30 Kuru, %31–60 Uygun, %61–100 Çok ıslak. Sulamadan sonra Parsel 1 yeniden ölçülür ve %45 (Uygun) olur.

## Akış ve metinler

### 0) Açılış

- **Ziraat Mühendisi:** Merhaba, ben ziraat mühendisiyim. Seninle birlikte toprağın nemini ölçüp bitkilerin susayıp susamadığını bulma etkinliği yapacağız.
- **Hasan Amca:** Hoş geldin! Ben bu bahçenin çiftçisiyim. Domateslerim bugün biraz yorgun görünüyor, bakalım toprak ne diyor.
- **Ziraat Mühendisi:** Bu aletin adı toprak nem ölçer. Ucunu toprağa batırınca toprağın ne kadar ıslak olduğunu gösterir. Bir parsel seç, birlikte ölçelim.

### 1) Ölç (parseller istenen sırayla)

- **Ziraat Mühendisi:** Parsel 1'de toprak kuru görünüyor. Bitkiler su bekliyor olabilir.
- **Hasan Amca:** Yapraklar da biraz sarkmış, bak.
- **Ziraat Mühendisi:** Parsel 2'de nem tam yerinde. Bitkiler rahat.
- **Ziraat Mühendisi:** Parsel 3'te toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister.

### Birlikte tekrar (adım sayılmaz)

- **Ziraat Mühendisi:** Kuru
- **Ziraat Mühendisi:** Uygun
- **Ziraat Mühendisi:** Çok ıslak

### 2) Yorumla — kartlar: Parsel 1, Parsel 2, Parsel 3

- **Ziraat Mühendisi:** Sence hangi parselin şimdi suya ihtiyacı var?
- **Ziraat Mühendisi:** Evet! Parsel 1'in toprağı kuru, sulama zamanı.
- **Ziraat Mühendisi:** Parsel 2'nin nemi daha uygundu; şimdi su vermeyelim. Birlikte tekrar bakalım.
- **Ziraat Mühendisi:** Parsel 3'ün nemi daha fazlaydı; şimdi su vermeyelim. Birlikte tekrar bakalım.

### 3) Sula

- **Hasan Amca:** Kırmızı vanayı açalım mı? Borunun içinden damla damla su gidecek.
- **Hasan Amca:** Damla sulama suyu tam köke götürür, boşa harcamaz.
- **Ziraat Mühendisi:** Biraz bekleyip yeniden ölçelim.
- **Ziraat Mühendisi:** Şimdi toprak uygun. Bitkiler su içti! Vanayı kapatalım.

### Kapanış

- **Ziraat Mühendisi:** Bugün toprağı ölçtük, bitkinin neye ihtiyacı olduğunu anladık ve suyu doğru yere verdik. Ziraat mühendisleri toprağı, suyu ve bitkiyi birlikte düşünür.
- **Hasan Amca:** Sağ ol evladım, domateslerim sana teşekkür eder!

### "Gerçek hayatta ziraat mühendisleri" kartı

- **Ziraat Mühendisi:** Toprağı inceler.
- **Ziraat Mühendisi:** Ürün için en uygun zamanı seçer.
- **Ziraat Mühendisi:** Sulama ve gübreyi planlar.
- **Ziraat Mühendisi:** Çiftçilere öneri verir.

Parsel 2 veya 3 seçildiğinde okunan değer vurgulanır ve soru yeniden sorulur; deneme sınırı, ceza, puan veya rozet yoktur.

## Ses

- Konuşma tarayıcının Türkçe sesiyle okunur; çiftçi biraz daha yavaş ve kalın tonda istenir. Cihazdaki ses bunu desteklemiyorsa fark duyulmayabilir.
- Toprağa batırma, ölçüm, vana ve su sesleri cihazda üretilir; ses dosyası yoktur. Üst çubuktaki ses düğmesi hepsini kapatır.
