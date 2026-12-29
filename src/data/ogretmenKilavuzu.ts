/**
 * "Öğretmenler ve Veliler İçin Kılavuz" sayfasının içeriği.
 * Sayfa bileşeni yalnızca bu veriyi biçimlendirir; yeni sahne veya bölüm eklemek için
 * ilgili tabloya satır ya da `sections` içine bölüm eklemek yeterlidir.
 */
import { CAMPUS_BUILDING_NAMES as BINA } from '@/src/data/brandConfig';
import { OGRENME_CIKTILARI_KONTROL_TARIHI, ogrenmeCiktilariBloklari } from '@/src/data/ogrenmeCiktilari';

export type GuideBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'subheading'; text: string }
  | { type: 'note'; label?: string; text: string }
  /** Sayfa içi (#…) ya da yeni sekmede açılan dış bağlantı. */
  | { type: 'link'; text: string; href: string }
  /** Başlığına dokununca açılan bölüm; yazdırırken hep açıktır. */
  | { type: 'collapsible'; title: string; blocks: GuideBlock[] }
  /** Her satır, `columns` ile aynı sayıda hücre taşır; ilk hücre satırın adıdır. */
  | { type: 'table'; caption: string; columns: string[]; rows: string[][] };

export interface GuideSection {
  /** Sayfa içi bağlantı (içindekiler) için sabit kimlik. */
  id: string;
  title: string;
  /** Verilirse bölümün başında yalnızca bu bölümü yazdıran bir düğme gösterilir. */
  printLabel?: string;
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
            'Anadolu motifli, öğrencinin kendi karakteriyle gezdiği iki boyutlu bir kampüs; her sahnede bir yer, meslek veya konu kısa görevlerle tanıtılır.',
            'Tarayıcıda açılır, kurulum ve hesap gerekmez.',
            '8 karakterden biri seçilir.',
            'Meslek görevleri en fazla üç, İngilizce sınıfındaki etkinlikler dört adımdır; bir adımda birkaç küçük iş olabilir. Geziler ve cami duraklara bölünmüştür, hepsini bir derste bitirmek gerekmez.',
            'Hedef kitle 2–4. sınıf öğrencileridir. İngilizce sınıfında şu an 3. sınıf içeriği açıktır.',
          ],
        },
      ],
    },
    {
      id: 'hizli-baslangic',
      title: 'Hızlı başlangıç: konunuza göre etkinlik',
      blocks: [
        {
          type: 'paragraph',
          text: 'Dersinizin konusunu bulun, etkinliği kampüste açın. Süreler yaklaşıktır; sınıfınızda denedikçe kendinize göre ayarlayın.',
        },
        {
          type: 'table',
          caption: 'Konuya göre etkinlik, kampüsteki yeri ve yaklaşık süresi',
          columns: ['Konu', 'Etkinlik ve kampüsteki yeri', 'Yaklaşık süre'],
          rows: [
            ['İngilizce selamlaşma, tanışma, yaş', `${BINA.english}: sınıftaki dört masa ve akıllı tahta. Aşamayı masada seçin.`, 'Bir aşama: bir ders saati'],
            ['Meslekler', `${BINA.discovery}: sehpadaki VR gözlüğüne yaklaşın, on iki meslekten birini seçin.`, 'Bir meslek: 10–15 dakika'],
            ['Yangın ve acil çağrı', `${BINA.discovery}: İtfaiyeci`, '10–15 dakika'],
            ['Trafikte güvenlik', `${BINA.discovery}: Trafik Polisi`, '10–15 dakika'],
            ['Bitkiler ve toprak', `${BINA.discovery}: Ziraat Mühendisi`, '10–15 dakika'],
            ['Canlılar ve yaşam alanları', `${BINA.discovery}: Deniz Biyoloğu`, '10–15 dakika'],
            ['Yön bulma ve kodlama', `${BINA.discovery}: Yazılım Mühendisi`, '10–15 dakika'],
            ['Dünya, gece ve gündüz', `${BINA.observatory}: "Dünya, Güneş ve Ay" bölümü`, 'Bir etkinlik: 10–15 dakika'],
            ['Kesirler', `${BINA.library}: ortadaki Tasarım Atölyesi, Kesirleri Kodluyorum`, 'Bir ders saati'],
            ['Tarihî mekânlar ve gezi hazırlığı', `${BINA.library}: soldaki Gezi ve Keşif Kulübü, Geziyi Planla masası (Rota Aksaray)`, 'Bir gezi planı: 20 dakika'],
            ['Tuz Gölü, buharlaşma, su tasarrufu', `${BINA.library}: soldaki Gezi ve Keşif Kulübü, Gezi Yap masası`, 'Altı durak: 20 dakika'],
            ['Okuma ve dinleme', `${BINA.library}: sağdaki Basın ve Yayın Kulübü, duvardaki ekranlar`, 'Bir yazı: 5–10 dakika'],
            ['Saygı, su tasarrufu, simetri', `${BINA.missions}: avlu ve harimdeki on bir durak`, 'Bir durak: 5 dakika'],
            ['Renk ve kapı tasarımı', `Kapıların Anlattığı Hikâye: ${BINA.english} sınıfındaki masalarda, aşama listesinin sonunda`, 'Dört adım: bir ders saati'],
          ],
        },
      ],
    },
    {
      id: 'sinifta-kullanim',
      title: 'Sınıfta kullanım',
      blocks: [
        { type: 'paragraph', text: 'En kolay yol, tek bir sahneyi tahtada birlikte açmaktır.' },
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
          text: 'Alternatifler: sınıfı küçük gruplara ayırıp her adımda sırayla bir grubu tahtaya çağırma, bağlantıyı aileyle paylaşıp evde keşfetme.',
        },
        {
          type: 'paragraph',
          text: 'Çoğu etkinlik yazı yazmayı gerektirmez. Okumada zorlanan öğrencilere öğretmen eşlik edebilir.',
        },
        {
          type: 'link',
          text: 'Örnek ders akışı ve yazdırılabilir çalışma kâğıdı: öğretmen sayfası',
          href: 'https://ogretmen.haruntopkara.com/kampus',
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
            'Avluda bir binaya, kapısına, halkasına veya yön tabelasına dokunulunca karakter kapının önündeki halkaya yürür. İçeri girmek için öğrenci E tuşuna basar veya ekrandaki düğmeye dokunur.',
            'Avludaki "Kampüs Rehberi" düğmesi hangi binanın hangi yönde olduğunu gösterir; listeden seçilen binaya karakter kendisi yürür.',
            `${BINA.library} binasındaki masalara asansörlü koltukla çıkılır; masanın başına gelince etkileşim başlatılır.`,
            'Derste cihazın sesi açık olsun; birçok bölümde Türkçe anlatım vardır.',
          ],
        },
      ],
    },
    {
      id: 'ses-ve-sorunlar',
      title: 'Akıllı tahtada ses ve sık karşılaşılan sorunlar',
      blocks: [
        {
          type: 'paragraph',
          text: 'Bazı bölümlerin anlatımı kayıtlıdır, bazıları cihazın kendi okuma sesini kullanır. Tahtanızda Türkçe ya da İngilizce okuma sesi yoksa ikinci gruptaki bölümler sessiz kalabilir. Dersten önce kısa bir deneme yapın.',
        },
        {
          type: 'table',
          caption: 'Bölümlere göre ses türü',
          columns: ['Ses türü', 'Bölümler'],
          rows: [
            ['Kayıtlı ses', `${BINA.missions}; Tuz Gölü gezisi; Gökyüzünün Ressamı; teleskop; Kesirleri Kodluyorum; Doktor, Veteriner Hekim, Pilot, Mimar, İtfaiyeci, Trafik Polisi, Arkeolog, Yazılım Mühendisi, Ziraat Mühendisi ve Deniz Biyoloğu`],
            ['Cihazın okuma sesi', `${BINA.english}; Kapıların Anlattığı Hikâye; Bilim İnsanı; "Dünya, Güneş ve Ay" bölümü; e-Gazete ve e-Dergi`],
          ],
        },
        {
          type: 'table',
          caption: 'Sık karşılaşılan sorunlar',
          columns: ['Sorun', 'Çözüm'],
          rows: [
            ['Ses gelmiyor', 'Kampüsteki ses düğmesinin ve tahtanın sesinin açık olduğuna bakın. İkisi de açıksa bölümün ses türünü yukarıdaki tablodan kontrol edin.'],
            ['Rota Aksaray ya da Kesirleri Kodluyorum açılmıyor', 'Sayfayı yenileyin. Bu iki uygulama ayrı adreslerden gelir; okul ağında rota.haruntopkara.com ve kesirler.haruntopkara.com adresleri açık olmalıdır.'],
            ['Önceki öğrencinin kaydı duruyor', '"Yardım" panelinden "Bu cihazdaki verileri sil" seçeneğini kullanın.'],
            ['Yazılar uzaktan okunmuyor', '"Yardım" panelinden yazı boyutunu büyütün ve tam ekranı açın.'],
            ['Mola kartı dersi bölüyor', '"Yardım" panelinden "Mola önerisi" ayarını kapatın.'],
          ],
        },
      ],
    },
    {
      id: 'veliler',
      title: 'Veliler için',
      blocks: [
        {
          type: 'list',
          items: [
            'Kampüsü telefon, tablet ya da bilgisayarın tarayıcısında açın; kurulum ve üyelik gerekmez.',
            'İlk seferde çocuğunuzla birlikte gezin; karakterini kendisi seçsin.',
            'Bir oturumda bir etkinlik yeterlidir.',
            'Etkinlikten sonra konuşun: Ne gördün? En çok neyi merak ettin? Evde ya da sokakta nerede karşılaşabiliriz?',
            "Öğrendiğini günlük hayata taşıyın: damlayan musluğu birlikte bulun, açık bir gecede Büyük Ayı'yı arayın, ailenizin toplanma alanını konuşun.",
            "Rota Aksaray'dan seçtiğiniz bir yere gitmeden önce ziyaret günlerini ilgili kurumdan doğrulayın.",
          ],
        },
      ],
    },
    {
      id: 'kesif-uretim-merkezi',
      title: 'Keşif Merkezi',
      blocks: [
        {
          type: 'paragraph',
          text: 'Merkez "Keşfet, Öğren, Üret, Paylaş" ilkesiyle kurulmuş üç odadan oluşur.',
        },
        {
          type: 'table',
          caption: 'Keşif Merkezi odaları',
          columns: ['Oda', 'Ne var', 'Ders / tema'],
          rows: [
            [
              'Gezi ve Keşif Kulübü, Geziyi Planla masası',
              'Rota Aksaray: okul dışı öğrenme ortamları rotası. Sayfa uygulama içinde açılır, yeni sekmede de açılabilir. Aksaray\'daki müze, tarihî yapı ve doğal alanlar haritada incelenir, gezi planı yapılır.',
              'Hayat Bilgisi ve Sosyal Bilgiler: yakın çevre, kültürel miras.',
            ],
            [
              'Gezi ve Keşif Kulübü, Gezi Yap masası',
              'Tuz Gölü 360° sanal gezisi, 6 durak: Bozkırdan Göle İlk Bakış, Beyaz Tuz Düzlüğü, Pembe Su, Tuzlada Hasat, Flamingo Gözlem Noktası, Gün Batımında Tuz Gölü. Her durakta yön okları, bilgi noktaları ve bir gözlem sorusu vardır (örneğin "Tuz kabuğundaki desenler hangi geometrik şekle benziyor?"); gezi bitince "Öğrendiklerim" özeti gösterilir.',
              'Fen Bilimleri: buharlaşma, tuzlu su, canlılar ve yaşam alanları, su tasarrufu; Sosyal Bilgiler: yer ve insan.',
            ],
            [
              'Tasarım Atölyesi, Kesirleri Kodluyorum',
              'Etkinlik masasındaki ilk seçenek (kesirleri oyunla öğrenme).',
              'Matematik: kesirler.',
            ],
            [
              'Tasarım Atölyesi, Tuz Kristali',
              'Etkinlik masasındaki ikinci seçenek. Ekranda dönen tuz kristali modeli. Önce gerçek tuz tanelerine büyüteçle bakılır, sonra modelle karşılaştırılır. "Kristali Masaya Koy" düğmesi, artırılmış gerçekliği destekleyen telefon ve tablette modeli kamerayla masanın üstünde gösterir. Öğretmen kendi telefonundan açıp ekranı tahtaya yansıtabilir. Kısa adres: kampus.haruntopkara.com/tuz-kristali.',
              'Fen Bilimleri: gözlem ve karşılaştırma; Matematik: küp.',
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
          text: 'Cami, avlu ve harimde gezen öğrenciye kendi sesiyle eşlik eder. Her durak bir açılış, en fazla üç adım, kart seçerek yanıtlanan kısa bir soru ve "birlikte tekrar" ile ilerler. Yazı yazdırılmaz, "yanlış" denmez. Her durak bir değer alanıyla etiketlidir; durakların öğrenme çıktılarıyla ilişkisi "Türkiye Yüzyılı Maarif Modeli ile ilişkilendirme" bölümündedir.',
        },
        { type: 'link', text: 'Cami duraklarının öğrenme çıktılarına git', href: '#ogrenme-ciktilari' },
        {
          type: 'collapsible',
          title: 'On bir durak: öğrenci ne yapar?',
          blocks: [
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
                ['Kapanış: Cami Haritası', '11 sembolü durak sırasıyla haritaya dizer; puan ve doğru-yanlış yoktur; sonunda bir cümleyi tamamlar (örneğin "Camiye girerken sessiz olurum")', 'Tamamı'],
              ],
            },
          ],
        },
        { type: 'subheading', text: 'Sınıfta, ekran başında' },
        {
          type: 'list',
          items: [
            'Akıllı tahtada ortak yürüyüş yapabilirsiniz.',
            '"Doğru cevap" aramak yerine çocukların gördüklerini tarif etmelerine fırsat verin.',
            'Küçük yaş gruplarında yazıdan çok seçme, eşleştirme ve dinleme kullanın.',
          ],
        },
        { type: 'subheading', text: 'Gerçek bir cami ziyaretinde' },
        {
          type: 'list',
          items: [
            'İbadet alanının huzurunu bozmayacak bir ses düzeyiyle konuşun.',
            'Eşyalara, çinilere ve hatlara dokundurmadan gözlem yaptırın.',
            'Namaz vakti veya ibadet sırasında etkinliği durdurun.',
          ],
        },
      ],
    },
    {
      id: 'gozlem',
      title: 'Gözlem formu ve farklılaştırma',
      printLabel: 'Gözlem formunu yazdır',
      blocks: [
        {
          type: 'paragraph',
          text: 'Form, etkinlik sırasında kısa not almak içindir; puan vermek için kullanılmaz.',
        },
        {
          type: 'collapsible',
          title: 'Beş maddelik gözlem formu',
          blocks: [
            {
              type: 'table',
              caption: 'Gözlem formu',
              columns: ['Gözlenen davranış', 'Evet', 'Kısmen', 'Henüz değil'],
              rows: [
                ['Görevin adımlarını sırayla izledi.', '☐', '☐', '☐'],
                ['Gördüğünü kendi cümleleriyle anlattı.', '☐', '☐', '☐'],
                ['Seçiminin nedenini açıkladı.', '☐', '☐', '☐'],
                ['Günlük hayattan bir örnek verdi.', '☐', '☐', '☐'],
                ['Sırasını bekledi, arkadaşını dinledi.', '☐', '☐', '☐'],
              ],
            },
          ],
        },
        { type: 'subheading', text: 'Farklılaştırma önerileri' },
        {
          type: 'table',
          caption: 'Farklılaştırma önerileri',
          columns: ['Öğrencinin ihtiyacı', 'Öneri'],
          rows: [
            ['Okumada zorlanıyor', 'Sesli anlatımı açın, "Okumayı kolaylaştır" ayarını kullanın, kartları birlikte okuyun.'],
            ['Dikkatini sürdürmekte zorlanıyor', 'Tek sahne ya da tek durak seçin, "Sakin mod" ayarını açın.'],
            ['Etkinliği erken bitiriyor', 'Öğrendiğini bir arkadaşına anlatsın ya da sınıf gazetesi için kısa bir haber hazırlasın.'],
            ['Daha ileri çalışmak istiyor', `${BINA.observatory} binasındaki zenginleştirme etkinliklerinden birini seçsin.`],
          ],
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
            'Doktor, veteriner hekim ve ziraat mühendisi sahneleri ile Gökyüzünün Ressamı etkinliğindeki kayıtlı anlatımlar yavaşlamaz.',
            'Güneş Sistemi, Samanyolu ve 360° gezi bu ayarlardan etkilenmez.',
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
            'Öğrenci adı ve hesap istenmez. İlerleme ve tercihler yalnızca cihazın tarayıcısında saklanır. Sitenin kaç kez ziyaret edildiğini görmek için çerez kullanmayan, kişileri tanıtmayan bir ziyaret sayacı (Vercel Web Analytics) kullanılır. Reklam yoktur.',
            'Dış yazı tipi kullanılmaz; mola sayacı hiçbir yere kaydedilmez.',
            'Kampüs sahnelerinde puan, rozet ve görev sayacı yoktur; "yanlış" denmez, çocuk metin yazmaz. Kesirleri Kodluyorum oyununda ise yıldız ve ilerleme göstergesi bulunur.',
          ],
        },
      ],
    },
    {
      id: 'ogrenme-ciktilari',
      title: 'Türkiye Yüzyılı Maarif Modeli ile ilişkilendirme',
      printLabel: 'Bu bölümü yazdır',
      blocks: ogrenmeCiktilariBloklari(),
    },
    {
      id: 'hakkinda',
      title: 'Hazırlayan ve iletişim',
      blocks: [
        {
          type: 'paragraph',
          text: 'Bu kılavuzu ve kampüsü sınıf öğretmeni Harun Topkara hazırladı. Kampüs kişisel bir projedir; herhangi bir kamu kurumunu temsil etmez.',
        },
        { type: 'link', text: 'Görüş ve önerileriniz için: haruntopkara33@gmail.com', href: 'mailto:haruntopkara33@gmail.com' },
        { type: 'note', label: 'Son güncelleme', text: OGRENME_CIKTILARI_KONTROL_TARIHI },
      ],
    },
  ] satisfies GuideSection[],
};
