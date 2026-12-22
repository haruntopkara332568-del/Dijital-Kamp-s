import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import {
  LOCAL_STORAGE_KEY,
  createDefaultAccessibilitySettings,
  createInitialStudentState,
  getActiveProfileId,
  loadStudentProfiles,
  loadStudentState,
  normalizeAccessibilitySettings,
  saveStudentState,
} from '@/src/services/storage';
import {
  SLOW_SPEECH_RATE,
  applyAccessibilityRuntime,
  applySpeechPlaybackRate,
  getSpeechRateMultiplier,
  isReducedMotion,
  reducedMotionQuery,
  scaleSpeechRate,
  speechRateMultiplierFor,
} from '@/src/services/accessibilityRuntime';
import { speakSegments } from '@/src/services/speech';
import { canStartInteraction, isKeyOwnedByFocusedElement } from '@/src/features/walkable/engine/interactionKeys';
import { CampusProviders } from '@/src/app/CampusProviders';
import { AccessibilityButton } from '@/src/components/AccessibilityPanel';

const defaults = createDefaultAccessibilitySettings();

afterEach(() => {
  applyAccessibilityRuntime(defaults);
  document.body.innerHTML = '';
});

describe('Erişilebilirlik ayarlarının kaydı ve eski kayıt göçü', () => {
  beforeEach(() => window.localStorage.clear());

  it('eski kayıt (accessibility alanı yok) bozulmadan açılır ve varsayılanlarla tamamlanır', () => {
    const legacy = { ...createInitialStudentState(), touchPadEnabled: true, hasSeenGate: true } as Record<string, unknown>;
    delete legacy.accessibility;
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(legacy));

    loadStudentProfiles();
    expect(getActiveProfileId()).not.toBeNull();
    const state = loadStudentState();
    expect(state.accessibility).toEqual(defaults);
    expect(state.touchPadEnabled).toBe(true);
    expect(state.hasSeenGate).toBe(true);
  });

  it('bozuk veya tanınmayan değerler varsayılana döner, geçerliler korunur', () => {
    expect(normalizeAccessibilitySettings(null)).toEqual(defaults);
    expect(normalizeAccessibilitySettings('x')).toEqual(defaults);
    expect(
      normalizeAccessibilitySettings({ textSize: 'dev', easyReading: 'evet', calmMode: 'açık', speechRate: 2 }),
    ).toEqual(defaults);
    expect(
      normalizeAccessibilitySettings({ textSize: 'xlarge', easyReading: true, highContrast: true, calmMode: false, speechRate: 'slow' }),
    ).toEqual({ textSize: 'xlarge', easyReading: true, highContrast: true, calmMode: false, speechRate: 'slow', breakReminder: true });
  });

  it('ayarlar dek_campus_v1_state içinde ayrı "accessibility" nesnesi olarak saklanır ve geri okunur', () => {
    const accessibility = { ...defaults, textSize: 'large' as const, calmMode: true, speechRate: 'slow' as const };
    saveStudentState({ ...createInitialStudentState(), accessibility });
    const raw = JSON.parse(window.localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}');
    expect(raw.accessibility).toEqual(accessibility);
    expect(loadStudentState().accessibility).toEqual(accessibility);
  });

  it('paneldeki seçim kaydedilir ve sayfaya uygulanır', () => {
    render(
      <CampusProviders>
        <AccessibilityButton />
      </CampusProviders>,
    );
    const button = screen.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('dialog', { name: 'Yardım' });
    expect(panel.textContent).not.toMatch(/DEHB|otizm|disleksi/i);

    fireEvent.click(screen.getByRole('radio', { name: 'Büyük' }));
    fireEvent.click(screen.getByRole('switch', { name: /Yüksek kontrast/ }));
    fireEvent.click(screen.getByRole('radio', { name: 'Yavaş' }));
    expect(document.documentElement).toHaveAttribute('data-text-size', 'large');
    expect(document.documentElement).toHaveAttribute('data-high-contrast');
    expect(getSpeechRateMultiplier()).toBe(SLOW_SPEECH_RATE);
    const saved = JSON.parse(window.localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}');
    expect(saved.accessibility).toMatchObject({ textSize: 'large', highContrast: true, speechRate: 'slow' });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(button).toHaveFocus();
  });

  it('"Yardım" düğmesi ve panelin en üstündeki öğretmen bağlantısı doğru etiket, hedef ve rel taşır', () => {
    render(
      <CampusProviders>
        <AccessibilityButton />
      </CampusProviders>,
    );
    const button = screen.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları' });
    expect(button).toHaveTextContent('Yardım');
    fireEvent.click(button);
    const link = screen.getByRole('link', { name: /Öğretmenler ve Veliler İçin Kılavuz/ });
    expect(link).toHaveAttribute('href', '/ogretmen');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toMatch(/noopener/);
    expect(link.getAttribute('rel')).toMatch(/noreferrer/);
    expect(link).toHaveTextContent('(yeni sekmede açılır)');
    // Bağlantı başlığın hemen altında, ilk ayardan önce gelir.
    const panel = screen.getByRole('dialog', { name: 'Yardım' });
    const firstSetting = panel.querySelector('input');
    expect(firstSetting).not.toBeNull();
    expect(link.compareDocumentPosition(firstSetting!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(panel.querySelector('a, button, input')?.tagName).toBe('BUTTON'); // "Kapat"
    expect(panel.querySelectorAll('a, button, input')[1]).toBe(link);
    fireEvent.keyDown(window, { key: 'Escape' });
  });
});

describe('Enter ve Boşluk etkileşimi', () => {
  const start = (key: string, interactionKey: 'e' | 'space' | undefined, focusTarget: Element | null = document.body, npcTalking = false) =>
    canStartInteraction({ key, interactionKey, npcTalking, focusTarget });

  it('E, Enter ve Boşluk varsayılan bölgede etkileşimi başlatır; başka tuş başlatmaz', () => {
    expect(start('e', undefined)).toBe(true);
    expect(start('enter', undefined)).toBe(true);
    expect(start(' ', undefined)).toBe(true);
    expect(start('a', undefined)).toBe(false);
  });

  it('konuşma balonu açıkken Enter ve Boşluk balona kalır, E çalışır', () => {
    expect(start('enter', undefined, document.body, true)).toBe(false);
    expect(start(' ', undefined, document.body, true)).toBe(false);
    expect(start('e', undefined, document.body, true)).toBe(true);
  });

  it('bölgenin tuş ayarına uyar', () => {
    expect(start('enter', 'e')).toBe(true);
    expect(start(' ', 'e')).toBe(false);
    expect(start(' ', 'space')).toBe(true);
    expect(start('enter', 'space')).toBe(false);
  });

  it('odak düğme, form alanı veya açık diyalogdayken Enter/Boşluk tetiklemez, E tetikler', () => {
    document.body.innerHTML = `
      <button id="b">Düğme</button><input id="i" /><select id="s"></select>
      <div role="dialog"><span id="d" tabindex="-1">Panel</span></div><div id="plain"></div>`;
    for (const id of ['b', 'i', 's', 'd']) {
      const el = document.getElementById(id);
      expect(isKeyOwnedByFocusedElement(el)).toBe(true);
      expect(start('enter', undefined, el)).toBe(false);
      expect(start(' ', undefined, el)).toBe(false);
      expect(start('e', undefined, el)).toBe(true);
    }
    expect(isKeyOwnedByFocusedElement(document.getElementById('plain'))).toBe(false);
    expect(isKeyOwnedByFocusedElement(document.body)).toBe(false);
  });
});

describe('Konuşma hızı çarpanı', () => {
  it('Yavaş ≈ 0,8; Normal 1', () => {
    expect(speechRateMultiplierFor('normal')).toBe(1);
    expect(speechRateMultiplierFor('slow')).toBe(0.8);
  });

  it('tarayıcı sesinin hızı ölçeklenir, alt sınır 0,5', () => {
    applyAccessibilityRuntime({ ...defaults, speechRate: 'slow' });
    expect(scaleSpeechRate(1)).toBeCloseTo(0.8);
    expect(scaleSpeechRate(0.5)).toBe(0.5);
    applyAccessibilityRuntime(defaults);
    expect(scaleSpeechRate(0.92)).toBeCloseTo(0.92);
  });

  it('kayıtlı ses tonu korunarak yavaşlar', () => {
    applyAccessibilityRuntime({ ...defaults, speechRate: 'slow' });
    const audio = document.createElement('audio');
    applySpeechPlaybackRate(audio);
    expect(audio.playbackRate).toBeCloseTo(0.8);
    expect(audio.preservesPitch).toBe(true);
  });

  it('speakSegments tarayıcı sesine çarpanı uygular', async () => {
    applyAccessibilityRuntime({ ...defaults, speechRate: 'slow' });
    const spoken: { rate: number }[] = [];
    class FakeUtterance {
      text: string; lang = ''; rate = 1; pitch = 1; voice: unknown = null;
      onend: (() => void) | null = null; onerror: (() => void) | null = null;
      constructor(text: string) { this.text = text; }
    }
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
    const synth = {
      getVoices: () => [{ lang: 'tr-TR', name: 'Test' }],
      speak: (u: FakeUtterance) => { spoken.push(u); setTimeout(() => u.onend?.(), 0); },
      cancel: () => {},
    };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
    try {
      await speakSegments([{ text: 'Merhaba', lang: 'tr-TR' }]);
      expect(spoken[0].rate).toBeCloseTo(0.98 * 0.8);
    } finally {
      vi.unstubAllGlobals();
      delete (window as { speechSynthesis?: unknown }).speechSynthesis;
    }
  });
});

describe('Sakin mod bayrağı', () => {
  it('kullanıcı seçimi işletim sistemi ayarından önceliklidir ve dinleyicilere haber verir', () => {
    const query = reducedMotionQuery();
    const listener = vi.fn();
    query.addEventListener('change', listener);
    expect(query.matches).toBe(false);

    act(() => applyAccessibilityRuntime({ ...defaults, calmMode: true }));
    expect(isReducedMotion()).toBe(true);
    expect(query.matches).toBe(true);
    expect(document.documentElement).toHaveAttribute('data-calm', 'true');
    expect(listener).toHaveBeenCalledWith({ matches: true });

    query.removeEventListener('change', listener);
    act(() => applyAccessibilityRuntime({ ...defaults, calmMode: null }));
    expect(document.documentElement).not.toHaveAttribute('data-calm');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('seçim yoksa işletim sisteminin "hareketi azalt" ayarı geçerli, kullanıcı kapatırsa kapalı', () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({ ...original(q), matches: q.includes('reduced-motion') })) as typeof window.matchMedia;
    try {
      applyAccessibilityRuntime(defaults);
      expect(isReducedMotion()).toBe(true);
      applyAccessibilityRuntime({ ...defaults, calmMode: false });
      expect(isReducedMotion()).toBe(false);
    } finally {
      window.matchMedia = original;
    }
  });
});
