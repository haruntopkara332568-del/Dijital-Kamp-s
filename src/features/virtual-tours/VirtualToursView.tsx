import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Check, Compass, Copy, DoorOpen, Globe, Maximize, Minimize, Smartphone, Volume2, X } from 'lucide-react';
import { useOptionalCampus } from '@/src/app/CampusProviders';
import { useIsPhoneLayout } from '@/src/features/walkable/phoneLayout';
import {
  getVirtualTour, stopImageUrls, stopIndex, streetViewEmbedUrl, VIRTUAL_TOURS,
  type StreetViewLink, type TourArrow, type TourInfo, type VirtualTour,
} from '@/src/data/virtualTours';
import {
  emptyTourProgress, hasResumableProgress, loadTourProgress, saveTourProgress, type VirtualTourProgress,
} from '@/src/services/virtualTourProgress';
import { PanoramaViewer, type PanoramaApi } from './PanoramaViewer';
import { useTourNarration } from './useTourNarration';

type Screen =
  | { kind: 'list' }
  | { kind: 'resume'; tour: VirtualTour; progress: VirtualTourProgress }
  | { kind: 'tour'; tour: VirtualTour }
  | { kind: 'finish'; tour: VirtualTour };

const BUTTON = 'inline-flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-xl px-4 text-lg font-bold ' +
  'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 cursor-pointer';
const PRIMARY = BUTTON + ' bg-teal-600 text-white hover:bg-teal-500';
const SECONDARY = BUTTON + ' border-2 border-white/70 bg-black/40 text-white hover:bg-white/15';

/** Telefonda üst çubuk tek satırdır; düğmeler yalnız ikondur. */
const PHONE_ICON_BUTTON = 'inline-flex size-12 shrink-0 items-center justify-center rounded-xl border-2 border-white/70 bg-black/60 text-white ' +
  'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-yellow-400 cursor-pointer';

/** Alçak (telefon yatay) ya da dar (telefon dikey) ekranda görev kartı küçük başlar; panoramayı örtmez. */
const isShortScreen = () => window.matchMedia?.('(max-height: 500px), (max-width: 640px)').matches ?? false;

function isSettingsMode(): boolean {
  return new URLSearchParams(window.location.search).get('gezi-ayar') === '1';
}

interface ExitButtonProps {
  onExit: () => void;
}

/** Çıkış düğmesinin yazısı: Gezi Yap masasında "Masadan Çık", camide "Camiye dön". */
const ExitLabelContext = createContext('Masadan Çık');

function ExitButton({ onExit, iconOnly = false }: ExitButtonProps & { iconOnly?: boolean }) {
  const label = useContext(ExitLabelContext);
  if (iconOnly) {
    return (
      <button type="button" onClick={onExit} aria-label={label} className={PHONE_ICON_BUTTON}>
        <DoorOpen className="size-6" aria-hidden="true" />
      </button>
    );
  }
  return (
    <button type="button" onClick={onExit} className={SECONDARY}>
      <DoorOpen className="h-6 w-6" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function useFullscreen(target: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(false);
  const supported = typeof document !== 'undefined' && document.fullscreenEnabled === true;
  useEffect(() => {
    const update = () => setActive(document.fullscreenElement === target.current && target.current !== null);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, [target]);
  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void target.current?.requestFullscreen().catch(() => {});
  }, [target]);
  return { supported, active, toggle };
}

interface VirtualToursViewProps {
  onExit: () => void;
  /** Verilirse liste atlanır ve bu gezi doğrudan açılır (ör. camideki "Kâbe'ye git"). */
  tourId?: string;
  /** Çıkış düğmesinin yazısı; varsayılan "Masadan Çık". */
  exitLabel?: string;
}

function initialScreen(profileId: string | null, tourId: string | undefined) {
  const tour = tourId ? getVirtualTour(tourId) : undefined;
  if (!tour) return { screen: { kind: 'list' } as Screen, progress: null };
  const saved = loadTourProgress(profileId, tour);
  if (hasResumableProgress(tour, saved) && saved) return { screen: { kind: 'resume', tour, progress: saved } as Screen, progress: null };
  return { screen: { kind: 'tour', tour } as Screen, progress: emptyTourProgress(tour) };
}

/** Gezi Yap masası: sanal geziler listesi, 360° gezi ve bitiş ekranı. */
export function VirtualToursView({ onExit, tourId, exitLabel = 'Masadan Çık' }: VirtualToursViewProps) {
  return (
    <ExitLabelContext.Provider value={exitLabel}>
      <VirtualToursScreens onExit={onExit} tourId={tourId} />
    </ExitLabelContext.Provider>
  );
}

function VirtualToursScreens({ onExit, tourId }: { onExit: () => void; tourId?: string }) {
  const campus = useOptionalCampus();
  const profileId = campus?.activeProfile?.id ?? null;
  const [initial] = useState(() => initialScreen(profileId, tourId));
  const [screen, setScreen] = useState<Screen>(initial.screen);
  const [progress, setProgress] = useState<VirtualTourProgress | null>(initial.progress);

  const start = (tour: VirtualTour) => {
    const saved = loadTourProgress(profileId, tour);
    if (hasResumableProgress(tour, saved) && saved) {
      setScreen({ kind: 'resume', tour, progress: saved });
      return;
    }
    begin(tour, emptyTourProgress(tour));
  };

  const begin = (tour: VirtualTour, next: VirtualTourProgress) => {
    setProgress(next);
    saveTourProgress(profileId, tour, next);
    setScreen({ kind: 'tour', tour });
  };

  const restart = (tour: VirtualTour) => {
    const saved = loadTourProgress(profileId, tour);
    // Rozet kalır; duraklar ve görevler sıfırlanır.
    begin(tour, { ...emptyTourProgress(tour), badge: saved?.badge ?? false });
  };

  if (screen.kind === 'tour' && progress) {
    return (
      <TourScreen
        tour={screen.tour}
        progress={progress}
        onProgress={(next) => {
          setProgress(next);
          saveTourProgress(profileId, screen.tour, next);
        }}
        onFinish={() => setScreen({ kind: 'finish', tour: screen.tour })}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#0f172a] text-white">
      {screen.kind === 'list' && (
        <main className="mx-auto flex min-h-full max-w-5xl flex-col gap-6 p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-bold sm:text-4xl">Sanal Geziler</h1>
            <ExitButton onExit={onExit} />
          </div>
          <ul className="grid gap-6 sm:grid-cols-2" aria-label="Sanal geziler">
            {VIRTUAL_TOURS.map((tour) => {
              const saved = loadTourProgress(profileId, tour);
              return (
                <li key={tour.id} className="overflow-hidden rounded-2xl border-2 border-white/20 bg-white/5">
                  <TourCover tour={tour} />
                  <div className="flex flex-col gap-3 p-5">
                    <h2 className="text-2xl font-bold">{tour.title}</h2>
                    <p className="text-lg text-white/85">{tour.stops.length} durak</p>
                    {saved?.badge && (
                      <p className="text-lg font-semibold text-yellow-300">Rozet: {tour.badge}</p>
                    )}
                    <button type="button" onClick={() => start(tour)} className={PRIMARY + ' self-start px-8'}
                      aria-label={tour.title + ': Başla'}>
                      Başla
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </main>
      )}

      {screen.kind === 'resume' && (
        <main className="mx-auto flex min-h-full max-w-xl flex-col items-center justify-center gap-6 p-6 text-center">
          <h1 className="text-3xl font-bold">{screen.tour.title}</h1>
          <p className="text-lg text-white/85">
            En son Durak {stopIndex(screen.tour, screen.progress.lastStopId) + 1}: {
              screen.tour.stops[stopIndex(screen.tour, screen.progress.lastStopId)]?.title}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button type="button" autoFocus className={PRIMARY + ' px-6'}
              onClick={() => begin(screen.tour, screen.progress)}>
              Kaldığın yerden devam et
            </button>
            <button type="button" className={SECONDARY + ' px-6'} onClick={() => restart(screen.tour)}>
              Baştan başla
            </button>
          </div>
          <ExitButton onExit={onExit} />
        </main>
      )}

      {screen.kind === 'finish' && (
        <main className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center gap-6 p-6 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Geziyi Tamamladın!</h1>
          <div role="img" aria-label={'Rozet: ' + screen.tour.badge}
            className="flex h-40 w-40 flex-col items-center justify-center rounded-full border-8 border-yellow-300 bg-gradient-to-br from-pink-400 to-teal-600 shadow-xl">
            <Compass className="h-14 w-14" aria-hidden="true" />
            <span className="px-3 text-base font-extrabold leading-tight">{screen.tour.badge}</span>
          </div>
          <section className="w-full rounded-2xl bg-white/10 p-5 text-left" aria-labelledby="ogrendiklerim">
            <h2 id="ogrendiklerim" className="mb-3 text-2xl font-bold">Öğrendiklerim</h2>
            <ol className="space-y-2 text-lg">
              {screen.tour.stops.map((stop, index) => (
                <li key={stop.id}><strong>Durak {index + 1}:</strong> {stop.learned}</li>
              ))}
            </ol>
          </section>
          <div className="flex flex-wrap justify-center gap-4">
            <button type="button" autoFocus className={PRIMARY + ' px-6'} onClick={() => restart(screen.tour)}>
              Baştan Başla
            </button>
            <ExitButton onExit={onExit} />
          </div>
        </main>
      )}
    </div>
  );
}

function TourCover({ tour }: { tour: VirtualTour }) {
  const [missing, setMissing] = useState(false);
  const standard = tour.coverImage ? tour.imageDir + tour.coverImage : stopImageUrls(tour, tour.coverStopId).standard;
  return missing ? (
    <div aria-hidden="true" className="aspect-[2/1] w-full"
      style={{ background: `linear-gradient(${tour.placeholder.sky} 50%, ${tour.placeholder.ground} 50%)` }} />
  ) : (
    <img src={standard} alt="" loading="lazy" onError={() => setMissing(true)}
      className="aspect-[2/1] w-full object-cover" />
  );
}

interface TourScreenProps {
  tour: VirtualTour;
  progress: VirtualTourProgress;
  onProgress: (progress: VirtualTourProgress) => void;
  onFinish: () => void;
  onExit: () => void;
}

function TourScreen({ tour, progress, onProgress, onFinish, onExit }: TourScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<PanoramaApi | null>(null);
  const [stopId, setStopId] = useState(progress.lastStopId);
  const [card, setCard] = useState<TourInfo | null>(null);
  const [placeholder, setPlaceholder] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const phone = useIsPhoneLayout();
  const [taskOpen, setTaskOpen] = useState(() => !phone && !isShortScreen());
  const [orientation, setOrientation] = useState(false);
  const [pick, setPick] = useState<{ yaw: number; pitch: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [realViewOpen, setRealViewOpen] = useState(false);
  const settingsMode = useState(isSettingsMode)[0];
  const fullscreen = useFullscreen(rootRef);
  const narration = useTourNarration();
  const index = stopIndex(tour, stopId);
  const stop = tour.stops[index];
  const done = progress.completed.includes(stopId);
  const motionCapable = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window &&
    (window.matchMedia?.('(pointer: coarse)').matches ?? false);

  const goTo = useCallback((target: string) => {
    if (target === stopId) return;
    narration.stop();
    setRealViewOpen(false);
    setStopId(target);
    setTaskOpen(!phone && !isShortScreen());
    onProgress({
      ...progress,
      lastStopId: target,
      visited: progress.visited.includes(target) ? progress.visited : [...progress.visited, target],
    });
  }, [narration, onProgress, phone, progress, stopId]);

  const onArrow = useCallback((arrow: TourArrow) => goTo(arrow.to), [goTo]);
  const onInfo = useCallback((info: TourInfo) => setCard(info), []);
  const openRealView = () => {
    narration.stop();
    setCard(null);
    setRealViewOpen(true);
  };
  const toggleOrientation = () => {
    apiRef.current?.toggleOrientation();
    // İzin akışı tarayıcıya bağlı; gerçek durum kısa süre sonra okunur.
    window.setTimeout(() => setOrientation(apiRef.current?.orientationActive() ?? false), 600);
  };

  const complete = () => {
    const completed = done ? progress.completed : [...progress.completed, stopId];
    const finished = index === tour.stops.length - 1;
    onProgress({ ...progress, completed, badge: progress.badge || finished });
    if (finished) {
      narration.stop();
      onFinish();
    }
  };

  const copyPick = () => {
    if (!pick) return;
    const text = `yaw: ${pick.yaw}, pitch: ${pick.pitch}`;
    void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false));
  };

  if (!stop) return null;

  return (
    <div ref={rootRef} className="fixed inset-0 z-40 overflow-hidden bg-[#0f172a] text-white">
      <PanoramaViewer
        tour={tour}
        stopId={stopId}
        onArrow={onArrow}
        onInfo={onInfo}
        onPick={settingsMode ? (coords) => { setPick(coords); setCopied(false); } : undefined}
        onPlaceholderChange={setPlaceholder}
        onUnavailable={() => setUnavailable(true)}
        apiRef={apiRef}
      />

      {/* Üst çubuk */}
      {phone ? (
        <header data-testid="tour-phone-bar" className="pointer-events-none absolute inset-x-0 top-0 flex flex-nowrap items-center justify-between gap-2 p-2">
          <div className="pointer-events-auto flex h-12 min-w-0 items-center gap-2 rounded-xl bg-black/70 px-3">
            <h1 className="sr-only">{tour.title}</h1>
            <p className="whitespace-nowrap text-sm font-bold" aria-live="polite">
              Durak {index + 1}/{tour.stops.length}<span className="sr-only"> — {stop.title}</span>
            </p>
            {/* İnce gösterge: telefonda duraklar arasında panoramadaki oklarla geçilir. */}
            <ol className="flex items-center gap-1.5" aria-label="Duraklar">
              {tour.stops.map((item, dotIndex) => {
                const completed = progress.completed.includes(item.id);
                const current = item.id === stopId;
                return (
                  <li key={item.id} aria-current={current ? 'step' : undefined}
                    className={'size-2 shrink-0 rounded-full border ' +
                      (current ? 'border-yellow-300 bg-yellow-300' : completed ? 'border-white bg-white' : 'border-white')}>
                    <span className="sr-only">{`Durak ${dotIndex + 1}: ${item.title}` + (completed ? ', tamamlandı' : '')}</span>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="pointer-events-auto flex shrink-0 gap-2">
            {stop.streetView && (
              <button type="button" className={PHONE_ICON_BUTTON} aria-label="Gerçek 360° görünüm" onClick={openRealView}>
                <Globe className="size-6" aria-hidden="true" />
              </button>
            )}
            {motionCapable && !unavailable && (
              <button type="button" className={PHONE_ICON_BUTTON + ' aria-pressed:bg-teal-600'} aria-pressed={orientation}
                aria-label="Cihazı hareket ettirerek bak" onClick={toggleOrientation}>
                <Smartphone className="size-6" aria-hidden="true" />
              </button>
            )}
            <ExitButton onExit={onExit} iconOnly />
          </div>
        </header>
      ) : (
      <header className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-2 sm:p-3">
        <div className="pointer-events-auto flex min-w-0 flex-col gap-1 rounded-2xl bg-black/70 px-4 py-2">
          <h1 className="text-lg font-bold leading-tight sm:text-xl">{tour.title}</h1>
          <p className="text-lg leading-tight" aria-live="polite">
            Durak {index + 1} / {tour.stops.length} — {stop.title}
          </p>
          <ol className="flex flex-wrap" aria-label="Duraklar">
            {tour.stops.map((item, dotIndex) => {
              const visited = progress.visited.includes(item.id);
              const completed = progress.completed.includes(item.id);
              const current = item.id === stopId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!visited || current}
                    onClick={() => goTo(item.id)}
                    aria-current={current ? 'step' : undefined}
                    aria-label={`Durak ${dotIndex + 1}: ${item.title}` +
                      (completed ? ', tamamlandı' : '') + (!visited ? ', henüz ziyaret edilmedi' : '')}
                    className="flex h-14 w-14 items-center justify-center rounded-full enabled:cursor-pointer focus-visible:outline-4 focus-visible:outline-yellow-400"
                  >
                    <span aria-hidden="true" className={'block h-5 w-5 rounded-full border-[3px] ' +
                      (current ? 'border-yellow-300 ' : 'border-white ') +
                      (completed ? 'bg-white' : 'bg-transparent')} />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="pointer-events-auto flex flex-wrap justify-end gap-2">
          {stop.streetView && (
            <button type="button" className={SECONDARY} onClick={openRealView}>
              <Globe className="h-6 w-6" aria-hidden="true" />
              <span>Gerçek 360° görünüm</span>
            </button>
          )}
          {motionCapable && !unavailable && (
            <button
              type="button"
              className={SECONDARY}
              aria-pressed={orientation}
              onClick={toggleOrientation}
            >
              <Smartphone className="h-6 w-6" aria-hidden="true" />
              <span className="hidden sm:inline">Cihazı hareket ettirerek bak</span>
              <span className="sr-only sm:hidden">Cihazı hareket ettirerek bak</span>
            </button>
          )}
          {fullscreen.supported && (
            <button type="button" className={SECONDARY} onClick={fullscreen.toggle}
              aria-label={fullscreen.active ? 'Tam ekrandan çık' : 'Tam ekran'}>
              {fullscreen.active
                ? <Minimize className="h-6 w-6" aria-hidden="true" />
                : <Maximize className="h-6 w-6" aria-hidden="true" />}
            </button>
          )}
          <ExitButton onExit={onExit} />
        </div>
      </header>
      )}

      {placeholder && (
        <p role="status" className="pointer-events-none absolute left-1/2 top-1/3 w-max max-w-[90%] -translate-x-1/2 rounded-2xl bg-black/75 px-5 py-3 text-center text-lg font-semibold">
          Bu durağın fotoğrafı yakında eklenecek
        </p>
      )}

      {/* Görüntüleyici açılamazsa oklar ve bilgi noktaları düğme olarak sunulur. */}
      {unavailable && (
        <nav aria-label="Durak seçenekleri" className="absolute inset-x-2 top-1/2 flex -translate-y-1/2 flex-wrap justify-center gap-3">
          {stop.arrows.map((arrow) => (
            <button key={arrow.to} type="button" className={PRIMARY} onClick={() => goTo(arrow.to)}>
              Durak {stopIndex(tour, arrow.to) + 1}: {tour.stops[stopIndex(tour, arrow.to)].title}
            </button>
          ))}
          {stop.infos.map((info) => (
            <button key={info.id} type="button" className={SECONDARY} onClick={() => setCard(info)}>
              Bilgi: {info.title}
            </button>
          ))}
        </nav>
      )}

      {/* Gözlem görevi */}
      <aside aria-label="Gözlem görevi" className="absolute bottom-2 left-2 max-w-[min(26rem,calc(100%-1rem))] sm:bottom-4 sm:left-4">
        {taskOpen ? (
          <div className={'flex flex-col rounded-2xl bg-black/75 ' + (phone ? 'gap-2 p-3' : 'gap-3 p-4')}>
            <div className="flex items-start justify-between gap-2">
              <h2 className={(phone ? 'text-base' : 'text-lg') + ' font-bold text-yellow-300'}>Gözlem görevi</h2>
              <button type="button" onClick={() => setTaskOpen(false)} aria-label="Görevi küçült"
                className="-m-2 inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl hover:bg-white/15 focus-visible:outline-4 focus-visible:outline-yellow-400">
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <p className={(phone ? 'text-base' : 'text-lg') + ' leading-snug'}>{stop.task}</p>
            {done ? (
              <p className="flex min-h-14 items-center gap-2 text-lg font-semibold text-teal-300">
                <Check className="h-6 w-6" aria-hidden="true" /> Düşündün, harika!
              </p>
            ) : (
              <button type="button" onClick={complete} className={PRIMARY + ' self-start'}>Düşündüm</button>
            )}
          </div>
        ) : (
          <button type="button" onClick={() => setTaskOpen(true)}
            className={phone
              ? 'inline-flex min-h-12 items-center rounded-full border border-white/60 bg-black/75 px-4 text-sm font-bold text-white cursor-pointer focus-visible:outline-4 focus-visible:outline-yellow-400'
              : SECONDARY + ' bg-black/75'}>
            Gözlem görevi{done ? ' ✓' : ''}
          </button>
        )}
      </aside>

      {settingsMode && (
        <div className="absolute bottom-2 right-2 flex flex-col gap-2 rounded-2xl bg-black/85 p-4 text-lg sm:bottom-4 sm:right-4">
          <p className="font-bold text-yellow-300">Konum ayarı ({stop.id})</p>
          <p className="font-mono" aria-live="polite">
            {pick ? `yaw: ${pick.yaw}, pitch: ${pick.pitch}` : 'Panoramada bir noktaya tıkla.'}
          </p>
          <button type="button" disabled={!pick} onClick={copyPick} className={SECONDARY + ' disabled:opacity-50'}>
            <Copy className="h-5 w-5" aria-hidden="true" /> {copied ? 'Kopyalandı' : 'Kopyala'}
          </button>
        </div>
      )}

      {realViewOpen && stop.streetView && (
        <RealViewDialog view={stop.streetView} place={stop.title} onClose={() => setRealViewOpen(false)} />
      )}

      {card && (
        <InfoCard
          info={card}
          speaking={narration.speakingId === card.id}
          speechUnavailable={narration.unavailable}
          onSpeak={() => narration.speak(card.id, card.title + '. ' + card.text)}
          onClose={() => {
            narration.stop();
            setCard(null);
          }}
        />
      )}
    </div>
  );
}

interface InfoCardProps {
  info: TourInfo;
  speaking: boolean;
  speechUnavailable: boolean;
  onSpeak: () => void;
  onClose: () => void;
}

/** Bilgi kartı: açıkken arka plan panoramayı örter (sürüklenmez); Esc ile kapanır. */
function InfoCard({ info, speaking, speechUnavailable, onSpeak, onClose }: InfoCardProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);

  useEffect(() => {
    returnFocus.current = document.activeElement;
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return () => {
      const target = returnFocus.current;
      if (target instanceof HTMLElement && target.isConnected) target.focus();
    };
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const buttons = [...(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])];
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-4" onPointerDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-info-title"
        onKeyDown={onKeyDown}
        className="flex w-full max-w-lg flex-col gap-4 rounded-2xl border-2 border-white/30 bg-[#0f172a]/95 p-6 shadow-2xl"
      >
        <h2 id="tour-info-title" className="text-2xl font-bold">{info.title}</h2>
        <p className="text-lg leading-relaxed">{info.text}</p>
        {speechUnavailable && (
          <p id="tour-speech-note" role="status" className="text-lg text-yellow-300">
            Bu cihazda Türkçe sesli okuma desteklenmiyor.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {/* Pasifken odaklanabilir kalsın diye `disabled` yerine `aria-disabled`. */}
          <button type="button" onClick={speechUnavailable ? undefined : onSpeak}
            className={`${PRIMARY} ${speechUnavailable ? 'cursor-not-allowed opacity-50 grayscale' : ''}`}
            aria-pressed={speechUnavailable ? undefined : speaking}
            aria-disabled={speechUnavailable || undefined}
            aria-describedby={speechUnavailable ? 'tour-speech-note' : undefined}>
            <Volume2 className="h-6 w-6" aria-hidden="true" />
            <span>{speaking ? 'Okunuyor…' : 'Sesli dinle'}</span>
          </button>
          <button type="button" onClick={onClose} className={SECONDARY}>Kapat</button>
        </div>
      </div>
    </div>
  );
}

interface RealViewDialogProps {
  view: StreetViewLink;
  place: string;
  onClose: () => void;
}

/**
 * Gerçek 360° görünüm: Google Haritalar'daki ziyaretçi fotoğrafı, yerleştirilmiş çerçevede.
 * Çerçeve yalnız öğrenci düğmeye basınca yüklenir; gezi açılırken Google'a hiçbir istek gitmez.
 */
function RealViewDialog({ view, place, onClose }: RealViewDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);

  useEffect(() => {
    returnFocus.current = document.activeElement;
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    return () => {
      const target = returnFocus.current;
      if (target instanceof HTMLElement && target.isConnected) target.focus();
    };
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
  };

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 p-2 sm:p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-real-view-title"
        aria-describedby="tour-real-view-note"
        onKeyDown={onKeyDown}
        className="flex h-full max-h-[56rem] w-full max-w-6xl flex-col gap-2 rounded-2xl border-2 border-white/30 bg-[#0f172a] p-2 sm:gap-3 sm:p-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 id="tour-real-view-title" className="text-lg font-bold sm:text-2xl">Gerçek 360° görünüm: {place}</h2>
            <p id="tour-real-view-note" className="text-base leading-snug text-white/85 sm:text-lg">
              Bu, bir ziyaretçinin çektiği gerçek fotoğraftır. Parmağınla ya da fareyle çevirerek her yöne bakabilirsin.
            </p>
          </div>
          <button type="button" onClick={onClose} className={SECONDARY + ' shrink-0'}>
            <X className="h-6 w-6" aria-hidden="true" />
            <span>Kapat</span>
          </button>
        </div>
        <iframe
          title={`${place}: Google Haritalar 360° görünümü`}
          src={streetViewEmbedUrl(view)}
          className="min-h-0 w-full flex-1 rounded-xl border-0 bg-black"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <p className="text-sm text-white/75">
          Fotoğraf: {view.credit}, {view.captured}. Kaynak: Google Haritalar.
        </p>
      </div>
    </div>
  );
}

export default VirtualToursView;
