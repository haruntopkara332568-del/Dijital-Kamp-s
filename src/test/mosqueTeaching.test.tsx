import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getMosqueActivity, getMosquePanelActivity, MOSQUE_STOPS } from '../data/mosque';
import {
  MOSQUE_COURTYARD_FINISH_LESSONS, MOSQUE_COURTYARD_LESSONS, MOSQUE_HALL_LESSONS, MOSQUE_LECTERN_CONTENT, MOSQUE_TEACHER,
  type MosqueStopLesson,
} from '../data/mosqueContent';
import { CevapKartlari, KisaSoru } from '../features/walkable/components/MosqueTeachingPanel';
import type { MosqueNarration } from '../features/walkable/useMosqueNarration';

const lessons: Readonly<Partial<Record<string, MosqueStopLesson>>> = {
  ...MOSQUE_COURTYARD_LESSONS, ...MOSQUE_HALL_LESSONS, ...MOSQUE_COURTYARD_FINISH_LESSONS,
};

function narrationProbe() {
  return {
    enabled: true, hasVoice: true, status: null,
    play: vi.fn<MosqueNarration['play']>(() => false),
    stop: vi.fn(), setQuiet: vi.fn(), toggle: vi.fn(), pauseStory: vi.fn(),
  } satisfies MosqueNarration;
}

describe('Cami öğretim içeriği', () => {
  it('11 durağın her birine en fazla üç etkinlik adımı, bir kısa soru ve bir tekrar bağlar', () => {
    const activityIds = MOSQUE_STOPS.map(({ id }) => getMosqueActivity(id) ?? getMosquePanelActivity(id));
    expect(new Set(activityIds)).toEqual(new Set(Object.keys(lessons)));
    for (const activity of activityIds) {
      const lesson = activity && lessons[activity];
      expect(lesson).toBeDefined();
      if (!lesson) throw new Error('Durak içeriği bulunamadı.');
      expect(lesson.opening.join(' ').trim()).not.toBe('');
      expect(lesson.steps.length).toBeGreaterThan(0);
      expect(lesson.steps.length).toBeLessThanOrEqual(3);
      expect(new Set(lesson.steps.map(({ id }) => id)).size).toBe(lesson.steps.length);
      expect(lesson.shortQuestion.kind).toBe('reflection');
      expect(lesson.shortQuestion.cards.length).toBeGreaterThan(0);
      expect(lesson.repeat.trim()).not.toBe('');
    }
  });

  it('hazır kartlardan tam üç seçim alır ve anlatım bittikten sonra ilerler', () => {
    const narration = narrationProbe();
    const onAccept = vi.fn();
    const question = MOSQUE_COURTYARD_FINISH_LESSONS.minaret.steps[2].question!;
    render(<CevapKartlari question={question} narration={narration} onAccept={onAccept} />);
    const panel = within(screen.getByRole('region', { name: question.prompt }));
    const [first, second, third, fourth] = question.cards.map(({ label }) => panel.getByRole('button', { name: label }));
    const submit = panel.getByRole('button', { name: MOSQUE_TEACHER.submitCards });
    expect(narration.play).toHaveBeenCalledWith([question.prompt], { owner: 'answer' });
    expect(submit).toBeDisabled();
    fireEvent.click(first);
    expect(narration.play).toHaveBeenLastCalledWith([question.cards[0].label, MOSQUE_TEACHER.response], {
      owner: 'answer', onDone: undefined,
    });
    fireEvent.click(second);
    fireEvent.click(third);
    expect(fourth).toBeDisabled();
    fireEvent.click(second);
    expect(submit).toBeDisabled();
    fireEvent.click(fourth);
    expect(second).toBeDisabled();
    expect(panel.queryByRole('textbox')).not.toBeInTheDocument();
    narration.play.mockReturnValueOnce(true);
    fireEvent.click(submit);
    expect(onAccept).not.toHaveBeenCalled();
    expect(narration.play).toHaveBeenLastCalledWith(
      [question.cards[0].label, question.cards[2].label, question.cards[3].label, MOSQUE_TEACHER.response],
      { owner: 'answer', onDone: onAccept },
    );
    act(() => narration.play.mock.lastCall?.[1].onDone?.());
    expect(onAccept).toHaveBeenCalledOnce();
  });

  it('hikâye kartı için yeniden dinleme sunar ve uygun kart seçilene kadar ilerlemez', () => {
    const narration = narrationProbe();
    const onAccept = vi.fn();
    const onReplayStory = vi.fn();
    render(<CevapKartlari question={MOSQUE_LECTERN_CONTENT.questions[0]} narration={narration}
      onAccept={onAccept} onReplayStory={onReplayStory} />);
    fireEvent.click(screen.getByRole('button', { name: 'Bir çoban ve koyunları' }));
    expect(onAccept).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: MOSQUE_TEACHER.replayStory }));
    expect(narration.stop).toHaveBeenCalledWith('answer');
    expect(onReplayStory).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Bir usta ve bir çırak' }));
    expect(onAccept).toHaveBeenCalledOnce();
  });

  it('kısa sorunun hazır cevabını kabul edip Birlikte Tekrar cümlesini gösterir ve okur', () => {
    const narration = narrationProbe();
    const onAnswer = vi.fn();
    const lesson = MOSQUE_HALL_LESSONS.compass;
    const { unmount } = render(<KisaSoru lesson={lesson} narration={narration} onAnswer={onAnswer} />);
    expect(screen.getByRole('heading', { name: lesson.shortQuestion.prompt })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: lesson.shortQuestion.cards[1].label }));
    expect(onAnswer).toHaveBeenCalledOnce();
    expect(screen.getByRole('heading', { name: MOSQUE_TEACHER.repeat })).toBeVisible();
    expect(screen.getByText(lesson.repeat)).toBeVisible();
    expect(narration.play).toHaveBeenLastCalledWith([lesson.repeat], { owner: 'panel' });
    unmount();
    expect(narration.stop).toHaveBeenLastCalledWith('panel');
  });
});
