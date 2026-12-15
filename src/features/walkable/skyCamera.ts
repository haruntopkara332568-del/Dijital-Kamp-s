import type { SkyStop } from '@/src/data/skyPainterContent';

export interface SkySize { width: number; height: number }
export interface SkyCamera { scale: number; x: number; y: number }

/** Fotoğraf, ekranı doldurmak gerekmedikçe bundan fazla büyütülmez; bulanıklaşır. */
const MAX_SCALE = 1.6;

function place(viewport: number, photo: number, center: number, scale: number): number {
  const size = photo * scale;
  if (size <= viewport) return (viewport - size) / 2;
  return Math.min(0, Math.max(viewport - size, viewport / 2 - center * scale));
}

/** Duraktaki alanın tamamını ekrana sığdırır; hiçbir yıldız ekran dışında kalmaz. */
export function skyCamera(view: SkySize, photo: SkySize, focus: SkyStop['focus']): SkyCamera {
  const cover = Math.max(view.width / photo.width, view.height / photo.height);
  const fit = Math.min(view.width / focus.width, view.height / focus.height);
  const scale = Math.min(fit, Math.max(MAX_SCALE, cover));
  return {
    scale,
    x: place(view.width, photo.width, focus.x + focus.width / 2, scale),
    y: place(view.height, photo.height, focus.y + focus.height / 2, scale),
  };
}
