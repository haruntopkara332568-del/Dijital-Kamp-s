/**
 * Basın ve Yayın Kulübü → duvardaki 4 ekranın içerikleri.
 *
 * Ekranlar sınıf fotoğrafındaki eski görüntülerin üstüne çizilir ve sırayla döner.
 * Metinler kendi başına yazılmaz: manşet e-Gazete'den (`PRESS_GAZETTE`), durak adları ve
 * "Biliyor muydun?" bilgileri Tuz Gölü sanal gezisinden (`TUZ_GOLU_TOUR`) okunur. Bu
 * verilerden biri değişince ekranlar da kendiliğinden güncellenir.
 */

import { PRESS_GAZETTE, type PressArticle } from '@/src/data/pressPublications';
import { TUZ_GOLU_TOUR } from '@/src/data/virtualTours';

export interface ScreenPoint {
  x: number;
  y: number;
}

/** Ekranın fotoğraftaki iç köşeleri (sol üst, sağ üst, sağ alt, sol alt), kaynak piksel. */
export type ScreenQuad = readonly [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint];

export interface PressScreenPhoto {
  src: string;
  /** Durağın sırası (1'den başlar) ve adı. */
  label: string;
  /** Durakta öğrenilen bilgi. */
  fact: string;
}

export type PressScreenLayout = 'headline' | 'photo' | 'fact';

export interface PressScreenDefinition {
  id: string;
  layout: PressScreenLayout;
  quad: ScreenQuad;
  /** Ekran dokusunun piksel boyutu; ekranın gerçek en-boy oranına yakın tutulur. */
  texture: { width: number; height: number };
  /** Dönen fotoğraflardan kaçıncısıyla başlanacağı; ekranlar aynı anda aynı durağı göstermesin. */
  offset: number;
  /** Perspektif çizimde kullanılan ızgara (sütun × satır). */
  grid: { cols: number; rows: number };
}

/** Basın odası fotoğrafının kaynak boyutu (pressClub.ts ile aynı). */
export const PRESS_SCREEN_SOURCE = { width: 1451, height: 1084 } as const;

/** Her fotoğraf bu kadar süre ekranda kalır. */
export const PRESS_SCREEN_SLIDE_MS = 7000;
/** Fotoğraflar arası yumuşak geçiş süresi (sakin modda geçiş anlık olur). */
export const PRESS_SCREEN_FADE_MS = 800;

const point = (x: number, y: number): ScreenPoint => ({ x, y });

export const PRESS_SCREENS: readonly PressScreenDefinition[] = [
  {
    id: 'press-club-display',
    layout: 'headline',
    quad: [point(53, 390), point(357, 445), point(357, 661), point(53, 745)],
    texture: { width: 640, height: 440 },
    offset: 0,
    grid: { cols: 8, rows: 6 },
  },
  {
    id: 'press-club-display-middle',
    layout: 'photo',
    quad: [point(368, 449), point(495, 465), point(495, 645), point(368, 660)],
    texture: { width: 480, height: 400 },
    offset: 2,
    grid: { cols: 5, rows: 4 },
  },
  {
    id: 'press-club-display-inner',
    layout: 'photo',
    quad: [point(501, 476), point(571, 485), point(571, 615), point(501, 622)],
    texture: { width: 400, height: 400 },
    offset: 4,
    grid: { cols: 4, rows: 4 },
  },
  {
    id: 'press-club-display-rear',
    layout: 'fact',
    quad: [point(605, 490), point(791, 490), point(791, 604), point(605, 604)],
    texture: { width: 640, height: 392 },
    offset: 1,
    grid: { cols: 1, rows: 1 },
  },
];

const TUZ_GOLU_ARTICLE_ID = 'tuz-golu-sanal-gezisi-acildi';

/** Büyük ekranın manşeti: e-Gazete'deki Tuz Gölü haberi. */
export const PRESS_SCREEN_HEADLINE: PressArticle =
  PRESS_GAZETTE.articles.find((article) => article.id === TUZ_GOLU_ARTICLE_ID) ?? PRESS_GAZETTE.articles[0];

export const PRESS_SCREEN_TEXT = {
  paper: PRESS_GAZETTE.name,
  headlineKicker: 'MANŞET',
  factKicker: 'Biliyor muydun?',
  where: 'Gezi ve Keşif Kulübü · Gezi Yap masası',
} as const;

/** Dönen fotoğraflar: Tuz Gölü gezisinin durakları, sırasıyla. */
export const PRESS_SCREEN_PHOTOS: readonly PressScreenPhoto[] = TUZ_GOLU_TOUR.stops.map((stop, index) => ({
  src: `/assets/walkable/basin-ekran/${TUZ_GOLU_TOUR.id}-${stop.id}.webp`,
  label: `Durak ${index + 1} · ${stop.title}`,
  fact: stop.learned,
}));

/** Belirli bir anda ekranın gösterdiği fotoğrafın sırası. */
export function pressScreenSlideIndex(screen: PressScreenDefinition, slideNumber: number): number {
  const count = PRESS_SCREEN_PHOTOS.length;
  return (((slideNumber + screen.offset) % count) + count) % count;
}
