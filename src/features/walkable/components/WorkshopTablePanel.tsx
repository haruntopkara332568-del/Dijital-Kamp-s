import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { ExternalLink, Loader2, RotateCcw } from 'lucide-react';
import { WORKSHOP_ACTIVITIES, type WorkshopActivity } from '@/src/data/workshopActivities';
import './workshopTablePanel.css';

const LOAD_TIMEOUT_MS = 12_000;

interface WorkshopTablePanelProps {
  panelRef: Ref<HTMLDivElement>;
  onLeave: () => void;
}

export function WorkshopTablePanel({ panelRef, onLeave }: WorkshopTablePanelProps) {
  const [selectedActivity, setSelectedActivity] = useState<WorkshopActivity | null>(() =>
    WORKSHOP_ACTIVITIES.length === 1 ? WORKSHOP_ACTIVITIES[0] : null,
  );
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadKey, setReloadKey] = useState(0);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeActivity = selectedActivity ?? WORKSHOP_ACTIVITIES[0];

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // Açılışta ve tekrar denemede 12 saniyelik yükleme zaman aşımı ve odak aktarımı
  useEffect(() => {
    if (!activeActivity || loadStatus !== 'loading') return;

    iframeRef.current?.focus();

    const timer = window.setTimeout(() => {
      setLoadStatus('error');
    }, LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timer);
  }, [activeActivity, loadStatus, reloadKey]);

  const handleIframeLoad = () => {
    setLoadStatus('ready');
    iframeRef.current?.focus();
  };

  const handleIframeError = () => {
    setLoadStatus('error');
  };

  const handleRetry = () => {
    setLoadStatus('loading');
    setReloadKey((prev) => prev + 1);
  };

  const handleStageMouseDown = () => {
    iframeRef.current?.focus();
  };

  // Gelecekte birden fazla etkinlik eklenirse seçim işlevi korunur; tek kayıtta doğrudan açılır
  void setSelectedActivity;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="workshop-table-heading"
      className="workshop-table-dialog"
      onCancel={(event) => {
        // Esc tuşu kampüs çıkışına bağlanmaz; oyun kendi Esc kullanımını yönetebilir
        event.preventDefault();
      }}
    >
      <div ref={panelRef} className="workshop-game-shell">
        <header className="workshop-game-header">
          <h2 id="workshop-table-heading" className="workshop-game-title">
            {activeActivity.name}
          </h2>
          <div className="workshop-game-actions">
            {/* Oyun çerçevede açılmazsa (boş ya da "reddedildi" sayfası) çocuğun her zaman bir çıkış yolu olsun */}
            <a
              href={activeActivity.url}
              target="_blank"
              rel="noopener noreferrer"
              className="workshop-game-exit-btn workshop-game-newtab-link"
              data-testid="workshop-open-new-tab"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="workshop-game-newtab-text">Yeni sekmede aç</span>
            </a>
            <button
              type="button"
              onClick={onLeave}
              className="workshop-game-exit-btn"
            >
              Masadan ayrıl
            </button>
          </div>
        </header>

        <div className="workshop-game-stage" onMouseDown={handleStageMouseDown}>
          <iframe
            key={`${activeActivity.id}-${reloadKey}`}
            ref={iframeRef}
            src={activeActivity.url}
            title={activeActivity.name}
            allowFullScreen
            allow="fullscreen; autoplay"
            sandbox="allow-scripts allow-same-origin allow-forms"
            referrerPolicy="no-referrer"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            className="workshop-game-frame"
          />

          {loadStatus === 'loading' && (
            <div role="status" aria-live="polite" className="workshop-game-overlay">
              <Loader2 className="workshop-game-spinner" aria-hidden="true" />
              <p className="workshop-game-status-text">{activeActivity.name} yükleniyor…</p>
            </div>
          )}

          {loadStatus === 'error' && (
            <div role="alert" className="workshop-game-overlay">
              <p className="workshop-game-status-text">Oyun yüklenemedi</p>
              <div className="workshop-game-actions">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="workshop-game-retry-btn"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  <span>Tekrar dene</span>
                </button>
                <a
                  href={activeActivity.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="workshop-game-exit-btn"
                >
                  <ExternalLink className="size-4" aria-hidden="true" />
                  <span>Oyunu yeni sekmede aç</span>
                </a>
              </div>
              <p className="workshop-game-status-text workshop-game-status-hint">
                Oyun boş görünürse ya da açılmazsa yeni sekmede açabilirsin.
              </p>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
