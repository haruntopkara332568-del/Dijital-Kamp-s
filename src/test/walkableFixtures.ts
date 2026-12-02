import { vi } from 'vitest';

export async function withReadyWalkableImages(preload: () => Promise<void>) {
  // jsdom does not decode the game's assets. Keep the real grouped loader and cache.
  const images = vi.spyOn(globalThis, 'Image').mockImplementation(function () {
    return { complete: true, naturalWidth: 1024, naturalHeight: 768 } as HTMLImageElement;
  });
  try {
    await preload();
  } finally {
    images.mockRestore();
  }
}
