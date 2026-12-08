export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface PerspectiveQuad {
  topLeft: NormalizedPoint;
  topRight: NormalizedPoint;
  bottomRight: NormalizedPoint;
  bottomLeft: NormalizedPoint;
}

/**
 * Arka plan görselinin (arka-plan.webp) doğal boyutu ve odak noktası.
 * Odak noktası (0.63, 0.40) hem 16:9 akıllı tahtada hem 390 px telefonda
 * Tasarım Atölyesi taç kapısını hedef sütununun üstünde tutar.
 */
export const COURTYARD_BG_CONFIG = {
  naturalWidth: 1024,
  naturalHeight: 576,
  focalX: 0.63,
  focalY: 0.4,
} as const;

/**
 * Avlu taş zemini üzerindeki 5×5 perspektif dörtgeninin 4 köşesi (sahne oranları: 0..1).
 * Üst kenar taç kapının basamakları önünde dar, alt kenar ön planda geniştir;
 * hedef hücresi (x2, y1) doğrudan Tasarım Atölyesi kapısına yakın konumlanır.
 */
export const COURTYARD_PERSPECTIVE_QUAD: PerspectiveQuad = {
  topLeft: { x: 0.28, y: 0.54 },
  topRight: { x: 0.88, y: 0.54 },
  bottomRight: { x: 0.94, y: 0.95 },
  bottomLeft: { x: 0.06, y: 0.95 },
};

/**
 * Arka plandaki taç kapının üst kemer alınlığına yerleşen "Tasarım Atölyesi"
 * çini levhasının oransal konumu (arka-plan.webp koordinatları: 0..1).
 */
export const WORKSHOP_PLAQUE_ANCHOR = {
  u: 0.628,
  v: 0.228,
  widthFraction: 0.165,
} as const;
