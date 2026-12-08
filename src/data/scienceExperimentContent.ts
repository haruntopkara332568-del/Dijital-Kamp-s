/**
 * Bilim İnsanı — "Gölgeyi değiştiren ne?" deneyinin verileri.
 * Uzunluk birimi perdedeki karedir (1 birim = 1 kare).
 */
export const SHADOW_PHYSICS = {
  /** Oyuncağın genişliği ve yüksekliği (silüet 200 × 140 oranındadır). */
  toyWidth: 2,
  toyHeight: 1.4,
  /** Oyuncak ile perde arası (sabit). */
  toyToScreen: 4,
  /** Lamba ile oyuncak arasındaki duraklar; ilki başlangıçtır. Gölge genişlikleri: 3, 4, 5, 6 kare. */
  lampStops: [8, 4, 8 / 3, 2],
} as const;

export const SHADOW_SCREEN = {
  columns: 10,
  rows: 6,
  /** Gölgenin tabanı ve oyuncak çizgisi (üstten kare sayısı). */
  baseline: 5,
  /** Ölçüm işaretlerinin başlangıcı (sol, sağ). */
  markerStart: [0.5, 9.5],
  /** İşaretler yarım kareye yapışır. */
  markerStep: 0.5,
  /** Her kenar için kabul edilen uzaklık (kare). */
  tolerance: 0.5,
} as const;

/** Özgün, kodla çizilmiş kirpi silüeti (viewBox 0 0 200 140, sola bakar). */
export const HEDGEHOG_SILHOUETTE =
  'M0 98 C6 86 24 76 44 66 L47 30 L63 35 L61 17 L76 25 L78 7 L91 18 L96 2 L106 15 L112 0 L122 16 L134 3 L138 20 L152 10 L152 27 L168 21 L165 38 L181 35 L175 51 L191 52 L182 66 L198 71 L185 82 L200 92 L186 99 L198 110 L182 115 L192 124 C182 126 170 128 164 130 L160 140 H142 L136 128 C116 134 90 134 74 128 L68 140 H50 L48 122 C34 122 18 116 8 108 C2 106 0 102 0 98 Z';

export type ShadowPrediction = 'grow' | 'shrink' | 'same';
export type ShadowReflection = 'matched' | 'changed';

export const SCIENCE_EXPERIMENT = {
  title: 'Bilim İnsanı · Gölgeyi değiştiren ne?',
  heading: 'Gölgeyi değiştiren ne?',
  transitionMessage: 'Bilim salonuna gidiyorsun…',
  loading: 'Deney masası hazırlanıyor…',
  opening: 'Sence lambayı yaklaştırınca oyuncağın gölgesi nasıl değişir? Dene ve ölç.',
  instructions: {
    measureFirst: 'İki işareti gölgenin sol ve sağ kenarına sürükle, sonra ölçümü kaydet.',
    moveLamp: 'Şimdi lambayı oyuncağa doğru sürükle.',
    measureSecond: 'Yeni gölgeyi aynı yöntemle ölç.',
    compare: 'İki ölçümü karşılaştır ve sana uyanı seç.',
    done: 'Deney tamamlandı.',
  },
  guidance: 'Kenarlara biraz daha yaklaş.',
  predictionTitle: 'Tahminim',
  predictions: [
    { id: 'grow', label: 'Büyür' },
    { id: 'shrink', label: 'Küçülür' },
    { id: 'same', label: 'Aynı kalır' },
  ],
  reflections: [
    { id: 'matched', label: 'Gözlemim tahminimle uyuştu' },
    { id: 'changed', label: 'Tahminimi değiştirdim' },
  ],
  variableNote: 'Değiştirdiğim şey: lamba konumu. Sabit tuttuğum: oyuncak ve perde.',
  record: 'Ölçümü kaydet',
  retry: 'Yeniden dene',
  screenLabel: 'Kareli perde',
  benchLabel: 'Deney rayı',
  leftMarker: 'Sol işaret',
  rightMarker: 'Sağ işaret',
  left: 'Sol',
  right: 'Sağ',
  lamp: 'Lamba',
  toy: 'Oyuncak',
  screen: 'Perde',
  fixed: 'sabit',
  measurementName: ['1. ölçüm', '2. ölçüm'],
  unit: 'kare',
} as const;
