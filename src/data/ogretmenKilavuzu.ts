/**
 * "Öğretmenler ve Veliler İçin Kılavuz" sayfasının içeriği.
 * Sayfa bileşeni yalnızca bu veriyi biçimlendirir; yeni sahne veya bölüm eklemek için
 * ilgili tabloya satır ya da `sections` içine bölüm eklemek yeterlidir.
 */

export type GuideBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'subheading'; text: string }
  | { type: 'note'; label?: string; text: string }
  /** Her satır, `columns` ile aynı sayıda hücre taşır; ilk hücre satırın adıdır. */
  | { type: 'table'; caption: string; columns: string[]; rows: string[][] };

export interface GuideSection {
  /** Sayfa içi bağlantı (içindekiler) için sabit kimlik. */
  id: string;
  title: string;
  blocks: GuideBlock[];
}

export const TEACHER_GUIDE = {
  title: 'Öğretmenler ve Veliler İçin Kılavuz',
  backLink: 'Kampüse dön',
  tocTitle: 'İçindekiler',
  sections: [
    {
      id: 'kampus-kisaca',
      title: 'Kampüs kısaca',
      blocks: [
        {
          type: 'list',
          items: [
            'Anadolu motifli, öğrencinin kendi karakteriyle gezdiği 2D bir kampüs; her sahnede bir yer, meslek veya konu kısa görevlerle tanıtılır.',
            'Tarayıcıda açılır, kurulum ve hesap gerekmez.',
            '8 karakterden biri seçilir.',
            'Her etkinlik en fazla 3 adımdır, kısa tutulmuştur.',
            'Hedef kitle 2–4. sınıf.',
          ],
        },
      ],
    },
    {
      id: 'nasil-oynanir',
      title: 'Nasıl oynanır',
      blocks: [
        {
          type: 'list',
          items: [
            'Öğrenci yürür, bir yere yaklaşınca görünen halkaya girer ve etkileşimi başlatır; halkanın dışında etkileşim açılmaz.',
            'Bilgisayar/akıllı tahta: ok tuşları ile yürüme; halkada E, Enter veya Boşluk ile etkileşim.',
            'Telefon/tablet: dokunarak yürüme, halkaya dokunma veya "Etkileşimi Başlat" düğmesi; yön tuşları isteğe bağlı, "Yardım" panelinden açılır.',
            'Kapıların halkasından odalara girilir, çıkış halkasından çıkılır.',
            '"Kampüs Yön Rehberi" hangi binanın hangi yönde olduğunu gösterir.',
            'Derste sınıfın sesi açık olsun; bazı mesleklerde kayıtlı Türkçe anlatım vardır.',
          ],
        },
      ],
    },
    {
      id: 'sahneler',
      title: 'Sahneler ve dersle ilişkisi',
      blocks: [
        { type: 'paragraph', text: 'Eşleştirme tema düzeyindedir; kazanım kodları sonra eklenecektir.' },
        {
          type: 'table',
          caption: 'Sahneler ve dersle ilişkisi',
          columns: ['Sahne', 'Öğrenci ne yapar', 'Ders / tema'],
          rows: [
            ['Kervansaray görevi (Kapıların Anlattığı Hikâye)', 'Kapıları keşfeder, her kapının hikâyesini dinler', 'Sosyal Bilgiler: kültürel miras; Türkçe: dinleme.'],
            ['Sultanhanı ve Göbeklitepe', 'Gezip bilgi noktalarını dinler', 'Sosyal Bilgiler: yer ve kültür.'],
            ['Gözlemevi, Dünya-Güneş-Ay', "Ay Gezgini ile Ay'ın yüzeyini ve Dünya-Güneş-Ay ilişkisini inceler", 'Fen Bilimleri.'],
            ['Gözlemevi, Güneş Sistemi ve Samanyolu', 'Gezegenleri üç boyutlu keşfeder', 'Fen Bilimleri: uzay.'],
            ['Ziraat Mühendisi', 'Toprak nemini ölçer, nem ölçeri toprağa yerleştirir', 'Fen: toprak ve bitki; Hayat Bilgisi: meslekler.'],
            ['Deniz Biyoloğu', 'Kıyı canlılarını fotoğraflar, tanır, haritaya yerleştirir', 'Fen: canlılar ve yaşam alanları.'],
            ['Yazılım Mühendisi', 'Basit bir işi adım adım kurar', 'Bilişim: algoritmik düşünme.'],
            ['Doktor, Veteriner, İtfaiyeci, Bilim İnsanı, Astronot', 'Meslek sınıfında ilgili görevi yapar', 'Hayat Bilgisi / Sosyal Bilgiler: meslekler.'],
          ],
        },
      ],
    },
    {
      id: 'kesif-uretim-merkezi',
      title: 'Keşif ve Üretim Merkezi',
      blocks: [
        {
          type: 'paragraph',
          text: 'Merkez "Keşfet, Öğren, Üret, Paylaş" ilkesiyle kurulmuş üç odadan oluşur; üç oda da çalışır.',
        },
        {
          type: 'table',
          caption: 'Keşif ve Üretim Merkezi odaları',
          columns: ['Oda', 'Ne var', 'Ders / tema'],
          rows: [
            [
              'Gezi ve Keşif Kulübü, Geziyi Planla masası',
              'Rota Aksaray: okul dışı öğrenme ortamları rotası. Sayfa uygulama içinde açılır, yeni sekmede de açılabilir. "Aksaray Kültürel Miras Rotası" görevinde öğrenci dört durağı malzeme ve biçim özelliklerine göre ayırt eder, "Arch" kelimesini "Kemer" ile eşleştirir ve seçtiği duraktan esinlenen özgün bir çalışma üretir (serbest çizim, hazır şekil ya da kısa yazı).',
              'Sosyal Bilgiler: kültürel miras; İngilizce: sözcük eşleştirme; Görsel Sanatlar: üretim.',
            ],
            [
              'Gezi ve Keşif Kulübü, Gezi Yap masası',
              'Tuz Gölü 360° sanal gezisi, 6 durak: Bozkırdan Göle İlk Bakış, Beyaz Tuz Düzlüğü, Pembe Su, Tuzlada Hasat, Flamingo Gözlem Noktası, Gün Batımında Tuz Gölü. Her durakta yön okları, bilgi noktaları ve bir gözlem sorusu vardır (örn. "Tuz kabuğundaki desenler hangi geometrik şekle benziyor?"); gezi bitince "Öğrendiklerim" özeti gösterilir.',
              'Fen Bilimleri: buharlaşma, tuzlu su, canlılar ve yaşam alanları, su tasarrufu; Sosyal Bilgiler: yer ve insan.',
            ],
            [
              'Tasarım Atölyesi',
              'Masada "Kesirleri Kodluyorum" etkinliği (kesirleri oyunla öğrenme). Diğer etkinlikler sonraki aşamada eklenecek.',
              'Matematik: kesirler.',
            ],
            [
              'Basın ve Yayın Kulübü',
              'Duvardaki ekranlardan e-Gazete ("Külliye Gazetesi": kampüsteki yenilikler, ilk manşet Tuz Gölü sanal gezisi) ve e-Dergi ("Merak Dergisi": kampüsü tanıtan yazılar) açılır. Her yazıda "Dinle" düğmesiyle sesli okuma ve "Kampüste nerede?" yol tarifi vardır.',
              'Türkçe: okuma ve dinleme.',
            ],
          ],
        },
      ],
    },
    {
      id: 'cami',
      title: 'Cami: Konuşan Cami ve değer alanları',
      blocks: [
        {
          type: 'paragraph',
          text: 'Cami, avlu ve harimde gezen öğrenciye kendi sesiyle eşlik eder. Her durak bir açılış, en fazla üç adım, kart seçerek yanıtlanan kısa bir soru ve "birlikte tekrar" ile ilerler. Yazı yazdırılmaz, "yanlış" denmez. Her durak bir değer alanıyla etiketlidir; MEB kazanım kodlarıyla eşleştirme henüz yapılmadı.',
        },
        {
          type: 'table',
          caption: 'Cami durakları ve değer alanları',
          columns: ['Durak', 'Öğrenci ne yapar', 'Değer alanı'],
          rows: [
            ['1. Eşik', 'Ses halkalarıyla fısıltıyı ve sessiz gözlemi dener, içeride fark ettiği üç şeyi seçer', 'Aile ve sosyal çevre'],
            ['2. Şadırvan', 'Musluk kapatır, su damlasının yolculuğunu sıralar, su tasarrufu için üç öneri seçer', 'Fiziksel çevre'],
            ['3. Revak', 'Sütun ritmini sayar, üç gözlemi (üst örtü, sütun ve kemer, gölge) eşleştirir', 'Aile ve sosyal çevre'],
            ['4. Harim', 'Bir dakika sessizce dinler, beş şeyi bulur, neler duyduğunu seçer', 'İnsan'],
            ['5. Mihrap', 'Oku kıble (güney) yönüne çevirir, iyi bir hedef seçer', 'Aile ve sosyal çevre'],
            ['6. Minber', 'Söz hakkını paylaşır, güzel sözleri davranışlarla eşleştirir (adalet, paylaşmak, dinlemek, nezaket)', 'Aile ve sosyal çevre'],
            ['7. Vaaz Kürsüsü', 'Kısa bir hikâye dinler, soruları kart seçerek yanıtlar', 'Aile ve sosyal çevre'],
            ['8. Kubbe', 'Şekilleri bulur (yuvarlak, kemer, tekrar, merkez, ışık), ışığın izini sürer', 'İnsan'],
            ['9. Çini', 'Çinideki renklerden üçünü seçer, deseni tamamlar', 'Fiziksel çevre'],
            ['10. Kitabe', 'Bir harf ve ona uyan güzel bir kelime seçer, harf çerçevesini seçer (süs panosudur, gerçek bir kitabe okuması değildir)', 'Fiziksel çevre'],
            ['11. Minare', 'Sesin uzaklığını dinler, uzak bir noktaya mesaj gönderir, nazik bir iletişim yöntemi seçer', 'Fiziksel çevre'],
            ['Kapanış: Cami Haritası', '11 sembolü durak sırasıyla haritaya dizer; puan ve doğru-yanlış yoktur; sonunda bir cümleyi tamamlar (örn. "Camiye girerken sessiz olurum")', 'Tamamı'],
          ],
        },
        { type: 'subheading', text: 'Cami için öğretmen notları' },
        {
          type: 'list',
          items: [
            'Etkinlikleri ibadet alanının huzurunu bozmayacak ses düzeyinde uygulayın.',
            'Eşyalara, çinilere ve hatlara dokundurmadan gözlem yaptırın.',
            '"Doğru cevap" aramak yerine çocukların gördüklerini tarif etmelerine fırsat verin.',
            'Namaz vakti veya ibadet sırasında etkinliği durdurun.',
            'Küçük yaş gruplarında yazıdan çok seçme, eşleştirme ve dinleme kullanın.',
            'Sınıfta akıllı tahtada ortak yürüyüş için uygundur.',
          ],
        },
      ],
    },
    {
      id: 'sinifta-kullanim',
      title: 'Sınıfta kullanım',
      blocks: [
        { type: 'paragraph', text: 'En kolayı tek bir sahneyi tahtada ortak açmak.' },
        {
          type: 'steps',
          items: [
            'Hazırlık: kampüsü açın, dersin konusuna uyan sahneyi önceden bulun.',
            'Etkinlik: bir öğrenci karakterini seçsin, görevi sınıfa sesli yürütün, sırayla öğrenciler gelsin.',
            'Sözlü dönüş: Ne gördün? Ne öğrendin? Gerçek hayatta nerede karşılaşabilirsin?',
          ],
        },
        {
          type: 'paragraph',
          text: 'Alternatifler: tablette ikili çalışma, bağlantıyı aileyle paylaşıp evde keşfetme.',
        },
        {
          type: 'paragraph',
          text: 'Etkinlikler yazı yazdırmadığı için okuma-yazma bilmeyen öğrenciler de katılabilir.',
        },
      ],
    },
    {
      id: 'erisilebilirlik',
      title: 'Erişilebilirlik ve ayarlar ("Yardım" panelinden)',
      blocks: [
        {
          type: 'list',
          items: [
            'Yazı boyutu (Normal/Büyük/Çok büyük)',
            'Okumayı kolaylaştır (Lexend yazı tipi, geniş aralık)',
            'Yüksek kontrast',
            'Sakin mod (animasyonlar ve süs sesleri durur, görev anlatımı açık kalır)',
            'Konuşma hızı (Normal/Yavaş)',
            'Mola önerisi (açık/kapalı)',
            'Yön tuşları (telefon)',
            'Bu cihazdaki verileri sil (iki adımlı onayla; ortak tahtada sonraki öğrenci için temiz başlangıç, gözlemevi etkinliklerinin kayıtları dahil)',
          ],
        },
        { type: 'subheading', text: 'Sınırlar' },
        {
          type: 'list',
          items: [
            'Sahne içi tabela ve halka yazıları büyümez.',
            'Doktor, veteriner ve ziraat sahnelerindeki kayıtlı anlatımlar yavaşlamaz.',
            'Güneş Sistemi, Gökyüzünün Ressamı, Samanyolu ve 360° gezi bu ayarlardan etkilenmez.',
          ],
        },
      ],
    },
    {
      id: 'dijital-esenlik',
      title: 'Dijital esenlik (genel öneriler)',
      blocks: [
        {
          type: 'list',
          items: [
            'Kampüs yaklaşık 15 dakikalık kullanımdan sonra nazik bir "Biraz dinlenelim mi?" kartı gösterir (derste rahatsız ederse Yardım panelinden kapatılır).',
            'Oturumları kısa tutun, aralara ekrandan uzak mola koyun.',
            'Çocukla birlikte oynayıp ne yaptığını konuşun.',
            'Ses seviyesini kısık tutun.',
          ],
        },
        { type: 'note', text: 'Bu öneriler genel niteliktedir, uzman görüşü yerine geçmez.' },
      ],
    },
    {
      id: 'gizlilik',
      title: 'Gizlilik ve ilkeler',
      blocks: [
        {
          type: 'list',
          items: [
            'Öğrenci adı ve hesap istenmez; ilerleme ve tercihler yalnızca cihazın tarayıcısında saklanır; mola sayacı hiçbir yere kaydedilmez; dış yazı tipi veya izleme yoktur.',
            'Puan, rozet ve ilerleme çubuğu yoktur; "yanlış" denmez; çocuk metin yazmaz.',
          ],
        },
      ],
    },
  ] satisfies GuideSection[],
};
