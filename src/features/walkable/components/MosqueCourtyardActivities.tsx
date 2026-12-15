import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { Check, Droplet, Eye } from 'lucide-react';
import {
  MOSQUE_ACTIVITY_TEXT as legacyText, MOSQUE_ARCADE_COLUMNS, MOSQUE_ARCADE_OBSERVATIONS,
  MOSQUE_DROP_INTERVAL_MS, MOSQUE_TAPS,
} from '@/src/data/mosque';
import { MOSQUE_COURTYARD_LESSONS, MOSQUE_COURTYARD_TEXT as text, MOSQUE_TEACHER, type MosqueQuestion, type MosqueStopLesson } from '@/src/data/mosqueContent';
import { mosqueDropCount, type MosqueActivitySession, type MosqueFountainSession } from '../useMosqueCourtyardActivities';
import type { MosqueNarration } from '../useMosqueNarration';
import { CevapKartlari, KisaSoru, MosqueTeachingHeader, mosquePanelButton } from './MosqueTeachingPanel';

const spotStyle = 'pointer-events-auto invisible absolute left-0 top-0 z-20 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-[var(--seljuk-navy)] text-base font-bold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
/**
 * Telefonda panel sahnedeki işaretlerden ayrı bir bölgede durur: dikeyde altta, yatayda yanda.
 * Yatayda musluklar sağda kaldığı için şadırvan paneli solda açılır.
 */
const phonePanel = ' phone:bottom-[max(0.75rem,env(safe-area-inset-bottom))] phone:left-3 phone:right-3 phone:top-auto phone:w-auto phone:max-h-[42dvh] phone:p-3'
  + ' phone:landscape:top-[4.25rem] phone:landscape:max-h-none phone:landscape:w-[min(20rem,44vw)]';
const thresholdQuestion: MosqueQuestion = {
  kind: 'reflection', prompt: legacyText.threshold.invitation,
  cards: legacyText.threshold.choices.map((label) => ({ id: label, label })),
};
const journeyCards = [text.journey[2], text.journey[3], text.journey[1], text.journey[0]];
const noColumns: readonly string[] = [];

interface Props {
  session: MosqueActivitySession | null;
  fountainPreview: MosqueFountainSession | null;
  onClose: () => void;
  onThresholdChoice: () => void;
  onCloseTap: () => void;
  onReplay: () => void;
  onCount: (id: string) => void;
  anchors: Ref<Readonly<Record<string, HTMLButtonElement>>>;
  narration?: MosqueNarration;
}

type BindAnchor = (id: string, element: HTMLButtonElement | null) => void;
type Next = { onNext: () => void };

function DropCounter({ startedAt, stoppedAt }: { startedAt: number; stoppedAt?: number }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (stoppedAt !== undefined) return;
    const timer = window.setInterval(() => setNow(performance.now()), MOSQUE_DROP_INTERVAL_MS / 4);
    return () => window.clearInterval(timer);
  }, [startedAt, stoppedAt]);

  return (
    <p className="flex items-center justify-between gap-3 rounded-xl border border-[var(--campus-border)] px-3 py-2">
      <span>{legacyText.fountain.counter}</span>
      <strong className="text-lg tabular-nums">{mosqueDropCount(startedAt, stoppedAt ?? now)}</strong>
    </p>
  );
}

function SoundRings({ onNext }: Next) {
  const [visited, setVisited] = useState(0);
  const rings = useRef<(HTMLButtonElement | null)[]>([]);
  const nextButton = useRef<HTMLButtonElement>(null);
  const current = text.soundRings[Math.max(0, visited - 1)];

  useEffect(() => {
    if (visited === 0) return;
    (rings.current[visited] ?? nextButton.current)?.focus({ preventScroll: true });
  }, [visited]);

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {text.soundRings.map(({ label, description }, index) => (
          <button
            key={label} ref={(element) => { rings.current[index] = element; }} type="button" disabled={visited !== index}
            aria-pressed={visited > index} onClick={() => setVisited(index + 1)}
            className={mosquePanelButton + ' grid min-h-20 justify-items-center gap-1 px-1 text-center'}
          >
            <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full border-2 border-[var(--seljuk-teal)]">
              {visited > index && <Check className="h-4 w-4" />}
            </span>
            <span>{label}</span>
            <span className="text-xs font-normal">{description}</span>
          </button>
        ))}
      </div>
      <div
        role="meter" aria-label={text.soundLevel} aria-valuemin={0} aria-valuemax={3}
        aria-valuenow={current.level} aria-valuetext={current.description}
        className="h-3 overflow-hidden rounded-full border border-[var(--campus-border)] bg-[var(--stone-cream)]"
      >
        <div className="h-full rounded-full bg-[var(--seljuk-teal)] motion-safe:transition-[width]" style={{ width: current.level / 3 * 100 + '%' }} />
      </div>
      {visited > 0 && <p role="status">{current.description}</p>}
      {visited === text.soundRings.length && <button ref={nextButton} type="button" className={mosquePanelButton} onClick={onNext}>{text.next}</button>}
    </>
  );
}

function DropJourney({ onNext }: Next) {
  const [order, setOrder] = useState<readonly (typeof journeyCards)[number][]>([]);
  const filled = order.length === text.journey.length;
  const inOrder = filled && text.journey.every((card, index) => card === order[index]);

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {journeyCards.map((label) => {
          const chosen = order.includes(label);
          return (
            <button
              key={label} type="button" aria-pressed={chosen}
              className={mosquePanelButton + ' aria-pressed:ring-2 aria-pressed:ring-[var(--seljuk-teal)]'}
              onClick={() => setOrder(chosen ? order.filter((card) => card !== label) : [...order, label])}
            >{label}</button>
          );
        })}
      </div>
      {order.length > 0 && (
        <ol aria-live="polite" className="list-inside list-decimal rounded-lg bg-[var(--stone-cream)] px-3 py-2">
          {order.map((label) => <li key={label}>{label}</li>)}
        </ol>
      )}
      {filled && !inOrder && <p role="status">{text.journeyHint}</p>}
      <div className="flex flex-wrap gap-2">
        {order.length > 0 && <button type="button" className={mosquePanelButton} onClick={() => setOrder([])}>{text.resetOrder}</button>}
        {inOrder && <button type="button" className={mosquePanelButton} onClick={onNext}>{text.next}</button>}
      </div>
    </>
  );
}

type Observation = (typeof MOSQUE_ARCADE_OBSERVATIONS)[number];

function ArcadeObservations({ onNext, observed, current, onObserve }: Next & {
  observed: readonly Observation['id'][];
  current: Observation | null;
  onObserve: (point: Observation) => void;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {MOSQUE_ARCADE_OBSERVATIONS.map((point) => (
          <button
            key={point.id} type="button" className={mosquePanelButton + ' inline-flex items-center gap-1'}
            aria-pressed={observed.includes(point.id)} onClick={() => onObserve(point)}
          >
            {observed.includes(point.id) && <Check aria-hidden="true" className="h-4 w-4" />}
            {point.label}
          </button>
        ))}
      </div>
      {current && <p role="status">{current.line}</p>}
      {observed.length === MOSQUE_ARCADE_OBSERVATIONS.length && (
        <button type="button" className={mosquePanelButton} onClick={onNext}>{text.next}</button>
      )}
    </>
  );
}

function CourtyardLesson({ session, narration, bindAnchor, onClose, onThresholdChoice, onCloseTap, onReplay, onCount }: Omit<Props, 'session' | 'anchors' | 'fountainPreview'> & {
  session: MosqueActivitySession;
  bindAnchor: BindAnchor;
}) {
  const [nextStepIndex, setNextStepIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [observed, setObserved] = useState<readonly Observation['id'][]>([]);
  const [currentObservation, setCurrentObservation] = useState<Observation | null>(null);
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  const spokenColumns = useRef(0);
  const { play, stop } = narration ?? {};
  const lesson: MosqueStopLesson = MOSQUE_COURTYARD_LESSONS[session.kind];
  const index = nextStepIndex + (session.kind === 'threshold' && session.answered ? 1 : 0);
  const step = lesson.steps[index];
  const counted = session.kind === 'arcade' ? session.counted : noColumns;
  const stoppedAt = session.kind === 'fountain' ? session.stoppedAt : undefined;
  const columnWords = text.columnWords;
  const arcadeDone = counted.length === MOSQUE_ARCADE_COLUMNS.length;
  const isObserving = step?.id === 'observations';
  const next = () => setNextStepIndex((previous) => previous + 1);
  function observe(point: Observation) {
    setCurrentObservation(point);
    setObserved((previous) => previous.includes(point.id) ? previous : [...previous, point.id]);
    play?.([point.line], { owner: 'courtyard' });
  }
  const [title, instruction] = session.kind === 'threshold'
    ? [legacyText.threshold.title, legacyText.threshold.invitation]
    : session.kind === 'fountain'
      ? [legacyText.fountain.title, legacyText.fountain.closeTap]
      : [legacyText.arcade.title, legacyText.arcade.invitation];

  useLayoutEffect(() => () => stop?.('courtyard'), [stop]);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    if (!step) return;
    const lines = index === 0 ? [...lesson.opening, step.instruction || instruction] : [step.instruction];
    if (step.id === 'threshold-choice') lines.push(legacyText.threshold.guestNote);
    if (step.id === 'sound-rings') lines.unshift(legacyText.threshold.next);
    play?.(lines, { owner: 'courtyard' });
  }, [index, instruction, lesson, play, step]);

  useEffect(() => {
    if (stoppedAt !== undefined) play?.([legacyText.fountain.stopped], { owner: 'courtyard', append: true });
  }, [play, stoppedAt]);

  useEffect(() => {
    if (counted.length <= spokenColumns.current) return;
    const words = counted.slice(spokenColumns.current).map((_, offset) => columnWords[(spokenColumns.current + offset) % columnWords.length]);
    spokenColumns.current = counted.length;
    play?.(arcadeDone ? [...words, legacyText.arcade.rhythm] : words, { owner: 'courtyard', append: true });
  }, [arcadeDone, columnWords, counted, play]);

  const readCurrent = () => {
    if (!step) {
      play?.([answered ? lesson.repeat : lesson.shortQuestion.prompt], { owner: 'courtyard' });
      return;
    }
    const lines = index === 0 ? [title, ...lesson.opening, step.instruction || instruction] : [step.instruction];
    if (step.id === 'threshold-choice') lines.push(legacyText.threshold.guestNote);
    if (step.id === 'close-tap' && stoppedAt !== undefined) lines.push(legacyText.fountain.stopped);
    if (isObserving && currentObservation) lines.push(currentObservation.line);
    play?.(lines, { owner: 'courtyard' });
  };

  return (
    <>
      {isObserving && MOSQUE_ARCADE_OBSERVATIONS.map((point) => (
        <button
          key={point.id} ref={(element) => bindAnchor(point.id, element)} type="button" className={spotStyle}
          aria-label={text.observe + ' · ' + point.label} aria-pressed={observed.includes(point.id)} onClick={() => observe(point)}
        >
          {observed.includes(point.id) ? <Check aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
        </button>
      ))}
      {session.kind === 'arcade' && step?.id === 'count-columns' && MOSQUE_ARCADE_COLUMNS.map((column, index) => {
        const selected = counted.includes(column.id);
        return (
          <button
            key={column.id} ref={(element) => bindAnchor(column.id, element)} type="button" className={spotStyle}
            aria-label={legacyText.arcade.column + ' ' + (index + 1) + (selected ? ' ' + legacyText.arcade.counted : '')}
            aria-pressed={selected} onClick={() => onCount(column.id)}
          >
            {selected ? <Check aria-hidden="true" className="h-5 w-5" /> : index + 1}
          </button>
        );
      })}
      <section
        ref={panel} tabIndex={-1} aria-labelledby={titleId}
        className={'pointer-events-auto absolute right-3 z-30 w-[min(21rem,calc(100%-1.5rem))] space-y-3 overflow-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-sm text-[var(--seljuk-navy)] shadow-xl outline-none sm:right-5' +
          (isObserving ? ' bottom-3 max-h-[40dvh] sm:bottom-auto sm:top-20 sm:max-h-[calc(100dvh-7rem)]'
            : ' top-24 max-h-[calc(100dvh-7rem)] sm:top-20') +
          phonePanel + (session.kind === 'fountain' ? ' phone:landscape:right-auto' : ' phone:landscape:left-auto')}
      >
        <MosqueTeachingHeader
          title={title} titleId={titleId} narration={narration}
          owners={['courtyard', 'answer', 'panel']}
          onClose={() => { stop?.('answer'); stop?.('panel'); stop?.('courtyard'); onClose(); }}
          listenDisabled={narration?.status?.owner === 'answer'} onListen={readCurrent}
        />
        {index === 0 && <p>{lesson.opening[0]}</p>}
        {step?.id === 'threshold-choice' && (
          <>
            <p>{legacyText.threshold.guestNote}</p>
            <CevapKartlari question={thresholdQuestion} readQuestion={false} narration={narration} onAccept={onThresholdChoice} />
          </>
        )}
        {step?.id === 'sound-rings' && (
          <>
            <p>{MOSQUE_TEACHER.response}</p>
            <p>{legacyText.threshold.next}</p><p>{step.instruction}</p>
            <SoundRings onNext={next} />
          </>
        )}
        {session.kind === 'fountain' && step?.id === 'close-tap' && (
          <>
            <DropCounter startedAt={session.startedAt} stoppedAt={session.stoppedAt} />
            {stoppedAt === undefined
              ? <button type="button" className={mosquePanelButton} onClick={onCloseTap}>{legacyText.fountain.closeTap}</button>
              : <>
                  <p role="status" className="font-bold">{legacyText.fountain.stopped}</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={mosquePanelButton} onClick={onReplay}>{legacyText.fountain.restart}</button>
                    <button type="button" className={mosquePanelButton} onClick={next}>{text.next}</button>
                  </div>
                </>}
          </>
        )}
        {step?.id === 'drop-journey' && <><p>{step.instruction}</p><DropJourney onNext={next} /></>}
        {step?.id === 'count-columns' && (
          <>
            <p>{legacyText.arcade.invitation}</p>
            <p role="status" className="text-lg font-bold tabular-nums">{counted.length} / {MOSQUE_ARCADE_COLUMNS.length}</p>
            {counted.length > 0 && <p role="status">{columnWords[(counted.length - 1) % columnWords.length]}</p>}
            {arcadeDone && (
              <>
                <p>{legacyText.arcade.rhythm}</p>
                <button type="button" className={mosquePanelButton} disabled={narration?.status?.owner === 'courtyard'} onClick={next}>{text.next}</button>
              </>
            )}
          </>
        )}
        {isObserving && (
          <>
            <p>{step.instruction}</p>
            <ArcadeObservations current={currentObservation} observed={observed} onObserve={observe} onNext={next} />
          </>
        )}
        {step?.question && <CevapKartlari key={step.id} question={step.question} readQuestion={false} narration={narration} onAccept={next} />}
        {!step && <KisaSoru lesson={lesson} narration={narration} onAnswer={() => setAnswered(true)} />}
      </section>
    </>
  );
}

export function MosqueCourtyardActivities({ session, fountainPreview, anchors, ...actions }: Props) {
  const activityAnchors = useRef<Record<string, HTMLButtonElement>>({});
  useImperativeHandle(anchors, () => activityAnchors.current, []);

  const bindAnchor: BindAnchor = (id, element) => {
    if (element) activityAnchors.current[id] = element;
    else delete activityAnchors.current[id];
  };

  const fountain = session?.kind === 'fountain' ? session : fountainPreview;

  return (
    <>
      {fountain && fountain.stoppedAt === undefined && MOSQUE_TAPS.map(({ id, label }) => (
        <button key={id} ref={(element) => bindAnchor(id, element)} type="button" className={spotStyle} aria-label={label} onClick={actions.onCloseTap}>
          <Droplet aria-hidden="true" className="h-4 w-4" />
        </button>
      ))}
      {session ? (
        <CourtyardLesson
          key={session.kind === 'fountain' ? session.startedAt : session.kind}
          session={session} bindAnchor={bindAnchor} {...actions}
        />
      ) : fountainPreview && (
        <aside className="pointer-events-none absolute right-3 top-24 z-20 w-56 rounded-xl bg-[var(--campus-surface)] text-sm text-[var(--seljuk-navy)] shadow-lg sm:right-5 sm:top-20 phone:right-3 phone:top-[4.25rem] phone:w-auto phone:whitespace-nowrap phone:text-xs phone:[&_p]:gap-2 phone:[&_p]:px-2 phone:[&_p]:py-1 phone:[&_strong]:text-sm">
          <DropCounter startedAt={fountainPreview.startedAt} stoppedAt={fountainPreview.stoppedAt} />
        </aside>
      )}
    </>
  );
}
