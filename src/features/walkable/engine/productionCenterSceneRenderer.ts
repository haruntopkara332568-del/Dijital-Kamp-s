import { drawSaltCrystal } from '@/src/features/salt-crystal/drawSaltCrystal';
import { SALT_CRYSTAL_ASSETS } from '@/src/data/saltCrystal';
import { PRODUCTION_HALL, SALT_CRYSTAL_STAND } from '@/src/data/productionCenter';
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
  return preloadWalkableImages([PRODUCTION_HALL.image, SALT_CRYSTAL_ASSETS.texture]);
}

export function renderProductionHallStudent(ctx: CanvasRenderingContext2D, player: PlayerCharacter, time = 0) {
  const feetY = player.y + PRODUCTION_HALL.feetOffset;
  // Kaidenin arkasından geçen öğrenci kaidenin arkasında kalır.
  const behindStand = feetY < SALT_CRYSTAL_STAND.baseY;
  if (!behindStand) drawSaltCrystalStand(ctx, time);
  const depth = (feetY - PRODUCTION_HALL.rearFloorY) / (PRODUCTION_HALL.height - PRODUCTION_HALL.rearFloorY);
  const scale = 0.72 + Math.max(0, Math.min(1, depth)) * 0.28;
  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -PRODUCTION_HALL.feetOffset }, 'idle');
  ctx.restore();
  if (behindStand) drawSaltCrystalStand(ctx, time);
}

/** Kaide ve üstünde yavaşça dönen kristal. `time` 0 ise (azaltılmış hareket) kristal durur. */
export function drawSaltCrystalStand(ctx: CanvasRenderingContext2D, time: number) {
  const { x, baseY, width, height, crystalSize } = SALT_CRYSTAL_STAND;
  const half = width / 2;
  const topY = baseY - height;
  const topHalf = half * 0.84;
  ctx.save();

  ctx.fillStyle = 'rgba(24, 44, 54, 0.3)';
  ctx.beginPath();
  ctx.ellipse(x, baseY + 1, half * 1.3, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gövde: salonun koyu bronz sütunlarıyla aynı aileden, sekizgen kaide.
  ctx.fillStyle = gradient(ctx, x - half, 0, x + half, 0, '#6d5a43', '#33291f');
  ctx.beginPath();
  ctx.moveTo(x - topHalf, topY);
  ctx.lineTo(x + topHalf, topY);
  ctx.lineTo(x + half, baseY - 2);
  ctx.lineTo(x + half * 0.55, baseY + 4);
  ctx.lineTo(x - half * 0.55, baseY + 4);
  ctx.lineTo(x - half, baseY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 236, 200, 0.13)';
  ctx.beginPath();
  ctx.moveTo(x - topHalf * 0.55, topY);
  ctx.lineTo(x + topHalf * 0.55, topY);
  ctx.lineTo(x + half * 0.55, baseY + 4);
  ctx.lineTo(x - half * 0.55, baseY + 4);
  ctx.closePath();
  ctx.fill();

  // Üst tabla ve kapılardaki gibi turkuaz ışık çizgisi.
  ctx.fillStyle = '#e9dfcb';
  ctx.beginPath();
  ctx.ellipse(x, topY, half, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3fd6cf';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const crystalY = topY - crystalSize * 0.78;
  const glow = ctx.createRadialGradient(x, crystalY, 2, x, crystalY, crystalSize * 1.5);
  glow.addColorStop(0, 'rgba(120, 236, 228, 0.5)');
  glow.addColorStop(1, 'rgba(120, 236, 228, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - crystalSize * 1.5, crystalY - crystalSize * 1.5, crystalSize * 3, crystalSize * 3);

  const texture = getLoadedAsset(SALT_CRYSTAL_ASSETS.texture);
  ctx.translate(x, crystalY);
  drawSaltCrystal(ctx, texture, texture?.naturalWidth ?? 0, crystalSize, { yaw: 0.6 + time / 4000, pitch: 0.42 });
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
