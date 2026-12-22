/**
 * Öğretmen kılavuzundaki "Türkiye Yüzyılı Maarif Modeli ile ilişkilendirme" bölümünün verisi.
 *
 * Kod ve metinler Türkiye Yüzyılı Maarif Modeli (TYMM) ilkokul öğretim programlarından ve
 * Erdem-Değer-Eylem Çerçevesi'nden (tymm.meb.gov.tr) alınmıştır. Programda bulunmayan bir kod
 * ya da metin buraya yazılmaz. 2–4. sınıf programlarında karşılığı olmayan etkinlikler
 * "Zenginleştirme" olarak gösterilir. Kampüste olmayan bir etkinlik eklenmez.
 */
import type { GuideBlock } from '@/src/data/ogretmenKilavuzu';

export const OGRENME_CIKTILARI_KONTROL_TARIHI = '22 Aralık 2026';

export const ILISKI_DUZEYLERI = ['Doğrudan', 'Destekleyici', 'Zenginleştirme'] as const;

const SUTUNLAR = ['Etkinlik', 'Öğrenme çıktısı', 'İlişki düzeyi', 'Sınıf içi uygulama önerisi'];
const CAMI_SUTUNLARI = ['Durak', 'Öğrenme çıktısı', 'İlişki düzeyi', 'Değer ve eylem', 'Sınıf içi uygulama önerisi'];

/** Bina ya da alan başına bir tablo; her satırın ilk hücresi tablo içinde tektir. */
export const OGRENME_CIKTILARI_TABLOLARI: { baslik: string; sutunlar: string[]; satirlar: string[][] }[] = [
  {
    baslik: 'İngilizce Öğreniyorum',
    sutunlar: SUTUNLAR,
    satirlar: [
      ['1. aşama: Hello Garden', 'ENG.3.1 School Life, selamlaşma ve tanışma: dinleme (L), kelime (V1), konuşma (S1, S2)', 'Doğrudan', 'Ders başında selamlaşma rutini olarak sınıfça tekrar edilebilir.'],
      ['2. aşama: My Name Is…', 'ENG.3.1 School Life, tanışma: dinleme (L), kelime (V1), dil yapısı (G1), konuşma (S3, S4); ENG.2.1 School Life, tanışma', 'Doğrudan', 'Öğrenciler eşleşerek kendilerini tanıtma kalıbını karşılıklı uygular.'],
      ['3. aşama: How Old Are You?', 'ENG.3.1 School Life, yaşlar ve doğum günü: kelime (V1), dil yapısı (G1), konuşma (S3–S5); ENG.2.3 Personal Life, yaş sorma ve söyleme', 'Doğrudan', 'Sınıfın doğum günü takvimi İngilizce yaş ifadeleriyle hazırlanabilir.'],
      ['4. aşama: Welcome to Sultanhanı!', 'ENG.3.1 kelime (V1) ve dil yapısı (G1); HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Destekleyici', 'Okulun girişi, kapısı ve bahçesi "This is a ___" kalıbıyla tanıtılabilir.'],
      ['5. aşama: Talking with Alex', 'ENG.3.1 konuşma (S3–S5): selamlaşma, teşekkür etme, tanıtma', 'Destekleyici', 'Diyalog rol kartlarıyla sınıfta canlandırılabilir.'],
      ['Akıllı tahta: Kervansaray Macerası', 'ENG.3.1 dinleme (L2) ve konuşma (S2–S4)', 'Destekleyici', 'Tahtada ortak oynanır; her seçimi farklı bir öğrenci yapar.'],
    ],
  },
  {
    baslik: 'Kapıların Anlattığı Hikâye',
    sutunlar: SUTUNLAR,
    satirlar: [
      ['Keşfet: kapıları karşılaştırır', 'GS.3.1.1 Doğadaki ve sanat eserlerindeki sıcak ve soğuk renk uyumlarını algılayabilme', 'Destekleyici', 'Kapılardaki renkler sıcak ve soğuk renk olarak gruplandırılır.'],
      ['Öğren: Door ve Kapı eşleştirir', 'ENG.2.2 Classroom Life, sınıftaki nesneler: kelime (V1)', 'Destekleyici', 'Sınıftaki nesneler İngilizce adlarıyla etiketlenebilir.'],
      ['Üret: kapı çizer', "GS.3.1.2 Sıcak veya soğuk renk uyumunu kullanarak Türkiye'deki tarihî mekânlara ve doğal güzelliklere ilişkin izlenimlerini yansıtan resim yapabilme", 'Doğrudan', 'Anadolu motifli kapı, seçilen renk uyumuyla boyanır ve sınıf panosunda sergilenir.'],
      ['Paylaş: kendini değerlendirir', 'HB.3.1.1 Güçlü ve gelişime açık olduğu alanlara karar verebilme', 'Destekleyici', 'Öğrenci seçtiği simgenin nedenini bir cümleyle açıklar.'],
    ],
  },
  {
    baslik: 'Hayalden Gerçeğe: meslekler',
    sutunlar: SUTUNLAR,
    satirlar: [
      ['On iki meslek sahnesinin tamamı', 'HB.3.3.3 Mesleklerin toplumsal yaşamdaki önemini yorumlayabilme', 'Doğrudan', 'Her sahnenin ardından "Bu meslek olmasaydı hayatımızda ne değişirdi?" sorusu tartışılır.'],
      ['Astronot', 'FB.3.3.1 Kayaçlar, madenler ve mineraller ile ilgili tümdengelimsel akıl yürütebilme', 'Destekleyici', "Ay'dan alınan kaya örneği sınıftaki kayaç örnekleriyle karşılaştırılır."],
      ['Doktor', 'HB.3.2.1 Sağlığını korumaya yönelik davranışlarını düzenleyebilme', 'Destekleyici', 'Sağlıklı yaşam alışkanlıkları için sınıf sözleşmesi hazırlanır.'],
      ['Veteriner Hekim', 'HB.3.5.1 Doğadaki varlıkların insan yaşamı için önemini yorumlayabilme', 'Destekleyici', 'Evcil ve sokak hayvanlarının bakımı üzerine sorumluluk listesi oluşturulur.'],
      ['Pilot', 'HB.3.6.2 Teknolojik gelişmelerin günlük yaşama etkisini çözümleyebilme', 'Destekleyici', 'Geçmişte ve bugün yolculuğun nasıl yapıldığı karşılaştırılır.'],
      ['Mimar', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Destekleyici', 'Yakın çevredeki tarihî bir yapının kapı, pencere ve süslemeleri incelenir.'],
      ['İtfaiyeci', 'HB.3.2.2 Güvenliğini tehdit eden bir durumla karşılaştığında yapılması gerekenleri sorgulayabilme; HB.2.2.4 Acil bir durumda yetkililerle etkili iletişim kurabilme; HB.3.5.3 Afetlere yönelik yapılması gerekenleri sınıflandırabilme', 'Doğrudan (HB.3.2.2, HB.2.2.4), destekleyici (HB.3.5.3)', 'Okulun yangın tahliye planı ve toplanma alanı sahneyle ilişkilendirilir.'],
      ['Trafik Polisi', 'HB.3.2.3 Trafik kurallarına uymanın önemine ilişkin özgün ürünler sentezleyebilme', 'Destekleyici', 'Öğrenciler sahnenin ardından trafik kuralları afişi ya da kısa bir canlandırma hazırlar.'],
      ['Arkeolog', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Destekleyici', 'Göbeklitepe örneğinden yola çıkarak ilimizdeki ören yerleri araştırılır.'],
      ['Yazılım Mühendisi', 'MAT.2.3.6 Mesafe ve yönleri içerecek şekilde hedefe ulaşmak için uygun stratejilere karar verebilme; HB.3.6.2 Teknolojik gelişmelerin günlük yaşama etkisini çözümleyebilme', 'Doğrudan (MAT.2.3.6), destekleyici (HB.3.6.2)', 'Sınıf zemininde kare ızgarayla bilgisayarsız kodlama etkinliği yapılır.'],
      ['Bilim İnsanı', 'FB.3.1.1 Bilimsel bilgiye ulaşma yollarını sorgulayabilme; FB.3.1.2 Bilim insanlarının özelliklerini genelleyebilme', 'Destekleyici', 'Tahmin, ölçme ve karşılaştırma adımları sınıfta el feneriyle tekrarlanır.'],
      ['Ziraat Mühendisi', 'FB.3.7.2 Bir bitkinin yetişmesi için gerekenleri genelleyebilme; FB.3.7.1 Toprak oluşumunu ve yapısını bilimsel olarak gözlemleyebilme', 'Doğrudan (FB.3.7.2), destekleyici (FB.3.7.1)', 'Sınıfta farklı sulama koşullarında bitki yetiştirme gözlemi yapılır.'],
      ['Deniz Biyoloğu', 'FB.3.8.2 Yaşam alanındaki canlı çeşitliliğini operasyonel olarak tanımlayabilme; FB.3.8.1 Canlıların yaşam alanlarının özelliklerini belirlemeye yönelik kanıt kullanabilme; FB.3.2.1 Canlıları; mikroskopla görülebilen canlılar, mantarlar, bitkiler ve hayvanlar olarak sınıflandırabilme', 'Doğrudan (FB.3.8.2), destekleyici (FB.3.8.1, FB.3.2.1)', 'Haritalanan canlılar sınıfta yaşam alanlarına göre gruplandırılır.'],
    ],
  },
  {
    baslik: 'Yerden Göklere Gözlemevi',
    sutunlar: SUTUNLAR,
    satirlar: [
      ['Dünya küresi: katmanlar ve Türkiye', "FB.4.3.1 Dünya'nın şekli ile ilgili bilimsel gözleme dayalı tahmin yapabilme; FB.4.3.2 Dünya'nın yapısıyla ilgili bilimsel model oluşturabilme", 'Doğrudan (FB.4.3.2), destekleyici (FB.4.3.1)', "Dünya'nın katmanları hamur ya da kâğıtla modellenir."],
      ["Güneş'in Işığını Keşfediyorum", "FB.4.3.3 Dünya'nın hareketlerini gözlemlerine dayanarak tahmin edebilme", 'Destekleyici', 'Karanlık sınıfta el feneri ve küreyle aydınlanan yüz gösterilir.'],
      ['Gündüzü ve Geceyi Oluşturuyorum', "FB.4.3.3 Dünya'nın hareketlerini gözlemlerine dayanarak tahmin edebilme", 'Doğrudan', 'Öğrenciler küreyi döndürerek Türkiye\'de gündüz ve geceyi gösterir.'],
      ['Güneş Kâşifi ve Ay Gezgini', "Zenginleştirme etkinliği: Güneş'in ve Ay'ın yüzey özelliklerini inceleyerek gök cisimlerine yönelik merak ve gözlem becerisi geliştirir.", 'Zenginleştirme', "Ay'daki kraterler un ve kakao tepsisiyle modellenir."],
      ['Hangisi Nedir: yıldız, gezegen, uydu', 'Zenginleştirme etkinliği: Yıldız, gezegen ve uydu kavramlarını ayırt ederek temel uzay kavramlarını tanır.', 'Zenginleştirme', 'Kavramlar sınıfta görsel kartlarla gruplandırılır.'],
      ["Ay'ın Evrelerini Keşfediyorum", "Zenginleştirme etkinliği: Ay'ın görünüşündeki değişimi model üzerinde inceler.", 'Zenginleştirme', "Öğrenciler bir ay boyunca Ay'ın görünüşünü takvime çizer."],
      ['Güneş Sistemi Kâşifi', 'Zenginleştirme etkinliği: Gezegenlerin Güneş çevresindeki dizilişini üç boyutlu modelde inceler.', 'Zenginleştirme', 'Gezegenlerin sırası okul bahçesinde adımlarla ölçeklendirilir.'],
      ['Gökyüzünün Ressamı: takımyıldızlar', 'Zenginleştirme etkinliği: Büyük Ayı, Küçük Ayı, Kraliçe ve Zürafa takımyıldızlarını ve Kutup Yıldızı\'nı tanır; gökyüzü gözlemine ilgi geliştirir.', 'Zenginleştirme', 'Aileyle birlikte açık bir gecede Büyük Ayı gözlemi önerilir.'],
      ['Samanyolu: galaktik adres', "Zenginleştirme etkinliği: Dünya'nın evrendeki yerini Güneş Sistemi ve Samanyolu ölçeğinde adım adım keşfeder.", 'Zenginleştirme', 'Öğrenciler okuldan galaksiye uzanan kendi "evren adresini" yazar.'],
      ['Teleskop: Kutup Yıldızı', "Zenginleştirme etkinliği: Kutup Yıldızı'nı teleskoptan gözlemler, yön bulmadaki yerini anlatan kısa anlatımı dinler.", 'Zenginleştirme', "Kutup Yıldızı'nın gösterdiği kuzey yönü sınıfta pusulayla bulunur."],
      ['Ortadaki Güneş Sistemi düzeneği', "Zenginleştirme etkinliği: Güneş'i ve sekiz gezegeni tanıtan kısa bilgi kartını okur.", 'Zenginleştirme', 'Karttaki bilgilerden sınıf için bir uzay sözlüğü oluşturulur.'],
    ],
  },
  {
    baslik: 'Keşif Merkezi',
    sutunlar: SUTUNLAR,
    satirlar: [
      ['Gezi ve Keşif Kulübü: Geziyi Planla (Rota Aksaray)', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme; HB.2.4.1 Yakın çevresinde bulunan tarihî mekân ve doğal güzellikleri belirleyebilme; SB.4.3.3 Yakın çevresindeki ortak miras ögelerini tanımanın önemini yorumlayabilme; SB.4.2.1 Konum ve yön bulmada haritaları okuyabilme', 'Doğrudan (HB.3.4.1, HB.2.4.1), destekleyici (SB.4.3.3, SB.4.2.1)', 'Ayrıntılı değerlendirme aşağıdaki "Rota Aksaray" başlığındadır.'],
      ['Tuz Gölü gezisi: gölü koruma ve doğal güzellik', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme; HB.3.5.4 Çevresel sürdürülebilirliğe yönelik kaynaklardan bilgi toplayabilme; SB.4.2.2 Yakın çevresinden hareketle doğa ve insan ilişkisini çözümleyebilme', 'Doğrudan (HB.3.4.1), destekleyici (HB.3.5.4, SB.4.2.2)', 'Gezinin son durağındaki koruma sorusuna verilen yanıtlarla sınıf eylem planı hazırlanır.'],
      ['Tuz Gölü gezisi: flamingolar ve yaşam alanı', 'FB.3.8.1 Canlıların yaşam alanlarının özelliklerini belirlemeye yönelik kanıt kullanabilme; FB.3.8.3 Yaşam alanlarının korunması için yapılacakları sorgulayabilme', 'Destekleyici', 'Flamingonun beslenmesi ile gölün özellikleri arasındaki ilişki tartışılır.'],
      ['Tuz Gölü gezisi: tuz kabuğundaki şekiller', 'MAT.3.3.2 Kenar sayılarına göre geometrik şekilleri sınıflandırabilme', 'Destekleyici', 'Tuz kabuğundaki şekillerin kenarları sayılarak sınıflandırılır.'],
      ['Tasarım Atölyesi: Kesirleri Kodluyorum', 'MAT.2.1.7 Bütün, yarım ve çeyrek arasındaki ilişkiyi çözümleyebilme; MAT.3.1.9 Bütün, yarım ve çeyreğin kesirle gösterimi için modellerden yararlanabilme; MAT.3.1.10 Bir bütünü eş parçalar oluşturacak şekilde birim kesir olarak çözümleyebilme; MAT.3.1.11 Bir kesrin payı ile paydası arasındaki ilişkiyi çözümleyebilme', 'Doğrudan (MAT.2.1.7, MAT.3.1.9, MAT.3.1.10), destekleyici (MAT.3.1.11)', 'Ayrıntılı değerlendirme aşağıdaki "Kesirleri Kodluyorum" başlığındadır.'],
      ['Basın ve Yayın Kulübü: haberleri okur', 'T.O.3.1 Okuma sürecini yönetebilme; T.O.3.2 Okudukları ile ilgili anlam oluşturabilme; T.O.3.3 Okuduklarını çözümleyebilme', 'Destekleyici', 'Okunan haberden yola çıkarak sınıf gazetesi için kısa bir haber yazılır.'],
      ['Basın ve Yayın Kulübü: Dinle düğmesi', 'T.D.3.1 Dinlemeyi/izlemeyi yönetebilme; T.D.3.2 Dinledikleri/izledikleri ile ilgili anlam oluşturabilme', 'Destekleyici', 'Dinlenen yazının ana fikri sözlü olarak özetlenir.'],
    ],
  },
  {
    baslik: 'Kızıl Minareli Cami',
    sutunlar: CAMI_SUTUNLARI,
    satirlar: [
      ['1. Eşik', 'T.K.3.1 Konuşmalarını yönetebilme; T.K.3.3 Konuşma kurallarını uygulayabilme', 'Destekleyici', 'D14 Saygı: D14.1 Nezaketli olmak; D14.3 Çevresine, millî ve manevi değerlerine saygı duymak', 'Farklı ortamlarda uygun ses düzeyi sınıfça örneklendirilir.'],
      ['2. Şadırvan', 'HB.3.5.4 Çevresel sürdürülebilirliğe yönelik kaynaklardan bilgi toplayabilme; HB.2.5.4 Doğal kaynakları tasarruflu kullanma davranışlarını günlük yaşamına yansıtabilme', 'Destekleyici (HB.3.5.4), doğrudan (HB.2.5.4)', 'D17 Tasarruf: D17.2 İsraftan kaçınmak; D18 Temizlik: D18.1 Kişisel temizlik ve bakımına önem vermek', 'Okulda bir hafta boyunca su tasarrufu gözlem çizelgesi tutulur.'],
      ['3. Revak', 'MAT.3.1.4 Sayıları ileriye ve geriye doğru ritmik sayabilme; HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Destekleyici', 'D7 Estetik: D7.1 Duyusal derinliği anlamak; D3 Çalışkanlık: D3.3 Araştırmacı ve sorgulayıcı olmak', 'Okul binasındaki tekrar eden mimari öğeler ritmik sayılır.'],
      ['4. Harim', 'T.D.3.1 Dinlemeyi/izlemeyi yönetebilme', 'Destekleyici', 'D12 Sabır: D12.2 Düşünce, duygu ve davranışlarında kontrollü olmak; D14 Saygı: D14.3', 'Sınıfta bir dakikalık sessiz dinleme ve duyulanları paylaşma yapılır.'],
      ['5. Mihrap', 'HB.2.5.2 Doğadan yararlanarak yönünü belirleyebilme', 'Destekleyici', 'D3 Çalışkanlık: D3.2 Planlı olmak; D11 Özgürlük: D11.2 Kararlı olmak', 'Okul bahçesinde Güneş\'in konumundan yararlanarak yön bulunur.'],
      ['6. Minber', 'T.K.3.1 Konuşmalarını yönetebilme; HB.3.1.2 Okuldaki hak ve sorumluluklarına uygun davranabilme', 'Destekleyici', 'D1 Adalet: D1.2 Hakkaniyetli davranmak; D14 Saygı: D14.1 Nezaketli olmak', 'Sınıf tartışmalarında söz alma kuralları birlikte belirlenir.'],
      ['7. Vaaz Kürsüsü', 'T.D.3.2 Dinledikleri/izledikleri ile ilgili anlam oluşturabilme; T.D.3.3 Dinlediklerini/izlediklerini çözümleyebilme', 'Destekleyici', 'D14 Saygı: D14.1 Nezaketli olmak; D3 Çalışkanlık: D3.3 Araştırmacı ve sorgulayıcı olmak', 'Dinlenen hikâyenin iletisi resimle ifade edilir.'],
      ['8. Kubbe', 'Zenginleştirme etkinliği: Kubbedeki geometrik biçimleri ve ışığın mekâna girişini gözlemleyerek mimari ile ışık arasındaki ilişkiyi fark eder.', 'Zenginleştirme', 'D7 Estetik: D7.1 Duyusal derinliği anlamak; D7.3 Sanatsal ve görsel zevkleri hayatın bir parçası hâline getirmek', 'Sınıf penceresinden giren ışığın gün içindeki yeri işaretlenir.'],
      ['9. Çini', 'MAT.3.3.7 Bir parçası verilen simetrik şekli simetri doğrusuna göre yapılandırabilme; MAT.4.3.9 Bir şeklin doğruya göre simetrisini yapılandırabilme; GS.3.1.1 Doğadaki ve sanat eserlerindeki sıcak ve soğuk renk uyumlarını algılayabilme', 'Destekleyici', 'D7 Estetik: D7.2 Üretkenliği ve ruhsal gelişimi desteklemek; D7.3', 'Kareli kâğıtta yarısı verilen bir çini deseni simetrisiyle tamamlanır.'],
      ['10. Kitabe', 'Zenginleştirme etkinliği: Harf ve kelime seçerek hat sanatının estetik yönünü tanır.', 'Zenginleştirme', 'D7 Estetik: D7.3; D14 Saygı: D14.3 Çevresine, millî ve manevi değerlerine saygı duymak', 'Öğrenciler sevdikleri bir kelimeyi süslü bir çerçeve içinde yazar.'],
      ['11. Minare', 'T.K.3.1 Konuşmalarını yönetebilme', 'Destekleyici', 'D14 Saygı: D14.1 Nezaketli olmak; D4 Dostluk: D4.2 Arkadaşları ile etkili iletişim kurmak', 'Yakın ve uzak mesafede uygun iletişim yolları karşılaştırılır.'],
      ['Kapanış: Cami Haritası', 'HB.3.5.2 Krokiyi kullanarak bulunduğu yerin konumunu algılayabilme', 'Destekleyici', 'D16 Sorumluluk: D16.2 Topluma karşı görevlerini yerine getirmek; D14 Saygı: D14.3', 'Okulun krokisi çizilerek önemli noktalar işaretlenir.'],
    ],
  },
];

/** Dış uygulamaların Maarif Modeli bileşenleri açısından değerlendirmesi. */
export const UYGULAMA_DEGERLENDIRMELERI: { baslik: string; aciklama: string; satirlar: string[][] }[] = [
  {
    baslik: 'Kesirleri Kodluyorum',
    aciklama:
      "Kesirleri Kodluyorum, dört eş parçaya ayrılmış kare, dikdörtgen ve daire panolar üzerinde bütün, yarım ve çeyreğin renkli çinilerle modellendiği bir öğrenme oyunudur. Keşfet bölümünde öğrenci çinileri serbestçe yerleştirir; Görev Haritası'nın sekiz seviyesinde kodlama şeridiyle komut dizisi kurarak panoyu hedefe göre tamamlar; Arkadaşımla Oyna bölümünde ise kesir komutları, renk adları ve İngilizce renk adlarıyla üç aşamalı eşli oyun oynar. Aşağıdaki bileşenler, Matematik 3. sınıf \"Sayılar ve Nicelikler (2)\" temasında programın belirttiği bileşenlerden seçilmiştir. Öğrenme çıktılarına 2. sınıftan MAT.2.1.7 de eklenmiştir.",
    satirlar: [
      ['Öğrenme çıktıları', 'MAT.2.1.7 (doğrudan); MAT.3.1.9 (doğrudan); MAT.3.1.10 (doğrudan); MAT.3.1.11 (destekleyici)', 'Bütün, yarım ve çeyreği çinilerle gösterme; bütünü dört eş parçaya ayırma; üç çeyreği oluşturma'],
      ['Alan becerisi', 'MAB3.1 Matematiksel Temsillerden Yararlanma', 'Renk ile kesir arasında kurulan temsil (kırmızı bütün, yeşil yarım, mavi çeyrek)'],
      ['Kavramsal beceriler', 'KB2.4 Çözümleme; KB2.11 Gözleme Dayalı Tahmin Etme', 'Panoyu parçalara ayırma; bir çininin boş alana sığıp sığmayacağını tahmin etme'],
      ['Eğilimler', 'E1.1 Merak; E2.5 Oyunseverlik; E3.1 Muhakeme', 'Seviye ilerledikçe artan görevler ve oyun kurgusu'],
      ['Sosyal-duygusal öğrenme becerileri', 'SDB1.2 Kendini Düzenleme (Öz Düzenleme); SDB2.1 İletişim; SDB2.2 İş Birliği', 'Sırayla oynama, komutu dinleme, eşli oyunda birlikte karar verme'],
      ['Değerler', 'D3 Çalışkanlık (D3.1 Azimli olmak)', 'Hatalı komut dizisini düzelterek seviyeyi tamamlama'],
      ['Okuryazarlık becerisi', 'OB2 Dijital Okuryazarlık', 'Kodlama şeridinde komutları sıralama ve çalıştırma'],
      ['Disiplinler arası ilişki', 'Görsel Sanatlar; Beden Eğitimi ve Oyun', 'Çini motifli pano tasarımı; grupla oynanan kesir oyunu'],
    ],
  },
  {
    baslik: 'Rota Aksaray',
    aciklama:
      "Rota Aksaray, Aksaray'daki müze, tarihî yapı, tabiat parkı ve kültürel miras alanlarını harita, rota ve gezi planlama araçlarıyla bir araya getiren okul dışı öğrenme ortamları rehberidir. Öğretmen; durakları, ziyaret bilgilerini ve kademeye uygun gözlem sorularını inceleyerek gezisini planlar. Aşağıdaki bileşenler, Hayat Bilgisi 3. sınıf \"Yaşadığım Yer ve Ülkem\" öğrenme alanında programın belirttiği bileşenlerden seçilmiştir. Öğrenme çıktılarına aynı programın \"Doğa ve Çevre\" alanından HB.3.5.2 ile HB.3.5.4, 2. sınıftan HB.2.4.1 ve 4. sınıf Sosyal Bilgiler programından SB.4.2.1 ile SB.4.3.3 de eklenmiştir.",
    satirlar: [
      ['Öğrenme çıktıları', 'HB.3.4.1 (doğrudan); HB.2.4.1 (doğrudan); HB.3.5.2 (destekleyici); HB.3.5.4 (destekleyici); SB.4.2.1 (destekleyici); SB.4.3.3 (destekleyici)', 'Tarihî mekân ve doğal güzellikleri tanıma ve koruma; harita üzerinde konum belirleme; çevresel sürdürülebilirlik'],
      ['Alan becerisi', 'SBAB2.2 Kaynaklardan Bilgi Toplama', 'Mekân tanıtımları, fotoğraflar ve ziyaret bilgilerinden yararlanma'],
      ['Kavramsal beceri', 'KB2.4 Çözümleme', 'Rotadaki durakları dönem ve özelliklerine göre karşılaştırma'],
      ['Eğilimler', 'E1.1 Merak; E3.8 Soru Sorma', 'Gezi öncesinde ve sırasında gözlem sorularıyla çalışma'],
      ['Sosyal-duygusal öğrenme becerileri', 'SDB2.1 İletişim; SDB2.2 İş Birliği', 'Grup hâlinde gezi planı hazırlama ve görev paylaşımı'],
      ['Değerler', 'D14 Saygı (D14.3 Çevresine, millî ve manevi değerlerine saygı duymak); D19 Vatanseverlik (D19.3 Ülke varlıklarına sahip çıkmak); D5 Duyarlılık (D5.2 Çevreye ve canlılara değer vermek)', 'Tarihî ve doğal mirası koruma bilinci'],
      ['Okuryazarlık becerileri', 'OB6 Vatandaşlık Okuryazarlığı; OB9 Sanat Okuryazarlığı', 'Kültürel mirası tanıma ve mimari eserleri inceleme'],
    ],
  },
];

export const OGRENME_CIKTILARI_KAYNAKLARI = [
  'Hayat Bilgisi Dersi Öğretim Programı (2 ve 3. sınıflar): tymm.meb.gov.tr/ogretim-programlari/hayat-bilgisi-dersi',
  'Sosyal Bilgiler Dersi Öğretim Programı (4. sınıf): tymm.meb.gov.tr/ogretim-programlari/sosyal-bilgiler-dersi',
  'Fen Bilimleri Dersi Öğretim Programı (3 ve 4. sınıflar): tymm.meb.gov.tr/ogretim-programlari/fen-bilimleri-dersi',
  'İlkokul Matematik Dersi Öğretim Programı: tymm.meb.gov.tr/ogretim-programlari/ilkokul-matematik-dersi',
  'İlkokul Türkçe Dersi Öğretim Programı: tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi',
  'İngilizce Dersi Öğretim Programı (Temel Eğitim): tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim',
  'Görsel Sanatlar Dersi Öğretim Programı (Temel Eğitim): tymm.meb.gov.tr/ogretim-programlari/gorsel-sanatlar-dersi-temel-egitim',
  'Erdem-Değer-Eylem Çerçevesi: tymm.meb.gov.tr/beceriler/erdem-deger-eylem-cercevesi',
];

export function ogrenmeCiktilariBloklari(): GuideBlock[] {
  return [
    {
      type: 'paragraph',
      text: 'Bu bölüm, Dijital Öğrenme Kampüsü etkinliklerinin Türkiye Yüzyılı Maarif Modeli (TYMM) ilkokul öğretim programlarındaki öğrenme çıktılarıyla ilişkisini gösterir. Eşleştirme 2, 3 ve 4. sınıf programlarına dayanır. Programda doğrudan karşılığı bulunmayan etkinlikler, öğrencinin merakını ve ilgisini derinleştiren zenginleştirme etkinlikleri olarak sunulmuştur. Cami durakları ayrıca Erdem-Değer-Eylem Çerçevesi ile ilişkilendirilmiştir.',
    },
    {
      type: 'paragraph',
      text: 'Bir binanın tablosunu görmek için başlığına dokunun. Bu bölümü tek başına yazdırabilir ya da PDF olarak kaydederek ders planınıza ekleyebilirsiniz; yazdırırken bütün tablolar açık çıkar.',
    },
    {
      type: 'table',
      caption: 'İlişki düzeyleri',
      columns: ['İlişki düzeyi', 'Anlamı'],
      rows: [
        ['Doğrudan', 'Etkinlik, öğrenme çıktısının öngördüğü davranışı doğrudan çalıştırır.'],
        ['Destekleyici', 'Etkinlik öğrenme çıktısının bir boyutunu çalıştırır; önerilen sınıf içi uygulamayla tamamlanır.'],
        ['Zenginleştirme', 'Etkinlik programın ötesine geçerek öğrencinin merakını, ilgisini ve gözlem becerisini derinleştirir.'],
      ],
    },
    ...OGRENME_CIKTILARI_TABLOLARI.map((tablo): GuideBlock => ({
      type: 'collapsible',
      title: tablo.baslik,
      blocks: [
        { type: 'table', caption: `Öğrenme çıktıları: ${tablo.baslik}`, columns: tablo.sutunlar, rows: tablo.satirlar },
      ],
    })),
    {
      type: 'paragraph',
      text: 'İngilizce öğrenme çıktıları programdaki beceri kodlarıyla verilmiştir: L dinleme, S konuşma, V kelime bilgisi, G dil yapısı.',
    },
    { type: 'subheading', text: 'Uygulamaların Maarif Modeli açısından değerlendirmesi' },
    ...UYGULAMA_DEGERLENDIRMELERI.map((uygulama): GuideBlock => ({
      type: 'collapsible',
      title: uygulama.baslik,
      blocks: [
        { type: 'paragraph', text: uygulama.aciklama },
        {
          type: 'table',
          caption: `Maarif Modeli bileşenleri: ${uygulama.baslik}`,
          columns: ['Bileşen', 'Karşılığı', 'Uygulamadaki yeri'],
          rows: uygulama.satirlar,
        },
      ],
    })),
    { type: 'subheading', text: 'Kaynaklar' },
    { type: 'list', items: OGRENME_CIKTILARI_KAYNAKLARI },
    { type: 'note', label: 'Erişim tarihi', text: OGRENME_CIKTILARI_KONTROL_TARIHI },
  ];
}
