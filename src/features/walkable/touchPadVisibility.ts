import { useSyncExternalStore } from 'react';

/** Bu genişliğin altı "dar ekran" (telefon, dikey) sayılır. */
export const NARROW_VIEWPORT_QUERY = '(max-width: 767px)';
const COARSE_POINTER_QUERY = '(pointer: coarse)';

interface TouchPadInput {
  /** Görüntü alanı genişliği < 768 px. */
  narrow: boolean;
  /** Öğrencinin "Yön tuşları" tercihi. */
  enabled: boolean;
  /** Dokunmatik işaretçi (pointer: coarse). */
  coarse: boolean;
  /** Basın/asansör odası gibi yön tuşunun gerekli olduğu sahne. */
  needsPad: boolean;
}

/**
 * Dar ekranda yön tuşları yalnızca öğrenci açtıysa görünür. Geniş ekranda panel yoktur;
 * yalnızca dokunmatik cihazlarda basın/asansör odalarında eskisi gibi gösterilir.
 */
export function isTouchPadVisible({ narrow, enabled, coarse, needsPad }: TouchPadInput): boolean {
  return narrow ? enabled : needsPad && coarse;
}

function subscribeTo(query: string) {
  return (notify: () => void) => {
    if (typeof window === 'undefined' || !window.matchMedia) return () => {};
    const list = window.matchMedia(query);
    list.addEventListener('change', notify);
    return () => list.removeEventListener('change', notify);
  };
}

const subscribeNarrow = subscribeTo(NARROW_VIEWPORT_QUERY);
const subscribeCoarse = subscribeTo(COARSE_POINTER_QUERY);
const snapshotOf = (query: string) => () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia) && window.matchMedia(query).matches;
const narrowSnapshot = snapshotOf(NARROW_VIEWPORT_QUERY);
const coarseSnapshot = snapshotOf(COARSE_POINTER_QUERY);

/** Medya sorgusu değişmedikçe yeniden çizim yaratmaz. */
export function useIsNarrowViewport(): boolean {
  return useSyncExternalStore(subscribeNarrow, narrowSnapshot, () => false);
}

export function useIsCoarsePointer(): boolean {
  return useSyncExternalStore(subscribeCoarse, coarseSnapshot, () => false);
}
