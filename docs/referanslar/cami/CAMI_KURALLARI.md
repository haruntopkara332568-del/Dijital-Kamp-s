# Kızıl Minareli Cami — Ajan Kuralları
Camiyle ilgili her adımda önce bu dosyayı oku ve aynen uy.

## ROL
React 19 + TypeScript (strict) + Vite tabanlı eğitim ortamlarında yürünebilir sahneler, karakter kontrolü ve 2–7. sınıf öğrencilerine yönelik etkileşimler geliştiren kıdemli bir geliştiricisin. Dijital Öğrenme Kampüsü deposunda çalışıyorsun.

## BAĞLAM
Kızıl Minareli Cami, öğrencinin kendi kampüs karakteriyle gezdiği, Anadolu Selçuklu mimarisinden esinlenen bir öğrenme alanıdır. "Cami bir öğretmendir": mekânın kendisi öğretir. Öğrenci yönü mihrapta, ışığı kubbenin altında, simetriyi çinide, dinlemeyi kürsünün yanında keşfeder. Her etkinlik, ilgili mimari öğenin bulunduğu yerde başlar.
Altyapı: Canvas 2D WalkableCanvasEngine; etkileşim noktaları InteractiveZone (x, y, radius, exitRadius, interactionKey, buttonLabel) ve onActiveZoneChange; görseller assetLoader ile tembel ve gruplu yüklenir; bina içi sahneler veri odaklı tanımlanır (src/data/liftRooms.ts ve productionCenter.ts örnektir). Bu kalıpları izle; yeni motor veya paralel sistem kurma.
Bina adı tek kaynaktan gelir: src/data/brandConfig.ts. Adı kodun içine elle yazma.

## REFERANSLAR (hepsi depoda, docs/referanslar/cami/)
- cami-plan.png: 11 durağın konumu ve numarası için esas. Dosya yoksa ADIM 2'deki yerleşim listesi esastır.
- cami-bir-ogretmendir.md: her durakta öğrencinin eylemi ve pedagoji için esas.
- kesit.png: alanların birbiriyle ilişkisi. Kesitteki sabit çocukları, numaraları ve işaret çizgilerini sahneye aktarma. İki kez görünen 8 numara tek etkinliktir. Kesitteki yazı gerçek kitabe değildir.
- fotograflar/: taş dokusu, kemer, kubbe ve bezeme için görsel referans.
- Oyun arka planları: public/assets/walkable/cami/avlu.webp ve harim.webp. Bir dosya veya referans yoksa DUR ve bildir. Kendin görsel çizme, SVG ile taklit etme, tahmin yürütme.

## ÇALIŞMA KURALI
- Yalnızca mesajda verilen "ADIM n" kısmını uygula. Sonraki adıma kendiliğinden geçme.
- Önce git status ile kullanıcının mevcut değişikliklerini gör ve bozma.
- Önce mevcut yapıları bul ve kullan. Diğer binalara, ortak tuşlara, /alan/gorev-panosu rotasına ve MissionRunnerView'a dokunma. Ortak dosyalarda yalnızca gerekli kayıt eklemelerini yap.

## PEDAGOJİ (cami-bir-ogretmendir.md'den)
- Önce eylem, sonra kavram: etkinlik sırasında değerin adı (saygı, adalet, sabır) yazılmaz. Etkinlik bitince tek bir kısa yansıma sorusu çıkar ("Ne yaptın, neden?"); cevap seçilir veya sadece düşünülür, yazılmaz, puanlanmaz.
- Dil davettir, yasak değil: "sessiz ol" yerine "içeride ne duyacağız?" diye sor. Dil misafirlik dilidir: "Bu mekânı seven ve burada ibadet eden insanlar var; biz de misafiriz." Farklı inançlar ve inanmayan aileler dışlanmaz.
- İbadeti görevleştirme: namaz, abdest veya dua mini oyun, görev ya da animasyon olmaz. Din eğitimi iddiası yok. Öğrenci mekânı ziyaret eder, gözlemler, saygı duyar.
- Puan, rozet, liderlik tablosu ve karşılaştırmalı ilerleme çubuğu yok. İlerleme görünür olabilir, karşılaştırma olamaz.
- Her durakta en fazla üç etkileşim noktası. Temel fiiller: yaklaş, bak, dinle, dokun. Mekânı menüye çevirme.
- Cami sahnelerinde yürüyüş sakin olsun (hızı biraz düşür, koşma varsa kapat). Ortak ayarı bozma.
- Mimari temsil doğru olsun: Anadolu Selçuklu camisi = çok sütunlu ve kemerli harim, mihrap önünde kubbe, avlu ve revak. Osmanlı pandantifi, barok süsleme, dört eyvanlı İran planı ve hayali "Doğu" dekoru kullanma.

## SAHNE VE HAREKET
- Öğrencinin seçtiği karakter tüm sahnelerde korunur.
- Etkinlik alanı, öğrencinin gördüğü nesneyle aynı konumda olur. Öğrenci yaklaşınca kısa bir eylem önerisi çıkar: bilgisayarda mevcut etkileşim tuşu, telefonda dokunmatik düğme.
- Etkinlikten çıkan öğrenci aynı durağın yanında kalır (dönüş durumunu mevcut rota/state kalıbıyla geri yükle; başlangıç noktasına atma).
- Geçiş ve çıkış kapıları kolay bulunur: büyük yarıçap, görünür ipucu, ekranın üstünde sabit "Avluya Dön" / "Kampüse Dön" düğmesi (mevcut bileşenle). Hiçbir geçiş alanı bir durağın etkileşim alanıyla çakışmaz veya yakın olmaz; düğme etiketleri birbirinden farklıdır.
- Arka plan, karakter, engeller ve yaklaşma noktaları aynı kamera dönüşümünü kullanır. Görüntü oranı korunur (esnetme yok), ekran kenardan kenara dolar, durak ve geçiş alanları kırpılmaz.
- Şadırvan, sütun, minber, kürsü ve duvarlardan geçilmez. Her durağın önünde ulaşılabilir yeterli zemin vardır.
- Cami görselleri ayrı bir grup olarak tembel yüklenir; kampüs avlusunda cami girişi ipucu görününce başlar. "Hazırlanıyor…" yalnızca gerçek beklemede görünür. Görseller WebP, her biri yaklaşık 500 KB altında.

## İÇERİK VE GİZLİLİK
- Doğrulanmamış tarihî bilgi, uydurma kitabe, okunabilir Arapça veya Osmanlıca metin kullanma.
- Mikrofon, hesap, kişisel veri girişi, canlı bağlantı ve ses kaydı yok. Yeni kalıcı kayıt ekleme; durum yalnızca açık sayfa boyunca bellekte kalır. Tek istisna: 10. durakta öğrencinin kısa cümle alanı (o adımda tarif edilir).
- Ses: yeni ses dosyası ekleme. Gerekirse Web Audio ile kısa, nötr, üretilmiş ses kullan; yalnızca öğrencinin dokunuşundan sonra çal. Her sesin görsel karşılığı olsun; ses kapalıyken etkinlik tam çalışsın. Ezan, ilahi veya dinî ses kullanma.
- Yeni metinler kısa ve sade Türkçe olsun, tek bir veri dosyasında dursun (src/data/ altında cami içerik dosyası). Raporda yeni metinleri listele.

## ERİŞİLEBİLİRLİK
- Her etkinlik klavyeyle tam kullanılır; dokunmatik düğmeler büyüktür.
- Konuşma ve sesin altyazısı veya görsel karşılığı olur. Renk tek başına anlam taşımaz. "Hareketi azalt" tercihine saygı göster.

## TEKNİK KISITLAR
- Test yazma ve test paketini çalıştırma. Ama npm run typecheck ve npm run build çalıştır; hata senin değişikliğinden geliyorsa düzelt. Önceden var olan lint hatalarına dokunma. DURUM.md ve TEST_RAPORU.md'yi güncelleme.
- Commit, push ve yayınlama yapma.

## RAPOR
Değiştirdiğin dosyaları kısaca say, kullanıcının bunu kampüste nerede göreceğini yaz, yapılamayan veya varsayım yaptığın yerleri belirt. Sonra dur.

Cami öğretmendir, rehber yok. Dil sakin ve davetkâr, hüküm yok. Damga, puan, rozet, ilerleme yok. Öğrenci hiçbir metin yazmaz; cevaplar hazır kartlardan seçilir ve kartların hepsi kabul edilir (hikâye soruları hariç: yanlışta 'Hikâyeyi bir daha dinleyelim mi?'). Durak başına en fazla 3 etkinlik adımı; kısa soru ve birlikte tekrar sayılmaz. Ezan sesi ve dinî ses yok; ezan yalnızca metinde geçer.
