import type { Position } from './types';

/** Okun ekran kenarından en az uzaklığı; üstte Menü ve Ses, altta yönerge düğmesi için yer kalır. */
const EDGE = { side: 36, top: 100, bottom: 120 } as const;
/** Hedef ekrandayken okun merkezi hedefin bu kadar üstünde durur. */
const HOVER = 52;

export function placeTargetArrow(target: Position, view: { width: number; height: number }) {
  const onScreen = target.x >= 0 && target.x <= view.width && target.y >= 0 && target.y <= view.height;
  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));
  const x = clamp(target.x, EDGE.side, view.width - EDGE.side);
  const y = onScreen
    ? Math.max(target.y - HOVER, EDGE.side)
    : clamp(target.y, EDGE.top, view.height - EDGE.bottom);
  return { x, y, angle: Math.atan2(target.y - y, target.x - x), onScreen };
}
