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
 * Dar ekranda yön tuşları yalnızca öğrenci açtıysa görünür. Geniş dokunmatik ekranda
 * (yatay telefon, tablet, akıllı tahta) öğrenci açabilir; basın/asansör odalarında eskisi
 * gibi kendiliğinden gösterilir. Fareli geniş ekranda panel yoktur.
 */
export function isTouchPadVisible({ narrow, enabled, coarse, needsPad }: TouchPadInput): boolean {
  if (narrow) return enabled;
  return coarse && (enabled || needsPad);
}

/** "Yön tuşları" anahtarı dar ekranda ve her dokunmatik ekranda sunulur. */
export function canToggleTouchPad({ narrow, coarse }: Pick<TouchPadInput, 'narrow' | 'coarse'>): boolean {
  return narrow || coarse;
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

/** O anki işaretçi dokunmatik mi (canvas çizimi gibi kancasız yerler için). */
export function isCoarsePointerNow(): boolean {
  return coarseSnapshot();
}

/** Klavyeye özgü cümleler: dokunmatikte anlamlı karşılıklarıyla değişir. */
const TOUCH_PHRASES: readonly [RegExp, string][] = [
  [/BAŞLATMAK İÇİN \[E\] TUŞUNA BAS/g, 'BAŞLATMAK İÇİN DOKUN'],
  [/Yaklaş ve \[E\] ile aç/g, 'Yaklaş ve dokunarak aç'],
  [/ işareti veya E tuşunu basılı tut/g, ' işareti basılı tut'],
  [/Boşluk veya E ile hızlı temizle/g, 'Dokunarak hızlı temizle'],
  [/↑ veya W ile yüksel · E ile kalk/g, 'Yukarı ile yüksel · Kalk ile kalk'],
  [/↓ veya S ile in/g, 'Aşağı ile in'],
  [/ ve E'ye bas/g, ' ve çıkan düğmeye dokun'],
  [/Yön tuşlarını kullan veya kumandaya dokun/g, 'Kumandaya dokun'],
];

/**
 * Dokunmatik cihazda (telefon, tablet, akıllı tahta) "[E]" gibi yalnız klavyede anlamı olan
 * ipuçlarını kaldırır. Klavyeli cihazda metin aynen kalır.
 */
export function keyHintText(text: string, coarse: boolean = isCoarsePointerNow()): string {
  if (!coarse) return text;
  let result = text;
  for (const [pattern, replacement] of TOUCH_PHRASES) result = result.replace(pattern, replacement);
  return result.replace(/\s*\[E\]/g, '').replace(/\[E\]\s*/g, '').replace(/^(E|Boşluk)\s*·\s*/, '');
}
