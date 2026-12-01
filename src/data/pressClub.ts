import type { Position, SceneObstacle } from '@/src/features/walkable/types';

const scale = 0.7;
const width = 1451 * scale;
const height = 1084 * scale;
const feetOffset = 18;
const rearFloorY = 709;

function photoPoint(x: number, y: number): Position {
  return { x: x * scale, y: y * scale };
}

function playerOnFloor(x: number, y: number): Position {
  const point = photoPoint(x, y);
  return { x: point.x, y: point.y - feetOffset };
}

export const PRESS_CLUB = {
  image: '/assets/walkable/basin-ve-yayin-kulubu.webp',
  width,
  height,
  cameraFrame: { x: 0, y: 0, width, height, fit: 'cover' },
  screenTitle: 'e-Dergi ve e-Gazete',
  screenMessage: 'İçerik hazırlanıyor.',
  spawn: playerOnFloor(620, 978),
  exit: { ...playerOnFloor(601, 1050), radius: 29 },
  feetOffset,
  rearFloorY: rearFloorY * scale,
} as const;

// Sol sınır basamakların dik yüzünü, arka sınır duvar ile cam bölümün eşiğini izler.
export const PRESS_CLUB_FLOOR = ([
  [690, rearFloorY], [810, rearFloorY], [810, 1082], [112, 1082], [112, 1047],
] as const).map(([x, y]) => photoPoint(x, y));

function tread(edge: readonly (readonly [number, number])[], surface: readonly (readonly [number, number])[]) {
  return {
    edge: edge.map(([x, y]) => playerOnFloor(x, y)),
    surface: surface.map(([x, y]) => photoPoint(x, y)),
  };
}

// Her kademede karşılıklı noktalar, sahnenin önünden arkasına aynı sırada gider.
export const PRESS_CLUB_STAIR_EDGE = ([
  [185, 1069], [332, 1069], [452, 1062], [520, 1023], [578, 934], [648, 832], [701, 747],
] as const).map(([x, y]) => playerOnFloor(x, y));

export const PRESS_CLUB_TREADS = [
  tread(
    [[194, 968], [354, 968], [423, 953], [483, 919], [544, 865], [602, 789], [655, 724]],
    [[177, 945], [638, 701], [672, 701], [672, 732], [561, 873], [500, 927], [440, 961], [371, 976], [177, 976]],
  ),
  tread(
    [[286, 856], [383, 854], [424, 839], [476, 799], [532, 745], [578, 716], [628, 694]],
    [[269, 833], [561, 693], [611, 671], [645, 671], [645, 702], [441, 847], [400, 862], [303, 864], [269, 864]],
  ),
  tread(
    [[347, 780], [401, 772], [438, 756], [474, 737], [515, 715], [553, 691], [595, 674]],
    [[330, 757], [536, 668], [578, 651], [612, 651], [612, 682], [455, 764], [418, 780], [364, 788], [330, 788]],
  ),
  tread(
    [[350, 762], [397, 739], [435, 720], [476, 707], [515, 687], [550, 672], [585, 666]],
    [[333, 739], [418, 697], [533, 649], [568, 643], [602, 643], [602, 674], [367, 770], [333, 770]],
  ),
];

export const PRESS_CLUB_SCREENS = [
  { id: 'press-club-display', name: 'Büyük yayın ekranı', ...playerOnFloor(320, 780), radius: 58 },
  { id: 'press-club-display-middle', name: 'Orta duvar ekranı', ...playerOnFloor(439, 727), radius: 46 },
  { id: 'press-club-display-inner', name: 'İç duvar ekranı', ...playerOnFloor(542, 684), radius: 47 },
  { id: 'press-club-display-rear', name: 'Arka duvar ekranı', ...playerOnFloor(744, 752), radius: 36 },
] as const;

export const PRESS_CLUB_OBSTACLES: SceneObstacle[] = [
  {
    id: 'press-club-rear-table',
    name: 'Arka okuma masası',
    ...photoPoint(793, rearFloorY),
    width: (810 - 793) * scale,
    height: (801 - rearFloorY) * scale,
  },
  {
    id: 'press-club-reading-table',
    name: 'Kavisli okuma masası',
    ...photoPoint(759, 787),
    width: (820 - 759) * scale,
    height: (1084 - 787) * scale,
    polygon: ([
      [797, 787], [820, 787], [820, 1084], [759, 1084],
      [759, 853], [766, 825], [781, 802],
    ] as const).map(([x, y]) => photoPoint(x, y)),
  },
];

export const PRESS_CLUB_FLOOR_OBSTACLES: SceneObstacle[] = [
  ...PRESS_CLUB_OBSTACLES,
  {
    id: 'press-club-stair-risers',
    name: 'Basamakların dik yüzü',
    ...photoPoint(0, 700),
    width: 690 * scale,
    height: 346 * scale,
    polygon: ([
      [0, 700], [690, 700], [690, 710], [678, 734], [626, 821], [556, 925], [505, 996], [470, 1024], [420, 1042], [375, 1046], [0, 1046],
    ] as const).map(([x, y]) => photoPoint(x, y)),
  },
];
