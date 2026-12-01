import {
  PRODUCTION_CENTER,
  PRODUCTION_HALL,
  PRODUCTION_ROOM_PENDING,
  PRODUCTION_ROOMS,
  type ProductionCenterScene,
} from '@/src/data/productionCenter';
import { WORKSHOP_TITLE } from '@/src/data/workshop';
import type { PlayerCharacter } from '../types';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { drawCharacter } from './characterRenderer';

type ArchitecturalScene = Exclude<ProductionCenterScene, 'production_travel'>;
type SideRoom = Exclude<ArchitecturalScene, 'production_center'>;
type Point = readonly [number, number];

const { width, height, floorY, sideWallWidth: west } = PRODUCTION_CENTER;
const east = width - west;
const sceneLayers = new Map<SideRoom, { canvas: HTMLCanvasElement; compact: boolean }>();

function polygon(ctx: CanvasRenderingContext2D, points: readonly Point[], fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function gradient(ctx: CanvasRenderingContext2D, x: number, y: number, endX: number, endY: number, light: string, shade: string) {
  const fill = ctx.createLinearGradient(x, y, endX, endY);
  fill.addColorStop(0, light);
  fill.addColorStop(1, shade);
  return fill;
}

function drawSkylight(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 620, '#a6b9c7', '#a78d70');
  ctx.fillRect(0, 0, width, floorY);

  const roof: readonly Point[] = [[0, 0], [960, 0], [732, 618], [228, 618]];
  polygon(ctx, roof, gradient(ctx, 0, 0, 680, 620, '#b9ddeb', '#ecdfba'));
  ctx.save();
  ctx.clip();
  for (let i = 1; i < 10; i++) {
    ctx.strokeStyle = '#76685b';
    ctx.lineWidth = i === 4 || i === 6 ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(i * 96, 0);
    ctx.lineTo(228 + i * 50.4, 618);
    ctx.stroke();
  }

  for (const y of [132, 260, 368, 456, 518, 565, 605]) {
    const inset = 228 * y / 618;
    ctx.strokeStyle = '#584d43';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(inset, y);
    ctx.lineTo(width - inset, y);
    ctx.stroke();
    ctx.strokeStyle = '#fff4d2a8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(inset, y - 2);
    ctx.lineTo(width - inset, y - 2);
    ctx.stroke();
  }
  ctx.restore();

  polygon(ctx, [[0, 0], [228, 618], [294, 650], [west, floorY], [0, floorY]],
    gradient(ctx, 25, 625, 292, 709, '#bd9b77', '#866b57'));
  polygon(ctx, [[960, 0], [732, 618], [666, 650], [east, floorY], [960, floorY]],
    gradient(ctx, 664, 700, 960, 596, '#d5b692', '#aa8968'));
}

function drawStoneCourse(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = gradient(ctx, x, y, x + w, y + h, '#f0d8ae', '#a97f5b');
  ctx.fillRect(x, y, w, h);

  const palette = ['#fae1b62a', '#714c3221', '#fff1cb34', '#9c6b5228'];
  const courseHeight = 19;
  for (let row = 0; row * courseHeight < h; row++) {
    const top = y + row * courseHeight;
    for (let col = 0; col * 54 < w + 54; col++) {
      const left = x + col * 54 - (row % 2) * 27;
      ctx.fillStyle = palette[(row * 7 + col * 3 + (row + col) % 3) % palette.length];
      ctx.fillRect(left + 0.7, top, 53, courseHeight - 0.6);
      ctx.strokeStyle = '#684a3133';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(left, top, 54, courseHeight);
    }
  }
  ctx.restore();
}

function tileRibbon(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  ctx.fillStyle = '#245d5e';
  ctx.fillRect(x, y, w, 7);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, 7);
  ctx.clip();
  ctx.lineWidth = 0.65;
  ctx.strokeStyle = '#bad8c6';
  for (let px = x + 2; px < x + w; px += 7) {
    ctx.beginPath();
    ctx.moveTo(px - 3.5, y + 3.5);
    ctx.lineTo(px, y + 1);
    ctx.lineTo(px + 3.5, y + 3.5);
    ctx.lineTo(px, y + 6);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawFloor(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = gradient(ctx, 0, floorY, 0, height, '#ac895f', '#d4b895');
  ctx.fillRect(0, floorY, width, height - floorY);
  ctx.strokeStyle = '#61453161';
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 55) {
    ctx.beginPath();
    ctx.moveTo(480 + (x - 480) * 0.72, floorY);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (const y of [841, 856, 875, 901, 934]) {
    ctx.beginPath();
    ctx.moveTo(west, y);
    ctx.lineTo(east, y);
    ctx.stroke();
    ctx.fillStyle = '#f9e2b54d';
    ctx.fillRect(west, y + 1, east - west, 1);
  }

  for (let i = 0; i < 4; i++) {
    const x = 494 + 99 * i;
    const light = gradient(ctx, x, floorY, x + 105, height, '#f4d7a45c', '#f4d7a400');
    polygon(ctx, [[x, floorY], [x + 36, floorY], [x - 40, height], [x - 92, height]], light);
  }
  polygon(ctx, [[0, floorY], [west, floorY], [west, height], [0, height]], '#82664c');
  polygon(ctx, [[east, floorY], [width, floorY], [width, height], [east, height]], '#9e805f');
  ctx.fillStyle = '#f8e2ba7a';
  ctx.fillRect(west, floorY, 2, height - floorY);
  ctx.fillRect(east - 2, floorY, 2, height - floorY);
}

function arch(ctx: CanvasRenderingContext2D, half: number, h: number, bottom: number) {
  const peak = bottom - h;
  const shoulder = peak + h * 0.48;
  ctx.beginPath();
  ctx.moveTo(-half, bottom);
  ctx.lineTo(-half, shoulder);
  ctx.bezierCurveTo(-half, peak + h * 0.22, -half * 0.48, peak + h * 0.1, 0, peak);
  ctx.bezierCurveTo(half * 0.48, peak + h * 0.1, half, peak + h * 0.22, half, shoulder);
  ctx.lineTo(half, bottom);
  ctx.closePath();
}

function plaque(ctx: CanvasRenderingContext2D, y: number, plaqueWidth: number, lines: readonly string[]) {
  const h = 29;
  ctx.fillStyle = '#49302175';
  ctx.beginPath();
  ctx.roundRect(-plaqueWidth / 2 + 1, y + 2, plaqueWidth, h, 2);
  ctx.fill();
  ctx.fillStyle = gradient(ctx, 0, y, 0, y + h, '#886040', '#533727');
  ctx.beginPath();
  ctx.roundRect(-plaqueWidth / 2, y, plaqueWidth, h, 2);
  ctx.fill();
  ctx.fillStyle = '#efdbb6';
  ctx.strokeStyle = '#ad7c4e';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(-plaqueWidth / 2 + 3, y + 3, plaqueWidth - 6, h - 6, 1);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#322116';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 12px Georgia, "Times New Roman", serif';
  lines.forEach((line, index) => {
    ctx.fillText(line, 0, y + h / 2 + (index - (lines.length - 1) / 2) * 11.7, plaqueWidth - 10);
  });
}

function drawPortal(ctx: CanvasRenderingContext2D, x: number, tilt: number, label: readonly string[], compact: boolean) {
  ctx.save();
  ctx.transform(1, tilt, 0, 1, x, floorY);
  ctx.fillStyle = '#49301d47';
  ctx.beginPath();
  ctx.ellipse(4, 5, 47, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  if (compact) ctx.scale(1, 0.74);
  arch(ctx, 44, 98, 0);
  ctx.fillStyle = gradient(ctx, -44, -85, 44, -15, '#f8e3b6', '#987250');
  ctx.fill();
  ctx.strokeStyle = '#77533b';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  arch(ctx, 38, 91, -2);
  ctx.strokeStyle = '#3d827b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  arch(ctx, 34, 86, -2);
  ctx.fillStyle = '#422a20';
  ctx.fill();
  ctx.save();
  ctx.clip();

  ctx.fillStyle = gradient(ctx, -35, -58, 35, -29, '#b88955', '#704626');
  ctx.fillRect(-34, -79, 68, 77);
  for (let i = -32; i < 34; i += 7) {
    ctx.strokeStyle = '#53341f74';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(i, -82);
    ctx.lineTo(i, -3);
    ctx.stroke();
  }
  ctx.fillStyle = '#58371f';
  ctx.fillRect(-1, -77, 2, 75);
  ctx.strokeStyle = '#dfb477';
  ctx.lineWidth = 1.3;
  for (const dx of [-1, 1]) {
    ctx.strokeRect(dx === -1 ? -26 : 5, -48, 21, 39);
    ctx.beginPath();
    ctx.arc(dx * 7, -26, 2.15, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#f0d7ab';
  ctx.fillRect(-46, -2, 92, 4);
  ctx.fillStyle = '#997451';
  ctx.fillRect(-46, 2, 92, 2);
  ctx.restore();
  plaque(ctx, compact ? -106 : -125, 110, label);
  ctx.restore();
}

function drawSpace(ctx: CanvasRenderingContext2D, scene: SideRoom, compact: boolean) {
  drawSkylight(ctx);
  drawStoneCourse(ctx, west, 621, east - west, floorY - 621);
  polygon(ctx, [[west, 621], [424, 644], [424, floorY], [west, floorY]],
    gradient(ctx, west, 741, 424, 741, '#6a4b4140', '#6a4b4105'));
  polygon(ctx, [[536, 644], [east, 621], [east, floorY], [536, floorY]],
    gradient(ctx, 536, 741, east, 741, '#ffedb900', '#ffedb941'));
  ctx.fillStyle = gradient(ctx, 0, 621, 0, 655, '#71513c69', '#71513c00');
  ctx.fillRect(west, 621, east - west, 34);
  ctx.fillStyle = '#eed8ad';
  ctx.fillRect(west, 622, east - west, 3);
  tileRibbon(ctx, west, 637, east - west);

  for (const x of [106, 270, 690, 854]) {
    ctx.fillStyle = '#79573b64';
    ctx.fillRect(x - 6, 642, 16, floorY - 642);
    ctx.fillStyle = gradient(ctx, x - 6, 672, x + 6, 672, '#f5dcaf', '#b28b61');
    ctx.fillRect(x - 6, 644, 12, floorY - 648);
    ctx.fillStyle = '#e9c99a';
    ctx.fillRect(x - 10, 644, 20, 5);
    ctx.fillRect(x - 10, floorY - 6, 20, 6);
  }

  drawFloor(ctx);

  const room = PRODUCTION_ROOMS[scene];
  ctx.save();
  ctx.translate(compact ? 325 : width / 2, 0);
  plaque(ctx, compact ? 707 : 653, 214, [room.name]);
  ctx.fillStyle = '#352418';
  ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(PRODUCTION_ROOM_PENDING, 0, compact ? 748 : 698);
  ctx.restore();
  drawPortal(ctx, PRODUCTION_CENTER.roomExit.x, 0, ['Salona Dön'], compact);
}

export function preloadProductionHall() {
  return preloadWalkableImages([PRODUCTION_HALL.image]);
}

export function renderProductionHallStudent(ctx: CanvasRenderingContext2D, player: PlayerCharacter) {
  const feetY = player.y + PRODUCTION_HALL.feetOffset;
  const depth = (feetY - PRODUCTION_HALL.rearFloorY) / (PRODUCTION_HALL.height - PRODUCTION_HALL.rearFloorY);
  const scale = 0.72 + Math.max(0, Math.min(1, depth)) * 0.28;
  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -PRODUCTION_HALL.feetOffset }, 'idle');
  ctx.restore();
}

const workshopReflectionArea = { x: 1125, y: 1586, width: 151, height: 53, cleanFloorY: 1644 } as const;
let workshopReflection: HTMLCanvasElement | undefined;

function drawWorkshopSignReflection(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  const { x, y, width, height, cleanFloorY } = workshopReflectionArea;
  if (!workshopReflection) {
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height;
    const patch = layer.getContext('2d');
    if (!patch) return;
    patch.drawImage(photo, x, cleanFloorY, width, height, 0, 0, width, height);
    patch.globalCompositeOperation = 'destination-in';
    for (const [endX, endY] of [[width, 0], [0, height]]) {
      const fade = patch.createLinearGradient(0, 0, endX, endY);
      fade.addColorStop(0, 'transparent');
      fade.addColorStop(0.10, '#fff');
      fade.addColorStop(0.90, '#fff');
      fade.addColorStop(1, 'transparent');
      patch.fillStyle = fade;
      patch.fillRect(0, 0, width, height);
    }
    workshopReflection = layer;
  }
  ctx.drawImage(workshopReflection, x, y);
  ctx.save();
  ctx.translate(1200, 1610);
  ctx.scale(1, -0.65);
  ctx.globalAlpha = 0.19;
  ctx.shadowBlur = 5;
  ctx.fillText(WORKSHOP_TITLE, 0, 0, 133);
  ctx.restore();
}

function drawWorkshopDoorSign(ctx: CanvasRenderingContext2D, photo: HTMLImageElement) {
  // Yalnızca orta kapının üstündeki eski iki satırın bulunduğu ahşap alan.
  const ratio = PRODUCTION_HALL.width / 2400;
  ctx.save();
  ctx.scale(ratio, ratio);
  ctx.fillStyle = gradient(ctx, 1122, 1187, 1278, 1230, '#70624f', '#564737');
  ctx.fillRect(1122, 1187, 156, 43);
  ctx.font = '700 19px "Arial Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#50e5e0';
  ctx.shadowBlur = 4;
  ctx.fillStyle = '#ddffff';
  ctx.fillText(WORKSHOP_TITLE, 1200, 1209, 148);
  drawWorkshopSignReflection(ctx, photo);
  ctx.restore();
}

export function renderProductionCenterBackground(ctx: CanvasRenderingContext2D, scene: ArchitecturalScene) {
  if (scene === 'production_center') {
    ctx.save();
    ctx.resetTransform();
    ctx.fillStyle = '#282629';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
    const photo = getLoadedAsset(PRODUCTION_HALL.image);
    if (photo) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(photo, 0, 0, PRODUCTION_HALL.width, PRODUCTION_HALL.height);
      drawWorkshopDoorSign(ctx, photo);
    }
    return;
  }

  const zoom = ctx.getTransform().d;
  const compact = ctx.canvas.width > ctx.canvas.height && ctx.canvas.height / Math.max(zoom, 0.01) < 310;
  let layer = sceneLayers.get(scene);
  if (!layer || layer.compact !== compact) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const background = canvas.getContext('2d');
    if (!background) {
      drawSpace(ctx, scene, compact);
      return;
    }
    drawSpace(background, scene, compact);
    layer = { canvas, compact };
    sceneLayers.set(scene, layer);
  }
  ctx.drawImage(layer.canvas, 0, 0);
}
