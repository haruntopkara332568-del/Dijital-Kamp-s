import { useSyncExternalStore } from 'react';
import type { AccessibilitySettings, SpeechRateSetting } from '@/src/types/campus';

/**
 * Erişilebilirlik tercihlerinin React dışındaki (canvas motoru, ses, CSS) tek kaynağı.
 * CampusProviders her değişiklikte applyAccessibilityRuntime çağırır.
 */

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Yavaş konuşma çarpanı: tarayıcı sesinde rate, kayıtlı seslerde playbackRate. */
export const SLOW_SPEECH_RATE = 0.8;

let calmOverride: boolean | null = null;
let speechRateMultiplier = 1;
const calmListeners = new Set<() => void>();

function systemQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  try {
    return window.matchMedia(REDUCED_MOTION_QUERY) ?? null;
  } catch {
    return null;
  }
}

export function systemPrefersReducedMotion(): boolean {
  return systemQuery()?.matches ?? false;
}

/** Sakin mod açık mı: kullanıcı seçimi her zaman öncelikli, seçim yoksa işletim sistemi ayarı. */
export function isReducedMotion(): boolean {
  return calmOverride ?? systemPrefersReducedMotion();
}

export function resolveCalmMode(calmMode: boolean | null, systemReduced: boolean): boolean {
  return calmMode ?? systemReduced;
}

type ChangeListener = (event: { matches: boolean }) => void;

/**
 * window.matchMedia('(prefers-reduced-motion: reduce)') yerine kullanılır.
 * matches her okunuşta güncel değeri verir; change olayı hem işletim sistemi
 * ayarı hem de sakin mod değişince tetiklenir.
 */
export function reducedMotionQuery(): MediaQueryList {
  const bridges = new Map<ChangeListener, { system: () => void; calm: () => void }>();
  const add = (listener: ChangeListener) => {
    if (bridges.has(listener)) return;
    const notify = () => listener({ matches: isReducedMotion() });
    const bridge = { system: () => { if (calmOverride === null) notify(); }, calm: notify };
    bridges.set(listener, bridge);
    systemQuery()?.addEventListener?.('change', bridge.system);
    calmListeners.add(bridge.calm);
  };
  const remove = (listener: ChangeListener) => {
    const bridge = bridges.get(listener);
    if (!bridge) return;
    bridges.delete(listener);
    systemQuery()?.removeEventListener?.('change', bridge.system);
    calmListeners.delete(bridge.calm);
  };
  const query = {
    media: REDUCED_MOTION_QUERY,
    onchange: null,
    get matches() {
      return isReducedMotion();
    },
    addEventListener: (_type: string, listener: ChangeListener) => add(listener),
    removeEventListener: (_type: string, listener: ChangeListener) => remove(listener),
    addListener: add,
    removeListener: remove,
    dispatchEvent: () => false,
  };
  return query as unknown as MediaQueryList;
}

export function subscribeCalmMode(listener: () => void): () => void {
  calmListeners.add(listener);
  return () => calmListeners.delete(listener);
}

/** React bileşenleri için etkin sakin mod değeri (kullanıcı seçimi veya işletim sistemi). */
export function useCalmMode(): boolean {
  return useSyncExternalStore(subscribeCalmMode, isReducedMotion, () => false);
}

export function speechRateMultiplierFor(rate: SpeechRateSetting): number {
  return rate === 'slow' ? SLOW_SPEECH_RATE : 1;
}

export function getSpeechRateMultiplier(): number {
  return speechRateMultiplier;
}

/** Tarayıcı sesinin hızını seçilen konuşma hızına göre ölçekler (çok yavaşa düşmemesi için alt sınır 0,5). */
export function scaleSpeechRate(baseRate: number): number {
  return Math.max(0.5, baseRate * speechRateMultiplier);
}

/** Kayıtlı sesi seçilen hızda ve tonu koruyarak çalar. */
export function applySpeechPlaybackRate(media: HTMLMediaElement): void {
  media.playbackRate = speechRateMultiplier;
  media.preservesPitch = true;
  (media as HTMLMediaElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
}

const TEXT_SIZE_ATTR = 'data-text-size';

export function applyAccessibilityRuntime(settings: AccessibilitySettings): void {
  const calmChanged = calmOverride !== settings.calmMode;
  const before = isReducedMotion();
  calmOverride = settings.calmMode;
  speechRateMultiplier = speechRateMultiplierFor(settings.speechRate);

  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute(TEXT_SIZE_ATTR, settings.textSize);
    root.toggleAttribute('data-easy-reading', settings.easyReading);
    root.toggleAttribute('data-high-contrast', settings.highContrast);
    if (settings.calmMode === null) root.removeAttribute('data-calm');
    else root.setAttribute('data-calm', String(settings.calmMode));
  }

  if (calmChanged && before !== isReducedMotion()) {
    for (const listener of [...calmListeners]) listener();
  }
}
