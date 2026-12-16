import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const ACTIVITY_URL = '/gunes-sistemi/index.html';
const TITLE = 'Güneş Sistemi Kâşifi';
/** Bu süreden sonra hata yerine "hâlâ hazırlanıyor" denir; yavaş tahtada etkinlik açılmak üzere olabilir. */
const SLOW_NOTICE_MS = 20_000;
/** Ancak bu süre de dolarsa yüklenemedi sayılır. */
const LOAD_TIMEOUT_MS = 60_000;

/**
 * Güneş Sistemi Kâşifi'ni tam ekran katmanda açar. İframe yalnız bu pencere açıkken vardır;
 * kapanınca animasyon, WebGL ve sesler de sona erer.
 */
export default function SolarSystemActivityDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<'loading' | 'slow' | 'ready' | 'error'>('loading');

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const waiting = status === 'loading' || status === 'slow';

  useEffect(() => {
    if (!waiting) return;
    const slowTimer = window.setTimeout(
      () => setStatus((current) => (current === 'loading' ? 'slow' : current)),
      SLOW_NOTICE_MS,
    );
    const errorTimer = window.setTimeout(
      () => setStatus((current) => (current === 'loading' || current === 'slow' ? 'error' : current)),
      LOAD_TIMEOUT_MS,
    );
    return () => {
      window.clearTimeout(slowTimer);
      window.clearTimeout(errorTimer);
    };
  }, [waiting]);

  useEffect(() => {
    const frame = frameRef.current;
    const frameWindow = frame?.contentWindow;
    if (status !== 'ready' || !frame || !frameWindow) return;
    frame.focus();

    // Etkinlik kendi penceresini veya kartını kapattıysa (defaultPrevented) kampüs katmanı açık kalır.
    function handleFrameEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      onClose();
    }

    frameWindow.addEventListener('keydown', handleFrameEscape);
    return () => frameWindow.removeEventListener('keydown', handleFrameEscape);
  }, [onClose, status]);

  function handleLoad() {
    // Yedek sayfa veya betiği çalışmayan bir yanıt da "load" üretir; hazır işaretine bakılır.
    const ready = frameRef.current?.contentDocument?.documentElement.dataset.ready === 'true';
    setStatus(ready ? 'ready' : 'error');
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="solar-system-activity-title"
      className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-slate-950 p-0 text-slate-100"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-slate-700 bg-slate-900 pt-[max(0.25rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-1 pl-[max(0.75rem,env(safe-area-inset-left))]">
          <h2 id="solar-system-activity-title" className="text-sm font-semibold sm:text-base">
            {TITLE}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 rounded-lg bg-slate-100 px-5 text-base font-bold text-slate-950 hover:bg-white"
          >
            Gözlemevine Dön
          </button>
        </header>
        <div className="relative min-h-0 flex-1">
          {status !== 'error' && (
            <iframe
              ref={frameRef}
              src={ACTIVITY_URL}
              title={TITLE}
              sandbox="allow-scripts allow-same-origin"
              allow="fullscreen"
              onLoad={handleLoad}
              onError={() => setStatus('error')}
              className={`absolute inset-0 h-full w-full border-0 ${status === 'loading' || status === 'slow' ? 'invisible' : ''}`}
            />
          )}
          {(status === 'loading' || status === 'slow') && (
            <p role="status" className="absolute inset-0 grid place-items-center p-4 text-center">
              {status === 'slow'
                ? 'Güneş Sistemi hâlâ hazırlanıyor. Bu tahtada biraz uzun sürebilir, lütfen bekle…'
                : 'Güneş Sistemi yükleniyor…'}
            </p>
          )}
          {status === 'error' && (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center">
              <p role="alert">Güneş Sistemi Kâşifi yüklenemedi.</p>
              <button
                type="button"
                onClick={() => setStatus('loading')}
                className="min-h-12 rounded-lg bg-slate-100 px-4 text-sm font-bold text-slate-950 hover:bg-white"
              >
                Yeniden dene
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
