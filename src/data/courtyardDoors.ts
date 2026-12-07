import type { InteractiveZone, Position } from '@/src/features/walkable/types';

// The bottom of the foot collision box is also the sprite's ground contact.
export const COURTYARD_FEET_OFFSET = 18;

const DOOR_SIDE_TOLERANCE = 7;
const DOOR_AREA_DEPTH = 34;
const DOOR_ENTRY_RADIUS = 10;
const DOOR_EXIT_RADIUS = 22;

/** Zemindeki giriş halkasının yarıçapları; iç ve dış kapılarda aynıdır. */
export function doorRingRadii(markerWidth: number) {
  return { x: Math.min(35, markerWidth * 0.31), y: 10 };
}

function defineDoor(x: number, thresholdY: number, width: number, frontClearance: number, hasRing = true) {
  const approach = { x, y: Math.max(thresholdY + 0.64 * width, frontClearance) - COURTYARD_FEET_OFFSET };
  return {
    x,
    thresholdY,
    width,
    approach,
    returnPosition: { x, y: thresholdY + DOOR_AREA_DEPTH + DOOR_ENTRY_RADIUS + 6 - COURTYARD_FEET_OFFSET },
    /** Halkanın zemindeki merkezi, öğrencinin kapı önünde durduğu noktadır. */
    ring: hasRing ? { center: { x, y: approach.y + COURTYARD_FEET_OFFSET }, width: width + 44 } : null,
  };
}

export const COURTYARD_DOORS = {
  // Canvas building bounds and the door/landing measurements in the original images.
  english: defineDoor(836 + 268 * (510 / 858), 40 + 292 * (924 / 934), 268 * (109 / 858), 334),
  discovery: defineDoor(148 + 284 * (583 / 930), 100 + 232 * (725 / 761), 284 * (76 / 930), 334),
  // Keşif ve Üretim Merkezi'nin avlu kapısı değiştirilmedi; halka için son değeri (false) silmek yeterlidir.
  library: defineDoor(562 + 276 * (295 / 962), 2 + 280 * (885 / 976), 276 * (83 / 962), 268, false),
  observatory: defineDoor(203 + 224 * (674 / 1122), 432 + 280 * (1364 / 1402), 224 * (150 / 1122), 714),
  mosque: defineDoor(865 + 280 * (488 / 1254), 432 + 280 * (1195 / 1254), 280 * (147 / 1254), 714),
} as const;

type CourtyardDoor = ReturnType<typeof defineDoor>;

export function courtyardDoorZone(door: CourtyardDoor): Pick<
  InteractiveZone,
  'x' | 'y' | 'radius' | 'exitRadius' | 'interactionKey' | 'walkTarget' | 'distanceTo' | 'canInteractAt' | 'tapArea'
> {
  const halfWidth = door.width / 2 + DOOR_SIDE_TOLERANCE;
  const frontEdge = door.thresholdY + DOOR_AREA_DEPTH;
  const inFront = (position: Position) =>
    Math.abs(position.x - door.x) <= halfWidth && position.y + COURTYARD_FEET_OFFSET >= door.thresholdY;
  const doorDistance = (position: Position) => {
    const feetY = position.y + COURTYARD_FEET_OFFSET;
    const dx = Math.max(0, Math.abs(position.x - door.x) - halfWidth);
    const dy = Math.max(0, door.thresholdY - feetY, feetY - frontEdge);
    return Math.hypot(dx, dy);
  };
  const base = {
    x: door.x,
    y: door.thresholdY + DOOR_AREA_DEPTH / 2 - COURTYARD_FEET_OFFSET,
    radius: DOOR_ENTRY_RADIUS,
    exitRadius: DOOR_EXIT_RADIUS,
    interactionKey: 'e' as const,
    walkTarget: door.approach,
  };

  const { ring } = door;
  if (!ring) return { ...base, canInteractAt: inFront, distanceTo: doorDistance };

  const radii = doorRingRadii(ring.width);
  const inRing = (position: Position) => Math.hypot(
    (position.x - ring.center.x) / radii.x,
    (position.y + COURTYARD_FEET_OFFSET - ring.center.y) / radii.y,
  ) <= 1;
  return {
    ...base,
    // Etkileşim alanı halkanın kendisidir.
    canInteractAt: inRing,
    distanceTo: (position) => (inRing(position) ? 0 : Infinity),
    // Kapıya veya basamağa dokunmak karakteri yine halkaya yürütür.
    tapArea: (position) => inRing(position) || (inFront(position) && doorDistance(position) <= DOOR_ENTRY_RADIUS),
  };
}

// Preserve the existing preload range and its normalized distance scale.
export function courtyardDoorPreloadDistance(door: CourtyardDoor, position: Position): number {
  const feetY = position.y + COURTYARD_FEET_OFFSET;
  if (feetY < door.thresholdY) return Infinity;
  const halfDepth = door.width / 2;
  const centerY = door.thresholdY + halfDepth;
  return Math.max(Math.abs(position.x - door.x) / (door.width * 0.60), Math.abs(feetY - centerY) / halfDepth);
}
