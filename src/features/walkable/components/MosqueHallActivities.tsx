import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowUp, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_COMPASS, MOSQUE_PANEL_TEXT as text, MOSQUE_LECTERN_STORY, MOSQUE_LISTEN_DURATION_MS,
  MOSQUE_MINBAR_SPEAKERS, MOSQUE_MINBAR_TURN_MS, MOSQUE_NARRATION_LINES, MOSQUE_NARRATION_TEXT as narrationText,
  mosqueShadowDivisions,
  type MosquePanelActivity, type MosqueHallVisual, type MosqueLightPosition,
} from '@/src/data/mosque';
import { STUDENT_ATLAS_FRAME, STUDENT_CHARACTERS } from '@/src/data/studentCharacters';
import { MosqueInscriptionStop, MosqueMinaretStop, MosqueTileStop } from './MosqueFinalStops';
import type { MosqueAudio } from '../useMosqueAudio';
import type { MosqueNarration } from '../useMosqueNarration';

const buttonClass = 'min-h-11 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)] aria-pressed:border-[var(--seljuk-teal)] aria-pressed:bg-[var(--seljuk-teal-soft)]';
const lightPositions = ['high', 'low'] as const;

type CompletionProps = { onComplete: () => void };

function Reflection({ children, onComplete }: CompletionProps & { children?: string }) {
  useEffect(onComplete, [onComplete]);
  return (
    <div role="status" className="space-y-1 rounded-xl bg-[var(--stone-cream)] px-3 py-2">
      {children && <p>{children}</p>}
      <p className="font-semibold">{MOSQUE_ACTIVITY_TEXT.reflection}</p>
    </div>
  );
}

function Listen({ onCalm, onComplete, narration }: CompletionProps & { onCalm: (calm: boolean) => void; narration?: MosqueNarration }) {
  const [starting, setStarting] = useState(false);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(MOSQUE_LISTEN_DURATION_MS / 1000);
  const counter = useRef<HTMLSpanElement>(null);
  const { play, stop, setQuiet } = narration ?? {};

  useEffect(() => () => {
    stop?.('listening');
    setQuiet?.(false);
  }, [setQuiet, stop]);

  useEffect(() => {
    if (deadline === null) return;
    counter.current?.focus({ preventScroll: true });
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        setQuiet?.(false);
        play?.([text.listen.invitation, MOSQUE_ACTIVITY_TEXT.reflection], { owner: 'listening' });
        onCalm(false);
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [deadline, onCalm, play, setQuiet]);

  function startListening() {
    const startClock = () => {
      setQuiet?.(true);
      setDeadline(performance.now() + MOSQUE_LISTEN_DURATION_MS);
      onCalm(true);
    };
    setStarting(true);
    if (!play?.([text.listen.instruction], { owner: 'listening', onDone: startClock })) startClock();
  }

  if (deadline === null) {
    return (
      <div className="space-y-3">
        <p>{text.listen.instruction}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass} disabled={starting} onClick={startListening}>{text.listen.start}</button>
          {!starting && narration?.enabled && narration.hasVoice && (
            <button type="button" className={buttonClass} onClick={() => play?.(MOSQUE_NARRATION_LINES.listen, { owner: 'listening' })}>
              {narrationText.listen}
            </button>
          )}
        </div>
      </div>
    );
  }

  const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  return (
    <div className="space-y-3">
      <div className="relative isolate mx-auto grid h-28 w-28 place-items-center text-3xl font-semibold tabular-nums">
        <span aria-hidden="true" className={'absolute inset-0 -z-10 rounded-full bg-[var(--seljuk-teal-soft)]' +
          (seconds > 0 ? ' motion-safe:animate-[pulse_8s_ease-in-out_infinite]' : '')} />
        <span ref={counter} role="timer" aria-label={text.listen.timer} tabIndex={-1}>{clock}</span>
      </div>
      {seconds === 0 && <Reflection onComplete={onComplete}>{text.listen.invitation}</Reflection>}
      {seconds === 0 && narration?.enabled && narration.hasVoice && (
        <button type="button" className={buttonClass} onClick={() => play?.(
          [text.listen.invitation, MOSQUE_ACTIVITY_TEXT.reflection], { owner: 'listening' },
        )}>{narrationText.listen}</button>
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

function Direction({ onVisual, onComplete }: CompletionProps & { onVisual: (visual: MosqueHallVisual) => void }) {
  const [heading, setHeading] = useState(() => {
    const margin = MOSQUE_COMPASS.tolerance + 1;
    return normalizeHeading(mihrabBearing + margin + Math.random() * (360 - 2 * margin));
  });
  const [attempt, setAttempt] = useState<'aim' | 'direction-hint' | 'question' | 'answer-hint' | 'goal'>('aim');
  const [goal, setGoal] = useState<string | null>(null);
  const pointer = useRef<number | null>(null);
  const question = useRef<HTMLHeadingElement>(null);
  const explanation = useRef<HTMLParagraphElement>(null);
  const asking = attempt === 'question' || attempt === 'answer-hint';
  const choosingGoal = attempt === 'goal';

  useEffect(() => {
    onVisual({ kind: 'compass', heading: normalizeHeading(MOSQUE_COMPASS.sceneNorthAngle + heading) });
  }, [heading, onVisual]);

  useEffect(() => {
    if (asking) question.current?.focus({ preventScroll: true });
    if (choosingGoal) explanation.current?.focus({ preventScroll: true });
  }, [asking, choosingGoal]);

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
    setAttempt(Math.abs(difference) <= MOSQUE_COMPASS.tolerance ? 'question' : 'direction-hint');
  }

  if (asking) {
    return (
      <div className="space-y-3">
        <h3 ref={question} tabIndex={-1} className="font-bold">{text.compass.question}</h3>
        <div className="grid gap-2">
          {text.compass.answers.map(({ id, label }) => (
            <button key={id} type="button" className={buttonClass + ' text-left'}
              onClick={() => setAttempt(id === 'mihrab' ? 'goal' : 'answer-hint')}>{label}</button>
          ))}
        </div>
        {attempt === 'answer-hint' && <p role="status">{text.compass.answerHint}</p>}
      </div>
    );
  }

  if (choosingGoal) {
    return (
      <div className="space-y-3">
        <p ref={explanation} tabIndex={-1} className="rounded-xl bg-[var(--stone-cream)] p-3">{text.compass.explanation}</p>
        <h3 className="text-base font-bold">{text.compass.goal}</h3>
        {goal ? (
          <>
            <Reflection onComplete={onComplete}>{goal}</Reflection>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={buttonClass + ' disabled:opacity-60'} disabled aria-describedby="mosque-visit-status">
                {text.compass.visit}
              </button>
              <span id="mosque-visit-status" className="text-xs font-semibold">{text.compass.comingSoon}</span>
            </div>
          </>
        ) : (
          <div className="grid gap-2">
            {text.compass.goals.map((choice) => (
              <button key={choice} type="button" className={buttonClass + ' text-left'} onClick={() => setGoal(choice)}>{choice}</button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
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

function Minbar({ onComplete, narration }: CompletionProps & { narration?: MosqueNarration }) {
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

  if (turn && !active) return (
    <div className="space-y-3">
      <Reflection onComplete={onComplete}>{text.minbar.closing}</Reflection>
      {narration?.enabled && narration.hasVoice && (
        <button type="button" className={buttonClass} onClick={() => play?.(
          [text.minbar.closing, MOSQUE_ACTIVITY_TEXT.reflection], { owner: 'panel' },
        )}>{narrationText.listen}</button>
      )}
    </div>
  );

  const remaining = deadline !== undefined && clock?.deadline === deadline ? clock.seconds : MOSQUE_MINBAR_TURN_MS / 1000;

  return (
    <div className="space-y-3">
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
      {narration?.enabled && narration.hasVoice && (
        <button type="button" className={buttonClass} onClick={active ? speakTurn : () => play?.(
          [text.minbar.title, first ? text.minbar.next : text.minbar.first], { owner: 'minbar' },
        )}>{narrationText.listen}</button>
      )}
    </div>
  );
}

function Lectern({ onComplete, narration }: CompletionProps & { narration?: MosqueNarration }) {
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
        <h3 className="font-bold">{text.lectern.selected}</h3>
        <blockquote className="border-l-2 border-[var(--seljuk-teal)] pl-3">{choice}</blockquote>
        <Reflection onComplete={onComplete} />
        {narration?.enabled && narration.hasVoice && (
          <button type="button" className={buttonClass} onClick={() => narration.play(
            [text.lectern.selected, choice, MOSQUE_ACTIVITY_TEXT.reflection], { owner: 'panel' },
          )}>{narrationText.listen}</button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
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
          <button type="button" className={buttonClass} onClick={() => choosing
            ? narration.play([text.lectern.question, ...MOSQUE_LECTERN_STORY], { owner: 'panel', rate: () => rate.current })
            : readStory(true)}>{narrationText.listen}</button>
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

export function MosqueStopActivities({ activity, onLeave, onVisual, tileCompleted, onTileComplete, onComplete, audio, narration }: CompletionProps & {
  activity: MosquePanelActivity;
  onLeave: () => void;
  onVisual: (visual: MosqueHallVisual) => void;
  tileCompleted: boolean;
  onTileComplete: () => void;
  audio: Pick<MosqueAudio, 'enabled' | 'listen' | 'stopTone'>;
  narration?: MosqueNarration;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [calm, setCalm] = useState(false);
  const [completed, setCompleted] = useState(false);
  const centered = activity === 'listen';
  const finish = useCallback(() => {
    setCompleted(true);
    onComplete();
  }, [onComplete]);
  const finishTile = () => {
    setCompleted(true);
    onTileComplete();
  };
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    title.current?.focus({ preventScroll: true });
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog} aria-labelledby="mosque-hall-title"
      onCancel={(event) => { event.preventDefault(); onLeave(); }}
      className={'fixed w-[min(22rem,calc(100%-1.5rem))] max-w-none overflow-y-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-sm text-[var(--seljuk-navy)] shadow-xl motion-safe:backdrop:transition-colors motion-safe:backdrop:duration-1000' +
        (calm ? ' backdrop:bg-[#0d2528]/45' : ' backdrop:bg-transparent') +
        (centered ? ' inset-0 m-auto max-h-[calc(100dvh-2rem)]' : ' inset-auto right-3 top-[max(3.75rem,env(safe-area-inset-top))] m-0 max-h-[calc(100dvh-max(3.75rem,env(safe-area-inset-top))-1rem)] sm:right-5')}
    >
      <header className="mb-3 flex items-center justify-between gap-3">
        <h2 ref={title} id="mosque-hall-title" tabIndex={-1} className="text-base font-bold">{text[activity].title}</h2>
        <button type="button" className={buttonClass} onClick={onLeave}>{text.leave}</button>
      </header>
      {activity === 'listen' && <Listen onCalm={setCalm} onComplete={onComplete} narration={narration} />}
      {activity === 'compass' && <Direction onVisual={onVisual} onComplete={finish} />}
      {activity === 'minbar' && <Minbar onComplete={onComplete} narration={narration} />}
      {activity === 'lectern' && <Lectern onComplete={onComplete} narration={narration} />}
      {activity === 'light' && <Light onVisual={onVisual} onComplete={finish} />}
      {activity === 'tile' && <MosqueTileStop completed={tileCompleted} onComplete={finishTile} />}
      {activity === 'inscription' && <MosqueInscriptionStop onComplete={onComplete} />}
      {activity === 'minaret' && <MosqueMinaretStop audio={audio} onComplete={finish} />}
      {activity !== 'listen' && activity !== 'lectern' && activity !== 'minbar' && narration?.enabled && narration.hasVoice && (
        <button type="button" className={buttonClass + ' mt-3'} onClick={() => narration.play(
          activity !== 'inscription' && (completed || (activity === 'tile' && tileCompleted))
            ? [...MOSQUE_NARRATION_LINES[activity], MOSQUE_ACTIVITY_TEXT.reflection]
            : MOSQUE_NARRATION_LINES[activity],
          { owner: 'panel' },
        )}>{narrationText.listen}</button>
      )}
    </dialog>
  );
}
