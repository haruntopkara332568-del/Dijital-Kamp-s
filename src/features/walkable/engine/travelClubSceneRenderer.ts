
import { TRAVEL_CLUB } from '@/src/data/travelClub';
import { getLoadedAsset } from './assetLoader';
import { drawCharacter } from './characterRenderer';
import type { PlayerCharacter } from '../types';

const TABLE_CROP = { x: 545, y: 1080, width: 1279, height: 712 } as const;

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
  getLoadedAsset(TRAVEL_CLUB.image);
}

function getForeground(image: HTMLImageElement): HTMLCanvasElement | undefined {
  if (tableMask && tableSource === image) return tableMask;
  const canvas = document.createElement('canvas');
  canvas.width = TABLE_CROP.width;
  canvas.height = TABLE_CROP.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  ctx.translate(-TABLE_CROP.x, -TABLE_CROP.y);
  ctx.clip(new Path2D(TABLE_OUTLINE));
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

export function renderTravelClubEntities(ctx: CanvasRenderingContext2D, player: PlayerCharacter) {
  const image = getLoadedAsset(TRAVEL_CLUB.image);
  if (!image) return;

  const feetY = player.y + TRAVEL_CLUB.feetOffset;
  const depth = Math.max(0, Math.min(1,
    (feetY - TRAVEL_CLUB.farFloorY) / (TRAVEL_CLUB.nearFloorY - TRAVEL_CLUB.farFloorY),
  ));
  const scale = 0.57 + depth * 0.38;

  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -TRAVEL_CLUB.feetOffset }, 'idle');
  ctx.restore();

  const { center, radiusX, radiusY } = TRAVEL_CLUB.tableGround;
  const xDistance = (player.x - center.x) / radiusX;
  const frontAtPlayer = center.y + radiusY * Math.sqrt(Math.max(0, 1 - xDistance * xDistance));
  if (feetY > frontAtPlayer) return;

  const foreground = getForeground(image);
  if (!foreground) return;
  const ratio = TRAVEL_CLUB.width / TRAVEL_CLUB.photoWidth;
  ctx.drawImage(foreground, TABLE_CROP.x * ratio, TABLE_CROP.y * ratio, TABLE_CROP.width * ratio, TABLE_CROP.height * ratio);
}
