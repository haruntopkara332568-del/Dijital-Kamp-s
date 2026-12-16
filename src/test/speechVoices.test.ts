import { afterEach, describe, expect, it, vi } from 'vitest';
import { pickTurkishFemaleVoice, pickTurkishMaleVoice, speakSegments } from '@/src/services/speech';

const voice = (name: string, lang = 'tr-TR', localService = true) => ({ name, lang, localService }) as SpeechSynthesisVoice;

describe('pickTurkishMaleVoice', () => {
  const pick = (...voices: SpeechSynthesisVoice[]) => pickTurkishMaleVoice(voices)?.name;

  it('adı erkek olarak bilinen Türkçe sesi seçer', () => {
    expect(pick(voice('Microsoft Emel Online (Natural)'), voice('Microsoft Tolga'))).toBe('Microsoft Tolga');
    expect(pick(voice('Microsoft Ahmet Online (Natural)'), voice('Microsoft Filiz'))).toBe('Microsoft Ahmet Online (Natural)');
    expect(pick(voice('Turkish Female'), voice('Turkish Male'))).toBe('Turkish Male');
    expect(pick(voice('tr-TR-Standard-B'))).toBe('tr-TR-Standard-B');
  });

  it('erkek ses yoksa ya da kadın adı taşıyorsa null döner; kadın sesine düşmez', () => {
    expect(pick(voice('Microsoft Emel Online (Natural)'), voice('Google Türkçe'))).toBeUndefined();
    expect(pick(voice('Turkish'))).toBeUndefined();
    expect(pick(voice('Turkish Female Male'))).toBeUndefined();
    expect(pickTurkishMaleVoice([])).toBeNull();
  });

  it('Türkçe olmayan erkek sesleri yok sayar; birden çok erkek sesten doğal olanı öne alır', () => {
    expect(pick(voice('Microsoft David', 'en-US'), voice('Google US English Male', 'en-US'))).toBeUndefined();
    expect(pick(voice('Microsoft Tolga'), voice('Microsoft Ahmet Online (Natural)'))).toBe('Microsoft Ahmet Online (Natural)');
  });

  it('kadın seçici ile birlikte kullanıldığında iki ses birbirinin yerine geçmez', () => {
    const all = [voice('Microsoft Tolga'), voice('Microsoft Emel Online (Natural)')];
    expect(pickTurkishFemaleVoice(all)?.name).toContain('Emel');
    expect(pickTurkishMaleVoice(all)?.name).toContain('Tolga');
  });
});

describe('speakSegments: kayıttan düşen anlatıcı için erkek ses', () => {
  type Utterance = { text: string; voice: SpeechSynthesisVoice | null; pitch: number; onend: (() => void) | null };

  function install(voices: SpeechSynthesisVoice[]) {
    const spoken: Utterance[] = [];
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => voices,
      speak: vi.fn((utterance: Utterance) => {
        spoken.push(utterance);
        utterance.onend?.();
      }),
      cancel: vi.fn(),
      speaking: false,
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      lang = '';
      voice: SpeechSynthesisVoice | null = null;
      rate = 1;
      pitch = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    });
    // Kayıt dosyası açılamaz: tarayıcı sesine düşülür.
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      play() { return Promise.reject(new Error('açılamadı')); }
      pause() {}
    });
    return spoken;
  }
  const line = [{ lang: 'tr-TR' as const, text: 'Merhaba, ben deniz biyoloğuyum.', audioSrc: '/yok.mp3' }];

  afterEach(() => vi.unstubAllGlobals());

  it('erkek ses varsa onunla okur', async () => {
    const spoken = install([voice('Microsoft Emel Online (Natural)'), voice('Microsoft Tolga')]);
    const result = await speakSegments(line, { maleTurkishOnly: true });
    expect(result.spoken).toBe(true);
    expect(spoken).toHaveLength(1);
    expect(spoken[0].voice?.name).toBe('Microsoft Tolga');
    expect(spoken[0].pitch).toBeLessThan(1);
  });

  it('yalnız kadın ses varsa konuşmaz, yazıyla devam edilir', async () => {
    const spoken = install([voice('Microsoft Emel Online (Natural)'), voice('Google Türkçe')]);
    const result = await speakSegments(line, { maleTurkishOnly: true });
    expect(spoken).toHaveLength(0);
    expect(result.spoken).toBe(false);
    expect(result.fallbackReason).toBeTruthy();
  });

  it('ses listesi boşken de varsayılan sese düşmez', async () => {
    const spoken = install([]);
    const result = await speakSegments(line, { maleTurkishOnly: true });
    expect(spoken).toHaveLength(0);
    expect(result.spoken).toBe(false);
  });

  it('seçenek verilmezse eski davranış sürer (en iyi Türkçe ses)', async () => {
    const spoken = install([voice('Microsoft Emel Online (Natural)')]);
    const result = await speakSegments(line);
    expect(result.spoken).toBe(true);
    expect(spoken[0].voice?.name).toContain('Emel');
  });
});
