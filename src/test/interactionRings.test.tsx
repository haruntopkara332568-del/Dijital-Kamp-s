import { describe, expect, it } from 'vitest';
import {
  CLASSROOM_POINTS, CLINIC_EXITS, COURTYARD_DOORS, COURTYARD_POINTS, courtyardDoorZone, DISCOVERY_CLASSROOM_EXIT,
  DOOR_RING_RATIO, FEET_OFFSET, FIREFIGHTER_POINTS, GOBEKLI_POINTS, HALL_DOORS, liftRoomExitRing, MOON_POINTS,
  MOSQUE_DOOR_RINGS, OBSERVATORY_POINTS, PRESS_DISPLAY_POINT, PRESS_EXIT, RING_SIZES, ringZone, standRing, SULTANHANI_POINTS,
} from '@/src/data/interactionPoints';
import { DISCOVERY_VR_CONFIG } from '@/src/data/discoveryCareerConfig';
import { DOCTOR_STETHOSCOPE } from '@/src/data/doctorVisitContent';
import { GOBEKLI_OBSTACLES, GOBEKLI_SCENE, GOBEKLI_WALKABLE_MASK } from '@/src/data/gobeklitepeConfig';
import { getLiftRoom } from '@/src/data/liftRooms';
import { getMosqueActivity, getMosquePanelActivity, MOSQUE_ROOMS, MOSQUE_STOP_POINTS } from '@/src/data/mosque';
import { OBSERVATORY_CLASSROOM, OBSERVATORY_CLASSROOM_OBSTACLES } from '@/src/data/observatoryClassroomConfig';
import { PRESS_CLUB, PRESS_CLUB_FLOOR, PRESS_CLUB_FLOOR_OBSTACLES, PRESS_CLUB_OBSTACLES, PRESS_CLUB_SCREENS, PRESS_CLUB_TREADS } from '@/src/data/pressClub';
import { PRODUCTION_HALL, PRODUCTION_HALL_FLOOR, PRODUCTION_HALL_OBSTACLES } from '@/src/data/productionCenter';
import { DISCOVERY_CLASSROOM_OBSTACLES, DISCOVERY_NICHE_LAYOUT } from '@/src/features/walkable/engine/discoveryClassroomSceneRenderer';
import { DISCOVERY_MOON_OBSTACLES } from '@/src/features/walkable/engine/discoveryMoonSceneRenderer';
import { DOCTOR_ROOM_OBSTACLES } from '@/src/features/walkable/engine/doctorRoomSceneRenderer';
import { FIREFIGHTER_STATION_OBSTACLES } from '@/src/features/walkable/engine/firefighterStationSceneRenderer';
import { DEFAULT_HITBOX, isPositionBlocked } from '@/src/features/walkable/engine/pathfinding';
import { SULTANHANI_INNER, SULTANHANI_SQUARE } from '@/src/features/walkable/engine/sultanhaniSceneRenderer';
import { VETERINARY_CLINIC_OBSTACLES } from '@/src/features/walkable/engine/veterinaryClinicSceneRenderer';
import type { InteractionRing, Position, SceneObstacle, WalkableSceneConfig } from '@/src/features/walkable/types';

interface RingScene {
  width: number;
  height: number;
  obstacles: readonly SceneObstacle[];
  rings: Record<string, InteractionRing>;
  floor?: readonly Position[];
  mask?: WalkableSceneConfig['walkableMask'];
}

const room960 = (rings: RingScene['rings'], obstacles: readonly SceneObstacle[] = []): RingScene =>
  ({ width: 960, height: 640, obstacles, rings });

const classroomDesks = [[190, 260], [590, 260], [190, 390], [590, 390]]
  .map(([x, y], index) => ({ id: `desk-${index}`, name: 'Masa', x, y, width: 150, height: 55 }));

const liftScenes = (['production_travel', 'production_workshop'] as const).map((id) => {
  const room = getLiftRoom(id)!;
  const scene: RingScene = {
    width: room.width, height: room.height, obstacles: room.obstacles, floor: room.floor,
    rings: Object.fromEntries([
      ...room.exits.map((exit) => [exit.id, liftRoomExitRing(room.height, exit)]),
      ...room.tables.map((table) => [table.id, standRing(table.lift.approach)]),
    ]),
  };
  return [id, scene] as const;
});

const mosqueScenes = (['cami_avlusu', 'harim'] as const).map((id) => {
  const room = MOSQUE_ROOMS[id];
  const doors: RingScene['rings'] = id === 'cami_avlusu'
    ? { hall: MOSQUE_DOOR_RINGS.hall, campus: MOSQUE_DOOR_RINGS.campus }
    : { courtyard: MOSQUE_DOOR_RINGS.courtyard };
  const scene: RingScene = {
    width: room.width, height: room.height, obstacles: room.obstacles, floor: room.floor,
    rings: {
      ...doors,
      ...Object.fromEntries(MOSQUE_STOP_POINTS
        .filter((stop) => stop.scene === id && (getMosqueActivity(stop.id) || getMosquePanelActivity(stop.id)))
        .map((stop) => [stop.id, standRing(stop.approach)])),
    },
  };
  return [id, scene] as const;
});

const SCENES: (readonly [string, RingScene])[] = [
  ['classroom', room960(CLASSROOM_POINTS, classroomDesks)],
  ['production_center', {
    width: PRODUCTION_HALL.width, height: PRODUCTION_HALL.height, obstacles: PRODUCTION_HALL_OBSTACLES,
    floor: PRODUCTION_HALL_FLOOR, rings: HALL_DOORS,
  }],
  ...liftScenes,
  ...mosqueScenes,
  ['observatory', {
    width: OBSERVATORY_CLASSROOM.width, height: OBSERVATORY_CLASSROOM.height,
    obstacles: OBSERVATORY_CLASSROOM_OBSTACLES, rings: OBSERVATORY_POINTS,
  }],
  ['discovery_classroom', room960({
    exit: DISCOVERY_CLASSROOM_EXIT,
    glasses: standRing(DISCOVERY_VR_CONFIG.pedestalInteraction),
    ...Object.fromEntries(DISCOVERY_NICHE_LAYOUT.map(({ approach }, slot) => [`niche-${slot}`, standRing(approach)])),
  }, DISCOVERY_CLASSROOM_OBSTACLES)],
  ['discovery_moon', room960(MOON_POINTS, DISCOVERY_MOON_OBSTACLES)],
  ['discovery_vet', room960({ exit: CLINIC_EXITS.vet }, VETERINARY_CLINIC_OBSTACLES)],
  ['discovery_doctor', room960(
    { exit: CLINIC_EXITS.doctor, stethoscope: standRing(DOCTOR_STETHOSCOPE.pickup) }, DOCTOR_ROOM_OBSTACLES,
  )],
  ['discovery_firefighter', room960(FIREFIGHTER_POINTS, FIREFIGHTER_STATION_OBSTACLES)],
  ['gobeklitepe', {
    width: GOBEKLI_SCENE.width, height: GOBEKLI_SCENE.height, obstacles: GOBEKLI_OBSTACLES,
    mask: GOBEKLI_WALKABLE_MASK, rings: GOBEKLI_POINTS,
  }],
  ['sultanhani_square', {
    ...SULTANHANI_SQUARE,
    rings: { portal: SULTANHANI_POINTS.squarePortal, back: SULTANHANI_POINTS.squareReturn },
  }],
  ['sultanhani_inner', { ...SULTANHANI_INNER, rings: { exit: SULTANHANI_POINTS.innerExit } }],
];

const stand = (ring: InteractionRing) => ({ x: ring.x, y: ring.y - FEET_OFFSET });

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

  it('etkileşim alanı halkanın kendisidir', () => {
    const ring = COURTYARD_DOORS.english.ring;
    const zone = ringZone(ring);
    const { x: rx, y: ry } = RING_SIZES[ring.size];
    const at = (dx: number, dy: number) => ({ x: ring.x + dx, y: ring.y + dy - FEET_OFFSET });

    expect(zone.distanceTo!(at(rx - 0.5, 0))).toBe(0);
    expect(zone.distanceTo!(at(rx + 0.5, 0))).toBe(Infinity);
    expect(zone.distanceTo!(at(0, ry + 0.5))).toBe(Infinity);
    expect(zone.distanceTo!(at(0, -ry - 0.5))).toBe(Infinity);
  });
});
