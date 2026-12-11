import { stopImageUrls, type VirtualTour } from '@/src/data/virtualTours';

export interface PanoramaSource {
  url: string;
  /** Fotoğraf yok veya yüklenemedi; düz renkli yer tutucu kullanılıyor. */
  placeholder: boolean;
}

const sources = new Map<string, Promise<PanoramaSource>>();
const placeholders = new Map<string, string>();
let maxTextureSize: number | null = null;

function probe(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0);
    image.onerror = () => resolve(false);
    image.src = url;
  });
}

/** WebGL'in desteklediği en büyük doku kenarı (bir kez ölçülür). */
function getMaxTextureSize(): number {
  if (maxTextureSize !== null) return maxTextureSize;
  maxTextureSize = 0;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl');
    if (gl && 'getParameter' in gl) {
      maxTextureSize = Number((gl as WebGLRenderingContext).getParameter((gl as WebGLRenderingContext).MAX_TEXTURE_SIZE)) || 0;
      (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    maxTextureSize = 0;
  }
  return maxTextureSize;
}

/** 8K görsel yalnızca büyük dokuyu destekleyen ve geniş ekranlı cihazlarda denenir. */
function wantsLargeImage(): boolean {
  const longest = Math.max(window.screen?.width ?? 0, window.screen?.height ?? 0, window.innerWidth);
  return longest * (window.devicePixelRatio || 1) >= 2560 && getMaxTextureSize() >= 8192;
}

/** Fotoğraf yokken kullanılan, gök ve zemini ayıran düz renkli eşdikdörtgensel görsel. */
function placeholderUrl(tour: VirtualTour): string {
  const cached = placeholders.get(tour.id);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = tour.placeholder.sky;
    context.fillRect(0, 0, 1024, 256);
    context.fillStyle = tour.placeholder.ground;
    context.fillRect(0, 256, 1024, 256);
  }
  let url = '';
  try {
    url = canvas.toDataURL('image/png');
  } catch {
    url = '';
  }
  placeholders.set(tour.id, url);
  return url;
}

/** Durağın görselini çözer; sonuç önbelleğe alınır, aynı durak iki kez indirilmez. */
export function resolveStopImage(tour: VirtualTour, stopId: string): Promise<PanoramaSource> {
  const key = tour.id + '/' + stopId;
  let source = sources.get(key);
  if (!source) {
    const { standard, large } = stopImageUrls(tour, stopId);
    source = (async () => {
      if (wantsLargeImage() && await probe(large)) return { url: large, placeholder: false };
      if (await probe(standard)) return { url: standard, placeholder: false };
      return { url: placeholderUrl(tour), placeholder: true };
    })();
    sources.set(key, source);
  }
  return source;
}
