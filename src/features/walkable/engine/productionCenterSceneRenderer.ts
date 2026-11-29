import {
  PRODUCTION_CENTER,
  PRODUCTION_CENTER_FRIEZE,
  PRODUCTION_ROOM_PENDING,
  PRODUCTION_ROOM_SCENES,
  PRODUCTION_ROOMS,
  type ProductionCenterScene,
} from '@/src/data/productionCenter';

type Point = readonly [number, number];
type Motif = (typeof PRODUCTION_ROOMS)[keyof typeof PRODUCTION_ROOMS]['motif'];

const { width, height, floorY, sideWallWidth: west } = PRODUCTION_CENTER;
const east = width - west;
const sceneLayers = new Map<ProductionCenterScene, { canvas: HTMLCanvasElement; compact: boolean }>();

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

function drawFloor(ctx: CanvasRenderingContext2D, isHall: boolean) {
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

  if (isHall) {
    const { x } = PRODUCTION_CENTER.courtyardExit;
    const sill = gradient(ctx, 0, height - 17, 0, height - 1, '#eee0c2', '#936e50');
    polygon(ctx, [[x - 45, height - 16], [x + 45, height - 16], [x + 57, height - 1], [x - 57, height - 1]], sill);
    ctx.fillStyle = '#3f7772';
    ctx.fillRect(x - 37, height - 13, 74, 3);
  }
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

function drawFrieze(ctx: CanvasRenderingContext2D, compact: boolean) {
  const x = width / 2 - 167;
  const y = compact ? 700 : 668;
  const h = compact ? 21 : 27;

  ctx.fillStyle = '#75543b';
  ctx.fillRect(x + 2, y + 2, 334, h);
  ctx.fillStyle = gradient(ctx, x, y, x, y + h, '#f4dfb4', '#c6a37b');
  ctx.fillRect(x, y, 334, h);
  ctx.strokeStyle = '#9e7a55';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 3, y + 3, 328, h - 6);

  ctx.font = 'bold 14px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f9e6c1';
  ctx.fillText(PRODUCTION_CENTER_FRIEZE, width / 2, y + h / 2 + 0.8, 300);
  ctx.fillStyle = '#342316';
  ctx.fillText(PRODUCTION_CENTER_FRIEZE, width / 2, y + h / 2, 300);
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

function drawMotif(ctx: CanvasRenderingContext2D, motif: Motif, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#74513c';
  ctx.fillRect(-10, -11, 20, 22);
  ctx.fillStyle = '#eedab2';
  ctx.fillRect(-8.5, -9.5, 17, 19);
  ctx.strokeStyle = '#426562';
  ctx.lineWidth = 0.8;
  if (motif === 'map') {
    ctx.beginPath();
    ctx.moveTo(-7, 6);
    ctx.lineTo(-3, 0);
    ctx.lineTo(2, 2);
    ctx.lineTo(5, -5);
    ctx.stroke();
    for (const [cx, cy] of [[-7, 6], [-3, 0], [2, 2], [5, -5]]) {
      ctx.beginPath();
      ctx.arc(cx, cy, 0.9, 0, Math.PI * 2);
      ctx.fillStyle = '#aa673b';
      ctx.fill();
    }
    polygon(ctx, [[-4, -7], [-3, -5], [-4, -3], [-5, -5]], '#426562');
  } else if (motif === 'journal') {
    ctx.beginPath();
    ctx.moveTo(-7, 5);
    ctx.lineTo(-7, -4);
    ctx.quadraticCurveTo(-2, -6, 0, -3);
    ctx.quadraticCurveTo(4, -6, 7, -4);
    ctx.lineTo(7, 5);
    ctx.quadraticCurveTo(3, 4, 0, 7);
    ctx.quadraticCurveTo(-3, 4, -7, 5);
    ctx.closePath();
    ctx.moveTo(0, -3);
    ctx.lineTo(0, 6);
    ctx.stroke();
    ctx.strokeStyle = '#a36239';
    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.lineTo(6, -6);
    ctx.stroke();
  } else {
    ctx.strokeRect(-6.5, -6, 5, 13);
    ctx.strokeRect(0, -5, 6.5, 11);
    ctx.fillStyle = '#48908b';
    ctx.fillRect(-5.7, -4.7, 3.4, 4);
    for (const row of [-3, 0, 3]) {
      ctx.fillStyle = '#8d6348';
      ctx.fillRect(1.2, row, 4, 0.65);
    }
  }
  ctx.restore();
}

function drawSpace(ctx: CanvasRenderingContext2D, scene: ProductionCenterScene, compact: boolean) {
  const isHall = scene === 'production_center';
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

  drawFloor(ctx, isHall);
  if (isHall) {
    drawFrieze(ctx, compact);
    for (const id of PRODUCTION_ROOM_SCENES) {
      const room = PRODUCTION_ROOMS[id];
      drawPortal(ctx, room.x, room.tilt, room.sign, compact);
      drawMotif(ctx, room.motif, room.motifX, 773);
    }
    return;
  }

  const room = PRODUCTION_ROOMS[scene];
  ctx.save();
  ctx.translate(compact ? 325 : width / 2, 0);
  plaque(ctx, compact ? 707 : 653, 214, [room.name]);
  ctx.fillStyle = '#352418';
  ctx.font = 'bold 13px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  if (scene !== 'production_travel') {
    ctx.fillText(PRODUCTION_ROOM_PENDING, 0, compact ? 748 : 698);
  }
  ctx.restore();
  drawPortal(ctx, PRODUCTION_CENTER.roomExit.x, 0, ['Salona Dön'], compact);
  if (scene === 'production_travel') {
    drawMotif(ctx, 'map', PRODUCTION_CENTER.travelMap.x, 774, 2.2);
    ctx.fillStyle = '#352418';
    ctx.font = 'bold 12px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText('Rota Aksaray', PRODUCTION_CENTER.travelMap.x, 813);
  }
}

export function renderProductionCenterBackground(ctx: CanvasRenderingContext2D, scene: ProductionCenterScene) {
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
