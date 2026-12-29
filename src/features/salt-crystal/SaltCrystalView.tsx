import { useEffect, useRef, useState } from 'react';
import { Box, Minus, Pause, Plus, RotateCw, X } from 'lucide-react';
import { SALT_CRYSTAL_TEXT as T } from '@/src/data/saltCrystal';
import { isReducedMotion } from '@/src/services/accessibilityRuntime';
import { arErrorText, arFailed, currentArViewer, openQuickLook, reportsArSupport, sceneViewerHref } from './augmentedReality';
import { startCrystalAr, type ArPhase, type CrystalArHandle } from './crystalArSession';
import { SaltCrystalCanvas } from './SaltCrystalCanvas';

const AR_BUTTON =
  'inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--seljuk-teal)] px-5 py-3 text-lg font-bold text-white hover:bg-[var(--seljuk-teal-hover)] sm:w-auto';

const ALERT = 'rounded-lg border-l-4 border-[var(--terracotta)] bg-[var(--campus-surface)] px-3 py-2 text-base leading-relaxed';

const OVERLAY_BUTTON =
  'inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-2 border-white/70 bg-[#12323f] px-4 text-lg font-bold text-white';

/** Android'de Chrome'un içinde açılan kamera görünümü. */
function CameraPlacement() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<CrystalArHandle | null>(null);
  const [status, setStatus] = useState<'idle' | 'opening' | ArPhase>('idle');
  const [error, setError] = useState<string>();
  const inCamera = status !== 'idle' && status !== 'opening';

  useEffect(() => () => handleRef.current?.end(), []);

  const open = async () => {
    if (!overlayRef.current || status !== 'idle') return;
    setError(undefined);
    setStatus('opening');
    try {
      handleRef.current = await startCrystalAr({
        overlay: overlayRef.current,
        onPhase: setStatus,
        onEnd: () => {
          handleRef.current = null;
          setStatus('idle');
        },
      });
    } catch (reason) {
      console.warn('[tuz-kristali] Kamera görünümü açılamadı.', reason);
      setStatus('idle');
      setError(arErrorText(reason));
    }
  };

  return (
    <>
      <button type="button" onClick={() => void open()} disabled={status !== 'idle'} className={AR_BUTTON + ' disabled:opacity-70'}>
        <Box className="size-6" aria-hidden="true" />
        {status === 'idle' ? T.ar.button : T.ar.opening}
      </button>
      {error && <p role="alert" className={ALERT}>{error}</p>}
      {/* Kamera açıkken Chrome bu katmanı görüntünün üstünde tam ekran gösterir. */}
      <div
        ref={overlayRef}
        aria-hidden={!inCamera}
        className={'fixed inset-0 z-50 flex touch-none flex-col items-center justify-between gap-4 p-4 select-none ' + (inCamera ? '' : 'pointer-events-none invisible')}
      >
        <p role="status" className="mt-[env(safe-area-inset-top)] max-w-md rounded-xl bg-[#12323f] px-4 py-3 text-center text-lg font-semibold text-white">
          {inCamera ? T.ar.phases[status] : ''}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pb-[env(safe-area-inset-bottom)]">
          {status === 'placed' && (
            <>
              <button type="button" onClick={() => handleRef.current?.resize(1 / 1.25)} className={OVERLAY_BUTTON}>
                <Minus className="size-5" aria-hidden="true" />{T.ar.smaller}
              </button>
              <button type="button" onClick={() => handleRef.current?.resize(1.25)} className={OVERLAY_BUTTON}>
                <Plus className="size-5" aria-hidden="true" />{T.ar.bigger}
              </button>
            </>
          )}
          <button type="button" onClick={() => handleRef.current?.end()} className={OVERLAY_BUTTON}>
            <X className="size-5" aria-hidden="true" />{T.ar.close}
          </button>
        </div>
      </div>
    </>
  );
}

function PlaceOnTable() {
  const [viewer] = useState(currentArViewer);
  /** `null`: henüz bilinmiyor; `undefined`: tarayıcıda WebXR yok. */
  const [supported, setSupported] = useState<boolean | undefined | null>(null);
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
  const canPlace = viewer === 'quick-look' || (viewer === 'scene-viewer' && supported !== null && supported !== false);

  return (
    <section aria-labelledby="salt-crystal-ar" className="space-y-3 rounded-2xl border border-[var(--campus-border)] bg-[var(--seljuk-teal-soft)] p-4">
      <h2 id="salt-crystal-ar" className="text-lg font-bold text-[var(--seljuk-navy)]">{T.ar.title}</h2>
      {failed && <p role="alert" className={ALERT}>{T.ar.failedViewer}</p>}
      {viewer === null && (
        <p className="text-base leading-relaxed">
          {T.ar.otherDevice} <strong className="break-words text-[var(--seljuk-navy)]">{T.ar.address}</strong>
        </p>
      )}
      {viewer === 'scene-viewer' && supported === null && <p role="status" className="text-base">{T.ar.checking}</p>}
      {viewer === 'scene-viewer' && supported === false && <p className="text-base leading-relaxed">{T.ar.unsupported}</p>}
      {viewer === 'scene-viewer' && supported === true && <CameraPlacement />}
      {viewer === 'scene-viewer' && supported === undefined && (
        <>
          <a href={sceneViewerHref(window.location.origin)} className={AR_BUTTON}>{label}</a>
          <p className="text-base leading-relaxed">{T.ar.otherBrowser}</p>
        </>
      )}
      {viewer === 'quick-look' && <button type="button" onClick={openQuickLook} className={AR_BUTTON}>{label}</button>}
      {canPlace && (
        <>
          <p className="text-base leading-relaxed">{T.ar.how}</p>
          <p className="text-sm leading-relaxed text-[var(--campus-ink-muted)]">{T.ar.privacy}</p>
        </>
      )}
    </section>
  );
}

/** Kristalin kendisi ve öğrenci metni; hem Tasarım Atölyesi'ndeki masa hem de /tuz-kristali sayfası bunu kullanır. */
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
