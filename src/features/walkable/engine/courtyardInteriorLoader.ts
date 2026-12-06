import { PRODUCTION_HALL, isProductionCenterScene, type ProductionCenterScene } from '@/src/data/productionCenter';
import { PRESS_CLUB } from '@/src/data/pressClub';
import { LIFT_ROOMS } from '@/src/data/liftRooms';
import { preloadPressClub } from './pressClubSceneRenderer';
import { preloadTravelClub } from './travelClubSceneRenderer';
import { preloadWorkshop } from './workshopSceneRenderer';
import {
  isEnglishClassroomAssetsReady, isObservatoryAssetsReady, isSultanhaniAssetsReady, isWalkableImageReady,
  preloadEnglishClassroomAssets, preloadObservatoryAssets,
  preloadSultanhaniAssets, preloadWalkableImages,
} from './assetLoader';

export type CourtyardInterior = 'classroom' | 'discovery_classroom' | 'production_center' | 'observatory_classroom' | 'cami_avlusu';

export const courtyardInteriorByZone: Partial<Record<string, CourtyardInterior>> = {
  'enter-english': 'classroom',
  'enter-discovery': 'discovery_classroom',
  'enter-library': 'production_center',
  'enter-journey': 'observatory_classroom',
  'enter-kiosk': 'cami_avlusu',
};

export const interiorRenderers: {
  classroom?: typeof import('./classroomSceneRenderer');
  discovery?: typeof import('./discoveryClassroomSceneRenderer');
  production?: typeof import('./productionCenterSceneRenderer');
  observatory?: typeof import('./observatoryClassroomSceneRenderer');
  mosque?: typeof import('./mosqueSceneRenderer');
  observatoryConfig?: typeof import('@/src/data/observatoryClassroomConfig');
} = {};

export type DoorInterior = CourtyardInterior | ProductionCenterScene;

const loadRenderers: Record<CourtyardInterior, () => Promise<void>> = {
  classroom: async () => {
    interiorRenderers.classroom = await import('./classroomSceneRenderer');
  },
  discovery_classroom: async () => {
    interiorRenderers.discovery = await import('./discoveryClassroomSceneRenderer');
  },
  production_center: async () => {
    interiorRenderers.production = await import('./productionCenterSceneRenderer');
  },
  cami_avlusu: async () => {
    interiorRenderers.mosque = await import('./mosqueSceneRenderer');
  },
  observatory_classroom: async () => {
    [interiorRenderers.observatory, interiorRenderers.observatoryConfig] = await Promise.all([
      import('./observatoryClassroomSceneRenderer'),
      import('@/src/data/observatoryClassroomConfig'),
    ]);
  },
};

const prefetchPanels: Partial<Record<DoorInterior, () => Promise<unknown>>> = {
  classroom: () => Promise.all([
    import('../components/SmartBoardModal'),
    import('../components/GradeBoardModal'),
    import('../components/TableStationModal'),
  ]),
  discovery_classroom: () => import('../components/DiscoveryCareerModal'),
  observatory_classroom: () => Promise.all([
    import('../components/ObservatoryClassroomOverlay'),
    import('../components/EarthSunMoonModal'),
    import('./celestialBodyTextures').then(({ preloadBodyTextures }) => preloadBodyTextures(['sun', 'earth', 'moon'])),
  ]),
};

const imageGroups: Record<DoorInterior, { load: () => Promise<void>; ready: () => boolean }> = {
  production_center: {
    load: () => interiorRenderers.production!.preloadProductionHall(),
    ready: () => isWalkableImageReady(PRODUCTION_HALL.image),
  },
  production_travel: { load: preloadTravelClub, ready: () => isWalkableImageReady(LIFT_ROOMS.production_travel.image) },
  production_workshop: { load: preloadWorkshop, ready: () => isWalkableImageReady(LIFT_ROOMS.production_workshop.image) },
  production_press: { load: preloadPressClub, ready: () => isWalkableImageReady(PRESS_CLUB.image) },
  classroom: { load: preloadEnglishClassroomAssets, ready: isEnglishClassroomAssetsReady },
  discovery_classroom: {
    load: async () => {
      const module = interiorRenderers.discovery!;
      module.preloadDiscoveryClassroom();
      await Promise.all([
        preloadWalkableImages([module.DISCOVERY_ROOM_ASSET_URL]),
        preloadSultanhaniAssets(),
      ]);
    },
    ready: () => Boolean(interiorRenderers.discovery &&
      isWalkableImageReady(interiorRenderers.discovery.DISCOVERY_ROOM_ASSET_URL)) && isSultanhaniAssetsReady(),
  },
  observatory_classroom: { load: preloadObservatoryAssets, ready: isObservatoryAssetsReady },
  cami_avlusu: {
    load: () => interiorRenderers.mosque!.preloadMosqueAssets(),
    ready: () => interiorRenderers.mosque?.areMosqueAssetsReady() ?? false,
  },
};

const rendererReady = new Set<CourtyardInterior>();
const rendererRequests = new Map<CourtyardInterior, Promise<void>>();
const interiorRequests = new Map<CourtyardInterior, Promise<void>>();
const requestedPanels = new Set<DoorInterior>();
let activeImageGroup: Promise<void> | undefined;

function prepareRenderer(scene: CourtyardInterior): Promise<void> {
  const previous = rendererRequests.get(scene);
  if (previous) return previous;
  const request = loadRenderers[scene]().then(() => {
    rendererReady.add(scene);
  }).catch((error: unknown) => {
    rendererRequests.delete(scene);
    throw error;
  });
  rendererRequests.set(scene, request);
  return request;
}

function needsRenderer(scene: DoorInterior): scene is CourtyardInterior {
  return scene === 'production_center' || !isProductionCenterScene(scene);
}

async function prepareDoorImages(scene: DoorInterior, stillNeeded: () => boolean): Promise<void> {
  while (stillNeeded()) {
    const prefetchPanel = prefetchPanels[scene];
    if (prefetchPanel && !requestedPanels.has(scene)) {
      requestedPanels.add(scene);
      void prefetchPanel().catch((error: unknown) => {
        requestedPanels.delete(scene);
        console.warn('[walkable] Bina paneli önyüklenemedi.', error);
      });
    }
    if (imageGroups[scene].ready()) return;
    if (activeImageGroup) {
      await activeImageGroup;
      continue;
    }
    activeImageGroup = imageGroups[scene].load().finally(() => {
      activeImageGroup = undefined;
    });
    return activeImageGroup;
  }
}

export function isDoorInteriorReady(scene: DoorInterior): boolean {
  return (!needsRenderer(scene) || rendererReady.has(scene)) && imageGroups[scene].ready();
}

export function prepareCourtyardInterior(scene: CourtyardInterior): Promise<void> {
  const previous = interiorRequests.get(scene);
  if (previous) return previous;
  const request = prefetchDoorInterior(scene, () => true)
    .catch((error: unknown) => {
      interiorRequests.delete(scene);
      throw error;
    });
  interiorRequests.set(scene, request);
  return request;
}

export async function prefetchDoorInterior(scene: DoorInterior, stillNearby: () => boolean): Promise<void> {
  if (!stillNearby()) return;
  if (needsRenderer(scene)) await prepareRenderer(scene);
  await prepareDoorImages(scene, stillNearby);
}

export const DOOR_ENTRY_TIMEOUT_MS = 8000;

export async function prepareDoorEntry(
  scene: DoorInterior,
  stillAtDoor: () => boolean,
  waitForImages = true,
): Promise<void> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let waiting = true;
  try {
    await Promise.race([
      waitForImages
        ? prefetchDoorInterior(scene, () => waiting && stillAtDoor())
        : needsRenderer(scene) ? prepareRenderer(scene) : Promise.resolve(),
      new Promise<void>((resolve) => { timeout = setTimeout(resolve, DOOR_ENTRY_TIMEOUT_MS); }),
    ]);
    // Renderers and scene geometry must exist even when the image deadline expires.
    if ((needsRenderer(scene) && !rendererReady.has(scene)) ||
        (scene === 'cami_avlusu' && waitForImages && !isDoorInteriorReady(scene))) {
      throw new Error('Bina sahnesi yüklenemedi.');
    }
  } finally {
    waiting = false;
    clearTimeout(timeout);
  }
}

export function canPreloadCourtyardInterior(): boolean {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string; downlink?: number };
  }).connection;
  return !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '') &&
    (connection?.downlink === undefined || connection.downlink >= 1);
}
