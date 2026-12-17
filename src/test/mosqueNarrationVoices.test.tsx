import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import { mosqueSpeechPlan, useMosqueNarration, type MosqueNarration } from '@/src/features/walkable/useMosqueNarration';

// Bu dosya cihazın konuşma motoru yolunu sınar; kayıtlı sesler ayrı testte (recordedVoices.test.tsx).
vi.mock('@/src/data/recordedVoices', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/src/data/recordedVoices')>()),
  recordedVoiceSrc: () => undefined,
  hasRecordedVoices: () => false,
}));

type Spoken = { text: string; lang: string; voice?: unknown; onend: (() => void) | null };

function mockSpeech(voices: { lang: string; name: string; localService?: boolean }[]) {
  const spoken: Spoken[] = [];
  const synth = {
    paused: false,
    getVoices: vi.fn(() => voices),
    speak: vi.fn((utterance: Spoken) => spoken.push(utterance)),
    cancel: vi.fn(),
    resume: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('speechSynthesis', synth);
  // Testte üretilen olaylar "güvenilir" sayılmaz; öğrencinin daha önce dokunduğunu böyle gösteririz.
  Object.defineProperty(navigator, 'userActivation', { configurable: true, value: { hasBeenActive: true, isActive: true } });
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    onend = null;
    onerror = null;
    lang = '';
    constructor(public text: string) {}
  });
  return { synth, spoken };
}

function Probe({ onReady }: { onReady: (narration: MosqueNarration) => void }) {
  onReady(useMosqueNarration('cami_avlusu', () => {}));
  return null;
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete (navigator as { userActivation?: unknown }).userActivation;
});

describe('cami anlatımı, ses listesi boş olan cihazlar (akıllı tahta)', () => {
  it('ses listesi boşsa yine Türkçe okur, ses nesnesi vermeden', () => {
    const { spoken } = mockSpeech([]);
    let narration: MosqueNarration | undefined;
    render(<Probe onReady={(value) => { narration = value; }} />);
    expect(narration?.hasVoice).toBe(true);

    act(() => { fireEvent.click(window); });
    // Karşılama cümlesi ilk dokunuşla başlar.
    expect(spoken.length).toBeGreaterThan(0);
    expect(spoken[0].lang).toBe('tr-TR');
    expect(spoken[0].voice).toBeUndefined();
  });

  it('Türkçe ses varsa onu seçer', () => {
    const { spoken } = mockSpeech([{ lang: 'en-US', name: 'English' }, { lang: 'tr-TR', name: 'Türkçe', localService: true }]);
    let narration: MosqueNarration | undefined;
    render(<Probe onReady={(value) => { narration = value; }} />);
    expect(narration?.hasVoice).toBe(true);
    act(() => { fireEvent.click(window); });
    expect((spoken[0].voice as { name: string }).name).toBe('Türkçe');
  });

  it('yalnız yabancı dilde ses varsa Türkçe metni yabancı aksanla okumaz', () => {
    const { spoken } = mockSpeech([{ lang: 'en-US', name: 'English' }]);
    let narration: MosqueNarration | undefined;
    render(<Probe onReady={(value) => { narration = value; }} />);
    expect(narration?.hasVoice).toBe(false);
    act(() => { fireEvent.click(window); });
    expect(spoken).toHaveLength(0);
  });

  it('sesler sonradan yüklenirse okuma anında yeniden sorar', () => {
    const voices: { lang: string; name: string }[] = [{ lang: 'en-US', name: 'English' }];
    const { spoken } = mockSpeech(voices);
    let narration: MosqueNarration | undefined;
    render(<Probe onReady={(value) => { narration = value; }} />);
    act(() => { fireEvent.click(window); });
    expect(spoken).toHaveLength(0);
    voices.push({ lang: 'tr-TR', name: 'Türkçe' });
    act(() => { narration?.play(['Avluya hoş geldin.'], { owner: 'panel' }); });
    expect(spoken.map((item) => item.text)).toContain('Avluya hoş geldin.');
  });

  it('konuşma motoru duraklatılmışsa okumadan önce uyandırır', () => {
    const { synth } = mockSpeech([]);
    synth.paused = true;
    render(<Probe onReady={() => {}} />);
    act(() => { fireEvent.click(window); });
    expect(synth.resume).toHaveBeenCalled();
  });

  it('konuşma desteği hiç yoksa okumaz', () => {
    expect(mosqueSpeechPlan(undefined)).toEqual({ canSpeak: false, voices: [] });
  });
});
