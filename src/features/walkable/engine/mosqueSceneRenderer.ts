import {
  MOSQUE_ARCADE_COLUMNS, MOSQUE_ARCADE_OBSERVATIONS, MOSQUE_ARCADE_STRIP, MOSQUE_DOME_OBSERVATIONS, MOSQUE_DROP_INTERVAL_MS, MOSQUE_HALL_LIGHT, MOSQUE_HALL_OBSERVATIONS, MOSQUE_ROOMS, MOSQUE_STOP_POINTS, MOSQUE_TAPS, MOSQUE_TILE,
  mosqueShadowDivisions, type MosqueLightPosition, type MosqueScene,
} from '@/src/data/mosque';
import { MOSQUE_VALUE_AREAS } from '@/src/data/mosqueContent';
import type { PlayerCharacter, Position } from '../types';
import { getLoadedAsset, isWalkableImageReady, loadWalkableImage } from './assetLoader';
import { drawCharacter } from './characterRenderer';
import { mosqueTileBoardImage } from './mosqueTilePattern';

const rooms = Object.values(MOSQUE_ROOMS);

export function preloadMosqueAssets() {
  return Promise.all(rooms.map(({ image }) => loadWalkableImage(image))).then(() => undefined);
}

export function areMosqueAssetsReady() {
  return rooms.every(({ image }) => isWalkableImageReady(image) && Boolean(getLoadedAsset(image)));
}

export function renderMosqueBackground(ctx: CanvasRenderingContext2D, scene: MosqueScene) {
  const room = MOSQUE_ROOMS[scene];
  const image = getLoadedAsset(room.image);
  if (image) ctx.drawImage(image, 0, 0, room.width, room.height);
}

/** Zemin yazısı durak adıdır; açık kapı kanatlarının arasına sığmayan eşik için kısa ad kullanılır. */
const SHORT_FLOOR_LABELS: Readonly<Record<string, string>> = { 'cami-durak-1': 'Eşik' };
export function mosqueFloorLabel({ stopId, name }: { stopId: string; name: string }): string {
  return SHORT_FLOOR_LABELS[stopId] ?? name;
}

const stopsByScene = {
  cami_avlusu: MOSQUE_STOP_POINTS.filter(({ scene }) => scene === 'cami_avlusu'),
  harim: MOSQUE_STOP_POINTS.filter(({ scene }) => scene === 'harim'),
};

// Duraktaki ad yazısı (D-037): çocuk halkada ne olduğunu adından anlar. Değer alanı
// yalnız yazının rengiyle taşınır; adı öğretmen kılavuzunda ve "Değer alanları" panelinde kalır.
// Zemin halkası ortak bileşenle çizilir. Ziyaret edilen durakta halkanın üstünde küçük bir onay işareti çizilir.
export function renderMosqueStops(ctx: CanvasRenderingContext2D, scene: MosqueScene, visited: ReadonlySet<string> = new Set()) {
  const { feetOffset, height } = MOSQUE_ROOMS[scene];
  for (const stop of stopsByScene[scene]) {
    const { approach: { x, y, radius }, valueArea, stopId } = stop;
    const label = mosqueFloorLabel(stop);
    const { color } = MOSQUE_VALUE_AREAS[valueArea];
    ctx.save();
    ctx.translate(x, y + feetOffset);
    if (visited.has(stopId)) drawVisitedMark(ctx, radius, color);
    const labelY = y + feetOffset + radius + 26 < height ? radius + 14 : -radius - 14;
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const labelWidth = ctx.measureText(label).width + 14;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-labelWidth / 2, labelY - 10, labelWidth, 20, 7);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(label, 0, labelY);
    ctx.restore();
  }
}

function drawVisitedMark(ctx: CanvasRenderingContext2D, radius: number, color: string) {
  const markX = radius * 0.72;
  const markY = -radius * 0.72;
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(markX, markY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(markX - 3.5, markY);
  ctx.lineTo(markX - 1, markY + 2.8);
  ctx.lineTo(markX + 4, markY - 3);
  ctx.stroke();
  ctx.restore();
}

// The portal and fountain are part of the photograph. Their silhouettes hide the
// walking route behind them, so the student remains dimly visible there.
const PORTAL_SILHOUETTE = 'M 462 1059 V 625 L 530 617 V 595 L 726 486 L 916 595 V 618 L 984 625 V 1059 Z ' +
  'M 663 1035 V 749 Q 719 709 777 736 V 960 L 814 1035 Z';
const FOUNTAIN_SILHOUETTE = 'M 742 464 L 752 349 Q 790 319 854 315 L 865 275 L 904 241 L 944 273 ' +
  'L 933 310 Q 1006 313 1049 342 L 1065 461 Q 1038 493 972 499 H 832 Q 770 491 742 464 Z';
let courtyardSilhouettes: { portal: Path2D; fountain: Path2D } | undefined;

export function renderMosqueStudent(ctx: CanvasRenderingContext2D, scene: MosqueScene, player: PlayerCharacter) {
  const room = MOSQUE_ROOMS[scene];
  const feetY = player.y + room.feetOffset;
  const depth = Math.max(0, Math.min(1, (feetY - room.floor[1].y) / (room.height - room.floor[1].y)));
  const scale = 0.57 + depth * 0.34;
  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -room.feetOffset }, 'idle');
  ctx.restore();

  if (scene !== 'cami_avlusu') return;
  const image = getLoadedAsset(room.image);
  if (!image) return;
  const x = player.x / room.scale;
  const y = feetY / room.scale;
  const behindPortal = x > 422 && x < 1024 && y > 486 && y < 1052;
  const behindFountain = x > 705 && x < 1102 && y > 241 && y < 499;
  if (!behindPortal && !behindFountain) return;

  courtyardSilhouettes ??= { portal: new Path2D(PORTAL_SILHOUETTE), fountain: new Path2D(FOUNTAIN_SILHOUETTE) };
  ctx.save();
  ctx.scale(room.scale, room.scale);
  ctx.globalAlpha = 0.65;
  if (behindFountain) {
    ctx.save();
    ctx.clip(courtyardSilhouettes.fountain);
    ctx.drawImage(image, 0, 0);
    ctx.restore();
  }
  if (behindPortal) {
    ctx.clip(courtyardSilhouettes.portal, 'evenodd');
    ctx.drawImage(image, 0, 0);
  }
  ctx.restore();
}

export function renderMosqueArcadeStrip(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.beginPath();
  MOSQUE_ARCADE_STRIP.forEach(({ x, y }, index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(6, 93, 100, 0.24)';
  ctx.fill();
  ctx.strokeStyle = '#fff1cc';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.restore();
}

export function renderMosqueFountain(
  ctx: CanvasRenderingContext2D, elapsed: number, stillFlowing: boolean,
  timeSinceClose: number, reducedMotion: boolean,
) {
  for (const tap of MOSQUE_TAPS) {
    const cycle = ((elapsed / MOSQUE_DROP_INTERVAL_MS) + (tap.side === -1 ? 0.5 : 0)) % 1;
    const ripple = stillFlowing ? (reducedMotion ? 0.55 : cycle)
      : reducedMotion ? 1 : Math.min(1, timeSinceClose / 660);
    renderMosqueTap(ctx, tap, stillFlowing, reducedMotion ? 0.62 : cycle, ripple);
  }
}

function renderMosqueTap(
  ctx: CanvasRenderingContext2D, { spout, surface, side }: (typeof MOSQUE_TAPS)[number],
  stillFlowing: boolean, drop: number, ripple: number,
) {
  ctx.save();
  if (stillFlowing) {
    // Match the existing brass spout and the waterline in the courtyard photograph.
    ctx.beginPath();
    ctx.arc(spout.x - 3 * side, spout.y - 7, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff1cc';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(spout.x, spout.y);
    ctx.quadraticCurveTo(spout.x + 2 * side, spout.y + 9, surface.x, surface.y);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(14, 83, 99, 0.88)';
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#c7f4ff';
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(spout.x + (surface.x - spout.x) * drop, spout.y + (surface.y - spout.y) * drop, 2, 3.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#eefcff';
    ctx.fill();
  }

  if (ripple < 1) {
    ctx.beginPath();
    ctx.ellipse(surface.x, surface.y, 6 + ripple * 13, 2 + ripple * 6, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(224, 250, 255, ' + (1 - ripple) + ')';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

const mosqueTargets = new Map<string, Position>([
  ...MOSQUE_TAPS.map(({ id, spout, side }) => [id, { x: spout.x + 9 * side, y: spout.y - 27 }] as const),
  ...MOSQUE_ARCADE_COLUMNS.map(({ id, object }) => [id, object] as const),
  ...MOSQUE_ARCADE_OBSERVATIONS.map(({ id, object }) => [id, object] as const),
  ...MOSQUE_HALL_OBSERVATIONS.map(({ id, object }) => [id, object] as const),
  ...MOSQUE_DOME_OBSERVATIONS.map(({ id, object }) => [id, object] as const),
]);

export function positionMosqueActivityControls(
  ctx: CanvasRenderingContext2D, elements: Readonly<Record<string, HTMLButtonElement>> | null, scaleX: number, scaleY: number,
) {
  if (!elements) return;
  const entries = Object.entries(elements);
  if (!entries.length) return;
  const transform = ctx.getTransform();
  const width = ctx.canvas.width * scaleX;
  const height = ctx.canvas.height * scaleY;
  for (const [id, element] of entries) {
    const target = mosqueTargets.get(id);
    if (!target) continue;
    const point = transform.transformPoint(target);
    const x = Math.round(point.x * scaleX);
    const y = Math.round(point.y * scaleY);
    const visibility = x >= 0 && x <= width && y >= 0 && y <= height ? 'visible' : 'hidden';
    if (element.style.left !== x + 'px') element.style.left = x + 'px';
    if (element.style.top !== y + 'px') element.style.top = y + 'px';
    if (element.style.visibility !== visibility) element.style.visibility = visibility;
  }
}


export function renderMosqueHallDirection(ctx: CanvasRenderingContext2D, player: PlayerCharacter, heading: number) {
  ctx.save();
  ctx.translate(player.x, player.y + MOSQUE_ROOMS.harim.feetOffset - 10);
  ctx.scale(1, 0.62);
  ctx.rotate(heading * Math.PI / 180);
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(13, -46);
  ctx.lineTo(5, -48);
  ctx.lineTo(5, -14);
  ctx.lineTo(-5, -14);
  ctx.lineTo(-5, -48);
  ctx.lineTo(-13, -46);
  ctx.closePath();
  ctx.fillStyle = '#145d67';
  ctx.strokeStyle = '#fff1cc';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderMosqueHallLight(ctx: CanvasRenderingContext2D, position: MosqueLightPosition) {
  const { stone, divisionLength, positions } = MOSQUE_HALL_LIGHT;
  const { opening, spot } = positions[position];
  ctx.save();

  const beam = ctx.createLinearGradient(opening.x, opening.y, spot.x, spot.y);
  beam.addColorStop(0, 'rgba(255, 241, 182, 0.60)');
  beam.addColorStop(0.52, 'rgba(255, 239, 178, 0.12)');
  beam.addColorStop(1, 'rgba(255, 224, 143, 0.35)');
  ctx.beginPath();
  ctx.moveTo(opening.x - 8, opening.y);
  ctx.lineTo(opening.x + 8, opening.y);
  ctx.lineTo(spot.x + 66, spot.y);
  ctx.quadraticCurveTo(spot.x, spot.y + 27, spot.x - 66, spot.y);
  ctx.closePath();
  ctx.fillStyle = beam;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  for (const [index, point] of MOSQUE_ROOMS.harim.floor.entries()) {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  ctx.clip();
  ctx.translate(spot.x, spot.y);
  ctx.scale(1, 0.37);
  const spotGradient = ctx.createRadialGradient(0, 0, 5, 0, 0, 83);
  spotGradient.addColorStop(0, 'rgba(255, 242, 178, 0.76)');
  spotGradient.addColorStop(0.63, 'rgba(255, 218, 139, 0.45)');
  spotGradient.addColorStop(1, 'rgba(255, 218, 139, 0)');
  ctx.beginPath();
  ctx.arc(0, 0, 83, 0, Math.PI * 2);
  ctx.fillStyle = spotGradient;
  ctx.fill();
  ctx.restore();

  const dx = stone.x - spot.x;
  const dy = stone.y - spot.y;
  const distance = Math.hypot(dx, dy);
  const length = mosqueShadowDivisions(position) * divisionLength;
  const tip = { x: stone.x + dx / distance * length, y: stone.y + dy / distance * length * 0.62 };
  ctx.beginPath();
  ctx.moveTo(stone.x - 12, stone.y + 3);
  ctx.lineTo(stone.x + 12, stone.y + 3);
  ctx.lineTo(tip.x + 7, tip.y + 2);
  ctx.lineTo(tip.x - 8, tip.y - 2);
  ctx.closePath();
  const shadow = ctx.createLinearGradient(stone.x, stone.y, tip.x, tip.y);
  shadow.addColorStop(0, 'rgba(13, 23, 27, 0.68)');
  shadow.addColorStop(1, 'rgba(13, 23, 27, 0.38)');
  ctx.fillStyle = shadow;
  ctx.fill();

  ctx.translate(stone.x, stone.y);
  ctx.fillStyle = '#9b815d';
  ctx.fillRect(-12, -14, 24, 17);
  ctx.beginPath();
  ctx.moveTo(-12, -14);
  ctx.lineTo(-5, -21);
  ctx.lineTo(19, -21);
  ctx.lineTo(12, -14);
  ctx.closePath();
  ctx.fillStyle = '#dac5a1';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -14);
  ctx.lineTo(19, -21);
  ctx.lineTo(19, -4);
  ctx.lineTo(12, 3);
  ctx.closePath();
  ctx.fillStyle = '#786345';
  ctx.fill();
  ctx.restore();
}


const completedTileImage = mosqueTileBoardImage(MOSQUE_TILE.correctPiece, MOSQUE_TILE.quarterTurns);

export function renderCompletedMosqueTile(ctx: CanvasRenderingContext2D) {
  const image = getLoadedAsset(completedTileImage);
  if (!image) return;
  const [a, b, c, d] = MOSQUE_TILE.corners;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(d.x, d.y);
  ctx.closePath();
  ctx.clip();
  ctx.transform(b.x - a.x, b.y - a.y, d.x - a.x, d.y - a.y, a.x, a.y);
  ctx.drawImage(image, 0, 0, 1, 1);
  ctx.restore();

  // A second affine triangle follows the panel's taper in the source image.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(d.x, d.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.closePath();
  ctx.clip();
  ctx.transform(c.x - d.x, c.y - d.y, c.x - b.x, c.y - b.y, b.x + d.x - c.x, b.y + d.y - c.y);
  ctx.drawImage(image, 0, 0, 1, 1);
  ctx.restore();
}
