import { useEffect, useState } from 'react';
import { Box, Pause, RotateCw } from 'lucide-react';
import { SALT_CRYSTAL_TEXT as T } from '@/src/data/saltCrystal';
import { isReducedMotion } from '@/src/services/accessibilityRuntime';
import { arFailed, currentArViewer, openQuickLook, reportsArSupport, sceneViewerHref } from './augmentedReality';
import { SaltCrystalCanvas } from './SaltCrystalCanvas';

const AR_BUTTON =
  'inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--seljuk-teal)] px-5 py-3 text-lg font-bold text-white hover:bg-[var(--seljuk-teal-hover)] sm:w-auto';

function PlaceOnTable() {
  const [viewer] = useState(currentArViewer);
  const [supported, setSupported] = useState<boolean>();
  const [failed] = useState(() => arFailed(window.location.search));

  useEffect(() => {
    if (viewer !== 'scene-viewer') return;
    let active = true;
    void reportsArSupport().then((answer) => { if (active) setSupported(answer); });
    return () => { active = false; };
  }, [viewer]);

  const label = (
    <>
      <Box className="size-6" aria-hidden="true" />
      {T.ar.button}
    </>
  );

  return (
    <section aria-labelledby="salt-crystal-ar" className="space-y-3 rounded-2xl border border-[var(--campus-border)] bg-[var(--seljuk-teal-soft)] p-4">
      <h2 id="salt-crystal-ar" className="text-lg font-bold text-[var(--seljuk-navy)]">{T.ar.title}</h2>
      {failed && (
        <p role="alert" className="rounded-lg border-l-4 border-[var(--terracotta)] bg-[var(--campus-surface)] px-3 py-2 text-base">{T.ar.failed}</p>
      )}
      {viewer === null ? (
        <p className="text-base leading-relaxed">
          {T.ar.otherDevice} <strong className="break-words text-[var(--seljuk-navy)]">{T.ar.address}</strong>
        </p>
      ) : (
        <>
          {viewer === 'scene-viewer'
            ? <a href={sceneViewerHref(window.location.origin)} className={AR_BUTTON}>{label}</a>
            : <button type="button" onClick={openQuickLook} className={AR_BUTTON}>{label}</button>}
          <p className="text-base leading-relaxed">{T.ar.how}</p>
          <p className="text-sm leading-relaxed text-[var(--campus-ink-muted)]">
            {supported === false ? T.ar.unsupported : T.ar.maybeUnsupported}
          </p>
          <p className="text-sm leading-relaxed text-[var(--campus-ink-muted)]">{T.ar.privacy}</p>
        </>
      )}
    </section>
  );
}

/** Kristalin kendisi ve öğrenci metni; hem salondaki pencere hem de /tuz-kristali sayfası bunu kullanır. */
export function SaltCrystalView() {
  const [spinning, setSpinning] = useState(() => !isReducedMotion());
  const SpinIcon = spinning ? Pause : RotateCw;

  return (
    <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-2 lg:items-start">
      <div className="space-y-2 lg:sticky lg:top-6">
        <div className="relative h-[min(46dvh,24rem)] overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_38%,#2b6474,#12323f_72%)] lg:h-[min(62dvh,34rem)]">
          <SaltCrystalCanvas spinning={spinning} onGrab={() => setSpinning(false)} />
          <button
            type="button"
            onClick={() => setSpinning((value) => !value)}
            className="absolute right-3 bottom-3 inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-white/50 bg-[#12323f] px-4 text-base font-semibold text-white hover:bg-[#1c4a5a]"
          >
            <SpinIcon className="size-5" aria-hidden="true" />
            {spinning ? T.stop : T.spin}
          </button>
        </div>
        <p className="text-base font-semibold text-[var(--seljuk-navy)]">{T.modelNote}</p>
        <p className="text-sm text-[var(--campus-ink-muted)]">{T.dragHint}</p>
      </div>

      <div className="space-y-5">
        <PlaceOnTable />

        <section aria-labelledby="salt-crystal-steps" className="space-y-3">
          <h2 id="salt-crystal-steps" className="text-lg font-bold text-[var(--seljuk-navy)]">{T.stepsTitle}</h2>
          <ol className="list-decimal space-y-2 pl-6 text-base leading-relaxed marker:font-bold marker:text-[var(--seljuk-teal)]">
            {T.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <details className="rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)]">
            <summary className="flex min-h-[48px] cursor-pointer items-center px-4 font-semibold text-[var(--seljuk-teal-shade)]">{T.answerTitle}</summary>
            <p className="px-4 pb-4 text-base">{T.answer}</p>
          </details>
        </section>

        <section aria-labelledby="salt-crystal-fact" className="space-y-2">
          <h2 id="salt-crystal-fact" className="text-lg font-bold text-[var(--seljuk-navy)]">{T.factTitle}</h2>
          <p className="text-base leading-relaxed">{T.fact}</p>
        </section>
      </div>
    </div>
  );
}
