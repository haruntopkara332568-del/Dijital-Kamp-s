import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { isProductionTravelState } from '@/src/data/productionCenter';
import { useCampus } from '@/src/app/CampusProviders';
import { isSupportedGrade } from '@/src/types/campus';
import { useBreakGuard } from '@/src/services/breakReminder';
import { getStudentCharacter, type StudentCharacterId } from '@/src/data/studentCharacters';
import { readCampusHistory, sceneAfterReload, withoutCampusHistory } from '@/src/features/walkable/campusHistory';
import { CharacterSelectionView } from '@/src/features/walkable/CharacterSelectionView';

const CampusGateView = lazy(() =>
  import('@/src/features/entrance/CampusGateView').then((m) => ({ default: m.CampusGateView })),
);
const LearningAreaView = lazy(() =>
  import('@/src/features/learning-areas/LearningAreaView').then((m) => ({
    default: m.LearningAreaView,
  })),
);
const DesignSystemPreviewView = lazy(() =>
  import('@/src/features/design-system/DesignSystemPreviewView').then((m) => ({
    default: m.DesignSystemPreviewView,
  })),
);
const TeacherGuideView = lazy(() =>
  import('@/src/features/teacher-guide/TeacherGuideView').then((m) => ({
    default: m.TeacherGuideView,
  })),
);
const SaltCrystalPage = lazy(() =>
  import('@/src/features/salt-crystal/SaltCrystalPage').then((m) => ({ default: m.SaltCrystalPage })),
);
const WalkableCampusView = lazy(() =>
  import('@/src/features/walkable/WalkableCampusView').then((m) => ({
    default: m.WalkableCampusView,
  })),
);

function RouteLoadingFallback() {
  return (
    <main className="min-h-dvh flex items-center justify-center bg-[var(--campus-canvas)] p-6">
      <p className="text-sm font-medium text-[var(--campus-ink-muted)]">
        Kampüs bölümü yükleniyor...
      </p>
    </main>
  );
}

type CampusEntry =
  | { step: 'gate' | 'select' | 'arrived' }
  | { step: 'cinematic'; profileId: string; characterId: StudentCharacterId };

export function HomeRoutePage() {
  const { pathname, search, hash, state: locationState } = useLocation();
  const navigate = useNavigate();
  const {
    hydrated, profiles, activeProfile, enteredCourtyardProfileId, openProfileModal, updateProfile,
    markGateSeen, replayWelcomeFlow,
  } = useCampus();
  const [entry, setEntry] = useState<CampusEntry>({ step: 'gate' });
  const profileId = activeProfile?.id;
  const character = getStudentCharacter(activeProfile?.characterId);
  const hasSeenCinematic = activeProfile?.hasSeenEntranceCinematic === true;

  // Karşılama, karakter seçimi ve giriş sinematiği sürerken (kampüs görünümü açık değilken) mola kartı ertelenir.
  const campusViewShown =
    hydrated && Boolean(character) && enteredCourtyardProfileId === profileId &&
    entry.step !== 'select' && entry.step !== 'cinematic';
  useBreakGuard(!campusViewShown);

  // Sayfa yenilenince öğrenci kapıya değil, bulunduğu binaya döner. Kayıt tarayıcı geçmişindedir; sekme kapanınca biter.
  const [resumeEntry, setResumeEntry] = useState(() => readCampusHistory(locationState));
  const resuming = Boolean(resumeEntry && character && profileId && resumeEntry.profileId === profileId) &&
    entry.step === 'gate' && enteredCourtyardProfileId !== profileId;
  useEffect(() => {
    if (!hydrated) return;
    if (resuming) {
      markGateSeen();
    } else if (!campusViewShown && readCampusHistory(locationState)) {
      void navigate({ pathname, search, hash }, {
        replace: true, preventScrollReset: true, state: withoutCampusHistory(locationState),
      });
    }
  }, [campusViewShown, hash, hydrated, locationState, markGateSeen, navigate, pathname, resuming, search]);

  const exitToGate = useCallback(() => {
    setResumeEntry(null);
    replayWelcomeFlow();
  }, [replayWelcomeFlow]);

  const startEntry = () => {
    if (isProductionTravelState(locationState)) {
      // A new entrance flow takes precedence over a saved club return.
      const nextState = { ...locationState };
      delete nextState.fromProductionTravelRoom;
      void navigate({ pathname, search, hash }, { replace: true, preventScrollReset: true, state: nextState });
    }
    setEntry({ step: 'select' });
    // Ortak tahtada birden çok çocuk varsa kapıda önce "Sen kimsin?" sorulur.
    if (!profileId || profiles.length > 1) openProfileModal();
  };

  const finishEntry = useCallback((playedCinematic: boolean) => {
    if (entry.step !== 'cinematic' || entry.profileId !== profileId) return;
    if (playedCinematic && !hasSeenCinematic) {
      updateProfile(entry.profileId, {
        characterId: entry.characterId,
        hasSeenEntranceCinematic: true,
      });
    }
    setEntry({ step: playedCinematic ? 'arrived' : 'gate' });
    markGateSeen();
  }, [entry, hasSeenCinematic, markGateSeen, profileId, updateProfile]);

  if (!hydrated || resuming) return <RouteLoadingFallback />;

  if (entry.step === 'select') {
    if (!profileId) return <RouteLoadingFallback />;
    return (
      <CharacterSelectionView
        key={profileId}
        initialCharacterId={character?.id}
        onConfirm={(characterId) => {
          updateProfile(profileId, { characterId });
          setEntry({ step: 'cinematic', profileId, characterId });
        }}
      />
    );
  }

  if (entry.step === 'cinematic' && entry.profileId === profileId) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <CampusGateView
          key={profileId}
          characterId={entry.characterId}
          canSkipCinematic={hasSeenCinematic}
          onEnterCourtyard={finishEntry}
        />
      </Suspense>
    );
  }

  if (character && enteredCourtyardProfileId === profileId) {
    const returnToTravelClub = isProductionTravelState(locationState);
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <WalkableCampusView
          characterId={character.id}
          arrivedThroughGate={entry.step === 'arrived' && !returnToTravelClub}
          initialScene={returnToTravelClub ? 'production_travel'
            : resumeEntry && resumeEntry.profileId === profileId ? sceneAfterReload(resumeEntry.scene) : undefined}
          onExitToGate={exitToGate}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <CampusGateView onEnterCourtyard={startEntry} />
    </Suspense>
  );
}

export function CampusMapRoutePage() {
  // Eski /harita URL'si açıldığında yönlendirme döngüsü veya 404 olmadan doğrudan yürünebilir kampüse geç
  return <Navigate to="/" replace />;
}

export function LearningAreaRoutePage() {
  const { id } = useParams<{ id: string }>();
  const { state: locationState } = useLocation();
  const { state } = useCampus();
  // Eski alan sayfaları kapandı: yalnız Keşif Merkezi'ndeki gezi masaları bu sayfayı açar.
  if (id !== 'gezi-ve-kesif' || !isProductionTravelState(locationState)) {
    return <Navigate to="/" replace />;
  }
  if (!state.selectedGrade || !isSupportedGrade(state.selectedGrade)) {
    return <Navigate to="/" replace />;
  }
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <LearningAreaView areaId={id} />
    </Suspense>
  );
}

export function MissionRoutePage() {
  // Eski görev ve "Yolculuğum" sayfaları kampüsle uyuşmuyor; açılırsa kampüs avlusuna dönülür.
  return <Navigate to="/" replace />;
}

export function JourneyRoutePage() {
  return <Navigate to="/" replace />;
}

export function DesignSystemRoutePage() {
  // Tasarım sistemi vitrini yalnız geliştirme ortamında açılır.
  if (!import.meta.env.DEV) return <Navigate to="/" replace />;
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <DesignSystemPreviewView />
    </Suspense>
  );
}

export function TeacherGuideRoutePage() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <TeacherGuideView />
    </Suspense>
  );
}

export function SaltCrystalRoutePage() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <SaltCrystalPage />
    </Suspense>
  );
}

export function WalkableCampusRoutePage() {
  return <HomeRoutePage />;
}

export function NotFoundRoutePage() {
  return (
    <>
      <main className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[var(--campus-ink)]">Sayfa Bulunamadı</h1>
        <p className="text-sm text-[var(--campus-ink-muted)]">
          Aradığın kampüs bölümü bulunamadı. Kampüs avlusuna dönerek keşfe devam edebilirsin.
        </p>
        <Link
          to="/"
          className="min-h-[48px] px-5 py-2.5 rounded-lg bg-[var(--seljuk-teal)] text-white text-sm font-semibold inline-flex items-center justify-center"
        >
          Kampüs Avlusuna Dön
        </Link>
      </main>
    </>
  );
}
