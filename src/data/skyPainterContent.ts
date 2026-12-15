/**
 * Gökyüzünün Ressamı: fotoğraflar, yıldız konumları ve sesli anlatım metinleri.
 * Konumlar fotoğrafın kendi piksel ölçüsündedir. Metinler ekrana yazılmaz, sesle okunur.
 */
export type SkyPoint = readonly [x: number, y: number];
export type SkyPhotoId = 'ayilar' | 'kutup' | 'gece';
export type SkyFigureId = 'buyuk-ayi' | 'kucuk-ayi' | 'kutup-yildizi' | 'kralice' | 'zurafa';

export interface SkyFigure {
  id: SkyFigureId;
  name: string;
  narration: string;
}

export interface SkyPhoto {
  src: string;
  width: number;
  height: number;
  /** Fotoğrafın üst ve alt kenar rengi; dar ekranda fotoğrafın dışında kalan yer bu renkle sürer. */
  edges: readonly [top: string, bottom: string];
  /** Her şeklin yıldızları sırayla birleştirilir; tek yıldız yalnız parlar. */
  lines: Partial<Record<SkyFigureId, readonly SkyPoint[]>>;
}

export interface SkyStop {
  id: string;
  photo: SkyPhotoId;
  /** Durağa gelince çizilen şekil; son durakta çocuk kendisi seçer. */
  figure: SkyFigureId | null;
  narration: string;
  /** Her ekranda görünmesi gereken alan. */
  focus: { x: number; y: number; width: number; height: number };
}

export const SKY_FIGURES: Record<SkyFigureId, SkyFigure> = {
  'buyuk-ayi': {
    id: 'buyuk-ayi',
    name: 'Büyük Ayı',
    narration: 'Bu, Büyük Ayı. Bu yedi yıldız, kocaman bir kepçeye benzer.',
  },
  'kucuk-ayi': {
    id: 'kucuk-ayi',
    name: 'Küçük Ayı',
    narration: 'Bu, Küçük Ayı. O da küçük bir kepçeye benzer. Sapının ucunda Kutup Yıldızı var.',
  },
  'kutup-yildizi': {
    id: 'kutup-yildizi',
    name: 'Kutup Yıldızı',
    narration: 'Bu, Kutup Yıldızı. Bize kuzeyi gösterir. Eskiden yolcular, geceleri yönlerini onunla bulurdu.',
  },
  kralice: {
    id: 'kralice',
    name: 'Kraliçe',
    narration: 'Bu, Kraliçe takımyıldızı. Beş parlak yıldızı, gökyüzünde zikzak çizer.',
  },
  zurafa: {
    id: 'zurafa',
    name: 'Zürafa',
    narration: 'Bu, Zürafa takımyıldızı. Yıldızları sönüktür. Onu görmek için gökyüzü çok karanlık olmalı.',
  },
};

const PHOTO_FOLDER = '/assets/walkable/gokyuzu';

export const SKY_PHOTOS: Record<SkyPhotoId, SkyPhoto> = {
  ayilar: {
    src: `${PHOTO_FOLDER}/ayilar.webp`,
    edges: ['#07142e', '#091c3a'],
    width: 1600,
    height: 1104,
    lines: {
      'buyuk-ayi': [[113, 355], [315, 456], [369, 577], [449, 711], [394, 831], [581, 960], [696, 861], [449, 711]],
      'kucuk-ayi': [[1307, 389], [1238, 306], [1142, 227], [1007, 215], [989, 139], [843, 175], [881, 255], [1007, 215]],
    },
  },
  kutup: {
    src: `${PHOTO_FOLDER}/kutup-yildizi.webp`,
    edges: ['#0c2153', '#0d285b'],
    width: 1600,
    height: 1104,
    lines: { 'kutup-yildizi': [[966, 383]] },
  },
  gece: {
    src: `${PHOTO_FOLDER}/gece-gokyuzu.webp`,
    edges: ['#182642', '#242320'],
    width: 1600,
    height: 1066,
    lines: {
      'buyuk-ayi': [[301, 75], [416, 158], [448, 230], [489, 311], [460, 371], [550, 449], [611, 407], [489, 311]],
      'kucuk-ayi': [[956, 198], [928, 144], [881, 86], [808, 66], [805, 14], [718, 26], [735, 82], [808, 66]],
      'kutup-yildizi': [[956, 198]],
      kralice: [[1447, 48], [1479, 80], [1448, 107], [1491, 160], [1476, 234]],
      zurafa: [[1138, 386], [1304, 484], [1204, 539], [1365, 537], [1304, 484]],
    },
  },
};

const figureStop = (figure: SkyFigureId, photo: SkyPhotoId, focus: SkyStop['focus']): SkyStop =>
  ({ id: figure, photo, figure, narration: SKY_FIGURES[figure].narration, focus });

export const SKY_STOPS: readonly SkyStop[] = [
  figureStop('buyuk-ayi', 'ayilar', { x: 60, y: 180, width: 690, height: 840 }),
  figureStop('kucuk-ayi', 'ayilar', { x: 790, y: 60, width: 570, height: 400 }),
  figureStop('kutup-yildizi', 'kutup', { x: 766, y: 183, width: 400, height: 400 }),
  figureStop('kralice', 'gece', { x: 1330, y: 0, width: 270, height: 300 }),
  figureStop('zurafa', 'gece', { x: 1080, y: 320, width: 350, height: 290 }),
  {
    id: 'serbest',
    photo: 'gece',
    figure: null,
    narration: 'Şimdi sıra sende! Bir takımyıldızına dokun.',
    focus: { x: 150, y: 0, width: 1400, height: 600 },
  },
];
