import { afterEach, describe, expect, it, vi } from 'vitest';
import { speakSegments } from '@/src/services/speech';
import { prepareTurkishForSpeech, splitTurkishSentences } from '@/src/services/turkishSpeechText';

describe('Türkçe seslendirme metni', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('"Hz." kısaltması "Hazreti" diye okunur ve cümleyi bölmez', () => {
    expect(prepareTurkishForSpeech("Hz. İbrahim'in taşı")).toBe('Hazreti İbrahimin taşı');
    expect(splitTurkishSentences("Hz. Hacer'in su aradığı anlatılır. Buna sa'y denir.")).toEqual([
      "Hazreti Hacer'in su aradığı anlatılır.", "Buna sa'y denir.",
    ]);
  });

  it.each([
    ["Kervansarayı'na", 'Kervan Sarayına'],
    ['Kervansarayı’nda', 'Kervan Sarayında'],
    ['kervansarayın', 'kervan sarayın'],
    ['KERVANSARAY', 'Kervan Saray'],
    ["Sultanhanı Kervansarayı'nı", 'Sultan Hanı Kervan Sarayını'],
    ["Taç Kapısı'nın", 'Taç Kapısının'],
  ])('%s -> %s', (input, expected) => {
    expect(prepareTurkishForSpeech(input)).toBe(expected);
  });

  it('kelime ortasını ve tırnak olarak kullanılan işaretleri değiştirmez', () => {
    expect(prepareTurkishForSpeech("'Merhaba' de; eskikervansaray")).toBe("'Merhaba' de; eskikervansaray");
  });

  it('yalnızca tr-TR parçalarını hazırlar; İngilizce parça aynı kalır', async () => {
    const spoken: string[] = [];
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    });
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [],
      cancel: () => {},
      speak: (utterance: { text: string; onend: (() => void) | null }) => {
        spoken.push(utterance.text);
        queueMicrotask(() => utterance.onend?.());
      },
    });

    await speakSegments([
      { lang: 'tr-TR', text: "Kervansarayı'na gidelim." },
      { lang: 'en-US', text: "It's the Sultanhanı caravanserai. Let's go!" },
    ]);

    expect(spoken).toEqual([
      'Kervan Sarayına gidelim.',
      "It's the Sultanhanı caravanserai. Let's go!",
    ]);
  });

  it('aynı dilde doğal ses adını öne alır', async () => {
    const voices = [
      { lang: 'tr-TR', name: 'Temel Ses' },
      { lang: 'tr-TR', name: 'Emel Online (Natural)' },
    ];
    let used: unknown;
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      onend: (() => void) | null = null;
      voice: unknown = null;
      constructor(public text: string) {}
    });
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => voices,
      cancel: () => {},
      speak: (utterance: { voice: unknown; onend: (() => void) | null }) => {
        used = utterance.voice;
        queueMicrotask(() => utterance.onend?.());
      },
    });

    await speakSegments([{ lang: 'tr-TR', text: 'Merhaba' }]);

    expect(used).toBe(voices[1]);
  });
});
