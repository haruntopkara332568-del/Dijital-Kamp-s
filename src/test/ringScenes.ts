/** Etkileşim halkası testlerinin ortak sahne tablosu (sahne boyutu, engeller, zemin ve halkalar). */
import { COURTYARD_OBSTACLES } from '@/src/features/walkable/engine/courtyardSceneRenderer';
import { CLASSROOM_POINTS, COURTYARD_DOORS, COURTYARD_POINTS, CLINIC_EXITS, DISCOVERY_CLASSROOM_EXIT, FEET_OFFSET, FIREFIGHTER_POINTS, GOBEKLI_POINTS, HALL_DOORS, liftRoomExitRing, MOON_POINTS, MOSQUE_DOOR_RINGS, OBSERVATORY_POINTS, SALT_CRYSTAL_POINT, standRing, SULTANHANI_POINTS } from '@/src/data/interactionPoints';
import { DISCOVERY_VR_CONFIG } from '@/src/data/discoveryCareerConfig';
import { DOCTOR_STETHOSCOPE } from '@/src/data/doctorVisitContent';
import { GOBEKLI_OBSTACLES, GOBEKLI_SCENE, GOBEKLI_WALKABLE_MASK } from '@/src/data/gobeklitepeConfig';
import { getLiftRoom } from '@/src/data/liftRooms';
import { getMosqueActivity, getMosquePanelActivity, MOSQUE_ROOMS, MOSQUE_STOP_POINTS } from '@/src/data/mosque';
import { OBSERVATORY_CLASSROOM, OBSERVATORY_CLASSROOM_OBSTACLES } from '@/src/data/observatoryClassroomConfig';
import { PRODUCTION_HALL, PRODUCTION_HALL_FLOOR, PRODUCTION_HALL_OBSTACLES } from '@/src/data/productionCenter';
import { DISCOVERY_CLASSROOM_OBSTACLES } from '@/src/features/walkable/engine/discoveryClassroomSceneRenderer';
import { DISCOVERY_MOON_OBSTACLES } from '@/src/features/walkable/engine/discoveryMoonSceneRenderer';
import { DOCTOR_ROOM_OBSTACLES } from '@/src/features/walkable/engine/doctorRoomSceneRenderer';
import { FIREFIGHTER_STATION_OBSTACLES } from '@/src/features/walkable/engine/firefighterStationSceneRenderer';
import { SULTANHANI_INNER, SULTANHANI_SQUARE } from '@/src/features/walkable/engine/sultanhaniSceneRenderer';
import { VETERINARY_CLINIC_OBSTACLES } from '@/src/features/walkable/engine/veterinaryClinicSceneRenderer';
import type { InteractionRing, Position, SceneObstacle, WalkableSceneConfig } from '@/src/features/walkable/types';
/** Etkileşim halkası testlerinin ortak sahne tablosu (sahne boyutu, engeller, zemin ve halkalar). */


export interface RingScene {
  width: number;
  height: number;
  obstacles: readonly SceneObstacle[];
  rings: Record<string, InteractionRing>;
  floor?: readonly Position[];
  mask?: WalkableSceneConfig['walkableMask'];
}

export const room960 = (rings: RingScene['rings'], obstacles: readonly SceneObstacle[] = []): RingScene =>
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

export const SCENES: (readonly [string, RingScene])[] = [
  ['classroom', room960(CLASSROOM_POINTS, classroomDesks)],
  ['production_center', {
    width: PRODUCTION_HALL.width, height: PRODUCTION_HALL.height, obstacles: PRODUCTION_HALL_OBSTACLES,
    floor: PRODUCTION_HALL_FLOOR, rings: { ...HALL_DOORS, saltCrystal: SALT_CRYSTAL_POINT },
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

export const stand = (ring: InteractionRing) => ({ x: ring.x, y: ring.y - FEET_OFFSET });


/**
 * Kampüs avlusu. Kapı halkaları bina engelinin içinde kalabildiğinden öğrenci halkanın merkezine değil,
 * `approach` noktasına basar; bu yüzden ortak `SCENES` tablosuna girmez.
 */
export const COURTYARD_SCENE = {
  width: 1400,
  height: 900,
  obstacles: COURTYARD_OBSTACLES,
  stands: {
    ...Object.fromEntries(Object.entries(COURTYARD_DOORS).map(([id, door]) => [id, { ring: door.ring, stand: door.approach }])),
    fountain: { ring: COURTYARD_POINTS.fountain, stand: stand(COURTYARD_POINTS.fountain) },
    exitGate: { ring: COURTYARD_POINTS.exitGate, stand: stand(COURTYARD_POINTS.exitGate) },
  },
} as const;
