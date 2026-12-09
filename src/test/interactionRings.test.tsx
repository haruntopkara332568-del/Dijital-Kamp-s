import { describe, expect, it } from 'vitest';
import { ACTIVATION_REACH, COURTYARD_DOORS, COURTYARD_POINTS, courtyardDoorZone, DOOR_RING_RATIO, FEET_OFFSET, PRESS_DISPLAY_POINT, PRESS_EXIT, RING_SIZES, ringZone, standRing } from '@/src/data/interactionPoints';
import { PRESS_CLUB, PRESS_CLUB_FLOOR, PRESS_CLUB_FLOOR_OBSTACLES, PRESS_CLUB_OBSTACLES, PRESS_CLUB_SCREENS, PRESS_CLUB_TREADS } from '@/src/data/pressClub';
import { DEFAULT_HITBOX, isPositionBlocked } from '@/src/features/walkable/engine/pathfinding';
import { SCENES, stand, type RingScene } from './ringScenes';


function expectApart(rings: RingScene['rings']) {
  const entries = Object.entries(rings);
  entries.forEach(([name, a], index) => {
    for (const [otherName, b] of entries.slice(index + 1)) {
      const gap = Math.hypot(
        (a.x - b.x) / (RING_SIZES[a.size].x + RING_SIZES[b.size].x),
        (a.y - b.y) / (RING_SIZES[a.size].y + RING_SIZES[b.size].y),
      );
      expect(gap, `${name} / ${otherName}`).toBeGreaterThan(1);
    }
  });
}

describe('Ortak etkileşim halkaları', () => {
  it.each(SCENES)('%s: her halkaya basılabilir ve halkalar üst üste binmez', (_name, scene) => {
    for (const [name, ring] of Object.entries(scene.rings)) {
      const { x, y } = stand(ring);
      expect(
        isPositionBlocked(x, y, scene.obstacles, scene.width, scene.height, DEFAULT_HITBOX, scene.floor, scene.mask),
        name,
      ).toBe(false);
    }
    expectApart(scene.rings);
  });

  it('basın kulübünde ekran halkaları zeminde veya bir basamakta durur', () => {
    const { width, height } = PRESS_CLUB;
    const rings = Object.fromEntries(PRESS_CLUB_SCREENS.map((screen) => [
      screen.id, screen.id === 'press-club-display' ? PRESS_DISPLAY_POINT : standRing(screen),
    ]));
    const levels = [
      { floor: PRESS_CLUB_FLOOR, obstacles: PRESS_CLUB_FLOOR_OBSTACLES },
      ...PRESS_CLUB_TREADS.map((tread) => ({ floor: tread.surface, obstacles: PRESS_CLUB_OBSTACLES })),
    ];
    for (const [name, ring] of Object.entries(rings)) {
      const { x, y } = stand(ring);
      expect(levels.some((level) => !isPositionBlocked(
        x, y, level.obstacles, width, height, DEFAULT_HITBOX, level.floor,
      )), name).toBe(true);
    }
    expectApart({ exit: PRESS_EXIT, ...rings });
  });

  it('avlu kapılarında halka kapı ekseninde ve genişliğe göre aynı mesafededir', () => {
    for (const door of Object.values(COURTYARD_DOORS)) {
      expect(door.ring.x).toBe(door.x);
      expect((door.ring.y - door.thresholdY) / door.width).toBeCloseTo(DOOR_RING_RATIO);
      expect(door.ring.size).toBe('large');
      expect(door.ring.facing).toBe('up');
      const zone = courtyardDoorZone(door);
      expect(zone.distanceTo!(door.approach)).toBe(0);
      // Dönüşte öğrenci halkanın dışında belirir.
      expect(zone.distanceTo!(door.returnPosition)).toBe(Infinity);
    }
    expectApart({
      ...Object.fromEntries(Object.entries(COURTYARD_DOORS).map(([id, door]) => [id, door.ring])),
      ...COURTYARD_POINTS,
    });
  });

  it('etkileşim alanı halka + kısa yaklaşma payıdır (ön 12 px, yanlar 6 px)', () => {
    const ring = COURTYARD_DOORS.english.ring;
    const zone = ringZone(ring);
    const { x: rx, y: ry } = RING_SIZES[ring.size];
    const at = (dx: number, dy: number) => ({ x: ring.x + dx, y: ring.y + dy - FEET_OFFSET });
    const { front, around } = ACTIVATION_REACH;

    expect(zone.distanceTo!(at(rx - 0.5, 0))).toBe(0);
    expect(zone.distanceTo!(at(rx + around + 1, 0))).toBe(Infinity);
    // facing 'up': ön taraf yukarıdır.
    expect(zone.distanceTo!(at(0, -ry - front + 0.5))).toBe(0);
    expect(zone.distanceTo!(at(0, -ry - front - 1))).toBe(Infinity);
    expect(zone.distanceTo!(at(0, ry + around + 1))).toBe(Infinity);
  });
});
