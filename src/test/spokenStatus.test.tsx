import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SUNLIGHT_HINTS } from '@/src/data/earthSunMoonExperiments';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';
import { CELESTIAL_INTRO_LINES } from '@/src/data/solarSystemVoiceLines';
import { useSpokenStatus } from '@/src/features/walkable/useSpokenStatus';

describe('Dünya, Güneş ve Ay: ekranda değişen yazının sesi', () => {
  const played: string[] = [];
  beforeEach(() => {
    vi.useFakeTimers();
    played.length = 0;
    // Pardus akıllı tahta: konuşma motoru yok, yalnız kayıt çalabilir.
    vi.stubGlobal('speechSynthesis', undefined);
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public src: string) {}
      play() { played.push(this.src); return Promise.resolve(); }
      pause() {}
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('yazı değişince kayıttan okunur; kaynak notu için bayrak açılır', async () => {
    const { result, rerender } = renderHook(({ text }) => useSpokenStatus(text), { initialProps: { text: SUNLIGHT_HINTS.start as string } });
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(played).toEqual([recordedVoiceSrc(SUNLIGHT_HINTS.start)]);
    expect(result.current).toBe(true);
    rerender({ text: SUNLIGHT_HINTS.touchDark });
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(played.at(-1)).toBe(recordedVoiceSrc(SUNLIGHT_HINTS.touchDark));
  });

  it('bekleme süresi dolmadan değişen ara yazılar okunmaz (sürükleme)', async () => {
    const { rerender } = renderHook(({ text }) => useSpokenStatus(text, 700), { initialProps: { text: 'Büyüyen hilal' } });
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    rerender({ text: 'İlk dördün' });
    await act(async () => { await vi.advanceTimersByTimeAsync(800); });
    expect(played).toEqual([recordedVoiceSrc('İlk dördün')]);
  });

  it('null yazı okunmaz', async () => {
    renderHook(() => useSpokenStatus(null));
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(played).toEqual([]);
  });

  it('yeni yazı okunmaya başlayınca öncekinin kaynak notu kapanır, üst üste ses olmaz', async () => {
    const first = renderHook(() => useSpokenStatus(CELESTIAL_INTRO_LINES.earth));
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(first.result.current).toBe(true);
    const second = renderHook(() => useSpokenStatus(SUNLIGHT_HINTS.touchLit));
    await act(async () => { await vi.advanceTimersByTimeAsync(1); });
    expect(first.result.current).toBe(false);
    expect(second.result.current).toBe(true);
  });

  it('Güneş, Dünya ve Ay sekmelerinin tanıtım cümlesi ve kaydı vardır', () => {
    for (const line of Object.values(CELESTIAL_INTRO_LINES)) {
      expect(line).not.toBeNull();
      expect(recordedVoiceSrc(line!)).toBeDefined();
    }
  });
});
