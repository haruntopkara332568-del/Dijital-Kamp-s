import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampusProviders } from '@/src/app/CampusProviders';
import { Grade3SmartBoardAdventureView } from '@/src/features/missions/Grade3SmartBoardAdventureView';
import { ENGLISH_VOICE_MISSING_NOTICE } from '@/src/features/missions/useBoardSpeech';
import { clearAllCampusData, createInitialStudentState, loadStudentState, saveStudentState } from '@/src/services/storage';

class FakeUtterance {
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  lang = '';
  rate = 1;
  pitch = 1;
  voice: { name: string; lang: string } | null = null;
  constructor(public text: string) {}
}

const english = { name: 'Test English', lang: 'en-US' };
let spoken: FakeUtterance[] = [];
let cancel = vi.fn();

function stubSpeech(voices: { name: string; lang: string }[] = [english]) {
  spoken = [];
  cancel = vi.fn();
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => voices,
    speak: (utterance: FakeUtterance) => spoken.push(utterance),
    cancel,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

const advance = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const answer = async (text: string) => {
  fireEvent.click(screen.getByRole('button', { name: `"${text}" seçeneğini yanıtla` }));
  await advance(0);
};
const end = async (utterance: FakeUtterance) => {
  await act(async () => { utterance.onend?.(); });
};
const heard = () => spoken.map((utterance) => utterance.text);
const listenButton = () => screen.getByRole('button', { name: /konuşmasını dinle$/ });
const leoHighlighted = () => listenButton().closest('.rounded-2xl')!.className.includes('ring-4');

/** 1. sahneyi doğru cevaplayıp 2. sahnenin başına gelir. */
async function reachSecondScene() {
  await advance(2200);
  await answer('Hello!');
  await advance(1500);
  await advance(3800);
}

async function finishAdventure() {
  await reachSecondScene();
  await advance(0);
  await answer('Good night!');
  for (const ms of [1200, 300, 1200, 3200]) await advance(ms);
}

const view = <Grade3SmartBoardAdventureView onExitToClassroom={() => {}} />;

describe('Akıllı tahta sesleri ve akışı', () => {
  beforeEach(async () => {
    await clearAllCampusData();
    vi.useFakeTimers();
    stubSpeech();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('1. ses kapalıyken hiçbir şey okunmaz, balon ve yazı kalır', async () => {
    saveStudentState({ ...createInitialStudentState(), selectedGrade: 3, speechEnabled: false });
    render(<CampusProviders>{view}</CampusProviders>);
    await advance(2700);

    expect(screen.getByText('"Hello!"', { selector: 'p' })).toBeInTheDocument();
    expect(listenButton()).toBeDisabled();
    await answer('Goodbye!');
    await answer('Hello!');
    expect(screen.getByText('🎒 Deniz (Sen):')).toBeInTheDocument();
    expect(spoken).toHaveLength(0);
  });

  it('2. İngilizce sesi seçip okur', async () => {
    render(view);
    await advance(2600);

    expect(heard()).toEqual(['Hello!']);
    expect(spoken[0].voice).toBe(english);
    expect(spoken[0].lang).toBe('en-US');
  });

  it('2. İngilizce ses yoksa uyarı gösterir, etkinlik sürer', async () => {
    stubSpeech([{ name: 'Türkçe', lang: 'tr-TR' }]);
    render(view);
    await advance(2600);

    expect(screen.getByRole('status')).toHaveTextContent(ENGLISH_VOICE_MISSING_NOTICE);
    expect(spoken).toHaveLength(0);
    await answer('Hello!');
    expect(screen.getByText('🎒 Deniz (Sen):')).toBeInTheDocument();
  });

  it('3. Leo’nun gecikmeli repliği öğrencinin okumasını kesmez, sırasını bekler', async () => {
    render(view);
    await reachSecondScene();
    spoken = [];
    cancel.mockClear();

    await advance(100);
    await answer('Good night!');
    await advance(700); // Leo'nun 600 ms'lik zamanlayıcısı bu arada çalışır

    expect(heard()).toEqual(['Good night!']);
    expect(spoken[0].pitch).toBe(1.15); // Deniz
    expect(cancel).not.toHaveBeenCalled();

    await end(spoken[0]);
    expect(heard()).toEqual(['Good night!', 'Good night!']);
    expect(spoken[1].pitch).toBe(1.1); // Leo
  });

  it('4. iptal edilen eski okuma yeni okumanın vurgusunu söndürmez', async () => {
    render(view);
    await advance(2200);
    const listen = listenButton();

    fireEvent.click(listen);
    await advance(0);
    const oldError = spoken[0].onerror;
    fireEvent.click(listen);
    await advance(0);
    await act(async () => { oldError?.(); });

    expect(spoken).toHaveLength(2);
    expect(leoHighlighted()).toBe(true);
    await end(spoken[1]);
    expect(leoHighlighted()).toBe(false);
  });

  it('5. tebrik ve Deniz’in balonu tam 1,5 sn kalır; eski ipucu zamanlayıcısı erken silmez', async () => {
    render(view);
    await advance(2200);
    await answer('Goodbye!');
    await advance(2000);
    await answer('Hello!');

    await advance(1499); // yanlış cevabın 2400 ms'lik zamanlayıcısı bu aralıkta dolardı
    expect(screen.getByText('🎒 Deniz (Sen):')).toBeInTheDocument();
    await advance(1);
    expect(screen.queryByText('🎒 Deniz (Sen):')).not.toBeInTheDocument();
  });

  it('5. ikinci sahnede de tebrik 1,5 sn görünür', async () => {
    render(view);
    await reachSecondScene();
    await advance(0);
    await answer('Good night!');

    await advance(1200);
    await advance(299);
    expect(screen.getByText('🎒 Deniz (Sen):')).toBeInTheDocument();
    await advance(1);
    expect(screen.queryByText('🎒 Deniz (Sen):')).not.toBeInTheDocument();
  });

  it('6 ve 7. bitişte yalnızca öğrenilen ifadeler dinlenir; kaydı olmayan öğrencinin tamamlaması yazılır', async () => {
    saveStudentState({ ...createInitialStudentState(), selectedGrade: 3 });
    render(<CampusProviders>{view}</CampusProviders>);
    await finishAdventure();

    expect(screen.queryByText('Good morning!')).not.toBeInTheDocument();
    expect(screen.queryByText('Goodbye!')).not.toBeInTheDocument();
    spoken = [];
    fireEvent.click(screen.getByRole('button', { name: 'Good night! ifadesini dinle' }));
    await advance(0);
    expect(heard()).toEqual(['Good night!']);
    expect(screen.getByRole('button', { name: 'Hello! ifadesini dinle' })).toBeInTheDocument();

    const records = Object.entries(loadStudentState().missionProgressByKey);
    expect(records).toHaveLength(1);
    expect(records[0][0]).toBe('kapilarin-anlattigi-hikaye::grade-3');
    expect(records[0][1]).toMatchObject({ completed: true, completedStages: [] });
  });
});
