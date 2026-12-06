import type { Position, SceneObstacle } from '@/src/features/walkable/types';
import { getStudentCharacter, type StudentCharacterId } from './studentCharacters';

export type GobekliSelinStopId = 'intro' | 'fox' | 'table' | 'pit';
export type GobekliPoseIndex = 1 | 2 | 3;

/**
 * Göbeklitepe'de Bir Arkeologla Keşif — Tek Merkez Yapılandırma Dosyası
 *
 * Tüm sahne koordinatları (1536×1024 arka plan ölçümü), karakter boyu,
 * rehber poz numarası, kazı eşikleri ve onaylı Türkçe metinler tek dosyadan yönetilir.
 */
export const GOBEKLI_SCENE = {
  width: 1536,
  height: 1024,
  backgroundUrl: '/assets/walkable/gobeklitepe/gobeklitepe-kazi-alani.webp',
  foxCloseUpUrl: '/assets/walkable/gobeklitepe/tilki-kabartmasi-yakin.webp',
  transitionMessage: 'Göbeklitepe kazı alanına gidiyorsun…',
  loadingLabel: 'Göbeklitepe hazırlanıyor…',
} as const;

/**
 * Aktif profilin karakter kimliğini Göbeklitepe sahnesi için çözümler.
 * Sahnede yalnızca iki karakter bulunur: öğrencinin kendi profil karakteri ve rehber Selin.
 * Profil karakteri `selin` veya `kerem` (ya da geçersiz) ise rehber Selin korunur,
 * öğrenci karakteri varsayılan olarak `ece` seçilir.
 */
export function resolveGobeklitepeStudentCharacter(
  profileCharacterId: unknown,
): { characterId: StudentCharacterId; substitutedAdultProfile: boolean } {
  const matched = getStudentCharacter(profileCharacterId);
  if (!matched || matched.id === 'selin' || matched.id === 'kerem') {
    return {
      characterId: 'ece',
      substitutedAdultProfile: matched?.id === 'selin' || matched?.id === 'kerem',
    };
  }
  return { characterId: matched.id, substitutedAdultProfile: false };
}

/**
 * Karakter görsel ve ölçek ayarları (tek noktadan değiştirilebilir).
 * Öğrenci kendi profilinin kampüs yürüme/duruş atlasını kullanır (VR konuğu).
 */
export const GOBEKLI_CHARACTER_CONFIG = {
  /** 1536×1024 arka plan ölçeğinde görünür karakter boyu (px) */
  characterHeightPx: 130,
  /** Normalize Selin sprite tuval ölçüleri (scripts/prepare_gobeklitepe_assets.py ile uyumlu) */
  spriteCanvasWidth: 280,
  spriteCanvasHeight: 340,
  spriteVisibleHeight: 316,
  spriteFootBaselineY: 330,
  /**
   * Selin'in çalışma/kazı anında göstereceği poz numarası.
   * 3. pozdaki sarmal taş Göbeklitepe'ye uygun olmadığı için şimdilik 2 (karşılama) kullanılır.
   */
  selinWorkingPoseIndex: 2 as GobekliPoseIndex,
  /** Selin duraklar arası solma/belirme süresi (ms) */
  selinFadeMs: 300,
  selinPoseUrls: {
    1: '/assets/walkable/gobeklitepe/selin-pose-1.webp',
    2: '/assets/walkable/gobeklitepe/selin-pose-2.webp',
    3: '/assets/walkable/gobeklitepe/selin-pose-2.webp',
  } as Record<GobekliPoseIndex, string>,
} as const;

/**
 * Yürünebilir alan çokgen maskesi — yalnızca ahşap yürüyüş yolunun zemini.
 * Korkuluk, kazı çukuru, kayalık zemin ve çatı dışı dışarıda bırakılır.
 */
export const GOBEKLI_WALKABLE_MASK = {
  outer: [
    { x: 46, y: 1004 },
    { x: 46, y: 860 },
    { x: 42, y: 740 },
    { x: 44, y: 674 },
    { x: 84, y: 575 },
    { x: 96, y: 526 },
    { x: 64, y: 464 },
    { x: 48, y: 396 },
    { x: 72, y: 342 },
    { x: 132, y: 292 },
    { x: 220, y: 242 },
    { x: 258, y: 202 },
    { x: 292, y: 174 },
    { x: 388, y: 152 },
    { x: 512, y: 140 },
    { x: 640, y: 136 },
    { x: 768, y: 138 },
    { x: 896, y: 150 },
    { x: 1024, y: 168 },
    { x: 1152, y: 190 },
    { x: 1258, y: 216 },
    { x: 1316, y: 254 },
    { x: 1344, y: 298 },
    { x: 1446, y: 318 },
    { x: 1496, y: 510 },
    { x: 1496, y: 582 },
    { x: 1400, y: 644 },
    { x: 1292, y: 702 },
    { x: 1164, y: 754 },
    { x: 1012, y: 802 },
    { x: 838, y: 840 },
    { x: 668, y: 874 },
    { x: 534, y: 902 },
    { x: 480, y: 938 },
    { x: 454, y: 984 },
    { x: 446, y: 1004 },
  ] as readonly Position[],
  holes: [
    [
      { x: 276, y: 704 },
      { x: 350, y: 672 },
      { x: 420, y: 636 },
      { x: 426, y: 594 },
      { x: 376, y: 568 },
      { x: 304, y: 546 },
      { x: 290, y: 500 },
      { x: 262, y: 462 },
      { x: 174, y: 432 },
      { x: 146, y: 384 },
      { x: 170, y: 336 },
      { x: 244, y: 286 },
      { x: 330, y: 240 },
      { x: 360, y: 190 },
      { x: 448, y: 170 },
      { x: 576, y: 158 },
      { x: 704, y: 156 },
      { x: 832, y: 162 },
      { x: 960, y: 178 },
      { x: 1088, y: 202 },
      { x: 1198, y: 230 },
      { x: 1254, y: 262 },
      { x: 1260, y: 288 },
      { x: 1184, y: 306 },
      { x: 1144, y: 344 },
      { x: 1146, y: 396 },
      { x: 1166, y: 466 },
      { x: 1166, y: 538 },
      { x: 1114, y: 616 },
      { x: 1014, y: 684 },
      { x: 882, y: 734 },
      { x: 730, y: 770 },
      { x: 576, y: 794 },
      { x: 432, y: 806 },
      { x: 356, y: 786 },
      { x: 286, y: 740 },
    ] as readonly Position[],
  ],
} as const;

/**
 * Kazı çukuru iç boşluk çokgeninden öğrenci ve rehberin çukur kenarı duruş noktalarını hesaplar.
 */
function computePitEdgePositions(pitPolygon: readonly Position[]): {
  studentPitEdge: Position;
  selinPitEdge: Position;
  pitCenter: Position;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pitPolygon) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const midY = (minY + maxY) / 2;

  // Doğu kenarı (çalışma masasına yakın çukur kenarı — öğrencinin duracağı ahşap yol)
  let eastRim = pitPolygon[0];
  let bestEastScore = Infinity;
  for (const p of pitPolygon) {
    if (p.x > (minX + maxX) / 2 + 200 && p.y >= 460 && p.y <= 600) {
      const score = Math.abs(p.y - 540);
      if (score < bestEastScore) {
        bestEastScore = score;
        eastRim = p;
      }
    }
  }

  // Batı-güneybatı karşı çukur kenarı (Selin'in yakınlaşmış kamera kadrajında görüneceği karşı kenar)
  let westRim = pitPolygon[0];
  let bestWestScore = Infinity;
  for (const p of pitPolygon) {
    if (p.x >= 340 && p.x <= 460 && p.y >= 540 && p.y <= 650) {
      const score = Math.abs(p.y - 580);
      if (score < bestWestScore) {
        bestWestScore = score;
        westRim = p;
      }
    }
  }

  return {
    studentPitEdge: { x: eastRim.x + 38, y: eastRim.y + 4 },
    selinPitEdge: { x: westRim.x - 16, y: westRim.y + 58 },
    pitCenter: { x: Math.round((minX + maxX) / 2 + 86), y: Math.round(midY + 26) },
  };
}

export const GOBEKLI_PIT_GEOMETRY = computePitEdgePositions(GOBEKLI_WALKABLE_MASK.holes[0]);

/**
 * 1536×1024 Göbeklitepe arka planı üzerinde ölçülen durak ve etkileşim koordinatları
 */
export const GOBEKLI_COORDS = {
  /** Sol alttaki turkuaz VR varış halkasının merkezi (~%12.6 x, %84.8 y) */
  arrivalRing: { x: 194, y: 868 } as Position,
  /** Selin'in durakları (Selin yürümez; 300 ms solarak geçiş yapar) */
  selinStops: {
    intro: { x: 274, y: 832 } as Position,
    fox: { x: 248, y: 526 } as Position,
    table: { x: 1228, y: 524 } as Position,
    pit: GOBEKLI_PIT_GEOMETRY.selinPitEdge,
  } as Record<GobekliSelinStopId, Position>,
  /** Öğrencinin kazı sırasında çukur kenarında duracağı nokta (çukur çokgeninden hesaplanır) */
  studentPitEdge: GOBEKLI_PIT_GEOMETRY.studentPitEdge,
  /** Tilki kabartmalı dikilitaşın önündeki ahşap yol durağı (~%14.2 x, %54.5 y) */
  foxStop: {
    x: 218,
    y: 558,
    radius: 90,
    exitRadius: 94,
  },
  /** Sağdaki çalışma masasının önündeki ahşap yol durağı (~%83.9 x, %54.3 y) */
  tableStop: {
    x: 1288,
    y: 556,
    radius: 90,
    exitRadius: 94,
  },
} as const;

/** Sağdaki çalışma masası, tabure, elek, kova ve çizim tahtası engeli */
export const GOBEKLI_OBSTACLES: SceneObstacle[] = [
  {
    id: 'gobeklitepe-work-table',
    name: 'Arkeoloji çalışma masası',
    x: 1168,
    y: 294,
    width: 360,
    height: 218,
  },
];

/**
 * Sahne içi eğitim kazısı ayarları (eşik yüzdeleri, fırça boyutu ve kamera yakınlaşması tek yerden ayarlanır)
 */
export const GOBEKLI_EXCAVATION_CONFIG = {
  title: 'Eğitim kazısı',
  educationalNote: 'Bu taş, eğitim için hazırlanmış bir örnektir.',
  photoSavedNotice: 'Buluntunun yeri kaydedildi.',
  /** Ekran ölçeğinde referans fırça yarıçapı (px) */
  brushRadiusPx: 28,
  keyboardStepPx: 14,
  /** Taşın kenarının belirginleştiği silinme oranı (%) */
  edgeRevealPercent: 35,
  /** Tilki kabartmasının belirginleştiği silinme oranı (%) */
  foxRevealPercent: 60,
  /** Kazının tamamlandığı silinme oranı (%) */
  completePercent: 80,
  /** Çukur içine yakınlaşan kamera ayarları (1.5–1.7 ölçek, 500–700 ms geçiş) */
  cameraFocus: {
    x: GOBEKLI_PIT_GEOMETRY.pitCenter.x,
    y: GOBEKLI_PIT_GEOMETRY.pitCenter.y,
    zoomMultiplier: 1.56,
    durationMs: 600,
  },
  /** Çukur zemininde gömülü tilki kabartmalı taş alanı (sahne dünya koordinatı) */
  stoneBounds: {
    x: 610,
    y: 412,
    width: 344,
    height: 236,
  },
  /** İleride gerçek görseller eklendiğinde yalnızca bu yollar doldurulur */
  stoneAssetUrl: null as string | null,
  soilAssetUrl: null as string | null,
} as const;

/**
 * Onaylı Türkçe konuşma metinleri — değiştirilmeden birebir kullanılır.
 */
export const GOBEKLI_DIALOGUES = {
  intro: [
    "Şanlıurfa'daki Göbeklitepe'ye hoş geldin! Buranın en eski yapıları yaklaşık 12 bin yıllık.",
    'O dönemde insanlar avlanarak ve doğadan yiyecek toplayarak yaşıyordu. Burada birlikte büyük taş yapılar inşa ettiler.',
    'Gel, ahşap yoldan yürüyelim. Bakalım taşa işlenmiş tilkiyi görebilecek misin?',
  ],
  excavationIntro: 'Önce beni izle. Sonra toprağı fırçayla yavaşça süpür.',
  recordPrompt: 'Taşı kaldırmadan önce yerini kaydedelim.',
  closing: [
    'Burada yaşayan insanlar tilki gibi hayvanları taşlara işlemişti.',
    'Senin bulduğun eğitim örneği de bunu gösteriyor.',
  ],
} as const;

export type GobekliSelinSpeechId =
  | 'intro-0'
  | 'intro-1'
  | 'intro-2'
  | 'excavation-intro'
  | 'record-prompt'
  | 'closing-0'
  | 'closing-1';

export interface GobekliSelinSpeechEntry {
  readonly id: GobekliSelinSpeechId;
  /** Ekrandaki konuşma balonu ve seslendirme için tek kaynak onaylı metin */
  readonly text: string;
  /** Dosya adı kimlikle birebir eşleşir; içeriği birebir uyumlu kayıt yüklenene kadar null kalır */
  readonly expectedAudioFile: string;
  readonly audioSrc: string | null;
}

/**
 * Selin konuşma balonları ve seslendirme için tek kaynak tablo.
 * Her kayıt doğrudan `GOBEKLI_DIALOGUES` içindeki onaylı dizeyi referans alır ve
 * aynı metni birebir okuyan doğal Türkçe kadın sesi (.mp3) dosyasına bağlanır.
 */
export const GOBEKLI_SELIN_SPEECH_LINES: Record<GobekliSelinSpeechId, GobekliSelinSpeechEntry> = {
  'intro-0': {
    id: 'intro-0',
    text: GOBEKLI_DIALOGUES.intro[0],
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/intro-0.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/intro-0.mp3',
  },
  'intro-1': {
    id: 'intro-1',
    text: GOBEKLI_DIALOGUES.intro[1],
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/intro-1.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/intro-1.mp3',
  },
  'intro-2': {
    id: 'intro-2',
    text: GOBEKLI_DIALOGUES.intro[2],
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/intro-2.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/intro-2.mp3',
  },
  'excavation-intro': {
    id: 'excavation-intro',
    text: GOBEKLI_DIALOGUES.excavationIntro,
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/excavation-intro.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/excavation-intro.mp3',
  },
  'record-prompt': {
    id: 'record-prompt',
    text: GOBEKLI_DIALOGUES.recordPrompt,
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/record-prompt.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/record-prompt.mp3',
  },
  'closing-0': {
    id: 'closing-0',
    text: GOBEKLI_DIALOGUES.closing[0],
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/closing-0.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/closing-0.mp3',
  },
  'closing-1': {
    id: 'closing-1',
    text: GOBEKLI_DIALOGUES.closing[1],
    expectedAudioFile: '/assets/walkable/gobeklitepe-voice/closing-1.mp3',
    audioSrc: '/assets/walkable/gobeklitepe-voice/closing-1.mp3',
  },
};

export const GOBEKLI_UI_TEXT = {
  speakerSelin: 'Selin',
  continueButton: 'Devam',
  closeButton: 'Kapat',
  foxZonePrompt: 'Tilki kabartmasını incele',
  foxCloseUpTitle: 'Tilki kabartmalı dikilitaş',
  tableZonePrompt: 'Kazıya başla',
  tableZoneButtonLabel: 'Kazıya başla [E]',
  takePhotoButton: 'Fotoğrafını çek',
  replayButton: 'Yeniden keşfet',
  returnCampusButton: 'Kampüse dön',
  walkToFoxHint: 'Ahşap yoldan tilki kabartmalı dikilitaşa doğru yürü.',
  walkToTableHint: 'Şimdi çalışma masasına yürü.',
  brushHint: 'Çukurun içindeki toprağı fırçayla sürükleyerek temizle.',
  keyboardBrushFallback: 'Boşluk veya E ile hızlı temizle',
} as const;
