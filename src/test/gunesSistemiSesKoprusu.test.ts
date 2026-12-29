import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { solarSystemVoiceLines } from '@/src/data/recordedVoiceCatalog';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';

const BRIDGE = readFileSync('public/gunes-sistemi/ses-koprusu-v1.js', 'utf8');
const BUNDLE = readFileSync('public/gunes-sistemi/assets/index-DKYM9qrH-v3.js', 'utf8');

type Utter = { text: string; voice: unknown; onend: (() => void) | null; onerror: (() => void) | null };

/** Köprüyü verilen tarayıcı ortamında çalıştırır; paketin gördüğü pencereyi döndürür. */
function loadBridge(win: Record<string, unknown>) {
  const body = { appendChild: vi.fn() };
  const document = { body, createElement: () => ({ setAttribute: vi.fn(), remove: vi.fn(), textContent: '' }) };
  runInNewContext(BRIDGE, { window: win, document, Audio: win.Audio, Object, String });
  return win as { speechSynthesis: { getVoices(): { lang: string }[]; speak(u: Utter): void }; SpeechSynthesisUtterance: new (t: string) => Utter };
}

describe('Güneş Sistemi ses köprüsü', () => {
  it('her bilgi kartı metninin kaydı köprüde ve uygulamada aynı dosyaya bağlıdır; dosyalar vardır', () => {
    const files = JSON.parse(BRIDGE.slice(BRIDGE.indexOf('var FILES = ') + 12, BRIDGE.indexOf('};', BRIDGE.indexOf('var FILES = ')) + 1)) as Record<string, string>;
    const lines = solarSystemVoiceLines();
    expect(Object.keys(files).sort()).toEqual([...lines].sort());
    for (const line of lines) {
      expect(`/assets/walkable/kayitli-ses/${files[line]}.mp3`).toBe(recordedVoiceSrc(line));
      expect(existsSync('public' + recordedVoiceSrc(line)), line).toBe(true);
    }
  });

  it('metinler paketin okuduğu metinlerle aynıdır (paket `${ad}. ${kisaBilgi}` okur)', () => {
    for (const line of solarSystemVoiceLines()) {
      const [name, ...rest] = line.split('. ');
      expect(BUNDLE).toContain(`ad:\`${name}\``);
      expect(BUNDLE).toContain(`kisaBilgi:\`${rest.join('. ')}\``);
    }
  });

  it('paket köprüden önce yüklenir', () => {
    const html = readFileSync('public/gunes-sistemi/index.html', 'utf8');
    expect(html.indexOf('ses-koprusu-v1.js')).toBeGreaterThan(0);
    expect(html.indexOf('ses-koprusu-v1.js')).toBeLessThan(html.indexOf('index-DKYM9qrH-v3.js'));
  });

  it('akıllı tahta: Türkçe ses yokken "Dinle" açık kalır ve kayıt çalar', () => {
    const played: string[] = [];
    class FakeAudio {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public src: string) {}
      play() { played.push(this.src); return Promise.resolve(); }
      pause() {}
    }
    const realSpeak = vi.fn();
    const win = loadBridge({
      Audio: FakeAudio,
      speechSynthesis: { getVoices: () => [{ lang: 'en-US', localService: true }], speak: realSpeak, cancel: vi.fn() },
      SpeechSynthesisUtterance: class {},
    });
    // Paket gibi: Türkçe ses var mı diye bakar, sonra konuşur.
    expect(win.speechSynthesis.getVoices().some((voice) => /^tr/i.test(voice.lang))).toBe(true);
    const line = solarSystemVoiceLines()[4];
    const utterance = new win.SpeechSynthesisUtterance(line);
    utterance.voice = win.speechSynthesis.getVoices().find((voice) => /^tr/i.test(voice.lang));
    win.speechSynthesis.speak(utterance);
    expect(played).toEqual([recordedVoiceSrc(line)]);
    expect(realSpeak).not.toHaveBeenCalled();
  });

  it('kaydı olmayan metin cihazın Türkçe sesiyle okunur', () => {
    const realSpeak = vi.fn();
    class RealUtterance { voice: unknown = null; constructor(public text: string) {} }
    const win = loadBridge({
      Audio: class {},
      speechSynthesis: { getVoices: () => [{ lang: 'tr-TR', localService: true }], speak: realSpeak, cancel: vi.fn() },
      SpeechSynthesisUtterance: RealUtterance,
    });
    win.speechSynthesis.speak(new win.SpeechSynthesisUtterance('Kayıtsız bir cümle.'));
    expect(realSpeak).toHaveBeenCalledTimes(1);
    expect(realSpeak.mock.calls[0][0]).toBeInstanceOf(RealUtterance);
  });
});
