import type { VirtualTour } from '@/src/data/virtualTours';
import { getVirtualTourProgressKey } from '@/src/services/storage';

export interface VirtualTourProgress {
  /** Son açık durak. */
  lastStopId: string;
  /** Ziyaret edilen duraklar (ilerleme noktalarıyla geri dönülebilir). */
  visited: string[];
  /** Görevi tamamlanan duraklar. */
  completed: string[];
  /** Gezi tamamlandı ve rozet kazanıldı. */
  badge: boolean;
}

export function emptyTourProgress(tour: VirtualTour): VirtualTourProgress {
  const first = tour.stops[0].id;
  return { lastStopId: first, visited: [first], completed: [], badge: false };
}

/** Bozuk veya eski kayıt uygulamayı çökertmez; bilinmeyen duraklar ayıklanır. */
export function loadTourProgress(profileId: string | null, tour: VirtualTour): VirtualTourProgress | null {
  if (!profileId) return null;
  try {
    const raw = window.localStorage.getItem(getVirtualTourProgressKey(profileId, tour.id));
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null) return null;
    const ids = new Set(tour.stops.map((stop) => stop.id));
    const list = (field: unknown) =>
      Array.isArray(field) ? [...new Set(field.filter((id): id is string => typeof id === 'string' && ids.has(id)))] : [];
    const record = value as Record<string, unknown>;
    const lastStopId = typeof record.lastStopId === 'string' && ids.has(record.lastStopId)
      ? record.lastStopId : tour.stops[0].id;
    const visited = list(record.visited);
    if (!visited.includes(lastStopId)) visited.push(lastStopId);
    return { lastStopId, visited, completed: list(record.completed), badge: record.badge === true };
  } catch {
    return null;
  }
}

export function saveTourProgress(profileId: string | null, tour: VirtualTour, progress: VirtualTourProgress): void {
  if (!profileId) return;
  try {
    window.localStorage.setItem(getVirtualTourProgressKey(profileId, tour.id), JSON.stringify(progress));
  } catch {
    // Depolama dolu veya kapalıysa gezi kayıtsız sürer.
  }
}

/** Kayıt "kaldığın yerden devam" seçeneği sunacak kadar ilerlemiş mi? */
export function hasResumableProgress(tour: VirtualTour, progress: VirtualTourProgress | null): boolean {
  if (!progress) return false;
  return progress.badge || progress.completed.length > 0 || progress.lastStopId !== tour.stops[0].id;
}
