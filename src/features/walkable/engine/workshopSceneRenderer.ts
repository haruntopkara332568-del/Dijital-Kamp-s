import { WORKSHOP, type WorkshopTable } from '@/src/data/workshop';
import type { PlayerCharacter } from '../types';
import { getLoadedAsset } from './assetLoader';
import { drawCharacter } from './characterRenderer';

export function preloadWorkshop() {
  getLoadedAsset(WORKSHOP.image);
}

export function renderWorkshopBackground(ctx: CanvasRenderingContext2D, table?: WorkshopTable) {
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = '#30251d';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  const image = getLoadedAsset(WORKSHOP.image);
  if (!image) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, WORKSHOP.width, WORKSHOP.height);
  if (!table) return;

  ctx.save();
  ctx.beginPath();
  table.surface.forEach(({ x, y }, index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  const { x, y } = table.light;
  const light = ctx.createRadialGradient(x, y, 1, x, y, 130);
  light.addColorStop(0, 'rgba(92, 255, 242, 0.28)');
  light.addColorStop(0.6, 'rgba(53, 226, 235, 0.16)');
  light.addColorStop(1, 'rgba(53, 226, 235, 0)');
  ctx.fillStyle = light;
  ctx.fill();
  ctx.restore();
}

export function renderWorkshopStudent(ctx: CanvasRenderingContext2D, player: PlayerCharacter) {
  const feetY = player.y + WORKSHOP.feetOffset;
  const depth = (feetY - WORKSHOP.rearFloorY) / (WORKSHOP.height - WORKSHOP.rearFloorY);
  const scale = 0.68 + Math.max(0, Math.min(1, depth)) * 0.3;

  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -WORKSHOP.feetOffset }, 'idle');
  ctx.restore();
}
