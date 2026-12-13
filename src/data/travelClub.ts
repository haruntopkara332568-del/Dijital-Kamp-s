import type { Position, SceneObstacle } from '@/src/features/walkable/types';

// Gezi ve Keşif Kulübü odası: iki asansörlü gezi masası (Geziyi Planla, Gezi Yap).
// Fotoğraf dosyasının adı eskiden kalma (tasarim-atolyesi-referans), içerik Gezi odasıdır.

const scale = 0.4;
const width = 2400 * scale;
const height = 1792 * scale;
const feetOffset = 18;
const rearFloorY = 1200;

function photoPoint(x: number, y: number): Position {
  return { x: x * scale, y: y * scale };
}

function floorPosition(x: number, y: number): Position {
  const point = photoPoint(x, y);
  return { ...point, y: point.y - feetOffset };
}

function obstacle(id: string, name: string, outline: readonly (readonly [number, number])[]): SceneObstacle {
  const polygon = outline.map(([x, y]) => photoPoint(x, y));
  const x = Math.min(...polygon.map((point) => point.x));
  const y = Math.min(...polygon.map((point) => point.y));
  return {
    id, name, x, y, polygon,
    width: Math.max(...polygon.map((point) => point.x)) - x,
    height: Math.max(...polygon.map((point) => point.y)) - y,
  };
}

export const TRAVEL_CLUB = {
  image: '/assets/walkable/tasarim-atolyesi-referans.webp',
  width,
  height,
  feetOffset,
  rearFloorY: rearFloorY * scale,
  cameraFrame: { x: 0, y: 0, width, height, fit: 'cover' },
  spawn: floorPosition(1200, 1650),
  exit: { ...floorPosition(1200, 1755), radius: 27 },
} as const;

// Yalnızca masaların önündeki ve yanlarındaki taş zemin ile giriş halısı.
export const TRAVEL_CLUB_FLOOR: readonly Position[] = ([
  [111, 1450], [145, 1200], [2250, 1200], [2280, 1520], [2220, 1785], [130, 1785],
] as const).map(([x, y]) => photoPoint(x, y));

export const TRAVEL_CLUB_OBSTACLES: SceneObstacle[] = [
  obstacle('travel-left-table-base', 'Sol gezi masası', [[465, 1190], [985, 1190], [1028, 1240], [1016, 1414], [587, 1544], [521, 1518]]),
  obstacle('travel-right-table-base', 'Sağ gezi masası', [[1310, 1190], [1945, 1190], [1992, 1272], [1912, 1570], [1843, 1618], [1314, 1439]]),
  obstacle('travel-central-pier', 'Orta sütun ve kaidesi', [[1069, 1308], [1100, 1180], [1290, 1180], [1331, 1300], [1278, 1354], [1103, 1336]]),
  obstacle('travel-left-pier', 'Sol giriş sütunu', [[0, 1210], [95, 1210], [128, 1550], [129, 1703], [0, 1740]]),
  obstacle('travel-right-pier', 'Sağ giriş sütunu', [[2210, 1792], [2219, 1603], [2265, 1170], [2400, 1170], [2400, 1792]]),
  obstacle('travel-kiosk', 'Arka sol kiosk', [[72, 1000], [173, 1000], [173, 1220], [72, 1235]]),
];

export const TRAVEL_CLUB_TABLES = [
  {
    id: 'travel-left-table',
    name: 'Sol gezi masası',
    ...floorPosition(770, 1553),
    radius: 36,
    surface: ([[498, 1178], [621, 1142], [852, 1121], [905, 1127], [996, 1194],
      [927, 1212], [762, 1232], [588, 1271], [545, 1242]] as const).map(([x, y]) => photoPoint(x, y)),
    light: photoPoint(744, 1190),
    boardAnchor: photoPoint(770, 1240),
    display: [
      photoPoint(489, 737), photoPoint(862, 762),
      photoPoint(862, 1036), photoPoint(489, 1062),
    ] as const,
  },
  {
    id: 'travel-right-table',
    name: 'Sağ gezi masası',
    ...floorPosition(1650, 1611),
    radius: 36,
    surface: ([[1334, 1228], [1425, 1165], [1480, 1152], [1635, 1158], [1880, 1204],
      [1963, 1240], [1934, 1292], [1844, 1356], [1710, 1324], [1445, 1268]] as const).map(([x, y]) => photoPoint(x, y)),
    light: photoPoint(1658, 1233),
    boardAnchor: photoPoint(1658, 1315),
    display: [
      photoPoint(1467, 673), photoPoint(1960, 604),
      photoPoint(1960, 1124), photoPoint(1467, 1076),
    ] as const,
  },
] as const;

export type TravelClubTable = (typeof TRAVEL_CLUB_TABLES)[number];
