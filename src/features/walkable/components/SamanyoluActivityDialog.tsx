import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FullscreenButton } from '@/src/components/FullscreenButton';

const ACTIVITY_URL = '/samanyolu/index.html';
const TITLE = 'Samanyolu’nda Yolculuk: Evimizin Galaktik Adresi';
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
    const frame = frameRef.current;
    const frameWindow = frame?.contentWindow;
    if (status !== 'ready' || !frame || !frameWindow) return;
    frame.focus();

    // Etkinlik kendi kartını veya ekranını kapattıysa (defaultPrevented) kampüs katmanı açık kalır.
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
      aria-labelledby="samanyolu-activity-title"
      className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none overflow-hidden border-0 bg-slate-950 p-0 text-slate-100"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-[#38bdf8]/30 bg-[#0b1430] pt-[max(0.25rem,env(safe-area-inset-top))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-1 pl-[max(0.75rem,env(safe-area-inset-left))]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 shrink-0 cursor-pointer rounded-xl border border-[#fbbf24]/70 bg-[#172855] px-4 text-lg font-bold text-[#fef3c7] hover:bg-[#213874]"
          >
            Gözlemevine Dön
          </button>
          <h2 id="samanyolu-activity-title" className="min-w-0 flex-1 text-center text-lg font-bold leading-tight text-[#fef3c7]">
            {TITLE}
          </h2>
          <FullscreenButton showText={false} className="phone:hidden" />
        </header>
        <div className="relative min-h-0 flex-1">
          {status !== 'error' && (
            <iframe
              ref={frameRef}
              src={ACTIVITY_URL}
              title={TITLE}
              sandbox="allow-scripts allow-same-origin"
              onLoad={handleLoad}
              onError={() => setStatus('error')}
              className={`absolute inset-0 h-full w-full border-0 ${status === 'loading' ? 'invisible' : ''}`}
            />
          )}
          {status === 'loading' && (
            <p role="status" className="grid h-full place-items-center p-4 text-center text-lg">
              Yolculuk yükleniyor…
            </p>
          )}
          {status === 'error' && (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center text-lg">
              <p role="alert">Samanyolu’nda Yolculuk yüklenemedi.</p>
              <button
                type="button"
                onClick={() => setStatus('loading')}
                className="min-h-12 cursor-pointer rounded-xl bg-slate-100 px-4 font-bold text-slate-950 hover:bg-white"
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
