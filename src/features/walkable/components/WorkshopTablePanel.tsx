import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { ArrowLeft, ExternalLink, Loader2, RotateCcw } from 'lucide-react';
import { FRACTIONS_GAME, WORKSHOP_ACTIVITIES, WORKSHOP_TABLE_TEXT as T, type WorkshopActivityId } from '@/src/data/workshopActivities';
import { SaltCrystalView } from '@/src/features/salt-crystal/SaltCrystalView';
import { useExternalFrame } from '@/src/hooks/useExternalFrame';
import './workshopTablePanel.css';

interface WorkshopTablePanelProps {
  panelRef: Ref<HTMLDivElement>;
  onLeave: () => void;
}

/** Kartların çizimleri: dört eş parçasından biri boyalı kare ve saydam küp. */
function ActivityArt({ id }: { id: WorkshopActivityId }) {
  return (
    <svg viewBox="0 0 120 96" aria-hidden="true" className="workshop-choice-art">
      {id === 'tuz-kristali' ? (
        <g stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round">
          <path d="M60 10 94 27 60 44 26 27Z" fill="#dff3f6" />
          <path d="M26 27 60 44V86L26 69Z" fill="#a9d3dc" />
          <path d="M94 27 60 44V86L94 69Z" fill="#86bcc8" />
          <path d="M26 69 60 52 94 69M60 52V10" fill="none" strokeWidth="1.2" opacity="0.7" />
        </g>
      ) : (
        <g stroke="#ffffff" strokeWidth="3">
          <rect x="24" y="12" width="36" height="36" fill="#e9b44c" />
          <rect x="60" y="12" width="36" height="36" fill="#dff3f6" />
          <rect x="24" y="48" width="36" height="36" fill="#dff3f6" />
          <rect x="60" y="48" width="36" height="36" fill="#dff3f6" />
        </g>
      )}
    </svg>
  );
}

function ActivityChooser({ onChoose }: { onChoose: (id: WorkshopActivityId) => void }) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => firstRef.current?.focus(), []);

  return (
    <ul className="workshop-choices">
      {WORKSHOP_ACTIVITIES.map(({ id, name, description }, index) => (
        <li key={id}>
          <button ref={index === 0 ? firstRef : undefined} type="button" onClick={() => onChoose(id)} className="workshop-choice">
            <ActivityArt id={id} />
            <strong className="workshop-choice-name">{name}</strong>
            <span>{description}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function FractionsGame() {
  const { frameRef, status: loadStatus, attempt, handleLoad, retry } = useExternalFrame(FRACTIONS_GAME);

  // Açılışta ve tekrar denemede odak oyuna geçer
  useEffect(() => {
    if (loadStatus !== 'failed') frameRef.current?.focus();
  }, [frameRef, loadStatus, attempt]);

  const handleStageMouseDown = () => {
    frameRef.current?.focus();
  };

  return (
    <div className="workshop-game-stage" onMouseDown={handleStageMouseDown}>
      <iframe
        key={`${FRACTIONS_GAME.id}-${attempt}`}
        ref={frameRef}
        src={FRACTIONS_GAME.url}
        title={FRACTIONS_GAME.name}
        allowFullScreen
        allow="fullscreen; autoplay"
        sandbox="allow-scripts allow-same-origin allow-forms"
        referrerPolicy="no-referrer"
        onLoad={handleLoad}
        className="workshop-game-frame"
      />

      {loadStatus === 'loading' && (
        <div role="status" aria-live="polite" className="workshop-game-overlay">
          <Loader2 className="workshop-game-spinner" aria-hidden="true" />
          <p className="workshop-game-status-text">{FRACTIONS_GAME.name} yükleniyor…</p>
        </div>
      )}

      {loadStatus === 'failed' && (
        <div role="alert" className="workshop-game-overlay">
          <p className="workshop-game-status-text">Oyun yüklenemedi</p>
          <div className="workshop-game-actions">
            <button
              type="button"
              onClick={retry}
              className="workshop-game-retry-btn"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Tekrar dene</span>
            </button>
            <a
              href={FRACTIONS_GAME.url}
              target="_blank"
              rel="noopener noreferrer"
              className="workshop-game-exit-btn"
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              <span>Oyunu yeni sekmede aç</span>
            </a>
          </div>
          <p className="workshop-game-status-text workshop-game-status-hint">
            İnternet kesik olabilir ya da okul ağı bu oyunu engelliyor olabilir. Öğretmenine haber ver.
          </p>
        </div>
      )}
    </div>
  );
}

function SaltCrystalStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => stageRef.current?.focus(), []);

  return (
    <div ref={stageRef} tabIndex={-1} data-testid="workshop-salt-crystal" className="workshop-crystal-stage">
      <div className="mx-auto max-w-6xl"><SaltCrystalView /></div>
    </div>
  );
}

export function WorkshopTablePanel({ panelRef, onLeave }: WorkshopTablePanelProps) {
  const [selected, setSelected] = useState<WorkshopActivityId | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const activity = WORKSHOP_ACTIVITIES.find(({ id }) => id === selected);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="workshop-table-heading"
      className="workshop-table-dialog"
      onCancel={(event) => {
        event.preventDefault();
        // Oyun kendi Esc kullanımını yönetebilir; Esc ve geri tuşu oyunu kapatmaz.
        if (selected === FRACTIONS_GAME.id) return;
        if (selected) setSelected(null);
        else onLeave();
      }}
    >
      <div ref={panelRef} className="workshop-game-shell">
        <header className="workshop-game-header">
          <h2 id="workshop-table-heading" className="workshop-game-title">
            {activity?.name ?? T.choose}
          </h2>
          <div className="workshop-game-actions">
            {selected && (
              <button type="button" onClick={() => setSelected(null)} className="workshop-game-exit-btn">
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span className="workshop-game-newtab-text">{T.back}</span>
              </button>
            )}
            {/* Oyun çerçevede açılmazsa (boş ya da "reddedildi" sayfası) çocuğun her zaman bir çıkış yolu olsun */}
            {selected === FRACTIONS_GAME.id && (
              <a
                href={FRACTIONS_GAME.url}
                target="_blank"
                rel="noopener noreferrer"
                className="workshop-game-exit-btn workshop-game-newtab-link"
                data-testid="workshop-open-new-tab"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                <span className="workshop-game-newtab-text">Yeni sekmede aç</span>
              </a>
            )}
            <button type="button" onClick={onLeave} className="workshop-game-exit-btn">
              {T.leave}
            </button>
          </div>
        </header>

        {selected === null && <ActivityChooser onChoose={setSelected} />}
        {selected === FRACTIONS_GAME.id && <FractionsGame />}
        {selected === 'tuz-kristali' && <SaltCrystalStage />}
      </div>
    </dialog>
  );
}
