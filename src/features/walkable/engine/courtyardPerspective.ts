import type { NormalizedPoint, PerspectiveQuad } from '@/src/data/softwareEngineerStageConfig';

export interface HomographyMatrix {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
  g: number;
  h: number;
}

export interface ProjectedCellMetrics {
  x: number;
  y: number;
  cellWidth: number;
  cellHeight: number;
}

export interface CoverAnchorRect {
  left: number;
  top: number;
  width: number;
}

/**
 * Birim kareden ([0,1]²) verilen dışbükey dörtgene (topLeft, topRight, bottomRight, bottomLeft)
 * tam izdüşümsel (homografi) dönüşüm matrisi oluşturur.
 */
export function createQuadHomography(quad: PerspectiveQuad): HomographyMatrix {
  const { topLeft: p0, topRight: p1, bottomRight: p2, bottomLeft: p3 } = quad;

  const dx1 = p1.x - p2.x;
  const dy1 = p1.y - p2.y;
  const dx2 = p3.x - p2.x;
  const dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;

  const det = dx1 * dy2 - dx2 * dy1;
  const g = Math.abs(det) > 1e-12 ? (sx * dy2 - sy * dx2) / det : 0;
  const h = Math.abs(det) > 1e-12 ? (dx1 * sy - dy1 * sx) / det : 0;

  return {
    a: p1.x - p0.x + g * p1.x,
    b: p3.x - p0.x + h * p3.x,
    c: p0.x,
    d: p1.y - p0.y + g * p1.y,
    e: p3.y - p0.y + h * p3.y,
    f: p0.y,
    g,
    h,
  };
}

/**
 * Normalize (u, v) ∈ [0,1]² koordinatını perspektif dörtgendeki oransal (x, y) konumuna yansıtır.
 */
export function projectNormalized(
  matrix: HomographyMatrix,
  u: number,
  v: number,
): NormalizedPoint {
  const denom = matrix.g * u + matrix.h * v + 1;
  return {
    x: (matrix.a * u + matrix.b * v + matrix.c) / denom,
    y: (matrix.d * u + matrix.e * v + matrix.f) / denom,
  };
}

/**
 * Sürekli hücre uzayı koordinatını (gx ∈ [0..cols], gy ∈ [0..rows]) yansıtır.
 */
export function projectGridPoint(
  matrix: HomographyMatrix,
  gx: number,
  gy: number,
  cols: number,
  rows: number,
): NormalizedPoint {
  return projectNormalized(matrix, gx / cols, gy / rows);
}

/**
 * (col, row) hücresinin 4 köşesini [topLeft, topRight, bottomRight, bottomLeft] sırasıyla döndürür.
 */
export function projectCellQuad(
  matrix: HomographyMatrix,
  col: number,
  row: number,
  cols: number,
  rows: number,
): [NormalizedPoint, NormalizedPoint, NormalizedPoint, NormalizedPoint] {
  return [
    projectGridPoint(matrix, col, row, cols, rows),
    projectGridPoint(matrix, col + 1, row, cols, rows),
    projectGridPoint(matrix, col + 1, row + 1, cols, rows),
    projectGridPoint(matrix, col, row + 1, cols, rows),
  ];
}

/**
 * Sürekli hücre konumu (cellX, cellY; örn. (1, 4) hücresinin merkezi için cellX=1, cellY=4)
 * için ayak noktası (merkez) ve o derinlikteki yansıyan hücre genişliği/yüksekliğini hesaplar.
 */
export function projectCellCenterAndScale(
  matrix: HomographyMatrix,
  cellX: number,
  cellY: number,
  cols: number,
  rows: number,
): ProjectedCellMetrics {
  const cx = cellX + 0.5;
  const cy = cellY + 0.5;
  const center = projectGridPoint(matrix, cx, cy, cols, rows);
  const leftEdge = projectGridPoint(matrix, cellX, cy, cols, rows);
  const rightEdge = projectGridPoint(matrix, cellX + 1, cy, cols, rows);
  const topEdge = projectGridPoint(matrix, cx, cellY, cols, rows);
  const bottomEdge = projectGridPoint(matrix, cx, cellY + 1, cols, rows);

  return {
    x: center.x,
    y: center.y,
    cellWidth: Math.hypot(rightEdge.x - leftEdge.x, rightEdge.y - leftEdge.y),
    cellHeight: Math.hypot(bottomEdge.x - topEdge.x, bottomEdge.y - topEdge.y),
  };
}

/**
 * object-fit: cover + object-position ile çizilen arka plan üzerindeki oransal bir çapa noktasını
 * (örn. taç kapı üstündeki Tasarım Atölyesi levhası) sahnenin gerçek piksel koordinatına dönüştürür.
 */
export function projectCoverAnchor(
  stageWidth: number,
  stageHeight: number,
  imageWidth: number,
  imageHeight: number,
  focalX: number,
  focalY: number,
  anchorU: number,
  anchorV: number,
  widthFraction: number,
): CoverAnchorRect {
  const safeW = Math.max(1, stageWidth);
  const safeH = Math.max(1, stageHeight);
  const scale = Math.max(safeW / imageWidth, safeH / imageHeight);
  const renderedW = imageWidth * scale;
  const renderedH = imageHeight * scale;
  const offsetX = (safeW - renderedW) * focalX;
  const offsetY = (safeH - renderedH) * focalY;

  return {
    left: offsetX + anchorU * renderedW,
    top: offsetY + anchorV * renderedH,
    width: widthFraction * renderedW,
  };
}
