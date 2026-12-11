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

export const VIRTUAL_TOURS: readonly VirtualTour[] = [TUZ_GOLU_TOUR];

export function getVirtualTour(id: string): VirtualTour | undefined {
  return VIRTUAL_TOURS.find((tour) => tour.id === id);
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
