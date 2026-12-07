import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const ACTIVITY_URL = '/samanyolu/index.html';
const LOAD_TIMEOUT_MS = 12_000;

export default function SamanyoluActivityDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => setStatus('error'), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  useEffect(() => {
    if (status !== 'ready') return;
    const frameDocument = frameRef.current?.contentDocument;
    if (!frameDocument) return;

    function handleFrameEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    }

    frameDocument.addEventListener('keydown', handleFrameEscape, true);
    return () => frameDocument.removeEventListener('keydown', handleFrameEscape, true);
  }, [onClose, status]);

  function handleLoad() {
    // An iframe can dispatch load for a fallback page or a page whose scripts failed.
    const stationTitle = frameRef.current?.contentDocument?.getElementById('station-title');
    setStatus(stationTitle ? 'ready' : 'error');
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="samanyolu-activity-title"
      className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-slate-950 p-0 text-slate-100"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-slate-700 bg-slate-900 pt-[max(0.25rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-1 pl-[max(0.75rem,env(safe-area-inset-left))]">
          <h2 id="samanyolu-activity-title" className="text-sm font-semibold sm:text-base">
            Samanyolu’nda Yolculuk
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-lg bg-slate-100 px-4 text-sm font-bold text-slate-950 hover:bg-white"
          >
            Kampüse Dön
          </button>
        </header>
        <div className="relative min-h-0 flex-1">
          {status !== 'error' && (
            <iframe
              ref={frameRef}
              src={ACTIVITY_URL}
              title="Samanyolu’nda Yolculuk"
              sandbox="allow-scripts allow-same-origin"
              allowFullScreen
              onLoad={handleLoad}
              onError={() => setStatus('error')}
              className={`absolute inset-0 h-full w-full border-0 ${status === 'loading' ? 'invisible' : ''}`}
            />
          )}
          {status === 'loading' && (
            <p role="status" className="grid h-full place-items-center p-4 text-center">
              Yolculuk yükleniyor…
            </p>
          )}
          {status === 'error' && (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center">
              <p role="alert">Samanyolu’nda Yolculuk yüklenemedi.</p>
              <button
                type="button"
                onClick={() => setStatus('loading')}
                className="min-h-11 rounded-lg bg-slate-100 px-4 text-sm font-bold text-slate-950 hover:bg-white"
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
