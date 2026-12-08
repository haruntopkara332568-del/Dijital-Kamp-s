/** "Toprak Nemi ve Sulama Kararı": metinler, basitleştirilmiş parsel modeli ve sahne ölçüleri. */
import { FEET_OFFSET } from '@/src/data/interactionPoints';
import type { CharacterDirection, InteractionRing, Position, SceneObstacle, WalkableSceneConfig } from '@/src/features/walkable/types';

export type ParcelId = 1 | 2 | 3;
export type MoistureZone = 'dry' | 'ok' | 'wet';

/** Gösterge bölgelerinin üst sınırları (%). Sayılar örnek değerdir. */
export const MOISTURE_LIMITS = { dry: 30, ok: 60 } as const;

export const AGRICULTURAL_PARCELS = [
  { id: 1, name: 'Parsel 1', moisture: 15 },
  { id: 2, name: 'Parsel 2', moisture: 45 },
  { id: 3, name: 'Parsel 3', moisture: 80 },
] as const satisfies readonly { id: ParcelId; name: string; moisture: number }[];

/** Sulanan parsel ve sulamadan sonra ölçülen örnek nem. */
export const WATERED_PARCEL: ParcelId = 1;
export const WATERED_MOISTURE = 45;
export const WATERING_MS = 4500;
export const PROBE_DROP_MS = 500;

export const MOISTURE_ZONES: Record<MoistureZone, { label: string }> = {
  dry: { label: 'Kuru' },
  ok: { label: 'Uygun' },
  wet: { label: 'Çok ıslak' },
};

export interface AgriculturalLine {
  /** public/assets/walkable/ziraat-voice/ altındaki ses dosyasının uzantısız adı. */
  file: string;
  text: string;
  /** Tarayıcı sesi sayılı ve ekli sözcükleri yanlış okumasın diye verilen yazılış. */
  say?: string;
}

const line = (file: string, text: string, say?: string): AgriculturalLine => ({ file, text, say });

export const AGRICULTURAL_LINES = {
  intro1: line('acilis-1', 'Merhaba, ben ziraat mühendisiyim. Seninle birlikte toprağın nemini ölçüp bitkilerin susayıp susamadığını bulma etkinliği yapacağız.'),
  intro2: line('acilis-2', 'Bu aletin adı toprak nem ölçer. Ucunu toprağa batırınca toprağın ne kadar ıslak olduğunu gösterir.'),
  intro3: line('acilis-3', 'Bir parselin yanına git ve ölçeri toprağa sen yerleştir.'),
  parcel1: line('parsel-1', "Parsel 1'de toprak kuru görünüyor. Yapraklar da biraz sarkmış. Bitkiler su bekliyor olabilir.",
    'Parsel birde toprak kuru görünüyor. Yapraklar da biraz sarkmış. Bitkiler su bekliyor olabilir.'),
  parcel2: line('parsel-2', "Parsel 2'de nem tam yerinde. Bitkiler rahat.", 'Parsel ikide nem tam yerinde. Bitkiler rahat.'),
  parcel3: line('parsel-3', "Parsel 3'te toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister.",
    'Parsel üçte toprak çok ıslak. Fazla su da köklere iyi gelmez; kökler de nefes almak ister.'),
  recapDry: line('tekrar-kuru', 'Kuru'),
  recapOk: line('tekrar-uygun', 'Uygun'),
  recapWet: line('tekrar-cok-islak', 'Çok ıslak'),
  question: line('soru', 'Sence hangi parselin şimdi suya ihtiyacı var?'),
  chosen1: line('secim-1', "Evet! Parsel 1'in toprağı kuru, sulama zamanı.", 'Evet! Parsel birin toprağı kuru, sulama zamanı.'),
  chosen2: line('secim-2', "Parsel 2'nin nemi daha uygundu. Şimdi su vermeyelim. Birlikte tekrar bakalım.",
    'Parsel ikinin nemi daha uygundu. Şimdi su vermeyelim. Birlikte tekrar bakalım.'),
  chosen3: line('secim-3', "Parsel 3'ün toprağı zaten çok ıslaktı. Şimdi su vermeyelim. Birlikte tekrar bakalım.",
    'Parsel üçün toprağı zaten çok ıslaktı. Şimdi su vermeyelim. Birlikte tekrar bakalım.'),
  goValve: line('vana-git', "Parsel 1'in kırmızı vanasını açalım. Vananın yanına git.", 'Parsel birin kırmızı vanasını açalım. Vananın yanına git.'),
  drip: line('damla-sulama', 'Damla sulama suyu tam köke götürür, boşa harcamaz. Biraz bekleyip yeniden ölçelim.'),
  nowGood: line('toprak-uygun', 'Şimdi toprak uygun. Bitkiler su içti! Vanayı kapatalım.'),
  closing: line('kapanis', 'Bugün toprağı ölçtük, bitkinin neye ihtiyacı olduğunu anladık ve suyu doğru yere verdik. Ziraat mühendisleri toprağı, suyu ve bitkiyi birlikte düşünür.'),
  job1: line('meslek-1', 'Toprağı inceler.'),
  job2: line('meslek-2', 'Ürün için en uygun zamanı seçer.'),
  job3: line('meslek-3', 'Sulama ve gübreyi planlar.'),
  job4: line('meslek-4', 'Çiftçilere öneri verir.'),
  valveInfo: line('vana-bilgi', 'Bu parselin suyu şimdilik yeterli.'),
} as const satisfies Record<string, AgriculturalLine>;

export type AgriculturalLineId = keyof typeof AGRICULTURAL_LINES;

export const AGRICULTURAL_VOICE_FOLDER = '/assets/walkable/ziraat-voice/';
export const AGRICULTURAL_VOICE_FORMATS = ['mp3', 'wav'] as const;

export const AGRICULTURAL_ENGINEER = {
  title: 'Ziraat Mühendisi · Toprak Nemi ve Sulama Kararı',
  transitionMessage: 'Deneme bahçesine gidiyorsun…',
  gardenName: 'Aksaray Deneme Bahçesi',
  speaker: 'Ziraat Mühendisi',
  next: 'Devam',
  listen: 'Dinle',
  recapTitle: 'Birlikte tekrar',
  answerLabel: 'Parsel seçenekleri',
  jobsTitle: 'Gerçek hayatta ziraat mühendisleri',
  retry: 'Tekrar ölç',
  exit: 'Kampüse dön',
  moisture: 'nem yüzde',
  measureName: (parcel: ParcelId) => `Parsel ${parcel} ölçüm noktası`,
  valveName: (parcel: ParcelId) => `Parsel ${parcel} vanası`,
  exitName: 'Çıkış kapısı',
  measureButton: 'Ölç [E]',
  openValve: 'Vanayı aç [E]',
  closeValve: 'Vanayı kapat [E]',
  valveButton: 'Vanaya bak [E]',
  exitButton: 'Kampüse dön [E]',
  ringLabels: { measure: 'Ölç', valve: 'Vana', exit: 'Çıkış' },
  waterFlowing: 'Su akıyor',
} as const;

// ---------------------------------------------------------------------------
// Sahne (960×640 mantıksal ölçü; ziraat-bahce.webp üzerinde işaretlendi)
// ---------------------------------------------------------------------------

const points = (...pairs: [number, number][]): Position[] => pairs.map(([x, y]) => ({ x, y }));
/** Öğrencinin ve mühendisin konumu, ayak noktasının FEET_OFFSET kadar üstüdür. */
const standing = (x: number, feetY: number): Position => ({ x, y: feetY - FEET_OFFSET });
const ring = (x: number, y: number, label: string): InteractionRing => ({ x, y, size: 'small', facing: 'up', label });

/** Yürünebilir zemin: çitin önü. Parsel yatakları delik olarak çıkarılır. */
const walkableOuter = points([14, 362], [92, 322], [250, 300], [430, 232], [640, 262], [800, 284], [950, 328], [950, 628], [14, 628]);
const beds = [
  points([222, 276], [228, 322], [330, 348], [532, 264], [532, 234], [436, 226]),
  points([386, 310], [388, 350], [538, 402], [710, 298], [710, 266], [620, 254]),
  points([620, 364], [620, 396], [834, 478], [942, 352], [942, 300], [804, 280]),
];
const signs: SceneObstacle[] = [
  { id: 'agri-sign-1', name: 'Parsel 1 levhası', x: 208, y: 322, width: 42, height: 17 },
  { id: 'agri-sign-2', name: 'Parsel 2 levhası', x: 376, y: 370, width: 56, height: 19 },
  { id: 'agri-sign-3', name: 'Parsel 3 levhası', x: 612, y: 440, width: 82, height: 20 },
];

export const AGRICULTURAL_GARDEN = {
  width: 960,
  height: 640,
  cameraFrame: { x: 70, y: 20, width: 830, height: 535 },
  playerSpawn: standing(196, 494),
  engineerSpawn: standing(188, 362),
  walkableMask: { outer: walkableOuter, holes: beds },
  obstacles: signs,
  parcels: {
    1: { measure: ring(342, 380, 'Ölç'), valve: ring(264, 370, 'Vana'), soil: { x: 318, y: 288 } },
    2: { measure: ring(552, 434, 'Ölç'), valve: ring(448, 416, 'Vana'), soil: { x: 508, y: 326 } },
    3: { measure: ring(834, 516, 'Ölç'), valve: ring(716, 492, 'Vana'), soil: { x: 778, y: 390 } },
  } satisfies Record<ParcelId, { measure: InteractionRing; valve: InteractionRing; soil: Position }>,
  exit: ring(130, 334, 'Çıkış'),
  /** Parsel 1 damla borusunun görseldeki izi (vanadan uca). */
  pipe: points([265, 334], [265, 297], [275, 285], [306, 275], [374, 260], [482, 235]),
  /** Mühendisin bekleme noktaları (konum, ayak değil). */
  guideSpots: {
    wait1: standing(296, 452),
    wait2: standing(628, 482),
    wait3: standing(766, 524),
    talk: standing(478, 520),
    valve: standing(180, 420),
  },
};

export type GuideSpot = keyof typeof AGRICULTURAL_GARDEN.guideSpots;

export const agriculturalSceneBase: Omit<WalkableSceneConfig, 'interactiveZones'> = {
  width: AGRICULTURAL_GARDEN.width,
  height: AGRICULTURAL_GARDEN.height,
  playerSpawn: AGRICULTURAL_GARDEN.playerSpawn,
  obstacles: AGRICULTURAL_GARDEN.obstacles,
  walkableMask: AGRICULTURAL_GARDEN.walkableMask,
  cameraFrame: AGRICULTURAL_GARDEN.cameraFrame,
  pathClearance: 4,
  ignoreInteractionKeyRepeat: true,
};

/** Mühendisin ölçeri tuttuğu elin atlas hücresindeki (140×180) yeri; satırda sütun 0–3. */
export const ENGINEER_HAND: Record<CharacterDirection, readonly (readonly [number, number])[]> = {
  down: [[47, 102], [45, 102], [45, 101], [45, 99]],
  up: [[95, 101], [95, 100], [95, 100], [95, 101]],
  right: [[94, 100], [102, 95], [97, 97], [97, 95]],
  left: [[72, 100], [86, 99], [81, 99], [77, 99]],
};

export const AGRICULTURAL_GUIDE = {
  speed: 90,
  reducedSpeedFactor: 1.5,
  /** Öğrencinin ayak noktasına en yakın duracağı uzaklık. */
  clearance: 48,
  /** Öğrenci bir ölçüm noktasına bu kadar yaklaşınca o parselin yanına yürür. */
  noticeDistance: 100,
};
