import { existsSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RECORDED_VOICE_FILES } from '@/src/data/recordedVoiceFiles';
import { RECORDED_VOICE_CREDIT, recordedVoiceSrc, voiceFileName, voiceKey } from '@/src/data/recordedVoices';
import { mosqueVoiceLines, softwareEngineerVoiceLines } from '@/src/data/recordedVoiceCatalog';
import { MOSQUE_TEACHER } from '@/src/data/mosqueContent';
import { SOFTWARE_ENGINEER_TEXT } from '@/src/data/softwareEngineerContent';
import { speakSegments } from '@/src/services/speech';
import { useMosqueNarration, type MosqueNarration } from '@/src/features/walkable/useMosqueNarration';
import { SoftwareEngineerExperience } from '@/src/features/walkable/components/SoftwareEngineerExperience';

/** Akıllı tahta gibi: konuşma motoru yok, ses dosyaları çalar. */
function mockAudio() {
  const played: string[] = [];
  class FakeAudio {
    playbackRate = 1;
    preservesPitch = true;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(public src: string) {}
    play() {
      played.push(this.src);
      setTimeout(() => this.onended?.(), 10);
      return Promise.resolve();
    }
    pause() {}
  }
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('speechSynthesis', undefined);
  return played;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (navigator as { userActivation?: unknown }).userActivation;
});

describe('kayıtlı konuşma sesleri', () => {
  it('her kayıt dosyası public klasöründe var ve adı metinden üretilmiş', () => {
    const entries = Object.entries(RECORDED_VOICE_FILES);
    expect(entries.length).toBeGreaterThan(400);
    for (const [text, file] of entries) {
      expect(existsSync(path.join('public/assets/walkable/kayitli-ses', `${file}.mp3`)), file).toBe(true);
      expect(file).toBe(voiceFileName(file.split('-')[0], text));
    }
  });

  it('caminin ve yazılım mühendisinin okunan tüm cümleleri kayıtlı', () => {
    const missing = [...mosqueVoiceLines(), ...softwareEngineerVoiceLines()]
      .filter((text) => !recordedVoiceSrc(text));
    expect(missing).toEqual([]);
    expect(recordedVoiceSrc(`  ${voiceKey(SOFTWARE_ENGINEER_TEXT.welcomeLine)}\n`)).toMatch(/muhendis-[0-9a-f]{8}\.mp3$/);
  });

  it('konuşma motoru olmayan cihazda Türkçe cümleyi kayıttan çalar', async () => {
    const played = mockAudio();
    const result = await speakSegments([{ lang: 'tr-TR', text: SOFTWARE_ENGINEER_TEXT.openingLine }]);
    expect(result.spoken).toBe(true);
    expect(played).toEqual([recordedVoiceSrc(SOFTWARE_ENGINEER_TEXT.openingLine)]);
  });

  it('yazılım mühendisi karşılamayı kayıttan çalar ve ekranda yazı olarak gösterir', async () => {
    vi.useFakeTimers();
    const played = mockAudio();
    render(<SoftwareEngineerExperience speechEnabled />);
    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.welcomeLine)).toBeTruthy();
    expect(screen.getByText(RECORDED_VOICE_CREDIT)).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    expect(played).toEqual([
      recordedVoiceSrc(SOFTWARE_ENGINEER_TEXT.welcomeLine),
      recordedVoiceSrc(SOFTWARE_ENGINEER_TEXT.openingLine),
    ]);
    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.openingLine)).toBeTruthy();
  });

  it('cami anlatımı konuşma motoru olmadan da ilk dokunuşla kayıttan başlar', async () => {
    vi.useFakeTimers();
    const played = mockAudio();
    Object.defineProperty(navigator, 'userActivation', { configurable: true, value: { hasBeenActive: true, isActive: true } });
    let narration: MosqueNarration | undefined;
    const blockEffects = () => {};
    function Probe() {
      narration = useMosqueNarration('cami_avlusu', blockEffects);
      return null;
    }
    render(<Probe />);
    expect(narration?.hasVoice).toBe(true);
    act(() => { fireEvent.click(window); });
    const welcome = MOSQUE_TEACHER.welcome.cami_avlusu;
    expect(played[0]).toBe(recordedVoiceSrc(welcome.split(/(?<=[.!?…])\s+/u)[0]));
    expect(narration?.status?.owner).toBe('welcome');
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(played.length).toBe(welcome.split(/(?<=[.!?…])\s+/u).filter(Boolean).length);
    expect(narration?.status).toBeNull();
  });
});
