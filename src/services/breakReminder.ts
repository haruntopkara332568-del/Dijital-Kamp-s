import { useEffect, useRef, useSyncExternalStore } from 'react';
import { isSpeechActive } from '@/src/services/speech';

/**
 * Mola önerisi: yalnızca bellekte çalışan etkin kullanım sayacı.
 * Süre hiçbir yere (localStorage, IndexedDB, sunucu) yazılmaz; yalnızca açık/kapalı ayarı saklanır.
 */

/** Etkin kullanım bu süreye ulaşınca mola kartı hazır olur. */
export const BREAK_AFTER_ACTIVE_MS = 15 * 60 * 1000;
/** Son tuş/dokunma/fare hareketinden bu kadar sonra kullanım "etkin" sayılmaz. */
export const BREAK_IDLE_LIMIT_MS = 2 * 60 * 1000;
/** Sayaç ve meşguliyet denetimi aralığı (hafif kalması için seyrek). */
export const BREAK_CHECK_INTERVAL_MS = 5000;
/** Kart, çocuk meşgul değilken bu kadar ardışık denetimde çıkar (etkinlik kapanınca birkaç sn sonra). */
export const BREAK_FREE_CHECKS_BEFORE_SHOW = 2;
/** Bir denetimde en fazla bu kadar süre sayılır (uyku/askıya alma sıçramalarını önler). */
const MAX_STEP_MS = BREAK_CHECK_INTERVAL_MS * 3;

export type BreakPhase = 'idle' | 'card' | 'rest';

export class ActiveTimeTracker {
  private accumulatedMs = 0;
  private lastTickAt: number;
  private lastActivityAt: number;

  constructor(
    now: number,
    private readonly thresholdMs = BREAK_AFTER_ACTIVE_MS,
    private readonly idleLimitMs = BREAK_IDLE_LIMIT_MS,
  ) {
    this.lastTickAt = now;
    this.lastActivityAt = now;
  }

  noteActivity(now: number): void {
    this.lastActivityAt = now;
  }

  /** Geçen süreyi, sekme görünür ve son etkileşim yakınsa etkin süreye ekler. */
  tick(now: number, visible: boolean): void {
    const step = Math.min(Math.max(0, now - this.lastTickAt), MAX_STEP_MS);
    this.lastTickAt = now;
    if (visible && now - this.lastActivityAt <= this.idleLimitMs) this.accumulatedMs += step;
  }

  get activeMs(): number {
    return this.accumulatedMs;
  }

  get due(): boolean {
    return this.accumulatedMs >= this.thresholdMs;
  }

  reset(now: number): void {
    this.accumulatedMs = 0;
    this.lastTickAt = now;
    this.lastActivityAt = now;
  }
}

/* ---- Meşguliyet denetimi: kart bir etkinliğin, diyaloğun veya konuşmanın ortasında çıkmaz ---- */

type BreakGuard = () => boolean;
const guards = new Set<BreakGuard>();

/** Bir ekran/etkinlik, çocuk o sırada meşgulse true dönen bir denetim kaydeder. */
export function registerBreakGuard(guard: BreakGuard): () => void {
  guards.add(guard);
  return () => {
    guards.delete(guard);
  };
}

/** Bileşenin meşgul olduğu süre boyunca mola kartını erteler. */
export function useBreakGuard(busy: boolean): void {
  const busyRef = useRef(busy);
  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);
  useEffect(() => registerBreakGuard(() => busyRef.current), []);
}

const BUSY_ROUTE_PREFIXES = ['/gorev/', '/alan/'];
const OPEN_DIALOG_SELECTOR = '[role="dialog"], [role="alertdialog"], [aria-modal="true"]';

export function isBreakBusy(): boolean {
  if (typeof document === 'undefined') return false;
  if (BUSY_ROUTE_PREFIXES.some((prefix) => window.location.pathname.startsWith(prefix))) return true;
  if (document.querySelector(OPEN_DIALOG_SELECTOR)) return true;
  if (isSpeechActive()) return true;
  for (const guard of guards) if (guard()) return true;
  return false;
}

/* ---- Denetleyici ---- */

const ACTIVITY_EVENTS = ['keydown', 'pointerdown', 'pointermove', 'touchstart', 'wheel'] as const;

class BreakController {
  private phaseValue: BreakPhase = 'idle';
  private readonly listeners = new Set<() => void>();
  private tracker: ActiveTimeTracker | null = null;
  private timer: number | null = null;
  private freeChecks = 0;

  get phase(): BreakPhase {
    return this.phaseValue;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private setPhase(phase: BreakPhase): void {
    if (this.phaseValue === phase) return;
    this.phaseValue = phase;
    for (const listener of [...this.listeners]) listener();
  }

  private readonly onActivity = () => {
    this.tracker?.noteActivity(Date.now());
  };

  private readonly onVisibility = () => {
    this.tracker?.tick(Date.now(), document.visibilityState === 'visible');
  };

  private readonly check = () => {
    const tracker = this.tracker;
    if (!tracker || this.phaseValue !== 'idle') return;
    const now = Date.now();
    tracker.tick(now, document.visibilityState === 'visible');
    if (!tracker.due) return;
    this.freeChecks = isBreakBusy() ? 0 : this.freeChecks + 1;
    if (this.freeChecks >= BREAK_FREE_CHECKS_BEFORE_SHOW) {
      this.freeChecks = 0;
      this.setPhase('card');
    }
  };

  start(): void {
    if (this.tracker || typeof window === 'undefined') return;
    this.tracker = new ActiveTimeTracker(Date.now());
    this.freeChecks = 0;
    for (const name of ACTIVITY_EVENTS) window.addEventListener(name, this.onActivity, { passive: true, capture: true });
    document.addEventListener('visibilitychange', this.onVisibility);
    this.timer = window.setInterval(this.check, BREAK_CHECK_INTERVAL_MS);
  }

  stop(): void {
    if (!this.tracker) return;
    for (const name of ACTIVITY_EVENTS) window.removeEventListener(name, this.onActivity, { capture: true });
    document.removeEventListener('visibilitychange', this.onVisibility);
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.tracker = null;
    this.freeChecks = 0;
    this.setPhase('idle');
  }

  private restart(): void {
    this.tracker?.reset(Date.now());
    this.freeChecks = 0;
    this.setPhase('idle');
  }

  /** "Devam et": kart kapanır, sayaç sıfırlanır. */
  continuePlaying(): void {
    if (this.phaseValue === 'card') this.restart();
  }

  /** "Biraz dinleneyim": sakin dinlenme ekranı. */
  startRest(): void {
    if (this.phaseValue === 'card') this.setPhase('rest');
  }

  /** "Hazırım": dinlenme biter, sayaç sıfırlanır. */
  finishRest(): void {
    if (this.phaseValue === 'rest') this.restart();
  }
}

export const breakController = new BreakController();

export function useBreakPhase(): BreakPhase {
  return useSyncExternalStore(
    breakController.subscribe,
    () => breakController.phase,
    () => 'idle',
  );
}
