import type { Position, SceneObstacle } from '@/src/features/walkable/types';

export const PRODUCTION_CENTER_TITLE = 'Keşif ve Üretim Merkezi';
export const PRODUCTION_CENTER_FRIEZE = 'Keşfet, Öğren, Üret, Paylaş';
export const PRODUCTION_ROOM_PENDING = 'Bu alan hazırlanıyor.';
export const PRODUCTION_TRAVEL_ROUTE = '/alan/gezi-ve-kesif';
export const PRODUCTION_TRAVEL_STATE = { fromProductionTravelRoom: true } as const;

export const PRODUCTION_CENTER = {
  width: 960,
  height: 940,
  floorY: 829,
  sideWallWidth: 74,
  hallSpawn: { x: 480, y: 881 },
  roomSpawn: { x: 480, y: 880 },
  courtyardReturn: { x: 700, y: 360 },
  courtyardExit: { x: 480, y: 911, radius: 24 },
  roomExit: { x: 480, y: 840, radius: 32 },
  travelMap: { x: 600, y: 840, radius: 32 },
} as const;

export const PRODUCTION_ROOMS = {
  production_travel: {
    name: 'Gezi ve Keşif Kulübü',
    sign: ['Gezi ve Keşif Kulübü'],
    x: 366,
    tilt: 0.045,
    motifX: 313,
    motif: 'map',
  },
  production_workshop: {
    name: 'Öğretmen Etkinlik Tasarım Atölyesi',
    sign: ['Öğretmen Etkinlik', 'Tasarım Atölyesi'],
    x: 480,
    tilt: 0,
    motifX: 537,
    motif: 'journal',
  },
  production_press: {
    name: 'Basın ve Yayın Kulübü',
    sign: ['Basın ve Yayın Kulübü'],
    x: 594,
    tilt: -0.045,
    motifX: 648,
    motif: 'press',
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
  return { x: PRODUCTION_ROOMS[scene].x, y: PRODUCTION_CENTER.hallSpawn.y };
}

const { width, height, floorY, sideWallWidth } = PRODUCTION_CENTER;

export const PRODUCTION_CENTER_OBSTACLES: readonly SceneObstacle[] = [
  { id: 'production-back-wall', name: 'Arka taş duvar', x: 0, y: 0, width, height: floorY },
  { id: 'production-left-wall', name: 'Sol taş duvar', x: 0, y: floorY, width: sideWallWidth, height: height - floorY },
  { id: 'production-right-wall', name: 'Sağ taş duvar', x: width - sideWallWidth, y: floorY, width: sideWallWidth, height: height - floorY },
];
