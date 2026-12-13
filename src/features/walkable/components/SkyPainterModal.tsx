import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, RefreshCw, Sparkles } from 'lucide-react';
import { FullscreenButton } from '@/src/components/FullscreenButton';

export const SKY_PAINTER_IFRAME_SRC = '/gokyuzunun-ressami/index.html';
/** Etkinliğin kendi kodu durak çubuğunu doldurana kadar beklenecek en uzun süre. */
export const SKY_PAINTER_READY_TIMEOUT_MS = 10000;
const SKY_PAINTER_READY_POLL_MS = 250;

/**
 * Sayfa iskeleti (#uygulama, #durak-cubugu) HTML'de hazır gelir; asıl kod çalışınca
 * durak çubuğu düğmelerle dolar. Çubuk boş kalırsa etkinliğin kodu çalışmamış demektir.
 */
function skyPainterStopsRendered(doc: Document): boolean | null {
  const stops = doc.getElementById('durak-cubugu');
  if (!stops) return null;
  return stops.childElementCount > 0;
}

export interface SkyPainterModalProps {
  onClose: () => void;
}

/**
 * Yerden Göklere — Yıldızlar ve Takımyıldızları bölümü için tam ekran
 * "Gökyüzünün Ressamı" (Sky Painter) etkileşim katmanı.
 * - Yalnızca açıldığında yüklenir, kapandığında DOM'dan kaldırılır (ses/WebGL/animasyon durur).
 * - Kampüse yeni paket eklemez; derlenmiş çıktıyı aynı alan adından sandboxed iframe ile açar.
 */
export function SkyPainterModal({ onClose }: SkyPainterModalProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const readyPollRef = useRef<number | null>(null);

  const stopReadyPoll = useCallback(() => {
    if (readyPollRef.current !== null) {
      window.clearInterval(readyPollRef.current);
      readyPollRef.current = null;
    }
  }, []);

  useEffect(() => stopReadyPoll, [stopReadyPoll]);

  const stopFrameActivity = useCallback(() => {
    try {
      const win = iframeRef.current?.contentWindow;
      win?.speechSynthesis?.cancel();
    } catch {
      // Farklı bağlam veya kapalı pencere durumunda sessizce geç
    }
  }, []);

  const handleClose = useCallback(() => {
    stopFrameActivity();
    onClose();
  }, [onClose, stopFrameActivity]);

  // Esc ile kapatma ve kampüs kısayollarının arkada tetiklenmesini engelleme
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      stopFrameActivity();
    };
  }, [handleClose, stopFrameActivity]);

  // Aynı alan adındaki iframe yüklenince odak ver ve Esc dinleyicisi bağla
  const handleIframeLoad = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;

    try {
      const doc = frame.contentDocument;
      const hasSkyPainterRoot = Boolean(doc?.getElementById('uygulama'));
      if (doc && !hasSkyPainterRoot) {
        setLoadState('error');
        return;
      }

      const win = frame.contentWindow;
      if (win) {
        const handleFrameKeyDown = (event: KeyboardEvent) => {
          if (event.key !== 'Escape') return;
          const innerModal = doc?.getElementById('modal-katmani');
          const innerModalOpen = Boolean(innerModal && !innerModal.classList.contains('gizli'));
          if (!innerModalOpen) {
            event.preventDefault();
            handleClose();
          }
        };
        win.addEventListener('keydown', handleFrameKeyDown);
      }
    } catch {
      // Same-origin erişimi kısıtlıysa iframe içeriğini göstermeye devam et
    }

    const markReady = () => {
      setLoadState('ready');
      frame.focus();
    };

    stopReadyPoll();
    let rendered: boolean | null = null;
    try {
      rendered = frame.contentDocument ? skyPainterStopsRendered(frame.contentDocument) : null;
    } catch {
      rendered = null;
    }
    if (rendered !== false) {
      markReady();
      return;
    }

    // Etkinliğin kodu henüz durakları çizmedi: kısa aralıklarla bak, süre dolarsa hata göster.
    const startedAt = Date.now();
    readyPollRef.current = window.setInterval(() => {
      let nowRendered: boolean | null = null;
      try {
        const doc = iframeRef.current?.contentDocument;
        nowRendered = doc ? skyPainterStopsRendered(doc) : null;
      } catch {
        nowRendered = null;
      }
      if (nowRendered !== false) {
        stopReadyPoll();
        markReady();
      } else if (Date.now() - startedAt >= SKY_PAINTER_READY_TIMEOUT_MS) {
        stopReadyPoll();
        setLoadState('error');
      }
    }, SKY_PAINTER_READY_POLL_MS);
  }, [handleClose, stopReadyPoll]);

  const handleIframeError = useCallback(() => {
    setLoadState('error');
  }, []);

  const handleRetry = useCallback(() => {
    stopReadyPoll();
    setLoadState('loading');
    setRetryKey((k) => k + 1);
  }, [stopReadyPoll]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gökyüzünün Ressamı"
      data-testid="sky-painter-overlay"
      className="fixed inset-0 z-50 flex flex-col bg-[#050a1e] text-[#f8fafc]"
    >
      {/* Üst kontrol çubuğu: Belirgin Gözlemevine Dön + Tam Ekran */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#38bdf8]/30 bg-[#0b1430]/95 px-3 py-2 sm:px-4 phone:h-12 phone:justify-start phone:border-b-0 phone:px-2 phone:py-0">
        <button
          type="button"
          onClick={handleClose}
          data-testid="sky-painter-close-btn"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#fbbf24]/70 bg-[#172855] px-4 py-2 text-sm font-bold text-[#fef3c7] transition-colors hover:bg-[#213874] phone:h-12 phone:shrink-0 phone:px-3 phone:py-0"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Gözlemevine Dön</span>
        </button>

        <div className="hidden items-center gap-2 text-sm font-bold text-[#e0f2fe] sm:flex phone:flex phone:min-w-0">
          <Sparkles className="h-4 w-4 text-[#fbbf24]" aria-hidden="true" />
          <span className="phone:truncate">Gökyüzünün Ressamı</span>
          <span className="text-xs font-normal text-[#94a3b8] phone:hidden">(Esc ile kapat)</span>
        </div>

        <FullscreenButton className="phone:hidden" />
      </div>

      {/* İçerik Alanı */}
      <div className="relative flex-1 overflow-hidden bg-[#050a1e]">
        {loadState === 'error' ? (
          <div
            role="alert"
            className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center"
          >
            <p className="max-w-md text-base font-semibold text-[#fef3c7]">
              Gökyüzünün Ressamı şu anda yüklenemedi. Lütfen yeniden dene veya kampüse dön.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-[#0284c7] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0369a1]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Yeniden dene</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-[#fbbf24]/60 bg-[#172855] px-5 py-2.5 text-sm font-bold text-[#fef3c7] hover:bg-[#213874]"
              >
                <span>Gözlemevine Dön</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {loadState === 'loading' && (
              <div
                role="status"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#050a1e]/80 text-sm font-semibold text-[#bae6fd]"
              >
                Gökyüzünün Ressamı hazırlanıyor…
              </div>
            )}
            <iframe
              key={retryKey}
              ref={iframeRef}
              title="Gökyüzünün Ressamı"
              src={SKY_PAINTER_IFRAME_SRC}
              sandbox="allow-scripts allow-same-origin"
              allow="fullscreen"
              onLoad={handleIframeLoad}
              onError={handleIframeError}
              className="block h-full w-full border-0 bg-[#050a1e]"
            />
          </>
        )}
      </div>
    </div>
  );
}
