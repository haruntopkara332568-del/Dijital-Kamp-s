import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { isProductionTravelState, PRODUCTION_TRAVEL_STATE, ROTA_AKSARAY_URL } from '@/src/data/productionCenter';
import { ArrowLeft, ArrowRight, ExternalLink, Play, Volume2 } from 'lucide-react';
import { getCampusAreaById } from '@/src/data/campusAreas';
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';
import { MISSIONS, getActiveMissions, getMissionById } from '@/src/data/missions';
import { useCampus } from '@/src/app/CampusProviders';
import { speakSegments } from '@/src/services/speech';
import { CampusTopBar } from '@/src/components/CampusTopBar';
import { DoorIllustrationSvg } from '@/src/components/svg/DoorIllustrationSvg';
import { CampusBuildingSvg } from '@/src/components/svg/CampusBuildingSvg';

// Gezi kodu ve 360° kütüphanesi yalnızca Gezi Yap masası açılınca yüklenir.
const VirtualToursView = lazy(() => import('@/src/features/virtual-tours/VirtualToursView'));

function subscribeToNetworkStatus(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

const isOnline = () => navigator.onLine;

/** Rota Aksaray bu sürede açılmazsa hata ekranı gösterilir. */
const TRAVEL_PLANNER_TIMEOUT_MS = 12_000;

function TravelPlannerFrame() {
  const online = useSyncExternalStore(subscribeToNetworkStatus, isOnline);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => setStatus('failed'), TRAVEL_PLANNER_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [status, attempt]);

  const retry = () => {
    setStatus('loading');
    setAttempt((value) => value + 1);
  };

  return (
    <>
      <p id="rota-aksaray-frame-help" role="status" className="px-3 pb-2 text-sm text-[var(--campus-ink-muted)] sm:px-5">
        {!online
          ? 'İnternet bağlantısı yok. Bağlantını kontrol et veya kulübe dön.'
          : status === 'loading'
            ? 'Rota Aksaray yükleniyor…'
            : status === 'failed'
              ? ''
              : 'Rota Aksaray görünmüyorsa “yeni sekmede aç” bağlantısını dene veya kulübe dön.'}
      </p>
      <div className="relative flex min-h-[60dvh] flex-1 flex-col">
        <iframe
          key={attempt}
          title="Rota Aksaray"
          aria-describedby="rota-aksaray-frame-help"
          src={ROTA_AKSARAY_URL}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
          allow="camera 'none'; microphone 'none'; geolocation 'none'; fullscreen 'none'"
          referrerPolicy="no-referrer"
          onLoad={() => setStatus('ready')}
          className="block min-h-[60dvh] w-full flex-1 border-0 bg-[var(--campus-surface)]"
        />
        {status === 'failed' && (
          <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--campus-surface)] p-6 text-center">
            <p className="text-lg font-bold text-[var(--seljuk-navy)]">Rota Aksaray açılamadı</p>
            <p className="max-w-md text-sm text-[var(--campus-ink-muted)]">
              Bağlantı yavaş olabilir. Tekrar deneyebilir, yeni sekmede açabilir ya da kulübe dönebilirsin.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={retry}
                className="inline-flex min-h-11 items-center rounded-lg bg-[var(--seljuk-teal)] px-4 text-sm font-semibold text-white"
              >
                Tekrar dene
              </button>
              <a
                href={ROTA_AKSARAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--campus-border)] px-4 text-sm font-semibold text-[var(--seljuk-teal)]"
              >
                Yeni sekmede aç
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

interface LearningAreaViewProps {
  areaId: string;
}

export function LearningAreaView({ areaId }: LearningAreaViewProps) {
  const { state: locationState } = useLocation();
  const enteredFromProductionCenter = areaId === 'gezi-ve-kesif' && isProductionTravelState(locationState);
  const isTravelPlanning = enteredFromProductionCenter && locationState?.travelMode === 'planla';
  const isTravelDoing = enteredFromProductionCenter && locationState?.travelMode === 'yap';
  const navigate = useNavigate();
  const { activeGradeProfile, getLatestUnfinishedMission, isProfileModalOpen } = useCampus();
  const area = getCampusAreaById(areaId);
  const activeMissions = getActiveMissions();
  const sampleMission = getMissionById('kapilarin-anlattigi-hikaye');
  const aksarayMission = getMissionById('aksaray-kulturel-miras-rotasi');
  const unfinished = getLatestUnfinishedMission();
  const hasActiveSampleMission = unfinished?.missionId === sampleMission?.id;
  const hasActiveAksarayMission = unfinished?.missionId === aksarayMission?.id;
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const clubReturnRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!enteredFromProductionCenter || isTravelDoing || isProfileModalOpen) return;
    const handleClubReturn = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.key.toLowerCase() !== 'e' ||
          event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement &&
          (target.isContentEditable || target.closest('input, textarea, select, [role="dialog"]'))) return;
      event.preventDefault();
      clubReturnRef.current?.click();
    };
    window.addEventListener('keydown', handleClubReturn);
    return () => window.removeEventListener('keydown', handleClubReturn);
  }, [enteredFromProductionCenter, isTravelDoing, isProfileModalOpen]);

  if (!area) {
    return (
      <>
        <CampusTopBar />
        <main className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[var(--seljuk-navy)]">Alan Bulunamadı</h1>
          <Link
            to="/"
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--seljuk-teal)] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            Kampüs Avlusuna Dön
          </Link>
        </main>
      </>
    );
  }

  const returnLink = (
    <Link
      to="/"
      // Kulübe dönüş geçmişe yeni kayıt eklemez; Android'de geri tuşu çocuğu yeniden geziye götürmez.
      replace={enteredFromProductionCenter}
      state={enteredFromProductionCenter
        ? { ...PRODUCTION_TRAVEL_STATE, ...(isTravelPlanning ? { travelTable: 'planla' } : {}) }
        : undefined}
      ref={enteredFromProductionCenter ? clubReturnRef : undefined}
      aria-keyshortcuts={enteredFromProductionCenter ? 'E' : undefined}
      className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--campus-border)] bg-[var(--campus-surface)] hover:bg-[var(--campus-surface-muted)] text-xs font-semibold text-[var(--seljuk-navy)] inline-flex items-center gap-2 transition-colors"
    >
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      <span>{isTravelPlanning ? 'Kulübe dön' : enteredFromProductionCenter ? 'Masadan Çık' : 'Kampüs Avlusuna Dön'}</span>
      {enteredFromProductionCenter && <kbd className="rounded bg-[var(--seljuk-teal)] px-1.5 py-0.5 text-white">E</kbd>}
    </Link>
  );

  if (isTravelDoing) {
    return (
      <Suspense fallback={<div role="status" className="fixed inset-0 flex items-center justify-center bg-[#0f172a] text-lg text-white">Sanal geziler hazırlanıyor…</div>}>
        <VirtualToursView
          onExit={() => void navigate('/', { replace: true, state: { ...PRODUCTION_TRAVEL_STATE, travelTable: 'yap' } })}
        />
      </Suspense>
    );
  }

  if (isTravelPlanning) {
    return (
      <div className="flex min-h-dvh flex-col">
        <CampusTopBar />
        <main className="flex min-w-0 flex-1 flex-col bg-[var(--campus-canvas)]">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 sm:px-5">
            {returnLink}
            <h1 className="text-base font-bold text-[var(--seljuk-navy)] sm:text-xl">Geziyi Planla</h1>
            <a
              href={ROTA_AKSARAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 px-2 text-xs font-semibold text-[var(--seljuk-teal)] underline"
            >
              Rota Aksaray’ı yeni sekmede aç
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
          <TravelPlannerFrame />
        </main>
      </div>
    );
  }

  const isPrimary = activeGradeProfile.tier === 'ilkokul';

  const handleSpeak = async (text: string) => {
    setSpeechNotice(null);
    const result = await speakSegments([{ text, lang: 'en-US' }]);
    if (!result.spoken && result.fallbackReason) {
      setSpeechNotice(result.fallbackReason);
    }
  };

  return (
    <>
      <CampusTopBar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          {returnLink}

          <span className="text-xs font-semibold text-[var(--campus-ink-muted)] tabular-nums">
            {activeGradeProfile.label} · {area.type === 'learning-area' ? 'Öğrenme Alanı' : 'Kampüs İşlevi'}
          </span>
        </div>

        {/* Alan Tanıtım Kartı (Bina Mimari Kimliğiyle) */}
        <section className="rounded-2xl bg-[var(--campus-surface)] border border-[var(--campus-border)] p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-28 h-24 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] flex items-center justify-center shrink-0">
            <CampusBuildingSvg buildingId={area.id} className="w-24 h-20" />
          </div>

          <div className="space-y-3 flex-1 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--seljuk-navy)]">{area.title}</h1>
            <p className="text-sm sm:text-base text-[var(--campus-ink-muted)] leading-relaxed">
              {area.detailNote}
            </p>

            {area.id !== 'gorev-panosu' && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {sampleMission && (
                  <Link
                    to={`/gorev/${sampleMission.id}`}
                    className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {hasActiveSampleMission
                        ? `${sampleMission.title} Görevine Devam Et`
                        : `${sampleMission.title} Görevine Başla`}
                    </span>
                  </Link>
                )}

                {aksarayMission && (
                  <Link
                    to={`/gorev/${aksarayMission.id}`}
                    className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <Play className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
                    <span>
                      {hasActiveAksarayMission
                        ? `${aksarayMission.title} Görevine Devam Et`
                        : `${aksarayMission.title} Görevine Başla`}
                    </span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Serbest Keşif İçerikleri */}
        {area.id === 'gezi-ve-kesif' && (
          <div className="space-y-6">
            {aksarayMission && (
              <section className="rounded-2xl bg-[var(--campus-surface)] border border-[var(--campus-border)] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[var(--terracotta)]">
                      Tematik Dijital Öğrenme Rotası (4 Durak)
                    </p>
                    <h2 className="text-lg font-bold text-[var(--seljuk-navy)]">
                      Aksaray Kültürel Miras Durakları
                    </h2>
                  </div>
                  <Link
                    to={`/gorev/${aksarayMission.id}`}
                    className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Aksaray Rotasını Başlat</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {aksarayMission.contentRefs.ilkokulDoors.map((stop) => (
                    <div
                      key={stop.id}
                      className="rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] p-3.5 space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <DoorIllustrationSvg variant={stop.illustration} title={stop.title} />
                        {stop.periodBadge && (
                          <p className="text-[length:calc(11px*var(--a11y-text-scale,1))] font-semibold text-[var(--seljuk-teal)]">
                            {stop.periodBadge}
                          </p>
                        )}
                        <p className="text-sm font-bold text-[var(--seljuk-navy)]">{stop.title}</p>
                        <p className="text-xs text-[var(--campus-ink-muted)]">{stop.shortDescription}</p>
                      </div>
                      {stop.sourceNote && (
                        <p className="text-[length:calc(11px*var(--a11y-text-scale,1))] text-[var(--campus-ink-muted)] border-t border-[var(--campus-border)] pt-2">
                          Kaynak: {stop.sourceNote}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sampleMission && (
              <section className="rounded-2xl bg-[var(--campus-surface)] border border-[var(--campus-border)] p-5 sm:p-6 space-y-4">
                <h2 className="text-lg font-bold text-[var(--seljuk-navy)]">
                  Serbest Gözlem: Çevremizdeki Kapılar
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {sampleMission.contentRefs.ilkokulDoors.map((door) => (
                    <div
                      key={door.id}
                      className="rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] p-3 space-y-2"
                    >
                      <DoorIllustrationSvg variant={door.illustration} title={door.title} />
                      <p className="text-sm font-bold text-[var(--seljuk-navy)]">{door.title}</p>
                      <p className="text-xs text-[var(--campus-ink-muted)]">{door.shortDescription}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {area.id === 'ingilizce-dunyasi' && (
          <div className="space-y-6">
            {activeMissions.map((m) => {
              const vocabList = isPrimary
                ? m.contentRefs.ilkokulVocabulary
                : m.contentRefs.ortaokulVocabulary;
              return (
                <section
                  key={m.id}
                  className="rounded-2xl bg-[var(--campus-surface)] border border-[var(--campus-border)] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[var(--seljuk-teal)]">{m.title}</p>
                      <h2 className="text-lg font-bold text-[var(--seljuk-navy)]">
                        Serbest Keşif: İngilizce Kelime Kartları ({activeGradeProfile.label})
                      </h2>
                    </div>
                    {speechNotice && (
                      <p role="status" className="text-xs font-medium text-[var(--sandstone-gold)]">
                        {speechNotice}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vocabList.map((item) => (
                      <div
                        key={`${m.id}-${item.id}`}
                        className="rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] p-4 flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-lg font-bold text-[var(--seljuk-navy)]">{item.word}</p>
                          <p className="text-xs font-medium text-[var(--seljuk-teal)]">
                            {item.turkishMeaning}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleSpeak(item.word)}
                          aria-label={`${item.word} kelimesini sesli dinle`}
                          className="min-h-[44px] px-3 py-2 rounded-lg border border-[var(--campus-border)] bg-[var(--campus-surface)] hover:bg-[var(--campus-surface-muted)] text-xs font-semibold text-[var(--seljuk-navy)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
                          <span>Dinle</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {area.id === 'kitap-ve-hikaye-dunyasi' && (
          <section className="rounded-2xl bg-[var(--campus-surface)] border border-[var(--campus-border)] p-5 sm:p-6 space-y-3">
            <h2 className="text-lg font-bold text-[var(--seljuk-navy)]">
              Yaratıcı Üretim Atölyesi
            </h2>
            <p className="text-sm text-[var(--campus-ink-muted)]">
              Çizim ve yazı atölyesi, bütünleşik görevlerin Üret ve Paylaş aşamalarında çalışır.
              Kaydettiğin tüm eserlere ise Kampüs Yolculuğum bölümünden ulaşabilirsin.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {sampleMission && (
                <Link
                  to={`/gorev/${sampleMission.id}`}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <span>{sampleMission.title}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              )}
              {aksarayMission && (
                <Link
                  to={`/gorev/${aksarayMission.id}`}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] hover:bg-[var(--campus-surface-muted)] text-sm font-semibold text-[var(--seljuk-navy)] inline-flex items-center gap-2 transition-colors"
                >
                  <span>{aksarayMission.title}</span>
                  <ArrowRight className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
                </Link>
              )}
              <Link
                to="/yolculugum"
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--campus-border)] bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-sm font-semibold text-[var(--seljuk-navy)] inline-flex items-center gap-2 transition-colors"
              >
                <span>Kayıtlı Çalışmalarımı Gör</span>
              </Link>
            </div>
          </section>
        )}

        {/* Keşif Görevleri Panosu */}
        {area.id === 'gorev-panosu' && (
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--seljuk-navy)]">Tüm Keşif Görevleri</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MISSIONS.map((m) => {
                const isReady = m.status === 'active';
                return (
                  <div
                    key={m.id}
                    className="rounded-xl bg-[var(--campus-surface)] border border-[var(--campus-border)] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            isReady ? 'text-[var(--courtyard-sage)]' : 'text-[var(--terracotta)]'
                          }`}
                        >
                          {isReady
                            ? m.routeKind === 'thematic-digital-route'
                              ? 'Hazır · Tematik Dijital Rota'
                              : 'Hazır · Bütünleşik Görev'
                            : 'Yakında'}
                        </span>
                        <span className="text-[var(--campus-ink-muted)] tabular-nums">
                          {m.gradeRange[0]}–{m.gradeRange[m.gradeRange.length - 1]}. Sınıflar
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[var(--seljuk-navy)]">{m.title}</h3>
                      <p className="text-xs text-[var(--campus-ink-muted)]">
                        {isReady
                          ? `Keşfet (Hayalden Gerçeğe) → Öğren (İngilizce Öğreniyorum) → Üret (${CAMPUS_BUILDING_NAMES.library}) → Paylaş (Kampüs Yolculuğum)`
                          : 'Bu görev kaynak ve içerik doğrulama sürecindedir.'}
                      </p>
                    </div>

                    {isReady ? (
                      <Link
                        to={`/gorev/${m.id}`}
                        className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Play className="w-4 h-4" aria-hidden="true" />
                        <span>Göreve Başla</span>
                      </Link>
                    ) : (
                      <span className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--campus-border)] bg-[var(--stone-cream)] text-xs font-semibold text-[var(--campus-ink-muted)] inline-flex items-center justify-center">
                        Yakında Açılacak
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Dürüst "Yakında" Bölümü */}
        {area.upcomingTopics && area.upcomingTopics.length > 0 && (
          <section className="rounded-xl bg-[var(--stone-cream)] border border-[var(--campus-border)] p-5 space-y-2">
            <h2 className="text-sm font-bold text-[var(--seljuk-navy)]">
              Sonraki Sürümlerde Eklenecek Başlıklar (Yakında)
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[var(--campus-ink-muted)]">
              {area.upcomingTopics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
