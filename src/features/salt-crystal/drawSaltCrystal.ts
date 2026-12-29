import MODEL from '@/src/data/saltCrystalModel.json';

/**
 * Tuz kristalinin ekrandaki çizimi (Canvas 2D, ek kütüphane yok).
 *
 * Paralel izdüşümde küpün her yüzü bir paralelkenardır; yüz dokusu tek dönüşümle tam oturur.
 * Ölçü ve iç düzlemler, telefonda masaya konan modelle aynı dosyadan gelir
 * (`saltCrystalModel.json`, üretici: `scripts/tuz-kristali-modeli.py`).
 */
export interface CrystalPose {
  /** Dikey eksende dönüş (radyan). */
  yaw: number;
  /** Öne eğim (radyan); artı değer üst yüzü gösterir. */
  pitch: number;
}

type Vec3 = readonly [number, number, number];
type Pair = readonly [number, number];
type Axis = 0 | 1 | 2;

interface Quad {
  origin: Vec3;
  u: Vec3;
  v: Vec3;
  normal: Vec3;
}

const AXES = { x: 0, y: 1, z: 2 } as const;
// Pah ekranda bir çizgi kalınlığındadır; yüzler ayrıta kadar çizilir.
const HALF = 0.5;
const INNER = HALF - MODEL.chamfer / MODEL.sizeMeters;

function quad(axis: Axis, at: number, [a0, b0]: Pair, [a1, b1]: Pair, sign = 1): Quad {
  const a = (axis + 1) % 3;
  const b = (axis + 2) % 3;
  const origin: [number, number, number] = [0, 0, 0];
  const u: [number, number, number] = [0, 0, 0];
  const v: [number, number, number] = [0, 0, 0];
  const normal: [number, number, number] = [0, 0, 0];
  origin[axis] = at;
  origin[a] = a0;
  origin[b] = b0;
  u[a] = a1 - a0;
  v[b] = b1 - b0;
  normal[axis] = sign;
  return { origin, u, v, normal };
}

const FACES: readonly Quad[] = ([0, 1, 2] as const).flatMap((axis) => [-1, 1].map((sign) => {
  // Komşu yüzlerde aynı desen görünmesin diye doku bazı yüzlerde ters çevrilir.
  const [a0, a1] = sign > 0 ? [HALF, -HALF] : [-HALF, HALF];
  const [b0, b1] = axis === 1 ? [HALF, -HALF] : [-HALF, HALF];
  return quad(axis, sign / 2, [a0, b0], [a1, b1], sign);
}));

const PLANES: readonly Quad[] = MODEL.innerPlanes.map(({ axis, at, from, to }) => {
  const s = 2 * INNER;
  return quad(AXES[axis as keyof typeof AXES], at * s, [from[0] * s, from[1] * s], [to[0] * s, to[1] * s]);
});

function rotation({ yaw, pitch }: CrystalPose) {
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  return ([x, y, z]: Vec3): Vec3 => {
    const rx = x * cy + z * sy;
    const rz = z * cy - x * sy;
    // Ekranda y aşağı doğrudur; z izleyiciye doğru artar.
    return [rx, -(y * cp - rz * sp), y * sp + rz * cp];
  };
}

/** İzleyiciye dönük yüz sayısı; duruşa göre 1, 2 ya da 3 olur. */
export function visibleFaceCount(pose: CrystalPose): number {
  const turn = rotation(pose);
  return FACES.filter(({ normal }) => turn(normal)[2] > 1e-6).length;
}

/** Kristali (0, 0) merkezli ve `size` kenar uzunluğuyla çizer; yerleşimi çağıran belirler. */
export function drawSaltCrystal(
  ctx: CanvasRenderingContext2D,
  texture: CanvasImageSource | null,
  textureSize: number,
  size: number,
  pose: CrystalPose,
) {
  const turn = rotation(pose);
  const path = ({ origin, u, v }: Quad) => {
    const [o, du, dv] = [turn(origin), turn(u), turn(v)];
    ctx.beginPath();
    ctx.moveTo(o[0] * size, o[1] * size);
    ctx.lineTo((o[0] + du[0]) * size, (o[1] + du[1]) * size);
    ctx.lineTo((o[0] + du[0] + dv[0]) * size, (o[1] + du[1] + dv[1]) * size);
    ctx.lineTo((o[0] + dv[0]) * size, (o[1] + dv[1]) * size);
    ctx.closePath();
  };
  const paint = (face: Quad, fill: string, textureAlpha: number) => {
    path(face);
    ctx.fillStyle = fill;
    ctx.fill();
    if (!texture) return;
    const [o, du, dv] = [turn(face.origin), turn(face.u), turn(face.v)];
    const k = size / textureSize;
    ctx.save();
    ctx.transform(du[0] * k, du[1] * k, dv[0] * k, dv[1] * k, o[0] * size, o[1] * size);
    ctx.globalAlpha *= textureAlpha;
    ctx.drawImage(texture, 0, 0, textureSize, textureSize);
    ctx.restore();
  };
  const outline = (face: Quad, stroke: string, width: number) => {
    path(face);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  const facing = FACES.map((face) => ({ face, normal: turn(face.normal) }));
  ctx.save();
  ctx.lineJoin = 'round';

  // Saydam cisim arkadan öne boyanır: arka yüzler, iç düzlemler, ön yüzler.
  for (const { face, normal } of facing) {
    if (normal[2] > 0) continue;
    paint(face, 'rgba(92, 150, 178, 0.16)', 0.5);
    outline(face, 'rgba(255, 255, 255, 0.34)', size * 0.008);
  }
  for (const plane of PLANES) {
    paint(plane, 'rgba(255, 255, 255, 0.05)', 0.2 + 0.35 * Math.abs(turn(plane.normal)[2]));
  }
  for (const { face, normal } of facing) {
    if (normal[2] <= 0) continue;
    // Işık sol üstten gelir; sağda kalan yüz biraz daha koyudur.
    const light = Math.max(0, -0.5 * normal[0] - 0.75 * normal[1] + 0.35 * normal[2]);
    const shade = 0.05 + 0.2 * (1 - Math.min(1, light));
    paint(face, `rgba(38, 92, 122, ${shade.toFixed(3)})`, 0.92);
    path(face);
    ctx.fillStyle = `rgba(255, 255, 255, ${(0.26 * Math.min(1, light)).toFixed(3)})`;
    ctx.fill();
    outline(face, 'rgba(255, 255, 255, 0.9)', size * 0.014);
  }
  ctx.restore();
}
