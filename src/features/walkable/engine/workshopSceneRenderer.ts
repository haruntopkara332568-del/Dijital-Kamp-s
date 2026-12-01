import { WORKSHOP, type WorkshopTable } from '@/src/data/workshop';
import type { PlayerCharacter } from '../types';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { drawCharacter } from './characterRenderer';

export function preloadWorkshop() {
  return preloadWalkableImages([WORKSHOP.image]);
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

export function positionWorkshopOverlay(
  ctx: CanvasRenderingContext2D,
  overlay: HTMLDivElement,
  table: WorkshopTable,
  scaleX: number,
  scaleY: number,
) {
  const { a, b, c, d, e, f } = ctx.getTransform();
  const { x, y } = table.boardAnchor;
  const values = [
    ['--workshop-camera', 'matrix(' + [
      a * scaleX, b * scaleY, c * scaleX, d * scaleY, e * scaleX, f * scaleY,
    ].join(', ') + ')'],
    ['--workshop-table-x', `${(a * x + c * y + e) * scaleX}px`],
    ['--workshop-table-y', `${(b * x + d * y + f) * scaleY}px`],
    ['--workshop-display-visible', 'visible'],
  ];

  for (const [property, value] of values) {
    if (overlay.style.getPropertyValue(property) !== value) overlay.style.setProperty(property, value);
  }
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
