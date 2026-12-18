import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { tourVoiceLines } from '@/src/data/recordedVoiceCatalog';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';

describe('Sanal gezi bilgi kartlarının kayıtlı sesleri', () => {
  it('her cümlenin kaydı vardır ve dosyası public klasöründe bulunur', () => {
    const lines = tourVoiceLines();
    expect(lines.length).toBeGreaterThan(0);
    const missing = lines.filter((line) => recordedVoiceSrc(line) === undefined);
    expect(missing).toEqual([]);
    for (const line of lines) {
      expect(existsSync('public' + recordedVoiceSrc(line)), line).toBe(true);
    }
  });
});
