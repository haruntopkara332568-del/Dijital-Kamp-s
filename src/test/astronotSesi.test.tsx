import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DISCOVERY_VR_CONFIG, type DiscoveryVrState } from '@/src/data/discoveryCareerConfig';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';
import { moonMissionLine, useMoonMissionVoice } from '@/src/features/walkable/useMoonMissionVoice';

const I = DISCOVERY_VR_CONFIG.part3Mission.instructions;

describe('Astronot: Ay görevi yönergelerinin sesi', () => {
  const played: string[] = [];
  beforeEach(() => {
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
  afterEach(() => vi.unstubAllGlobals());

  it('ekrandaki yönergeyi seçer; erken gelme ipucu öne geçer', () => {
    expect(moonMissionLine('GO_TO_ROCK', null)).toBe(I.goToRock);
    expect(moonMissionLine('SAMPLE_TAKEN', null)).toBe(I.sampleTaken);
    expect(moonMissionLine('COMPLETE', null)).toBe(I.complete);
    expect(moonMissionLine('GO_TO_ROCK', I.earlyLanderHint)).toBe(I.earlyLanderHint);
    expect(moonMissionLine('LANDING', null)).toBeNull();
  });

  it('iniş bitince yönerge kayıttan okunur, yönerge değişince yenisi okunur', async () => {
    const { result, rerender } = renderHook((props: { vrState: DiscoveryVrState }) => useMoonMissionVoice({
      active: true, landed: true, vrState: props.vrState, earlyHint: null, speechEnabled: true,
    }), { initialProps: { vrState: 'GO_TO_ROCK' } });
    await act(async () => { await Promise.resolve(); });
    expect(played).toEqual([recordedVoiceSrc(I.goToRock)]);
    expect(result.current).toBe(true);
    rerender({ vrState: 'SAMPLE_TAKEN' });
    await act(async () => { await Promise.resolve(); });
    expect(played.at(-1)).toBe(recordedVoiceSrc(I.sampleTaken));
  });

  it('ses kapalıysa ya da iniş sürüyorsa okunmaz', async () => {
    renderHook(() => useMoonMissionVoice({ active: true, landed: true, vrState: 'GO_TO_ROCK', earlyHint: null, speechEnabled: false }));
    renderHook(() => useMoonMissionVoice({ active: true, landed: false, vrState: 'GO_TO_ROCK', earlyHint: null, speechEnabled: true }));
    await act(async () => { await Promise.resolve(); });
    expect(played).toEqual([]);
  });
});
