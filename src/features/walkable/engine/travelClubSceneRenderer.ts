import { LIFT_ROOMS, type LiftRoom, type LiftRoomTable, type RoomLiftState } from '@/src/data/liftRooms';
import { getStudentCharacter } from '@/src/data/studentCharacters';
import { getLoadedAsset, preloadWalkableImages } from './assetLoader';
import { CHARACTER_SCALES, drawCharacter } from './characterRenderer';
import type { CharacterDirection, PlayerCharacter, Position } from '../types';

const tableMasks = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
const EMPTY_LIFT: RoomLiftState = { phase: 'standing' };

export function preloadTravelClub() {
  return preloadWalkableImages([LIFT_ROOMS.production_travel.image]);
}

function getForeground(image: HTMLImageElement, foreground: NonNullable<LiftRoom['foreground']>) {
  const cached = tableMasks.get(image);
  if (cached) return cached;
  const { crop, path, sourceSize } = foreground;
  const canvas = document.createElement('canvas');
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;

  ctx.translate(-crop.x, -crop.y);
  ctx.clip(new Path2D(path));
  ctx.drawImage(image, 0, 0, sourceSize.width, sourceSize.height);
  tableMasks.set(image, canvas);
  return canvas;
}

export function renderLiftRoomBackground(ctx: CanvasRenderingContext2D, room: LiftRoom, table?: LiftRoomTable) {
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle = room.backdrop;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  const image = getLoadedAsset(room.image);
  if (!image) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, room.width, room.height);
  if (table?.surface && table.light) drawTableLight(ctx, table.surface, table.light);
  for (const { name, actionAnchor, labelAnchor } of room.tables) {
    drawLiftTableLabel(ctx, name, labelAnchor ?? { x: actionAnchor.x, y: actionAnchor.y - 18 });
  }
}

function drawLiftTableLabel(ctx: CanvasRenderingContext2D, name: string, { x, y }: Position) {
  ctx.save();
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const width = Math.ceil(ctx.measureText(name).width) + 20;
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 13, width, 26, 6);
  ctx.fillStyle = '#102d3bee';
  ctx.fill();
  ctx.strokeStyle = '#74d2d4';
  ctx.stroke();
  ctx.fillStyle = '#effffa';
  ctx.fillText(name, x, y);
  ctx.restore();
}

function drawTableLight(ctx: CanvasRenderingContext2D, surface: readonly Position[], { x, y }: Position) {
  ctx.save();
  ctx.beginPath();
  surface.forEach(({ x, y }, index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  const light = ctx.createRadialGradient(x, y, 1, x, y, 130);
  light.addColorStop(0, 'rgba(92, 255, 242, 0.28)');
  light.addColorStop(0.6, 'rgba(53, 226, 235, 0.16)');
  light.addColorStop(1, 'rgba(53, 226, 235, 0)');
  ctx.fillStyle = light;
  ctx.fill();
  ctx.restore();
}

function drawStandingStudent(ctx: CanvasRenderingContext2D, room: LiftRoom, player: PlayerCharacter, feetY: number) {
  const { farY, nearY, minScale, scaleRange } = room.floorDepth;
  const depth = Math.max(0, Math.min(1, (feetY - farY) / (nearY - farY)));
  const scale = minScale + depth * scaleRange;
  ctx.save();
  ctx.translate(player.x, feetY);
  ctx.scale(scale, scale);
  drawCharacter(ctx, { ...player, x: 0, y: -room.feetOffset }, 'idle');
  ctx.restore();
}

function liftHeight(state: RoomLiftState, { travel, durationMs }: LiftRoomTable['lift']): number {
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
  // Büyük ölçekli karakterde başın kırpılmaması için ara canvas yalnızca yukarı doğru uzar.
  const characterScale = getStudentCharacter(player.characterId)?.scale ?? 1;
  const extra = Math.round(CHARACTER_SCALES.scale15.height * (characterScale - 1));
  const height = 46 + extra;
  if (!riderCanvas) {
    riderCanvas = document.createElement('canvas');
    riderCanvas.width = 72;
    riderCanvas.height = height;
  } else if (riderCanvas.height !== height) {
    riderCanvas.height = height;
  }
  const riderCtx = riderCanvas.getContext('2d');
  if (!riderCtx) return;
  riderCtx.clearRect(0, 0, riderCanvas.width, riderCanvas.height);
  drawCharacter(riderCtx, { ...player, x: 36, y: height, direction, state: 'idle' }, 'idle');
  ctx.drawImage(riderCanvas, -34, -41 - (extra * 43) / 46, 68, (height * 43) / 46);
}

function drawLift(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  state: RoomLiftState,
  lift: LiftRoomTable['lift'],
) {
  const { base, baseRadiusX, baseRadiusY, scale } = lift;
  const height = liftHeight(state, lift);
  const seatY = -27 - height;
  const facesTable = height >= lift.travel / 2;
  const sideView = facesTable && lift.direction === 'left';
  const seatRadius = sideView ? 19 : 23;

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

  if (sideView) {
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
    drawRider(ctx, player, facesTable ? lift.direction : 'up');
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
  if (sideView) {
    ctx.roundRect(-13, seatY - 10, 25, 6, 3);
    ctx.roundRect(7, seatY - 8, 5, 13, 2);
  } else {
    ctx.roundRect(-25, seatY - 12, 8, 17, 3);
    ctx.roundRect(17, seatY - 12, 8, 17, 3);
  }
  ctx.fill();
  ctx.restore();
}

export function projectLiftTableAnchor(
  ctx: CanvasRenderingContext2D, anchor: Position, scaleX: number, scaleY: number, canvasTop: number,
): Position {
  const point = ctx.getTransform().transformPoint(anchor);
  return { x: Math.round(point.x * scaleX), y: Math.round(point.y * scaleY + canvasTop) };
}

export function renderLiftRoomEntities(
  ctx: CanvasRenderingContext2D, room: LiftRoom, player: PlayerCharacter, state: RoomLiftState,
) {
  const feetY = player.y + room.feetOffset;
  let drawStudent = state.phase === 'standing';
  const foreground = room.foreground;
  if (drawStudent && foreground) {
    const { center, radiusX, radiusY } = foreground.ground;
    const offsetX = (player.x - center.x) / radiusX;
    const frontAtPlayer = center.y + radiusY * Math.sqrt(Math.max(0, 1 - offsetX * offsetX));
    if (feetY <= frontAtPlayer) {
      drawStandingStudent(ctx, room, player, feetY);
      drawStudent = false;
      const image = getLoadedAsset(room.image);
      const mask = image && getForeground(image, foreground);
      if (mask) {
        const ratio = room.width / foreground.sourceSize.width;
        ctx.drawImage(mask, foreground.crop.x * ratio, foreground.crop.y * ratio, mask.width * ratio, mask.height * ratio);
      }
    }
  }

  // Room tables are ordered from back to front by chair base depth.
  for (const table of room.tables) {
    const { base, baseRadiusY, scale } = table.lift;
    if (drawStudent && feetY <= base.y + baseRadiusY * scale) {
      drawStandingStudent(ctx, room, player, feetY);
      drawStudent = false;
    }
    const occupant = state.phase !== 'standing' && state.tableId === table.id ? state : EMPTY_LIFT;
    drawLift(ctx, player, occupant, table.lift);
  }
  if (drawStudent) drawStandingStudent(ctx, room, player, feetY);
}
