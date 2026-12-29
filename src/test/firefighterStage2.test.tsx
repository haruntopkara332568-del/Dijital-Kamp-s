import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { FIREFIGHTER_DRILL, FIREFIGHTER_STAGE_NAMES, FIREFIGHTER_STATION, FIREFIGHTER_STEPS } from '@/src/data/firefighterStationContent';
import { FIREFIGHTER_ADVANCE_MS, FIREFIGHTER_AFTER_SPEECH_MS, firefighterSpeechTimeoutMs } from '@/src/features/walkable/useFirefighterVisit';
import { FEET_OFFSET, FIREFIGHTER_POINTS } from '@/src/data/interactionPoints';
import type { WalkableCanvasEngine } from '@/src/features/walkable/engine/WalkableCanvasEngine';
import { WalkableCampusView } from '@/src/features/walkable/WalkableCampusView';
import { CAREER_EXIT_TEXT } from '@/src/features/walkable/components/CareerExitConfirm';
import { createInitialStudentState, saveStudentState } from '@/src/services/storage';
import { prepareCourtyardInterior } from '@/src/features/walkable/engine/courtyardInteriorLoader';
import { withReadyWalkableImages } from './walkableFixtures';
import { prepareTurkishForSpeech } from '@/src/services/turkishSpeechText';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';

/** Ekip lideri cümle cümle okur (her cümlenin kayıtlı sesi önce denenir; testte kayıt açılmaz). */
const sentences = (text: string) => text.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean);
const first = (text: string) => sentences(text)[0];

type Spoken = { text: string; lang: string; voice?: { name: string }; onend: (() => void) | null };

function mockSpeech(voices: { lang: string; name: string; voiceURI: string; localService: boolean }[] = [
  { lang: 'tr-TR', name: 'Türkçe', voiceURI: 'tr', localService: true },
]) {
  const spoken: Spoken[] = [];
  const synth = {
    getVoices: () => voices,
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
const drillStep = () => screen.getByTestId('firefighter-drill').dataset.step;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

/** Öğrenciyi toplanma alanının halkasına koyar ve çıkan düğmeye basar. */
async function arriveAtAssembly() {
  const engine = (window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }).__WALKABLE_ENGINE__!;
  await act(async () => {
    engine.setPosition({ x: FIREFIGHTER_POINTS.assembly.x, y: FIREFIGHTER_POINTS.assembly.y - FEET_OFFSET });
    (engine as unknown as { update: (delta: number) => void }).update(0.05);
  });
  await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: new RegExp(FIREFIGHTER_STATION.assemblyPrompt) })[0]); });
}

async function advance() {
  await act(async () => { await vi.advanceTimersByTimeAsync(FIREFIGHTER_ADVANCE_MS + 10); });
}

// Sahne kurulumu tüm paket birlikte çalışırken varsayılan 5 saniyeyi aşabiliyor.
describe('İtfaiyeci yangın tatbikatı: öğrenci dinlemek yerine iş yapar', { timeout: 20000 }, () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('tanışma sözü otomatik okunur; Yeniden dinle aynı sözü baştan okur', async () => {
    const { spoken } = mockSpeech();
    await enterStation();

    expect(drillStep()).toBe('intro');
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.intro.text);
    expect(spoken.map((utterance) => [utterance.lang, utterance.text]))
      .toEqual([['tr-TR', first(FIREFIGHTER_DRILL.intro.text)]]);

    await act(async () => { fireEvent.click(button('Yeniden dinle')); });
    expect(spoken.at(-1)?.text).toBe(first(FIREFIGHTER_DRILL.intro.text));
    expect(spoken).toHaveLength(2);
  });

  it('akıllı tahta: Türkçe ses yoksa ekip lideri kayıtlı sesten konuşur ve kaynak notu görünür', async () => {
    const { spoken } = mockSpeech([{ lang: 'en-US', name: 'English', voiceURI: 'en', localService: true }]);
    const played: string[] = [];
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public src: string) {}
      play() { played.push(this.src); return Promise.resolve(); } // bitmez: kaynak notu görünür kalır
      pause() {}
    });
    await enterStation();
    await act(async () => {});
    expect(played).toEqual([recordedVoiceSrc(first(FIREFIGHTER_DRILL.intro.text))]);
    expect(screen.getByText('Ses: elevenlabs.io')).toBeInTheDocument();
    expect(spoken).toEqual([]);
  });

  it('ekip lideri kadın sesiyle konuşur; erkek ses öne çıksa da seçilmez', async () => {
    const tr = (name: string) => ({ lang: 'tr-TR', name, voiceURI: name, localService: true });
    const { spoken } = mockSpeech([tr('Microsoft Tolga'), tr('Microsoft Emel Online (Natural)')]);
    await enterStation();
    expect(spoken.map((utterance) => utterance.text)).toEqual([first(FIREFIGHTER_DRILL.intro.text)]);
    expect(spoken[0].voice?.name).toBe('Microsoft Emel Online (Natural)');
  });

  it('yalnız erkek Türkçe ses varsa ekip lideri konuşmaz, balon yazıyla devam eder', async () => {
    const { spoken } = mockSpeech([{ lang: 'tr-TR', name: 'Microsoft Tolga', voiceURI: 'tolga', localService: true }]);
    await enterStation();
    expect(spoken).toHaveLength(0);
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.intro.text);
  });

  it('tatbikat en fazla üç ana adımdır', () => {
    const names = FIREFIGHTER_STEPS.filter((step) => step !== 'intro' && step !== 'done').map((step) => FIREFIGHTER_STAGE_NAMES[step]);
    expect([...new Set(names)]).toEqual(['Alarm ver', 'Güvenle çık', "112'yi ara"]);
  });

  it('112 güvenli çıkıştan ve toplanma alanından sonra gelir; kapanış sözü de bu sırayı söyler', () => {
    const at = (step: (typeof FIREFIGHTER_STEPS)[number]) => FIREFIGHTER_STEPS.indexOf(step);
    expect(at('alarm')).toBeLessThan(at('exit'));
    expect(at('exit')).toBeLessThan(at('walk'));
    expect(at('walk')).toBeLessThan(at('call'));
    expect(at('call')).toBeLessThan(at('report'));
    const closing = FIREFIGHTER_DRILL.done.text;
    expect(closing.indexOf('güvenle çıktın')).toBeLessThan(closing.indexOf("112'yi aradın"));
  });

  it('alarm, güvenli çıkış, toplanma alanı, 112 ve görevliye cevap adımları sırayla tamamlanır', async () => {
    mockSpeech();
    await enterStation(false);
    vi.useFakeTimers();

    await act(async () => { fireEvent.click(button(FIREFIGHTER_DRILL.intro.action)); });
    expect(drillStep()).toBe('alarm');
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.alarm.text);

    await act(async () => { fireEvent.click(screen.getByTestId('firefighter-alarm-button')); });
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.alarm.success);
    expect(screen.getByTestId('firefighter-alarm-on')).toBeInTheDocument();
    await advance();
    expect(drillStep()).toBe('exit');

    const lowExit = FIREFIGHTER_DRILL.exit.choices.find((choice) => choice.correct)!;
    const elevator = FIREFIGHTER_DRILL.exit.choices.find((choice) => choice.label === 'Asansöre binerim')!;
    await act(async () => { fireEvent.click(button(elevator.label)); });
    expect(bubble()).toHaveTextContent(elevator.feedback);
    await act(async () => { fireEvent.click(button(lowExit.label)); });
    await advance();
    expect(drillStep()).toBe('walk');
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.walk.text);
    expect(screen.queryByRole('button', { name: 'Ara' })).not.toBeInTheDocument();

    // Toplanma alanına varınca 112 aranır; alarm hâlâ çalar.
    await arriveAtAssembly();
    expect(drillStep()).toBe('call');
    expect(screen.getByTestId('firefighter-safe-place')).toHaveTextContent(FIREFIGHTER_DRILL.call.safePlace);
    expect(screen.getByTestId('firefighter-alarm-on')).toBeInTheDocument();

    // Yanlış numara: ipucu gelir, ekran temizlenir.
    for (const digit of ['1', '1', '0']) await act(async () => { fireEvent.click(button(digit)); });
    expect(screen.getByTestId('firefighter-dial-display')).toHaveTextContent('110');
    await act(async () => { fireEvent.click(button('Ara')); });
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.call.hint);
    expect(screen.getByTestId('firefighter-dial-display')).not.toHaveTextContent('110');

    for (const digit of ['1', '1', '2']) await act(async () => { fireEvent.click(button(digit)); });
    await act(async () => { fireEvent.click(button('Ara')); });
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.call.success);
    await advance();
    expect(drillStep()).toBe('report');

    const [rightReport, wrongReport] = FIREFIGHTER_DRILL.report.choices;
    await act(async () => { fireEvent.click(button(wrongReport.label)); });
    expect(bubble()).toHaveTextContent(wrongReport.feedback);
    expect(button(wrongReport.label)).toBeDisabled();
    await act(async () => { fireEvent.click(button(rightReport.label)); });
    await advance();
    expect(drillStep()).toBe('done');
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.done.text);
    expect(screen.queryByTestId('firefighter-alarm-on')).not.toBeInTheDocument();
  });

  it.each(['Gözlüğü Çıkar düğmesi', 'Esc', 'bileşenin sökülmesi'])('%s konuşmayı keser', async (exit) => {
    const { synth, spoken } = mockSpeech();
    const view = await enterStation();
    vi.useFakeTimers();
    expect(spoken).toHaveLength(1);
    synth.cancel.mockClear();

    if (exit === 'Esc') {
      // Esc önce "çıkmak istiyor musun?" diye sorar; onaylanınca çıkılır.
      await act(async () => { fireEvent.keyDown(window, { key: 'Escape' }); });
      expect(screen.getByRole('alertdialog')).toHaveTextContent(CAREER_EXIT_TEXT.question);
    }
    await act(async () => {
      if (exit === 'Esc') fireEvent.click(screen.getByRole('button', { name: CAREER_EXIT_TEXT.leave }));
      else if (exit === 'bileşenin sökülmesi') view.unmount();
      else fireEvent.click(screen.getByRole('button', { name: /Gözlüğü çıkar ve sınıfa dön/i }));
    });

    expect(synth.cancel).toHaveBeenCalled();
    await act(async () => { await vi.advanceTimersByTimeAsync(30000); });
    expect(spoken).toHaveLength(1);
    expect(screen.queryByTestId('firefighter-bubble')).not.toBeInTheDocument();
  });

  it('başarı sözü sonuna kadar okunur; sıradaki adım söz bitmeden gelmez', async () => {
    const { synth, spoken } = mockSpeech();
    await enterStation();
    vi.useFakeTimers();

    await act(async () => { fireEvent.click(button(FIREFIGHTER_DRILL.intro.action)); });
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    await act(async () => { fireEvent.click(screen.getByTestId('firefighter-alarm-button')); });
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    const success = spoken.at(-1)!;
    const [praise, rest] = sentences(FIREFIGHTER_DRILL.alarm.success);
    expect(success.text).toBe(prepareTurkishForSpeech(praise));
    synth.cancel.mockClear();

    // Söz uzun sürse de (ör. 5 sn) kesilmez ve adım değişmez.
    await act(async () => { await vi.advanceTimersByTimeAsync(5000); });
    expect(drillStep()).toBe('alarm');
    expect(synth.cancel).not.toHaveBeenCalled();

    // Sözün her cümlesi okunur; söz bitince kısa bir aradan sonra sıradaki adım gelir.
    await act(async () => { success.onend?.(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(10); });
    expect(spoken.at(-1)?.text).toBe(prepareTurkishForSpeech(rest));
    expect(drillStep()).toBe('alarm');
    await act(async () => { spoken.at(-1)?.onend?.(); });
    await act(async () => { await vi.advanceTimersByTimeAsync(FIREFIGHTER_AFTER_SPEECH_MS + 10); });
    expect(drillStep()).toBe('exit');
    expect(spoken.at(-1)?.text).toBe(prepareTurkishForSpeech(first(FIREFIGHTER_DRILL.exit.text)));
  });

  it('okuma süresi sınırı uzun ve sayılı sözlere yetecek kadar geniştir', () => {
    // "112" okunuşta "yüz on iki" olur; yavaş konuşmada (0,8) da kesilmemeli.
    for (const text of [FIREFIGHTER_DRILL.call.hint, FIREFIGHTER_DRILL.call.success, FIREFIGHTER_DRILL.done.text]) {
      expect(firefighterSpeechTimeoutMs(text)).toBeGreaterThanOrEqual(6000);
      expect(firefighterSpeechTimeoutMs(text)).toBeGreaterThan(text.length * 150);
    }
  });

  it('ses başarı sözü okunurken kapatılırsa tatbikat yine de ilerler', async () => {
    const { spoken } = mockSpeech();
    await enterStation();
    vi.useFakeTimers();
    await act(async () => { fireEvent.click(button(FIREFIGHTER_DRILL.intro.action)); });
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    await act(async () => { fireEvent.click(screen.getByTestId('firefighter-alarm-button')); });
    await act(async () => { await vi.advanceTimersByTimeAsync(50); });
    expect(spoken.at(-1)?.text).toBe(prepareTurkishForSpeech(first(FIREFIGHTER_DRILL.alarm.success)));
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: /sesli anlatımı kapat/i })[0]); });
    await advance();
    expect(drillStep()).toBe('exit');
  });

  it('ses kapalıyken balon görünür, konuşma başlamaz ve adımlar düğmeyle ilerler', async () => {
    const { synth } = mockSpeech();
    await enterStation(false);

    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.intro.text);
    await act(async () => { fireEvent.click(button(FIREFIGHTER_DRILL.intro.action)); });
    expect(bubble()).toHaveTextContent(FIREFIGHTER_DRILL.alarm.text);
    expect(synth.speak).not.toHaveBeenCalled();
  });
});
