import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  AGRICULTURAL_GARDEN,
  AGRICULTURAL_GUIDE,
  AGRICULTURAL_LINES,
  agriculturalSceneBase,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import { FEET_OFFSET, ringContains } from '@/src/data/interactionPoints';
import { agriculturalReducer, agriculturalZones, canContinue, createVisit, readingText, zoneFor, type AgriculturalAction, type AgriculturalState, engineerHoldsMeter } from '@/src/features/walkable/agriculturalFlow';
import { createGuide, guideGoal, guideTarget, isFree, stepGuide, type GuideGoal } from '@/src/features/walkable/agriculturalGuide';
import { playBeep, playProbe, playValve, playWater } from '@/src/features/walkable/agriculturalSounds';
import { AgriculturalGardenOverlay } from '@/src/features/walkable/components/AgriculturalGardenOverlay';
import { findPath } from '@/src/features/walkable/engine/pathfinding';
import type { Position } from '@/src/features/walkable/types';
import { useAgriculturalEngineerVisit } from '@/src/features/walkable/useAgriculturalEngineerVisit';
import { isKnownMaleTurkishVoice, pickTurkishFemaleVoice, stopSpeaking } from '@/src/services/speech';

vi.mock('@/src/features/walkable/agriculturalSounds', () => ({
  playProbe: vi.fn(),
  playBeep: vi.fn(),
  playValve: vi.fn(),
  playWater: vi.fn(() => vi.fn()),
}));

vi.mock('@/src/services/speech', async (original) => ({
  ...(await original<typeof import('@/src/services/speech')>()),
  getSpeechVoices: vi.fn(async () => ({})),
  stopSpeaking: vi.fn(),
}));

const run = (state: AgriculturalState, ...actions: AgriculturalAction[]) => actions.reduce(agriculturalReducer, state);
const next: AgriculturalAction = { type: 'next' };
const measure = (parcel: ParcelId): AgriculturalAction => ({ type: 'measure', parcel });

function proceed(state: AgriculturalState) {
  let current = state;
  while (canContinue(current)) current = agriculturalReducer(current, next);
  return current;
}

/** Açılışı geçip üç parseli ölçer ve soruya gelir. */
const toQuestion = () => proceed(run(run(createVisit(), next, next), measure(3), measure(1), measure(2)));

const zoneIds = (state: AgriculturalState) => agriculturalZones(state, {
  measure: vi.fn(), openValve: vi.fn(), closeValve: vi.fn(), valveInfo: vi.fn(), exit: vi.fn(),
}).map(({ id }) => id);

describe('toprak nemi akışı', () => {
  it('örnek parsel değerleri üç bölgeye düşer', () => {
    expect([zoneFor(15), zoneFor(45), zoneFor(80)]).toEqual(['dry', 'ok', 'wet']);
    expect(readingText(1, 15)).toBe('Parsel 1: nem yüzde 15, Kuru');
  });

  it('açılış bitmeden ölçüm noktası ve ölçüm yoktur', () => {
    expect(zoneIds(createVisit())).toEqual(['agri-exit']);
    expect(run(createVisit(), measure(1)).readings).toEqual({});
  });

  it('iki ölçümde soru açılmaz, üç ölçümden sonra tekrar ve soru gelir', () => {
    let state = proceed(run(run(createVisit(), next, next), measure(2), measure(3)));
    expect(state.step).toBe('measure');
    state = run(state, measure(1), next);
    expect(state.step).toBe('recap');
    expect(run(state, next, next, next).step).toBe('question');
  });

  it.each([2, 3] as const)('Parsel %i seçilince soru yeniden sorulur ve Parsel 1 ile ilerlenir', (parcel) => {
    let state = toQuestion();
    expect(state.step).toBe('question');
    state = proceed(run(state, { type: 'answer', parcel }));
    expect(state).toMatchObject({ step: 'question', shown: parcel });
    expect(run(state, { type: 'answer', parcel: 1 }).step).toBe('goValve');
  });

  it('Parsel 1 sulanır, dikili ölçer güncellenir ve kapanışa gelir', () => {
    let state = proceed(run(toQuestion(), { type: 'answer', parcel: 1 }));
    expect(zoneIds(state)).toContain('agri-valve-1');
    state = run(state, { type: 'openValve' });
    expect(state).toMatchObject({ step: 'watering', valveOpen: true });
    expect(canContinue(state)).toBe(false);
    state = run(state, next);
    expect(state).toMatchObject({ step: 'closeValve', readings: { 1: 45, 2: 45, 3: 80 } });
    state = run(state, { type: 'closeValve' }, next);
    expect(state).toMatchObject({ step: 'done', valveOpen: false });
    expect(run(state, { type: 'reset' }).readings).toEqual({});
  });

  it('her ölçülen parselde ölçer dikili kalır ve yeniden ölçülmez', () => {
    const measured = run(run(createVisit(), next, next), measure(2));
    expect(zoneIds(measured)).not.toContain('agri-measure-2');
    expect(run(measured, measure(2))).toBe(measured);
    expect(Object.keys(proceed(toQuestion()).readings)).toEqual(['1', '2', '3']);
  });

  it('diğer vanalar yalnız bilgi verir ve akışı ilerletmez', () => {
    const state = run(createVisit(), next, next);
    const info = run(state, { type: 'valveInfo' });
    expect(info).toMatchObject({ step: 'measure', aside: true, index: state.index });
    expect(run(info, { type: 'endAside' })).toMatchObject({ aside: false, step: 'measure' });
  });

  it('metinlerde çiftçi karakteri ve "yanlış", puan, rozet dili yoktur', () => {
    for (const { text } of Object.values(AGRICULTURAL_LINES)) {
      expect(text).not.toMatch(/Hasan|yanlış|puan|rozet|damga/i);
    }
    const files = Object.values(AGRICULTURAL_LINES).map(({ file }) => file);
    expect(new Set(files).size).toBe(files.length);
  });

  it('meslek listesinde sahne ve düğme metni bağlıdır', () => {
    expect(CAREER_LIST.find((career) => career.id === 'agricultural-engineer')).toMatchObject({
      sceneId: 'discovery_agricultural',
      buttonText: 'Deneme Bahçesine Git',
    });
  });
});

describe('bahçe ve mühendisin yürüyüşü', () => {
  const config = { ...agriculturalSceneBase, interactiveZones: [] };
  const rings = [
    AGRICULTURAL_GARDEN.exit,
    ...Object.values(AGRICULTURAL_GARDEN.parcels).flatMap(({ measure: a, valve }) => [a, valve]),
  ];
  const stand = (ring: Position) => ({ x: ring.x, y: ring.y - FEET_OFFSET });

  it('her etkileşim noktasına başlangıçtan yürünür ve halkalar çakışmaz', () => {
    for (const ring of rings) {
      expect(isFree(stand(ring))).toBe(true);
      expect(findPath(AGRICULTURAL_GARDEN.playerSpawn, stand(ring), config)).not.toBeNull();
      expect(rings.filter((other) => ringContains(other, stand(ring)))).toEqual([ring]);
    }
  });

  it('bekleme noktaları ve başlangıçlar yürünebilir alandadır', () => {
    for (const point of [...Object.values(AGRICULTURAL_GARDEN.guideSpots), AGRICULTURAL_GARDEN.engineerSpawn, AGRICULTURAL_GARDEN.playerSpawn]) {
      expect(isFree(point)).toBe(true);
    }
  });

  it('mühendis hiçbir karede engele girmez ve öğrenciden uzak durur', () => {
    const players = [AGRICULTURAL_GARDEN.playerSpawn, ...rings.map(stand)];
    const goals: GuideGoal[] = ['student', 'wait1', 'wait3', 'valve', 'talk', 'wait2', 'student'];
    for (const player of players) {
      const guide = createGuide();
      for (const goal of goals) {
        const startGap = Math.hypot(guide.x - player.x, guide.y - player.y);
        for (let frame = 0; frame < 900; frame += 1) {
          stepGuide(guide, goal, player, 1 / 60, AGRICULTURAL_GUIDE.speed);
          expect(isFree(guide)).toBe(true);
          expect(Math.hypot(guide.x - player.x, guide.y - player.y))
            .toBeGreaterThanOrEqual(Math.min(startGap, AGRICULTURAL_GUIDE.clearance) - 0.01);
        }
        expect(guide.state).toBe('idle');
        const target = guideTarget(goal, player);
        expect(Math.hypot(guide.x - target.x, guide.y - target.y)).toBeLessThan(2);
      }
    }
  });

  it('öğrenci ölçüm noktasına yaklaşınca o parselin yanına, adımlara göre ilgili noktaya gider', () => {
    expect(guideGoal('intro', AGRICULTURAL_GARDEN.playerSpawn, null)).toBe('student');
    expect(guideGoal('measure', stand(AGRICULTURAL_GARDEN.parcels[3].measure), 'student')).toBe('wait3');
    expect(guideGoal('question', AGRICULTURAL_GARDEN.playerSpawn, 'wait3')).toBe('talk');
    expect(guideGoal('goValve', AGRICULTURAL_GARDEN.playerSpawn, 'talk')).toBe('valve');
    expect(guideGoal('done', AGRICULTURAL_GARDEN.playerSpawn, 'valve')).toBe('student');
  });
});

describe('eldeki ölçer', () => {
  it('mühendis açılışta elinde tutar, ilk ölçümden sonra bırakır, sıfırlanınca yeniden alır', () => {
    expect(engineerHoldsMeter(createVisit())).toBe(true);
    const ready = run(createVisit(), next, next, next);
    expect(engineerHoldsMeter(ready)).toBe(true);
    const measured = run(ready, { type: 'measure', parcel: 2 });
    expect(engineerHoldsMeter(measured)).toBe(false);
    expect(engineerHoldsMeter(run(measured, { type: 'reset' }))).toBe(true);
  });
});

describe('ses', () => {
  const fetchMock = vi.fn(async () => ({ ok: false }) as Response);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    vi.stubGlobal('fetch', fetchMock);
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

  async function waitFor(done: () => boolean) {
    for (let turn = 0; turn < 20 && !done(); turn += 1) {
      await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
    }
    expect(done()).toBe(true);
  }

  async function playThrough(speechEnabled: boolean) {
    const hook = renderHook(() => useAgriculturalEngineerVisit(true, speechEnabled));
    const visit = () => hook.result.current;
    await waitFor(() => visit().state.step === 'measure');
    for (const parcel of [1, 2, 3] as const) act(() => visit().measure(parcel));
    await act(async () => { await vi.advanceTimersByTimeAsync(600); });
    await waitFor(() => visit().state.step === 'question');
    act(() => visit().answer(1));
    act(() => visit().openValve());
    await waitFor(() => visit().state.step === 'closeValve');
    act(() => visit().closeValve());
    await waitFor(() => visit().state.step === 'done');
    return hook;
  }

  it('batırmada tık ve bip, vanada vana ve su sesi çalar; ses dosyası mp3 olarak yüklenir', async () => {
    const hook = await playThrough(true);
    expect(playProbe).toHaveBeenCalledTimes(3);
    // Üç ölçüm ve sulamadan sonraki yeni değer
    expect(playBeep).toHaveBeenCalledTimes(4);
    expect(playValve).toHaveBeenCalledTimes(2);
    expect(playWater).toHaveBeenCalledTimes(1);
    const urls = (fetchMock.mock.calls as unknown as [string][]).map(([url]) => url);
    expect(urls).toContain('/assets/walkable/ziraat-voice/acilis-1.mp3');
    expect(urls.some((url) => url.endsWith('.wav'))).toBe(false);
    vi.mocked(stopSpeaking).mockClear();
    act(() => hook.result.current.cancel());
    expect(stopSpeaking).toHaveBeenCalled();
  });

  it('ses kapalıyken ses yüklenmez ve çalmaz, akış okuma süresiyle ilerler', async () => {
    await playThrough(false);
    for (const sound of [playProbe, playBeep, playValve, playWater]) expect(sound).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('Türkçe seslerden kadın sesini öne alır', () => {
    const voice = (name: string, lang = 'tr-TR') => ({ name, lang }) as SpeechSynthesisVoice;
    const pick = (...voices: SpeechSynthesisVoice[]) => pickTurkishFemaleVoice(voices)?.name;
    expect(pick(voice('Microsoft Ahmet Online (Natural)'), voice('Microsoft Emel Online (Natural)'))).toContain('Emel');
    expect(pick(voice('Microsoft Tolga'), voice('Google Türkçe'))).toBe('Google Türkçe');
    expect(pick(voice('Turkish Male'), voice('Turkish Female'))).toBe('Turkish Female');
    expect(pick(voice('Turkish Male Natural'), voice('Turkish'))).toBe('Turkish');
    expect(pick(voice('Google US English', 'en-US'))).toBeUndefined();
    // Yalnız erkek ses varsa ziraat mühendisi sesi kullanmaz, yazıyla devam eder.
    const onlyMale = pickTurkishFemaleVoice([voice('Microsoft Tolga')]);
    expect(onlyMale && isKnownMaleTurkishVoice(onlyMale)).toBe(true);
    expect(isKnownMaleTurkishVoice(voice('Microsoft Emel Online (Natural)'))).toBe(false);
  });
});

describe('bahçe kaplaması', () => {
  it('konuşan adını yazar ve yaklaşılan noktanın düğmesini gösterir', () => {
    const onInteract = vi.fn();
    const state = run(createVisit(), next, next);
    const visit = {
      state, line: AGRICULTURAL_LINES.intro3, next: vi.fn(), replay: vi.fn(), answer: vi.fn(),
    } as unknown as ReturnType<typeof useAgriculturalEngineerVisit>;
    const zone = agriculturalZones(state, {
      measure: vi.fn(), openValve: vi.fn(), closeValve: vi.fn(), valveInfo: vi.fn(), exit: vi.fn(),
    }).find(({ id }) => id === 'agri-measure-1')!;
    render(<AgriculturalGardenOverlay visit={visit} layerRef={null} activeZone={zone} onInteract={onInteract} onRetry={vi.fn()} onExit={vi.fn()} />);
    expect(screen.getByRole('status').textContent).toContain('Ziraat Mühendisi: Bir parselin yanına git');
    expect(screen.getByText('Parsel 1 ölçüm noktası')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ölç [E]' }));
    expect(onInteract).toHaveBeenCalled();
  });
});
