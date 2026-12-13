/**
 * Basın ve Yayın Kulübü → e-Gazete ve e-Dergi içerikleri.
 *
 * Kulüpteki ekranlardan açılan okuma panelinin tek içerik kaynağıdır; bileşen yalnızca
 * bu veriyi biçimlendirir. Yeni haber için `PRESS_GAZETTE.articles` başına, yeni dergi
 * yazısı için `PRESS_MAGAZINE.articles` içine bir `PressArticle` eklemek yeterlidir.
 *
 * Yazım ilkeleri (AGENTS.md §3.5 ile uyumlu):
 * - Haberdeki her bilgi kampüsün kendi kodundan/verisinden doğrulanır; uydurma kişi adı,
 *   alıntı veya tarih yazılmaz.
 * - 2–4. sınıf öğrencisinin okuyabileceği kısa cümleler kullanılır; her yazı "Dinle"
 *   düğmesiyle sesli de okunabilir.
 */

export interface PressArticle {
  id: string;
  /** Küçük üst başlık: haberin bölümü. */
  kicker: string;
  title: string;
  /** Liste kartında görünen tek cümlelik özet. */
  summary: string;
  /** Haberin gövdesi; her öğe bir paragraf. */
  paragraphs: readonly string[];
  /** Kampüste nerede bulunacağı (varsa). */
  where?: string;
  /** Haberin konusu olan gelişmenin tarihi (görünür metin). */
  date?: string;
  /** Kapak görseli (yalnız kendi alan adından). */
  image?: { src: string; alt: string };
}

export interface PressPublication {
  id: 'gazete' | 'dergi';
  /** Sekme adı. */
  tabLabel: string;
  /** Yayının adı (başlık). */
  name: string;
  tagline: string;
  issue: string;
  articles: readonly PressArticle[];
}

const TUZ_GOLU_ROUTE =
  'Avlu → Keşif ve Üretim Merkezi → soldaki Gezi ve Keşif Kulübü → Gezi Yap masası (koltukla masaya çık, E ile aç).';

export const PRESS_GAZETTE: PressPublication = {
  id: 'gazete',
  tabLabel: 'e-Gazete',
  name: 'Külliye Gazetesi',
  tagline: 'Yeni Nesil Külliye’den haberler',
  issue: 'Sayı 1 · Aralık 2026',
  articles: [
    {
      id: 'tuz-golu-sanal-gezisi-acildi',
      kicker: 'Manşet · Gezi ve Keşif',
      title: 'Tuz Gölü’ne sanal gezi başladı',
      summary: 'Gezi Yap masasından artık Tuz Gölü’nü 360 derece gezebilirsin.',
      date: '11 Aralık 2026',
      image: { src: '/gezi/tuz-golu/kapak.jpg', alt: 'Gün batımında Tuz Gölü’nün geniş görünümü' },
      paragraphs: [
        'Kampüsün ilk sanal gezisi açıldı. Gezi ve Keşif Kulübü’ndeki Gezi Yap masasına çıkan öğrenciler, Tuz Gölü’nü 360 derece fotoğraflarla gezebiliyor.',
        'Gezi altı duraktan oluşuyor: Bozkırdan Göle İlk Bakış, Beyaz Tuz Düzlüğü, Pembe Su, Tuzlada Hasat, Flamingo Gözlem Noktası ve Gün Batımında Tuz Gölü.',
        'Her durakta etrafına dönüp bakabilirsin. Yerdeki oklar seni bir sonraki durağa götürür. Bilgi noktalarına dokununca gölle ilgili kısa bilgiler açılır.',
        'Her durağın bir de gözlem sorusu var. Örneğin “Tuz kabuğundaki desenler hangi geometrik şekle benziyor?” Gezinin sonunda öğrendiklerinin kısa bir özeti çıkıyor.',
        'Gezide gölün neden pembe göründüğünü, tuzun nasıl oluştuğunu ve flamingo yavrularının nasıl büyüdüğünü öğreniyorsun.',
      ],
      where: TUZ_GOLU_ROUTE,
    },
    {
      id: 'basin-yayin-kulubu-acildi',
      kicker: 'Kulüpten',
      title: 'Basın ve Yayın Kulübü’nün ekranları açıldı',
      summary: 'Kulübün ekranlarından artık e-Gazete ve e-Dergi okunabiliyor.',
      paragraphs: [
        'Keşif ve Üretim Merkezi’nin sağ kapısındaki Basın ve Yayın Kulübü artık yayında. Kulüpteki ekranlardan birine yaklaşıp E’ye basınca bu gazete açılıyor.',
        'Gazetede kampüsteki yenilikleri, dergide ise kampüsü tanıtan yazıları bulacaksın.',
        'Her yazının başında bir “Dinle” düğmesi var. Düğmeye basınca yazı sesli okunuyor.',
      ],
      where: 'Avlu → Keşif ve Üretim Merkezi → sağdaki Basın ve Yayın Kulübü → duvardaki ekranlar.',
    },
    {
      id: 'yardim-paneli-ayarlari',
      kicker: 'Yenilik',
      title: 'Yardım panelinde yeni ayarlar var',
      summary: 'Yazıyı büyütebilir, sakin modu açabilir, konuşmayı yavaşlatabilirsin.',
      date: '11 Aralık 2026',
      paragraphs: [
        'Kampüsün üst çubuğundaki “Yardım” düğmesi yeni ayarlarla geldi.',
        'Yazı boyutunu Normal, Büyük ya da Çok büyük yapabilirsin. Okumayı kolaylaştıran yazı tipini ve yüksek kontrastı açabilirsin.',
        'Sakin mod, hareketleri ve süs seslerini durdurur. Görev anlatımı yine duyulur. Konuşma hızını da Yavaş’a alabilirsin.',
        'Kampüste bir süre kaldığında nazik bir “Biraz dinlenelim mi?” kartı çıkıyor. Bu kartı da Yardım panelinden kapatabilirsin.',
      ],
      where: 'Ekranın üst çubuğundaki “Yardım” düğmesi.',
    },
    {
      id: 'ogretmen-veli-kilavuzu',
      kicker: 'Duyuru',
      title: 'Öğretmenler ve veliler için kılavuz yayında',
      summary: 'Hangi sahnenin hangi dersle ilgili olduğunu anlatan bir sayfa açıldı.',
      date: '11 Aralık 2026',
      paragraphs: [
        'Öğretmenler ve veliler için yeni bir kılavuz sayfası hazırlandı.',
        'Sayfada kampüsün nasıl oynandığı, sahnelerin hangi derslerle ilgili olduğu ve kampüsün sınıfta nasıl kullanılabileceği anlatılıyor.',
        'Kılavuz, Yardım panelinin en üstündeki bağlantıdan açılıyor. İstenirse yazdırılabiliyor.',
      ],
      where: 'Yardım paneli → “Öğretmenler ve Veliler İçin Kılavuz”.',
    },
  ],
};

export const PRESS_MAGAZINE: PressPublication = {
  id: 'dergi',
  tabLabel: 'e-Dergi',
  name: 'Merak Dergisi',
  tagline: 'Kampüsü birlikte tanıyalım',
  issue: 'Sayı 1 · Aralık 2026',
  articles: [
    {
      id: 'kampuse-hos-geldin',
      kicker: 'Kampüsü Tanıyalım',
      title: 'Yeni Nesil Külliye’ye hoş geldin',
      summary: 'Kendi karakterinle gezdiğin, Anadolu motifli bir öğrenme kampüsü.',
      paragraphs: [
        'Yeni Nesil Külliye, tarayıcıda açılan bir dijital öğrenme kampüsü. Kurulum ya da hesap gerekmiyor.',
        'Kampüsün kapısından girerken bir karakter seçiyorsun: Ece, Deniz, Elif, Mert, Zeynep, Arda, Selin ya da Kerem. Sonra avluda istediğin yere yürüyorsun.',
        'Bilgisayarda ve akıllı tahtada ok tuşlarıyla yürürsün. Telefonda ve tablette ekrana dokunarak yürürsün.',
        'Bir yere yaklaşınca yerde bir halka belirir. Halkanın içindeyken E, Enter ya da Boşluk tuşuna basınca kapı açılır ya da etkinlik başlar.',
        'Hangi binanın hangi yönde olduğunu unutursan “Kampüs Yön Rehberi” sana yol gösterir.',
      ],
    },
    {
      id: 'avludaki-binalar',
      kicker: 'Kampüsü Tanıyalım',
      title: 'Avluda neler var?',
      summary: 'Avludaki beş yapıyı ve içlerinde seni neyin beklediğini tanı.',
      paragraphs: [
        'Hayalden Gerçeğe: VR gözlüğünü takıp bir meslek seçiyorsun ve o mesleği deneyerek tanıyorsun.',
        'Yerden Göklere: Bir gözlemevi. Dünya, Güneş ve Ay’ı, Güneş Sistemi’ni, yıldızları ve galaksileri keşfediyorsun.',
        'Kızıl Minareli Cami: Cami seni kendi sesiyle gezdiriyor ve her durakta bir şey anlatıyor.',
        'Keşif ve Üretim Merkezi: Üç kapılı bir salon. Gezi ve Keşif Kulübü, Tasarım Atölyesi ve Basın ve Yayın Kulübü burada.',
        'İngilizce Öğreniyorum: İngilizce etkinliklerin binası. Şu an 3. sınıf etkinlikleri açık.',
      ],
    },
    {
      id: 'hayalden-gercege-meslekler',
      kicker: 'Hayalden Gerçeğe',
      title: 'On iki meslek, on iki macera',
      summary: 'VR gözlüğüyle Ay’a inebilir, Göbeklitepe’de kazı yapabilirsin.',
      paragraphs: [
        'Hayalden Gerçeğe sınıfında sehpadaki VR gözlüğüne yaklaşınca meslekler açılıyor.',
        'Şu meslekleri deneyebilirsin: Astronot, Doktor, Veteriner Hekim, Pilot, Mimar, İtfaiyeci, Trafik Polisi, Arkeolog, Yazılım Mühendisi, Bilim İnsanı, Ziraat Mühendisi ve Deniz Biyoloğu.',
        'Astronot olunca Ay’ın yüzeyinde yürüyüp bir kaya örneği alıyorsun. Arkeolog olunca Göbeklitepe’ye gidiyorsun. Ziraat Mühendisi olunca deneme bahçesinde toprağın nemini ölçüyorsun.',
        'Deniz Biyoloğu olunca araştırma teknesine geçiyor, kıyıdaki canlıları fotoğraflayıp tanıyorsun.',
      ],
      where: 'Avlu → Hayalden Gerçeğe → VR gözlüğü.',
    },
    {
      id: 'yerden-goklere-gozlemevi',
      kicker: 'Yerden Göklere',
      title: 'Gözlemevinde gökyüzüne yolculuk',
      summary: 'Ay’ı inceleyebilir, gezegenleri üç boyutlu keşfedebilirsin.',
      paragraphs: [
        'Yerden Göklere binası bir gözlemevi sınıfı. İçinde dört bölüm var: Dünya, Güneş ve Ay; Güneş Sistemi; Yıldızlar ve Takımyıldızları; Galaksiler ve Uzay.',
        'Dünya, Güneş ve Ay bölümünde Ay Gezgini ile Ay’ın yüzeyini inceliyorsun.',
        'Güneş Sistemi bölümünde gezegenleri üç boyutlu olarak keşfediyorsun. Yıldızlar bölümünde “Gökyüzünün Ressamı”, galaksiler bölümünde Samanyolu seni bekliyor.',
      ],
      where: 'Avlu → Yerden Göklere.',
    },
    {
      id: 'konusan-cami',
      kicker: 'Kızıl Minareli Cami',
      title: 'Cami bir öğretmen gibi anlatıyor',
      summary: 'On bir durakta camiyi kendi sesinden dinle.',
      paragraphs: [
        'Kızıl Minareli Cami’de bir rehber yok. Cami seni kendi sesiyle gezdiriyor.',
        'Gezi on bir duraktan oluşuyor: eşik, şadırvan, revak, harim, mihrap, minber, vaaz kürsüsü, kubbe, çini, kitabe ve minare.',
        'Şadırvanda suyu nasıl tasarruflu kullanacağını, kubbede şekilleri, çinide renkleri keşfediyorsun.',
        'Gezinin sonunda on bir sembolü durak sırasıyla cami haritasına diziyorsun. Burada puan yok, “yanlış” da yok.',
      ],
      where: 'Avlu → Kızıl Minareli Cami.',
    },
    {
      id: 'kesif-ve-uretim-merkezi',
      kicker: 'Keşif ve Üretim Merkezi',
      title: 'Üç kapı, üç oda',
      summary: 'Gez, tasarla, yayımla: merkezin odalarını tanı.',
      paragraphs: [
        'Keşif ve Üretim Merkezi’nin giriş salonunda üç kapı var. Bir odadan çıkıp salonda yürüyerek diğerine girebilirsin.',
        'Soldaki Gezi ve Keşif Kulübü’nde iki masa var. Geziyi Planla masasında Rota Aksaray ile okul dışı öğrenme ortamlarını tanıyorsun. Gezi Yap masasında Tuz Gölü sanal gezisi var.',
        'Ortadaki Tasarım Atölyesi’nde kesirleri oyunla öğreten “Kesirleri Kodluyorum” etkinliği var.',
        'Sağdaki Basın ve Yayın Kulübü’nde ise şu an okuduğun gazete ve dergi yayımlanıyor.',
      ],
      where: 'Avlu → Keşif ve Üretim Merkezi.',
    },
    {
      id: 'tuz-golunden-notlar',
      kicker: 'Biliyor muydun?',
      title: 'Tuz Gölü’nden notlar',
      summary: 'Sanal gezide öğrenebileceğin beş ilginç bilgi.',
      paragraphs: [
        'Tuz Gölü, Türkiye’nin ikinci büyük ve en sığ gölü. Ankara, Konya ve Aksaray’ın sınırlarının kesiştiği yerde.',
        'Yazın su buharlaşır, geriye tuz kalır. Her yıl göl tabanında yeni bir tuz tabakası oluşur.',
        'Suyun pembe rengi, çok tuzlu suda yaşayabilen mikroskobik canlılardan gelir.',
        'Türkiye’nin tuz ihtiyacının yaklaşık yüzde yetmişi Tuz Gölü’nden karşılanır.',
        'Flamingo yavruları “kreş” denen gruplar hâlinde, büyüklerin korumasında büyür. Kuraklık hem gölü hem flamingoları tehdit ediyor. Suyu tasarruflu kullanmak gölü korumaya yardım eder.',
      ],
      where: TUZ_GOLU_ROUTE,
    },
  ],
};

export const PRESS_PUBLICATIONS: readonly PressPublication[] = [PRESS_GAZETTE, PRESS_MAGAZINE];

export const PRESS_READER_TEXT = {
  clubName: 'Basın ve Yayın Kulübü',
  close: 'Sınıfa dön',
  back: 'Yazılara dön',
  listen: 'Dinle',
  stopListening: 'Durdur',
  noVoice: 'Bu cihazda Türkçe ses bulunamadı. Yazıyı ekrandan okuyabilirsin.',
  whereLabel: 'Kampüste nerede?',
  readMore: 'Oku',
  credit: 'Basın ve Yayın Kulübü tarafından, yapay zekâ desteğiyle hazırlandı.',
} as const;

/** Yazının sesli okunacak tam metni: başlık, özet ve paragraflar. */
export function articleSpeechText(article: PressArticle): string {
  return [article.title + '.', ...article.paragraphs].join(' ');
}
