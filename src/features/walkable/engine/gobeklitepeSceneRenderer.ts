import {
  GOBEKLI_CHARACTER_CONFIG,
  GOBEKLI_COORDS,
  GOBEKLI_OBSTACLES,
  GOBEKLI_SCENE,
  GOBEKLI_WALKABLE_MASK,
  resolveGobeklitepeStudentCharacter,
  type GobekliPoseIndex,
  type GobekliSelinStopId,
} from '@/src/data/gobeklitepeConfig';
import {
  getStudentCharacter,
  STUDENT_ATLAS_FRAME,
  type StudentCharacterId,
} from '@/src/data/studentCharacters';
import type { PlayerCharacter, Position } from '../types';
import { getLoadedAsset, getStudentCharacterAtlas } from './assetLoader';
import type { GobeklitepePitDigSurface } from './gobeklitepeDigLayers';
import { DEFAULT_HITBOX } from './pathfinding';

export interface GobekliRenderState {
  selinStop: GobekliSelinStopId;
  selinPose: GobekliPoseIndex;
  selinOpacity: number;
  activeObjective: 'fox' | 'table' | null;
  showDigSurface: boolean;
  showDigSoil: boolean;
  brushCursor: Position | null;
  brushRadiusWorld: number;
  debugOverlay: boolean;
  digSurface: GobeklitepePitDigSurface | null;
}

/**
 * Göbeklitepe görsellerini yalnızca bu sahne açıldığında tembel olarak yükler.
 * Öğrenci kendi profilinin yürüme/duruş atlasını kullanır; sabit Deniz görselleri
 * ve Selin'in 3. pozu (sarmal taş) yüklenmez.
 */
export function preloadGobeklitepeAssets(profileCharacterId?: StudentCharacterId): void {
  getLoadedAsset(GOBEKLI_SCENE.backgroundUrl);
  getLoadedAsset(GOBEKLI_SCENE.foxCloseUpUrl);
  getLoadedAsset(GOBEKLI_CHARACTER_CONFIG.selinPoseUrls[1]);
  getLoadedAsset(GOBEKLI_CHARACTER_CONFIG.selinPoseUrls[2]);
  const { characterId } = resolveGobeklitepeStudentCharacter(profileCharacterId);
  getStudentCharacterAtlas(characterId);
}

function drawGroundedShadow(ctx: CanvasRenderingContext2D, x: number, footY: number, scale = 1): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x + 2, footY + 1, 28 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(42, 26, 12, 0.22)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, footY, 17 * scale, 5.8 * scale, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30, 18, 8, 0.36)';
  ctx.fill();
  ctx.restore();
}

function drawSelinSprite(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  x: number,
  footY: number,
  opacity: number,
  reducedMotion: boolean,
): void {
  const {
    characterHeightPx,
    spriteCanvasWidth,
    spriteCanvasHeight,
    spriteVisibleHeight,
    spriteFootBaselineY,
  } = GOBEKLI_CHARACTER_CONFIG;

  const drawCanvasH = characterHeightPx * (spriteCanvasHeight / spriteVisibleHeight);
  const drawCanvasW = drawCanvasH * (spriteCanvasWidth / spriteCanvasHeight);
  const footOffset = drawCanvasH * (spriteFootBaselineY / spriteCanvasHeight);
  const bob = reducedMotion ? 0 : Math.sin(performance.now() / 560) * 0.7;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, opacity));
  drawGroundedShadow(ctx, x, footY, 1);

  if (image && image.naturalHeight > 0) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      image,
      x - drawCanvasW / 2,
      footY - footOffset + bob,
      drawCanvasW,
      drawCanvasH,
    );
  } else {
    ctx.fillStyle = '#6d5840';
    ctx.fillRect(x - 18, footY - characterHeightPx + 24, 36, characterHeightPx - 24);
    ctx.fillStyle = '#f2c8a4';
    ctx.beginPath();
    ctx.arc(x, footY - characterHeightPx + 14, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Aktif öğrenci profilinin kampüs atlasından yürüme ve duruş karelerini çizer.
 * Öğrenci VR konuğu olarak her zaman kendi profilinin kampüs kıyafetiyle görünür.
 */
function drawProfileStudentAtlas(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  footY: number,
  reducedMotion: boolean,
): void {
  const { characterId } = resolveGobeklitepeStudentCharacter(player.characterId);
  const profileChar = getStudentCharacter(characterId);
  const atlas = getStudentCharacterAtlas(characterId);

  const { width: CELL_W, height: CELL_H } = STUDENT_ATLAS_FRAME;
  const charScale = profileChar?.scale ?? 1;
  const renderH = GOBEKLI_CHARACTER_CONFIG.characterHeightPx * 1.06 * charScale;
  const renderW = renderH * (CELL_W / CELL_H);

  ctx.save();
  drawGroundedShadow(ctx, player.x, footY, 1);

  if (!atlas || atlas.naturalHeight === 0) {
    ctx.fillStyle = '#3b6e8c';
    ctx.fillRect(player.x - 18, footY - GOBEKLI_CHARACTER_CONFIG.characterHeightPx + 24, 36, GOBEKLI_CHARACTER_CONFIG.characterHeightPx - 24);
    ctx.fillStyle = '#f2c8a4';
    ctx.beginPath();
    ctx.arc(player.x, footY - GOBEKLI_CHARACTER_CONFIG.characterHeightPx + 14, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  let row = 0; // 0: down, 1: up, 2: right, 3: left
  if (player.direction === 'up') row = 1;
  else if (player.direction === 'right') row = 2;
  else if (player.direction === 'left') row = 3;

  const isWalking = player.state === 'walk';
  const backWalkFrames = profileChar?.backWalkFrames ?? false;
  const useBackIdle = isWalking && player.direction === 'up' && !backWalkFrames;

  let col = 0; // 0: idle
  if (isWalking && !useBackIdle) {
    const walkCycle = [1, 2, 3, 2];
    col = walkCycle[Math.floor(player.walkFrame) % walkCycle.length];
  }

  const now = reducedMotion ? 0 : performance.now();
  const bob = reducedMotion
    ? 0
    : useBackIdle
      ? -Math.abs(Math.sin((player.walkFrame * Math.PI) / 2)) * 2.2
      : isWalking
        ? 0
        : Math.sin(now / 520) * 0.7;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(
    atlas,
    col * CELL_W,
    row * CELL_H,
    CELL_W,
    CELL_H,
    player.x - renderW / 2,
    footY - renderH + 7 + bob,
    renderW,
    renderH,
  );
  ctx.restore();
}

function drawObjectivePulse(
  ctx: CanvasRenderingContext2D,
  pos: Position,
  reducedMotion: boolean,
): void {
  const pulse = reducedMotion ? 0.5 : (Math.sin(performance.now() / 420) + 1) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y + 18, 36 + pulse * 10, 14 + pulse * 4, 0, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(34, 211, 238, ${0.42 + pulse * 0.42})`;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y + 18, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(34, 211, 238, ${0.14 + pulse * 0.12})`;
  ctx.fill();
  ctx.restore();
}

function drawPolygonPath(ctx: CanvasRenderingContext2D, pts: readonly Position[]): void {
  if (pts.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.closePath();
}

function drawDebugOverlay(ctx: CanvasRenderingContext2D, player: PlayerCharacter): void {
  ctx.save();
  drawPolygonPath(ctx, GOBEKLI_WALKABLE_MASK.outer);
  ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(22, 163, 74, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  for (const hole of GOBEKLI_WALKABLE_MASK.holes) {
    drawPolygonPath(ctx, hole);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.26)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  for (const obs of GOBEKLI_OBSTACLES) {
    ctx.fillStyle = 'rgba(249, 115, 22, 0.30)';
    ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
    ctx.strokeStyle = 'rgba(234, 88, 12, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
  }

  const circles = [
    { label: 'Tilki Durağı (r=90)', ...GOBEKLI_COORDS.foxStop, color: '#e879f9' },
    { label: 'Çalışma Masası (r=90)', ...GOBEKLI_COORDS.tableStop, color: '#38bdf8' },
  ];
  for (const c of circles) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(c.x - 66, c.y - c.radius - 24, 132, 20);
    ctx.fillStyle = c.color;
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.label, c.x, c.y - c.radius - 10);
  }

  const left = player.x - DEFAULT_HITBOX.width / 2;
  const top = player.y + DEFAULT_HITBOX.offsetY;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.strokeRect(left, top, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height);
  ctx.restore();
}

export function renderGobeklitepeBackground(
  ctx: CanvasRenderingContext2D,
  state: GobekliRenderState,
  reducedMotion: boolean,
): void {
  const { width: W, height: H, backgroundUrl } = GOBEKLI_SCENE;
  const bg = getLoadedAsset(backgroundUrl);
  if (bg && bg.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bg, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#c89b6e';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#4a321f';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Göbeklitepe kazı alanı yükleniyor…', W / 2, H / 2);
  }

  // Sahne içi kazı: arka planın üstüne, çukur çokgenine kırpılmış taş + toprak katmanı
  if (state.showDigSurface && state.digSurface) {
    state.digSurface.renderOntoScene(
      ctx,
      state.showDigSoil,
      state.brushCursor,
      state.brushRadiusWorld,
      reducedMotion,
    );
  }

  if (state.activeObjective === 'fox') {
    drawObjectivePulse(ctx, GOBEKLI_COORDS.foxStop, reducedMotion);
  } else if (state.activeObjective === 'table') {
    drawObjectivePulse(ctx, GOBEKLI_COORDS.tableStop, reducedMotion);
  }
}

export function renderGobeklitepeActors(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  state: GobekliRenderState,
  reducedMotion: boolean,
): void {
  const selinPos = GOBEKLI_COORDS.selinStops[state.selinStop];
  // Selin'in 3. pozu (sarmal taş) asla kullanılmaz
  const safeSelinPose: GobekliPoseIndex = state.selinPose === 3
    ? GOBEKLI_CHARACTER_CONFIG.selinWorkingPoseIndex
    : state.selinPose;
  const selinImg = getLoadedAsset(GOBEKLI_CHARACTER_CONFIG.selinPoseUrls[safeSelinPose]);

  const playerFootY = player.y + 18;
  const selinFootY = selinPos.y + 18;

  const drawSelin = () => {
    if (state.selinOpacity <= 0.01) return;
    drawSelinSprite(ctx, selinImg, selinPos.x, selinFootY, state.selinOpacity, reducedMotion);
  };

  const drawStudent = () => {
    drawProfileStudentAtlas(ctx, player, playerFootY, reducedMotion);
  };

  // Y derinlik sıralaması (önde olan karakter üste çizilir)
  if (selinFootY <= playerFootY) {
    drawSelin();
    drawStudent();
  } else {
    drawStudent();
    drawSelin();
  }

  if (!import.meta.env.PROD && state.debugOverlay) {
    drawDebugOverlay(ctx, player);
  }
}
