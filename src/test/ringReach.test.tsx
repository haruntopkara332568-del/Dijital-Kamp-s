import { describe, expect, it } from 'vitest';
import {
  ACTIVATION_REACH, COURTYARD_DOORS, FEET_OFFSET, RING_SIZES, ringActivates, ringActivatesAgainstWall, ringContains, ringZone,
  WALL_BUMP,
} from '@/src/data/interactionPoints';
import { DEFAULT_HITBOX, isPositionBlocked } from '@/src/features/walkable/engine/pathfinding';
import type { InteractionRing, Position, RingFacing, SceneObstacle } from '@/src/features/walkable/types';
import { COURTYARD_SCENE, SCENES, stand, type RingScene } from './ringScenes';

const FACING: Record<RingFacing, Position> = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};

/** Halkanın baktığı yönde, duvar veya engele çarpana kadar yürünen son nokta (en çok `limit` px). */
function lastWalkableToward(
  ring: InteractionRing, start: Position, blocked: (position: Position) => boolean, limit = 80,
): { stop: Position; blockedWithinLimit: boolean } {
  const { x: dx, y: dy } = FACING[ring.facing];
  let stop = start;
  for (let step = 1; step <= limit; step += 1) {
    const next = { x: start.x + dx * step, y: start.y + dy * step };
    if (blocked(next)) return { stop, blockedWithinLimit: true };
    stop = next;
  }
  return { stop, blockedWithinLimit: false };
}

const sceneBlocked = (scene: RingScene | typeof COURTYARD_SCENE) => (position: Position) => isPositionBlocked(
  position.x, position.y, scene.obstacles as readonly SceneObstacle[], scene.width, scene.height, DEFAULT_HITBOX,
  'floor' in scene ? scene.floor : undefined, 'mask' in scene ? scene.mask : undefined,
);

describe('Etkileşim alanı payı', () => {
  it('pay en çok 12 px; görünen halka (ringContains) değişmez', () => {
    expect(ACTIVATION_REACH.front).toBeLessThanOrEqual(12);
    expect(ACTIVATION_REACH.around).toBeLessThanOrEqual(12);
    for (const size of ['large', 'small'] as const) {
      const radii = RING_SIZES[size];
      const ring: InteractionRing = { x: 400, y: 300, size, facing: 'up' };
      const at = (dx: number, dy: number) => ({ x: ring.x + dx, y: ring.y + dy - FEET_OFFSET });
      expect(ringContains(ring, at(radii.x + 0.5, 0))).toBe(false);
      expect(ringContains(ring, at(0, -radii.y - 0.5))).toBe(false);
      expect(ringContains(ring, at(0, radii.y - 0.5))).toBe(true);
    }
  });

  it.each(['up', 'down', 'left', 'right'] as const)('%s: pay yalnız baktığı yönde 12 px, diğer yönlerde 6 px', (facing) => {
    const ring: InteractionRing = { x: 400, y: 300, size: 'small', facing };
    const radii = RING_SIZES.small;
    const [fx, fy] = [FACING[facing].x, FACING[facing].y];
    const at = (dx: number, dy: number) => ({ x: ring.x + dx, y: ring.y + dy - FEET_OFFSET });
    const frontEdge = (fx ? radii.x : radii.y) + ACTIVATION_REACH.front;
    const backEdge = (fx ? radii.x : radii.y) + ACTIVATION_REACH.around;
    expect(ringActivates(ring, at(fx * (frontEdge - 0.5), fy * (frontEdge - 0.5)))).toBe(true);
    expect(ringActivates(ring, at(fx * (frontEdge + 0.5), fy * (frontEdge + 0.5)))).toBe(false);
    expect(ringActivates(ring, at(-fx * (backEdge - 0.5), -fy * (backEdge - 0.5)))).toBe(true);
    expect(ringActivates(ring, at(-fx * (backEdge + 0.5), -fy * (backEdge + 0.5)))).toBe(false);
    expect(ringZone(ring).distanceTo!(at(0, 0))).toBe(0);
    expect(ringZone(ring).distanceTo!(at(fx * 40, fy * 40 + (fx ? 40 : 0)))).toBe(Infinity);
  });

  it('akıllı tahta: ön duvara çarpan öğrenci halkanın içinde sayılır (y 125.36 → etkin)', () => {
    const ring = SCENES.find(([name]) => name === 'classroom')![1].rings.smartBoard;
    // Sınıfta ArrowUp basılı tutulunca öğrenci ön duvarda bu noktada durur (gerçek tarayıcıda ölçüldü).
    const wallStop = { x: 480, y: 125.36 };
    expect(ringContains(ring, wallStop)).toBe(false);
    expect(ringActivates(ring, wallStop)).toBe(true);
    expect(ringZone(ring).distanceTo!(wallStop)).toBe(0);
  });
});

describe('Duvara en yakın yürünebilir nokta etkileşim alanının içinde', () => {
  const cases: [string, InteractionRing, Position, (position: Position) => boolean][] = [
    ...SCENES.flatMap(([name, scene]) => Object.entries(scene.rings).map(([id, ring]) =>
      [`${name}/${id}`, ring, stand(ring), sceneBlocked(scene)] as [string, InteractionRing, Position, (p: Position) => boolean])),
    ...Object.entries(COURTYARD_SCENE.stands).map(([id, { ring, stand: standPoint }]) =>
      [`courtyard/${id}`, ring, standPoint, sceneBlocked(COURTYARD_SCENE)] as [string, InteractionRing, Position, (p: Position) => boolean]),
  ];

  it(`${cases.length} halkanın hepsi taranır`, () => {
    expect(cases.length).toBeGreaterThan(50);
    expect(Object.keys(COURTYARD_DOORS)).toHaveLength(5);
  });

  it('baktığı yöne yürüyüp engele çarpan öğrenci, engel yakınsa halkanın içinde sayılır', () => {
    const far: string[] = [];
    for (const [name, ring, start, blocked] of cases) {
      if (blocked(start)) continue;
      const { stop, blockedWithinLimit } = lastWalkableToward(ring, start, blocked);
      if (!blockedWithinLimit) continue;
      const active = ringActivates(ring, stop) || ringActivatesAgainstWall(ring, stop, (x, y) => blocked({ x, y }));
      if (active) continue;
      // Etkin olmayan: engel halka kenarından `reach` px'ten uzak olmalı (halka bilerek duvardan uzak durur).
      const radii = RING_SIZES[ring.size];
      const horizontal = ring.facing === 'left' || ring.facing === 'right';
      const edgeGap = Math.hypot(stop.x - start.x, stop.y - start.y) - (horizontal ? radii.x : radii.y);
      expect(edgeGap, `${name} engele halka kenarından ${edgeGap} px uzakta ama etkin değil`).toBeGreaterThan(WALL_BUMP.reach);
      far.push(name);
    }
    // Bilerek duvardan uzak duran halkalar (listelenir, değiştirilmez).
    expect(far.length).toBeLessThan(cases.length / 2);
  });
});
