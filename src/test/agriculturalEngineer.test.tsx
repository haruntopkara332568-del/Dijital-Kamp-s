import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AGRICULTURAL_LINES } from '@/src/data/agriculturalEngineerContent';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import {
  agriculturalReducer,
  canContinue,
  createVisit,
  readingText,
  zoneFor,
  type AgriculturalAction,
  type AgriculturalState,
} from '@/src/features/walkable/agriculturalFlow';
import { playBeep, playProbe, playValve, playWater } from '@/src/features/walkable/agriculturalSounds';
import { useAgriculturalEngineerVisit } from '@/src/features/walkable/useAgriculturalEngineerVisit';
import { AgriculturalEngineerExperience } from '@/src/features/walkable/components/AgriculturalEngineerExperience';
import { stopSpeaking } from '@/src/services/speech';

vi.mock('@/src/features/walkable/agriculturalSounds', () => ({
  playProbe: vi.fn(),
  playBeep: vi.fn(),
  playValve: vi.fn(),
  playWater: vi.fn(() => vi.fn()),
}));

vi.mock('@/src/services/speech', () => ({
  getSpeechVoices: vi.fn(async () => ({})),
  speakSegments: vi.fn(async () => ({ spoken: false })),
  stopSpeaking: vi.fn(),
}));

const run = (state: AgriculturalState, ...actions: AgriculturalAction[]) => actions.reduce(agriculturalReducer, state);
const next: AgriculturalAction = { type: 'next' };

/** "Devam" gösterildiği sürece ilerler. */
function proceed(state: AgriculturalState) {
  let current = state;
  while (canContinue(current)) current = agriculturalReducer(current, next);
  return current;
}

function measuredAll(order: (1 | 2 | 3)[] = [3, 1, 2]) {
  let state = run(createVisit(), next, next);
  for (const parcel of order) state = run(state, { type: 'measure', parcel });
  return state;
}

describe('toprak nemi akışı', () => {
  it('örnek parsel değerleri üç bölgeye düşer', () => {
    expect([zoneFor(15), zoneFor(45), zoneFor(80)]).toEqual(['dry', 'ok', 'wet']);
    expect(readingText(1, 15)).toBe('Parsel 1: nem yüzde 15, Kuru');
  });

  it('açılış bitmeden parsel ölçülmez', () => {
    expect(run(createVisit(), { type: 'measure', parcel: 1 }).readings).toEqual({});
  });

  it('iki ölçümde soru açılmaz, üç ölçümden sonra tekrar ve soru gelir', () => {
    let state = run(createVisit(), next, next);
    state = proceed(run(state, { type: 'measure', parcel: 2 }, { type: 'measure', parcel: 3 }));
    expect(state.step).toBe('measure');
    state = run(state, { type: 'measure', parcel: 1 }, next, next);
    expect(state.step).toBe('recap');
    expect(run(state, next, next, next).step).toBe('question');
  });

  it.each([2, 3] as const)('Parsel %i seçilince soru yeniden sorulur ve Parsel 1 ile ilerlenir', (parcel) => {
    let state = run(measuredAll(), next, next, next, next);
    expect(state.step).toBe('question');
    state = proceed(run(state, { type: 'answer', parcel }));
    expect(state.step).toBe('question');
    expect(state.shown).toBe(parcel);
    expect(run(state, { type: 'answer', parcel: 1 }).step).toBe('openValve');
  });

  it('Parsel 1 sulanır, yeniden ölçülür ve kapanışa gelir', () => {
    let state = proceed(run(measuredAll([1, 2, 3]), next, next, next, next));
    state = proceed(run(state, { type: 'answer', parcel: 1 }));
    state = run(state, { type: 'openValve' });
    expect(state).toMatchObject({ step: 'watering', valveOpen: true });
    expect(canContinue(state)).toBe(false);
    state = run(state, next, next);
    expect(state.step).toBe('closeValve');
    expect(state.moisture[1]).toBe(45);
    expect(state.readings[1]).toBe(45);
    state = run(state, { type: 'closeValve' });
    expect(state).toMatchObject({ step: 'closing', valveOpen: false });
    state = run(state, next, next);
    expect(state.step).toBe('done');
    expect(run(state, { type: 'reset' }).moisture[1]).toBe(15);
  });

  it('metinlerde "yanlış", puan veya rozet dili yoktur', () => {
    for (const { text } of Object.values(AGRICULTURAL_LINES)) {
      expect(text.toLocaleLowerCase('tr')).not.toMatch(/yanlış|puan|rozet|damga/);
    }
  });

  it('meslek listesinde sahne ve düğme metni bağlıdır', () => {
    expect(CAREER_LIST.find((career) => career.id === 'agricultural-engineer')).toMatchObject({
      sceneId: 'discovery_agricultural',
      buttonText: 'Deneme Bahçesine Git',
    });
  });
});

describe('toprak nemi sesleri', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    vi.stubGlobal('AudioContext', class {
      state = 'running';
      resume = async () => {};
      close = async () => {};
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Okuma süresini geçirir; kendiliğinden ilerleyen adımlar da ilerler. */
  async function waitFor(done: () => boolean) {
    for (let turn = 0; turn < 20 && !done(); turn += 1) {
      await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
    }
  }

  async function toCloseValve(speechEnabled: boolean) {
    const hook = renderHook(() => useAgriculturalEngineerVisit(true, speechEnabled));
    const visit = () => hook.result.current;
    act(() => visit().next());
    act(() => visit().next());
    for (const parcel of [1, 2, 3] as const) act(() => visit().measure(parcel));
    act(() => visit().next());
    await waitFor(() => visit().state.step === 'question');
    expect(visit().state.step).toBe('question');
    act(() => visit().answer(1));
    act(() => visit().next());
    act(() => visit().openValve());
    await waitFor(() => visit().state.step === 'closeValve');
    expect(visit().state.step).toBe('closeValve');
    act(() => visit().closeValve());
    return hook;
  }

  it('ölçümde tık ve bip, vanada vana ve su sesi çalar; çıkışta konuşma kesilir', async () => {
    const hook = await toCloseValve(true);
    // Üç ölçüm ve sulama sonrası otomatik ölçüm
    expect(playProbe).toHaveBeenCalledTimes(4);
    expect(playBeep).toHaveBeenCalledTimes(4);
    expect(playValve).toHaveBeenCalledTimes(2);
    expect(playWater).toHaveBeenCalledTimes(1);
    vi.mocked(stopSpeaking).mockClear();
    hook.unmount();
    expect(stopSpeaking).toHaveBeenCalled();
  });

  it('ses kapalıyken efekt çalmaz ama akış okuma süresiyle ilerler', async () => {
    await toCloseValve(false);
    for (const sound of [playProbe, playBeep, playValve, playWater]) expect(sound).not.toHaveBeenCalled();
  });

  it('ekranda konuşan adı yazar, vana yalnız sırası gelince düğmedir', () => {
    render(<AgriculturalEngineerExperience speechEnabled={false} suspended={false} onExit={() => {}} />);
    expect(screen.getByRole('status').textContent).toContain('Ziraat Mühendisi:');
    expect(screen.queryByRole('button', { name: /vana/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Devam' }));
    expect(screen.getByRole('status').textContent).toContain('Hasan Amca:');
    expect(screen.getByRole('button', { name: 'Parsel 1: ölç' })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Devam' }));
    fireEvent.click(screen.getByRole('button', { name: 'Parsel 1: ölç' }));
    expect(screen.getByRole('button', { name: 'Parsel 1: nem yüzde 15, Kuru' })).toBeTruthy();
  });
});
