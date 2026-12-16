import { useEffect, useId, useLayoutEffect, useState, type Ref } from 'react';
import { MOSQUE_ACTIVITY_TEXT, MOSQUE_NARRATION_TEXT } from '@/src/data/mosque';
import { MOSQUE_TEACHER, type MosqueQuestion, type MosqueStopLesson } from '@/src/data/mosqueContent';
import type { MosqueNarration, MosqueNarrationOwner } from '../useMosqueNarration';

export const mosquePanelButton = 'min-h-12 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)] disabled:opacity-50';

export function MosqueDomeIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 20h18M5 20v-6h14v6M5 14C5 9 8 8 12 4c4 4 7 5 7 10M12 2v2" />
    </svg>
  );
}

export function MosqueMinaretIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v2M10 7l2-3 2 3M10 7h4v4h-4zM9 11h6M10 11v10M14 11v10M8 21h8" />
    </svg>
  );
}

export function MosqueTeachingHeader({ title, titleId, titleRef, onClose, onListen, listenDisabled, narration, owners }: {
  title: string;
  titleId: string;
  titleRef?: Ref<HTMLHeadingElement>;
  onClose: () => void;
  onListen?: () => void;
  listenDisabled?: boolean;
  narration?: MosqueNarration;
  owners: readonly MosqueNarrationOwner[];
}) {
  const reading = narration?.status;
  const sentence = reading && owners.includes(reading.owner) ? reading.sentence : undefined;

  return (
    <header className="mb-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--seljuk-teal)]">
          <MosqueDomeIcon className="h-5 w-5" />
          {MOSQUE_TEACHER.speaker}
        </p>
        <div className="flex gap-2">
          {onListen && narration?.enabled && narration.hasVoice && (
            <button type="button" className={mosquePanelButton} disabled={listenDisabled} onClick={onListen}>{MOSQUE_NARRATION_TEXT.listen}</button>
          )}
          {narration?.hasVoice && (
            <button type="button" className={mosquePanelButton} aria-pressed={!narration.enabled} onClick={narration.toggle}>
              {narration.enabled ? MOSQUE_NARRATION_TEXT.mute : MOSQUE_NARRATION_TEXT.unmute}
            </button>
          )}
          <button type="button" className={mosquePanelButton} onClick={onClose}>{MOSQUE_ACTIVITY_TEXT.close}</button>
        </div>
      </div>
      <h2 id={titleId} ref={titleRef} tabIndex={-1} className="text-base font-bold">{title}</h2>
      {sentence && (
        <p className="break-words rounded-lg border-l-4 border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] px-3 py-2 font-semibold">
          {sentence}
        </p>
      )}
    </header>
  );
}

export function CevapKartlari({ question, narration, onAccept, onReplayStory, readQuestion = true }: {
  question: MosqueQuestion;
  narration?: MosqueNarration;
  onAccept?: () => void;
  onReplayStory?: () => void;
  readQuestion?: boolean;
}) {
  const id = useId();
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [response, setResponse] = useState<'accepted' | 'replay' | null>(null);
  const selectionCount = question.kind === 'reflection' ? question.selectionCount ?? 1 : 1;
  const { play, stop } = narration ?? {};

  useEffect(() => {
    if (readQuestion) play?.([question.prompt], { owner: 'answer' });
  }, [play, question.prompt, readQuestion]);

  useLayoutEffect(() => () => stop?.('answer'), [stop]);

  function choose(card: MosqueQuestion['cards'][number]) {
    if (selectionCount > 1 && selected.includes(card.id)) {
      setSelected(selected.filter((value) => value !== card.id));
      return;
    }
    setSelected(selectionCount > 1 ? [...selected, card.id] : [card.id]);
    const retry = question.kind === 'story' && card.id !== question.answerId;
    const reply = retry ? MOSQUE_TEACHER.replayStory : MOSQUE_TEACHER.response;
    const accept = retry || selectionCount > 1 ? undefined : onAccept;
    setResponse(retry ? 'replay' : 'accepted');
    if (!play?.([card.label, reply], { owner: 'answer', onDone: accept })) accept?.();
  }

  return (
    <section aria-labelledby={id} className="space-y-2">
      <h3 id={id} className="font-semibold">{question.prompt}</h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {question.cards.map((card) => {
          const chosen = selected.includes(card.id);
          return (
            <button
              key={card.id} type="button" aria-pressed={chosen}
              className={mosquePanelButton + ' text-left aria-pressed:bg-[var(--seljuk-teal-soft)] aria-pressed:ring-2 aria-pressed:ring-[var(--seljuk-teal)]'}
              disabled={!chosen && selectionCount > 1 && selected.length >= selectionCount}
              onClick={() => choose(card)}
            >{card.label}</button>
          );
        })}
      </div>
      {response === 'accepted' && <p role="status">{MOSQUE_TEACHER.response}</p>}
      {response === 'replay' && (
        <button type="button" className={mosquePanelButton} onClick={() => {
          setResponse(null);
          setSelected([]);
          if (onReplayStory) {
            stop?.('answer');
            onReplayStory();
          } else {
            play?.([question.prompt], { owner: 'answer' });
          }
        }}>{MOSQUE_TEACHER.replayStory}</button>
      )}
      {selectionCount > 1 && (
        <button type="button" className={mosquePanelButton} disabled={selected.length !== selectionCount} onClick={() => {
          const labels = question.cards.filter(({ id: cardId }) => selected.includes(cardId)).map(({ label }) => label);
          if (!play?.([...labels, MOSQUE_TEACHER.response], { owner: 'answer', onDone: onAccept })) onAccept?.();
        }}>{MOSQUE_TEACHER.submitCards}</button>
      )}
    </section>
  );
}

export function BirlikteTekrar({ sentence, narration, showListen = true }: { sentence: string; narration?: MosqueNarration; showListen?: boolean }) {
  const { play, stop } = narration ?? {};
  useEffect(() => {
    play?.([sentence], { owner: 'panel' });
    return () => stop?.('panel');
  }, [play, sentence, stop]);

  return (
    <section className="space-y-2 rounded-xl bg-[var(--stone-cream)] p-3">
      <h3 className="font-semibold">{MOSQUE_TEACHER.repeat}</h3>
      <p>{sentence}</p>
      {showListen && narration?.enabled && narration.hasVoice && (
        <button type="button" className={mosquePanelButton} onClick={() => play?.([sentence], { owner: 'panel' })}>
          {MOSQUE_NARRATION_TEXT.listen}
        </button>
      )}
    </section>
  );
}

export function KisaSoru({ lesson, narration, onAnswer }: {
  lesson: Pick<MosqueStopLesson, 'shortQuestion' | 'repeat'>;
  narration?: MosqueNarration;
  onAnswer?: () => void;
}) {
  const [answered, setAnswered] = useState(false);
  return answered
    ? <div className="space-y-2">
        <p role="status">{MOSQUE_TEACHER.response}</p>
        <BirlikteTekrar sentence={lesson.repeat} narration={narration} showListen={!onAnswer} />
      </div>
    : <CevapKartlari question={lesson.shortQuestion} narration={narration} onAccept={() => {
        setAnswered(true);
        onAnswer?.();
      }} />;
}
