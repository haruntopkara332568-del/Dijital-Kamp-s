import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { captainVoiceLines, earthSunMoonExploreVoiceLines, earthSunMoonVoiceLines, scientistVoiceLines, solarSystemVoiceLines, firefighterVoiceLines, skyPainterVoiceLines, telescopeVoiceLines, tourVoiceLines } from '@/src/data/recordedVoiceCatalog';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';
import { moonMissionVoiceLines } from '@/src/features/walkable/useMoonMissionVoice';

describe('Akıllı tahta için kayıtlı sesler', () => {
  it.each([
    ['Tuz Gölü bilgi kartları', tourVoiceLines()],
    ['Gökyüzünün Ressamı', skyPainterVoiceLines()],
    ['Teleskop', telescopeVoiceLines()],
    ['İtfaiye ekip lideri', firefighterVoiceLines()],
    ['Kaptan pilot', captainVoiceLines()],
    ['Bilim İnsanı', scientistVoiceLines()],
    ['Dünya, Güneş ve Ay eşleştirmesi', earthSunMoonVoiceLines()],
    ['Güneş Sistemi bilgi kartları', solarSystemVoiceLines()],
    ['Astronot Ay görevi', moonMissionVoiceLines()],
    ['Dünya, Güneş ve Ay keşif ve deneyleri', earthSunMoonExploreVoiceLines()],
  ])('%s: her cümlenin kaydı vardır ve dosyası public klasöründe bulunur', (_name, lines) => {
    expect(lines.length).toBeGreaterThan(0);
    const missing = lines.filter((line) => recordedVoiceSrc(line) === undefined);
    expect(missing).toEqual([]);
    for (const line of lines) {
      expect(existsSync('public' + recordedVoiceSrc(line)), line).toBe(true);
    }
  });
});
