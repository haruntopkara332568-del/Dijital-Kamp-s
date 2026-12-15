import { useSyncExternalStore } from 'react';

/**
 * Telefon düzeni ölçütü (tek tanım): dokunmatik işaretçi VE (kısa ekran: yatay telefon,
 * ya da dar ekran: dikey telefon). Fareli bilgisayar `pointer: coarse` olmadığı için,
 * tabletler (≥768 px genişlik ve >500 px yükseklik) ve akıllı tahta boyutu için değişmez.
 * Genişlik sınırı `NARROW_VIEWPORT_QUERY` ile aynıdır (767 px).
 * CSS karşılığı: `src/styles/globals.css` içindeki `phone:` varyantı (birim testi eşitliği denetler).
 */
export const PHONE_LAYOUT_QUERY =
  '(pointer: coarse) and (max-height: 500px), (pointer: coarse) and (max-width: 767px)';

export function isPhoneLayout(): boolean {
  return typeof window !== 'undefined' && Boolean(window.matchMedia) && window.matchMedia(PHONE_LAYOUT_QUERY).matches;
}

function subscribe(notify: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const list = window.matchMedia(PHONE_LAYOUT_QUERY);
  list.addEventListener('change', notify);
  return () => list.removeEventListener('change', notify);
}

export function useIsPhoneLayout(): boolean {
  return useSyncExternalStore(subscribe, isPhoneLayout, () => false);
}

/** "[E]", "E ·" gibi klavye ipuçlarını metinden ayıklar. */
export function stripKeyHint(text: string): string {
  return text.replace(/\s*\[E\]/g, '').replace(/^(E|Boşluk)\s*·\s*/, '').trim();
}

/** Canvas yazıları için: telefonda klavye ipucu gösterilmez, diğer cihazlarda metin aynen kalır. */
export function keyHintText(desktop: string, phone = stripKeyHint(desktop)): string {
  return isPhoneLayout() ? phone : desktop;
}
