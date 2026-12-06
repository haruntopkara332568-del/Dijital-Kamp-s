import { TRAVEL_CLUB, TRAVEL_CLUB_FLOOR, TRAVEL_CLUB_OBSTACLES } from './travelClub';
import { WORKSHOP, WORKSHOP_FLOOR, WORKSHOP_OBSTACLES, WORKSHOP_TABLES } from './workshop';
import type { BoundingBox, Position, SceneObstacle, WalkableSceneConfig } from '@/src/features/walkable/types';

export type RoomLiftState =
  | { phase: 'standing' }
  | { phase: 'seated'; tableId: string }
  | { phase: 'raised'; tableId: string }
  | { phase: 'raising' | 'lowering'; tableId: string; startedAt: number };

type Zone = Position & { radius: number; exitRadius?: number };

export interface LiftRoomTable {
  id: string;
  name: string;
  actionAnchor: Position;
  labelAnchor?: Position;
  travel?: { mode: 'planla' | 'yap'; floorHint: Zone };
  surface?: readonly Position[];
  light?: Position;
  lift: {
    base: Position;
    scale: number;
    baseRadiusX: number;
    baseRadiusY: number;
    approach: Zone;
    dismount: Position;
    travel: number;
    durationMs: number;
    direction: 'up' | 'left';
  };
}

export interface LiftRoom {
  scene: 'production_travel' | 'production_workshop';
  tableAction: 'route' | 'activities';
  image: string;
  backdrop: string;
  fullBleed: boolean;
  width: number;
  height: number;
  spawn: Position;
  cameraFrame: NonNullable<WalkableSceneConfig['cameraFrame']>;
  floor: readonly Position[];
  obstacles: SceneObstacle[];
  exits: readonly { id: string; x: number; openingWidth: number; interactionDepth?: number }[];
  tables: readonly LiftRoomTable[];
  feetOffset: number;
  floorDepth: { farY: number; nearY: number; minScale: number; scaleRange: number };
  floorHint?: Zone;
  foreground?: {
    path: string;
    crop: BoundingBox;
    sourceSize: { width: number; height: number };
    ground: { center: Position; radiusX: number; radiusY: number };
  };
}

const TABLE_OUTLINE = [
  'M 552 1287',
  'C 551 1240 601 1198 677 1160',
  'C 801 1103 982 1086 1171 1085',
  'C 1382 1082 1581 1103 1705 1156',
  'C 1779 1186 1815 1234 1816 1282',
  'C 1819 1304 1813 1326 1804 1340',
  'C 1794 1359 1775 1376 1752 1390',
  'C 1730 1407 1700 1420 1673 1430',
  'C 1629 1449 1582 1463 1532 1470',
  'C 1478 1482 1432 1487 1386 1492',
  'L 1385 1585',
  'C 1418 1598 1436 1611 1444 1630',
  'C 1462 1654 1469 1673 1467 1688',
  'C 1466 1712 1453 1737 1446 1750',
  'C 1432 1768 1403 1787 1399 1792',
  'H 970',
  'C 954 1779 932 1762 925 1750',
  'C 913 1728 903 1708 906 1688',
  'C 904 1666 911 1646 922 1630',
  'C 935 1609 960 1593 986 1585',
  'L 986 1492',
  'C 939 1488 892 1479 842 1470',
  'C 811 1464 785 1458 762 1450',
  'C 737 1443 716 1436 701 1430',
  'C 669 1419 642 1407 618 1390',
  'C 597 1376 578 1358 566 1340',
  'C 554 1321 550 1306 552 1287 Z',
].join(' ');

const travelTables = WORKSHOP_TABLES.map((table, index): LiftRoomTable => {
  // Source photo coordinates. The floor points sit clear of the front supports.
  const placement = index === 0
    ? { id: 'travel-table-left', name: 'Geziyi Planla', mode: 'planla', x: 780, groundY: 1590, topY: 1240, dismount: { x: 365, y: 647 } } as const
    : { id: 'travel-table-right', name: 'Gezi Yap', mode: 'yap', x: 1660, groundY: 1655, topY: 1318, dismount: { x: 608, y: 665 } } as const;
  const scale = WORKSHOP.width / 2400;
  const base = { x: placement.x * scale, y: placement.groundY * scale };
  const { baseRadiusX, baseRadiusY, scale: chairScale, durationMs } = TRAVEL_CLUB.lift;
  const approach = { x: base.x, y: base.y + 28 - WORKSHOP.feetOffset, radius: 28 };
  // At rest the existing chair seat is 27 local pixels above the base.
  const travel = Math.round((base.y - placement.topY * scale) / chairScale - 27);

  return {
    id: placement.id,
    name: placement.name,
    actionAnchor: table.boardAnchor,
    travel: { mode: placement.mode, floorHint: { x: table.x, y: table.y, radius: table.radius } },
    light: table.light,
    surface: table.surface,
    lift: {
      base, baseRadiusX, baseRadiusY, scale: chairScale, durationMs, travel,
      approach, dismount: placement.dismount,
      direction: 'up',
    },
  };
});

function liftFootprint({ id, lift }: LiftRoomTable): SceneObstacle {
  const { base, baseRadiusX, baseRadiusY, scale } = lift;
  const radiusX = baseRadiusX * scale;
  const radiusY = baseRadiusY * scale;
  return {
    id: id + '-lift-footprint',
    name: 'Asansörlü koltuk',
    x: base.x - radiusX, y: base.y - radiusY, width: 2 * radiusX, height: 2 * radiusY,
    polygon: Array.from({ length: 24 }, (_, index) => {
      const angle = index * Math.PI / 12;
      return { x: base.x + Math.cos(angle) * radiusX, y: base.y + Math.sin(angle) * radiusY };
    }),
  };
}

export const LIFT_ROOMS: Record<LiftRoom['scene'], LiftRoom> = {
  production_travel: {
    scene: 'production_travel',
    tableAction: 'route',
    image: WORKSHOP.image,
    backdrop: '#30251d',
    fullBleed: true,
    width: WORKSHOP.width,
    height: WORKSHOP.height,
    spawn: { x: 480, y: 602 },
    cameraFrame: WORKSHOP.cameraFrame,
    floor: WORKSHOP_FLOOR,
    obstacles: [...WORKSHOP_OBSTACLES, ...travelTables.map(liftFootprint)],
    exits: [{ id: 'production-room-exit', x: WORKSHOP.exit.x, openingWidth: 76 }],
    tables: travelTables,
    feetOffset: WORKSHOP.feetOffset,
    floorDepth: { farY: WORKSHOP.rearFloorY, nearY: WORKSHOP.height, minScale: 0.68, scaleRange: 0.3 },
  },
  production_workshop: {
    scene: 'production_workshop',
    tableAction: 'activities',
    image: TRAVEL_CLUB.image,
    backdrop: '#332e30',
    fullBleed: true,
    width: TRAVEL_CLUB.width,
    height: TRAVEL_CLUB.height,
    spawn: { x: 847, y: 607 },
    // Yan boşluk kalmasın diye kadraj tüm ekranı kaplar.
    cameraFrame: { x: 0, y: 0, width: TRAVEL_CLUB.width, height: TRAVEL_CLUB.height, fit: 'cover' },
    floor: TRAVEL_CLUB_FLOOR,
    obstacles: TRAVEL_CLUB_OBSTACLES,
    exits: TRAVEL_CLUB.exits.map(({ id, x }) => ({
      id,
      openingWidth: 64,
      ...(id === 'production-room-exit-right' ? { x: x + 22, interactionDepth: 26 } : { x }),
    })),
    tables: [{
      id: 'production-travel-lift',
      name: 'Etkinlik Masası',
      actionAnchor: TRAVEL_CLUB.tableAction,
      // Above the tabletop foreground mask, to the right of the hologram.
      labelAnchor: { x: 636, y: 413 },
      lift: {
        ...TRAVEL_CLUB.lift,
        approach: { x: 806, y: 580, radius: TRAVEL_CLUB.lift.approach.radius },
        dismount: { x: 842, y: 623 },
        direction: 'left',
      },
    }],
    floorHint: TRAVEL_CLUB.tableZone,
    feetOffset: TRAVEL_CLUB.feetOffset,
    floorDepth: { farY: TRAVEL_CLUB.farFloorY, nearY: TRAVEL_CLUB.nearFloorY, minScale: 0.57, scaleRange: 0.38 },
    foreground: {
      path: TABLE_OUTLINE,
      crop: { x: 545, y: 1080, width: 1279, height: TRAVEL_CLUB.photoHeight - 1080 },
      sourceSize: { width: TRAVEL_CLUB.photoWidth, height: TRAVEL_CLUB.photoHeight },
      ground: TRAVEL_CLUB.tableGround,
    },
  },
};

export function getLiftRoom(scene: string): LiftRoom | undefined {
  if (scene === 'production_travel' || scene === 'production_workshop') return LIFT_ROOMS[scene];
}
