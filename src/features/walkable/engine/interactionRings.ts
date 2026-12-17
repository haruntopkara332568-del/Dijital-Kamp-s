/** Avlu ve tüm iç mekânların kullandığı tek zemin halkası çizimi. */
import { RING_SIZES, ringActivates, ringActivatesAgainstWall } from '@/src/data/interactionPoints';
import type { InteractionRing, InteractiveZone, Position, RingFacing } from '../types';

const PULSE_MS = 1500;
/** Nabızda halka yalnız büyür; etkileşim alanı en çok `ACTIVATION_REACH` payı kadar halkadan büyüktür. */
const PULSE_GROWTH = 0.06;
const OUTLINE = 'rgba(28, 62, 64, 0.34)';

const FACING: Record<RingFacing, readonly [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

let seenSearch = '';
let debugView = false;

/** Geliştirici işaretleri yalnız geliştirme ortamında, adres sonuna ?debug=1 eklenince görünür (D-035). */
export function isDebugView(): boolean {
  if (!import.meta.env.DEV) return false;
  // Her karede çağrılır; adres yalnız değiştiğinde yeniden okunur.
  if (!debugView && typeof window !== 'undefined' && window.location.search !== seenSearch) {
    seenSearch = window.location.search;
    debugView = new URLSearchParams(seenSearch).get('debug') === '1';
  }
  return debugView;
}

export function drawInteractionRing(
  ctx: CanvasRenderingContext2D,
  ring: InteractionRing,
  time: number,
  active: boolean,
) {
  const wave = 0.5 - 0.5 * Math.cos((time * 2 * Math.PI) / PULSE_MS);
  const radii = RING_SIZES[ring.size];
  const scale = 1 + PULSE_GROWTH * wave;
  const light = active ? 1 : 0.62 + 0.14 * wave;
  const { x, y, facing, label } = ring;

  const [dx, dy] = FACING[facing];
  const reach = (dx ? radii.x : radii.y) + 4;
  const tipX = x + dx * reach;
  const tipY = y + dy * reach;
  const chevron = () => {
    ctx.beginPath();
    ctx.moveTo(tipX - dx * 6 - dy * 6, tipY - dy * 6 - dx * 6);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(tipX - dx * 6 + dy * 6, tipY - dy * 6 + dx * 6);
  };

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, radii.x * scale, radii.y * scale, 0, 0, Math.PI * 2);
  // Beyaz taşta okunması için ince koyu dış hat, üstünde açık renkli çizgi.
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = active ? 5 : 4;
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 249, 219, ${active ? 0.34 : 0.09 + 0.06 * wave})`;
  ctx.fill();
  ctx.strokeStyle = `rgba(255, 249, 219, ${light})`;
  ctx.lineWidth = active ? 2.6 : 1.7;
  ctx.stroke();

  chevron();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4;
  ctx.stroke();
  chevron();
  ctx.strokeStyle = `rgba(255, 249, 219, ${light})`;
  ctx.lineWidth = active ? 2.4 : 1.7;
  ctx.stroke();

  if (label) drawRingLabel(ctx, x, y, label);
  ctx.restore();
}

// Keşif salonunun zemindeki oda adları.
function drawRingLabel(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
  const zoom = ctx.getTransform?.().a || 1;
  const fontSize = Math.max(13, 10 / zoom);
  ctx.font = '600 ' + fontSize + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const breakAt = zoom < 0.72 && label.endsWith(' Kulübü') ? label.lastIndexOf(' ') : -1;
  const lines = breakAt < 0 ? [label] : [label.slice(0, breakAt), label.slice(breakAt + 1)];
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(22, 47, 49, 0.8)';
  ctx.fillStyle = '#fff9df';
  const maxWidth = 2 * (x - 4);
  lines.forEach((line, index) => {
    const labelY = y + 25 + (index - (lines.length - 1) / 2) * fontSize;
    ctx.strokeText(line, x, labelY, maxWidth);
    ctx.fillText(line, x, labelY, maxWidth);
  });
}

/** Sahnedeki etkin halkaları çizer; öğrenci içindeyse halka parlar. */
export function drawZoneRings(
  ctx: CanvasRenderingContext2D,
  zones: readonly InteractiveZone[],
  player: Position,
  time: number,
  isBlocked?: (x: number, y: number) => boolean,
) {
  for (const zone of zones) {
    if (!zone.ring || zone.ringVisible?.() === false) continue;
    const active = ringActivates(zone.ring, player) ||
      (isBlocked !== undefined && ringActivatesAgainstWall(zone.ring, player, isBlocked));
    drawInteractionRing(ctx, zone.ring, time, active);
  }
}

/** ?debug=1: gerçek etkileşim alanlarını kesikli mavi çizgiyle gösterir. */
export function drawZoneDebug(
  ctx: CanvasRenderingContext2D,
  zones: readonly InteractiveZone[],
  feetOffset: number,
) {
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  for (const zone of zones) {
    ctx.beginPath();
    if (zone.ring) {
      const radii = RING_SIZES[zone.ring.size];
      ctx.ellipse(zone.ring.x, zone.ring.y, radii.x, radii.y, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(zone.x, zone.y + feetOffset, zone.radius, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  ctx.restore();
}
