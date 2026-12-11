/**
 * "Öğretmenler ve Veliler İçin Kılavuz" sayfasının içeriği.
 * Sayfa bileşeni yalnızca bu veriyi biçimlendirir; yeni sahne veya bölüm eklemek için
 * ilgili tabloya satır ya da `sections` içine bölüm eklemek yeterlidir.
 */

export interface GuideSceneRow {
  /** Sahne veya görev adı. */
  scene: string;
  /** Öğrencinin ne yaptığını anlatan kısa cümle (isteğe bağlı). */
  detail?: string;
  /** Tema düzeyinde ders ilişkisi. */
  subjects: string;
}

export type GuideBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: string[] }
  | { type: 'subheading'; text: string }
  | { type: 'note'; label?: string; text: string }
  | { type: 'scenes'; caption: string; rows: GuideSceneRow[] };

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
  sceneColumns: { scene: 'Sahne', subjects: 'Dersle ilişkisi' },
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
            'Derste sınıfın sesi açık olsun; bazı mesleklerde kayıtlı Türkçe anlatım vardır.',
          ],
        },
      ],
    },
    {
      id: 'sahneler',
      title: 'Sahneler ve dersle ilişkisi',
      blocks: [
        {
          type: 'scenes',
          caption: 'Sahneler ve dersle ilişkisi',
          rows: [
            {
              scene: 'Kervansaray görevi (Kapıların Anlattığı Hikâye)',
              detail: 'Kapıları keşfeder, hikâyelerini dinler.',
              subjects: 'Sosyal Bilgiler: kültürel miras; Türkçe: dinleme.',
            },
            {
              scene: 'Sultanhanı, Göbeklitepe, Tuz Gölü sanal gezisi ("Gezi Yap" masası)',
              subjects: 'Sosyal Bilgiler: yer ve kültür; Fen: Tuz Gölü ve canlılar.',
            },
            {
              scene: 'Gözlemevi, Dünya-Güneş-Ay',
              detail: "Ay Gezgini ile Ay'ın yüzeyi ve Dünya-Güneş-Ay ilişkisi.",
              subjects: 'Fen Bilimleri.',
            },
            {
              scene: 'Gözlemevi, Güneş Sistemi ve Samanyolu',
              detail: 'Gezegenleri üç boyutlu keşfeder.',
              subjects: 'Fen Bilimleri: uzay.',
            },
            {
              scene: 'Ziraat Mühendisi',
              detail: 'Toprak nemini ölçer, nem ölçeri toprağa yerleştirir.',
              subjects: 'Fen: toprak ve bitki; Hayat Bilgisi: meslekler.',
            },
            {
              scene: 'Deniz Biyoloğu',
              detail: 'Kıyı canlılarını fotoğraflar, tanır, haritaya yerleştirir.',
              subjects: 'Fen: canlılar ve yaşam alanları.',
            },
            {
              scene: 'Yazılım Mühendisi',
              detail: 'Basit bir işi adım adım kurar.',
              subjects: 'Bilişim: algoritmik düşünme.',
            },
            {
              scene: 'Doktor, Veteriner, İtfaiyeci, Bilim İnsanı, Astronot',
              detail: 'Meslek sınıfında ilgili görevi yapar.',
              subjects: 'Hayat Bilgisi/Sosyal Bilgiler: meslekler.',
            },
          ],
        },
        {
          type: 'note',
          label: 'Not',
          text: 'Keşif ve Üretim Merkezi şu an "Yakında"dır; yeni bölüm açılınca eklenecek.',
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
