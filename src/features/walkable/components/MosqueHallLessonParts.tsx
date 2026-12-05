import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, Eye } from 'lucide-react';
import { MOSQUE_COURTYARD_TEXT, MOSQUE_HALL_LEARNING as hallCopy, type MosqueStopLesson } from '@/src/data/mosqueContent';
import type { MosqueNarration, MosqueNarrationOwner } from '../useMosqueNarration';
import { KisaSoru } from './MosqueTeachingPanel';

export const buttonClass = 'min-h-11 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)] aria-pressed:border-[var(--seljuk-teal)] aria-pressed:bg-[var(--seljuk-teal-soft)]';
export const nextLabel = MOSQUE_COURTYARD_TEXT.next;

export type CompletionProps = { onComplete: () => void };
export type NarratedStopProps = CompletionProps & {
  narration?: MosqueNarration;
  renderHeader: (onListen?: () => void) => ReactNode;
};

export function HallClosing({ lesson, narration, renderHeader, onComplete }: NarratedStopProps & { lesson: MosqueStopLesson }) {
  const [answered, setAnswered] = useState(false);
  return (
    <div className="space-y-3">
      {renderHeader(() => narration?.play([answered ? lesson.repeat : lesson.shortQuestion.prompt], { owner: 'panel' }))}
      <KisaSoru lesson={lesson} narration={narration} onAnswer={() => {
        setAnswered(true);
        onComplete();
      }} />
    </div>
  );
}

export type BindAnchor = (id: string, element: HTMLButtonElement | null) => void;

export function HallSceneObservations({ points, title, opening = [], narration, owner, bindAnchor, renderHeader, onNext }: {
  points: readonly { id: string; label: string }[];
  title: string;
  opening?: readonly string[];
  narration?: MosqueNarration;
  owner: MosqueNarrationOwner;
  bindAnchor: BindAnchor;
  renderHeader: NarratedStopProps['renderHeader'];
  onNext: () => void;
}) {
  const [observed, setObserved] = useState<readonly string[]>([]);
  const headingId = useId();
  const observeHeading = useRef<HTMLHeadingElement>(null);
  const play = narration?.play;

  useEffect(() => {
    observeHeading.current?.focus({ preventScroll: true });
  }, []);

  function observe(id: string, label: string) {
    setObserved((current) => current.includes(id) ? current : [...current, id]);
    play?.([label], { owner });
  }

  return (
    <>
      {points.map(({ id, label }) => (
        <button
          key={id} ref={(element) => bindAnchor(id, element)} type="button" aria-label={label}
          aria-pressed={observed.includes(id)} onClick={() => observe(id, label)}
          className="invisible absolute left-0 top-0 z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-[var(--seljuk-navy)] text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {observed.includes(id) ? <Check aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
        </button>
      ))}
      <section
        aria-labelledby={headingId} className="absolute inset-x-3 bottom-3 max-h-[30dvh] space-y-3 overflow-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 shadow-xl md:inset-x-auto md:bottom-auto md:right-5 md:top-20 md:max-h-[calc(100dvh-7rem)] md:w-[min(22rem,calc(100%-1.5rem))]"
      >
        {renderHeader(() => play?.([...opening, title, hallCopy.observeHint], { owner }))}
        <h3 id={headingId} ref={observeHeading} tabIndex={-1} className="font-bold">{title}</h3>
        {opening.map((line) => <p key={line}>{line}</p>)}
        <p>{hallCopy.observeHint}</p>
        <div className="flex flex-wrap gap-2">
          {points.map(({ id, label }) => (
            <button
              key={id} type="button" aria-pressed={observed.includes(id)} onClick={() => observe(id, label)}
              className={buttonClass + ' inline-flex items-center gap-1'}
            >
              {observed.includes(id) && <Check aria-hidden="true" className="h-4 w-4" />}
              {label}
            </button>
          ))}
        </div>
        {observed.length === points.length && (
          <button type="button" className={buttonClass} onClick={onNext}>{nextLabel}</button>
        )}
      </section>
    </>
  );
}
