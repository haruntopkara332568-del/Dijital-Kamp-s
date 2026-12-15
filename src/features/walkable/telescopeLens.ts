/** Mercek içinde fotoğrafın genişliği, merceğin çapına göre (2,4 kat yakınlaştırma). */
export const TELESCOPE_ZOOM = 2.4;
/** Fotoğrafın en / boy oranı (1800 × 1200). */
const IMAGE_ASPECT = 1.5;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Fotoğraftaki odak noktasını (0–1) dairesel merceğin ortasına getiren background-position değerleri. */
export function telescopeBackgroundPosition(focus: { x: number; y: number }) {
  const width = TELESCOPE_ZOOM;
  const height = TELESCOPE_ZOOM / IMAGE_ASPECT;
  const x = clamp01((focus.x * width - 0.5) / (width - 1));
  const y = clamp01((focus.y * height - 0.5) / (height - 1));
  return `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`;
}
