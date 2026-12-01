import { PRESS_CLUB } from '@/src/data/pressClub';
import type { PlayerCharacter } from '../types';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { drawCharacter } from './characterRenderer';

export function preloadPressClub() {
  return preloadWalkableImages([PRESS_CLUB.image]);
}

export function renderPressClubBackground(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = '#322d29';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  const image = getLoadedAsset(PRESS_CLUB.image);
  if (!image) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, PRESS_CLUB.width, PRESS_CLUB.height);
}

export function renderPressClubStudent(ctx: CanvasRenderingContext2D, player: PlayerCharacter) {
  const feetY = player.y + PRESS_CLUB.feetOffset;
  const depth = (feetY - PRESS_CLUB.rearFloorY) / (PRESS_CLUB.height - PRESS_CLUB.rearFloorY);
  const scale = 0.56 + Math.max(0, Math.min(1, depth)) * 0.36;

  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -PRESS_CLUB.feetOffset }, 'idle');
  ctx.restore();
}
