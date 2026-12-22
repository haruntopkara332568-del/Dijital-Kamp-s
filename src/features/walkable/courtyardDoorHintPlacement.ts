/**
 * Avludaki kapı "Gir" balonunun ekrandaki yeri.
 *
 * Balon önceden yalnız kapıya göre konuyordu. Öğrenci kapı halkasına yandan ya da önden girince, özellikle
 * akıllı tahta gibi büyük ekranlarda (yakınlaştırma büyüdükçe öğrenci de büyür), balon öğrencinin bir
 * kısmının üstüne biniyor ve öğrenci yarım görünüyordu. Bu yardımcı balonu önce eski yerine koyar, sonra
 * öğrencinin kutusuyla çakışıyorsa öğrenciden uzaklaştırır; hiçbir yerde sığmazsa en az çakışan yeri seçer.
 */

export interface ScreenBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface DoorHintPlacementInput {
  viewportWidth: number;
  viewportHeight: number;
  /** Kapının yaklaşma noktasının ekran konumu (CSS px). */
  door: { x: number; y: number };
  /** Öğrencinin ekrandaki kutusu (CSS px); bilinmiyorsa balon yalnız kapıya göre konur. */
  student: ScreenBox | null;
  /** Balonun ölçüsü (CSS px); henüz ölçülmediyse 0 olabilir. */
  hint: { width: number; height: number };
}

/** Dönen `x` balonun yatay ortası (balon `-translate-x-1/2` ile ortalanır), `y` üst kenarıdır. */
export interface DoorHintPlacement {
  x: number;
  y: number;
}

/** Balon ile öğrenci arasında bırakılan en az boşluk (CSS px). */
export const DOOR_HINT_GAP = 12;
const EDGE = 12;
const SIDE_OFFSET = 165;
const COMPACT_WIDTH = 600;

function clamp(value: number, min: number, max: number) {
  return min > max ? (min + max) / 2 : Math.max(min, Math.min(max, value));
}

function overlapArea(a: ScreenBox, b: ScreenBox) {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
}

export function placeCourtyardDoorHint({
  viewportWidth: vw,
  viewportHeight: vh,
  door,
  student,
  hint,
}: DoorHintPlacementInput): DoorHintPlacement {
  const halfW = hint.width / 2;
  const h = hint.height;
  const fitX = (x: number) => clamp(x, Math.max(130, halfW + EDGE), Math.min(vw - 130, vw - halfW - EDGE));
  const fitY = (y: number) => clamp(y, Math.min(76, EDGE), vh - h - EDGE);
  const compact = vw < COMPACT_WIDTH;
  const side = door.x < vw / 2 ? 1 : -1;

  // Eski yerleşim: geniş ekranda kapının yanında, dar ekranda kapının altında ya da üstünde.
  const legacy: DoorHintPlacement = compact
    ? { x: fitX(door.x), y: door.y + 148 < vh ? door.y + 34 : door.y - 182 }
    : { x: fitX(door.x + side * SIDE_OFFSET), y: clamp(door.y - 18, 76, vh - Math.max(120, h + EDGE)) };
  const rounded = (p: DoorHintPlacement) => ({ x: Math.round(p.x), y: Math.round(p.y) });

  if (!student || hint.width <= 0 || hint.height <= 0) return rounded(legacy);

  const boxOf = (p: DoorHintPlacement): ScreenBox => ({
    left: p.x - halfW,
    right: p.x + halfW,
    top: p.y,
    bottom: p.y + h,
  });
  const padded: ScreenBox = {
    left: student.left - DOOR_HINT_GAP,
    right: student.right + DOOR_HINT_GAP,
    top: student.top - DOOR_HINT_GAP,
    bottom: student.bottom + DOOR_HINT_GAP,
  };
  const studentMidY = (student.top + student.bottom) / 2;
  const studentMidX = (student.left + student.right) / 2;
  const sideY = fitY(compact ? studentMidY - h / 2 : legacy.y);

  const candidates: DoorHintPlacement[] = [
    legacy,
    // Aynı yanda, öğrenciyi açıkta bırakacak kadar uzakta
    { x: fitX(side > 0 ? Math.max(legacy.x, padded.right + halfW) : Math.min(legacy.x, padded.left - halfW)), y: legacy.y },
    { x: fitX(side > 0 ? padded.right + halfW : padded.left - halfW), y: sideY },
    // Öbür yanda
    { x: fitX(side > 0 ? padded.left - halfW : padded.right + halfW), y: sideY },
    // Öğrencinin altında ya da üstünde
    { x: fitX(studentMidX), y: fitY(padded.bottom) },
    { x: fitX(studentMidX), y: fitY(padded.top - h) },
  ];

  let best = legacy;
  let bestArea = Infinity;
  for (const candidate of candidates) {
    const area = overlapArea(boxOf(candidate), padded);
    if (area === 0) return rounded(candidate);
    if (area < bestArea) {
      best = candidate;
      bestArea = area;
    }
  }
  return rounded(best);
}

/**
 * Öğrencinin dünyadaki çizim kutusu (`x`, `y` öğrencinin konumu; ayak `y + 18`). En büyük öğrenci
 * (%120 ölçek, 64 × 80) ve ayak gölgesi de içinde kalır.
 */
export function studentWorldBox(x: number, y: number): ScreenBox {
  return { left: x - 34, right: x + 34, top: y - 62, bottom: y + 28 };
}
