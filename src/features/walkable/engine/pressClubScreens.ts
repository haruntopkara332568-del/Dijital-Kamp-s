import {
  PRESS_SCREEN_FADE_MS,
  PRESS_SCREEN_HEADLINE,
  PRESS_SCREEN_PHOTOS,
  PRESS_SCREEN_SLIDE_MS,
  PRESS_SCREEN_SOURCE,
  PRESS_SCREEN_TEXT,
  PRESS_SCREENS,
  pressScreenSlideIndex,
  type PressScreenDefinition,
  type ScreenPoint,
  type ScreenQuad,
} from '@/src/data/pressScreens';
import { isReducedMotion } from '@/src/services/accessibilityRuntime';
import { createQuadHomography, projectNormalized } from './courtyardPerspective';
import { getLoadedAsset } from './assetLoader';

/**
 * Basın ve Yayın Kulübü ekranları: her ekranın içeriği küçük bir tuvale çizilir ve
 * fotoğraftaki ekranın perspektif dörtgenine yerleştirilir. Oda fotoğrafı ile ekranlar
 * tek bir önbellek tuvalinde birleştirilir; bu tuval yalnız fotoğraf değişirken ya da
 * geçiş sürerken yeniden çizilir.
 */

const NAVY = '#1b3152';
const TEAL = '#0e768a';
const PAPER = '#fffdf8';
const INK = '#172b47';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, sans-serif';

type Canvas = HTMLCanvasElement;

function makeCanvas(width: number, height: number): Canvas | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d') ? canvas : null;
}

/** Metni verilen genişliğe sığacak satırlara böler; satır sayısı sınırını aşanı "…" ile bitirir. */
export function wrapLines(
  measure: (text: string) => number,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (measure(next) <= maxWidth || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && measure(`${last}…`) > maxWidth) last = last.slice(0, -1).trimEnd();
  kept[maxLines - 1] = `${last}…`;
  return kept;
}

/** Görseli kutuyu dolduracak biçimde (cover) kırparak çizer; görsel yoksa sakin bir zemin çizer. */
function drawCover(ctx: CanvasRenderingContext2D, src: string, x: number, y: number, w: number, h: number) {
  const image = getLoadedAsset(src);
  if (!image) {
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#a9c8e8');
    sky.addColorStop(0.55, '#e7eef4');
    sky.addColorStop(1, '#efe6d6');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    return;
  }
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (image.naturalWidth - sw) / 2;
  const sy = (image.naturalHeight - sh) / 2;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
}

function drawCaption(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, h: number, size: number) {
  const band = ctx.createLinearGradient(0, y, 0, y + h);
  band.addColorStop(0, 'rgba(20, 37, 62, 0)');
  band.addColorStop(0.45, 'rgba(20, 37, 62, 0.72)');
  band.addColorStop(1, 'rgba(20, 37, 62, 0.88)');
  ctx.fillStyle = band;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PAPER;
  ctx.font = `600 ${size}px ${SANS}`;
  ctx.textBaseline = 'alphabetic';
  const pad = size * 0.8;
  const lines = wrapLines((t) => ctx.measureText(t).width, text, w - pad * 2, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, x + pad, y + h - pad * 0.7 - (lines.length - 1 - i) * size * 1.2);
  });
}

function drawHeadlineSlide(ctx: CanvasRenderingContext2D, w: number, h: number, photoIndex: number) {
  const photo = PRESS_SCREEN_PHOTOS[photoIndex];
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);

  const bandH = Math.round(h * 0.1);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, w, bandH);
  ctx.fillStyle = PAPER;
  ctx.font = `700 ${Math.round(bandH * 0.5)}px ${SERIF}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(PRESS_SCREEN_TEXT.paper, w * 0.04, bandH / 2);
  ctx.font = `700 ${Math.round(bandH * 0.38)}px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9fe3ec';
  ctx.fillText(PRESS_SCREEN_TEXT.headlineKicker, w * 0.96, bandH / 2);
  ctx.textAlign = 'left';

  const titleSize = Math.round(h * 0.085);
  ctx.font = `700 ${titleSize}px ${SERIF}`;
  ctx.fillStyle = INK;
  ctx.textBaseline = 'alphabetic';
  const titleLines = wrapLines((t) => ctx.measureText(t).width, PRESS_SCREEN_HEADLINE.title, w * 0.92, 2);
  let y = bandH + titleSize * 1.15;
  for (const line of titleLines) {
    ctx.fillText(line, w * 0.04, y);
    y += titleSize * 1.1;
  }

  const photoY = Math.round(y - titleSize * 0.45);
  const footH = Math.round(h * 0.075);
  const photoH = h - photoY - footH;
  drawCover(ctx, photo.src, 0, photoY, w, photoH);
  drawCaption(ctx, photo.label, 0, photoY + photoH * 0.62, w, photoH * 0.38, Math.round(h * 0.048));

  ctx.fillStyle = TEAL;
  ctx.fillRect(0, h - footH, w, footH);
  ctx.fillStyle = PAPER;
  ctx.font = `600 ${Math.round(footH * 0.46)}px ${SANS}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(PRESS_SCREEN_TEXT.where, w * 0.04, h - footH / 2);
}

function drawPhotoSlide(ctx: CanvasRenderingContext2D, w: number, h: number, photoIndex: number) {
  const photo = PRESS_SCREEN_PHOTOS[photoIndex];
  drawCover(ctx, photo.src, 0, 0, w, h);
  drawCaption(ctx, photo.label, 0, h * 0.6, w, h * 0.4, Math.round(Math.min(w, h) * 0.075));
}

function drawFactSlide(ctx: CanvasRenderingContext2D, w: number, h: number, photoIndex: number) {
  const photo = PRESS_SCREEN_PHOTOS[photoIndex];
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  const photoW = Math.round(w * 0.42);
  drawCover(ctx, photo.src, 0, 0, photoW, h);

  const x = photoW + w * 0.05;
  const textW = w - x - w * 0.04;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = TEAL;
  const kickerSize = Math.round(h * 0.085);
  ctx.font = `700 ${kickerSize}px ${SANS}`;
  ctx.fillText(PRESS_SCREEN_TEXT.factKicker, x, h * 0.2);

  const factSize = Math.round(h * 0.095);
  ctx.font = `700 ${factSize}px ${SERIF}`;
  ctx.fillStyle = INK;
  const lines = wrapLines((t) => ctx.measureText(t).width, photo.fact, textW, 4);
  lines.forEach((line, i) => ctx.fillText(line, x, h * 0.36 + i * factSize * 1.22));

  ctx.font = `500 ${Math.round(h * 0.06)}px ${SANS}`;
  ctx.fillStyle = '#4b5a6e';
  const labelLines = wrapLines((t) => ctx.measureText(t).width, photo.label, textW, 2);
  labelLines.forEach((line, i) => ctx.fillText(line, x, h * 0.86 + (i - labelLines.length + 1) * h * 0.075));
}

function drawSlide(ctx: CanvasRenderingContext2D, screen: PressScreenDefinition, photoIndex: number) {
  const { width: w, height: h } = screen.texture;
  ctx.save();
  if (screen.layout === 'headline') drawHeadlineSlide(ctx, w, h, photoIndex);
  else if (screen.layout === 'fact') drawFactSlide(ctx, w, h, photoIndex);
  else drawPhotoSlide(ctx, w, h, photoIndex);
  ctx.restore();
}

/** Kaynak üçgeni hedef üçgene eşleyen afin dönüşümle görseli çizer (hedefe kırpılmış). */
function drawTriangle(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  s0: ScreenPoint, s1: ScreenPoint, s2: ScreenPoint,
  d0: ScreenPoint, d1: ScreenPoint, d2: ScreenPoint,
) {
  const sx1 = s1.x - s0.x, sy1 = s1.y - s0.y, sx2 = s2.x - s0.x, sy2 = s2.y - s0.y;
  const det = sx1 * sy2 - sx2 * sy1;
  if (Math.abs(det) < 1e-9) return;
  const dx1 = d1.x - d0.x, dy1 = d1.y - d0.y, dx2 = d2.x - d0.x, dy2 = d2.y - d0.y;
  const a = (dx1 * sy2 - dx2 * sy1) / det;
  const c = (dx2 * sx1 - dx1 * sx2) / det;
  const b = (dy1 * sy2 - dy2 * sy1) / det;
  const d = (dy2 * sx1 - dy1 * sx2) / det;
  const e = d0.x - a * s0.x - c * s0.y;
  const f = d0.y - b * s0.x - d * s0.y;

  // Komşu üçgenler arasında ince çizgi kalmasın diye kırpma alanı yarım piksel genişletilir.
  const cx = (d0.x + d1.x + d2.x) / 3;
  const cy = (d0.y + d1.y + d2.y) / 3;
  const grow = (p: ScreenPoint) => {
    const len = Math.hypot(p.x - cx, p.y - cy) || 1;
    return { x: p.x + ((p.x - cx) / len) * 0.9, y: p.y + ((p.y - cy) / len) * 0.9 };
  };
  const g0 = grow(d0), g1 = grow(d1), g2 = grow(d2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(g0.x, g0.y);
  ctx.lineTo(g1.x, g1.y);
  ctx.lineTo(g2.x, g2.y);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(image, 0, 0);
  ctx.restore();
}

/** Dikdörtgen dokuyu perspektif dörtgene ızgara üçgenleriyle yerleştirir. */
export function drawTextureInQuad(
  ctx: CanvasRenderingContext2D,
  texture: Canvas,
  quad: ScreenQuad,
  grid: { cols: number; rows: number },
) {
  const [topLeft, topRight, bottomRight, bottomLeft] = quad;
  const matrix = createQuadHomography({ topLeft, topRight, bottomRight, bottomLeft });
  const { width: w, height: h } = texture;
  const { cols, rows } = grid;
  const at = (i: number, j: number) => projectNormalized(matrix, i / cols, j / rows);
  const src = (i: number, j: number) => ({ x: (i / cols) * w, y: (j / rows) * h });
  // İki kez çizilir: üçgen kenarlarındaki yarı saydam yumuşatma alttaki eski görüntüyü göstermesin.
  for (let pass = 0; pass < 2; pass++) for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const p00 = at(i, j), p10 = at(i + 1, j), p11 = at(i + 1, j + 1), p01 = at(i, j + 1);
      const s00 = src(i, j), s10 = src(i + 1, j), s11 = src(i + 1, j + 1), s01 = src(i, j + 1);
      drawTriangle(ctx, texture, s00, s10, s11, p00, p10, p11);
      drawTriangle(ctx, texture, s00, s11, s01, p00, p11, p01);
    }
  }
}

/** Belirli bir anda dönüşün durumu: kaçıncı fotoğraf ve geçişin ilerleyişi (0–1). */
export function pressScreenTiming(elapsedMs: number, reducedMotion: boolean) {
  const slideNumber = Math.floor(Math.max(0, elapsedMs) / PRESS_SCREEN_SLIDE_MS);
  const intoSlide = Math.max(0, elapsedMs) - slideNumber * PRESS_SCREEN_SLIDE_MS;
  const fade = reducedMotion || slideNumber === 0 ? 1 : Math.min(1, intoSlide / PRESS_SCREEN_FADE_MS);
  return { slideNumber, fade };
}

interface ScreenCache {
  slides: Map<number, Canvas>;
  mix: Canvas | null;
}

const screenCaches = new Map<string, ScreenCache>();
let roomCache: Canvas | null = null;
let roomCacheKey = '';
let startedAt: number | null = null;

function slideCanvas(screen: PressScreenDefinition, photoIndex: number): Canvas | null {
  let cache = screenCaches.get(screen.id);
  if (!cache) {
    cache = { slides: new Map(), mix: null };
    screenCaches.set(screen.id, cache);
  }
  const ready = Boolean(getLoadedAsset(PRESS_SCREEN_PHOTOS[photoIndex].src));
  const cached = cache.slides.get(photoIndex);
  if (cached && cached.dataset.ready === 'true') return cached;
  const canvas = cached ?? makeCanvas(screen.texture.width, screen.texture.height);
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return null;
  drawSlide(ctx, screen, photoIndex);
  canvas.dataset.ready = String(ready);
  cache.slides.set(photoIndex, canvas);
  // Aynı anda en çok iki fotoğrafın dokusu tutulur.
  for (const key of cache.slides.keys()) {
    if (cache.slides.size <= 2) break;
    if (key !== photoIndex) cache.slides.delete(key);
  }
  return canvas;
}

function screenTexture(screen: PressScreenDefinition, slideNumber: number, fade: number): Canvas | null {
  const current = slideCanvas(screen, pressScreenSlideIndex(screen, slideNumber));
  if (!current || fade >= 1) return current;
  const previous = slideCanvas(screen, pressScreenSlideIndex(screen, slideNumber - 1));
  const cache = screenCaches.get(screen.id);
  if (!previous || !cache) return current;
  cache.mix ??= makeCanvas(screen.texture.width, screen.texture.height);
  const ctx = cache.mix?.getContext('2d');
  if (!cache.mix || !ctx) return current;
  ctx.globalAlpha = 1;
  ctx.drawImage(previous, 0, 0);
  ctx.globalAlpha = fade;
  ctx.drawImage(current, 0, 0);
  ctx.globalAlpha = 1;
  return cache.mix;
}

/**
 * Oda fotoğrafını ve üzerindeki dönen ekranları içeren tuvali verir. Fotoğraf henüz
 * yüklenmediyse null döner.
 */
export function pressClubRoomCanvas(roomImage: HTMLImageElement, now: number): Canvas | null {
  startedAt ??= now;
  const { slideNumber, fade } = pressScreenTiming(now - startedAt, isReducedMotion());
  const ready = PRESS_SCREENS.map((screen) =>
    getLoadedAsset(PRESS_SCREEN_PHOTOS[pressScreenSlideIndex(screen, slideNumber)].src) ? 1 : 0).join('');
  const key = `${slideNumber}:${fade.toFixed(3)}:${ready}`;
  if (roomCache && key === roomCacheKey) return roomCache;

  roomCache ??= makeCanvas(PRESS_SCREEN_SOURCE.width, PRESS_SCREEN_SOURCE.height);
  const ctx = roomCache?.getContext('2d');
  if (!roomCache || !ctx) return null;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(roomImage, 0, 0, PRESS_SCREEN_SOURCE.width, PRESS_SCREEN_SOURCE.height);
  for (const screen of PRESS_SCREENS) {
    const texture = screenTexture(screen, slideNumber, fade);
    if (texture) drawTextureInQuad(ctx, texture, screen.quad, screen.grid);
  }
  roomCacheKey = key;
  return roomCache;
}

/** Sonraki fotoğrafların ekranda beklemeden görünmesi için görselleri önceden ister. */
export function pressScreenPhotoUrls(): string[] {
  return PRESS_SCREEN_PHOTOS.map((photo) => photo.src);
}
