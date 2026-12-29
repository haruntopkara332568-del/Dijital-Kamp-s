import type { Position, SceneObstacle } from '@/src/features/walkable/types';
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';

export const PRODUCTION_CENTER_TITLE = CAMPUS_BUILDING_NAMES.library;
export const PRODUCTION_CENTER_FRIEZE = 'Keşfet, Öğren, Üret, Paylaş';
export const PRODUCTION_TRAVEL_ROUTE = '/alan/gezi-ve-kesif';
export const ROTA_AKSARAY_URL = 'https://rota.haruntopkara.com/';
/** Rota Aksaray'ın açılıp açılmadığını anlamak için denenen görseller; ikisi de o sitenin `public/` klasöründedir. */
export const ROTA_AKSARAY_FRAME = {
  url: ROTA_AKSARAY_URL,
  probeImages: ['/meb/logoyazisiz.png', '/images/aksaray-bilim-merkezi.jpg'],
} as const;
export const PRODUCTION_TRAVEL_STATE = { fromProductionTravelRoom: true } as const;

export const PRODUCTION_CENTER = {
  width: 960,
  height: 940,
  floorY: 829,
  sideWallWidth: 74,
  roomSpawn: { x: 480, y: 880 },
  courtyardReturn: { x: 700, y: 360 },
  roomExit: { x: 480, y: 840, radius: 32 },
} as const;

// Salonun zemin ve kapı noktaları 2400 × 1792 referans fotoğrafına göre tanımlanır.
const HALL_PHOTO_SCALE = 0.4;
const HALL_WIDTH = 2400 * HALL_PHOTO_SCALE;
const HALL_HEIGHT = 1792 * HALL_PHOTO_SCALE;
const HALL_REAR_FLOOR_Y = 1418;
const HALL_FEET_OFFSET = 18;

function hallPoint(x: number, y: number): Position {
  return { x: x * HALL_PHOTO_SCALE, y: y * HALL_PHOTO_SCALE };
}

function hallWalkPosition(photoX: number, photoFeetY: number): Position {
  const feet = hallPoint(photoX, photoFeetY);
  return { x: feet.x, y: feet.y - HALL_FEET_OFFSET };
}

export const PRODUCTION_HALL = {
  image: '/assets/walkable/kesif-ve-uretim-merkezi-salon.webp',
  width: HALL_WIDTH,
  height: HALL_HEIGHT,
  // Geniş ekranlarda yan siyah boşluk kalmasın diye kadraj tüm ekranı kaplar.
  cameraFrame: { x: 0, y: 0, width: HALL_WIDTH, height: HALL_HEIGHT, fit: 'cover', coverAnchorY: 0.65 },
  feetOffset: HALL_FEET_OFFSET,
  rearFloorY: HALL_REAR_FLOOR_Y * HALL_PHOTO_SCALE,
  // Başlangıç noktası çıkış halkasının ve atölye kapısının etkileşim alanları dışındadır.
  spawn: hallWalkPosition(1200, 1605),
  courtyardExit: { ...hallWalkPosition(1200, 1763), radius: 24 },
} as const;

export const PRODUCTION_HALL_FLOOR: readonly Position[] = ([
  [890, HALL_REAR_FLOOR_Y], [1510, HALL_REAR_FLOOR_Y], [2290, 1561],
  [2290, 1788], [110, 1788], [110, 1561],
] as const).map(([x, y]) => hallPoint(x, y));

/** Salonda, sol kemer ayağının önündeki tuz kristali kaidesi. `baseY`: kaidenin zemine bastığı çizgi. */
export const SALT_CRYSTAL_STAND = {
  x: 324,
  baseY: 622,
  width: 38,
  height: 50,
  crystalSize: 22,
  approach: { x: 324, y: 628 },
} as const;

export const PRODUCTION_HALL_OBSTACLES: SceneObstacle[] = [
  { id: 'production-hall-left-pier', name: 'Sol kemer ayağı', ...hallPoint(738, 1390), width: 145 * HALL_PHOTO_SCALE, height: 77 * HALL_PHOTO_SCALE },
  {
    id: 'salt-crystal-stand', name: 'Tuz kristali kaidesi',
    x: SALT_CRYSTAL_STAND.x - SALT_CRYSTAL_STAND.width / 2, y: SALT_CRYSTAL_STAND.baseY - 10,
    width: SALT_CRYSTAL_STAND.width, height: 14,
  },
  { id: 'production-hall-right-pier', name: 'Sağ kemer ayağı', ...hallPoint(1517, 1390), width: 145 * HALL_PHOTO_SCALE, height: 77 * HALL_PHOTO_SCALE },
];

export const PRODUCTION_ROOMS = {
  production_travel: {
    name: 'Gezi ve Keşif Kulübü',
    entrance: { ...hallWalkPosition(263, 1582), radius: 30 },
    returnPosition: hallWalkPosition(556, 1622),
    returnDirection: 'right',
  },
  production_workshop: {
    name: 'Tasarım Atölyesi',
    entrance: { ...hallWalkPosition(1200, 1457), radius: 27 },
    returnPosition: hallWalkPosition(1200, 1605),
    returnDirection: 'down',
  },
  production_press: {
    name: 'Basın ve Yayın Kulübü',
    entrance: { ...hallWalkPosition(2137, 1582), radius: 30 },
    returnPosition: hallWalkPosition(1844, 1622),
    returnDirection: 'left',
  },
} as const;

export type ProductionRoomScene = keyof typeof PRODUCTION_ROOMS;
export type ProductionCenterScene = 'production_center' | ProductionRoomScene;

export const PRODUCTION_ROOM_SCENES = Object.keys(PRODUCTION_ROOMS) as ProductionRoomScene[];

export function isProductionCenterScene(scene: string): scene is ProductionCenterScene {
  return scene === 'production_center' || Object.prototype.hasOwnProperty.call(PRODUCTION_ROOMS, scene);
}

export function isProductionTravelState(state: unknown): boolean {
  return typeof state === 'object' && state !== null &&
    'fromProductionTravelRoom' in state && state.fromProductionTravelRoom === true;
}

export function productionDoorReturn(scene: ProductionRoomScene): Position {
  return PRODUCTION_ROOMS[scene].returnPosition;
}

const { width, height, floorY, sideWallWidth } = PRODUCTION_CENTER;

export const PRODUCTION_CENTER_OBSTACLES: readonly SceneObstacle[] = [
  { id: 'production-back-wall', name: 'Arka taş duvar', x: 0, y: 0, width, height: floorY },
  { id: 'production-left-wall', name: 'Sol taş duvar', x: 0, y: floorY, width: sideWallWidth, height: height - floorY },
  { id: 'production-right-wall', name: 'Sağ taş duvar', x: width - sideWallWidth, y: floorY, width: sideWallWidth, height: height - floorY },
];
