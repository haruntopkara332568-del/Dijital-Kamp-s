import { PRESS_CLUB } from '@/src/data/pressClub';
import type { PlayerCharacter } from '../types';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { drawCharacter } from './characterRenderer';
import { pressClubRoomCanvas, pressScreenPhotoUrls } from './pressClubScreens';

export function preloadPressClub() {
  // Ekran fotoğrafları odanın açılmasını bekletmez; yüklendikçe ekranlarda görünür.
  for (const url of pressScreenPhotoUrls()) getLoadedAsset(url);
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
  // Duvardaki ekranlar dönen Tuz Gölü haberleriyle birlikte çizilir.
  const room = pressClubRoomCanvas(image, performance.now()) ?? image;
  ctx.drawImage(room, 0, 0, PRESS_CLUB.width, PRESS_CLUB.height);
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
