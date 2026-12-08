/** Aksaray Deneme Bahçesi çizimi. Resim ve figürler dosyadan gelir; kod yalnız arayüz işaretlerini çizer. */
import {
  AGRICULTURAL_ENGINEER,
  AGRICULTURAL_GARDEN as GARDEN,
  AGRICULTURAL_PARCELS,
  ENGINEER_HAND,
  PROBE_DROP_MS,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';
import { RING_SIZES } from '@/src/data/interactionPoints';
import { engineerHoldsMeter } from '../agriculturalFlow';
import type { Guide } from '../agriculturalGuide';
import type { useAgriculturalEngineerVisit } from '../useAgriculturalEngineerVisit';
import type { InteractiveZone, PlayerCharacter, Position } from '../types';
import { AGRICULTURAL_ASSET_URLS, getLoadedAsset } from './assetLoader';
import { ATLAS_WALK_CYCLE, drawAtlasNpc, drawCharacter } from './characterRenderer';

type SceneState = ReturnType<ReturnType<typeof useAgriculturalEngineerVisit>['readScene']>;

/** Bahçedeki kişiler avlu ölçüsüne göre büyütülür. */
const STUDENT_SCALE = 1.55;
const ENGINEER_SCALE = 2;
const METER_HEIGHT = 74;
const FEET = 18;
/** Mühendisin büyütülmemiş çizim ölçüsü ve elindeki ölçerin boyu. */
const ENGINEER_SIZE = { width: 53, height: 68 };
const HELD_METER_HEIGHT = 24;

export function renderAgriculturalGardenBackground(
  ctx: CanvasRenderingContext2D,
  zones: readonly InteractiveZone[],
  reducedMotion: boolean,
) {
  const { width, height } = GARDEN;
  // Dar ekranda sahnenin üstünde ve altında kalan boşluk gök ve toprakla tamamlanır.
  ctx.fillStyle = '#e9d9ae';
  ctx.fillRect(-width, -height * 2, width * 3, height * 2 + 1);
  ctx.fillStyle = '#b98457';
  ctx.fillRect(-width, height - 1, width * 3, height * 2);

  const image = getLoadedAsset(AGRICULTURAL_ASSET_URLS.garden);
  if (image) {
    ctx.drawImage(image, 0, 0, width, height);
  } else {
    // Yer tutucu: düz gök, toprak ve parsel alanları.
    ctx.fillStyle = '#e9d9ae';
    ctx.fillRect(0, 0, width, 240);
    ctx.fillStyle = '#b98457';
    ctx.fillRect(0, 240, width, height - 240);
    ctx.fillStyle = '#6e4a30';
    for (const bed of GARDEN.walkableMask.holes) {
      ctx.beginPath();
      bed.forEach(({ x, y }, index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.fill();
    }
    ctx.fillStyle = '#172b47';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText(AGRICULTURAL_ENGINEER.gardenName, 40, 120);
  }

  // Halkaların altındaki koyu zemin; hareket azaltıldığında da belirgin kalır.
  ctx.save();
  for (const { ring } of zones) {
    if (!ring) continue;
    const radii = RING_SIZES[ring.size];
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, radii.x + 7, radii.y + 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(17, 33, 56, 0.45)';
    ctx.fill();
    if (reducedMotion) {
      ctx.strokeStyle = '#112138';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWater(ctx: CanvasRenderingContext2D, now: number, reducedMotion: boolean) {
  const path = GARDEN.pipe;
  const trace = () => {
    ctx.beginPath();
    path.forEach(({ x, y }, index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  };
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  trace();
  ctx.strokeStyle = '#249ab0';
  ctx.lineWidth = 6;
  ctx.stroke();
  if (!reducedMotion) {
    // Damlalar boru boyunca ilerler.
    trace();
    ctx.setLineDash([2, 16]);
    ctx.lineDashOffset = -((now / 28) % 18);
    ctx.strokeStyle = '#eefcff';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

function drawMeter(ctx: CanvasRenderingContext2D, soil: Position, drop: number) {
  const image = getLoadedAsset(AGRICULTURAL_ASSET_URLS.meter);
  const meterWidth = image ? (METER_HEIGHT * image.width) / image.height : 12;
  const top = soil.y - METER_HEIGHT + 8 - drop;
  ctx.save();
  // Toprağın altında kalan uç görünmez.
  ctx.beginPath();
  ctx.rect(soil.x - 40, soil.y - 200, 80, 200);
  ctx.clip();
  if (image) ctx.drawImage(image, soil.x - meterWidth / 2, top, meterWidth, METER_HEIGHT);
  else {
    ctx.fillStyle = '#4b5a6e';
    ctx.fillRect(soil.x - meterWidth / 2, top, meterWidth, METER_HEIGHT);
  }
  ctx.restore();
}

/** Elde tutulan ölçer: el, başın hemen altındaki boyundan kavrar. */
function drawHeldMeter(ctx: CanvasRenderingContext2D, guide: Guide, now: number, reducedMotion: boolean) {
  const image = getLoadedAsset(AGRICULTURAL_ASSET_URLS.meter);
  if (!image) return;
  const column = guide.state === 'walk' ? ATLAS_WALK_CYCLE[Math.floor(guide.walkFrame) % ATLAS_WALK_CYCLE.length] : 0;
  const [handX, handY] = ENGINEER_HAND[guide.direction][column];
  // Çizicideki durağan nefes salınımıyla birlikte hareket eder.
  const bob = guide.state === 'walk' || reducedMotion ? 0 : Math.sin(now / 520) * 0.7;
  const x = -ENGINEER_SIZE.width / 2 + (handX * ENGINEER_SIZE.width) / 140;
  const y = FEET + 3 - ENGINEER_SIZE.height + (handY * ENGINEER_SIZE.height) / 180 + bob;
  const width = (HELD_METER_HEIGHT * image.width) / image.height;
  ctx.drawImage(image, x - width / 2, y - HELD_METER_HEIGHT * 0.33, width, HELD_METER_HEIGHT);
}

/** Verilen ayak noktasına göre büyüterek çizer. */
function scaled(ctx: CanvasRenderingContext2D, position: Position, scale: number, draw: () => void) {
  ctx.save();
  ctx.translate(position.x, position.y + FEET);
  ctx.scale(scale, scale);
  ctx.translate(0, -FEET);
  draw();
  ctx.restore();
}

export function renderAgriculturalGardenEntities(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  scene: SceneState,
  layer: HTMLDivElement | null,
  scaleX: number,
  scaleY: number,
  reducedMotion: boolean,
) {
  const { state, guide, plantedAt, now } = scene;
  if (state.valveOpen) drawWater(ctx, now, reducedMotion);

  const entities: { y: number; draw: () => void }[] = [];
  for (const { id } of AGRICULTURAL_PARCELS) {
    if (state.readings[id] === undefined) continue;
    const { soil } = GARDEN.parcels[id];
    const progress = reducedMotion ? 1 : Math.min(1, (now - (plantedAt[id as ParcelId] ?? 0)) / PROBE_DROP_MS);
    entities.push({ y: soil.y - FEET, draw: () => drawMeter(ctx, soil, (1 - progress) * 46) });
  }
  entities.push({
    y: guide.y,
    draw: () => scaled(ctx, guide, ENGINEER_SCALE, () => {
      const atlas = getLoadedAsset(AGRICULTURAL_ASSET_URLS.engineer);
      const local = { ...guide, x: 0, y: 0 };
      if (atlas) {
        const held = engineerHoldsMeter(state);
        // Arkadan görünürken ölçer gövdenin arkasında kalır.
        if (held && guide.direction === 'up') drawHeldMeter(ctx, local, now, reducedMotion);
        drawAtlasNpc(ctx, atlas, local, ENGINEER_SIZE.width, ENGINEER_SIZE.height);
        if (held && guide.direction !== 'up') drawHeldMeter(ctx, local, now, reducedMotion);
      } else {
        ctx.beginPath();
        ctx.roundRect(-13, -45, 26, 63, 12);
        ctx.fillStyle = '#09505e';
        ctx.fill();
        ctx.fillStyle = '#fffdf8';
        ctx.font = '700 7px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Mühendis', 0, -12);
      }
    }),
  });
  entities.push({
    y: player.y,
    draw: () => scaled(ctx, player, STUDENT_SCALE, () => drawCharacter(ctx, { ...player, x: 0, y: 0 }, 'idle', false)),
  });
  entities.sort((a, b) => a.y - b.y).forEach(({ draw }) => draw());

  // Değer balonları tuvalle aynı konumda duran HTML etiketleridir.
  if (!layer) return;
  const { a, d, e, f } = ctx.getTransform();
  const canvas = ctx.canvas as HTMLCanvasElement;
  for (const element of layer.querySelectorAll<HTMLElement>('[data-anchor]')) {
    const parcel = Number(element.dataset.anchor) as ParcelId;
    const { soil } = GARDEN.parcels[parcel];
    const half = element.offsetWidth / 2;
    const width = canvas.width * scaleX;
    const x = Math.min(width - half - 4, Math.max(half + 4, (soil.x * a + e) * scaleX)) + canvas.offsetLeft;
    const y = ((soil.y - METER_HEIGHT + 4) * d + f) * scaleY + canvas.offsetTop;
    const transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
    if (element.style.transform !== transform) element.style.transform = transform;
    if (element.style.visibility !== 'visible') element.style.visibility = 'visible';
  }
}
