import { PRODUCTION_HALL } from '@/src/data/productionCenter';
import { WORKSHOP_TITLE } from '@/src/data/workshop';
import type { PlayerCharacter } from '../types';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { drawCharacter } from './characterRenderer';


function gradient(ctx: CanvasRenderingContext2D, x: number, y: number, endX: number, endY: number, light: string, shade: string) {
  const fill = ctx.createLinearGradient(x, y, endX, endY);
  fill.addColorStop(0, light);
  fill.addColorStop(1, shade);
  return fill;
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

export function renderProductionCenterBackground(ctx: CanvasRenderingContext2D, scene: 'production_center') {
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

}
