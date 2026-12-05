import { useCallback, useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type ReactNode, type Ref } from 'react';
import { ArrowUp, Check, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_COMPASS, MOSQUE_HALL_OBSERVATIONS, MOSQUE_PANEL_TEXT as text, MOSQUE_LECTERN_STORY, MOSQUE_LISTEN_DURATION_MS,
  MOSQUE_MINBAR_SPEAKERS, MOSQUE_MINBAR_TURN_MS, MOSQUE_NARRATION_LINES, MOSQUE_NARRATION_TEXT as narrationText,
  mosqueShadowDivisions,
  type MosquePanelActivity, type MosqueHallVisual, type MosqueLightPosition,
} from '@/src/data/mosque';
import { MOSQUE_COURTYARD_TEXT, MOSQUE_HALL_LEARNING as hallCopy, MOSQUE_HALL_LESSONS as hallLessons, MOSQUE_TEACHER, type MosqueStopLesson } from '@/src/data/mosqueContent';
import { STUDENT_ATLAS_FRAME, STUDENT_CHARACTERS } from '@/src/data/studentCharacters';
import { MosqueInscriptionStop, MosqueMinaretStop, MosqueTileStop } from './MosqueFinalStops';
import type { MosqueAudio } from '../useMosqueAudio';
import type { MosqueNarration } from '../useMosqueNarration';
import { CevapKartlari, KisaSoru, MosqueTeachingHeader } from './MosqueTeachingPanel';

const buttonClass = 'min-h-11 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)] aria-pressed:border-[var(--seljuk-teal)] aria-pressed:bg-[var(--seljuk-teal-soft)]';
const lightPositions = ['high', 'low'] as const;
const nextLabel = MOSQUE_COURTYARD_TEXT.next;

type CompletionProps = { onComplete: () => void };
type NarratedStopProps = CompletionProps & {
  narration?: MosqueNarration;
  renderHeader: (onListen?: () => void) => ReactNode;
};

function Reflection({ children, onComplete }: CompletionProps & { children?: string }) {
  useEffect(onComplete, [onComplete]);
  return (
    <div role="status" className="space-y-1 rounded-xl bg-[var(--stone-cream)] px-3 py-2">
      {children && <p>{children}</p>}
      <p className="font-semibold">{MOSQUE_ACTIVITY_TEXT.reflection}</p>
    </div>
  );
}

function HallClosing({ lesson, narration, renderHeader, onComplete }: NarratedStopProps & { lesson: MosqueStopLesson }) {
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

type BindAnchor = (id: string, element: HTMLButtonElement | null) => void;

function Listen({ onCalm, onComplete, narration, renderHeader, audio, bindAnchor, onObserveMode }: NarratedStopProps & {
  onCalm: (calm: boolean) => void;
  onObserveMode: (active: boolean) => void;
  bindAnchor: BindAnchor;
  audio: Pick<MosqueAudio, 'enabled' | 'startListeningAmbience'>;
}) {
  const lesson = hallLessons.listen;
  const [stage, setStage] = useState<'listen' | 'observe' | 'heard' | 'closing'>('listen');
  const [starting, setStarting] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(MOSQUE_LISTEN_DURATION_MS / 1000);
  const [observed, setObserved] = useState<readonly string[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const observeHeading = useRef<HTMLHeadingElement>(null);
  const stopAmbience = useRef<(() => void) | undefined>(undefined);
  const { play, stop, setQuiet } = narration ?? {};

  useEffect(() => {
    play?.(lesson.opening, { owner: 'listening' });
  }, [lesson, play]);

  const releaseSilence = useCallback(() => {
    stopAmbience.current?.();
    stopAmbience.current = undefined;
    setQuiet?.(false);
  }, [setQuiet]);

  useEffect(() => () => {
    stop?.('listening');
    releaseSilence();
  }, [releaseSilence, stop]);

  useEffect(() => {
    if (deadline === null) return;
    counter.current?.focus({ preventScroll: true });
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        releaseSilence();
        onCalm(false);
        play?.([text.listen.invitation], { owner: 'listening' });
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [deadline, onCalm, play, releaseSilence]);

  useEffect(() => {
    if (stage === 'observe') observeHeading.current?.focus({ preventScroll: true });
  }, [stage]);

  function startListening() {
    const startClock = () => {
      setQuiet?.(true);
      stopAmbience.current = audio.startListeningAmbience();
      setDeadline(performance.now() + MOSQUE_LISTEN_DURATION_MS);
      onCalm(true);
    };
    setStarting(true);
    if (!play?.([text.listen.instruction], { owner: 'listening', onDone: startClock })) startClock();
  }

  function observe(id: string, label: string) {
    setObserved((current) => current.includes(id) ? current : [...current, id]);
    play?.([label], { owner: 'listening' });
  }

  if (stage === 'closing') return (
    <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />
  );

  if (stage === 'heard') return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.steps[2].instruction], { owner: 'listening' }))}
      <CevapKartlari question={lesson.steps[2].question} narration={narration} onAccept={() => setStage('closing')} />
    </div>
  );

  if (stage === 'observe') return (
    <>
      {MOSQUE_HALL_OBSERVATIONS.map(({ id, label }) => (
        <button
          key={id} ref={(element) => bindAnchor(id, element)} type="button" aria-label={label}
          aria-pressed={observed.includes(id)} onClick={() => observe(id, label)}
          className="invisible absolute left-0 top-0 z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-[var(--seljuk-navy)] text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {observed.includes(id) ? <Check aria-hidden="true" className="h-5 w-5" /> : <Eye aria-hidden="true" className="h-5 w-5" />}
        </button>
      ))}
      <section
        aria-labelledby="mosque-hall-observe" className="absolute inset-x-3 bottom-3 max-h-[30dvh] space-y-3 overflow-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 shadow-xl md:inset-x-auto md:bottom-auto md:right-5 md:top-20 md:max-h-[calc(100dvh-7rem)] md:w-[min(22rem,calc(100%-1.5rem))]"
      >
        {renderHeader(() => play?.([lesson.steps[1].instruction, hallCopy.observeHint], { owner: 'listening' }))}
        <h3 id="mosque-hall-observe" ref={observeHeading} tabIndex={-1} className="font-bold">{lesson.steps[1].instruction}</h3>
        <p>{hallCopy.observeHint}</p>
        <div className="flex flex-wrap gap-2">
          {MOSQUE_HALL_OBSERVATIONS.map(({ id, label }) => (
            <button
              key={id} type="button" aria-pressed={observed.includes(id)} onClick={() => observe(id, label)}
              className={buttonClass + ' inline-flex items-center gap-1'}
            >
              {observed.includes(id) && <Check aria-hidden="true" className="h-4 w-4" />}
              {label}
            </button>
          ))}
        </div>
        {observed.length === MOSQUE_HALL_OBSERVATIONS.length && (
          <button type="button" className={buttonClass} onClick={() => {
            setStage('heard');
            onObserveMode(false);
          }}>{nextLabel}</button>
        )}
      </section>
    </>
  );

  if (deadline === null) return (
    <div className="space-y-3">
      {renderHeader(starting ? undefined : () => play?.([...lesson.opening, text.listen.instruction], { owner: 'listening' }))}
      <p>{lesson.opening[0]}</p>
      <p>{text.listen.instruction}</p>
      <button type="button" className={buttonClass} disabled={starting} onClick={startListening}>{text.listen.start}</button>
    </div>
  );

  const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return (
    <div className="space-y-3">
      {renderHeader(seconds === 0 ? () => play?.([text.listen.invitation], { owner: 'listening' }) : undefined)}
      <div className="relative isolate mx-auto grid h-28 w-28 place-items-center text-3xl font-semibold tabular-nums">
        <span aria-hidden="true" className={'absolute inset-0 -z-10 rounded-full bg-[var(--seljuk-teal-soft)]' +
          (seconds > 0 ? ' motion-safe:animate-[pulse_8s_ease-in-out_infinite]' : '')} />
        <span ref={counter} role="timer" aria-label={text.listen.timer} tabIndex={-1}>{clock}</span>
      </div>
      {seconds > 0 && audio.enabled && <p className="text-center text-xs">{hallCopy.ambience}</p>}
      {seconds === 0 && (
        <>
          <p>{text.listen.invitation}</p>
          <button type="button" className={buttonClass} onClick={() => {
            setStage('observe');
            onObserveMode(true);
            play?.([lesson.steps[1].instruction, hallCopy.observeHint], { owner: 'listening' });
          }}>{nextLabel}</button>
        </>
      )}
    </div>
  );
}

const compassLabelPositions = [
  'left-1/2 top-1 -translate-x-1/2', 'right-2 top-1/2 -translate-y-1/2',
  'bottom-1 left-1/2 -translate-x-1/2', 'left-2 top-1/2 -translate-y-1/2',
];

function normalizeHeading(angle: number) {
  return (angle % 360 + 360) % 360;
}

const mihrabBearing = normalizeHeading(MOSQUE_COMPASS.mihrabWallAngle - MOSQUE_COMPASS.sceneNorthAngle);

function Direction({ onVisual, onComplete, narration, renderHeader }: NarratedStopProps & { onVisual: (visual: MosqueHallVisual) => void }) {
  const lesson = hallLessons.compass;
  const [heading, setHeading] = useState(() => {
    const margin = MOSQUE_COMPASS.tolerance + 1;
    return normalizeHeading(mihrabBearing + margin + Math.random() * (360 - 2 * margin));
  });
  const [attempt, setAttempt] = useState<'aim' | 'direction-hint' | 'goal' | 'closing'>('aim');
  const [goal, setGoal] = useState<string | null>(null);
  const pointer = useRef<number | null>(null);
  const explanation = useRef<HTMLParagraphElement>(null);
  const choosingGoal = attempt === 'goal';
  const play = narration?.play;

  useEffect(() => {
    play?.([...lesson.opening, text.compass.instruction], { owner: 'panel' });
  }, [lesson, play]);

  useEffect(() => {
    onVisual({ kind: 'compass', heading: normalizeHeading(MOSQUE_COMPASS.sceneNorthAngle + heading) });
  }, [heading, onVisual]);

  useEffect(() => {
    if (choosingGoal) explanation.current?.focus({ preventScroll: true });
  }, [choosingGoal]);

  function turn(angle: number) {
    setHeading(normalizeHeading(angle));
    setAttempt('aim');
  }

  function pointArrow(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(dx, dy) > 8) turn(Math.atan2(dx, -dy) * 180 / Math.PI);
  }

  function check() {
    const difference = normalizeHeading(heading - mihrabBearing + 180) - 180;
    if (Math.abs(difference) <= MOSQUE_COMPASS.tolerance) {
      setAttempt('goal');
      play?.([text.compass.explanation, lesson.steps[1].instruction], { owner: 'panel' });
    } else {
      setAttempt('direction-hint');
      play?.([text.compass.hint], { owner: 'panel' });
    }
  }

  if (attempt === 'closing') return (
    <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />
  );

  if (choosingGoal) {
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.(
          goal ? [text.compass.explanation, text.compass.goal, goal] : [text.compass.explanation, lesson.steps[1].instruction], { owner: 'panel' },
        ))}
        <p ref={explanation} tabIndex={-1} className="rounded-xl bg-[var(--stone-cream)] p-3">{text.compass.explanation}</p>
        {goal ? (
          <>
            <section className="rounded-xl bg-[var(--stone-cream)] p-3">
              <h3 className="text-base font-bold">{text.compass.goal}</h3>
              <p role="status">{goal}</p>
            </section>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={buttonClass + ' disabled:opacity-60'} disabled aria-describedby="mosque-visit-status">
                {text.compass.visit}
              </button>
              <span id="mosque-visit-status" className="text-xs font-semibold">{text.compass.comingSoon}</span>
            </div>
            <button type="button" className={buttonClass} onClick={() => setAttempt('closing')}>{nextLabel}</button>
          </>
        ) : (
          <div className="grid gap-2">
            <h3 className="text-base font-bold">{lesson.steps[1].instruction}</h3>
            {text.compass.goals.map((choice) => (
              <button key={choice} type="button" className={buttonClass + ' text-left'} onClick={() => {
                setGoal(choice);
                play?.([choice, MOSQUE_TEACHER.response], { owner: 'panel', append: true });
              }}>{choice}</button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => play?.([...lesson.opening, text.compass.instruction], { owner: 'panel' }))}
      <p>{lesson.opening[0]}</p>
      <p>{text.compass.instruction}</p>
      <div className="flex items-center justify-center gap-3">
        <button type="button" className={buttonClass} aria-label={text.compass.left} onClick={() => turn(heading - MOSQUE_COMPASS.step)}>
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </button>
        <div
          role="img" aria-label={text.compass.dial} className="relative h-28 w-28 shrink-0 touch-none rounded-full border-2 border-[var(--seljuk-teal)] bg-[var(--stone-cream)]"
          onPointerDown={(event) => {
            if (pointer.current !== null || event.button !== 0) return;
            pointer.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
            pointArrow(event);
          }}
          onPointerMove={(event) => {
            if (pointer.current === event.pointerId) pointArrow(event);
          }}
          onLostPointerCapture={() => { pointer.current = null; }}
        >
          {text.compass.letters.map((letter, index) => (
            <span key={letter} aria-hidden="true" className={'absolute text-xs font-bold ' + compassLabelPositions[index]}>{letter}</span>
          ))}
          <div aria-hidden="true" className="absolute inset-0 grid place-items-center text-[var(--seljuk-teal)]" style={{ transform: 'rotate(' + heading + 'deg)' }}>
            <ArrowUp className="h-9 w-9 stroke-[3]" />
          </div>
        </div>
        <button type="button" className={buttonClass} aria-label={text.compass.right} onClick={() => turn(heading + MOSQUE_COMPASS.step)}>
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      <span role="status" className="sr-only">
        {text.compass.headingStatus} · {text.compass.headings[Math.round(heading / 45) % text.compass.headings.length]}
      </span>
      <div className="flex justify-end">
        <button type="button" className={buttonClass} onClick={check}>{text.compass.check}</button>
      </div>
      {attempt === 'direction-hint' && <p role="status">{text.compass.hint}</p>}
    </div>
  );
}

function Light({ onVisual, onComplete }: CompletionProps & { onVisual: (visual: MosqueHallVisual) => void }) {
  const [position, setPosition] = useState<MosqueLightPosition | null>(null);
  const [observed, setObserved] = useState<MosqueLightPosition[]>([]);
  const label = position === null ? text.light.prediction : text.light.explore;

  function show(next: MosqueLightPosition) {
    setPosition(next);
    setObserved((seen) => seen.includes(next) ? seen : [...seen, next]);
    onVisual({ kind: 'light', position: next });
  }

  return (
    <div className="space-y-3">
      <p className="font-semibold">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {lightPositions.map((light) => (
          <button key={light} type="button" className={buttonClass}
            aria-pressed={position === null ? undefined : position === light} onClick={() => show(light)}>{text.light[light]}</button>
        ))}
      </div>
      {position !== null && (
        <>
          <p className="text-xs font-semibold">{text.light.measure} · {text.illustrative}</p>
          <div className="grid gap-2">
            {lightPositions.filter((light) => observed.includes(light)).map((light) => {
              const divisions = mosqueShadowDivisions(light);
              return (
                <div key={light} className="flex flex-wrap items-center gap-x-2" aria-current={position === light ? 'true' : undefined}>
                  <span>{text.light[light]}</span>
                  <span aria-hidden="true" className="flex gap-px">
                    {Array.from({ length: divisions }, (_, index) => (
                      <span key={index} className="h-3 w-3 rounded-sm bg-[var(--seljuk-teal)]" />
                    ))}
                  </span>
                  <span className="font-semibold tabular-nums">{divisions} {text.light.division}</span>
                </div>
              );
            })}
          </div>
          {observed.length === lightPositions.length && <Reflection onComplete={onComplete} />}
        </>
      )}
    </div>
  );
}


type SpeakerId = (typeof MOSQUE_MINBAR_SPEAKERS)[number]['characterId'];
type SpeakingTurn = { order: readonly SpeakerId[]; index: number; deadline: number };

const minbarSpeakers = MOSQUE_MINBAR_SPEAKERS.map((speaker, voiceIndex) => {
  const avatarIndex = STUDENT_CHARACTERS.findIndex(({ id }) => id === speaker.characterId);
  return { ...speaker, avatarIndex, voiceIndex, name: STUDENT_CHARACTERS[avatarIndex].label };
});

function advanceSpeakingTurn(turn: SpeakingTurn, now: number): SpeakingTurn {
  return { ...turn, index: turn.index + 1, deadline: now + MOSQUE_MINBAR_TURN_MS };
}

type BridgeWord = (typeof hallCopy.bridge)[number]['word'];
type BridgeAction = (typeof hallCopy.bridge)[number]['action'];
const bridgeActions = [hallCopy.bridge[2], hallCopy.bridge[0], hallCopy.bridge[3], hallCopy.bridge[1]];

function WordBridge({ narration, onNext }: { narration?: MosqueNarration; onNext: () => void }) {
  const [word, setWord] = useState<BridgeWord | null>(null);
  const [matched, setMatched] = useState<readonly BridgeWord[]>([]);
  const [retry, setRetry] = useState(false);
  const complete = matched.length === hallCopy.bridge.length;

  function chooseAction(action: BridgeAction) {
    if (!word) return;
    const pair = hallCopy.bridge.find((entry) => entry.word === word && entry.action === action);
    if (!pair) {
      setRetry(true);
      narration?.play([hallCopy.bridgeRetry], { owner: 'panel' });
      return;
    }
    setMatched((current) => [...current, pair.word]);
    setWord(null);
    setRetry(false);
    narration?.play([pair.word, pair.action], { owner: 'panel' });
  }

  return (
    <>
      <h3 className="font-bold">{hallLessons.minbar.steps[1].instruction}</h3>
      <p>{hallCopy.bridgeHint}</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="grid content-start gap-2">
          {hallCopy.bridge.map((entry) => (
            <button
              key={entry.word} type="button" className={buttonClass + ' disabled:opacity-50'}
              disabled={matched.includes(entry.word)} aria-pressed={entry.word === word}
              onClick={() => {
                setWord(entry.word);
                setRetry(false);
                narration?.play([entry.word], { owner: 'panel' });
              }}
            >{entry.word}</button>
          ))}
        </div>
        <div className="grid content-start gap-2">
          {bridgeActions.map((entry) => (
            <button
              key={entry.word} type="button" className={buttonClass + ' disabled:opacity-50'}
              disabled={!word || matched.includes(entry.word)} onClick={() => chooseAction(entry.action)}
            >{entry.action}</button>
          ))}
        </div>
      </div>
      {retry && <p role="status">{hallCopy.bridgeRetry}</p>}
      {matched.length > 0 && (
        <ul className="space-y-1 rounded-xl bg-[var(--stone-cream)] px-3 py-2">
          {hallCopy.bridge.filter((entry) => matched.includes(entry.word)).map((entry) => (
            <li key={entry.word} className="flex items-start gap-1.5">
              <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span><strong>{entry.word}</strong>{' · '}{entry.action}</span>
            </li>
          ))}
        </ul>
      )}
      {complete && <button type="button" className={buttonClass} onClick={onNext}>{nextLabel}</button>}
    </>
  );
}

function Minbar({ onComplete, narration, renderHeader }: NarratedStopProps) {
  const lesson = hallLessons.minbar;
  const [stage, setStage] = useState<'turns' | 'bridge' | 'kind-word' | 'closing'>('turns');
  const [first, setFirst] = useState<SpeakerId | null>(null);
  const [turn, setTurn] = useState<SpeakingTurn | null>(null);
  const [clock, setClock] = useState<{ deadline: number; seconds: number } | null>(null);
  const active = turn ? minbarSpeakers.find(({ characterId }) => characterId === turn.order[turn.index]) : undefined;
  const runningTurn = active ? turn : null;
  const deadline = runningTurn?.deadline;
  const turnIndex = runningTurn?.index;
  const nextSpeaker = useRef<HTMLButtonElement>(null);
  const transfer = useRef<HTMLButtonElement>(null);
  const choosingSecond = first !== null && turn === null;
  const speaking = runningTurn !== null;
  const { play, stop } = narration ?? {};

  useEffect(() => {
    play?.([...lesson.opening, text.minbar.first], { owner: 'minbar' });
  }, [lesson, play]);

  const speakTurn = useCallback(() => {
    if (active) play?.([active.line], {
      owner: 'minbar', pitch: active.pitch, rate: active.rate, voiceIndex: active.voiceIndex,
    });
  }, [active, play]);

  useEffect(() => {
    if (!active) return;
    speakTurn();
    return () => stop?.('minbar');
  }, [active, speakTurn, stop]);

  useEffect(() => {
    if (choosingSecond) nextSpeaker.current?.focus({ preventScroll: true });
    if (speaking) transfer.current?.focus({ preventScroll: true });
  }, [choosingSecond, speaking]);

  const handOff = useCallback((expectedIndex: number) => {
    const now = performance.now();
    setTurn((current) => current?.index === expectedIndex ? advanceSpeakingTurn(current, now) : current);
  }, []);

  useEffect(() => {
    if (deadline === undefined || turnIndex === undefined) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      if (seconds === 0) {
        window.clearInterval(timer);
        handOff(turnIndex);
      } else {
        setClock((previous) => previous?.deadline === deadline && previous.seconds === seconds ? previous : { deadline, seconds });
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [deadline, handOff, turnIndex]);

  function chooseSpeaker(id: SpeakerId, now: number) {
    if (turn || first === id) return;
    if (!first) {
      setFirst(id);
      return;
    }
    const last = minbarSpeakers.find(({ characterId }) => characterId !== first && characterId !== id);
    if (!last) return;
    setTurn({ order: [first, id, last.characterId], index: 0, deadline: now + MOSQUE_MINBAR_TURN_MS });
  }

  if (stage === 'closing') return (
    <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />
  );

  if (stage === 'kind-word') return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.steps[2].instruction], { owner: 'panel' }))}
      <CevapKartlari question={lesson.steps[2].question} narration={narration} onAccept={() => setStage('closing')} />
    </div>
  );

  if (stage === 'bridge') return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.steps[1].instruction, hallCopy.bridgeHint], { owner: 'panel' }))}
      <WordBridge narration={narration} onNext={() => setStage('kind-word')} />
    </div>
  );

  if (turn && !active) return (
    <div className="space-y-3">
      {renderHeader(() => play?.([text.minbar.closing], { owner: 'panel' }))}
      <p role="status">{text.minbar.closing}</p>
      <button type="button" className={buttonClass} onClick={() => {
        setStage('bridge');
        play?.([lesson.steps[1].instruction, hallCopy.bridgeHint], { owner: 'panel' });
      }}>{nextLabel}</button>
    </div>
  );

  const remaining = deadline !== undefined && clock?.deadline === deadline ? clock.seconds : MOSQUE_MINBAR_TURN_MS / 1000;

  return (
    <div className="space-y-3">
      {renderHeader(active ? speakTurn : () => play?.(
        [...lesson.opening, first ? text.minbar.next : text.minbar.first], { owner: 'minbar' },
      ))}
      {!turn && <p>{lesson.opening[0]}</p>}
      {!turn && <p className="font-semibold" role="status">{first ? text.minbar.next : text.minbar.first}</p>}
      <div className="grid grid-cols-3 gap-2">
        {minbarSpeakers.map(({ avatarIndex, characterId, name }) => {
          const place = turn ? turn.order.indexOf(characterId) + 1 : first === characterId ? 1 : 0;
          const isCurrentSpeaker = active?.characterId === characterId;
          const nextChoice = choosingSecond && minbarSpeakers.find((speaker) => speaker.characterId !== first)?.characterId === characterId;
          return (
            <button
              key={characterId}
              ref={nextChoice ? nextSpeaker : undefined}
              type="button"
              disabled={turn !== null || first === characterId}
              onClick={() => chooseSpeaker(characterId, performance.now())}
              className={buttonClass + ' relative grid justify-items-center gap-1 px-1 disabled:cursor-default' +
                (isCurrentSpeaker ? ' border-[var(--seljuk-teal)] ring-2 ring-[var(--seljuk-teal)]' : '')}
              aria-current={isCurrentSpeaker ? 'true' : undefined}
            >
              {place > 0 && (
                <span className="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-[var(--seljuk-navy)] text-xs text-white">{place}</span>
              )}
              <span
                aria-hidden="true"
                className="w-9 bg-no-repeat sm:w-12"
                style={{
                  aspectRatio: STUDENT_ATLAS_FRAME.width / STUDENT_ATLAS_FRAME.height,
                  backgroundImage: 'url(/assets/walkable/character-selection-preview.png)',
                  backgroundPosition: avatarIndex * 100 / (STUDENT_CHARACTERS.length - 1) + '% top',
                  backgroundSize: STUDENT_CHARACTERS.length * 100 + '% 100%',
                }}
              />
              <span>{name}</span>
            </button>
          );
        })}
      </div>
      {active && runningTurn && (
        <>
          <div role="status" className="space-y-1 rounded-xl bg-[var(--stone-cream)] p-3">
            <p className="font-bold">{active.name} · {text.minbar.speaking}</p>
            <p>{active.line}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span role="timer" aria-label={text.minbar.timer} className="text-lg font-semibold tabular-nums">
              0:{String(remaining).padStart(2, '0')}
            </span>
            <button ref={transfer} type="button" className={buttonClass} onClick={() => handOff(runningTurn.index)}>{text.minbar.handoff}</button>
          </div>
        </>
      )}
    </div>
  );
}

function Lectern({ onComplete, narration, renderHeader }: NarratedStopProps) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<(typeof MOSQUE_LECTERN_STORY)[number] | null>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const choosing = step === MOSQUE_LECTERN_STORY.length;
  const [slow, setSlow] = useState(false);
  const rate = useRef(0.92);
  const [spokenStep, setSpokenStep] = useState<number | null>(null);
  const story = narration?.status?.owner === 'story' ? narration.status : null;

  function readStory(includeInstruction: boolean) {
    const introduction = includeInstruction ? MOSQUE_NARRATION_LINES.lectern : [];
    setSpokenStep(null);
    setStep(0);
    narration?.play([...introduction, ...MOSQUE_LECTERN_STORY], {
      owner: 'story',
      rate: () => rate.current,
      onLine: (index) => {
        const storyIndex = index - introduction.length;
        if (storyIndex >= 0) {
          setStep(storyIndex);
          setSpokenStep(storyIndex);
        }
      },
    });
  }

  function changeStep(offset: number) {
    narration?.stop('story');
    setStep((index) => Math.max(0, Math.min(MOSQUE_LECTERN_STORY.length, index + offset)));
  }

  useEffect(() => {
    if (choosing) prompt.current?.focus({ preventScroll: true });
  }, [choosing]);

  if (choice) {
    return (
      <div className="space-y-3">
        {renderHeader(() => narration?.play([text.lectern.selected, choice, MOSQUE_ACTIVITY_TEXT.reflection], { owner: 'panel' }))}
        <h3 className="font-bold">{text.lectern.selected}</h3>
        <blockquote className="border-l-2 border-[var(--seljuk-teal)] pl-3">{choice}</blockquote>
        <Reflection onComplete={onComplete} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => choosing
        ? narration?.play([text.lectern.question, ...MOSQUE_LECTERN_STORY], { owner: 'panel', rate: () => rate.current })
        : readStory(true))}
      {choosing ? (
        <>
          <h3 ref={prompt} tabIndex={-1} className="font-semibold">{text.lectern.question}</h3>
          <ul className="grid gap-2">
            {MOSQUE_LECTERN_STORY.map((line) => (
              <li key={line}><button className={buttonClass + ' w-full text-left'} type="button" onClick={() => setChoice(line)}>{line}</button></li>
            ))}
          </ul>
        </>
      ) : (
        <div className="space-y-2" aria-live={story ? 'off' : 'polite'}>
          {step === 0 && <p>{text.lectern.instruction}</p>}
          <p className="text-xs font-semibold tabular-nums">{step + 1} / {MOSQUE_LECTERN_STORY.length}</p>
          <p className={'rounded-xl p-3 text-base leading-relaxed' + (story && spokenStep === step
            ? ' bg-[var(--seljuk-teal-soft)] font-semibold ring-2 ring-[var(--seljuk-teal)]'
            : ' bg-[var(--stone-cream)]')}>{MOSQUE_LECTERN_STORY[step]}</p>
        </div>
      )}
      {narration?.enabled && narration.hasVoice && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass} onClick={() => {
            rate.current = slow ? 0.92 : 0.72;
            setSlow(!slow);
          }}>{slow ? narrationText.normal : narrationText.slow}</button>
          <button type="button" className={buttonClass + ' disabled:opacity-50'} disabled={!story} onClick={narration.pauseStory}>
            {story?.paused ? narrationText.resume : narrationText.pause}
          </button>
          <button type="button" className={buttonClass} onClick={() => readStory(false)}>{narrationText.replay}</button>
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <button type="button" disabled={step === 0} className={buttonClass + ' disabled:opacity-50'} onClick={() => changeStep(-1)}>{text.lectern.previous}</button>
        {!choosing && (
          <button type="button" className={buttonClass} onClick={() => changeStep(1)}>{text.lectern.next}</button>
        )}
      </div>
    </div>
  );
}

export function MosqueStopActivities({ activity, onLeave, onVisual, tileCompleted, onTileComplete, onComplete, audio, narration, anchors }: CompletionProps & {
  activity: MosquePanelActivity;
  onLeave: () => void;
  onVisual: (visual: MosqueHallVisual) => void;
  tileCompleted: boolean;
  onTileComplete: () => void;
  audio: Pick<MosqueAudio, 'enabled' | 'listen' | 'stopTone' | 'startListeningAmbience'>;
  narration?: MosqueNarration;
  anchors: Ref<Readonly<Record<string, HTMLButtonElement>>>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [calm, setCalm] = useState(false);
  const [observing, setObserving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const sceneAnchors = useRef<Record<string, HTMLButtonElement>>({});
  useImperativeHandle(anchors, () => sceneAnchors.current, []);
  const centered = activity === 'listen';
  const bindAnchor: BindAnchor = (id, element) => {
    if (element) sceneAnchors.current[id] = element;
    else delete sceneAnchors.current[id];
  };
  const finish = useCallback(() => {
    setCompleted(true);
    onComplete();
  }, [onComplete]);
  const finishTile = () => {
    setCompleted(true);
    onTileComplete();
  };
  const stopNarration = narration?.stop;
  const renderHeader = (onListen?: () => void) => (
    <MosqueTeachingHeader
      title={text[activity].title} titleId="mosque-hall-title" titleRef={title}
      narration={narration} onClose={onLeave} onListen={onListen}
      listenDisabled={narration?.status?.owner === 'answer'}
      owners={['panel', 'minbar', 'story', 'listening', 'answer']}
    />
  );
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    title.current?.focus({ preventScroll: true });
    return () => {
      stopNarration?.();
      element.close();
    };
  }, [stopNarration]);

  return (
    <dialog
      ref={dialog} aria-labelledby="mosque-hall-title"
      onCancel={(event) => { event.preventDefault(); onLeave(); }}
      className={'fixed max-w-none text-sm text-[var(--seljuk-navy)] motion-safe:backdrop:transition-colors motion-safe:backdrop:duration-1000' +
        (calm ? ' backdrop:bg-[#0d2528]/45' : ' backdrop:bg-transparent') +
        (observing ? ' inset-0 m-0 h-dvh max-h-none w-screen overflow-hidden border-0 bg-transparent p-0'
          : ' w-[min(22rem,calc(100%-1.5rem))] overflow-y-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 shadow-xl' +
            (centered ? ' inset-0 m-auto max-h-[calc(100dvh-2rem)]' : ' inset-auto right-3 top-[max(3.75rem,env(safe-area-inset-top))] m-0 max-h-[calc(100dvh-max(3.75rem,env(safe-area-inset-top))-1rem)] sm:right-5'))}
    >
      {activity !== 'listen' && activity !== 'compass' && activity !== 'lectern' && activity !== 'minbar' && renderHeader(() => narration?.play(
        activity !== 'inscription' && (completed || (activity === 'tile' && tileCompleted))
          ? [...MOSQUE_NARRATION_LINES[activity], MOSQUE_ACTIVITY_TEXT.reflection]
          : MOSQUE_NARRATION_LINES[activity],
        { owner: 'panel' },
      ))}
      {activity === 'listen' && <Listen
        onCalm={setCalm} onObserveMode={setObserving} bindAnchor={bindAnchor}
        onComplete={onComplete} narration={narration} renderHeader={renderHeader} audio={audio}
      />}
      {activity === 'compass' && <Direction onVisual={onVisual} onComplete={onComplete} narration={narration} renderHeader={renderHeader} />}
      {activity === 'minbar' && <Minbar onComplete={onComplete} narration={narration} renderHeader={renderHeader} />}
      {activity === 'lectern' && <Lectern onComplete={onComplete} narration={narration} renderHeader={renderHeader} />}
      {activity === 'light' && <Light onVisual={onVisual} onComplete={finish} />}
      {activity === 'tile' && <MosqueTileStop completed={tileCompleted} onComplete={finishTile} />}
      {activity === 'inscription' && <MosqueInscriptionStop />}
      {activity === 'minaret' && <MosqueMinaretStop audio={audio} onComplete={finish} />}
    </dialog>
  );
}
