import type { CelestialBodyId } from '@/src/data/earthSunMoonActivity';

export interface BodyTexture {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/**
 * Gök cismi yüzey dokuları görselden gelir ve ana iş parçacığını bloklamadan yüklenir.
 * Görsel yüklenemezse hasBodyTextureFailed true olur; çağıran taraf eski kodla üretilen dokuya düşer.
 * Ay: Ay Gezgini'ndeki 4096×2048 dokunun 1024×512 kopyası (aynı yönelim, Dünya'ya bakan yüz ortada).
 */
const SOURCES: Record<CelestialBodyId, { url: string; width: number; height: number }> = {
  earth: { url: '/assets/walkable/earth/surface.webp', width: 1024, height: 512 },
  moon: { url: '/assets/walkable/moon/surface-1k.webp', width: 1024, height: 512 },
  sun: { url: '/assets/walkable/sun/surface.webp', width: 512, height: 256 },
};

const ready = new Map<CelestialBodyId, BodyTexture>();
const failed = new Set<CelestialBodyId>();
const pending = new Map<CelestialBodyId, Promise<void>>();
const listeners = new Set<(id: CelestialBodyId) => void>();

function notify(id: CelestialBodyId) {
  for (const listener of listeners) listener(id);
}

async function loadTexture(id: CelestialBodyId): Promise<BodyTexture> {
  const { url, width, height } = SOURCES[id];
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Doku çizim alanı açılamadı.');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);
  return { width, height, data: ctx.getImageData(0, 0, width, height).data };
}

export function getBodyTexture(id: CelestialBodyId): BodyTexture | null {
  return ready.get(id) ?? null;
}

export function hasBodyTextureFailed(id: CelestialBodyId): boolean {
  return failed.has(id);
}

export function preloadBodyTextures(ids: readonly CelestialBodyId[]): Promise<void> {
  const requests = ids.map((id) => {
    if (ready.has(id) || failed.has(id)) return Promise.resolve();
    let request = pending.get(id);
    if (!request) {
      request = loadTexture(id).then(
        (texture) => { ready.set(id, texture); },
        () => { failed.add(id); },
      ).finally(() => {
        pending.delete(id);
        notify(id);
      });
      pending.set(id, request);
    }
    return request;
  });
  return Promise.all(requests).then(() => undefined);
}

export function subscribeBodyTextures(listener: (id: CelestialBodyId) => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
