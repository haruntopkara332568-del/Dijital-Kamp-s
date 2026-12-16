import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MARINE_VOICE_LINES, marineSpeechSegment } from '@/src/data/marineBiologistVoice';

const DIR = 'public/assets/walkable/deniz/ses';

describe('Deniz biyoloğu kayıtlı sesleri', () => {
  it('her cümlenin bir ses dosyası, her dosyanın bir cümlesi vardır', () => {
    const files = MARINE_VOICE_LINES.map(([file]) => `${file}.mp3`);
    expect(new Set(MARINE_VOICE_LINES.map(([, text]) => text)).size).toBe(54);
    expect(readdirSync(DIR).sort()).toEqual([...files].sort());
    for (const [, text] of MARINE_VOICE_LINES) {
      expect(existsSync(`public${marineSpeechSegment(text).audioSrc}`), text).toBe(true);
    }
  });
  it('kaydı olmayan metin cihazın sesine kalır', () => {
    expect(marineSpeechSegment('Kayıtsız cümle').audioSrc).toBeUndefined();
  });
});
