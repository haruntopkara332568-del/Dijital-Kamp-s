import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { FIREFIGHTER_LINES } from '@/src/data/firefighterStationContent';
import { WalkableCampusView } from '@/src/features/walkable/WalkableCampusView';
import { createInitialStudentState, saveStudentState } from '@/src/services/storage';
import { prepareCourtyardInterior } from '@/src/features/walkable/engine/courtyardInteriorLoader';
import { withReadyWalkableImages } from './walkableFixtures';

type Spoken = { text: string; lang: string; onend: (() => void) | null };

function mockSpeech() {
  const spoken: Spoken[] = [];
  const synth = {
    getVoices: () => [{ lang: 'tr-TR', name: 'Türkçe', voiceURI: 'tr', localService: true }],
    speak: vi.fn((utterance: Spoken) => spoken.push(utterance)),
    cancel: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    onend = null;
    onerror = null;
    constructor(public text: string) {}
  });
  return { synth, spoken };
}

// Her çizim çağrısını ve gradyan nesnesini karşılayan sade canvas taklidi.
function mockCanvas() {
  const context: object = new Proxy({} as Record<string, unknown>, {
    get: (target, key: string) => target[key] ??= vi.fn(() => ({ width: 50, addColorStop: vi.fn(), a: 1, d: 1, e: 0, f: 0 })),
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as CanvasRenderingContext2D);
}

async function enterStation(speechEnabled = true) {
  // Çıkışta dönülen sınıf sahnesinin modülü hazır olmalı.
  await withReadyWalkableImages(() => prepareCourtyardInterior('discovery_classroom'));
  mockCanvas();
  const state = createInitialStudentState();
  state.speechEnabled = speechEnabled;
  saveStudentState(state);
  const view = render(
    <MemoryRouter initialEntries={['/']}>
      <CampusProviders>
        <WalkableCampusView initialScene="discovery_firefighter" />
      </CampusProviders>
    </MemoryRouter>,
  );
  await act(async () => {});
  return view;
}

const bubble = () => screen.getByTestId('firefighter-bubble');
const listenButton = () => screen.getByRole('button', { name: 'Ekip liderini dinle' });

// Sahne kurulumu tüm paket birlikte çalışırken varsayılan 5 saniyeyi aşabiliyor.
describe('İtfaiyeci Aşama 2: ekip lideri konuşması', { timeout: 20000 }, () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('replikler veriden gelir; ilk replik otomatik okunur ve düğme baştan veya sıradakine taşır', async () => {
    const { spoken } = mockSpeech();
    await enterStation();

    expect(FIREFIGHTER_LINES).toHaveLength(8);
    expect(FIREFIGHTER_LINES.map((line) => line.kaynakDogrulandi))
      .toEqual([true, true, true, true, true, true, false, true]);
    expect(bubble()).toHaveTextContent(FIREFIGHTER_LINES[0].text);
    expect(spoken.map((utterance) => [utterance.lang, utterance.text]))
      .toEqual([['tr-TR', FIREFIGHTER_LINES[0].text]]);

    // Okuma sürerken: baştan
    await act(async () => { fireEvent.click(listenButton()); });
    expect(spoken.at(-1)?.text).toBe(FIREFIGHTER_LINES[0].text);
    expect(spoken).toHaveLength(2);

    // Okuma bittikten sonra: sıradaki
    await act(async () => { spoken.at(-1)?.onend?.(); });
    await act(async () => { fireEvent.click(listenButton()); });
    expect(bubble()).toHaveTextContent(FIREFIGHTER_LINES[1].text);
    expect(spoken.at(-1)?.text).toBe(FIREFIGHTER_LINES[1].text);
  });

  it.each(['Gözlüğü Çıkar düğmesi', 'Esc', 'bileşenin sökülmesi'])('%s konuşmayı keser', async (exit) => {
    const { synth, spoken } = mockSpeech();
    const view = await enterStation();
    vi.useFakeTimers();
    expect(spoken).toHaveLength(1);
    synth.cancel.mockClear();

    await act(async () => {
      if (exit === 'Esc') fireEvent.keyDown(window, { key: 'Escape' });
      else if (exit === 'bileşenin sökülmesi') view.unmount();
      else fireEvent.click(screen.getByRole('button', { name: /Gözlüğü çıkar ve sınıfa dön/i }));
    });

    expect(synth.cancel).toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(30000); });
    expect(spoken).toHaveLength(1);
    expect(screen.queryByTestId('firefighter-bubble')).not.toBeInTheDocument();
  });

  it('ses kapalıyken balon görünür, konuşma başlamaz ve düğme sıradaki repliğe geçer', async () => {
    const { synth } = mockSpeech();
    await enterStation(false);

    expect(bubble()).toHaveTextContent(FIREFIGHTER_LINES[0].text);
    await act(async () => { fireEvent.click(listenButton()); });
    expect(bubble()).toHaveTextContent(FIREFIGHTER_LINES[1].text);
    expect(synth.speak).not.toHaveBeenCalled();
  });
});
