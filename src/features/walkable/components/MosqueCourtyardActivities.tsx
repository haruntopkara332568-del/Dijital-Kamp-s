import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { Check, Droplet, X } from 'lucide-react';
import {
  MOSQUE_ACTIVITY_TEXT as text, MOSQUE_ARCADE_COLUMNS, MOSQUE_DROP_INTERVAL_MS,
  MOSQUE_NARRATION_LINES, MOSQUE_NARRATION_TEXT, MOSQUE_TAPS,
} from '@/src/data/mosque';
import { mosqueDropCount, type MosqueActivitySession, type MosqueFountainSession } from '../useMosqueCourtyardActivities';
import type { MosqueNarration } from '../useMosqueNarration';

const buttonStyle = 'min-h-11 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)]';
const spotStyle = 'pointer-events-auto invisible absolute left-0 top-0 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-[var(--seljuk-navy)] text-base font-bold text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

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

function DropCounter({ startedAt, stoppedAt }: { startedAt: number; stoppedAt?: number }) {
  const [now, setNow] = useState(() => performance.now());
  useEffect(() => {
    if (stoppedAt !== undefined) return;
    const timer = window.setInterval(() => setNow(performance.now()), MOSQUE_DROP_INTERVAL_MS / 4);
    return () => window.clearInterval(timer);
  }, [startedAt, stoppedAt]);

  return (
    <p className="flex items-center justify-between gap-3 rounded-xl border border-[var(--campus-border)] px-3 py-2">
      <span>{text.fountain.counter}</span>
      <strong className="text-lg tabular-nums">{mosqueDropCount(startedAt, stoppedAt ?? now)}</strong>
    </p>
  );
}

export function MosqueCourtyardActivities({
  session, fountainPreview, onClose, onThresholdChoice, onCloseTap, onReplay, onCount, anchors, narration,
}: Props) {
  const panel = useRef<HTMLElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const activityAnchors = useRef<Record<string, HTMLButtonElement>>({});
  useImperativeHandle(anchors, () => activityAnchors.current, []);
  const kind = session?.kind;
  const activeActivity = kind === 'threshold-finished' ? 'threshold' : kind;
  const stopNarration = narration?.stop;
  const fountainStopped = session?.kind === 'fountain' && session.stoppedAt !== undefined;
  const arcadeDone = session?.kind === 'arcade' && session.counted.length === MOSQUE_ARCADE_COLUMNS.length;

  useLayoutEffect(() => {
    if (activeActivity) return () => stopNarration?.('courtyard');
  }, [activeActivity, stopNarration]);

  useEffect(() => {
    if (kind !== 'threshold-finished') panel.current?.focus({ preventScroll: true });
  }, [kind]);

  useEffect(() => {
    if (fountainStopped) replay.current?.focus({ preventScroll: true });
  }, [fountainStopped]);

  const bindAnchor = (id: string, element: HTMLButtonElement | null) => {
    if (element) activityAnchors.current[id] = element;
    else delete activityAnchors.current[id];
  };

  const fountain = kind === 'fountain' ? session : fountainPreview;
  const taps = fountain && fountain.stoppedAt === undefined && MOSQUE_TAPS.map(({ id, label }) => (
    <button key={id} ref={(element) => bindAnchor(id, element)} type="button" className={spotStyle + ' z-30'} aria-label={label} onClick={onCloseTap}>
      <Droplet aria-hidden="true" className="h-4 w-4" />
    </button>
  ));

  if (!session) {
    return fountainPreview && (
      <>
        {taps}
        <aside className="pointer-events-none absolute right-3 top-24 z-20 w-56 rounded-xl bg-[var(--campus-surface)] text-sm text-[var(--seljuk-navy)] shadow-lg sm:right-5 sm:top-20">
          <DropCounter startedAt={fountainPreview.startedAt} stoppedAt={fountainPreview.stoppedAt} />
        </aside>
      </>
    );
  }

  if (session.kind === 'threshold-finished') {
    return (
      <aside className="pointer-events-none absolute inset-x-3 bottom-44 z-30 flex justify-center sm:bottom-20">
        <div role="status" className="rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] px-5 py-3 text-center text-sm text-[var(--seljuk-navy)] shadow-xl">
          <p className="font-bold">{text.threshold.next}</p>
          <p>{text.reflection}</p>
        </div>
      </aside>
    );
  }

  const narrationLines = MOSQUE_NARRATION_LINES[session.kind];
  return (
    <>
      {taps}
      {session.kind === 'arcade' && MOSQUE_ARCADE_COLUMNS.map((column, index) => {
        const counted = session.counted.includes(column.id);
        return (
          <button
            key={column.id} ref={(element) => bindAnchor(column.id, element)} type="button" className={spotStyle}
            aria-label={text.arcade.column + ' ' + (index + 1) + (counted ? ' ' + text.arcade.counted : '')}
            aria-pressed={counted} onClick={() => onCount(column.id)}
          >
            {counted ? <Check aria-hidden="true" className="h-5 w-5" /> : index + 1}
          </button>
        );
      })}
      <section
        ref={panel} tabIndex={-1} aria-labelledby="mosque-activity-title"
        className="pointer-events-auto absolute right-3 top-24 z-20 max-h-[calc(100dvh-7rem)] w-[min(21rem,calc(100%-1.5rem))] overflow-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-sm text-[var(--seljuk-navy)] shadow-xl outline-none sm:right-5 sm:top-20"
      >
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 id="mosque-activity-title" className="text-base font-bold">{text[session.kind].title}</h2>
          <button type="button" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--campus-border)] hover:bg-[var(--campus-surface-muted)]" aria-label={text.close} onClick={() => { stopNarration?.('courtyard'); onClose(); }}>
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        {session.kind === 'threshold' && (
          <div className="space-y-3">
            <p className="font-semibold">{text.threshold.invitation}</p>
            <p>{text.threshold.guestNote}</p>
            <div className="grid grid-cols-2 gap-2">
              {text.threshold.choices.map((choice) => (
                <button key={choice} type="button" className={buttonStyle} onClick={onThresholdChoice}>{choice}</button>
              ))}
            </div>
          </div>
        )}
        {session.kind === 'fountain' && (
          <div className="space-y-3">
            <DropCounter startedAt={session.startedAt} stoppedAt={session.stoppedAt} />
            {fountainStopped ? (
              <>
                <div role="status"><p className="font-bold">{text.fountain.stopped}</p><p>{text.reflection}</p></div>
                <button ref={replay} type="button" className={buttonStyle} onClick={onReplay}>{text.fountain.restart}</button>
              </>
            ) : (
              <button type="button" className={buttonStyle} onClick={onCloseTap}>{text.fountain.closeTap}</button>
            )}
          </div>
        )}
        {session.kind === 'arcade' && (
          <div className="space-y-2">
            <p>{text.arcade.invitation}</p>
            <p role="status" className="text-lg font-bold tabular-nums">{session.counted.length} / {MOSQUE_ARCADE_COLUMNS.length}</p>
            {arcadeDone && (
              <div role="status"><p className="font-bold">{text.arcade.rhythm}</p><p>{text.reflection}</p></div>
            )}
          </div>
        )}
        {narration?.enabled && narration.hasVoice && (
          <button
            type="button" className={buttonStyle + ' mt-3'}
            onClick={() => narration.play(
              fountainStopped || arcadeDone
                ? [...narrationLines, text.reflection]
                : narrationLines,
              { owner: 'courtyard' },
            )}
          >{MOSQUE_NARRATION_TEXT.listen}</button>
        )}
      </section>
    </>
  );
}
