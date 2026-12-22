import type { Position, SceneObstacle, WalkableSceneConfig } from '../types';

export interface HitboxConfig {
  width: number;
  height: number;
  offsetY: number;
}

export const DEFAULT_HITBOX: HitboxConfig = {
  width: 18,
  height: 12,
  offsetY: 6,
};

// Saat yönündeki dışbükey çokgenlerde kenarların iç tarafı pozitif çapraz çarpıma sahiptir.
function polygonEdgeDistance(
  from: Position,
  to: Position,
  left: number,
  right: number,
  top: number,
  bottom: number,
  nearest: boolean,
): number {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const x = (dy > 0) === nearest ? right : left;
  const y = (dx > 0) === nearest ? top : bottom;
  return dx * (y - from.y) - dy * (x - from.x);
}

export interface WalkablePolygonMask {
  outer: readonly Position[];
  holes?: readonly (readonly Position[])[];
}

/** Işın dökümü (ray casting) ile noktanın çokgen içinde olup olmadığını denetler. */
export function isPointInPolygon(x: number, y: number, polygon: readonly Position[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersects = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function isBoxInsideWalkableMask(
  left: number,
  right: number,
  top: number,
  bottom: number,
  mask: WalkablePolygonMask,
): boolean {
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const samples: readonly [number, number][] = [
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
    [cx, cy],
  ];
  for (const [sx, sy] of samples) {
    if (!isPointInPolygon(sx, sy, mask.outer)) return false;
    if (mask.holes?.some((hole) => isPointInPolygon(sx, sy, hole))) return false;
  }
  return true;
}

/**
 * Verilen noktanın sahne sınırları veya engellerle çakışıp çakışmadığını denetler.
 */
export function isPositionBlocked(
  x: number,
  y: number,
  obstacles: readonly SceneObstacle[],
  sceneWidth: number,
  sceneHeight: number,
  hitbox: HitboxConfig = DEFAULT_HITBOX,
  walkableArea?: readonly Position[],
  walkableMask?: WalkablePolygonMask,
): boolean {
  const left = x - hitbox.width / 2;
  const right = x + hitbox.width / 2;
  const top = y + hitbox.offsetY;
  const bottom = top + hitbox.height;

  // Sahne sınırları
  if (left < 0 || right > sceneWidth || top < 0 || bottom > sceneHeight) {
    return true;
  }

  if (walkableArea?.some((point, i) => polygonEdgeDistance(
    point, walkableArea[(i + 1) % walkableArea.length], left, right, top, bottom, true,
  ) < 0)) {
    return true;
  }

  if (walkableMask && !isBoxInsideWalkableMask(left, right, top, bottom, walkableMask)) {
    return true;
  }

  // Önce sınırlayıcı dikdörtgeni, varsa ardından ayak izinin kenarlarını denetle.
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    if (
      right > obs.x &&
      left < obs.x + obs.width &&
      bottom > obs.y &&
      top < obs.y + obs.height &&
      (!obs.polygon || obs.polygon.every((point, i, points) => polygonEdgeDistance(
        point, points[(i + 1) % points.length], left, right, top, bottom, false,
      ) > 0))
    ) {
      return true;
    }
  }

  return false;
}

/**
 * İki nokta arasında doğrudan görüş hattı (Line-of-Sight) olup olmadığını kontrol eder.
 */
export function hasLineOfSight(
  p1: Position,
  p2: Position,
  obstacles: readonly SceneObstacle[],
  sceneWidth: number,
  sceneHeight: number,
  hitbox: HitboxConfig = DEFAULT_HITBOX,
  stepSize: number = 6,
  walkableArea?: readonly Position[],
  walkableMask?: WalkablePolygonMask,
): boolean {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const distance = Math.hypot(dx, dy);

  if (distance === 0) return true;

  const steps = Math.ceil(distance / stepSize);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sampleX = p1.x + dx * t;
    const sampleY = p1.y + dy * t;

    if (isPositionBlocked(sampleX, sampleY, obstacles, sceneWidth, sceneHeight, hitbox, walkableArea, walkableMask)) {
      return false;
    }
  }

  return true;
}

/** Yürüyüş boyunca iki denetim noktası arasındaki en büyük uzaklık (px): köşeler atlanmasın diye sıktır. */
const WALK_SAMPLE_STEP = 2;
/** Uç noktalar kendi karesinin ortasına değil, bu kadar kare yakındaki açık karelere bağlanır. */
const LINK_RADIUS = 2;
const GRID_SIZE = 25;
/** Geniş ızgaranın sığmadığı dar geçitler için ikinci deneme. */
const FINE_GRID_SIZE = 8;
/** Bir aramada bakılacak en çok kare; yolu olmayan hedef ekranı bekletmesin diye. */
const MAX_SEARCHED_CELLS = 5000;
/** Karakter sahne kenarına en çok bu kadar yaklaşabilir (px); motor da aynı sınırı uygular. */
export const SCENE_EDGE = { x: 16, y: 20 } as const;

interface GridCell {
  gx: number;
  gy: number;
}

interface GridNode extends GridCell {
  g: number;
  f: number;
  parent: GridNode | null;
}

// 8 yönlü hareket (komşu ofsetleri)
const DIRECTIONS = [
  { dx: 1, dy: 0, cost: 1 },
  { dx: -1, dy: 0, cost: 1 },
  { dx: 0, dy: 1, cost: 1 },
  { dx: 0, dy: -1, cost: 1 },
  { dx: 1, dy: 1, cost: 1.414 },
  { dx: -1, dy: 1, cost: 1.414 },
  { dx: 1, dy: -1, cost: 1.414 },
  { dx: -1, dy: -1, cost: 1.414 },
] as const;

/** Sahnenin yürüme ızgarası: bir karenin açık olup olmadığı ilk sorulduğunda hesaplanır. */
function createWalkGrid(config: WalkableSceneConfig, hitbox: HitboxConfig, size: number) {
  const { obstacles, width, height, walkableArea, walkableMask } = config;
  const cols = Math.ceil(width / size);
  const rows = Math.ceil(height / size);
  const open = new Map<number, boolean>();

  const centerOf = ({ gx, gy }: GridCell): Position => ({ x: (gx + 0.5) * size, y: (gy + 0.5) * size });
  const cellOf = ({ x, y }: Position): GridCell => ({
    gx: Math.max(0, Math.min(cols - 1, Math.floor(x / size))),
    gy: Math.max(0, Math.min(rows - 1, Math.floor(y / size))),
  });
  const indexOf = ({ gx, gy }: GridCell) => gy * cols + gx;
  const isOpen = (cell: GridCell): boolean => {
    if (cell.gx < 0 || cell.gy < 0 || cell.gx >= cols || cell.gy >= rows) return false;
    const index = indexOf(cell);
    let result = open.get(index);
    if (result === undefined) {
      const { x, y } = centerOf(cell);
      result = x >= SCENE_EDGE.x && x <= width - SCENE_EDGE.x && y >= SCENE_EDGE.y && y <= height - SCENE_EDGE.y &&
        !isPositionBlocked(x, y, obstacles, width, height, hitbox, walkableArea, walkableMask);
      open.set(index, result);
    }
    return result;
  };
  const canWalk = (from: Position, to: Position) =>
    hasLineOfSight(from, to, obstacles, width, height, hitbox, WALK_SAMPLE_STEP, walkableArea, walkableMask);

  /** Noktadan düz yürünerek varılabilen yakın kareler. */
  const linksFrom = (point: Position): GridCell[] => {
    const { gx, gy } = cellOf(point);
    const links: GridCell[] = [];
    for (let dy = -LINK_RADIUS; dy <= LINK_RADIUS; dy++) {
      for (let dx = -LINK_RADIUS; dx <= LINK_RADIUS; dx++) {
        const cell = { gx: gx + dx, gy: gy + dy };
        if (isOpen(cell) && canWalk(point, centerOf(cell))) links.push(cell);
      }
    }
    return links;
  };

  /** Komşu kareye geçilebiliyor mu? Köşe kesilmez: çapraz geçişte iki yan kare de açık olmalıdır. */
  const canStep = (from: GridCell, dx: number, dy: number): boolean => {
    const to = { gx: from.gx + dx, gy: from.gy + dy };
    if (!isOpen(to)) return false;
    if (dx !== 0 && dy !== 0 &&
        (!isOpen({ gx: from.gx, gy: to.gy }) || !isOpen({ gx: to.gx, gy: from.gy }))) return false;
    // İnce bir engel iki açık karenin arasında kalabilir.
    return canWalk(centerOf(from), centerOf(to));
  };

  return { cols, rows, centerOf, cellOf, indexOf, canWalk, linksFrom, canStep };
}

/**
 * A* ve string-pulling (yol pürüzsüzleştirme) tabanlı hafif yol bulma algoritması.
 * Karakterin engellerin çevresinden dolaşmasını sağlar.
 *
 * Başlangıç ve hedef, bulundukları karenin ortasıyla temsil edilmez: kapı halkaları duvara yakın olduğu için
 * karenin ortası duvarın içinde kalabiliyor ve açık yol "ulaşılamaz" sayılıyordu. İki uç, düz yürünerek
 * varılabilen yakın karelere bağlanır.
 */
export function findPath(
  start: Position,
  goal: Position,
  config: WalkableSceneConfig,
  hitbox: HitboxConfig = DEFAULT_HITBOX,
  gridSize?: number,
): Position[] | null {
  const { obstacles, width: sceneW, height: sceneH, walkableArea, walkableMask } = config;

  // 1. Hedef nokta engelin içindeyse veya sahne dışındaysa doğrudan ulaşılamaz kabul et
  if (isPositionBlocked(goal.x, goal.y, obstacles, sceneW, sceneH, hitbox, walkableArea, walkableMask)) {
    return null;
  }

  // 2. Başlangıç ve hedef aynı noktaysa gereksiz hesaplama yapmadan dön
  if (Math.hypot(goal.x - start.x, goal.y - start.y) < 1) {
    return [goal];
  }

  // 3. Doğrudan görüş hattı varsa arama yapmadan düz rota dön (0ms hızlı yol)
  if (hasLineOfSight(start, goal, obstacles, sceneW, sceneH, hitbox, WALK_SAMPLE_STEP, walkableArea, walkableMask)) {
    return [goal];
  }

  if (gridSize !== undefined) return searchGrid(start, goal, config, hitbox, gridSize);
  return searchGrid(start, goal, config, hitbox, GRID_SIZE) ?? searchGrid(start, goal, config, hitbox, FINE_GRID_SIZE);
}

function searchGrid(
  start: Position,
  goal: Position,
  config: WalkableSceneConfig,
  hitbox: HitboxConfig,
  gridSize: number,
): Position[] | null {
  const grid = createWalkGrid(config, hitbox, gridSize);
  const goalCell = grid.cellOf(goal);
  const goalLinks = new Set(grid.linksFrom(goal).map(grid.indexOf));
  if (goalLinks.size === 0) return null;

  const heuristic = ({ gx, gy }: GridCell) => Math.hypot(goalCell.gx - gx, goalCell.gy - gy);
  const openSet = new Map<number, GridNode>();
  const closedSet = new Set<number>();
  for (const cell of grid.linksFrom(start)) {
    const center = grid.centerOf(cell);
    const g = Math.hypot(center.x - start.x, center.y - start.y) / gridSize;
    openSet.set(grid.indexOf(cell), { ...cell, g, f: g + heuristic(cell), parent: null });
  }

  while (openSet.size > 0 && closedSet.size < MAX_SEARCHED_CELLS) {
    // En düşük f değerine sahip düğümü seç
    let current: GridNode | null = null;
    for (const node of openSet.values()) {
      if (!current || node.f < current.f) current = node;
    }
    if (!current) break;

    const currentIndex = grid.indexOf(current);
    if (goalLinks.has(currentIndex)) {
      const rawPath: Position[] = [goal];
      for (let node: GridNode | null = current; node; node = node.parent) rawPath.push(grid.centerOf(node));
      rawPath.reverse();
      // String pulling ile yolu pürüzsüzleştir
      return smoothPath(start, rawPath, config.obstacles, config.width, config.height, hitbox, config.walkableArea, config.walkableMask);
    }
    openSet.delete(currentIndex);
    closedSet.add(currentIndex);

    for (const { dx, dy, cost } of DIRECTIONS) {
      const next = { gx: current.gx + dx, gy: current.gy + dy };
      const nextIndex = grid.indexOf(next);
      if (closedSet.has(nextIndex) || !grid.canStep(current, dx, dy)) continue;
      const g = current.g + cost;
      const existing = openSet.get(nextIndex);
      if (!existing || g < existing.g) openSet.set(nextIndex, { ...next, g, f: g + heuristic(next), parent: current });
    }
  }

  // Yol bulunamadıysa
  return null;
}

/**
 * Yol pürüzsüzleştirme (String pulling):
 * Ara ızgara noktalarını doğrudan görüş hattı kontrolüyle temizleyerek doğal ve akıcı çizgilere dönüştürür.
 */
function smoothPath(
  start: Position,
  waypoints: Position[],
  obstacles: readonly SceneObstacle[],
  sceneWidth: number,
  sceneHeight: number,
  hitbox: HitboxConfig,
  walkableArea?: readonly Position[],
  walkableMask?: WalkablePolygonMask,
): Position[] {
  if (waypoints.length <= 1) return waypoints;

  const smoothed: Position[] = [];
  let currentIndex = 0;
  let currentPos = start;

  while (currentIndex < waypoints.length) {
    // Mümkün olan en uzak doğrudan görüş hattı olan noktayı bul
    let furthest = currentIndex;
    for (let j = waypoints.length - 1; j > currentIndex; j--) {
      if (hasLineOfSight(currentPos, waypoints[j], obstacles, sceneWidth, sceneHeight, hitbox, WALK_SAMPLE_STEP, walkableArea, walkableMask)) {
        furthest = j;
        break;
      }
    }

    if (furthest === currentIndex) {
      // Doğrudan görüş hattı yoksa bir sonraki noktaya geç
      smoothed.push(waypoints[currentIndex]);
      currentPos = waypoints[currentIndex];
      currentIndex++;
    } else {
      smoothed.push(waypoints[furthest]);
      currentPos = waypoints[furthest];
      currentIndex = furthest + 1;
    }
  }

  return smoothed;
}

/** Kapalı bir yere (bina, ağaç, masa) dokunulduğunda en çok bu kadar uzaktaki açık noktaya yürünür (px). */
export const NEAREST_POINT_REACH = 160;

/**
 * Kapalı bir noktaya en yakın, karakterin gerçekten ulaşabildiği yer. Ulaşılan kareler bir kez taranır;
 * böylece duvarın öbür yanındaki ya da kapalı bir cepteki nokta seçilmez.
 */
export function nearestReachablePoint(
  start: Position,
  target: Position,
  config: WalkableSceneConfig,
  reach: number = NEAREST_POINT_REACH,
): Position | null {
  const grid = createWalkGrid(config, DEFAULT_HITBOX, GRID_SIZE);
  const queue = grid.linksFrom(start);
  const seen = new Set(queue.map(grid.indexOf));
  let best: Position | null = null;
  let bestDistance = reach;
  for (let index = 0; index < queue.length; index++) {
    const cell = queue[index];
    const center = grid.centerOf(cell);
    const distance = Math.hypot(center.x - target.x, center.y - target.y);
    if (distance <= bestDistance) {
      best = center;
      bestDistance = distance;
    }
    for (const { dx, dy } of DIRECTIONS) {
      const next = { gx: cell.gx + dx, gy: cell.gy + dy };
      if (seen.has(grid.indexOf(next)) || !grid.canStep(cell, dx, dy)) continue;
      seen.add(grid.indexOf(next));
      queue.push(next);
    }
  }
  return best;
}
