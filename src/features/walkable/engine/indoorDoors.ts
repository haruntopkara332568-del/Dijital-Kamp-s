import { COURTYARD_FEET_OFFSET, doorRingRadii } from '@/src/data/courtyardDoors';
import type { InteractiveZone, Position } from '../types';

type FloorDirection = -1 | 1;

export const CLASSROOM_EXIT_FRAME = { width: 98, height: 35 } as const;

export interface IndoorDoorMarker {
  center: Position;
  width: number;
  floorDirection: FloorDirection;
  label?: string;
}

export function defineIndoorDoor(
  threshold: Position,
  openingWidth: number,
  depth: number,
  floorDirection: FloorDirection,
  label?: string,
) {
  const width = openingWidth + 44;
  const center = { x: threshold.x, y: threshold.y + floorDirection * depth / 2 };
  const zone: Pick<InteractiveZone, 'x' | 'y' | 'radius' | 'exitRadius' | 'interactionKey' | 'distanceTo'> = {
    x: center.x,
    y: center.y - COURTYARD_FEET_OFFSET,
    radius: 8,
    exitRadius: 30,
    interactionKey: 'e',
    distanceTo: (position) => {
      const feetY = position.y + COURTYARD_FEET_OFFSET;
      const dx = Math.max(0, Math.abs(position.x - center.x) - width / 2);
      const dy = Math.max(0, Math.abs(feetY - center.y) - depth / 2);
      return Math.hypot(dx, dy);
    },
  };
  const marker: IndoorDoorMarker = { center, width, floorDirection, label };
  return { zone, marker };
}

export function drawIndoorDoorMarkers(
  ctx: CanvasRenderingContext2D,
  markers: readonly IndoorDoorMarker[],
  time: number,
) {
  const pulse = 0.5 + 0.5 * Math.sin(time / 1000);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const zoom = ctx.getTransform?.().a || 1;
  const fontSize = Math.max(13, 10 / zoom);
  ctx.font = '600 ' + fontSize + 'px system-ui, sans-serif';

  for (const { center: { x, y }, width, floorDirection, label } of markers) {
    const arrowY = y - 14 * floorDirection;
    ctx.strokeStyle = 'rgba(28, 62, 64, 0.24)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    const radii = doorRingRadii(width);
    ctx.ellipse(x, y, radii.x, radii.y, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 249, 219, ${0.56 + 0.16 * pulse})`;
    ctx.fillStyle = `rgba(255, 249, 219, ${0.09 + 0.06 * pulse})`;
    ctx.lineWidth = 1.7;
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x - 6, arrowY + 6 * floorDirection);
    ctx.lineTo(x, arrowY);
    ctx.lineTo(x + 6, arrowY + 6 * floorDirection);
    ctx.stroke();
    if (label) {
      const breakAt = zoom < 0.72 && label.endsWith(' Kulübü') ? label.lastIndexOf(' ') : -1;
      const lines = breakAt < 0 ? [label] : [label.slice(0, breakAt), label.slice(breakAt + 1)];
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(22, 47, 49, 0.8)';
      ctx.fillStyle = '#fff9df';
      const maxWidth = 2 * (x - 4);
      lines.forEach((line, index) => {
        const labelY = y + 25 * floorDirection + (index - (lines.length - 1) / 2) * fontSize;
        ctx.strokeText(line, x, labelY, maxWidth);
        ctx.fillText(line, x, labelY, maxWidth);
      });
    }
  }
  ctx.restore();
}
