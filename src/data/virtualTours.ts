/**
 * Gezi ve Keşif Kulübü → "Gezi Yap" masasındaki 360° sanal geziler.
 *
 * Yeni gezi eklemek için bu dosyaya bir `VirtualTour` ve `public/gezi/<id>/` altına
 * `durak-1.jpg … durak-N.jpg` görselleri eklemek yeterlidir.
 *
 * Açı kuralı (görsel üzerinde): yatay merkez 0°, sağ 90°, arka 180°, sol 270°.
 * pitch: ufuk 0°, aşağı eksi. Konumlar `?gezi-ayar=1` ayar moduyla düzeltilir.
 */

export interface TourArrow {
  /** Gidilecek durağın kimliği. */
  to: string;
  yaw: number;
  pitch: number;
}

export interface TourInfo {
  id: string;
  yaw: number;
  pitch: number;
  title: string;
  text: string;
}

export interface TourStop {
  id: string;
  title: string;
  arrows: readonly TourArrow[];
  infos: readonly TourInfo[];
  /** Gözlem görevi sorusu. */
  task: string;
  /** Bitiş ekranındaki "Öğrendiklerim" satırı. */
  learned: string;
  /** Düz fotoğraf (360° değil): görüntüleyici yalnız bu açı kadar alanı gösterir, dışına çıkmaz. */
  photo?: PhotoFrame;
  /** Aynı yerin Google Haritalar'daki gerçek 360° görünümü; yalnız düğmeye basılınca yüklenir. */
  streetView?: StreetViewLink;
}

/**
 * Google Haritalar'da bir ziyaretçinin paylaştığı 360° fotoğraf (Photo Sphere).
 * Görünüm Google Haritalar'ın ücretsiz "Haritayı yerleştir" çerçevesiyle açılır; API anahtarı gerekmez.
 */
export interface StreetViewLink {
  /** Google Haritalar'daki fotoğraf kimliği (adres çubuğundaki `!1s…` değeri). */
  panoId: string;
  lat: number;
  lng: number;
  /** Açılıştaki bakış yönü (pusula derecesi) ve eğimi (ufuk 0°, yukarı artı). */
  heading: number;
  pitch: number;
  /** Fotoğrafı çeken kişinin Google Haritalar'daki adı ve çekim tarihi (Google çerçevede de gösterir). */
  credit: string;
  captured: string;
}

/** Google Haritalar yerleştirme adresi. Kimlik, Google'ın kullandığı biçimde base64 ile sarılır. */
export function streetViewEmbedUrl(view: StreetViewLink): string {
  const bytes = [8, 10, 18, view.panoId.length, ...Array.from(view.panoId, (ch) => ch.charCodeAt(0))];
  const encoded = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '.');
  return 'https://www.google.com/maps/embed?pb=!4v1797322816359!6m8!1m7!1s' + encoded +
    `!2m2!1d${view.lat}!2d${view.lng}!3f${view.heading}!4f${view.pitch}!5f0.78`;
}

/** Düz fotoğrafın kapladığı açı (derece). Oran fotoğrafın en/boy oranıyla aynıdır. */
export interface PhotoFrame {
  haov: number;
  vaov: number;
}

export interface VirtualTour {
  id: string;
  title: string;
  /** Görsellerin bulunduğu klasör; durak N için `${imageDir}durak-N.jpg`. */
  imageDir: string;
  /** Kapakta önizlemesi gösterilen durak. */
  coverStopId: string;
  /** Kapak için küçük önizleme (imageDir içinde); yoksa durağın tam görseli kullanılır. */
  coverImage?: string;
  badge: string;
  /** Görsel yoksa yer tutucunun gök ve zemin renkleri. */
  placeholder: { sky: string; ground: string };
  stops: readonly TourStop[];
}

/** Ok ve bilgi noktalarının başlangıç eğimleri. */
const ARROW_PITCH = -25;
const INFO_PITCH = -5;

const arrow = (to: string, yaw: number, pitch = ARROW_PITCH): TourArrow => ({ to, yaw, pitch });
const info = (id: string, yaw: number, title: string, text: string, pitch = INFO_PITCH): TourInfo =>
  ({ id, yaw, pitch, title, text });

export const TUZ_GOLU_TOUR: VirtualTour = {
  id: 'tuz-golu',
  title: 'Tuz Gölü Sanal Gezisi',
  imageDir: '/gezi/tuz-golu/',
  coverStopId: 'durak-6',
  coverImage: 'kapak.jpg',
  badge: 'Tuz Gölü Kâşifi',
  placeholder: { sky: '#7fa9d9', ground: '#d9c8ad' },
  stops: [
    {
      id: 'durak-1',
      title: 'Bozkırdan Göle İlk Bakış',
      arrows: [arrow('durak-2', 0)],
      infos: [
        info('nerede', 345, 'Tuz Gölü Nerede?',
          "Tuz Gölü; Ankara, Konya ve Aksaray'ın sınırlarının kesiştiği yerde. Türkiye'nin ikinci büyük ve en sığ gölü.", -2),
        info('tuzcul-bitkiler', 280, 'Tuzcul Bitkiler',
          'Bu bitkiler, çoğu bitkinin yaşayamadığı tuzlu toprakta yaşayabilir.', -20),
      ],
      task: 'Etrafında kaç ağaç görüyorsun? Sence neden?',
      learned: "Tuz Gölü, Türkiye'nin ikinci büyük ve en sığ gölüdür.",
    },
    {
      id: 'durak-2',
      title: 'Beyaz Tuz Düzlüğü',
      arrows: [arrow('durak-3', 0), arrow('durak-1', 180)],
      infos: [
        info('tuz-olusumu', 262, 'Tuz Nasıl Oluşur?',
          'Yazın su buharlaşır, geriye tuz kalır. Her yıl göl tabanında yeni bir tuz tabakası oluşur.', -25),
        info('golde-yurumek', 40, 'Gölde Yürümek',
          'Yaz sonunda gölün bazı yerlerinde tuzun üzerinde yürünebilir.', -15),
      ],
      task: 'Tuz kabuğundaki desenler hangi geometrik şekle benziyor?',
      learned: 'Su buharlaşınca geriye tuz kalır.',
    },
    {
      id: 'durak-3',
      title: 'Pembe Su',
      arrows: [arrow('durak-4', 0), arrow('durak-2', 180)],
      infos: [
        info('pembe-su', 245, 'Su Neden Pembe?',
          'Suyun pembe rengi, çok tuzlu suda yaşayabilen mikroskobik canlılardan gelir.', -25),
      ],
      task: 'Suyun rengi nerelerde değişiyor?',
      learned: 'Suyu pembe yapan, çok tuzlu suda yaşayan minik canlılardır.',
    },
    {
      id: 'durak-4',
      title: 'Tuzlada Hasat',
      arrows: [arrow('durak-5', 0), arrow('durak-3', 180)],
      infos: [
        info('tuz-havuzlari', 250, 'Tuz Havuzları',
          'Tuz, havuzlara alınan suyun güneşte buharlaşmasıyla elde edilir.', -26),
        info('sofradaki-tuz', 101, 'Sofralarımızdaki Tuz',
          "Türkiye'nin tuz ihtiyacının yaklaşık %70'i Tuz Gölü'nden karşılanır.", -6),
      ],
      task: 'Sofrandaki tuz buradan evine kadar nasıl gelmiş olabilir?',
      learned: "Türkiye'nin tuzunun büyük kısmı Tuz Gölü'nden gelir.",
    },
    {
      id: 'durak-5',
      title: 'Flamingo Gözlem Noktası',
      arrows: [arrow('durak-6', 0, -28), arrow('durak-4', 180)],
      infos: [
        info('flamingo-yuvasi', 45, 'Flamingoların Yuvası',
          'Tuz Gölü, flamingoların en önemli üreme alanlarından biri. Yavrular "kreş" denen gruplar hâlinde, büyüklerin korumasında büyür.', -10),
        info('koruma-alani', 250, 'Koruma Alanı',
          'Tuz Gölü ve çevresi koruma altında. Kuşları rahatsız etmemek için onları uzaktan izleriz.', -8),
      ],
      task: 'Flamingolar suda nasıl besleniyor? Duruşlarına dikkat et.',
      learned: 'Flamingo yavruları "kreş" denen gruplarda büyür.',
    },
    {
      id: 'durak-6',
      title: 'Gün Batımında Tuz Gölü',
      arrows: [arrow('durak-5', 180, -30)],
      infos: [
        info('golu-koruyalim', 350, 'Gölü Koruyalım',
          'Kuraklık hem gölü hem de flamingoları tehdit ediyor. Suyu tasarruflu kullanmak gölü korumaya yardım eder.', 6),
      ],
      task: "Tuz Gölü'nü korumak için sen ne yapabilirsin?",
      learned: 'Suyu tasarruflu kullanmak gölü korumaya yardım eder.',
    },
  ],
};

/**
 * Cami harimindeki "Kâbe'ye git" düğmesiyle açılan gezi. Gezi Yap masasının listesinde yer almaz.
 * Fotoğraflar henüz yok: `public/gezi/kabe/durak-1.jpg … durak-6.jpg` (4096 × 2048, 360°) ve
 * `kapak.jpg` (800 × 400) eklenene kadar duraklar düz renkli yer tutucuyla çalışır. Ok ve bilgi
 * noktası açıları fotoğraflar gelince `?gezi-ayar=1` ile düzeltilmelidir. Metinler öğretmen
 * doğrulaması bekler (bkz. `docs/referanslar/kabe-gezisi/GORSELLER.md`).
 */
/** Düz fotoğrafın çerçevesi: geniş kenar 90° kabul edilir, diğeri en/boy oranından gelir. */
export function photoFrame(width: number, height: number, longSide = 90): PhotoFrame {
  return width >= height
    ? { haov: longSide, vaov: Math.round((longSide * height / width) * 10) / 10 }
    : { haov: Math.round((longSide * width / height) * 10) / 10, vaov: longSide };
}

/** Fotoğraf üzerindeki bir noktanın (soldan ve üstten 0–1 oranı) açıları, veri dosyası kuralıyla. */
function spot(frame: PhotoFrame, x: number, y: number): { yaw: number; pitch: number } {
  const yaw = Math.round((x - 0.5) * frame.haov * 10) / 10;
  return { yaw: toDataYaw(yaw), pitch: Math.round((0.5 - y) * frame.vaov * 10) / 10 };
}

const photoInfo = (frame: PhotoFrame, id: string, x: number, y: number, title: string, text: string): TourInfo => {
  const { yaw, pitch } = spot(frame, x, y);
  return info(id, yaw, title, text, pitch);
};

/** Fotoğrafta ileri ok sağ altta, geri ok sol altta durur. */
const photoArrows = (frame: PhotoFrame, next?: string, previous?: string): TourArrow[] => {
  const arrows: TourArrow[] = [];
  if (next) { const at = spot(frame, 0.84, 0.82); arrows.push(arrow(next, at.yaw, at.pitch)); }
  if (previous) { const at = spot(frame, 0.16, 0.82); arrows.push(arrow(previous, at.yaw, at.pitch)); }
  return arrows;
};

const KABE_FRAMES = {
  harita: photoFrame(4096, 3072),
  /** Girişte tam tur dönen 2:1 panorama var; bu çerçeve yalnız noktaların yerini hesaplamak için. */
  girisTam: { haov: 360, vaov: 180 } as PhotoFrame,
  avlu: photoFrame(4096, 3072),
  hacer: photoFrame(4096, 3073),
  kapi: photoFrame(3075, 4096),
  makam: photoFrame(4096, 3072),
  zemzem: photoFrame(4096, 3072),
  safaMerve: photoFrame(4096, 3072),
} as const;

export const KABE_TOUR: VirtualTour = {
  id: 'kabe',
  title: 'Kâbe Sanal Gezisi',
  imageDir: '/gezi/kabe/',
  coverStopId: 'durak-3',
  coverImage: 'kapak.jpg',
  badge: 'Kıble Gezgini',
  placeholder: { sky: '#9cc3e6', ground: '#ebe6dc' },
  stops: [
    {
      id: 'durak-1',
      title: "Mescid-i Haram'ın Haritası",
      photo: KABE_FRAMES.harita,
      arrows: photoArrows(KABE_FRAMES.harita, 'durak-2'),
      infos: [
        photoInfo(KABE_FRAMES.harita, 'mekke', 0.5, 0.06, 'Mekke Nerede?',
          "Mekke, Suudi Arabistan'da bir şehirdir. Mescid-i Haram bu şehrin ortasındaki büyük camidir."),
        photoInfo(KABE_FRAMES.harita, 'kabe', 0.48, 0.5, 'Kâbe',
          'Kâbe, avlunun ortasındaki küpe benzeyen taş yapıdır. Haritada siyah renkle gösterilmiştir.'),
        photoInfo(KABE_FRAMES.harita, 'hatim', 0.57, 0.6, 'Hatim',
          "Hatim, Kâbe'nin bir yanındaki yarım daire biçimli alçak duvardır."),
        photoInfo(KABE_FRAMES.harita, 'tavaf-yonu', 0.5, 0.73, 'Tavaf Yönü',
          "Kırmızı ok tavaf yönünü gösterir. Ziyaretçiler Kâbe'nin çevresinde yedi kez dolaşır."),
      ],
      task: "Haritada Zemzem kuyusunu bulabilir misin? Kâbe'nin hangi yanında?",
      learned: "Kâbe, Mekke'deki Mescid-i Haram'ın avlusunun ortasındadır.",
    },
    {
      id: 'durak-2',
      title: "Mescid-i Haram'a Giriş",
      streetView: {
        panoId: 'CIHM0ogKEICAgIC4xrHs5QE', lat: 21.4210839, lng: 39.8238533, heading: 33, pitch: 20,
        credit: 'Afyan Mat Rawi', captured: 'Ağustos 2017',
      },
      arrows: [arrow('durak-3', 0), arrow('durak-1', 180)],
      infos: [
        photoInfo(KABE_FRAMES.girisTam, 'kapilar', 0.5, 0.6, 'Kapılar ve Minareler',
          'Bu büyük kapının iki yanında yüksek minareler var. Caminin çok sayıda kapısı vardır.'),
        photoInfo(KABE_FRAMES.girisTam, 'ziyaretciler', 0.3, 0.8, 'Ziyaretçiler',
          'Her gün dünyanın dört bir yanından gelen çok sayıda ziyaretçi camiye girer.'),
      ],
      task: 'Büyük kapının altında kaç kemer sayabiliyorsun?',
      learned: "Mescid-i Haram'ın çok sayıda kapısı ve yüksek minareleri vardır.",
    },
    {
      id: 'durak-3',
      title: 'Avludan Kâbe',
      streetView: {
        panoId: 'CIHM0ogKEICAgID4idqzdA', lat: 21.42246081899177, lng: 39.82649197537432, heading: 263, pitch: 11,
        credit: 'İsa ÖZTAŞ', captured: 'Nisan 2017',
      },
      photo: KABE_FRAMES.avlu,
      arrows: photoArrows(KABE_FRAMES.avlu, 'durak-4', 'durak-2'),
      infos: [
        photoInfo(KABE_FRAMES.avlu, 'kabe', 0.5, 0.45, 'Kâbe',
          'Kâbe, küpe benzeyen taş bir yapıdır. Üzeri, altın sarısı yazılarla süslü siyah bir örtüyle kaplıdır. Bu örtüye kisve denir.'),
        photoInfo(KABE_FRAMES.avlu, 'kible', 0.13, 0.14, 'Kıble Ne Demek?',
          "Müslümanlar namaz kılarken dünyanın her yerinden Kâbe'ye doğru döner. Bu yöne kıble denir. Türkiye'den bakınca kıble yaklaşık güneydedir."),
      ],
      task: "Kâbe'nin örtüsündeki altın sarısı kuşağı bulabilir misin?",
      learned: "Kıble, Kâbe'nin bulunduğu yöndür.",
    },
    {
      id: 'durak-4',
      title: "Hacerü'l-Esved Köşesi",
      photo: KABE_FRAMES.hacer,
      arrows: photoArrows(KABE_FRAMES.hacer, 'durak-5', 'durak-3'),
      infos: [
        photoInfo(KABE_FRAMES.hacer, 'hacerulesved', 0.43, 0.64, "Hacerü'l-Esved",
          "Kâbe'nin doğu köşesinde gümüş bir çerçeve içinde siyah bir taş vardır. Adı, \"siyah taş\" anlamına gelir."),
        photoInfo(KABE_FRAMES.hacer, 'tavaf', 0.2, 0.3, 'Tavaf',
          "Ziyaretçiler Kâbe'nin çevresinde yedi kez dolaşır. Buna tavaf denir. Tavaf bu köşeden başlar."),
      ],
      task: 'Taşın çevresindeki çerçeve hangi renkte?',
      learned: "Kâbe'nin çevresinde yedi kez dolaşmaya tavaf denir.",
    },
    {
      id: 'durak-5',
      title: "Kâbe'nin Kapısı",
      photo: KABE_FRAMES.kapi,
      arrows: photoArrows(KABE_FRAMES.kapi, 'durak-6', 'durak-4'),
      infos: [
        photoInfo(KABE_FRAMES.kapi, 'kapi', 0.5, 0.6, 'Kapı',
          "Kâbe'nin kapısı yerden yüksekte durur. Altın sarısı süslerle kaplıdır."),
        photoInfo(KABE_FRAMES.kapi, 'perde', 0.2, 0.3, 'Kapı Perdesi',
          'Kapıyı süsleyen örtüye kapı perdesi denir. Üzerine ayetler ve dualar işlenmiştir.'),
        photoInfo(KABE_FRAMES.kapi, 'multezem', 0.12, 0.66, 'Mültezem',
          "Kapı ile Hacerü'l-Esved köşesi arasındaki duvara Mültezem denir. Ziyaretçiler burada dua eder."),
      ],
      task: 'Kapının üzerinde hangi şekilleri görüyorsun?',
      learned: "Kâbe'nin kapısı yerden yüksektedir; kapı ile Hacerü'l-Esved arasına Mültezem denir.",
    },
    {
      id: 'durak-6',
      title: 'Makam-ı İbrahim',
      photo: KABE_FRAMES.makam,
      arrows: photoArrows(KABE_FRAMES.makam, 'durak-7', 'durak-5'),
      infos: [
        photoInfo(KABE_FRAMES.makam, 'makam', 0.62, 0.52, 'Makam-ı İbrahim',
          "Kâbe'nin yakınındaki bu yerde bir taş korunur. Hz. İbrahim'in Kâbe'yi yaparken bu taşın üzerinde durduğuna inanılır."),
        photoInfo(KABE_FRAMES.makam, 'kapi-karsisi', 0.42, 0.42, 'Kapının Karşısında',
          "Arkadaki süslü bölüm Kâbe'nin kapısıdır. Makam-ı İbrahim kapının karşısında durur."),
      ],
      task: 'Taşı korumak için nasıl bir koruma yapılmış?',
      learned: "Makam-ı İbrahim, Hz. İbrahim'le anılan taşın korunduğu yerdir.",
    },
    {
      id: 'durak-7',
      title: 'Zemzem',
      photo: KABE_FRAMES.zemzem,
      arrows: photoArrows(KABE_FRAMES.zemzem, 'durak-8', 'durak-6'),
      infos: [
        photoInfo(KABE_FRAMES.zemzem, 'zemzem', 0.5, 0.48, 'Zemzem Suyu',
          'Zemzem, Mescid-i Haram içindeki bir kuyunun suyudur. Bugün ziyaretçiler bu suyu çeşmelerden içer.'),
        photoInfo(KABE_FRAMES.zemzem, 'eski-kuyu', 0.51, 0.34, 'Eski Kuyu Ağzı',
          "Fotoğraftaki eski kuyu ağzı ve makara Mekke'de bir müzede sergilenir. Eskiden su bu makarayla kovayla çekilirdi."),
      ],
      task: 'Eskiden kuyudan su çekmek için ne kullanılıyordu?',
      learned: 'Zemzem, Mescid-i Haram içindeki kuyunun suyudur.',
    },
    {
      id: 'durak-8',
      title: 'Safa ile Merve',
      streetView: {
        panoId: 'CIHM0ogKEICAgID4r8mFbA', lat: 21.4238665, lng: 39.8269063, heading: 0, pitch: 5,
        credit: 'Gazaly Samsadeen', captured: 'Ocak 2017',
      },
      photo: KABE_FRAMES.safaMerve,
      arrows: photoArrows(KABE_FRAMES.safaMerve, undefined, 'durak-7'),
      infos: [
        photoInfo(KABE_FRAMES.safaMerve, 'safa-merve', 0.3, 0.5, 'İki Tepe',
          "Safa ile Merve iki küçük tepedir. Kayaları bugün de görülür. Hz. Hacer'in oğlu İsmail için su ararken bu iki tepe arasında yedi kez gidip geldiği anlatılır."),
        photoInfo(KABE_FRAMES.safaMerve, 'ayet', 0.5, 0.41, 'Tabeladaki Ayet',
          "Ortadaki tabelada Bakara suresinin 158. ayeti yazar: \"Şüphesiz Safa ile Merve, Allah'ın (dinin) şeairindendir.\""),
        photoInfo(KABE_FRAMES.safaMerve, 'sai', 0.5, 0.68, "Sa'y",
          "Ziyaretçiler de bu iki tepe arasında yedi kez yürür. Buna sa'y denir. Bu yol bugün caminin içinde, üstü kapalı uzun bir koridordur."),
      ],
      task: 'Tabelalarda hangi iki ismi okuyabiliyorsun?',
      learned: "Safa ile Merve arasında yedi kez yürümeye sa'y denir.",
    },
  ],
};

/** Gezi Yap masasında listelenen geziler. */
export const VIRTUAL_TOURS: readonly VirtualTour[] = [TUZ_GOLU_TOUR];

/** Kampüste başka yerlerden açılan geziler de dahil tüm geziler. */
export const ALL_VIRTUAL_TOURS: readonly VirtualTour[] = [...VIRTUAL_TOURS, KABE_TOUR];

export function getVirtualTour(id: string): VirtualTour | undefined {
  return ALL_VIRTUAL_TOURS.find((tour) => tour.id === id);
}

export function stopIndex(tour: VirtualTour, stopId: string): number {
  return tour.stops.findIndex((stop) => stop.id === stopId);
}

/** Durak N için varsayılan (4096 × 2048) ve isteğe bağlı 8K görsel yolları. */
export function stopImageUrls(tour: VirtualTour, stopId: string) {
  return { standard: `${tour.imageDir}${stopId}.jpg`, large: `${tour.imageDir}${stopId}-8k.jpg` };
}

/** Veri dosyasındaki 0–360° yaw değerini görüntüleyicinin −180…180° aralığına çevirir. */
export function toViewerYaw(yaw: number): number {
  const normalized = ((yaw % 360) + 360) % 360;
  return normalized > 180 ? normalized - 360 : normalized;
}

/** Görüntüleyicinin yaw değerini veri dosyasının 0–360° kuralına çevirir. */
export function toDataYaw(yaw: number): number {
  return ((yaw % 360) + 360) % 360;
}

/** Okun etiketi: "Durak 3: Pembe Su". */
export function arrowLabel(tour: VirtualTour, stopId: string): string {
  const index = stopIndex(tour, stopId);
  return `Durak ${index + 1}: ${tour.stops[index]?.title ?? ''}`;
}
