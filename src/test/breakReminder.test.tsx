import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  BREAK_AFTER_ACTIVE_MS,
  BREAK_CHECK_INTERVAL_MS,
  BREAK_IDLE_LIMIT_MS,
  ActiveTimeTracker,
  breakController,
  registerBreakGuard,
} from '@/src/services/breakReminder';
import { BreakReminder } from '@/src/components/BreakReminder';
import { BREAK_REMINDER_TEXT as T } from '@/src/data/breakReminderContent';
import {
  LOCAL_STORAGE_KEY,
  createDefaultAccessibilitySettings,
  createInitialStudentState,
  getActiveProfileId,
  loadStudentProfiles,
  loadStudentState,
  normalizeAccessibilitySettings,
} from '@/src/services/storage';

const MINUTE = 60 * 1000;
const setVisibility = (state: 'visible' | 'hidden') =>
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });

/** Sahte saati ilerletir; isteniyorsa her dakika bir etkileşim (tuş) gönderir. */
function advance(ms: number, { active = true }: { active?: boolean } = {}) {
  let left = ms;
  while (left > 0) {
    const step = Math.min(left, BREAK_CHECK_INTERVAL_MS);
    if (active) window.dispatchEvent(new Event('keydown'));
    act(() => {
      vi.advanceTimersByTime(step);
    });
    left -= step;
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  setVisibility('visible');
  window.history.pushState({}, '', '/');
  document.body.innerHTML = '';
});

afterEach(() => {
  breakController.stop();
  vi.useRealTimers();
  setVisibility('visible');
  document.body.innerHTML = '';
});

describe('ActiveTimeTracker', () => {
  it('görünür sekmede ve yakın etkileşimle süreyi toplar; 15 dakikada hazır olur', () => {
    const tracker = new ActiveTimeTracker(0);
    for (let t = 5000; t <= BREAK_AFTER_ACTIVE_MS; t += 5000) {
      tracker.noteActivity(t);
      tracker.tick(t, true);
    }
    expect(tracker.activeMs).toBe(BREAK_AFTER_ACTIVE_MS);
    expect(tracker.due).toBe(true);
  });

  it('sekme gizliyken sayılmaz', () => {
    const tracker = new ActiveTimeTracker(0);
    for (let t = 5000; t <= 10 * MINUTE; t += 5000) {
      tracker.noteActivity(t);
      tracker.tick(t, false);
    }
    expect(tracker.activeMs).toBe(0);
  });

  it('2 dakikadan uzun etkileşimsizlikte durur', () => {
    const tracker = new ActiveTimeTracker(0);
    tracker.noteActivity(0);
    for (let t = 5000; t <= 10 * MINUTE; t += 5000) tracker.tick(t, true);
    expect(tracker.activeMs).toBe(BREAK_IDLE_LIMIT_MS);
    expect(tracker.due).toBe(false);
  });

  it('uyku gibi büyük zaman sıçramalarını tek adımda saymaz ve sıfırlanır', () => {
    const tracker = new ActiveTimeTracker(0);
    tracker.noteActivity(3 * 60 * MINUTE);
    tracker.tick(3 * 60 * MINUTE, true);
    expect(tracker.activeMs).toBeLessThanOrEqual(BREAK_CHECK_INTERVAL_MS * 3);
    tracker.reset(3 * 60 * MINUTE);
    expect(tracker.activeMs).toBe(0);
  });
});

describe('Mola denetleyicisi', () => {
  it('15 dakikalık etkin kullanımdan önce çıkmaz, sonra birkaç saniye içinde çıkar', () => {
    breakController.start();
    advance(14 * MINUTE);
    expect(breakController.phase).toBe('idle');
    advance(BREAK_AFTER_ACTIVE_MS - 14 * MINUTE + 3 * BREAK_CHECK_INTERVAL_MS);
    expect(breakController.phase).toBe('card');
  });

  it('sekme gizliyken sayaç durur', () => {
    breakController.start();
    setVisibility('hidden');
    advance(30 * MINUTE);
    expect(breakController.phase).toBe('idle');
    setVisibility('visible');
    advance(10 * MINUTE);
    expect(breakController.phase).toBe('idle');
  });

  it('çocuk 2 dakikadan uzun etkileşimsizse sayaç durur', () => {
    breakController.start();
    advance(30 * MINUTE, { active: false });
    expect(breakController.phase).toBe('idle');
  });

  it('bir etkinlik, diyalog veya konuşma sürerken kart ertelenir; kapanınca birkaç saniye sonra çıkar', () => {
    let busy = true;
    const unregister = registerBreakGuard(() => busy);
    breakController.start();
    advance(20 * MINUTE);
    expect(breakController.phase).toBe('idle');
    busy = false;
    advance(BREAK_CHECK_INTERVAL_MS);
    expect(breakController.phase).toBe('idle');
    advance(BREAK_CHECK_INTERVAL_MS * 2);
    expect(breakController.phase).toBe('card');
    unregister();
  });

  it('açık diyalog ve görev sayfası kartı erteler', () => {
    breakController.start();
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    document.body.append(dialog);
    advance(20 * MINUTE);
    expect(breakController.phase).toBe('idle');
    dialog.remove();
    window.history.pushState({}, '', '/gorev/kapilarin-anlattigi-hikaye');
    advance(5 * MINUTE);
    expect(breakController.phase).toBe('idle');
    window.history.pushState({}, '', '/');
    advance(3 * BREAK_CHECK_INTERVAL_MS);
    expect(breakController.phase).toBe('card');
  });

  it('"Devam et" kartı kapatır ve sayacı sıfırlar; 15 dakika sonra yeniden çıkar', () => {
    breakController.start();
    advance(BREAK_AFTER_ACTIVE_MS + 3 * BREAK_CHECK_INTERVAL_MS);
    expect(breakController.phase).toBe('card');
    act(() => breakController.continuePlaying());
    expect(breakController.phase).toBe('idle');
    advance(14 * MINUTE);
    expect(breakController.phase).toBe('idle');
    advance(BREAK_AFTER_ACTIVE_MS - 14 * MINUTE + 3 * BREAK_CHECK_INTERVAL_MS);
    expect(breakController.phase).toBe('card');
  });

  it('"Biraz dinleneyim" dinlenme ekranına, "Hazırım" sayaç sıfırlanmış hâlde oyuna döner', () => {
    breakController.start();
    advance(BREAK_AFTER_ACTIVE_MS + 3 * BREAK_CHECK_INTERVAL_MS);
    act(() => breakController.startRest());
    expect(breakController.phase).toBe('rest');
    advance(30 * MINUTE);
    expect(breakController.phase).toBe('rest');
    act(() => breakController.finishRest());
    expect(breakController.phase).toBe('idle');
    advance(14 * MINUTE);
    expect(breakController.phase).toBe('idle');
  });

  it('kullanım süresi hiçbir yere yazılmaz', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const open = vi.fn();
    vi.stubGlobal('indexedDB', { open });
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    try {
      breakController.start();
      advance(BREAK_AFTER_ACTIVE_MS + 3 * BREAK_CHECK_INTERVAL_MS);
      act(() => breakController.continuePlaying());
      expect(setItem).not.toHaveBeenCalled();
      expect(open).not.toHaveBeenCalled();
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(JSON.stringify({ ...window.localStorage })).not.toMatch(/break|mola|elapsed|active/i);
    } finally {
      setItem.mockRestore();
      vi.unstubAllGlobals();
    }
  });
});

describe('Mola kartı bileşeni', () => {
  const showCard = () => {
    advance(BREAK_AFTER_ACTIVE_MS + 3 * BREAK_CHECK_INTERVAL_MS);
  };

  it('ayar kapalıyken hiç çıkmaz', () => {
    render(<BreakReminder enabled={false} />);
    advance(40 * MINUTE);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(breakController.phase).toBe('idle');
  });

  it('kart metni, odak, Esc ve düğmeler; arka sayfa kapatılır', () => {
    document.body.innerHTML = '<div id="root"><button id="game">Oyun</button></div>';
    render(<BreakReminder enabled />);
    showCard();
    const card = screen.getByRole('dialog', { name: T.card.title });
    expect(card).toHaveAttribute('aria-modal', 'true');
    expect(card).toHaveAccessibleDescription(T.card.description);
    expect(screen.getByRole('button', { name: T.card.continue })).toHaveFocus();
    expect(screen.getByRole('button', { name: T.card.rest })).toBeInTheDocument();
    expect(document.getElementById('root')).toHaveAttribute('inert');
    expect(card.textContent).not.toMatch(/süre doldu|çok oynadın/i);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.getElementById('root')).not.toHaveAttribute('inert');
    expect(breakController.phase).toBe('idle');
  });

  it('dinlenme ekranı süre, geri sayım veya ilerleme çubuğu göstermez', () => {
    render(<BreakReminder enabled />);
    showCard();
    fireEvent.click(screen.getByRole('button', { name: T.card.rest }));
    const rest = screen.getByRole('dialog', { name: T.rest.message });
    expect(screen.getByRole('button', { name: T.rest.ready })).toHaveFocus();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(rest.textContent).toBe(`${T.rest.message}${T.rest.ready}`);
    expect(rest.textContent).not.toMatch(/\d/);
    fireEvent.click(screen.getByRole('button', { name: T.rest.ready }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Mola önerisi ayarı', () => {
  beforeEach(() => window.localStorage.clear());

  it('varsayılan açıktır; eski kayıtta (alan yok) açık gelir, kapalı seçim korunur', () => {
    expect(createDefaultAccessibilitySettings().breakReminder).toBe(true);
    expect(normalizeAccessibilitySettings({ textSize: 'large' }).breakReminder).toBe(true);
    expect(normalizeAccessibilitySettings({ breakReminder: 'hayır' }).breakReminder).toBe(true);
    expect(normalizeAccessibilitySettings({ breakReminder: false }).breakReminder).toBe(false);

    const legacy = createInitialStudentState() as unknown as Record<string, unknown>;
    legacy.accessibility = { textSize: 'xlarge', easyReading: true, highContrast: false, calmMode: null, speechRate: 'normal' };
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(legacy));
    loadStudentProfiles();
    expect(getActiveProfileId()).not.toBeNull();
    const state = loadStudentState();
    expect(state.accessibility.breakReminder).toBe(true);
    expect(state.accessibility.textSize).toBe('xlarge');
  });
});
