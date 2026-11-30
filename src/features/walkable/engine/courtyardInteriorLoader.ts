import { PRODUCTION_HALL } from '@/src/data/productionCenter';
import {
  loadWalkableImage,
  CLASSROOM_BACKGROUND_ASSET_URL, CLASSROOM_DESK_ASSET_URL, CLASSROOM_DESK_MIRRORED_ASSET_URL,
  CLASSROOM_TEACHER_PODIUM_ASSET_URL, CLASSROOM_BOOKSHELF_ASSET_URL, SMARTBOARD_SCREEN_OFF_ASSET_URL,
  OBSERVATORY_CLASSROOM_BG_ASSET_URL, OBSERVATORY_SOLAR_TABLE_ASSET_URL,
} from './assetLoader';

export type CourtyardInterior = 'classroom' | 'discovery_classroom' | 'production_center' | 'observatory_classroom';

export const courtyardInteriorByZone: Partial<Record<string, CourtyardInterior>> = {
  'enter-english': 'classroom',
  'enter-discovery': 'discovery_classroom',
  'enter-library': 'production_center',
  'enter-journey': 'observatory_classroom',
};

export const interiorRenderers: {
  classroom?: typeof import('./classroomSceneRenderer');
  discovery?: typeof import('./discoveryClassroomSceneRenderer');
  production?: typeof import('./productionCenterSceneRenderer');
  observatory?: typeof import('./observatoryClassroomSceneRenderer');
  observatoryConfig?: typeof import('@/src/data/observatoryClassroomConfig');
} = {};

const loaders: Record<CourtyardInterior, () => Promise<void>> = {
  classroom: async () => {
    await Promise.all([
      import('./classroomSceneRenderer').then((module) => { interiorRenderers.classroom = module; }),
      import('../components/SmartBoardModal'),
      import('../components/GradeBoardModal'),
      import('../components/TableStationModal'),
      ...[
        CLASSROOM_BACKGROUND_ASSET_URL, CLASSROOM_DESK_ASSET_URL, CLASSROOM_DESK_MIRRORED_ASSET_URL,
        CLASSROOM_TEACHER_PODIUM_ASSET_URL, CLASSROOM_BOOKSHELF_ASSET_URL, SMARTBOARD_SCREEN_OFF_ASSET_URL,
      ].map(loadWalkableImage),
    ]);
  },
  discovery_classroom: async () => {
    const module = await import('./discoveryClassroomSceneRenderer');
    await Promise.all([
      loadWalkableImage(module.DISCOVERY_ROOM_ASSET_URL),
      import('../components/DiscoveryCareerModal'),
    ]);
    interiorRenderers.discovery = module;
  },
  production_center: async () => {
    await Promise.all([
      import('./productionCenterSceneRenderer').then((module) => { interiorRenderers.production = module; }),
      loadWalkableImage(PRODUCTION_HALL.image),
    ]);
  },
  observatory_classroom: async () => {
    await Promise.all([
      import('./observatoryClassroomSceneRenderer').then((module) => { interiorRenderers.observatory = module; }),
      import('../components/ObservatoryClassroomOverlay'),
      import('@/src/data/observatoryClassroomConfig').then((module) => { interiorRenderers.observatoryConfig = module; }),
      loadWalkableImage(OBSERVATORY_CLASSROOM_BG_ASSET_URL),
      loadWalkableImage(OBSERVATORY_SOLAR_TABLE_ASSET_URL),
    ]);
  },
};

const ready = new Set<CourtyardInterior>();
const loading = new Map<CourtyardInterior, Promise<void>>();

export function isCourtyardInteriorReady(scene: CourtyardInterior): boolean {
  return ready.has(scene);
}

export function prepareCourtyardInterior(scene: CourtyardInterior): Promise<void> {
  const previous = loading.get(scene);
  if (previous) return previous;
  const request = loaders[scene]().then(
    () => { ready.add(scene); },
    (error: unknown) => {
      loading.delete(scene);
      throw error;
    },
  );
  loading.set(scene, request);
  return request;
}

export function canPreloadCourtyardInterior(): boolean {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
  }).connection;
  return !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '') &&
    (connection?.downlink === undefined || connection.downlink >= 1);
}
