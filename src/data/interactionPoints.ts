/**
 * Zemindeki etkileşim halkalarının tek veri kaynağı.
 *
 * Kapılar: kapının ekseni (x), zemine bastığı çizgi (groundY) ve açıklık genişliği.
 * Halka konumu bunlardan hesaplanır. Diğer noktalar halkanın zemin merkeziyle tanımlanır.
 * Halkanın içi etkileşim alanıdır; `y` değerleri öğrencinin ayak hizasıdır.
 */
import { PRESS_CLUB } from '@/src/data/pressClub';
import { PRODUCTION_HALL, PRODUCTION_ROOMS, SALT_CRYSTAL_STAND } from '@/src/data/productionCenter';
import { SALT_CRYSTAL_TEXT } from '@/src/data/saltCrystal';
import { WORKSHOP_TITLE } from '@/src/data/workshop';
import type { BoundingBox, InteractionRing, InteractiveZone, Position, RingFacing, SceneObstacle } from '@/src/features/walkable/types';

// The bottom of the foot collision box is also the sprite's ground contact.
export const FEET_OFFSET = 18;

/** Yalnızca iki halka boyu vardır: kapı/çıkış için büyük, masa/durak/nesne için küçük. */
export const RING_SIZES = {
  large: { x: 35, y: 10 },
  small: { x: 24, y: 9 },
} as const;

/** Keşif Merkezi'nin yan kapıları referanstır: açıklık 84, kapı–halka mesafesi 30. */
export const DOOR_RING_RATIO = 30 / 84;

/** 'front': halka kapının önünde, şevron yukarı. 'back': kapı kamera tarafında, şevron aşağı. */
export function doorRing(
  x: number,
  groundY: number,
  width: number,
  side: 'front' | 'back',
  label?: string,
): InteractionRing {
  const direction = side === 'front' ? 1 : -1;
  return {
    x,
    y: groundY + direction * width * DOOR_RING_RATIO,
    size: 'large',
    facing: side === 'front' ? 'up' : 'down',
    label,
  };
}

function spot(x: number, y: number, facing: RingFacing = 'up'): InteractionRing {
  return { x, y, size: 'small', facing };
}

/** Öğrencinin durduğu mevcut yaklaşma noktasından küçük halka üretir. */
export function standRing(position: Position, facing: RingFacing = 'up'): InteractionRing {
  return spot(position.x, position.y + FEET_OFFSET, facing);
}

export function ringContains(ring: InteractionRing, position: Position): boolean {
  const radii = RING_SIZES[ring.size];
  return Math.hypot(
    (position.x - ring.x) / radii.x,
    (position.y + FEET_OFFSET - ring.y) / radii.y,
  ) <= 1;
}

/**
 * Etkileşim alanının görünen halkadan taşabileceği pay (px). Halka çizimi değişmez.
 * `front`: halkanın baktığı yön, yani hedefin (duvar, masa, kapı) olduğu taraf. Klavyeyle hedefe doğru
 * yürüyen öğrenci duvara çarpıp halkanın az dışında durabilir; tuş bırakma gecikmesi (~16 px) de aynı
 * yöne taşırır. `around`: diğer yönler. Üst sınır 12 px.
 */
export const ACTIVATION_REACH = { front: 12, around: 6 } as const;

/** Öğrenci etkileşim alanında mı: görünen halka artı `ACTIVATION_REACH` payı. Nesne üretmez (her kare çağrılır). */
export function ringActivates(ring: InteractionRing, position: Position): boolean {
  const radii = RING_SIZES[ring.size];
  const dx = position.x - ring.x;
  const dy = position.y + FEET_OFFSET - ring.y;
  const { front, around } = ACTIVATION_REACH;
  let rx = radii.x + around;
  let ry = radii.y + around;
  if (ring.facing === 'up' && dy < 0) ry = radii.y + front;
  else if (ring.facing === 'down' && dy > 0) ry = radii.y + front;
  else if (ring.facing === 'left' && dx < 0) rx = radii.x + front;
  else if (ring.facing === 'right' && dx > 0) rx = radii.x + front;
  return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1;
}

/**
 * Duvara yaslanma: halkanın baktığı yönde, halka kenarından en çok `reach` px ötede bir engel (duvar, masa,
 * bina) varsa ve öğrenci ona `probe` px kadar yaklaşmışsa etkileşim alanı sayılır. Klavyeyle hedefe doğru
 * yürüyüp engele çarpan öğrenci halkanın dışında kalmasın diye. Engel daha uzaksa (kapı ve çıkış halkaları
 * bilerek duvardan uzak durur) bu kural işlemez.
 */
export const WALL_BUMP = { reach: 28, probe: 8 } as const;

/** `isBlocked(x, y)`: öğrencinin o noktada engele çarpıp çarpmadığı. Yalnız halkanın yakınında çağrılır. */
export function ringActivatesAgainstWall(
  ring: InteractionRing,
  position: Position,
  isBlocked: (x: number, y: number) => boolean,
): boolean {
  const radii = RING_SIZES[ring.size];
  const dx = position.x - ring.x;
  const dy = position.y + FEET_OFFSET - ring.y;
  const horizontal = ring.facing === 'left' || ring.facing === 'right';
  const sign = ring.facing === 'down' || ring.facing === 'right' ? 1 : -1;
  const along = (horizontal ? dx : dy) * sign;
  const across = horizontal ? dy : dx;
  const radiusAlong = horizontal ? radii.x : radii.y;
  const radiusAcross = horizontal ? radii.y : radii.x;
  if (along <= 0 || along > radiusAlong + WALL_BUMP.reach) return false;
  if (Math.abs(across) > radiusAcross + ACTIVATION_REACH.around) return false;
  return isBlocked(
    position.x + (horizontal ? sign * WALL_BUMP.probe : 0),
    position.y + (horizontal ? 0 : sign * WALL_BUMP.probe),
  );
}

/** Halkalı bir etkileşim bölgesinin geometrisi: halkanın ve `ACTIVATION_REACH` payının içinde etkinleşir. */
export function ringZone(ring: InteractionRing): Pick<
  InteractiveZone,
  'ring' | 'x' | 'y' | 'radius' | 'exitRadius' | 'distanceTo'
> {
  return {
    ring,
    x: ring.x,
    y: ring.y - FEET_OFFSET,
    radius: 0,
    exitRadius: 0,
    distanceTo: (position) => (ringActivates(ring, position) ? 0 : Infinity),
  };
}

/** Kapı ve çıkış bölgeleri yalnız E tuşuyla çalışır. */
export function doorZone(ring: InteractionRing) {
  return { ...ringZone(ring), interactionKey: 'e' as const };
}

// ---------------------------------------------------------------------------
// Avlu
// ---------------------------------------------------------------------------

const DOOR_SIDE_TOLERANCE = 7;
/**
 * "Gir" balonu kapı açıklığının en çok bu kadar yanında da çıkar (px). Halka kapıdan geniş olduğu için
 * bina önünden yan yana geçen öğrenciye balon çıkmasın diye etkileşim kapı genişliğiyle sınırlanır.
 */
export const DOOR_ACTIVATION_SIDE = 12;
const DOOR_AREA_DEPTH = 34;
const DOOR_TAP_MARGIN = 10;

/**
 * `clearance`: bina engeli yüzünden öğrencinin ayağının inebileceği en yakın hiza.
 * `building`: binanın görünen gövdesi; saydam kenarlar dışarıda kalır.
 */
function courtyardDoor(x: number, thresholdY: number, width: number, clearance: number, building: readonly BoundingBox[]) {
  const ring = doorRing(x, thresholdY, width, 'front');
  return {
    x,
    thresholdY,
    width,
    ring,
    building,
    approach: { x, y: Math.max(ring.y, clearance) - FEET_OFFSET },
    returnPosition: { x, y: thresholdY + DOOR_AREA_DEPTH + DOOR_TAP_MARGIN + 6 - FEET_OFFSET },
  };
}

/**
 * Kızıl Minareli Cami'nin avludaki yeri: sol üst köşe, gövde ölçüsü ve kare görselin kenarı.
 * Cami, sağ giriş ağacının tacı kapı önünü örtmesin diye eski yerinden (y = 560) 60 birim
 * geriye, yukarı alındı. Çizim, çarpışma alanı, kapı, halka ve yol ucu hep bu değerden türer.
 */
export const COURTYARD_MOSQUE = { x: 910, y: 500, width: 190, height: 140, imageSize: 280 } as const;

/** Cami görselinin sol üst köşesi (çizici ve kapı ölçüleri için ortak). */
export const COURTYARD_MOSQUE_IMAGE = {
  x: COURTYARD_MOSQUE.x + (COURTYARD_MOSQUE.width - COURTYARD_MOSQUE.imageSize) / 2,
  y: COURTYARD_MOSQUE.y + COURTYARD_MOSQUE.height - COURTYARD_MOSQUE.imageSize + 12,
} as const;

export const COURTYARD_DOORS = {
  // Canvas building bounds and the door/landing measurements in the original images.
  english: courtyardDoor(836 + 268 * (510 / 858), 40 + 292 * (924 / 934), 268 * (109 / 858), 334, [
    { x: 870, y: 70, width: 216, height: 260 },
  ]),
  discovery: courtyardDoor(148 + 284 * (583 / 930), 100 + 232 * (725 / 761), 284 * (76 / 930), 334, [
    { x: 186, y: 104, width: 228, height: 218 },
  ]),
  library: courtyardDoor(562 + 276 * (295 / 962), 2 + 280 * (885 / 976), 276 * (83 / 962), 268, [
    { x: 594, y: 27, width: 206, height: 230 },
  ]),
  observatory: courtyardDoor(203 + 224 * (674 / 1122), 432 + 280 * (1364 / 1402), 224 * (150 / 1122), 714, [
    { x: 232, y: 446, width: 168, height: 257 },
  ]),
  mosque: courtyardDoor(
    COURTYARD_MOSQUE_IMAGE.x + COURTYARD_MOSQUE.imageSize * (488 / 1254),
    COURTYARD_MOSQUE_IMAGE.y + COURTYARD_MOSQUE.imageSize * (1195 / 1254),
    COURTYARD_MOSQUE.imageSize * (147 / 1254),
    COURTYARD_MOSQUE.y + COURTYARD_MOSQUE.height + 14,
    [
      // Gövde ve minare
      { x: COURTYARD_MOSQUE.x - 30, y: COURTYARD_MOSQUE.y - 28, width: 250, height: 168 },
      { x: COURTYARD_MOSQUE.x + 128, y: COURTYARD_MOSQUE.y - 120, width: 50, height: 92 },
    ],
  ),
} as const;

type CourtyardDoor = ReturnType<typeof courtyardDoor>;

const boxContains = (box: BoundingBox, x: number, y: number) =>
  x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;

/** `sign`: binayı gösteren yön tabelası. Halka, kapı, bina ve tabela aynı kapıya yürütür. */
export function courtyardDoorZone(door: CourtyardDoor, sign?: BoundingBox) {
  const tapBoxes = sign ? [...door.building, sign] : door.building;
  const halfWidth = door.width / 2 + DOOR_SIDE_TOLERANCE;
  return {
    ...doorZone(door.ring),
    walkTarget: door.approach,
    // Yalnız kapının önünde etkinleşir; yanından geçerken (duvara sürtünse bile) balon çıkmaz.
    canInteractAt: (position: Position) => Math.abs(position.x - door.x) <= door.width / 2 + DOOR_ACTIVATION_SIDE,
    // Halkaya, kapıya, basamağa, binaya ya da tabelasına dokunmak karakteri halkaya yürütür.
    tapArea: (position: Position) => {
      const feetY = position.y + FEET_OFFSET;
      return ringContains(door.ring, position) || (
        Math.abs(position.x - door.x) <= halfWidth &&
        feetY >= door.thresholdY &&
        feetY <= door.thresholdY + DOOR_AREA_DEPTH + DOOR_TAP_MARGIN
      ) || tapBoxes.some((box) => boxContains(box, position.x, feetY));
    },
  };
}

// Preserve the existing preload range and its normalized distance scale.
export function courtyardDoorPreloadDistance(door: CourtyardDoor, position: Position): number {
  const feetY = position.y + FEET_OFFSET;
  if (feetY < door.thresholdY) return Infinity;
  const halfDepth = door.width / 2;
  const centerY = door.thresholdY + halfDepth;
  return Math.max(Math.abs(position.x - door.x) / (door.width * 0.60), Math.abs(feetY - centerY) / halfDepth);
}

export const COURTYARD_POINTS = {
  fountain: spot(700, 574),
  exitGate: doorRing(700, 860, 130, 'back'),
};

/** Taç kapıdan giren öğrencinin yeri. Çıkış halkasının dışındadır: ilk görülen öneri "Kampüsten Çık" olmaz. */
export const COURTYARD_GATE_ARRIVAL: Position = { x: 700, y: 730 };

// ---------------------------------------------------------------------------
// İç mekânlar
// ---------------------------------------------------------------------------

export const CLASSROOM_EXIT_FRAME = { width: 98, height: 35 } as const;

/** İngilizce sınıfının engelleri: ön duvar, kürsü, kitaplık ve dört öğrenme masası (D-032: WalkableCampusView.tsx'ten taşındı). */
export const CLASSROOM_OBSTACLES: SceneObstacle[] = [
  { id: 'north-wall', name: 'Ön Duvar', x: 0, y: 0, width: 960, height: 130 },
  { id: 'podium', name: 'Öğretmen Kürsüsü', x: 670, y: 160, width: 100, height: 50 },
  { id: 'bookshelf', name: 'Kitaplık', x: 40, y: 150, width: 60, height: 85 },
  { id: 'desk-1', name: 'Keşfet Masası', x: 190, y: 260, width: 150, height: 55 },
  { id: 'desk-2', name: 'Öğren Masası', x: 590, y: 260, width: 150, height: 55 },
  { id: 'desk-3', name: 'Üret Masası', x: 190, y: 390, width: 150, height: 55 },
  { id: 'desk-4', name: 'Paylaş Masası', x: 590, y: 390, width: 150, height: 55 },
];

export const CLASSROOM_POINTS = {
  gradeBoard: spot(270, 160),
  smartBoard: spot(480, 160),
  tableKesfet: spot(265, 342),
  tableOgren: spot(665, 342),
  tableUret: spot(265, 472),
  tablePaylas: spot(665, 472),
  exit: doorRing(480, 640 - CLASSROOM_EXIT_FRAME.height, CLASSROOM_EXIT_FRAME.width, 'back'),
};

/** Masaların çalışma sırası; kapalı masa öğrenciyi sırası gelen ilk masaya götürür. */
export const CLASSROOM_DESKS = [
  { stage: 'kesfet', name: 'Keşfet Masası', zoneId: 'table-kesfet' },
  { stage: 'ogren', name: 'Öğren Masası', zoneId: 'table-ogren' },
  { stage: 'uret', name: 'Üret Masası', zoneId: 'table-uret' },
  { stage: 'paylas', name: 'Paylaş Masası', zoneId: 'table-paylas' },
] as const;

// Glass hall thresholds follow the original photo and its scene scale.
const HALL_DOOR_SCALE = PRODUCTION_HALL.width / 2400;
const HALL_SIDE_THRESHOLD_Y = 1564 * HALL_DOOR_SCALE;

// Keşif salonu halkaların referansıdır: halka ve zemin yazısı konumları aynen korunur.
// Bu yüzden orta kapı ve çıkış için gerçek açıklık yerine referans mesafeyi veren genişlik kullanılır.
export const HALL_DOORS = {
  production_travel: doorRing(
    PRODUCTION_ROOMS.production_travel.entrance.x, HALL_SIDE_THRESHOLD_Y,
    210 * HALL_DOOR_SCALE, 'front', PRODUCTION_ROOMS.production_travel.name,
  ),
  production_workshop: doorRing(
    PRODUCTION_ROOMS.production_workshop.entrance.x, PRODUCTION_HALL.rearFloorY,
    210 * HALL_DOOR_SCALE, 'front', WORKSHOP_TITLE,
  ),
  production_press: doorRing(
    PRODUCTION_ROOMS.production_press.entrance.x, HALL_SIDE_THRESHOLD_Y,
    210 * HALL_DOOR_SCALE, 'front', PRODUCTION_ROOMS.production_press.name,
  ),
  exit: doorRing(
    PRODUCTION_HALL.courtyardExit.x, PRODUCTION_HALL.courtyardExit.y + FEET_OFFSET, 70, 'back',
  ),
};

/** Salondaki tuz kristali kaidesinin önündeki nokta. */
export const SALT_CRYSTAL_POINT: InteractionRing = {
  ...standRing(SALT_CRYSTAL_STAND.approach), label: SALT_CRYSTAL_TEXT.title,
};

/** Basamaktaki ekranın altında halkanın oturabildiği nokta. */
export const PRESS_DISPLAY_POINT = spot(242, 546);

export const PRESS_EXIT = doorRing(PRESS_CLUB.exit.x, PRESS_CLUB.height - 1.4, 52, 'back');

/** Kulüp odalarının ekran altındaki çıkış kapıları. */
export function liftRoomExitRing(roomHeight: number, exit: { x: number; openingWidth: number }) {
  return doorRing(exit.x, roomHeight - 2.8, exit.openingWidth, 'back');
}

export const MOSQUE_DOOR_RINGS = {
  hall: doorRing(730, 166, 86, 'front'),
  campus: doorRing(577, 832, 90, 'back'),
  courtyard: doorRing(585.6, 801, 92, 'back'),
};

export const OBSERVATORY_POINTS = {
  exit: doorRing(375, 576, 56, 'back'),
  earthSunMoon: spot(178, 440, 'left'),
  solarSystem: spot(278, 402, 'up'),
  starsConstellations: spot(746, 402, 'up'),
  galaxiesSpace: spot(846, 440, 'right'),
};

export const DISCOVERY_CLASSROOM_EXIT = doorRing(480, 604, 104, 'back');

export const CLINIC_EXITS = {
  vet: doorRing(480, 640, 56, 'back'),
  doctor: doorRing(480, 640, 56, 'back'),
};

export const MOON_POINTS = {
  rock: spot(850, 452, 'right'),
  lander: spot(356, 410),
};

export const FIREFIGHTER_POINTS = {
  leader: spot(868, 456),
  /** Öğrenci binadan uzaktaki açık zemine, toplanma alanına yürür; 112'yi orada arar. */
  assembly: { ...spot(196, 560), label: 'Toplanma alanı' } as InteractionRing,
};

export const GOBEKLI_POINTS = {
  fox: spot(218, 576),
  table: spot(1288, 574),
};

export const SULTANHANI_POINTS = {
  // Taç kapı: x 596–654, zemin çizgisi 592.
  squarePortal: doorRing(625, 592, 58, 'front'),
  squareReturn: doorRing(625, 932, 56, 'back'),
  innerExit: doorRing(512, 585, 56, 'back'),
};
