import { useEffect, type RefObject } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, [tabindex]';

function tabStops(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => {
    if (element.tabIndex < 0 || element.closest('[inert]')) return false;
    return element.checkVisibility?.({ visibilityProperty: true }) ?? true;
  });
}

/**
 * Modal pencerede odağı içeride tutar: açılışta odak pencereye girer, Tab ve Shift+Tab
 * pencerenin içinde döner, kapanınca odak önceki yere döner.
 */
export function useModalFocus(ref: RefObject<HTMLElement | null>, active = true) {
  useEffect(() => {
    if (!active) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!ref.current?.contains(previous)) ref.current?.focus({ preventScroll: true });

    const handleTab = (event: KeyboardEvent) => {
      const root = ref.current;
      if (event.key !== 'Tab' || !root) return;
      const current = document.activeElement;
      // Üstte başka bir pencere (ör. mola önerisi) açıksa odağı o yönetir.
      if (current && !root.contains(current) && current.closest('[aria-modal="true"]')) return;
      const stops = tabStops(root);
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (!first) {
        event.preventDefault();
        root.focus();
      } else if (!root.contains(current) || current === root) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (current === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener('keydown', handleTab, true);
    return () => {
      window.removeEventListener('keydown', handleTab, true);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [active, ref]);
}
