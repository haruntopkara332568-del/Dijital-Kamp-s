
import type { BoundingBox, Position, SceneObstacle } from '@/src/features/walkable/types';

export type TravelClubLiftState =
  | { phase: 'standing' | 'seated' | 'raised' }
  | { phase: 'raising' | 'lowering'; startedAt: number };

const PHOTO_SCALE = 0.4;

function fromPhoto(x: number, y: number): Position {
  return { x: x * PHOTO_SCALE, y: y * PHOTO_SCALE };
}

function outline(points: readonly (readonly [number, number])[]): Position[] {
  return points.map(([x, y]) => fromPhoto(x, y));
}

function obstacle(id: string, name: string, polygon: readonly Position[]): SceneObstacle {
  const xs = polygon.map(({ x }) => x);
  const ys = polygon.map(({ y }) => y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { id, name, x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y, polygon };
}

function box(id: string, name: string, x: number, y: number, width: number, height: number): SceneObstacle {
  return { id, name, ...fromPhoto(x, y), width: width * PHOTO_SCALE, height: height * PHOTO_SCALE };
}

function ellipse(center: Position, radiusX: number, radiusY: number): Position[] {
  return Array.from({ length: 24 }, (_, i) => {
    const angle = i * Math.PI / 12;
    return { x: center.x + radiusX * Math.cos(angle), y: center.y + radiusY * Math.sin(angle) };
  });
}

const frame: BoundingBox = { ...fromPhoto(650, 283), width: 1350 * PHOTO_SCALE, height: 1509 * PHOTO_SCALE };

export const TRAVEL_CLUB = {
  image: '/assets/walkable/gezi-kesif-kulubu-alcak-masa.webp',
  photoWidth: 2400,
  photoHeight: 1792,
  width: 2400 * PHOTO_SCALE,
  height: 1792 * PHOTO_SCALE,
  cameraFrame: frame,
  spawn: fromPhoto(2010, 1640),
  tableZone: { ...fromPhoto(1740, 1690), radius: 28 },
  tableAction: fromPhoto(1430, 1270),
  lift: {
    base: fromPhoto(1965, 1588),
    scale: 1.18,
    baseRadiusX: 18,
    baseRadiusY: 6,
    approach: { ...fromPhoto(2080, 1580), radius: 28 },
    dismount: fromPhoto(2060, 1602),
    travel: 44,
    durationMs: 1500,
  },
  exits: [
    { id: 'production-room-exit', ...fromPhoto(525, 1736), radius: 36 },
    { id: 'production-room-exit-right', ...fromPhoto(1850, 1736), radius: 36 },
  ],
  feetOffset: 18,
  farFloorY: 1040 * PHOTO_SCALE,
  nearFloorY: 1765 * PHOTO_SCALE,
  tableGround: { center: fromPhoto(1184, 1573), radiusX: 558 * PHOTO_SCALE, radiusY: 133 * PHOTO_SCALE },
} as const;

// Saat yönünde, fotoğraftaki zemin düzlemi boyunca.
export const TRAVEL_CLUB_FLOOR = outline([
  [663, 1018], [1742, 1018], [2382, 1425], [2382, 1785], [18, 1785], [18, 1418],
]);

const { center, radiusX, radiusY } = TRAVEL_CLUB.tableGround;
const { lift } = TRAVEL_CLUB;

export const TRAVEL_CLUB_OBSTACLES: SceneObstacle[] = [
  box('travel-back-wall-left', 'Arka duvar', 0, 0, 965, 1021),
  box('travel-back-wall-right', 'Arka duvar', 1450, 0, 950, 1023),
  box('travel-rear-threshold', 'Arka kapı eşiği', 965, 990, 485, 61),
  box('travel-left-rocket', 'Roket maketi', 716, 946, 81, 94),
  box('travel-right-rocket', 'Roket maketi', 831, 951, 77, 95),
  obstacle('travel-left-cabinets', 'Sol sergi dolapları', outline([
    [0, 1050], [650, 1000], [678, 1045], [0, 1431],
  ])),
  obstacle('travel-right-cabinets', 'Sağ sergi dolapları', outline([
    [1745, 1000], [2400, 1060], [2400, 1430], [1729, 1045],
  ])),
  obstacle('travel-table-clearance', 'Rota masasının çevresi', ellipse(center, radiusX, radiusY)),
  obstacle('travel-table-base', 'Rota masası kaidesi', ellipse(fromPhoto(1184, 1777), 271 * PHOTO_SCALE, 150 * PHOTO_SCALE)),
  obstacle('travel-lift-footprint', 'Asansörlü koltuk', ellipse(lift.base, lift.baseRadiusX * lift.scale, lift.baseRadiusY * lift.scale)),
];
