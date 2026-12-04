import type { Position, SceneObstacle } from '@/src/features/walkable/types';
import type { StudentCharacterId } from './studentCharacters';
import { CAMPUS_BUILDING_NAMES } from './brandConfig';

export const MOSQUE_TEXT = {
  enter: 'Camiye Gir',
  courtyard: 'Cami Avlusu',
  hall: 'Harim',
  toHall: 'Harime Gir',
  toCourtyard: 'Avluya Dön',
  toCampus: 'Kampüse Dön',
  entering: 'Camiye giriliyor…',
  enteringHall: 'Harime geçiliyor…',
  returningToCourtyard: 'Cami avlusuna dönülüyor…',
  returningToCampus: 'Kampüse dönülüyor…',
  stopMarkers: 'Parlayan halkalar etkinlik yerleridir.',
  soundOn: 'Ses: Açık',
  soundOff: 'Ses: Kapalı',
  soundControl: 'Cami sesleri',
} as const;

export type MosqueScene = 'cami_avlusu' | 'harim';
export type MosqueStopIcon = 'gate' | 'drop' | 'columns' | 'ear' | 'compass' | 'speech' | 'book' | 'light' | 'tile' | 'pen' | 'sound';

const FEET_OFFSET = 18;
type PhotoPoint = readonly [x: number, y: number];

function photoPoint(scale: number, [x, y]: PhotoPoint): Position {
  return { x: x * scale, y: y * scale };
}

function walkPoint(scale: number, source: PhotoPoint): Position {
  const { x, y } = photoPoint(scale, source);
  return { x, y: y - FEET_OFFSET };
}

function obstacle(
  scale: number, id: string, name: string, bounds: readonly [number, number, number, number],
  outline?: readonly PhotoPoint[],
): SceneObstacle {
  const [x, y, width, height] = bounds;
  return {
    id, name, ...photoPoint(scale, [x, y]), width: width * scale, height: height * scale,
    polygon: outline?.map((point) => photoPoint(scale, point)),
  };
}

function defineRoom(
  scene: MosqueScene, name: string, file: string, size: PhotoPoint, scale: number,
  floor: readonly PhotoPoint[], spawn: PhotoPoint,
) {
  const [width, height] = size.map((length) => length * scale);
  return {
    scene, name, image: '/assets/walkable/cami/' + file, scale, width, height, feetOffset: FEET_OFFSET,
    floor: floor.map((point) => photoPoint(scale, point)),
    spawn: walkPoint(scale, spawn),
    cameraFrame: { x: 0, y: 0, width, height, fit: 'cover' } as const,
  };
}

const courtyard = defineRoom(
  'cami_avlusu', MOSQUE_TEXT.courtyard, 'avlu.webp', [1452, 1083], 0.8,
  [[146, 292], [465, 228], [1382, 228], [1451, 324], [1451, 1083], [34, 1083], [34, 788]],
  [718, 823],
);
const hall = defineRoom(
  'harim', MOSQUE_TEXT.hall, 'harim.webp', [2400, 1792], 0.48,
  [[340, 1100], [960, 1087], [2000, 1087], [2155, 1100], [2220, 1785], [204, 1785]],
  [1220, 1500],
);

// Source-photo coordinates refer to the stone paving and the bases of the objects.
const courtyardObstacles = [
  obstacle(courtyard.scale, 'cami-revak-1', 'Revak sütunu', [146, 573, 75, 92]),
  obstacle(courtyard.scale, 'cami-revak-2', 'Revak sütunu', [218, 508, 69, 60]),
  obstacle(courtyard.scale, 'cami-revak-3', 'Revak sütunu', [287, 438, 65, 49]),
  obstacle(courtyard.scale, 'cami-revak-4', 'Revak sütunu', [340, 384, 58, 40]),
  obstacle(courtyard.scale, 'cami-revak-5', 'Revak sütunu', [389, 333, 52, 37]),
  obstacle(courtyard.scale, 'cami-revak-6', 'Revak sütunu', [424, 289, 51, 37]),
  obstacle(courtyard.scale, 'cami-minare', 'Minare kaidesi', [0, 643, 203, 200]),
  obstacle(courtyard.scale, 'cami-sadirvan', 'Şadırvan', [749, 411, 303, 84],
    [[752, 433], [808, 411], [996, 411], [1046, 435], [1052, 460], [1018, 482], [973, 495], [835, 495], [749, 468]]),
  obstacle(courtyard.scale, 'cami-sol-duvar', 'Sol avlu duvarı', [0, 811, 462, 229]),
  obstacle(courtyard.scale, 'cami-sol-kapi-ayagi', 'Taç kapının sol ayağı', [462, 988, 190, 52]),
  obstacle(courtyard.scale, 'cami-sag-kapi-ayagi', 'Taç kapının sağ ayağı', [789, 988, 195, 52]),
  obstacle(courtyard.scale, 'cami-sag-duvar', 'Sağ avlu duvarı', [984, 717, 469, 323]),
];

const hallObstacles = [
  obstacle(hall.scale, 'harim-sol-sutun', 'Sol sütun', [564, 1004, 130, 111]),
  obstacle(hall.scale, 'harim-ic-sol-sutun', 'Sol iç sütun', [786, 1013, 85, 80]),
  obstacle(hall.scale, 'harim-sag-sutun', 'Sağ sütun', [1824, 1013, 149, 94]),
  obstacle(hall.scale, 'harim-ic-sag-sutun', 'Sağ iç sütun', [2036, 1014, 122, 101]),
  obstacle(hall.scale, 'harim-on-sol-sutun', 'Girişteki sol sütun', [0, 1310, 371, 252]),
  obstacle(hall.scale, 'harim-on-sag-sutun', 'Girişteki sağ sütun', [2123, 1310, 277, 246]),
  obstacle(hall.scale, 'harim-minber', 'Minber', [1587, 1027, 245, 84]),
  obstacle(hall.scale, 'harim-kursu', 'Vaaz kürsüsü', [684, 1020, 158, 94]),
];

export const MOSQUE_ROOMS = {
  cami_avlusu: { ...courtyard, obstacles: courtyardObstacles },
  harim: {
    ...hall,
    obstacles: hallObstacles,
    // Keep the dome opening in frame when approaching the middle of the prayer hall.
    cameraFrame: { ...hall.cameraFrame, coverAnchorY: 0.91 },
  },
};

export function isMosqueScene(scene: string): scene is MosqueScene {
  return scene === 'cami_avlusu' || scene === 'harim';
}

function approach(room: typeof courtyard, point: PhotoPoint, radius: number, exitRadius: number) {
  return { ...walkPoint(room.scale, point), radius, exitRadius };
}

function stop(
  id: number, name: string, room: typeof courtyard,
  object: PhotoPoint, location: PhotoPoint, icon: MosqueStopIcon, radius = 25, exitRadius = 32,
  secondLocation?: PhotoPoint,
) {
  return {
    id: 'cami-durak-' + id, name, scene: room.scene, icon, object: photoPoint(room.scale, object),
    approach: approach(room, location, radius, exitRadius),
    secondApproach: secondLocation && approach(room, secondLocation, radius, exitRadius),
    buttonLabel: name,
  };
}

export const MOSQUE_STOPS = [
  stop(1, 'Eşik ve taç kapı', courtyard, [719, 760], [718, 896], 'gate'),
  stop(2, 'Şadırvan', courtyard, [901, 401], [1082, 444], 'drop', 32, 40, [720, 444]),
  stop(3, 'Revak', courtyard, [317, 429], [325, 521], 'columns'),
  stop(4, 'Sessizlik ve dinleme', hall, [612, 1430], [612, 1430], 'ear'),
  stop(5, 'Mihrap', hall, [1254, 850], [1254, 1156], 'compass'),
  stop(6, 'Minber', hall, [1703, 914], [1710, 1166], 'speech'),
  stop(7, 'Vaaz kürsüsü', hall, [758, 970], [758, 1169], 'book'),
  stop(8, 'Mihrap önü kubbesi', hall, [1240, 52], [1240, 1280], 'light', 23, 29),
  stop(9, 'Çini panolar', hall, [444, 814], [451, 1186], 'tile'),
  stop(10, 'Kitabe ve hat', courtyard, [1171, 854], [1171, 1071], 'pen', 29, 36),
  stop(11, 'Minare', courtyard, [104, 757], [237, 737], 'sound', 29, 36),
];

export const MOSQUE_STOP_POINTS = MOSQUE_STOPS.flatMap((stop) => {
  const primary = { ...stop, stopId: stop.id };
  return stop.secondApproach
    ? [primary, { ...primary, id: stop.id + '-left', approach: stop.secondApproach }]
    : [primary];
});

export const MOSQUE_DOORS = {
  campus: approach(courtyard, [718, 1015], 38, 46),
  hall: approach(courtyard, [910, 257], 40, 48),
  courtyard: approach(hall, [1220, 1600], 46, 55),
};

export const MOSQUE_HALL_RETURN = walkPoint(courtyard.scale, [910, 322]);

// The three activities use the approach points already defined for the courtyard stops.
export const MOSQUE_ACTIVITY_TEXT = {
  close: 'Kapat',
  reflection: 'Ne yaptın, neden?',
  threshold: {
    title: 'Eşikte dur',
    invitation: 'Bir an dur. İçeri girerken çevrendekilere nasıl saygı gösterirsin?',
    guestNote: 'Bu mekânı seven ve burada ibadet eden insanlar var; biz de misafiriz.',
    choices: ['Sesimi alçaltırım', 'Selam veririm'],
    next: 'İçeride ne duyacağız?',
  },
  fountain: {
    title: 'Suyu fark et',
    closeTap: 'Musluğu kapat',
    closeLeftTap: 'Sol musluğu kapat',
    closeRightTap: 'Sağ musluğu kapat',
    restart: 'Tekrar izle',
    counter: 'boşa damlayan damlalar',
    stopped: 'Su durdu.',
  },
  arcade: {
    title: 'Sütunların ritmini bul',
    invitation: 'Şerit boyunca sütunlara yaklaş ya da işaretlerine dokun.',
    column: 'Sütun',
    counted: 'sayıldı',
    rhythm: 'Sütunlar yan yana bir ritim oluşturuyor.',
  },
} as const;

export type MosqueActivity = 'threshold' | 'fountain' | 'arcade';

const mosqueActivitiesByStop: Partial<Record<string, MosqueActivity>> = {
  'cami-durak-1': 'threshold',
  'cami-durak-2': 'fountain',
  'cami-durak-3': 'arcade',
};
const stopIdByPoint = new Map(MOSQUE_STOP_POINTS.map(({ id, stopId }) => [id, stopId]));

export function getMosqueActivity(pointId: string): MosqueActivity | undefined {
  return mosqueActivitiesByStop[stopIdByPoint.get(pointId) ?? pointId];
}

export const MOSQUE_DROP_INTERVAL_MS = 580;
export const MOSQUE_TAPS = ([
  { id: 'tap-left', spout: [850, 323], surface: [846, 353], side: -1, label: MOSQUE_ACTIVITY_TEXT.fountain.closeLeftTap },
  { id: 'tap-right', spout: [954, 323], surface: [958, 353], side: 1, label: MOSQUE_ACTIVITY_TEXT.fountain.closeRightTap },
] as const).map(({ spout, surface, ...tap }) => ({
  ...tap, spout: photoPoint(courtyard.scale, spout), surface: photoPoint(courtyard.scale, surface),
}));

export const MOSQUE_ARCADE_COLUMNS = ([
  { id: 'cami-revak-2', object: [252, 552], approach: [290, 603] },
  { id: 'cami-revak-3', object: [320, 473], approach: [325, 521] },
  { id: 'cami-revak-4', object: [369, 408], approach: [412, 455] },
] as const).map(({ id, object, approach: location }) => ({
  id,
  object: photoPoint(courtyard.scale, object),
  approach: walkPoint(courtyard.scale, location),
}));

export const MOSQUE_ARCADE_STRIP = ([
  [266, 597], [307, 509], [404, 432], [444, 449], [353, 540], [303, 627],
] as const).map((point) => photoPoint(courtyard.scale, point));

export const MOSQUE_PANEL_TEXT = {
  leave: 'Ayrıl',
  illustrative: 'Temsilî gösterim',
  listen: {
    title: 'Bir dakika dinle',
    instruction: 'Bir dakika boyunca çevrende duyduklarına dikkat et.',
    start: 'Başla',
    timer: 'Kalan süre',
    invitation: 'Birkaç adım sonra neler duyduğuna yeniden kulak ver.',
  },
  compass: {
    title: 'Yönü bul',
    instruction: 'Oku güneye çevir.',
    dial: 'Pusula. K: Kuzey, G: Güney, D: Doğu, B: Batı.',
    letters: ['K', 'D', 'G', 'B'],
    headings: ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'],
    headingStatus: 'Okun yönü',
    left: 'Sola çevir',
    right: 'Sağa çevir',
    check: 'Yönü dene',
    hint: 'Pusuladaki G harfine bakıp tekrar dene.',
    question: 'Neden güneye döndük?',
    answers: [
      { id: 'mihrab', label: "Namaz kılanlar Kâbe'ye doğru yöneldiği için; mihrap bu yönü gösterir." },
      { id: 'weather', label: 'Güney her zaman daha sıcak olduğu için.' },
      { id: 'sunset', label: 'Güneş orada battığı için.' },
    ],
    answerHint: 'Mihrabın ne işe yaradığını düşün.',
    explanation: "Camilerde mihrap, namaz kılanların yöneldiği Kâbe yönünü gösterir. Türkiye'den bakınca bu yön yaklaşık güneydir.",
    goal: 'Hedefim',
    goals: [
      'Bugün dikkatle dinleyeceğim.',
      'Bir işi bitirene kadar ona odaklanacağım.',
      'Bir şey öğrenirken acele etmeyeceğim.',
    ],
    visit: "Kâbe'ye git",
    comingSoon: 'Yakında',
  },
  minbar: {
    title: 'Söz hakkını paylaş',
    first: 'Önce kim konuşsun?',
    next: 'Sırada kim konuşsun?',
    speaking: 'Konuşuyor',
    timer: 'Kalan konuşma süresi',
    handoff: 'Süreyi devret',
    closing: 'Herkes sırasıyla söz aldı ve birbirini dinledi.',
  },
  lectern: {
    title: 'Dinlediğin hikâyeden bir cümle seç',
    instruction: 'Hikâyeyi dinle. Sonra aklında kalan bir cümleyi seç.',
    previous: 'Önceki',
    next: 'Sonraki',
    question: 'Aklında hangi cümle kaldı?',
    selected: 'Aklımda kalan cümle',
  },
  tile: {
    title: 'Deseni tamamla',
    board: 'Çini deseni',
    directions: 'Eksik karoyu seç. İşaretini çevresindeki karolarla aynı yöne çevir.',
    place: 'Parçayı yerleştir',
    rotate: 'Döndür',
    piece: 'Parça',
    turns: 'Çeyrek dönüş',
    retry: 'Parçayı ve yönünü karşılaştırıp yeniden dene.',
    done: 'Desen tamamlandı. Panoya bak.',
  },
  inscription: {
    title: 'Kendi cümleni oluştur',
    detail: 'Taş panonun yakın görünümü',
    notice: 'Bu panodaki yazı süs amaçlıdır; gerçek bir kitabenin okuması değildir.',
    question: 'Bu mekândan neyi hatırlamak istersin?',
    privacy: 'Adını, okulunu veya kişisel bilgi yazma',
    show: 'Cümlemi göster',
    personal: 'Benim cümlem',
  },
  minaret: {
    title: 'Ses nasıl ulaşır?',
    instruction: 'Yakın ve uzak noktalarda aynı sesi dinle.',
    near: 'Yakın · Minare kaidesi',
    far: 'Uzak · Taç kapı tarafı',
    listen: 'Sesi dinle',
    meter: 'Sesin ulaşma düzeyi',
    muted: 'Ses kapalı. Gösterge sesin ne kadar ulaşacağını gösterir.',
    unavailable: 'Ses bu cihazda çalınamadı. Göstergeyi izleyebilirsin.',
    choose: 'Uzak noktaya hangi mesajı gönderirsin?',
    clear: 'Taç kapıda buluşalım.',
    winding: 'Hani en başta içeri girdiğimiz bir yer vardı ya, belki biraz sonra yine oraya doğru gideriz.',
    send: 'Gönder',
    delivery: 'Mesajın belirginliği',
    clearer: 'Kısa mesaj uzakta daha belirgin ulaştı.',
    weaker: 'Uzun mesaj uzakta daha silik ulaştı.',
  },
  light: {
    title: 'Işığın izini sür',
    prediction: 'Gölge hangi ışıkta daha uzun olur?',
    high: 'Daha yüksek ışık',
    low: 'Daha alçak ışık',
    explore: 'Işığı değiştir, taşın gölgesine bak.',
    measure: 'Gölge ölçü şeridi',
    division: 'bölme',
  },
} as const;

export type MosquePanelActivity = keyof Omit<typeof MOSQUE_PANEL_TEXT, 'leave' | 'illustrative'>;
export type MosqueLightPosition = 'high' | 'low';
export type MosqueHallVisual =
  | { kind: 'compass'; heading: number }
  | { kind: 'light'; position: MosqueLightPosition };

const panelActivitiesByStop: Partial<Record<string, MosquePanelActivity>> = {
  'cami-durak-4': 'listen',
  'cami-durak-5': 'compass',
  'cami-durak-6': 'minbar',
  'cami-durak-7': 'lectern',
  'cami-durak-8': 'light',
  'cami-durak-9': 'tile',
  'cami-durak-10': 'inscription',
  'cami-durak-11': 'minaret',
};

export function getMosquePanelActivity(stopId: string): MosquePanelActivity | undefined {
  return panelActivitiesByStop[stopId];
}

export const MOSQUE_LISTEN_DURATION_MS = 60_000;

// Scene angles are clockwise from the top of the canvas. The far wall is south.
export const MOSQUE_COMPASS = {
  sceneNorthAngle: 180,
  mihrabWallAngle: 0,
  tolerance: 20,
  step: 15,
};

export const MOSQUE_HALL_LIGHT = {
  stone: photoPoint(hall.scale, [1246, 1167]),
  stoneHeight: 24,
  divisionLength: 12,
  positions: {
    high: { opening: photoPoint(hall.scale, [1227, 50]), spot: photoPoint(hall.scale, [1198, 1110]), elevation: 54 },
    low: { opening: photoPoint(hall.scale, [1297, 37]), spot: photoPoint(hall.scale, [1375, 1120]), elevation: 26 },
  },
};

export function mosqueShadowDivisions(position: MosqueLightPosition) {
  const { elevation } = MOSQUE_HALL_LIGHT.positions[position];
  const run = MOSQUE_HALL_LIGHT.stoneHeight / Math.tan(elevation * Math.PI / 180);
  return Math.round(run / MOSQUE_HALL_LIGHT.divisionLength);
}

export const MOSQUE_MINBAR_TURN_MS = 30_000;

export const MOSQUE_MINBAR_SPEAKERS = [
  { characterId: 'ece', line: 'Bir arkadaşım konuşurken onu dinlerim. Bitirince ben de fikrimi söylerim.', pitch: 1.18, rate: 0.93 },
  { characterId: 'deniz', line: 'Bir fikri anlamak için sonuna kadar dinlerim. Sonra merak ettiğim şeyi sorarım.', pitch: 1.03, rate: 0.86 },
  { characterId: 'mert', line: 'Herkese aynı süre verilince hepimiz bir şey söyleyebiliriz.', pitch: 0.88, rate: 0.97 },
] as const satisfies readonly { characterId: StudentCharacterId; line: string; pitch: number; rate: number }[];

export const MOSQUE_LECTERN_STORY = [
  'Bir taş ustası, çırağına küçük keskisini emanet etti.',
  'Çırak, keskiyi kullanmadan önce ustasının eline dikkatle baktı.',
  'Sonra bir taş parçasına küçük bir yaprak çizdi.',
  'İşi bitince keskinin üzerindeki tozu yumuşak bir bezle sildi.',
  'Keskiyi aldığı yere geri bıraktı.',
  'Ustası ertesi sabah aletini yerinde buldu.',
] as const;

export const MOSQUE_NARRATION_TEXT = {
  control: 'Sesli anlatım',
  on: 'Sesli anlatım: Açık',
  off: 'Sesli anlatım: Kapalı',
  listen: 'Dinle',
  slow: 'Yavaş',
  normal: 'Normal',
  pause: 'Duraklat',
  resume: 'Sürdür',
  replay: 'Yeniden dinle',
  welcome: {
    cami_avlusu: [
      CAMPUS_BUILDING_NAMES.missions + "'nin avlusuna hoş geldin.",
      'Acele etmeden gezebilirsin.',
      MOSQUE_TEXT.stopMarkers,
    ],
    harim: [
      'Harime girdin.',
      'Burada sesini alçaltmak güzel olur.',
      'Halkalara yaklaşınca etkinlikler açılır.',
    ],
  },
} as const;

const courtyardText = MOSQUE_ACTIVITY_TEXT;
const panelText = MOSQUE_PANEL_TEXT;

export const MOSQUE_NARRATION_LINES = {
  threshold: [courtyardText.threshold.title, courtyardText.threshold.invitation, courtyardText.threshold.guestNote],
  fountain: [courtyardText.fountain.title, courtyardText.fountain.closeTap],
  arcade: [courtyardText.arcade.title, courtyardText.arcade.invitation],
  listen: [panelText.listen.title, panelText.listen.instruction],
  compass: [panelText.compass.title, panelText.compass.instruction],
  minbar: [panelText.minbar.title, panelText.minbar.first],
  lectern: [panelText.lectern.title, panelText.lectern.instruction],
  light: [panelText.light.title, panelText.light.prediction, panelText.light.explore],
  tile: [panelText.tile.title, panelText.tile.directions],
  inscription: [panelText.inscription.notice, panelText.inscription.question, panelText.inscription.privacy],
  minaret: [panelText.minaret.title, panelText.minaret.instruction],
} as const satisfies Record<MosqueActivity | MosquePanelActivity, readonly string[]>;


export const MOSQUE_TILE = {
  correctPiece: 'star',
  quarterTurns: 1,
  // Corners of the blue tile field inside the carved frame, in clockwise order.
  corners: ([[353, 558], [517, 635], [513, 973], [349, 947]] as const)
    .map((point) => photoPoint(hall.scale, point)),
} as const;

export const MOSQUE_INSCRIPTION = {
  image: courtyard.image,
  width: 1452,
  height: 1083,
  crop: { x: 991, y: 744, width: 357, height: 213 },
  maxLength: 80,
};

export const MOSQUE_MINARET = {
  source: photoPoint(courtyard.scale, [104, 757]),
  points: {
    near: photoPoint(courtyard.scale, [237, 737]),
    far: photoPoint(courtyard.scale, [718, 950]),
  },
  falloffDistance: 245,
  messages: {
    clear: { clarity: 0.98 },
    winding: { clarity: 0.45 },
  },
} as const;

export type MosqueListeningPoint = keyof typeof MOSQUE_MINARET.points;
export type MosqueMinaretMessage = keyof typeof MOSQUE_MINARET.messages;

export function mosqueSoundStrength(point: MosqueListeningPoint) {
  const { source, points, falloffDistance } = MOSQUE_MINARET;
  const distance = Math.hypot(points[point].x - source.x, points[point].y - source.y);
  return 1 / (1 + (distance / falloffDistance) ** 2);
}
