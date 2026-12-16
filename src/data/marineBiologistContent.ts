export type MarineAreaId = 'kayalik' | 'kumluk' | 'cayir';

export type MarineCreatureId =
  | 'denizyildizi'
  | 'deniz-kestanesi'
  | 'midye'
  | 'yengec'
  | 'dil-baligi'
  | 'deniz-salyangozu'
  | 'igne-baligi'
  | 'denizati'
  | 'yavru-balik';

export interface NormalizedBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface MarineAreaDefinition {
  id: MarineAreaId;
  label: string;
  shortLabel: string;
  panoramaUrl: string;
  placeholderGradient: string;
  thumbnailCrop: { x: number; y: number };
  mapRegion: NormalizedBox;
  mapMarkerSlots: readonly [NormalizedPoint, NormalizedPoint, NormalizedPoint];
}

export interface MarineCreatureDefinition {
  id: MarineCreatureId;
  areaId: MarineAreaId;
  name: string;
  displayName: string;
  info: string;
  trait: string;
  spriteUrl: string;
  /** Panoramadaki yeri: canlı, `info` metninin anlattığı zeminde durur; oran çizimin kendi oranıdır. */
  box: NormalizedBox;
  /** `info` cümlesinin karşılaştırıldığı sayfalar (16 Aralık 2026). */
  kaynaklar: readonly string[];
}

/**
 * Tekne kabini arka planı (kabin.webp, 1024×764) içindeki etkileşim konumları.
 */
export const CABIN_CAMERA_SCREEN_RECT: NormalizedBox = {
  x: 0.205,
  y: 0.42,
  w: 0.205,
  h: 0.23,
};

export const CABIN_DESK_LAYOUT = {
  aspectWidth: 1024,
  aspectHeight: 764,
  monitorHotspot: CABIN_CAMERA_SCREEN_RECT,
  consoleButton: { x: 0.43, y: 0.75 },
  studentStart: { x: 0.86, y: 0.95 },
  studentAtDesk: { x: 0.59, y: 0.94 },
  mentorStanding: { x: 0.74, y: 0.96 },
  walkDurationMs: 1050,
} as const;

/**
 * Kamera görüntü alanı ve fotoğraf koşulları.
 */
export const MARINE_CAMERA_CONFIG = {
  baseViewportWidth: 0.56,
  baseViewportHeight: 0.78,
  minZoom: 1,
  maxZoom: 2,
  minPhotoZoom: 1.6,
  minCreatureCoverage: 0.6,
  panStep: 0.08,
  idleHintDelayMs: 15000,
  photoWidth: 360,
  photoHeight: 270,
} as const;

export const MARINE_AREAS: readonly MarineAreaDefinition[] = [
  {
    id: 'kayalik',
    label: 'Kayalık yüzey',
    shortLabel: 'Kayalık',
    panoramaUrl: '/assets/walkable/deniz/kayalik.webp',
    placeholderGradient: 'linear-gradient(180deg, #4b8da6 0%, #2d5d73 55%, #5b6968 100%)',
    thumbnailCrop: { x: 18, y: 58 },
    mapRegion: { x: 0.11, y: 0.31, w: 0.3, h: 0.48 },
    mapMarkerSlots: [
      { x: 0.21, y: 0.44 },
      { x: 0.29, y: 0.54 },
      { x: 0.2, y: 0.67 },
    ],
  },
  {
    id: 'kumluk',
    label: 'Kumluk zemin',
    shortLabel: 'Kumluk',
    panoramaUrl: '/assets/walkable/deniz/kumluk.webp',
    placeholderGradient: 'linear-gradient(180deg, #62a7bd 0%, #3f7c91 52%, #d2b483 100%)',
    thumbnailCrop: { x: 50, y: 65 },
    mapRegion: { x: 0.42, y: 0.46, w: 0.22, h: 0.31 },
    mapMarkerSlots: [
      { x: 0.47, y: 0.54 },
      { x: 0.54, y: 0.63 },
      { x: 0.59, y: 0.72 },
    ],
  },
  {
    id: 'cayir',
    label: 'Deniz çayırı',
    shortLabel: 'Çayır',
    panoramaUrl: '/assets/walkable/deniz/cayir.webp',
    placeholderGradient: 'linear-gradient(180deg, #5ba5b8 0%, #2c6d75 50%, #3d7552 100%)',
    thumbnailCrop: { x: 75, y: 62 },
    mapRegion: { x: 0.65, y: 0.4, w: 0.23, h: 0.31 },
    mapMarkerSlots: [
      { x: 0.76, y: 0.48 },
      { x: 0.71, y: 0.59 },
      { x: 0.81, y: 0.61 },
    ],
  },
] as const;

export const MARINE_CREATURES: readonly MarineCreatureDefinition[] = [
  // KAYALIK YÜZEY
  {
    id: 'denizyildizi',
    areaId: 'kayalik',
    name: 'denizyıldızı',
    displayName: 'Denizyıldızı',
    info: 'Denizyıldızının genellikle beş kolu vardır. Kayalara tutunarak yavaşça ilerler.',
    trait: 'Bu canlının kolları yıldız gibi.',
    spriteUrl: '/assets/walkable/deniz/canlilar/denizyildizi.webp',
    box: { x: 0.06, y: 0.46, w: 0.1, h: 0.24 },
    kaynaklar: [
      'https://www.nps.gov/glba/learn/nature/starfish-sea-urchin.htm',
      'https://ocean.si.edu/ocean-life/invertebrates/echinoderms',
    ],
  },
  {
    id: 'deniz-kestanesi',
    areaId: 'kayalik',
    name: 'deniz kestanesi',
    displayName: 'Deniz kestanesi',
    info: 'Deniz kestanesinin vücudu dikenlerle kaplıdır.',
    trait: 'Bu canlının üzeri diken diken.',
    spriteUrl: '/assets/walkable/deniz/canlilar/deniz-kestanesi.webp',
    box: { x: 0.43, y: 0.58, w: 0.11, h: 0.21 },
    kaynaklar: [
      'https://www.nhm.ac.uk/discover/sea-urchins-strange-and-spiny-wonders-of-the-ocean.html',
    ],
  },
  {
    id: 'midye',
    areaId: 'kayalik',
    name: 'midye',
    displayName: 'Midye',
    info: 'Midye iki kabuğu olan bir canlıdır ve kayalara tutunur.',
    trait: 'Bu canlı iki kabuklu.',
    spriteUrl: '/assets/walkable/deniz/canlilar/midye.webp',
    box: { x: 0.25, y: 0.68, w: 0.12, h: 0.21 },
    kaynaklar: [
      'https://ucmp.berkeley.edu/taxa/inverts/mollusca/bivalvia.php',
    ],
  },

  // KUMLUK ZEMİN
  {
    id: 'yengec',
    areaId: 'kumluk',
    name: 'yengeç',
    displayName: 'Yengeç',
    info: 'Yengecin iki kıskacı vardır. Çoğu yengeç, bacaklarıyla yan yan yürür.',
    trait: 'Bu canlının kıskaçları var.',
    spriteUrl: '/assets/walkable/deniz/canlilar/yengec.webp',
    box: { x: 0.2, y: 0.74, w: 0.12, h: 0.17 },
    kaynaklar: [
      'https://utmsi.utexas.edu/science-and-the-sea/print-article/why-crabs-scuttle-sideways/',
    ],
  },
  {
    id: 'dil-baligi',
    areaId: 'kumluk',
    name: 'dil balığı',
    displayName: 'Dil balığı',
    info: 'Dil balığı yassı bir balıktır; kumun üstünde kuma karışarak durur.',
    trait: 'Bu canlı yassı ve kuma karışıyor.',
    spriteUrl: '/assets/walkable/deniz/canlilar/dil-baligi.webp',
    box: { x: 0.47, y: 0.7, w: 0.14, h: 0.13 },
    kaynaklar: [
      'https://www.aquariumbcn.com/en/especies/bony-fish/common-sole/',
    ],
  },
  {
    id: 'deniz-salyangozu',
    areaId: 'kumluk',
    name: 'deniz salyangozu',
    displayName: 'Deniz salyangozu',
    info: 'Deniz salyangozu kabuğunu sırtında taşır ve yavaşça ilerler.',
    trait: 'Bu canlının sırtında kabuğu var.',
    spriteUrl: '/assets/walkable/deniz/canlilar/deniz-salyangozu.webp',
    box: { x: 0.67, y: 0.76, w: 0.11, h: 0.15 },
    kaynaklar: [
      'https://blogs.ifas.ufl.edu/escambiaco/2021/02/11/youth-science-lessons-invertebrates-lesson-2-mollusk/',
    ],
  },

  // DENİZ ÇAYIRI
  {
    id: 'igne-baligi',
    areaId: 'cayir',
    name: 'iğne balığı',
    displayName: 'İğne balığı',
    info: 'İğne balığı uzun ve ince vücuduyla çayır yapraklarının arasında saklanır.',
    trait: 'Bu canlı uzun ve ince.',
    spriteUrl: '/assets/walkable/deniz/canlilar/igne-baligi.webp',
    box: { x: 0.04, y: 0.64, w: 0.18, h: 0.045 },
    kaynaklar: [
      'https://doi.org/10.12681/mms.22455',
      'https://hal.sorbonne-universite.fr/hal-03198926/document',
    ],
  },
  {
    id: 'denizati',
    areaId: 'cayir',
    name: 'denizatı',
    displayName: 'Denizatı',
    info: 'Denizatı kuyruğuyla çayır yapraklarına tutunur.',
    trait: 'Bu canlının kıvrık bir kuyruğu var.',
    spriteUrl: '/assets/walkable/deniz/canlilar/denizati.webp',
    box: { x: 0.44, y: 0.46, w: 0.06, h: 0.29 },
    kaynaklar: [
      'https://www.ifaw.org/animals/seahorses',
      'https://www.nationalgeographic.com/animals/fish/facts/seahorses',
    ],
  },
  {
    id: 'yavru-balik',
    areaId: 'cayir',
    name: 'yavru balık sürüsü',
    displayName: 'Yavru balık sürüsü',
    info: 'Deniz çayırı yavru balıklara saklanacak yer olur.',
    trait: 'Bunlar küçük balıklar, birlikte yüzüyorlar.',
    spriteUrl: '/assets/walkable/deniz/canlilar/yavru-balik.webp',
    box: { x: 0.22, y: 0.36, w: 0.15, h: 0.18 },
    kaynaklar: [
      'https://www.flmnh.ufl.edu/fish/SouthFlorida/seagrass/life.html',
      'https://int-res.com/abstracts/meps/v738/p187-201',
    ],
  },
] as const;

const GENITIVE_BY_CHARACTER: Record<string, string> = {
  Ece: "Ece'nin",
  Deniz: "Deniz'in",
  Elif: "Elif'in",
  Mert: "Mert'in",
  Zeynep: "Zeynep'in",
  Arda: "Arda'nın",
  Selin: "Selin'in",
  Kerem: "Kerem'in",
};

export function formatStudentMapTitle(characterLabel?: string): string {
  if (!characterLabel) return 'Kıyı Gözlem Haritam';
  const genitive = GENITIVE_BY_CHARACTER[characterLabel] ?? `${characterLabel}'ın`;
  return `${genitive} Kıyı Gözlem Haritası`;
}

export const MARINE_BIOLOGIST_TEXT = {
  sceneTitle: 'Deniz Biyoloğu · Kayalık Kıyının Canlı Haritası',
  activityTitle: 'Kayalık Kıyının Canlı Haritası',
  mentorLabel: 'Deniz Biyoloğu:',
  transitionMessage: 'Araştırma teknesine geçiyorsun…',
  loadingLabel: 'Araştırma teknesi hazırlanıyor…',
  openingLines: [
    'Merhaba, ben deniz biyoloğuyum.',
    'Su altı kamerasıyla kıyıyı incele. Gördüğün canlıları haritaya sen kaydet.',
    'Soldan bir gözlem alanı seç, kamerayı oraya çevirelim.',
  ] as const,
  areaSelectedLine: (areaLabel: string) =>
    `${areaLabel} alanına baktık. Kamerayı gezdir, bir canlıya yaklaşıp fotoğrafını çek.`,
  noCreatureInFrame: 'Çerçevede henüz bir canlı yok. Kamerayı biraz gezdirelim.',
  zoomNeeded: 'Biraz daha yakınlaşalım.',
  hintLine: 'Şuralarda küçük bir hareket var gibi.',
  identifyPrompt: 'Fotoğraftaki canlı hangisi? Kartlardan seçelim.',
  identifyMatched: (name: string, info: string) => `Evet, bu bir ${name}! ${info}`,
  identifyRetry: (trait: string) => `Fotoğrafa birlikte tekrar bakalım. ${trait}`,
  repeatTogetherLabel: 'Birlikte tekrar:',
  repeatSpeakButton: 'Adını dinle',
  continueToMapButton: 'Haritaya yerleştir',
  placePrompt: (areaLabel: string) =>
    `Bu fotoğrafı haritada ${areaLabel} bölgesine yerleştirelim.`,
  placeWrongZone: (areaLabel: string) =>
    `Bu fotoğrafı ${areaLabel} alanında çekmiştik. Haritada onu arayalım.`,
  placeSaved: (name: string) => `${name} kıyı gözlem haritasına kaydedildi.`,
  duplicatePrompt: 'Bunu daha önce de görmüştük. Önceki fotoğrafına bakalım.',
  duplicateOldLabel: 'Önceki fotoğrafın',
  duplicateNewLabel: 'Yeni fotoğrafın',
  saveNewPhotoButton: 'Yenisini kaydet',
  keepOldPhotoButton: 'Eskisini koru',
  mapClosingLine:
    'Bugün kıyıdaki canlıları buldun, fotoğrafladın ve haritaya kaydettin. Deniz biyologları işte böyle gözlem yapar, belgeler ve yerini not eder.',
  myMapButton: 'Haritam',
  continueObservingButton: 'Gözleme devam et',
  returnClassButton: 'Sınıfa Dön',
  takePhotoButton: 'Fotoğraf çek',
  zoomInButton: 'Yakınlaş (2×)',
  zoomOutButton: 'Uzaklaş (1×)',
  hintButton: 'İpucu',
  placeHereButton: 'Buraya yerleştir',
  ambientOnLabel: 'Su sesi açık',
  ambientOffLabel: 'Su sesi kapalı',
  ambientToggleAria: 'Su altı ortam sesini aç veya kapat',
  listenMentorAria: 'Deniz biyoloğunu yeniden dinle',
  areasNavLabel: 'Gözlem alanları',
  cameraControlsLabel: 'Su altı kamera kontrolleri',
  cameraCanvasAria: 'Su altı kamera görüntüsü',
  mapAriaLabel: 'Kıyı gözlem haritası',
  closeCardButton: 'Kapat',
  panLabels: {
    up: 'Kamerayı yukarı kaydır',
    down: 'Kamerayı aşağı kaydır',
    left: 'Kamerayı sola kaydır',
    right: 'Kamerayı sağa kaydır',
  },
  emptyAreaPrompt: 'Soldan bir gözlem alanı seçerek başlayabilirsin.',
  openScreenButton: 'Ekranı Aç',
  openScreenHint: 'Kontrol masasındaki düğmeye basarak su altı kamerasını aç.',
  monitorHotspotAria: 'Kontrol masasındaki kamera ekranını aç',
  backToCabinButton: 'Masaya dön',
  cabinStageAria: 'Araştırma teknesi kontrol masası',
} as const;

export function getMarineArea(id: MarineAreaId): MarineAreaDefinition {
  return MARINE_AREAS.find((area) => area.id === id) ?? MARINE_AREAS[0];
}

export function getMarineCreature(id: MarineCreatureId): MarineCreatureDefinition {
  return MARINE_CREATURES.find((creature) => creature.id === id) ?? MARINE_CREATURES[0];
}

export function getCreaturesInArea(areaId: MarineAreaId): MarineCreatureDefinition[] {
  return MARINE_CREATURES.filter((creature) => creature.areaId === areaId);
}
