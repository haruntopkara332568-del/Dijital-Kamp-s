
import { TRAVEL_CLUB, type TravelClubLiftState } from '@/src/data/travelClub';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { drawCharacter } from './characterRenderer';
import type { CharacterDirection, PlayerCharacter } from '../types';

// The new image keeps the table planted at its original base and compresses its height.
const TABLE_HEIGHT_SCALE = 0.88;
const TABLE_FLOOR_OFFSET = TRAVEL_CLUB.photoHeight * (1 - TABLE_HEIGHT_SCALE);
const TABLE_CROP = {
  x: 545,
  y: Math.floor(1080 * TABLE_HEIGHT_SCALE + TABLE_FLOOR_OFFSET),
  width: 1279,
};

// Masa tablasının dış çeperi ve görüntünün altına inen tek kaide, kaynak fotoğraf koordinatlarında.
const TABLE_OUTLINE = [
  'M 552 1287',
  'C 551 1240 601 1198 677 1160',
  'C 801 1103 982 1086 1171 1085',
  'C 1382 1082 1581 1103 1705 1156',
  'C 1779 1186 1815 1234 1816 1282',
  'C 1819 1304 1813 1326 1804 1340',
  'C 1794 1359 1775 1376 1752 1390',
  'C 1730 1407 1700 1420 1673 1430',
  'C 1629 1449 1582 1463 1532 1470',
  'C 1478 1482 1432 1487 1386 1492',
  'L 1385 1585',
  'C 1418 1598 1436 1611 1444 1630',
  'C 1462 1654 1469 1673 1467 1688',
  'C 1466 1712 1453 1737 1446 1750',
  'C 1432 1768 1403 1787 1399 1792',
  'H 970',
  'C 954 1779 932 1762 925 1750',
  'C 913 1728 903 1708 906 1688',
  'C 904 1666 911 1646 922 1630',
  'C 935 1609 960 1593 986 1585',
  'L 986 1492',
  'C 939 1488 892 1479 842 1470',
  'C 811 1464 785 1458 762 1450',
  'C 737 1443 716 1436 701 1430',
  'C 669 1419 642 1407 618 1390',
  'C 597 1376 578 1358 566 1340',
  'C 554 1321 550 1306 552 1287 Z',
].join(' ');

let tableMask: HTMLCanvasElement | undefined;
let tableSource: HTMLImageElement | undefined;

export function preloadTravelClub() {
  return preloadWalkableImages([TRAVEL_CLUB.image]);
}

function getForeground(image: HTMLImageElement): HTMLCanvasElement | undefined {
  if (tableMask && tableSource === image) return tableMask;
  const canvas = document.createElement('canvas');
  canvas.width = TABLE_CROP.width;
  canvas.height = TRAVEL_CLUB.photoHeight - TABLE_CROP.y;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  ctx.translate(-TABLE_CROP.x, -TABLE_CROP.y);
  const lowerOutline = new Path2D();
  lowerOutline.addPath(new Path2D(TABLE_OUTLINE), new DOMMatrix([1, 0, 0, TABLE_HEIGHT_SCALE, 0, TABLE_FLOOR_OFFSET]));
  ctx.clip(lowerOutline);
  ctx.drawImage(image, 0, 0, TRAVEL_CLUB.photoWidth, TRAVEL_CLUB.photoHeight);
  tableSource = image;
  tableMask = canvas;
  return canvas;
}

export function renderTravelClubBackground(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = '#332e30';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  const image = getLoadedAsset(TRAVEL_CLUB.image);
  if (image) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, TRAVEL_CLUB.width, TRAVEL_CLUB.height);
  }
}

function drawStandingStudent(ctx: CanvasRenderingContext2D, player: PlayerCharacter, feetY: number) {
  const depth = Math.max(0, Math.min(1,
    (feetY - TRAVEL_CLUB.farFloorY) / (TRAVEL_CLUB.nearFloorY - TRAVEL_CLUB.farFloorY),
  ));
  const scale = 0.57 + depth * 0.38;

  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -TRAVEL_CLUB.feetOffset }, 'idle');
  ctx.restore();
}

function liftHeight(state: TravelClubLiftState): number {
  const { travel, durationMs } = TRAVEL_CLUB.lift;
  if (state.phase === 'raising' || state.phase === 'lowering') {
    const t = Math.min(1, Math.max(0, (performance.now() - state.startedAt) / durationMs));
    const eased = t * t * (3 - 2 * t);
    return travel * (state.phase === 'raising' ? eased : 1 - eased);
  }
  return state.phase === 'raised' ? travel : 0;
}

function drawSteelColumn(
  ctx: CanvasRenderingContext2D,
  width: number,
  top: number,
  bottom: number,
) {
  const x = -width / 2;
  const steel = ctx.createLinearGradient(x, 0, -x, 0);
  steel.addColorStop(0, '#424c52');
  steel.addColorStop(0.39, '#8f999c');
  steel.addColorStop(0.69, '#d9dcda');
  steel.addColorStop(1, '#737975');
  ctx.fillStyle = steel;
  ctx.beginPath();
  ctx.roundRect(x, top, width, bottom - top, 2);
  ctx.fill();
}

let riderCanvas: HTMLCanvasElement | undefined;

function drawRider(ctx: CanvasRenderingContext2D, player: PlayerCharacter, direction: CharacterDirection) {
  if (!riderCanvas) {
    riderCanvas = document.createElement('canvas');
    riderCanvas.width = 72;
    riderCanvas.height = 46;
  }
  const riderCtx = riderCanvas.getContext('2d');
  if (!riderCtx) return;
  riderCtx.clearRect(0, 0, riderCanvas.width, riderCanvas.height);
  drawCharacter(riderCtx, { ...player, x: 36, y: 46, direction, state: 'idle' }, 'idle');
  ctx.drawImage(riderCanvas, -34, -41, 68, 43);
}

function drawLift(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  state: TravelClubLiftState,
) {
  const { base, baseRadiusX, baseRadiusY, scale } = TRAVEL_CLUB.lift;
  const height = liftHeight(state);
  const seatY = -27 - height;
  const facesTable = height >= TRAVEL_CLUB.lift.travel / 2;
  const seatRadius = facesTable ? 19 : 23;

  ctx.save();
  ctx.translate(base.x, base.y);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.ellipse(-3, 2, baseRadiusX + 5, baseRadiusY + 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 23, 27, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(0, 1, baseRadiusX, baseRadiusY, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#41494e';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -2, baseRadiusX, baseRadiusY - 1, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#869093';
  ctx.fill();
  ctx.strokeStyle = '#7ad4ce';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  drawSteelColumn(ctx, 8, seatY + 4, -9 - height * 0.48);
  drawSteelColumn(ctx, 12, -18 - height * 0.48, -7);
  drawSteelColumn(ctx, 17, -15, -3);

  // Oturak, çelik taşıyıcı ve yumuşak yan destekler.
  ctx.beginPath();
  ctx.ellipse(0, seatY + 2, seatRadius, 8.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3e5055';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, seatY - 2, seatRadius - 2, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#688786';
  ctx.fill();

  if (facesTable) {
    // Sağdaki sırtlık ve soldaki ayaklık koltuğun masaya dönük yüzünü belirginleştirir.
    ctx.fillStyle = '#466366';
    ctx.beginPath();
    ctx.roundRect(11, seatY - 25, 8, 29, 3);
    ctx.roundRect(-25, seatY + 13, 13, 4, 2);
    ctx.fill();
    ctx.strokeStyle = '#637677';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, seatY + 5);
    ctx.lineTo(-18, seatY + 15);
    ctx.stroke();
  }

  if (state.phase !== 'standing') {
    ctx.save();
    ctx.translate(0, seatY);
    ctx.scale(1 / scale, 1 / scale);
    drawRider(ctx, player, facesTable ? 'left' : 'up');
    ctx.restore();
  }

  const cushion = ctx.createLinearGradient(-21, seatY, 21, seatY + 8);
  cushion.addColorStop(0, '#3a5559');
  cushion.addColorStop(0.62, '#617d7c');
  cushion.addColorStop(1, '#91a8a2');
  ctx.fillStyle = cushion;
  ctx.beginPath();
  ctx.roundRect(2 - seatRadius, seatY - 1, (seatRadius - 2) * 2, 10, 4);
  ctx.fill();
  ctx.beginPath();
  if (facesTable) {
    ctx.roundRect(-13, seatY - 10, 25, 6, 3);
    ctx.roundRect(7, seatY - 8, 5, 13, 2);
  } else {
    ctx.roundRect(-25, seatY - 12, 8, 17, 3);
    ctx.roundRect(17, seatY - 12, 8, 17, 3);
  }
  ctx.fill();
  ctx.restore();
}

export function positionTravelTableAction(
  ctx: CanvasRenderingContext2D,
  button: HTMLButtonElement,
  scaleX: number,
  scaleY: number,
  canvasTop: number,
) {
  const { x, y } = TRAVEL_CLUB.tableAction;
  const point = ctx.getTransform().transformPoint({ x, y });
  const transform = `translate(${Math.round(point.x * scaleX)}px, ${Math.round(point.y * scaleY + canvasTop)}px)`;
  if (button.style.transform !== transform) button.style.transform = transform;
  if (button.style.visibility !== 'visible') button.style.visibility = 'visible';
}

export function renderTravelClubEntities(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  lift: TravelClubLiftState,
) {
  const image = getLoadedAsset(TRAVEL_CLUB.image);
  if (!image) return;

  const feetY = player.y + TRAVEL_CLUB.feetOffset;
  const standing = lift.phase === 'standing';
  const { base, baseRadiusY, scale } = TRAVEL_CLUB.lift;
  const inFrontOfLift = feetY > base.y + baseRadiusY * scale;
  if (standing && !inFrontOfLift) drawStandingStudent(ctx, player, feetY);

  const { center, radiusX, radiusY } = TRAVEL_CLUB.tableGround;
  const xDistance = (player.x - center.x) / radiusX;
  const frontAtPlayer = center.y + radiusY * Math.sqrt(Math.max(0, 1 - xDistance * xDistance));
  if (standing && feetY <= frontAtPlayer) {
    const foreground = getForeground(image);
    if (foreground) {
      const ratio = TRAVEL_CLUB.width / TRAVEL_CLUB.photoWidth;
      ctx.drawImage(foreground, TABLE_CROP.x * ratio, TABLE_CROP.y * ratio, foreground.width * ratio, foreground.height * ratio);
    }
  }

  drawLift(ctx, player, lift);
  if (standing && inFrontOfLift) drawStandingStudent(ctx, player, feetY);
}
