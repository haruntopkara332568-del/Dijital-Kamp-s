import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PILOT_INTRO } from '@/src/data/pilotExperienceContent';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';
import { usePilotSpeech } from '@/src/features/walkable/usePilotExperience';

describe('Pilot: akıllı tahtada kaptanın sesi', () => {
  const played: string[] = [];
  const spoken: string[] = [];

  beforeEach(() => {
    played.length = 0;
    spoken.length = 0;
    // Akıllı tahta: yalnız İngilizce ses var.
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
    vi.stubGlobal('speechSynthesis', {
      speaking: false, pending: false, cancel: vi.fn(),
      getVoices: () => [{ name: 'English', lang: 'en-US', voiceURI: 'en', localService: true }],
      speak: (utterance: { text: string }) => spoken.push(utterance.text),
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
    });
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public src: string) {}
      play() { played.push(this.src); return Promise.resolve(); } // bitmez: kaynak notu açık kalır
      pause() {}
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('Türkçe ses yoksa kaptan kayıttan konuşur; kaynak notu için bayrak açılır', async () => {
    const { result } = renderHook(() => usePilotSpeech(true, true, { speaker: 'captain', text: PILOT_INTRO[0] }, 'ece'));
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });
    expect(played).toEqual([recordedVoiceSrc('Merhaba!')]);
    expect(result.current.recordedPlaying).toBe(true);
    expect(spoken).toEqual([]);
  });

  it('öğrencinin cevabının kaydı yoktur: Türkçe ses yoksa sessiz kalır', async () => {
    const { result } = renderHook(() => usePilotSpeech(true, true, { speaker: 'student', text: 'Pistin orta çizgisiyle hizalanan yaklaşmayı seçiyorum.' }, 'ece'));
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 10)); });
    expect(played).toEqual([]);
    expect(spoken).toEqual([]);
    expect(result.current.recordedPlaying).toBe(false);
  });
});
