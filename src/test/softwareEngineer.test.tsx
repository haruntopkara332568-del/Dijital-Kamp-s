import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import {
  SOFTWARE_ENGINEER_LEVEL,
  SOFTWARE_ENGINEER_TEXT,
  type RobotCommand,
} from '@/src/data/softwareEngineerContent';
import { runRobotProgram } from '@/src/features/walkable/engine/robotProgram';
import { SoftwareEngineerExperience } from '@/src/features/walkable/components/SoftwareEngineerExperience';

function installSpeechMock() {
  const speak = vi.fn((utterance: { onend?: (() => void) | null }) => {
    utterance.onend?.();
  });
  const cancel = vi.fn();
  const getVoices = vi.fn(() => [{ lang: 'tr-TR', name: 'Mock Turkish' }]);

  class MockUtterance {
    text: string;
    lang = 'tr-TR';
    voice: unknown = null;
    rate = 1;
    pitch = 1;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speak,
      cancel,
      getVoices,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    },
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: MockUtterance,
  });

  return { speak, cancel };
}

describe('robotProgram pure simulation', () => {
  it('reaches goal with the 6-command shortest solution', () => {
    const solution: RobotCommand[] = [
      'forward',
      'turnRight',
      'forward',
      'turnLeft',
      'forward',
      'forward',
    ];

    const result = runRobotProgram(solution, SOFTWARE_ENGINEER_LEVEL);

    expect(result.stopReason).toBe('goal');
    expect(result.stoppedCommandIndex).toBeNull();
    expect(result.finalPosition).toEqual({ x: 2, y: 1 });
    expect(result.finalDirection).toBe('up');
    expect(result.path).toEqual([
      { x: 1, y: 4 },
      { x: 1, y: 3 },
      { x: 2, y: 3 },
      { x: 2, y: 2 },
      { x: 2, y: 1 },
    ]);
  });

  it('stops in front of the bench when moving straight forward', () => {
    const straight: RobotCommand[] = ['forward', 'forward', 'forward'];

    const result = runRobotProgram(straight, SOFTWARE_ENGINEER_LEVEL);

    expect(result.stopReason).toBe('bench');
    expect(result.stoppedCommandIndex).toBe(1);
    expect(result.finalPosition).toEqual({ x: 1, y: 3 });
    expect(result.path).toEqual([
      { x: 1, y: 4 },
      { x: 1, y: 3 },
    ]);
  });

  it('stops at the grid edge without leaving bounds', () => {
    const edgeSequence: RobotCommand[] = ['turnLeft', 'forward', 'forward'];

    const result = runRobotProgram(edgeSequence, SOFTWARE_ENGINEER_LEVEL);

    expect(result.stopReason).toBe('edge');
    expect(result.stoppedCommandIndex).toBe(2);
    expect(result.finalPosition).toEqual({ x: 0, y: 4 });
    expect(result.finalDirection).toBe('left');
  });

  it('reports end of sequence when commands finish before reaching the goal', () => {
    const shortSequence: RobotCommand[] = ['forward'];

    const result = runRobotProgram(shortSequence, SOFTWARE_ENGINEER_LEVEL);

    expect(result.stopReason).toBe('end');
    expect(result.stoppedCommandIndex).toBeNull();
    expect(result.finalPosition).toEqual({ x: 1, y: 3 });
  });

  it('accepts multiple valid solutions that avoid the bench', () => {
    const rightFirstSolution: RobotCommand[] = [
      'turnRight',
      'forward',
      'turnLeft',
      'forward',
      'forward',
      'forward',
    ];
    const leftDetourSolution: RobotCommand[] = [
      'forward',
      'turnLeft',
      'forward',
      'turnRight',
      'forward',
      'forward',
      'turnRight',
      'forward',
      'forward',
    ];

    const rightResult = runRobotProgram(rightFirstSolution, SOFTWARE_ENGINEER_LEVEL);
    const leftResult = runRobotProgram(leftDetourSolution, SOFTWARE_ENGINEER_LEVEL);

    expect(rightResult.stopReason).toBe('goal');
    expect(rightResult.finalPosition).toEqual(SOFTWARE_ENGINEER_LEVEL.goal);
    expect(
      rightResult.path.some(
        (pt) => pt.x === SOFTWARE_ENGINEER_LEVEL.bench.x && pt.y === SOFTWARE_ENGINEER_LEVEL.bench.y,
      ),
    ).toBe(false);

    expect(leftResult.stopReason).toBe('goal');
    expect(leftResult.finalPosition).toEqual(SOFTWARE_ENGINEER_LEVEL.goal);
    expect(
      leftResult.path.some(
        (pt) => pt.x === SOFTWARE_ENGINEER_LEVEL.bench.x && pt.y === SOFTWARE_ENGINEER_LEVEL.bench.y,
      ),
    ).toBe(false);
  });

  it('registers Yazılım Mühendisi at slot 9 (index 8) in CAREER_LIST', () => {
    expect(CAREER_LIST[8]).toMatchObject({
      id: 'software-developer',
      title: 'Yazılım Mühendisi',
      portrait: 8,
      sceneId: 'discovery_software_engineer',
    });
  });
});

describe('SoftwareEngineerExperience component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('speaks the opening line when speech is enabled and stays silent when disabled', async () => {
    const { speak } = installSpeechMock();
    // Kayıtlı ses dosyası açılamazsa cihazın Türkçe sesi denenir.
    vi.stubGlobal('Audio', class {
      playbackRate = 1;
      preservesPitch = true;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      play() { return Promise.reject(new Error('yok')); }
      pause() {}
    });

    const { unmount } = render(<SoftwareEngineerExperience speechEnabled />);
    // Mühendis önce kendini tanıtır, sonra görevi söyler.
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.openingLine)).toBeTruthy();
    const spokenTexts = speak.mock.calls.map(([utterance]) => (utterance as unknown as { text: string }).text);
    expect(spokenTexts[0]).toContain('ben yazılım mühendisiyim');
    expect(spokenTexts).toEqual([
      expect.stringContaining('Hoş geldin'),
      expect.stringContaining('Kitap kolisini'),
    ]);
    unmount();
    vi.unstubAllGlobals();
    speak.mockClear();
    render(<SoftwareEngineerExperience speechEnabled={false} />);
    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.openingLine)).toBeTruthy();
    expect(speak).not.toHaveBeenCalled();
  });

  it('adds commands, shows bench explanation and marked command on bench stop, then delivers box on valid route', () => {
    installSpeechMock();
    const { container } = render(<SoftwareEngineerExperience speechEnabled={false} />);

    const forwardBtn = screen.getByRole('button', { name: 'Bir kare ilerle' });
    const rightBtn = screen.getByRole('button', { name: 'Sağa dön' });
    const leftBtn = screen.getByRole('button', { name: 'Sola dön' });
    const runBtn = screen.getByRole('button', { name: 'Çalıştır' });

    // Düz ileri 3 kez ekle ve çalıştır -> bankta durmalı
    fireEvent.click(forwardBtn);
    fireEvent.click(forwardBtn);
    fireEvent.click(forwardBtn);
    fireEvent.click(runBtn);

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.outcomes.bench)).toBeTruthy();
    const stoppedSlot = screen.getByTestId('strip-slot-1');
    expect(stoppedSlot.getAttribute('data-stopped')).toBe('true');
    expect(stoppedSlot.textContent).toContain(SOFTWARE_ENGINEER_TEXT.stoppedBadgeLabel);
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe(
      SOFTWARE_ENGINEER_TEXT.liveAnnouncements.bench,
    );

    // Durulan komuta dokunup "Sağa dön" ile değiştir, sonra geçerli yolu tamamla
    fireEvent.click(stoppedSlot);
    const editor = screen.getByTestId('slot-editor');
    const replaceWithRight = editor.querySelectorAll('button')[2];
    fireEvent.click(replaceWithRight);

    // Şerit şu an: ileri, sağa, ileri -> sola, ileri, ileri ekle
    fireEvent.click(leftBtn);
    fireEvent.click(forwardBtn);
    fireEvent.click(forwardBtn);

    fireEvent.click(screen.getByRole('button', { name: 'Çalıştır' }));
    act(() => {
      vi.advanceTimersByTime(4500);
    });

    // Teslim mesajı, komut dizisi ve parlayan yol izi BİRLİKTE ekranda kalır
    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.outcomes.goal)).toBeTruthy();
    expect(screen.getByTestId('robot-path-trail')).toBeTruthy();
    expect(screen.getByTestId('command-strip')).toBeTruthy();
    expect(screen.getByTestId('strip-slot-5')).toBeTruthy();
    expect(container.querySelector('[aria-live="polite"]')?.textContent).toBe(
      SOFTWARE_ENGINEER_TEXT.liveAnnouncements.goal,
    );

    // Yasak ifadeler ekranda bulunmaz
    const bodyText = container.textContent ?? '';
    expect(bodyText).not.toMatch(/yanlış|çarptı|kaza|Hedef 0\/1|1\. Görev/i);

    // Yeniden dene sıfırlar
    fireEvent.click(screen.getByRole('button', { name: 'Yeniden dene' }));
    expect(screen.getByText(SOFTWARE_ENGINEER_TEXT.openingLine)).toBeTruthy();
    expect(screen.queryByTestId('strip-slot-0')).toBeNull();
    expect(rightBtn).toBeTruthy();
  });
});
