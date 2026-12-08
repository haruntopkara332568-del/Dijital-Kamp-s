import {
  MARINE_AREAS,
  MARINE_CAMERA_CONFIG,
  MARINE_CREATURES,
  type MarineAreaId,
  type MarineCreatureDefinition,
  type MarineCreatureId,
  type NormalizedBox,
} from '@/src/data/marineBiologistContent';

export interface CameraState {
  /** Görüntü alanı merkez X (0..1) */
  x: number;
  /** Görüntü alanı merkez Y (0..1) */
  y: number;
  /** Yakınlaştırma (1..2) */
  zoom: number;
}

export interface CameraViewport {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface SavedObservation {
  creatureId: MarineCreatureId;
  areaId: MarineAreaId;
  photoDataUrl: string;
  recordedAt: number;
}

export type PhotoCaptureEvaluation =
  | { ok: true; creatureId: MarineCreatureId; coverage: number }
  | { ok: false; reason: 'no_creature' }
  | { ok: false; reason: 'zoom_too_low'; creatureId: MarineCreatureId; coverage: number };

export interface HintTarget {
  creature: MarineCreatureDefinition;
  dx: number;
  dy: number;
  inViewport: boolean;
}

export function createInitialCamera(): CameraState {
  return { x: 0.5, y: 0.54, zoom: MARINE_CAMERA_CONFIG.minZoom };
}

export function clampCamera(camera: CameraState): CameraState {
  const zoom = Math.max(
    MARINE_CAMERA_CONFIG.minZoom,
    Math.min(MARINE_CAMERA_CONFIG.maxZoom, Number(camera.zoom.toFixed(2))),
  );
  const halfW = (MARINE_CAMERA_CONFIG.baseViewportWidth / zoom) / 2;
  const halfH = (MARINE_CAMERA_CONFIG.baseViewportHeight / zoom) / 2;

  return {
    x: Math.max(halfW, Math.min(1 - halfW, camera.x)),
    y: Math.max(halfH, Math.min(1 - halfH, camera.y)),
    zoom,
  };
}

export function getCameraViewport(camera: CameraState): CameraViewport {
  const clamped = clampCamera(camera);
  const width = MARINE_CAMERA_CONFIG.baseViewportWidth / clamped.zoom;
  const height = MARINE_CAMERA_CONFIG.baseViewportHeight / clamped.zoom;

  return {
    left: clamped.x - width / 2,
    top: clamped.y - height / 2,
    width,
    height,
  };
}

export function panCamera(camera: CameraState, dx: number, dy: number): CameraState {
  return clampCamera({
    ...camera,
    x: camera.x + dx / camera.zoom,
    y: camera.y + dy / camera.zoom,
  });
}

export function setCameraZoom(camera: CameraState, zoom: number): CameraState {
  return clampCamera({ ...camera, zoom });
}

export function toggleCameraZoom(camera: CameraState): CameraState {
  const targetZoom =
    camera.zoom >= MARINE_CAMERA_CONFIG.minPhotoZoom
      ? MARINE_CAMERA_CONFIG.minZoom
      : MARINE_CAMERA_CONFIG.maxZoom;
  return clampCamera({ ...camera, zoom: targetZoom });
}

export function stepCameraZoom(camera: CameraState, direction: 'in' | 'out'): CameraState {
  const step = 0.6;
  const next = direction === 'in' ? camera.zoom + step : camera.zoom - step;
  return clampCamera({ ...camera, zoom: next });
}

/**
 * Verilen canlı kutusunun mevcut kamera görüntü alanı içinde kalan oranını (0..1) hesaplar.
 */
export function computeBoxCoverage(box: NormalizedBox, viewport: CameraViewport): number {
  const boxArea = box.w * box.h;
  if (boxArea <= 0) return 0;

  const x1 = Math.max(box.x, viewport.left);
  const y1 = Math.max(box.y, viewport.top);
  const x2 = Math.min(box.x + box.w, viewport.left + viewport.width);
  const y2 = Math.min(box.y + box.h, viewport.top + viewport.height);

  if (x2 <= x1 || y2 <= y1) return 0;
  return ((x2 - x1) * (y2 - y1)) / boxArea;
}

/**
 * Fotoğraf koşulunu değerlendirir:
 * - Çerçevede bir canlının en az %60'ı görünmelidir.
 * - Yakınlaştırma en az 1,6× olmalıdır.
 */
export function evaluatePhotoCapture(
  areaId: MarineAreaId,
  camera: CameraState,
  creatures: readonly MarineCreatureDefinition[] = MARINE_CREATURES,
): PhotoCaptureEvaluation {
  const viewport = getCameraViewport(camera);
  const inArea = creatures.filter((item) => item.areaId === areaId);

  let bestCreature: MarineCreatureDefinition | null = null;
  let bestCoverage = 0;

  for (const creature of inArea) {
    const coverage = computeBoxCoverage(creature.box, viewport);
    if (coverage > bestCoverage) {
      bestCoverage = coverage;
      bestCreature = creature;
    }
  }

  if (!bestCreature || bestCoverage < MARINE_CAMERA_CONFIG.minCreatureCoverage) {
    return { ok: false, reason: 'no_creature' };
  }

  if (camera.zoom < MARINE_CAMERA_CONFIG.minPhotoZoom) {
    return {
      ok: false,
      reason: 'zoom_too_low',
      creatureId: bestCreature.id,
      coverage: bestCoverage,
    };
  }

  return {
    ok: true,
    creatureId: bestCreature.id,
    coverage: bestCoverage,
  };
}

/**
 * İpucu için mevcut alandaki en yakın fotoğraflanmamış canlıyı bulur.
 */
export function findHintTarget(
  areaId: MarineAreaId,
  camera: CameraState,
  observations: Partial<Record<MarineCreatureId, SavedObservation>>,
  creatures: readonly MarineCreatureDefinition[] = MARINE_CREATURES,
): HintTarget | null {
  const inArea = creatures.filter((item) => item.areaId === areaId);
  if (inArea.length === 0) return null;

  const unrecorded = inArea.filter((item) => !observations[item.id]);
  const pool = unrecorded.length > 0 ? unrecorded : inArea;
  const viewport = getCameraViewport(camera);

  let nearest = pool[0];
  let nearestDist = Infinity;

  for (const creature of pool) {
    const cx = creature.box.x + creature.box.w / 2;
    const cy = creature.box.y + creature.box.h / 2;
    const dist = Math.hypot(cx - camera.x, cy - camera.y);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = creature;
    }
  }

  const cx = nearest.box.x + nearest.box.w / 2;
  const cy = nearest.box.y + nearest.box.h / 2;
  const coverage = computeBoxCoverage(nearest.box, viewport);

  return {
    creature: nearest,
    dx: cx - camera.x,
    dy: cy - camera.y,
    inViewport: coverage >= MARINE_CAMERA_CONFIG.minCreatureCoverage,
  };
}

export function evaluateIdentificationChoice(
  capturedCreatureId: MarineCreatureId,
  chosenCreatureId: MarineCreatureId,
): boolean {
  return capturedCreatureId === chosenCreatureId;
}

export function evaluateMapZoneChoice(
  expectedAreaId: MarineAreaId,
  chosenAreaId: MarineAreaId,
): boolean {
  return expectedAreaId === chosenAreaId;
}

export function isDuplicateObservation(
  observations: Partial<Record<MarineCreatureId, SavedObservation>>,
  creatureId: MarineCreatureId,
): boolean {
  return Boolean(observations[creatureId]);
}

export function resolveDuplicatePhoto(
  observations: Partial<Record<MarineCreatureId, SavedObservation>>,
  incoming: SavedObservation,
  decision: 'save_new' | 'keep_old',
): Partial<Record<MarineCreatureId, SavedObservation>> {
  if (decision === 'keep_old' && observations[incoming.creatureId]) {
    return observations;
  }
  return {
    ...observations,
    [incoming.creatureId]: incoming,
  };
}

export function hasAllAreasRecorded(
  observations: Partial<Record<MarineCreatureId, SavedObservation>>,
): boolean {
  const recordedAreas = new Set<MarineAreaId>();
  for (const obs of Object.values(observations)) {
    if (obs) recordedAreas.add(obs.areaId);
  }
  return MARINE_AREAS.every((area) => recordedAreas.has(area.id));
}
