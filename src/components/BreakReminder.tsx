import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Droplets, Leaf } from 'lucide-react';
import { BREAK_REMINDER_TEXT as T } from '@/src/data/breakReminderContent';
import { breakController, useBreakPhase } from '@/src/services/breakReminder';

const BUTTON_BASE =
  'min-h-12 min-w-12 px-5 rounded-xl border-2 text-base font-bold cursor-pointer transition-colors focus-visible:outline-3 focus-visible:outline-offset-2';

/** Etkin kullanım dolunca doğal bir anda çıkan nazik mola kartı ve sakin dinlenme ekranı. */
export function BreakReminder({ enabled }: { enabled: boolean }) {
  const phase = useBreakPhase();

  useEffect(() => {
    if (!enabled) return;
    breakController.start();
    return () => breakController.stop();
  }, [enabled]);

  // Kart veya dinlenme ekranı açıkken arkadaki sayfa odak ve okuyucu için kapalı olur.
  useEffect(() => {
    if (phase === 'idle') return;
    const root = document.getElementById('root');
    root?.setAttribute('inert', '');
    return () => root?.removeAttribute('inert');
  }, [phase]);

  if (phase === 'idle' || typeof document === 'undefined') return null;
  return createPortal(phase === 'card' ? <BreakCard /> : <RestScreen />, document.body);
}

function useFocusOnOpen(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      if (previous && document.contains(previous)) previous.focus?.();
    };
  }, [ref]);
}

function useEscape(onEscape: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onEscape();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onEscape]);
}

function BreakCard() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useFocusOnOpen(ref);
  useEscape(() => breakController.continuePlaying());

  return (
    <div className="fixed inset-0 z-[1100] flex items-end justify-center bg-[var(--seljuk-navy)]/35 p-3 sm:items-center sm:p-6">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-desc`}
        data-testid="break-card"
        className="w-full max-w-sm rounded-2xl border-2 border-[var(--seljuk-teal)] bg-[var(--campus-surface)] p-4 text-[var(--campus-ink)] shadow-2xl sm:p-5"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--seljuk-teal-soft)] text-[var(--seljuk-teal)]"
          >
            <Droplets className="size-5" />
          </span>
          <div className="min-w-0">
            <h2 id={`${id}-title`} className="text-lg font-bold text-[var(--seljuk-navy)]">
              {T.card.title}
            </h2>
            <p id={`${id}-desc`} className="mt-1 text-sm text-[var(--campus-ink-muted)]">
              {T.card.description}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="button"
            onClick={() => breakController.continuePlaying()}
            className={`${BUTTON_BASE} border-[var(--seljuk-teal)] bg-[var(--seljuk-teal)] text-white hover:bg-[var(--seljuk-teal-hover)] focus-visible:outline-[var(--seljuk-teal)]`}
          >
            {T.card.continue}
          </button>
          <button
            type="button"
            onClick={() => breakController.startRest()}
            className={`${BUTTON_BASE} border-[var(--campus-border)] bg-[var(--stone-cream)] text-[var(--seljuk-navy)] hover:bg-[var(--campus-surface-muted)] focus-visible:outline-[var(--seljuk-teal)]`}
          >
            {T.card.rest}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Süre, geri sayım veya ilerleme göstermeyen, yumuşak renkli tam ekran dinlenme. */
function RestScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useFocusOnOpen(ref);
  useEscape(() => breakController.finishRest());

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-message`}
      data-testid="break-rest"
      className="fixed inset-0 z-[1100] flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-[var(--seljuk-teal-soft)] to-[var(--courtyard-sage-soft)] p-6 text-center"
    >
      <span
        aria-hidden="true"
        className="inline-flex size-20 items-center justify-center rounded-full bg-[var(--campus-surface)]/80 text-[var(--courtyard-sage)]"
      >
        <Leaf className="size-10" />
      </span>
      <p id={`${id}-message`} className="max-w-xs text-xl font-bold text-[var(--seljuk-navy)]">
        {T.rest.message}
      </p>
      <button
        type="button"
        onClick={() => breakController.finishRest()}
        className={`${BUTTON_BASE} border-[var(--seljuk-teal)] bg-[var(--seljuk-teal)] text-white hover:bg-[var(--seljuk-teal-hover)] focus-visible:outline-[var(--seljuk-teal)]`}
      >
        {T.rest.ready}
      </button>
    </div>
  );
}
