/** Ziraat mühendisinin sahnede yürüyüşü: bekleme noktalarına mevcut yol bulmayla gider. */
import {
  AGRICULTURAL_GARDEN,
  AGRICULTURAL_GUIDE,
  agriculturalSceneBase,
  type GuideSpot,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';
import { FEET_OFFSET } from '@/src/data/interactionPoints';
import type { AgriculturalStep } from './agriculturalFlow';
import { findPath, isPositionBlocked } from './engine/pathfinding';
import type { CharacterDirection, CharacterState, Position, WalkableSceneConfig } from './types';

export type GuideGoal = GuideSpot | 'student';

export interface Guide {
  x: number;
  y: number;
  direction: CharacterDirection;
  state: CharacterState;
  walkFrame: number;
  goal: GuideGoal | null;
  /** Gidilen nokta ve kalan rota. */
  target: Position | null;
  path: Position[];
}

const config: WalkableSceneConfig = { ...agriculturalSceneBase, interactiveZones: [] };

export function createGuide(): Guide {
  return { ...AGRICULTURAL_GARDEN.engineerSpawn, direction: 'down', state: 'idle', walkFrame: 0, goal: null, target: null, path: [] };
}

export const isFree = ({ x, y }: Position) =>
  !isPositionBlocked(x, y, config.obstacles, config.width, config.height, undefined, undefined, config.walkableMask);

const distance = (a: Position, b: Position) => Math.hypot(a.x - b.x, a.y - b.y);

export function guideGoal(step: AgriculturalStep, player: Position, current: GuideGoal | null): GuideGoal {
  if (step === 'recap' || step === 'question') return 'talk';
  if (step === 'goValve' || step === 'watering' || step === 'closeValve') return 'valve';
  if (step === 'measure') {
    const near = ([1, 2, 3] as ParcelId[]).find((id) => {
      const { measure } = AGRICULTURAL_GARDEN.parcels[id];
      return distance(player, { x: measure.x, y: measure.y - FEET_OFFSET }) <= AGRICULTURAL_GUIDE.noticeDistance;
    });
    if (near) return `wait${near}`;
    return current ?? 'student';
  }
  return 'student';
}

/** Duracağı yer mesafe kuralından biraz uzak seçilir; yoksa yol ızgarası hedefe ulaşamaz. */
const TARGET_GAP = AGRICULTURAL_GUIDE.clearance + 16;

/** Hedefin öğrenciye çok yakın olmayan, yürünebilir karşılığı. */
export function guideTarget(goal: GuideGoal, player: Position): Position {
  const base = goal === 'student' ? player : AGRICULTURAL_GARDEN.guideSpots[goal];
  const offsets = goal === 'student'
    ? [[-70, 0], [70, 0], [-66, 44], [66, 44], [0, 68], [0, -66]]
    : [[0, 0], [-64, 0], [64, 0], [0, 56], [-56, 44]];
  for (const [dx, dy] of offsets) {
    const point = { x: base.x + dx, y: base.y + dy };
    const apart = Math.max(Math.abs(point.x - player.x), Math.abs(point.y - player.y));
    if (isFree(point) && apart >= TARGET_GAP) return point;
  }
  return AGRICULTURAL_GARDEN.guideSpots.talk;
}

function plan(from: Position, to: Position, player: Position): Position[] {
  // Mühendisin çarpışma kutusuna göre, öğrencinin her yanında `clearance` kadar boşluk bırakan engel.
  const { clearance } = AGRICULTURAL_GUIDE;
  const student = {
    id: 'agri-student', name: 'Öğrenci',
    x: player.x - clearance + 9, y: player.y - clearance + 18, width: 2 * clearance - 18, height: 2 * clearance - 12,
  };
  const around = { ...config, obstacles: [...config.obstacles, student] };
  const direct = findPath(from, to, around);
  if (direct) return direct;
  // Öğrencinin dibinde duruyorsa önce bir adım uzaklaşır, sonra çevresinden dolaşır.
  const gap = distance(from, player) || 1;
  const aside = { x: from.x + ((from.x - player.x) / gap) * 24, y: from.y + ((from.y - player.y) / gap) * 24 };
  const rest = isFree(aside) ? findPath(aside, to, around) : null;
  if (rest) return [aside, ...rest];
  // Hedefe rota çıkmazsa yerinde kalmak yerine orta noktaya yürür.
  return findPath(from, to, config) ?? findPath(from, AGRICULTURAL_GARDEN.guideSpots.talk, config) ?? [];
}

function face(guide: Guide, dx: number, dy: number) {
  guide.direction = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'down' : 'up';
}

/** Mühendisi bir kare ilerletir (rehber nesnesi yerinde güncellenir). */
export function stepGuide(guide: Guide, goal: GuideGoal, player: Position, delta: number, speed: number) {
  const moved = goal === 'student' && guide.target !== null && distance(guide.target, player) > 110;
  const crowded = !guide.path.length && distance(guide, player) < AGRICULTURAL_GUIDE.clearance;
  if (goal !== guide.goal || moved || crowded) {
    guide.goal = goal;
    guide.target = guideTarget(goal, player);
    guide.path = plan(guide, guide.target, player);
  }

  const point = guide.path[0];
  if (!point) {
    guide.state = 'idle';
    guide.walkFrame = 0;
    face(guide, player.x - guide.x, player.y - guide.y);
    return;
  }

  const dx = point.x - guide.x;
  const dy = point.y - guide.y;
  const length = Math.hypot(dx, dy);
  const amount = length <= speed * delta ? 1 : (speed * delta) / length;
  const next = { x: guide.x + dx * amount, y: guide.y + dy * amount };
  const gap = distance(next, player);
  // Öğrencinin üstüne yürümez; yol kapanırsa çevresinden yeni rota arar.
  if (gap < AGRICULTURAL_GUIDE.clearance && gap < distance(guide, player)) {
    guide.state = 'idle';
    guide.walkFrame = 0;
    guide.path = plan(guide, guide.target ?? point, player);
    return;
  }

  guide.x = next.x;
  guide.y = next.y;
  if (amount === 1) guide.path.shift();
  face(guide, dx, dy);
  guide.state = 'walk';
  guide.walkFrame += delta * 5;
}
