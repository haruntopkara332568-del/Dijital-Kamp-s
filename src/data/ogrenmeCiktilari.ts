/**
 * Öğretmen kılavuzundaki "Öğrenme çıktıları eşleştirmesi (öğretmen çıktısı)" bölümünün verisi.
 *
 * Kod ve metinler Türkiye Yüzyılı Maarif Modeli (TYMM) ilkokul öğretim programlarından
 * (tymm.meb.gov.tr) alınmıştır. Programda bulunmayan bir kod ya da metin buraya yazılmaz.
 * Kampüste olmayan bir etkinlik eklenmez; etkinlik adları ve yolları değişirse bu dosya da güncellenir.
 */
import type { GuideBlock } from '@/src/data/ogretmenKilavuzu';

export const OGRENME_CIKTILARI_KONTROL_TARIHI = '13 Aralık 2026';

const SUTUNLAR = ['Etkinlik', 'Öğrenme çıktısı', 'Uyum', 'Öğretmen notu'];

/** Bina ya da alan başına bir tablo; her satırın ilk hücresi tablo içinde tektir. */
export const OGRENME_CIKTILARI_TABLOLARI: { baslik: string; satirlar: string[][] }[] = [
  {
    baslik: 'İngilizce Öğreniyorum (3. sınıf)',
    satirlar: [
      ['1. aşama: Hello Garden', 'ENG.3.1 School Life, selamlaşma ve tanışma: dinleme (L), kelime (V1), konuşma (S1, S2)', 'Doğrudan', '—'],
      ['2. aşama: My Name Is…', 'ENG.3.1 School Life, tanışma: dinleme (L), kelime (V1), dil yapısı (G1), konuşma (S3, S4)', 'Doğrudan', '—'],
      ['3. aşama: How Old Are You?', 'ENG.3.1 School Life, yaşlar ve doğum günü: kelime (V1), dil yapısı (G1), konuşma (S3–S5)', 'Doğrudan', '—'],
      ['4. aşama: Welcome to Sultanhanı!', "ENG.3.1 kelime (V1) ve dil yapısı (G1, \"This is a ___\"); HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme", 'Kısmi', 'Kapı, duvar, avlu gibi mekân kelimeleri 3. sınıf İngilizce temalarında yer almaz; tanıtma kalıbı 1. temayla örtüşür.'],
      ['5. aşama: Talking with Alex', 'ENG.3.1 konuşma (S3–S5): selamlaşma, teşekkür, tanıtma', 'Kısmi', 'Konu Sultanhanı olduğu için tema dışıdır; kalıplar 1. temadandır.'],
      ['Akıllı tahta: Kervansaray Macerası', 'ENG.3.1 dinleme (L2) ve konuşma (S2–S4)', 'Kısmi', 'Sınıfta ortak oynanır; diyalog 5. aşamayla aynı kalıpları kullanır.'],
    ],
  },
  {
    baslik: 'Kapıların Anlattığı Hikâye (İngilizce sınıfı masalarından açılır)',
    satirlar: [
      ['Keşfet: kapıları karşılaştırır', 'GS.3.1.1 Doğadaki ve sanat eserlerindeki sıcak ve soğuk renk uyumlarını algılayabilme', 'Kısmi', 'Kapıların renklerine dikkat çekildiğinde bağ güçlenir.'],
      ['Öğren: Door ve Kapı eşleştirir', 'ENG.3.1 kelime (V1)', 'Kısmi', '"Door" kelimesi 3. sınıf temalarının kelime listesinde yoktur.'],
      ['Üret: kapı çizer', "GS.3.1.2 Sıcak veya soğuk renk uyumunu kullanarak Türkiye'deki tarihî mekânlara ve doğal güzelliklere ilişkin izlenimlerini yansıtan resim yapabilme", 'Kısmi', 'Anadolu motifli kapıyı sıcak ya da soğuk renklerle boyamaları istenirse çıktı tam karşılanır.'],
      ['Paylaş: kendini değerlendirir', 'HB.3.1.1 Güçlü ve gelişime açık olduğu alanlara karar verebilme', 'Kısmi', 'Üç simgeyle yapılan değerlendirme çıktının başlangıcıdır.'],
    ],
  },
  {
    baslik: 'Hayalden Gerçeğe: meslekler',
    satirlar: [
      ['On iki meslek sahnesinin tamamı', 'HB.3.3.3 Mesleklerin toplumsal yaşamdaki önemini yorumlayabilme', 'Doğrudan', 'Sahne sonunda "Bu meslek olmasaydı ne olurdu?" diye sorulabilir.'],
      ['Astronot', 'FB.3.3.1 Kayaçlar, madenler ve mineraller ile ilgili tümdengelimsel akıl yürütebilme; FB.5.1.2 Ay\'ın özellikleri, dönme ve dolanma hareketleri ile ilgili bilimsel çıkarım yapabilme', 'Kısmi; FB.5.1.2 zenginleştirme (5. sınıf)', 'Ay\'dan kaya örneği alınır; kayaç bağı zayıftır.'],
      ['Doktor', 'HB.3.2.1 Sağlığını korumaya yönelik davranışlarını düzenleyebilme', 'Kısmi', '—'],
      ['Veteriner', 'HB.3.5.1 Doğadaki varlıkların insan yaşamı için önemini yorumlayabilme', 'Kısmi', '—'],
      ['Pilot', 'Meslekler satırındaki HB.3.3.3 dışında eşleşen çıktı yok', 'Eşleşme yok', '—'],
      ['Mimar', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Kısmi', 'Selçuklu köşkü tasarlanır.'],
      ['İtfaiyeci', 'HB.3.2.2 Güvenliğini tehdit eden bir durumla karşılaştığında yapılması gerekenleri sorgulayabilme; HB.3.5.3 Afetlere yönelik yapılması gerekenleri sınıflandırabilme', 'HB.3.2.2 doğrudan; HB.3.5.3 kısmi', 'Alarm, 112, dumanda eğilerek çıkış ve toplanma alanı adımları vardır.'],
      ['Trafik Polisi', 'HB.3.2.3 Trafik kurallarına uymanın önemine ilişkin özgün ürünler sentezleyebilme', 'Kısmi', 'Sahnede ürün oluşturulmaz; sınıfta afiş ya da kısa sunumla tamamlanabilir.'],
      ['Arkeolog', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Kısmi', 'Göbeklitepe kazısında buluntunun yeri kaydedilir.'],
      ['Yazılım Mühendisi', 'HB.3.6.2 Teknolojik gelişmelerin günlük yaşama etkisini çözümleyebilme; MAT.3.3.8 Yönerge ile yapılandırılan ve bir parçası verilen bir şekli tamamlayarak simetrisini oluşturmaya ilişkin kodlama stratejilerini kullanarak yargıda bulunabilme', 'Kısmi', 'MAT.3.3.8 yalnızca kodlama yönüyle örtüşür; sahnede simetri yoktur.'],
      ['Bilim İnsanı', 'FB.3.1.2 Bilim insanlarının özelliklerine ilişkin genelleme yapabilme; FB.5.4.3 Tam gölgeyi bilimsel olarak gözlemleyebilme', 'FB.3.1.2 kısmi; FB.5.4.3 zenginleştirme (5. sınıf)', 'Öğrenci tahmin eder, gölgeyi ölçer, lambayı oynatır ve karşılaştırır.'],
      ['Ziraat Mühendisi', 'FB.3.7.2 Bir bitkinin yetişmesi için gerekenlere ilişkin genelleme yapabilme; FB.3.7.1 Toprak oluşumuna ve yapısına ilişkin bilimsel gözlem yapabilme', 'FB.3.7.2 doğrudan; FB.3.7.1 kısmi', '—'],
      ['Deniz Biyoloğu', 'FB.3.8.2 Yaşam alanındaki canlı çeşitliliğini operasyonel olarak tanımlayabilme; FB.3.8.1 Canlıların yaşam alanlarının özelliklerini belirlemeye yönelik kanıt kullanabilme; FB.3.2.1 Canlıları; mikroskopla görülebilen canlılar, mantarlar, bitkiler ve hayvanlar olarak sınıflandırabilme', 'FB.3.8.2 doğrudan; diğerleri kısmi', '—'],
    ],
  },
  {
    baslik: 'Yerden Göklere Gözlemevi',
    satirlar: [
      ['Dünya küresi: katmanlar ve Türkiye', "FB.4.3.1 Dünya'nın şekli ile ilgili bilimsel gözleme dayalı tahmin yapabilme; FB.4.3.2 Dünya'nın yapısıyla ilgili bilimsel model oluşturabilme", 'Zenginleştirme (4. sınıf)', '—'],
      ['Güneş kâşifi ve Ay Gezgini', "FB.5.1.1 Güneş'in yapısı ve dönme hareketi ile ilgili bilgi toplayabilme; FB.5.1.2 Ay'ın özellikleri, dönme ve dolanma hareketleri ile ilgili bilimsel çıkarım yapabilme", 'Zenginleştirme (5. sınıf)', '—'],
      ['Hangisi Nedir: yıldız, gezegen, uydu', 'FB.5.1.1 ve FB.5.1.2 (bir üst satırda)', 'Zenginleştirme (5. sınıf)', 'İlkokul programında yıldız, gezegen ve uydu ayrımına ayrılmış bir çıktı bulunamadı.'],
      ["Güneş'in Işığını Keşfediyorum", "FB.4.3.3 Dünya'nın hareketlerini gözlemlerine dayanarak tahmin edebilme", 'Zenginleştirme (4. sınıf)', "Dünya'nın aydınlık ve karanlık yüzleri işaretlenir."],
      ['Gündüzü ve Geceyi Oluşturuyorum', "FB.4.3.3 Dünya'nın hareketlerini gözlemlerine dayanarak tahmin edebilme", 'Zenginleştirme (4. sınıf)', '—'],
      ["Ay'ın Evrelerini Keşfediyorum", "FB.5.1.3 Ay'ın evrelerini temsil eden bilimsel model oluşturabilme", 'Zenginleştirme (5. sınıf)', '—'],
      ['Güneş Sistemi Kâşifi', 'Eşleşen çıktı bulunamadı', 'Eşleşme yok', 'Merak uyandırma etkinliği olarak kullanılabilir.'],
      ['Gökyüzünün Ressamı: takımyıldızlar', 'Eşleşen çıktı bulunamadı', 'Eşleşme yok', 'Merak uyandırma etkinliği olarak kullanılabilir.'],
      ['Samanyolu: galaktik adres', 'Eşleşen çıktı bulunamadı', 'Eşleşme yok', 'Merak uyandırma etkinliği olarak kullanılabilir.'],
      ['Teleskop ve Güneş sistemi tanıtım kartları', 'Eşleşen çıktı bulunamadı', 'Eşleşme yok', 'Bilgi kartlarıdır.'],
    ],
  },
  {
    baslik: 'Keşif Merkezi',
    satirlar: [
      ['Gezi ve Keşif Kulübü: Geziyi Planla', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Kısmi', 'Rota Aksaray dış bir sayfadır; içeriği bu eşleştirmede incelenmedi.'],
      ['Tuz Gölü gezisi: gölü koruma ve doğal güzellik', 'HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme; HB.3.5.4 Çevresel sürdürülebilirliğe yönelik kaynaklardan bilgi toplayabilme', 'HB.3.4.1 doğrudan; HB.3.5.4 kısmi', 'Son durakta "Tuz Gölü\'nü korumak için neler yapabilirsin?" sorusu vardır.'],
      ['Tuz Gölü gezisi: flamingolar ve yaşam alanı', 'FB.3.8.1 Canlıların yaşam alanlarının özelliklerini belirlemeye yönelik kanıt kullanabilme; FB.3.8.3 Yaşam alanlarının korunması için yapılacakları sorgulayabilme', 'Kısmi', '—'],
      ['Tuz Gölü gezisi: tuz kabuğundaki şekiller', 'MAT.3.3.2 Kenar sayılarına göre geometrik şekilleri sınıflandırabilme', 'Kısmi', 'Şekillerin kenarlarını saydırmak çıktıyı güçlendirir.'],
      ['Tasarım Atölyesi: Kesirleri Kodluyorum', 'MAT.3.1.9 Bütün, yarım ve çeyreğin kesirle gösterimi için modellerden yararlanabilme; MAT.3.1.10 Bir bütünü eş parçalar oluşturacak şekilde birim kesir olarak çözümleyebilme; MAT.3.1.11 Bir kesrin payı ile paydası arasındaki ilişkiyi çözümleyebilme', 'Kısmi', 'Dış bir uygulamadır; hangi çıktıları tam karşıladığı incelenmedi.'],
      ['Basın ve Yayın Kulübü: haberleri okur', 'T.O.3.1 Okuma sürecini yönetebilme; T.O.3.2 Okudukları ile ilgili anlam oluşturabilme; T.O.3.3 Okuduklarını çözümleyebilme', 'Kısmi', 'Külliye Gazetesi ve Merak Dergisi yazıları kullanılır.'],
      ['Basın ve Yayın Kulübü: Dinle düğmesi', 'T.D.3.1 Dinlemeyi/izlemeyi yönetebilme; T.D.3.2 Dinledikleri/izledikleri ile ilgili anlam oluşturabilme', 'Kısmi', '—'],
    ],
  },
  {
    baslik: 'Kızıl Minareli Cami',
    satirlar: [
      ['1. Eşik', 'T.K.3.1 Konuşmalarını yönetebilme (ç: konuşma kurallarına uygun ses düzeyi, nezaket ifadeleri ve göz temasıyla iletişimi sürdürür); T.K.3.3 Konuşma kurallarını uygulayabilme', 'Kısmi', 'Fısıltı ve sessiz gözlem ses düzeyini ayarlamayla ilişkilidir.'],
      ['2. Şadırvan', 'HB.3.5.4 Çevresel sürdürülebilirliğe yönelik kaynaklardan bilgi toplayabilme; HB.2.5.4 Doğal kaynakları tasarruflu kullanma davranışlarını günlük yaşamına yansıtabilme', 'HB.3.5.4 kısmi; HB.2.5.4 doğrudan (2. sınıf)', '—'],
      ['3. Revak', 'MAT.3.1.4 Sayıları ileriye ve geriye doğru ritmik sayabilme; HB.3.4.1 Yakın çevresindeki tarihî mekân ve doğal güzelliklerin korunmasının önemini fark edebilme', 'Kısmi', 'Sütunlar ritmik sayılır.'],
      ['4. Harim', 'T.D.3.1 Dinlemeyi/izlemeyi yönetebilme', 'Kısmi', '—'],
      ['5. Mihrap', 'HB.2.5.2 Doğadan yararlanarak yönünü belirleyebilme', 'Kısmi (2. sınıf)', '3. sınıf programında yön bulmaya ayrılmış bir çıktı bulunamadı.'],
      ['6. Minber', 'T.K.3.1 Konuşmalarını yönetebilme; HB.3.1.2 Okuldaki hak ve sorumluluklarına uygun davranabilme', 'Kısmi', 'Söz hakkını paylaşma sınıf kurallarıyla ilişkilendirilebilir.'],
      ['7. Vaaz Kürsüsü', 'T.D.3.2 Dinledikleri/izledikleri ile ilgili anlam oluşturabilme; T.D.3.3 Dinlediklerini/izlediklerini çözümleyebilme', 'Kısmi', '—'],
      ['8. Kubbe', 'FB.5.4.1 Bir kaynaktan çıkan ışığın her yönde doğrusal bir yol izlediğini bilimsel olarak gözlemleyebilme', 'Zenginleştirme (5. sınıf)', 'Öğrenci ışığın izini sürer.'],
      ['9. Çini', 'MAT.3.3.7 Bir parçası verilen simetrik şekli simetri doğrusuna göre yapılandırabilme; GS.3.1.1 Doğadaki ve sanat eserlerindeki sıcak ve soğuk renk uyumlarını algılayabilme', 'Kısmi', 'Deseni tamamlarken simetriye dikkat çekilebilir.'],
      ['10. Kitabe', 'Eşleşen çıktı bulunamadı', 'Eşleşme yok', 'Süs panosudur; gerçek bir kitabe okuması yapılmaz.'],
      ['11. Minare', 'T.K.3.1 Konuşmalarını yönetebilme', 'Kısmi', '3. sınıf fen programında ses ünitesi yoktur.'],
      ['Kapanış: Cami Haritası', 'HB.3.5.2 Krokiyi kullanarak bulunduğu yerin konumunu algılayabilme', 'Kısmi', 'Duraklar sırasıyla haritaya dizilir.'],
    ],
  },
];

export const OGRENME_CIKTILARI_KAYNAKLARI = [
  'Hayat Bilgisi Dersi Öğretim Programı (1, 2 ve 3. sınıflar): tymm.meb.gov.tr/ogretim-programlari/hayat-bilgisi-dersi',
  'Fen Bilimleri Dersi Öğretim Programı (3, 4 ve 5. sınıflar): tymm.meb.gov.tr/ogretim-programlari/fen-bilimleri-dersi',
  'İlkokul Matematik Dersi Öğretim Programı: tymm.meb.gov.tr/ogretim-programlari/ilkokul-matematik-dersi',
  'İlkokul Türkçe Dersi Öğretim Programı: tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi',
  'İngilizce Dersi Öğretim Programı (Temel Eğitim): tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim',
  'Görsel Sanatlar Dersi Öğretim Programı (Temel Eğitim): tymm.meb.gov.tr/ogretim-programlari/gorsel-sanatlar-dersi-temel-egitim',
];

export function ogrenmeCiktilariBloklari(): GuideBlock[] {
  return [
    {
      type: 'paragraph',
      text: "Bu bölüm kampüsteki etkinlikleri Türkiye Yüzyılı Maarif Modeli (TYMM) ilkokul öğretim programlarındaki öğrenme çıktılarıyla eşleştirir. Kampüs şu an 3. sınıf için açık olduğundan eşleştirme 3. sınıf çıktılarına göre yapıldı; 3. sınıfta karşılığı olmayan yerlerde 2., 4. ya da 5. sınıf çıktısı yazıldı. Kodlar ve metinler MEB'in TYMM sitesinden alındı.",
    },
    {
      type: 'paragraph',
      text: 'Bu bölümü tek başına yazdırıp ya da PDF olarak kaydedip ders planınıza ekleyebilirsiniz.',
    },
    {
      type: 'table',
      caption: 'Uyum düzeyleri',
      columns: ['Uyum', 'Anlamı'],
      rows: [
        ['Doğrudan', 'Etkinlik, çıktının istediği davranışı doğrudan çalıştırır.'],
        ['Kısmi', 'Etkinlik çıktının bir bölümünü çalıştırır; tamamı için sınıf içi çalışma gerekir.'],
        ['Zenginleştirme', 'Çıktı 4. ya da 5. sınıf programındadır; 3. sınıfta ön hazırlık ve merak uyandırma için kullanılır.'],
        ['Eşleşme yok', 'Programda bu etkinliğe karşılık gelen bir çıktı bulunamadı.'],
      ],
    },
    ...OGRENME_CIKTILARI_TABLOLARI.flatMap((tablo): GuideBlock[] => [
      { type: 'subheading', text: tablo.baslik },
      { type: 'table', caption: `Öğrenme çıktıları: ${tablo.baslik}`, columns: SUTUNLAR, rows: tablo.satirlar },
    ]),
    { type: 'subheading', text: 'Bilmeniz gerekenler' },
    {
      type: 'list',
      items: [
        'İngilizce programında çıktılar beceri koduyla yazılır (L dinleme, S konuşma, V kelime, G dil yapısı). Burada kodlar kısaltılmış açıklamalarla verildi; tam metinler programın 3. sınıf 1. temasındadır.',
        'Rota Aksaray ve Kesirleri Kodluyorum dış sayfalardır; içerikleri bu eşleştirmede incelenmedi.',
        'Din Kültürü ve Ahlak Bilgisi ile Sosyal Bilgiler programlarına eşleştirme yapılmadı.',
        'Görsel Sanatlar 3. sınıf programının "Sanatın Görsel Dili" ünitesi okunamadı; bu üniteye eşleştirme yapılmadı.',
      ],
    },
    { type: 'subheading', text: 'Kaynaklar' },
    { type: 'list', items: OGRENME_CIKTILARI_KAYNAKLARI },
    { type: 'note', label: 'Son kontrol', text: `${OGRENME_CIKTILARI_KONTROL_TARIHI}. Kodlar ve metinler bu tarihte TYMM sitesindeki programlarla karşılaştırıldı.` },
  ];
}
