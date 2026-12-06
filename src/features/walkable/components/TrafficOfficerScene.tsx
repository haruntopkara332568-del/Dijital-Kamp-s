import { useEffect, useRef } from 'react';
import { TRAFFIC_OFFICER as content } from '@/src/data/trafficOfficerContent';
import { STUDENT_ATLAS_FRAME, type getStudentCharacter } from '@/src/data/studentCharacters';
import { getLoadedAsset, loadWalkableImage } from '../engine/assetLoader';
import type { TrafficOfficerSession } from '../useTrafficOfficer';

export function preloadTrafficOfficer() {
  return Promise.allSettled([content.street, content.poses, content.backPoses].map(loadWalkableImage));
}

type Character = NonNullable<ReturnType<typeof getStudentCharacter>>;
type Context = CanvasRenderingContext2D;
type Pose = { x: number; y: number; width: number; height: number; footX: number };

const width = 896;
const height = 504;
const roadExtensionStart = 391;
const roadExtensionHeight = (height - roadExtensionStart) * 2;
const crossingY = 350;
const stopLineY = 312;
const laneVanishingPoint = { x: width / 2 + 11, y: 240 };
const laneSlope = 1.02;
const police = { x: 202, y: 405 };
const childStart = { x: 328, y: 429 };
const childPost = { x: 276, y: 405 };
const colors = [['#3a8ead', '#e6a735'], ['#db6661', '#3a8ead'], ['#e6a735', '#db6661']];
const walkFrames = [1, 2, 3, 2];

function loadPixels(image: HTMLImageElement, x = 0, y = 0, w = image.naturalWidth, h = image.naturalHeight) {
  const buffer = document.createElement('canvas');
  buffer.width = w;
  buffer.height = h;
  const ctx = buffer.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, x, y, w, h, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h).data;
}

const strips = new WeakMap<HTMLImageElement, Pose[]>();

function readStrip(image: HTMLImageElement) {
  const cached = strips.get(image);
  if (cached) return cached;
  const poses: Pose[] = [];
  const w = image.naturalWidth;
  const h = image.naturalHeight;
  const pixels = loadPixels(image);
  if (!pixels) return poses;

  const top = new Uint16Array(w).fill(h);
  const bottom = new Uint16Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (pixels[(y * w + x) * 4 + 3] <= 32) continue;
      top[x] = Math.min(top[x], y);
      bottom[x] = y + 1;
    }
  }

  // Every transparent gutter separates two poses. Feet set a stable center even when an arm is raised.
  let x = 0;
  while (x < w) {
    if (!bottom[x]) { x++; continue; }
    const left = x;
    let minY = h;
    let maxY = 0;
    while (x < w && bottom[x]) {
      minY = Math.min(minY, top[x]);
      maxY = Math.max(maxY, bottom[x]);
      x++;
    }
    if (maxY - minY < h / 2) continue;
    const shoeLine = maxY - (maxY - minY) * 0.055;
    let leftShoe = left;
    let rightShoe = x - 1;
    while (leftShoe < rightShoe && bottom[leftShoe] < shoeLine) leftShoe++;
    while (rightShoe > leftShoe && bottom[rightShoe] < shoeLine) rightShoe--;
    poses.push({ x: left, y: minY, width: x - left, height: maxY - minY, footX: (leftShoe + rightShoe) / 2 - left });
  }
  strips.set(image, poses);
  return poses;
}

function rect(ctx: Context, x: number, y: number, w: number, h: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function ellipse(ctx: Context, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function lerp(from: number, to: number, t: number) { return from + (to - from) * t; }
function smooth(t: number) { return t * t * (3 - 2 * t); }
function depth(y: number) { return Math.max(0.18, (y - 223) / 170); }

function drawRoadContinuation(canvas: HTMLCanvasElement, street: HTMLImageElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const horizonY = 244;
  const blendLength = 16;
  const textureWidth = street.naturalWidth;
  const textureScale = street.naturalHeight / height;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Sample the existing road before the foreground curb and extend its perspective to the lower edge.
  for (let row = 0; row < canvas.height; row++) {
    const distance = row / 2;
    const blend = Math.min(distance, blendLength);
    const sourceY = roadExtensionStart + .34 * distance + .66 * (blend - blend ** 2 / (2 * blendLength));
    const perspective = (roadExtensionStart + distance - horizonY) / (sourceY - horizonY);
    const rowWidth = canvas.width * perspective;
    ctx.drawImage(street, 0, sourceY * textureScale, textureWidth, textureScale / 2,
      (canvas.width - rowWidth) / 2, row, rowWidth, 1);
  }
}

function laneCenter(y: number) {
  return laneVanishingPoint.x + (y - laneVanishingPoint.y) * laneSlope;
}

function drawStopLine(ctx: Context) {
  const near = stopLineY + 7;
  const far = stopLineY + 3;
  ctx.fillStyle = '#f7f6ed';
  ctx.beginPath();
  ctx.moveTo(laneCenter(far) - 62, far);
  ctx.lineTo(laneCenter(far) + 62, far);
  ctx.lineTo(laneCenter(near) + 64, near);
  ctx.lineTo(laneCenter(near) - 64, near);
  ctx.closePath();
  ctx.fill();
}

function drawCar(ctx: Context, front: number, paint: string) {
  ctx.save();
  ctx.translate(laneCenter(front), front);
  const scale = depth(front) * 1.42;
  ctx.scale(scale, scale);
  ellipse(ctx, 0, -5, 51, 14, '#28344d59');
  rect(ctx, -43, -25, 15, 27, 5, '#263446');
  rect(ctx, 28, -25, 15, 27, 5, '#263446');
  rect(ctx, -36, -62, 72, 49, 14, paint);
  rect(ctx, -31, -57, 62, 28, 9, '#153e59');
  rect(ctx, -28, -54, 50, 15, 5, '#80b6cf');
  rect(ctx, -51, -36, 102, 34, 12, paint);
  rect(ctx, -42, -24, 19, 9, 4, '#fff5b7');
  rect(ctx, 23, -24, 19, 9, 4, '#fff5b7');
  rect(ctx, -18, -17, 36, 10, 4, '#223647');
  rect(ctx, -49, -9, 98, 5, 2, '#e6eaf0');
  ctx.restore();
}

function drawPolice(ctx: Context, front: boolean, raised: boolean) {
  const image = getLoadedAsset(front ? content.poses : content.backPoses);
  const pose = image && readStrip(image)[raised ? 1 : 0];
  const h = 112 * depth(police.y) / depth(405);
  ellipse(ctx, police.x, police.y + 2, 27, 6, '#26354760');
  if (image && pose) {
    const scale = h / pose.height;
    ctx.drawImage(image, pose.x, pose.y, pose.width, pose.height,
      police.x - pose.footX * scale, police.y - h, pose.width * scale, h);
    return;
  }
  ellipse(ctx, police.x, police.y - 91, 16, 19, '#172b49');
  rect(ctx, police.x - 20, police.y - 102, 40, 10, 4, '#11213b');
  rect(ctx, police.x - 18, police.y - 76, 36, 40, 7, '#172b49');
  rect(ctx, police.x - 16, police.y - 64, 32, 12, 3, '#eeb553');
  for (const dx of [-12, 5]) rect(ctx, police.x + dx, police.y - 39, 9, 39, 4, '#172b49');
  if (raised) rect(ctx, police.x + 14, police.y - 93, 11, 44, 5, '#172b49');
}

const { width: cellW, height: cellH } = STUDENT_ATLAS_FRAME;
type Row = 0 | 1 | 2 | 3;
type Outfit = { cap: boolean; vest: boolean };
type Measure = { top: number; bottom: number; headX: number; headW: number; bodyX: number; bodyW: number };
const atlasFrames = new WeakMap<HTMLImageElement, Map<number, Measure>>();

function frameMeasure(atlas: HTMLImageElement, col: number, row: Row): Measure {
  const key = row * STUDENT_ATLAS_FRAME.columns + col;
  let cache = atlasFrames.get(atlas);
  if (!cache) { cache = new Map(); atlasFrames.set(atlas, cache); }
  const cached = cache.get(key);
  if (cached) return cached;
  const pixels = loadPixels(atlas, col * cellW, row * cellH, cellW, cellH);
  let measure = { top: 5, bottom: 169, headX: 70, headW: 38, bodyX: 70, bodyW: 38 };
  if (pixels) {
    const span = (y: number) => {
      let start: number = cellW;
      let end = -1;
      for (let x = 0; x < cellW; x++) {
        if (pixels[(y * cellW + x) * 4 + 3] < 130) continue;
        start = Math.min(start, x);
        end = x;
      }
      return [start, end];
    };
    let top = 0;
    let bottom = cellH - 1;
    while (top < cellH && span(top)[1] < 0) top++;
    while (bottom > top && span(bottom)[1] < 0) bottom--;
    if (bottom > top) {
      const [hl, hr] = span(Math.round(lerp(top, bottom, .115)));
      const [bl, br] = span(Math.round(lerp(top, bottom, .43)));
      measure = {
        top, bottom, headX: hr >= hl ? (hl + hr) / 2 : 70, headW: hr >= hl ? hr - hl + 1 : 38,
        bodyX: br >= bl ? (bl + br) / 2 : 70, bodyW: br >= bl ? (br - bl + 1) * .66 : 38,
      };
    }
  }
  cache.set(key, measure);
  return measure;
}

function drawOutfit(ctx: Context, measure: Measure, outfit: Outfit, front: boolean) {
  const { top, bottom, headX, headW, bodyX, bodyW } = measure;
  const tall = bottom - top;
  if (outfit.vest) {
    const y = top + tall * .38;
    const half = bodyW / 2;
    const length = tall * .24;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bodyX - half * .78, y);
    ctx.lineTo(bodyX - half * .25, y - 2);
    ctx.lineTo(bodyX, y + length * .2);
    ctx.lineTo(bodyX + half * .25, y - 2);
    ctx.lineTo(bodyX + half * .78, y);
    ctx.lineTo(bodyX + half, y + length);
    ctx.lineTo(bodyX - half, y + length);
    ctx.closePath();
    ctx.clip();
    rect(ctx, bodyX - half, y - 2, bodyW, length + 2, 3, '#f68c2b');
    rect(ctx, bodyX - half, y + length * .49, bodyW, length * .14, 1, '#fff282');
    rect(ctx, bodyX - half, y + length * .76, bodyW, length * .13, 1, '#fff282');
    if (front) rect(ctx, bodyX - 1, y + length * .19, 2, length, 1, '#835232');
    ctx.restore();
  }
  if (outfit.cap) {
    const y = top + tall * .047;
    ellipse(ctx, headX, y, headW * .58, tall * .065, '#1e3553');
    ellipse(ctx, headX, y + tall * .041, headW * (front ? .58 : .49), tall * .029, '#0b1a31');
    rect(ctx, headX - headW * .45, y - 2, headW * .9, tall * .042, 2, '#30496c');
  }
}

function drawStudent(ctx: Context, character: Character, x: number, y: number, row: Row, col: number, outfit?: Outfit) {
  const atlas = getLoadedAsset(character.atlasUrl);
  if (!atlas) return;
  const measure = frameMeasure(atlas, col, row);
  const scale = (78 * character.scale * Math.min(1.1, depth(y))) / (measure.bottom - measure.top);
  ellipse(ctx, x, y + 1, scale * 29, scale * 8, '#24364d52');
  ctx.save();
  ctx.translate(x - cellW * scale / 2, y - measure.bottom * scale);
  ctx.scale(scale, scale);
  ctx.drawImage(atlas, col * cellW, row * cellH, cellW, cellH, 0, 0, cellW, cellH);
  if (outfit) drawOutfit(ctx, measure, outfit, row === 0);
  ctx.restore();
}

export function TrafficOfficerScene({ session, player, pedestrians, assetsReady, active }: {
  session: TrafficOfficerSession;
  player: Character;
  pedestrians: Character[];
  assetsReady: boolean;
  active: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const road = useRef<HTMLCanvasElement>(null);
  const phaseClock = useRef({ key: '', elapsed: 0 });
  const { state: { phase, round, cap, vest }, durationMs, reduced } = session;

  useEffect(() => {
    if (!assetsReady || !road.current) return;
    const street = getLoadedAsset(content.street);
    if (street) drawRoadContinuation(road.current, street);
  }, [assetsReady]);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !assetsReady) return;
    const key = phase + ':' + round;
    if (phaseClock.current.key !== key) phaseClock.current = { key, elapsed: 0 };
    const running = active && !reduced && (phase === 'approach' || phase === 'brake' || phase === 'cross'
      || phase === 'depart' || phase === 'walk');
    const isTraffic = ['approach', 'hold', 'brake', 'stopped', 'cross', 'depart'].includes(phase);
    const raised = phase === 'brake' || phase === 'stopped' || phase === 'cross';
    const facingFront = phase === 'opening' || phase === 'finish' || phase === 'done';
    const firstPedestrian = round * 2;
    const group = pedestrians.slice(firstPedestrian, firstPedestrian + (round === 2 ? 3 : 2));
    let last = performance.now();
    let request = 0;

    function draw(now: number) {
      if (!ctx) return;
      if (running) phaseClock.current.elapsed += Math.max(0, now - last);
      last = now;
      const elapsed = phaseClock.current.elapsed;
      const t = reduced ? 1 : Math.min(1, elapsed / (durationMs ?? 1));
      const frame = walkFrames[Math.floor(elapsed / 115) % walkFrames.length];
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, width, height);

      drawStopLine(ctx);

      if (isTraffic) {
        for (let i = 1; i >= 0; i--) {
          const initial = 246 - i * 7;
          const approach = 291 - i * 27;
          const stop = stopLineY - i * 30;
          const front = phase === 'approach' ? lerp(initial, approach, t)
            : phase === 'hold' ? approach
              : phase === 'brake' ? lerp(approach, stop, 1 - (1 - t) ** 2)
                : phase === 'depart' ? stop + (460 - i * 53) * t ** 1.18 : stop;
          if (front < height + 145) drawCar(ctx, front, colors[round][i]);
        }

        const eastbound = round !== 1;
        const startX = eastbound ? 149 : 760;
        const endX = eastbound ? 760 : 149;
        group.forEach((person, index) => {
          const progress = phase === 'depart' ? 1 : phase === 'cross'
            ? Math.max(0, Math.min(1, (t - index * .12) / (1 - (group.length - 1) * .12))) : 0;
          const offset = (eastbound ? -1 : 1) * index * 33;
          const x = lerp(startX + offset, endX - offset, progress);
          const walking = phase === 'cross' && progress > 0 && progress < 1 && !reduced;
          drawStudent(ctx, person, x, crossingY + (index % 2) * 14, eastbound ? 2 : 3, walking ? frame : 0);
        });
      }

      const walking = phase === 'walk';
      const offset = walking ? smooth(t) : round > 0 ? 1 : 0;
      drawStudent(ctx, player, lerp(childStart.x, childPost.x, offset), lerp(childStart.y, childPost.y, offset),
        facingFront ? 0 : 1, walking && !reduced && player.backWalkFrames ? frame : 0, { cap, vest });
      drawPolice(ctx, facingFront, round === 0 && raised);
      if (running && t < 1) request = window.requestAnimationFrame(draw);
    }

    draw(last);
    return () => window.cancelAnimationFrame(request);
  }, [active, assetsReady, cap, durationMs, pedestrians, phase, player, reduced, round, vest]);

  return (
    <>
      <canvas
        className="traffic-road-surface"
        width={width * 2}
        height={roadExtensionHeight}
        style={{ top: (roadExtensionStart / height * 100) + '%' }}
        ref={road}
        aria-hidden="true"
      />
      <canvas className="traffic-actors" width={width * 2} height={height * 2} ref={canvas} aria-hidden="true" />
    </>
  );
}

export type { Character };
