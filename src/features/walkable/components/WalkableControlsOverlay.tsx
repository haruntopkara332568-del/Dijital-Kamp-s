import React, { useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Compass,
  Volume2,
  VolumeX,
  X,
  HelpCircle,
  DoorOpen,
  GraduationCap,
  Gamepad2,
  User,
  Leaf,
  Map as MapIcon,
} from 'lucide-react';
import { useOptionalCampus } from '@/src/app/CampusProviders';
import { AccessibilityButton } from '@/src/components/AccessibilityPanel';
import { FullscreenButton } from '@/src/components/FullscreenButton';
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';
import { isMosqueScene, MOSQUE_NARRATION_TEXT, MOSQUE_ROOMS, MOSQUE_TEXT, type MosqueScene } from '@/src/data/mosque';
import { MOSQUE_MAP_CONTENT, MOSQUE_TEACHER } from '@/src/data/mosqueContent';
import { SINIF_SECIMI_ACIK } from '@/src/data/gradeSelectionConfig';
import { WALK_ERROR_MESSAGES } from '@/src/data/walkMessages';
import { getLiftRoom, type RoomLiftState } from '@/src/data/liftRooms';
import {
  PRODUCTION_CENTER_TITLE,
  PRODUCTION_ROOMS,
  isProductionCenterScene,
  type ProductionCenterScene,
} from '@/src/data/productionCenter';
import { SCIENCE_EXPERIMENT } from '@/src/data/scienceExperimentContent';
import { TRAFFIC_OFFICER } from '@/src/data/trafficOfficerContent';
import { SOFTWARE_ENGINEER_TEXT } from '@/src/data/softwareEngineerContent';
import { MARINE_BIOLOGIST_TEXT } from '@/src/data/marineBiologistContent';
import { AGRICULTURAL_ENGINEER } from '@/src/data/agriculturalEngineerContent';
import { STUDENT_AVATARS } from '@/src/types/campus';
import type { InteractiveZone } from '../types';
import type { MosqueCourtyardPanel } from './MosqueCourtyardInformation';
import { stripKeyHint, useIsPhoneLayout } from '../phoneLayout';
import { PhoneActionButton, PhoneTopBar, type PhoneMenuItem } from './PhoneControls';
import { phoneActionLabel } from '../phoneActionLabel';
import { PHONE_ACTION_TEXT, PHONE_UI_TEXT } from '@/src/data/mobileUiContent';
import { canToggleTouchPad, isTouchPadVisible, keyHintText, useIsCoarsePointer, useIsNarrowViewport } from '../touchPadVisibility';
import type { MosqueAudio } from '../useMosqueAudio';
import type { MosqueNarration } from '../useMosqueNarration';

interface WalkableControlsOverlayProps {
  activeZone: InteractiveZone | null;
  courtyardDoorHintRef?: React.Ref<HTMLDivElement>;
  courtyardDoorStatus?: 'pending' | 'loading' | 'error';
  spaceZone?: InteractiveZone | null;
  onTriggerSpace?: () => void;
  onTriggerInteraction: () => void;
  onVirtualDirection: (vx: number, vy: number) => void;
  onBackToMap?: () => void;
  onDirectEnterClassroom?: () => void;
  onExitClassroom?: () => void;
  unreachableMessage: string | null;
  currentScene:
    | 'courtyard'
    | 'classroom'
    | 'discovery_classroom'
    | 'discovery_moon'
    | 'discovery_doctor'
    | 'discovery_vet'
    | 'discovery_pilot'
    | 'discovery_architect'
    | 'discovery_firefighter'
    | 'discovery_traffic_officer'
    | 'discovery_archaeologist'
    | 'discovery_software_engineer'
    | 'discovery_scientist'
    | 'discovery_marine_biology'
    | 'discovery_agricultural'
    | 'observatory_classroom'
    | 'sultanhani_square'
    | 'sultanhani_inner'
    | ProductionCenterScene
    | MosqueScene;
  isEncounterLocked?: boolean;
  mosqueAudio?: Pick<MosqueAudio, 'enabled' | 'toggle'>;
  mosqueNarration?: Pick<MosqueNarration, 'enabled' | 'hasVoice' | 'toggle'>;
  /** Telefonda cami avlusunun bilgi düğmeleri sahnede değil menüdedir. */
  onOpenCourtyardPanel?: (panel: MosqueCourtyardPanel) => void;
  roomLift?: {
    phase: RoomLiftState['phase'];
    tableName: string;
    raisedAction: { label: string; hint: string };
    operate: (action: 'raise' | 'lower' | 'interact') => void;
  };
}

const ROOM_LIFT_HINTS: Record<RoomLiftState['phase'], string> = {
  standing: '',
  seated: '↑ veya W ile yüksel · E ile kalk',
  raising: 'Koltuk yükseliyor…',
  raised: '↓ veya S ile in',
  lowering: 'Koltuk iniyor…',
};

export function WalkableControlsOverlay({
  activeZone,
  courtyardDoorHintRef,
  courtyardDoorStatus,
  spaceZone,
  onTriggerSpace,
  onTriggerInteraction,
  onVirtualDirection,
  onExitClassroom,
  unreachableMessage,
  currentScene,
  isEncounterLocked = false,
  mosqueAudio,
  mosqueNarration,
  onOpenCourtyardPanel,
  roomLift,
}: WalkableControlsOverlayProps) {
  const campus = useOptionalCampus();
  const selectedGrade = campus?.state.selectedGrade ?? null;
  const speechEnabled = campus?.state.speechEnabled ?? false;
  const soundEnabled = mosqueAudio?.enabled ?? speechEnabled;
  const activeProfile = campus?.activeProfile ?? null;
  const currentAvatar =
    STUDENT_AVATARS.find((a) => a.id === activeProfile?.avatarId) ?? STUDENT_AVATARS[0];

  const [guideMapOpen, setGuideMapOpen] = useState(false);
  // Yön rehberi Esc ile de kapanır.
  useEffect(() => {
    if (!guideMapOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      setGuideMapOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guideMapOpen]);
  const isProductionScene = isProductionCenterScene(currentScene);
  const inMosque = isMosqueScene(currentScene);
  const returnLabel = currentScene === 'cami_avlusu' ? MOSQUE_TEXT.toCampus
    : isProductionScene && currentScene !== 'production_center' ? 'Salona Dön' : MOSQUE_TEXT.toCourtyard;
  const hasLiftRoom = Boolean(getLiftRoom(currentScene));
  const narrow = useIsNarrowViewport();
  const coarse = useIsCoarsePointer();
  const phone = useIsPhoneLayout();
  const touchPadVisible = isTouchPadVisible({
    narrow,
    enabled: campus?.state.touchPadEnabled ?? false,
    coarse,
    needsPad: currentScene === 'production_press' || hasLiftRoom,
  });
  const padToggle = canToggleTouchPad({ narrow, coarse });
  // Kapı ipucu kendi konumunu bu sarmalayıcıya göre alır; sarmalayıcı konumlandırılırsa kayar.
  const hasWalkTargetZone = Boolean(activeZone?.walkTarget || spaceZone?.walkTarget);
  const liftAtBottom = roomLift?.phase === 'seated';
  const liftAtTop = roomLift?.phase === 'raised';
  const raisedAction = liftAtTop ? roomLift.raisedAction : undefined;

  const sceneTitle = inMosque
              ? CAMPUS_BUILDING_NAMES.missions + ' — ' + MOSQUE_ROOMS[currentScene].name
              : isProductionScene
              ? currentScene === 'production_center' ? PRODUCTION_CENTER_TITLE : PRODUCTION_ROOMS[currentScene].name
              : currentScene === 'discovery_pilot' ? 'Pilot · Gökyüzünde İlk Görevim' : currentScene === 'discovery_architect' ? 'Mimar · Köşkü Tamamla' : currentScene === 'discovery_firefighter' ? 'İtfaiyeci · İtfaiye İstasyonu' : currentScene === 'discovery_traffic_officer' ? TRAFFIC_OFFICER.title : currentScene === 'discovery_archaeologist' ? 'Arkeolog · Göbeklitepe' : currentScene === 'discovery_software_engineer' ? SOFTWARE_ENGINEER_TEXT.sceneTitle : currentScene === 'discovery_scientist' ? SCIENCE_EXPERIMENT.title : currentScene === 'discovery_agricultural' ? AGRICULTURAL_ENGINEER.title : currentScene === 'discovery_marine_biology' ? MARINE_BIOLOGIST_TEXT.sceneTitle : currentScene === 'courtyard'
              ? 'Yürünebilir Kampüs Avlusu'
              : currentScene === 'classroom'
                ? 'İngilizce Sınıfı'
                : currentScene === 'discovery_classroom'
                  ? CAMPUS_BUILDING_NAMES.discovery + ' — VR Sınıfı'
                  : currentScene === 'discovery_moon'
                    ? CAMPUS_BUILDING_NAMES.discovery + ' — Ay Görevi'
                    : currentScene === 'discovery_doctor'
                      ? 'Çocuk Hastanesi — Muayene Odası'
                      : currentScene === 'discovery_vet'
                        ? 'Veteriner Hekim — Klinik'
                        : currentScene === 'observatory_classroom'
                          ? `${CAMPUS_BUILDING_NAMES.observatory} — Gözlemevi Sınıfı`
                          : currentScene === 'sultanhani_square'
                            ? 'Aksaray Sultanhanı Kervansarayı — Dış Meydan'
                            : 'Aksaray Sultanhanı Kervansarayı — İç Avlu';

  const toggleSound = mosqueAudio?.toggle ?? (() => campus?.setSpeechEnabled(!speechEnabled));
  const soundLabel = mosqueAudio ? MOSQUE_TEXT.soundControl : (speechEnabled ? 'Sesli anlatımı kapat' : 'Sesli anlatımı aç');

  /** Telefon menüsü: masaüstü üst çubuğundaki eylemlerin tümü. */
  const phoneMenuItems = (): PhoneMenuItem[] => {
    const icon = (Icon: typeof DoorOpen) => <Icon className="size-5 shrink-0" aria-hidden="true" />;
    const items: PhoneMenuItem[] = [];
    if (onExitClassroom) {
      const label = currentScene === 'sultanhani_square' || currentScene === 'sultanhani_inner'
        ? 'Sınıfa Dön'
        : currentScene === 'classroom' || currentScene === 'discovery_classroom' || currentScene === 'observatory_classroom' || isProductionScene || inMosque
          ? returnLabel
          : 'Gözlüğü Çıkar';
      items.push({ key: 'exit', label, icon: icon(DoorOpen), onSelect: onExitClassroom });
    }
    // Çıkış her zaman ilk satırdır; öğrenci seçimi ondan sonra gelir.
    items.push({
      key: 'profile',
      label: activeProfile ? activeProfile.alias : 'Öğrenci Seç',
      icon: activeProfile ? <span aria-hidden="true">{currentAvatar.emoji}</span> : icon(User),
      onSelect: () => campus?.openProfileModal(),
    });
    if (onOpenCourtyardPanel) {
      for (const { panel, label, Icon } of [
        { panel: 'value-areas', label: MOSQUE_TEACHER.valueAreas, Icon: Leaf },
        { panel: 'courtyard-map', label: MOSQUE_MAP_CONTENT.title, Icon: MapIcon },
        { panel: 'teacher-notes', label: MOSQUE_TEACHER.notesTitle, Icon: GraduationCap },
      ] as const) {
        items.push({ key: panel, label, icon: icon(Icon), opensDialog: true, onSelect: () => onOpenCourtyardPanel(panel) });
      }
    }
    if (currentScene === 'courtyard') {
      items.push({ key: 'guide', label: PHONE_UI_TEXT.guide, icon: icon(Compass), onSelect: () => setGuideMapOpen(true) });
    }
    if (padToggle && !isEncounterLocked) {
      const enabled = campus?.state.touchPadEnabled ?? false;
      items.push({ key: 'pad', label: PHONE_UI_TEXT.touchPad, icon: icon(Gamepad2), pressed: enabled, onSelect: () => campus?.setTouchPadEnabled(!enabled) });
    }
    if (mosqueNarration?.hasVoice) {
      items.push({ key: 'narration', label: MOSQUE_NARRATION_TEXT.control, icon: icon(Volume2), pressed: mosqueNarration.enabled, onSelect: mosqueNarration.toggle });
    }
    return items;
  };

  const zoneButtonText = (zone: InteractiveZone) =>
    zone.buttonLabel ?? (zone.id === 'production-travel-lift' ? 'Koltuğa otur'
      : currentScene === 'observatory_classroom' && zone.id !== 'observatory-exit-door' ? 'Keşfet' : undefined);
  // Alt kenarda kendi paneli olan sahnelerde düğme biraz yukarıda durur.
  const phoneActionPosition = roomLift
    ? 'portrait:bottom-[calc(var(--travel-lift-panel-height)_+_.75rem)] portrait:right-3 landscape:bottom-3 landscape:right-[calc(var(--travel-lift-panel-width)_+_.75rem)]'
    : currentScene === 'discovery_classroom' || currentScene === 'discovery_doctor' || currentScene === 'discovery_vet' || currentScene === 'discovery_pilot' || currentScene === 'discovery_architect' || currentScene === 'discovery_firefighter' || currentScene === 'discovery_archaeologist'
      ? 'bottom-[24dvh] right-3'
      : 'bottom-[max(.75rem,env(safe-area-inset-bottom))] right-3';

  const handlePointerDownDir = (e: React.PointerEvent<HTMLButtonElement>, vx: number, vy: number) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Tarayıcı emniyet desteği
    }
    onVirtualDirection(vx, vy);
  };

  const handlePointerUpDir = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Emniyet
    }
    onVirtualDirection(0, 0);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-5 select-none z-20">
      {/* Cami gerçek yapının birebir kopyası değildir; avlu girişinde kısa bir not gösterilir. */}
      {currentScene === 'cami_avlusu' && (
        <p className="pointer-events-none absolute left-3 top-[4.25rem] max-w-[calc(100%-1.5rem)] rounded-lg bg-[var(--campus-surface)]/90 px-2.5 py-1 text-xs font-semibold text-[var(--seljuk-navy)] shadow-xs sm:left-5 sm:top-20">
          {MOSQUE_TEXT.representative}
        </p>
      )}
      {/* Üst Çubuk: Konum Rozeti, Ses Ayarı ve Rehber Harita (Sınıf seçimi avluda yer almaz) */}
      {phone ? (
        <PhoneTopBar
          title={sceneTitle}
          items={phoneMenuItems()}
          soundOn={soundEnabled}
          soundLabel={soundLabel}
          soundPressed={mosqueAudio ? soundEnabled : undefined}
          onToggleSound={toggleSound}
        />
      ) : (
      <header className={'flex flex-wrap items-center justify-between gap-2 md:flex-nowrap' +
        (roomLift ? ' landscape:mr-[var(--travel-lift-panel-width)]' : '')}>
        <div className={'pointer-events-auto flex items-center gap-2 bg-[var(--campus-surface)]/95 backdrop-blur-xs px-3.5 py-1.5 rounded-xl border border-[var(--campus-border)] shadow-xs' +
          (isProductionScene ? ' [@media(orientation:landscape)_and_(max-height:360px)]:sr-only' : '')}>
          <Sparkles className="w-4 h-4 text-[var(--seljuk-teal)] shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-bold text-[var(--seljuk-navy)]">
            {sceneTitle}
          </span>
        </div>

        {mosqueNarration?.hasVoice && (
          <button
            type="button"
            onClick={mosqueNarration.toggle}
            aria-label={MOSQUE_NARRATION_TEXT.control}
            aria-pressed={mosqueNarration.enabled}
            className="pointer-events-auto ml-auto min-h-11 rounded-lg border border-[var(--campus-border)] bg-[var(--stone-cream)] px-2 py-1.5 text-xs font-semibold text-[var(--seljuk-navy)] shadow-xs hover:bg-[var(--campus-surface-muted)] md:mr-0"
          >
            {mosqueNarration.enabled ? MOSQUE_NARRATION_TEXT.on : MOSQUE_NARRATION_TEXT.off}
          </button>
        )}

        <div className={'pointer-events-auto ml-auto flex max-w-full flex-wrap items-center justify-end gap-2' +
          (roomLift
            ? ' [@media(orientation:landscape)_and_(max-height:480px)]:absolute [@media(orientation:landscape)_and_(max-height:480px)]:bottom-3 [@media(orientation:landscape)_and_(max-height:480px)]:right-[calc(var(--travel-lift-panel-width)_+_.75rem)]'
            : isProductionScene ? ' [@media(orientation:landscape)_and_(max-height:360px)]:absolute [@media(orientation:landscape)_and_(max-height:360px)]:bottom-3 [@media(orientation:landscape)_and_(max-height:360px)]:right-3' : '')}>
          {/* Aktif Öğrenci Profili ve Değiştirme Düğmesi */}
          {activeProfile ? (
            <button
              type="button"
              onClick={() => campus?.openProfileModal()}
              aria-label={`Öğrenci Profili: ${activeProfile.alias}. Öğrenci değiştirmek için tıkla.`}
              title="Öğrenci Değiştir"
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)]/95 backdrop-blur-xs hover:bg-[var(--stone-cream)] text-xs font-bold text-[var(--seljuk-navy)] inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <span className="text-base" aria-hidden="true">{currentAvatar.emoji}</span>
              <span className="truncate max-w-[80px] sm:max-w-[120px]">{activeProfile.alias}</span>
              {SINIF_SECIMI_ACIK && (
                <span className="text-[length:calc(10px*var(--a11y-text-scale,1))] font-bold text-[var(--seljuk-teal)] bg-[var(--seljuk-teal)]/10 px-1.5 py-0.5 rounded-md inline-block tabular-nums">
                  {selectedGrade || activeProfile.selectedGrade}. Sınıf
                </span>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => campus?.openProfileModal()}
              className="min-h-[44px] px-3 py-1.5 rounded-xl border border-[var(--seljuk-teal)]/50 bg-[var(--seljuk-teal)]/10 text-xs font-bold text-[var(--seljuk-teal)] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Öğrenci Seç</span>
            </button>
          )}

          {/* Sultanhanı Dış Meydan veya İç Avludayken Hızlı Sınıfa Dönüş Düğmesi */}
          {(currentScene === 'sultanhani_square' || currentScene === 'sultanhani_inner') &&
            onExitClassroom && (
            <button
              type="button"
              onClick={onExitClassroom}
              className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] border border-[var(--campus-border)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              aria-label="Sınıfa dön"
            >
              <DoorOpen className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
              <span>Sınıfa Dön</span>
            </button>
          )}

          {/* Sınıf İçindeyken Aktif Düzey Göstergesi (Seçim tahta yanındaki fiziksel panodan yapılır) */}
          {SINIF_SECIMI_ACIK && currentScene === 'classroom' && (
            <div
              className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs ${
                selectedGrade
                  ? 'bg-[var(--stone-cream)] text-[var(--seljuk-navy)] border-[var(--campus-border)]'
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
              title="Sınıf düzeyini tahtanın solundaki panodan değiştirebilirsin"
            >
              <GraduationCap className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
              <span className="tabular-nums font-bold">
                {selectedGrade ? `${selectedGrade}. Sınıf` : 'Sınıf Seçilmedi'}
              </span>
            </div>
          )}

          {/* Ay Görevi Sahnesindeyken Gözlüğü Çıkar Düğmesi */}
          {(currentScene === 'discovery_moon' || currentScene === 'discovery_doctor' || currentScene === 'discovery_vet' || currentScene === 'discovery_pilot' || currentScene === 'discovery_firefighter' || currentScene === 'discovery_traffic_officer' || currentScene === 'discovery_archaeologist' || currentScene === 'discovery_software_engineer' || currentScene === 'discovery_scientist' || currentScene === 'discovery_agricultural' || currentScene === 'discovery_marine_biology') && onExitClassroom && (
            <button
              type="button"
              onClick={onExitClassroom}
              className={(currentScene === 'discovery_traffic_officer' || currentScene === 'discovery_scientist' || currentScene === 'discovery_agricultural' ? 'min-h-14 min-w-14' : currentScene === 'discovery_software_engineer' || currentScene === 'discovery_marine_biology' ? 'min-h-12 min-w-12' : 'min-h-[44px]') + ' px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 border border-amber-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-md'}
              aria-label="Gözlüğü çıkar ve sınıfa dön"
            >
              <DoorOpen className="w-4 h-4 text-stone-950" aria-hidden="true" />
              <span>Gözlüğü Çıkar</span>
            </button>
          )}

          {/* Sınıf, salon ve odalardaki mevcut çıkış eylemlerinin kısayolu */}
          {(currentScene === 'classroom' ||
            currentScene === 'discovery_classroom' ||
            currentScene === 'observatory_classroom' || isProductionScene || inMosque) && onExitClassroom && (
            <button
              type="button"
              onClick={onExitClassroom}
              className={'min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] border border-[var(--campus-border)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs' +
                (isProductionScene ? ' [@media(orientation:landscape)_and_(max-height:360px)]:fixed [@media(orientation:landscape)_and_(max-height:360px)]:right-3 [@media(orientation:landscape)_and_(max-height:360px)]:top-3' : '')}
              aria-label={inMosque ? returnLabel : isProductionScene && currentScene !== 'production_center' ? 'Salona dön' : 'Avluya dön'}
            >
              <DoorOpen className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
              <span>{returnLabel}</span>
            </button>
          )}

          {/* Kampüs Rehberi / Yön Bulma Haritası Düğmesi (Yalnızca avluda) */}
          {currentScene === 'courtyard' && (
            <button
              type="button"
              onClick={() => {
                setGuideMapOpen((prev) => !prev);
              }}
              className={`min-h-[44px] px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs ${
                guideMapOpen
                  ? 'bg-[var(--seljuk-teal)] text-white border-[var(--seljuk-teal)]'
                  : 'bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] border-[var(--campus-border)]'
              }`}
              aria-label="Kampüs binaları ve yön rehberi"
              aria-expanded={guideMapOpen}
            >
              <Compass className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
              <span className="hidden sm:inline">Kampüs Rehberi</span>
            </button>
          )}

          {padToggle && !isEncounterLocked && (
            <button
              type="button"
              onClick={() => campus?.setTouchPadEnabled(!campus.state.touchPadEnabled)}
              aria-label="Yön tuşları"
              aria-pressed={campus?.state.touchPadEnabled ?? false}
              title="Yön tuşları"
              className={'min-h-12 min-w-12 shrink-0 inline-flex items-center justify-center rounded-lg border shadow-xs cursor-pointer transition-colors ' +
                (campus?.state.touchPadEnabled
                  ? 'bg-[var(--seljuk-teal)] text-white border-[var(--seljuk-teal)]'
                  : 'bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] border-[var(--campus-border)]')}
            >
              <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <AccessibilityButton />

          <FullscreenButton showText={false} className="phone:hidden" />

          {/* Sesli Anlatım Açma / Kapatma */}
          <button
            type="button"
            onClick={mosqueAudio?.toggle ?? (() => campus?.setSpeechEnabled(!speechEnabled))}
            className="min-h-[44px] px-3 py-1.5 rounded-lg border border-[var(--campus-border)] bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-xs font-semibold text-[var(--seljuk-navy)] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
            aria-label={mosqueAudio ? MOSQUE_TEXT.soundControl : (speechEnabled ? 'Sesli anlatımı kapat' : 'Sesli anlatımı aç')}
            aria-pressed={mosqueAudio ? soundEnabled : undefined}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-[var(--seljuk-teal)]" aria-hidden="true" />
                <span className={mosqueAudio ? undefined : 'hidden md:inline'}>{mosqueAudio ? MOSQUE_TEXT.soundOn : 'Ses Açık'}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-[var(--alert-rose)]" aria-hidden="true" />
                <span className={mosqueAudio ? undefined : 'hidden md:inline'}>{mosqueAudio ? MOSQUE_TEXT.soundOff : 'Ses Kapalı'}</span>
              </>
            )}
          </button>
        </div>
      </header>
      )}

      {/* Açılır Kampüs Yön Rehberi Paneli (Işınlanma Yok — Sadece Yönlendirme) */}
      {guideMapOpen && currentScene === 'courtyard' && (
        <div className={(phone ? 'max-h-[calc(100dvh_-_6rem)] overflow-y-auto ' : '') + "pointer-events-auto self-end mt-2 max-w-sm w-full bg-[var(--campus-surface)]/95 backdrop-blur-md p-4 rounded-2xl border-2 border-[var(--seljuk-teal)] shadow-2xl space-y-3 animate-in fade-in zoom-in-95 duration-200"}>
          <div className="flex items-center justify-between border-b border-[var(--campus-border)] pb-2">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-[var(--seljuk-teal)]" />
              <h2 className="text-xs sm:text-sm font-bold text-[var(--seljuk-navy)]">Kampüs Yön Rehberi</h2>
            </div>
            <button
              type="button"
              onClick={() => setGuideMapOpen(false)}
              className="grid h-11 w-11 place-items-center rounded-lg hover:bg-[var(--campus-surface-muted)] text-[var(--campus-ink-muted)] cursor-pointer"
              aria-label="Rehberi kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-[length:calc(11px*var(--a11y-text-scale,1))] text-[var(--campus-ink-muted)]">
            {phone ? PHONE_UI_TEXT.guideIntro : coarse ? (
              <>Kampüste dilediğin binaya yürüyerek ulaşabilir, kapısına yaklaştığında çıkan düğmeye dokunarak giriş yapabilirsin:</>
            ) : (
              <>Kampüste dilediğin binaya yürüyerek ulaşabilir, kapısına yaklaştığında <strong className="text-[var(--seljuk-navy)]">[E]</strong> tuşu veya düğmeyle giriş yapabilirsin:</>
            )}
          </p>

          <ul className="space-y-1.5 text-xs">
            <li className="flex items-start gap-2 p-1.5 rounded-lg bg-[var(--stone-cream)]">
              <span className="w-2 h-2 rounded-full bg-[var(--seljuk-teal)] mt-1 shrink-0" />
              <div>
                <strong className="text-[var(--seljuk-navy)]">{CAMPUS_BUILDING_NAMES.english} (Kuzeydoğu — AÇIK):</strong>
                <span className="text-[var(--campus-ink-muted)] block text-[length:calc(11px*var(--a11y-text-scale,1))]">Sınıf seçim panosu, akıllı tahta ve kelime eşleştirme.</span>
              </div>
            </li>
            <li className="flex items-start gap-2 p-1.5 rounded-lg bg-[var(--stone-cream)]">
              <span className="w-2 h-2 rounded-full bg-[var(--seljuk-teal)] mt-1 shrink-0" />
              <div>
                <strong className="text-[var(--seljuk-navy)]">{CAMPUS_BUILDING_NAMES.discovery} (Kuzeybatı — AÇIK):</strong>
                <span className="text-[var(--campus-ink-muted)] block text-[length:calc(11px*var(--a11y-text-scale,1))]">Selçuklu VR sınıfı ve sanal gerçeklik gözlüğü sergi alanı.</span>
              </div>
            </li>
            <li className="flex items-start gap-2 p-1.5 rounded-lg bg-[var(--stone-cream)]">
              <span className="w-2 h-2 rounded-full bg-[var(--seljuk-teal)] mt-1 shrink-0" />
              <div>
                <strong className="text-[var(--seljuk-navy)]">{CAMPUS_BUILDING_NAMES.observatory} (Batı — AÇIK):</strong>
                <span className="text-[var(--campus-ink-muted)] block text-[length:calc(11px*var(--a11y-text-scale,1))]">Gözlemevi sınıfı, dört keşif alanı, Güneş Sistemi ve teleskop.</span>
              </div>
            </li>
            <li className="flex items-start gap-2 p-1.5 rounded-lg bg-[var(--stone-cream)]">
              <span className="w-2 h-2 rounded-full bg-[var(--seljuk-teal)] mt-1 shrink-0" />
              <div>
                <strong className="text-[var(--seljuk-navy)]">{CAMPUS_BUILDING_NAMES.library} (Kuzey — AÇIK):</strong>
                <span className="text-[var(--campus-ink-muted)] block text-[length:calc(11px*var(--a11y-text-scale,1))]">Gezi ve Keşif Kulübü (Geziyi Planla, Gezi Yap), Tasarım Atölyesi ve Basın ve Yayın Kulübü.</span>
              </div>
            </li>
            <li className="flex items-start gap-2 p-1.5 rounded-lg bg-[var(--stone-cream)]">
              <span className="w-2 h-2 rounded-full bg-[var(--seljuk-teal)] mt-1 shrink-0" />
              <div>
                <strong className="text-[var(--seljuk-navy)]">{CAMPUS_BUILDING_NAMES.missions} (Doğu — AÇIK):</strong>
                <span className="text-[var(--campus-ink-muted)] block text-[length:calc(11px*var(--a11y-text-scale,1))]">Avlu ve harimde 11 duraklı konuşan cami gezisi ve Cami Haritası.</span>
              </div>
            </li>
            <li className="flex items-start gap-2 p-1.5 rounded-lg bg-[var(--stone-cream)]">
              <span className="w-2 h-2 rounded-full bg-[var(--seljuk-gold)] mt-1 shrink-0" />
              <div>
                <strong className="text-[var(--seljuk-navy)]">Kampüs Taç Kapısı (Güney — ÇIKIŞ):</strong>
                <span className="text-[var(--campus-ink-muted)] block text-[length:calc(11px*var(--a11y-text-scale,1))]">Ana giriş kapısına dönerek kampüsten çıkış.</span>
              </div>
            </li>
          </ul>
        </div>
      )}

      {/* Telefon: etkileşim düğmesi sağ altta; kapı kartı yerine tek yuvarlak düğme. */}
      {phone && !isEncounterLocked && !(guideMapOpen && currentScene === 'courtyard') && (activeZone || spaceZone) && (
        <div className={'absolute flex max-w-[60%] flex-col items-end gap-2 ' + phoneActionPosition}>
          {[activeZone, spaceZone].map((zone) => {
            if (!zone) return null;
            if (zone.hintOnly) {
              return (
                <p key={zone.id} role={inMosque ? 'status' : undefined} className="rounded-xl border border-[var(--seljuk-teal)] bg-[var(--campus-surface)]/95 px-3 py-2 text-right text-xs font-bold text-[var(--seljuk-navy)] shadow-md">
                  {stripKeyHint(zone.prompt)}
                </p>
              );
            }
            const status = zone.walkTarget ? courtyardDoorStatus : undefined;
            const hasShortcut = (hasLiftRoom || inMosque || zone.id === 'enter-kiosk') && zone.interactionKey === 'e';
            return (
              <PhoneActionButton
                key={zone.id}
                zone={zone}
                label={status === 'loading' ? PHONE_ACTION_TEXT.loading : status === 'error' ? PHONE_ACTION_TEXT.retry : phoneActionLabel(zone, zoneButtonText(zone))}
                disabled={status === 'pending' || status === 'loading'}
                keyShortcut={hasShortcut ? 'E' : undefined}
                onClick={zone === spaceZone && onTriggerSpace ? onTriggerSpace : onTriggerInteraction}
              />
            );
          })}
        </div>
      )}

      {/* Ulaşılamayan nokta veya etkileşim bildirimi */}
      <div className={phone
        ? 'absolute inset-x-24 bottom-3 flex flex-col items-center gap-2'
        : isProductionScene && currentScene !== 'production_center'
        ? 'absolute bottom-3 right-3 flex max-w-[calc(100%_-_10rem)] flex-col items-end gap-2 sm:bottom-16 sm:max-w-xs [@media(orientation:landscape)_and_(max-height:360px)]:bottom-[4.5rem]'
        : currentScene === 'discovery_classroom' || currentScene === 'discovery_doctor' || currentScene === 'discovery_vet' || currentScene === 'discovery_pilot' || currentScene === 'discovery_architect' || currentScene === 'discovery_firefighter' || currentScene === 'discovery_archaeologist'
        ? 'absolute inset-x-3 bottom-[24dvh] flex flex-col items-center gap-2'
        : narrow && !hasWalkTargetZone
        ? 'absolute bottom-3 flex flex-col items-center gap-2 ' + (touchPadVisible ? 'left-40 right-3' : 'inset-x-3')
        : 'flex flex-col items-center gap-2'}>
        {unreachableMessage && (WALK_ERROR_MESSAGES.has(unreachableMessage) ? (
          <div
            role="alert"
            className="pointer-events-auto bg-[var(--alert-rose-soft)] text-[var(--alert-rose)] text-xs font-bold px-4 py-2 rounded-full border border-[var(--alert-rose)]/40 shadow-md"
          >
            {unreachableMessage}
          </div>
        ) : (
          // Bilgi ve yönlendirme mesajları hata gibi görünmesin: sakin renk, zıplamadan.
          <div
            role="status"
            className="pointer-events-auto max-w-md bg-[var(--campus-surface)] text-[var(--seljuk-navy)] text-xs font-semibold px-4 py-2 rounded-2xl border border-[var(--seljuk-teal)]/50 shadow-md text-center"
          >
            {unreachableMessage}
          </div>
        ))}

        {/* Aktif Etkileşim Balonu (Örn: [E] İngilizce Sınıfına Gir / Akıllı Tahtayı Aç) */}
        {!phone && !isEncounterLocked && [activeZone, spaceZone].map((zone) => zone && (
          <div
            key={zone.id}
            ref={zone.walkTarget ? courtyardDoorHintRef : undefined}
            role={inMosque && zone.hintOnly ? 'status' : undefined}
            className={'pointer-events-auto flex flex-col items-center gap-2 bg-[var(--campus-surface)]/95 backdrop-blur-md px-5 py-3 rounded-2xl border-2 border-[var(--seljuk-teal)] shadow-xl text-center' +
              (inMosque ? '' : ' animate-pulse') +
              (zone.walkTarget ? ' absolute left-1/2 top-1/2 w-max max-w-[min(15rem,calc(100%-1.5rem))] -translate-x-1/2' : '')}
          >
            <p id={`walkable-zone-prompt-${zone.id}`} className="text-xs sm:text-sm font-bold text-[var(--seljuk-navy)]">
              {zone.walkTarget && courtyardDoorStatus === 'loading' ? 'Hazırlanıyor…' : keyHintText(zone.prompt, coarse)}
            </p>
            {!zone.hintOnly && (
              <button
                type="button"
                aria-describedby={(hasLiftRoom || inMosque || zone.id === 'enter-kiosk') && zone.interactionKey === 'e'
                  ? `walkable-zone-prompt-${zone.id}` : undefined}
                aria-keyshortcuts={(hasLiftRoom || inMosque || zone.id === 'enter-kiosk') && zone.interactionKey === 'e' ? 'E' : undefined}
                disabled={Boolean(zone.walkTarget && (courtyardDoorStatus === 'pending' || courtyardDoorStatus === 'loading'))}
                onClick={zone === spaceZone ? onTriggerSpace : onTriggerInteraction}
                onKeyDown={zone.interactionKey === 'e' ? (event) => {
                  if (event.key === ' ') event.preventDefault();
                } : undefined}
                className="min-h-[48px] px-6 py-2 rounded-xl bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer shadow-md"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {keyHintText(zone.walkTarget && courtyardDoorStatus === 'error' ? 'Tekrar dene [E]' : zone.buttonLabel ?? (zone.id === 'production-travel-lift' ? 'Koltuğa otur [E]'
                    : currentScene === 'observatory_classroom' && zone.id !== 'observatory-exit-door'
                      ? 'Keşfet [E]'
                      : 'Etkileşimi Başlat [E]'), coarse)}
                </span>
              </button>
            )}
          </div>
        ))}
      </div>

      {roomLift && (
        <div
          role="group"
          aria-label={`${roomLift.tableName}: asansörlü koltuk kontrolleri`}
          className="pointer-events-auto absolute inset-x-0 bottom-0 flex h-[var(--travel-lift-panel-height)] flex-col justify-center gap-1.5 border-t border-[var(--campus-border)] bg-[var(--campus-surface)] px-3 pt-2 pb-[calc(.5rem_+_env(safe-area-inset-bottom,0px))] landscape:inset-y-0 landscape:left-auto landscape:h-full landscape:w-[var(--travel-lift-panel-width)] landscape:border-t-0 landscape:border-l"
        >
          <p aria-live="polite" className="text-center text-xs font-bold leading-tight text-[var(--seljuk-navy)]">
            {phone
              ? roomLift.phase === 'seated' ? PHONE_UI_TEXT.liftSeated : roomLift.phase === 'raised' ? PHONE_UI_TEXT.liftRaised : stripKeyHint(ROOM_LIFT_HINTS[roomLift.phase])
              : <>{keyHintText(ROOM_LIFT_HINTS[roomLift.phase], coarse)}{raisedAction ? ` · ${keyHintText(raisedAction.hint, coarse)}` : null}</>}
            {liftAtTop && <span className="block font-semibold">Çıkmak için koltuğu indir.</span>}
          </p>
          <div className={'grid gap-2 landscape:grid-cols-1 ' + (liftAtTop ? 'grid-cols-2' : 'grid-cols-3')}>
            {([
              { action: 'raise', label: 'Yukarı', enabled: liftAtBottom },
              { action: 'lower', label: 'Aşağı', enabled: liftAtTop },
              { action: 'interact', label: raisedAction?.label ?? 'Kalk [E]', enabled: liftAtBottom || liftAtTop },
            ] as const).filter(({ action }) => !liftAtTop || action !== 'raise').map(({ action, label, enabled }) => (
              <button
                key={action}
                type="button"
                disabled={!enabled}
                aria-keyshortcuts={action === 'interact' && enabled ? 'E' : undefined}
                onClick={() => roomLift.operate(action)}
                className="min-h-[44px] min-w-[44px] rounded-lg border border-[var(--campus-border)] bg-[var(--seljuk-teal)] px-2 py-1 text-xs font-bold text-white enabled:cursor-pointer enabled:hover:bg-[var(--seljuk-teal-hover)] disabled:bg-[var(--stone-cream)] disabled:text-[var(--campus-ink-muted)]"
              >
                {phone ? stripKeyHint(label) : keyHintText(label, coarse)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Alt Çubuk: Klavye Yardım İpucu ve Mobil Dokunmatik D-Pad */}
      {!isEncounterLocked && (
      <footer className="flex items-end justify-between gap-4">
        {/* Sol Alt: Yön tuşları (dar ekranda öğrenci açarsa). Yalnızca dört düğme dokunmayı yakalar;
            köşeler ve orta boşluk sahneye geçirgendir. */}
        {touchPadVisible && (
        <div
          className="pointer-events-none grid grid-cols-3 grid-rows-3 w-36 h-36 opacity-75 touch-none"
          role="group"
          aria-label="Dokunmatik yön kontrolleri"
        >
          <button
            type="button"
            onPointerDown={(e) => handlePointerDownDir(e, 0, -1)}
            onPointerUp={handlePointerUpDir}
            onPointerLeave={handlePointerUpDir}
            onPointerCancel={handlePointerUpDir}
            onLostPointerCapture={handlePointerUpDir}
            className="pointer-events-auto col-start-2 row-start-1 min-h-12 min-w-12 rounded-xl bg-[var(--campus-surface)] active:bg-[var(--seljuk-teal)] active:text-white flex items-center justify-center text-[var(--seljuk-navy)] border border-[var(--campus-border)] shadow-md cursor-pointer touch-none select-none"
            aria-label="Yukarı"
          >
            <ArrowUp className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => handlePointerDownDir(e, -1, 0)}
            onPointerUp={handlePointerUpDir}
            onPointerLeave={handlePointerUpDir}
            onPointerCancel={handlePointerUpDir}
            onLostPointerCapture={handlePointerUpDir}
            className="pointer-events-auto col-start-1 row-start-2 min-h-12 min-w-12 rounded-xl bg-[var(--campus-surface)] active:bg-[var(--seljuk-teal)] active:text-white flex items-center justify-center text-[var(--seljuk-navy)] border border-[var(--campus-border)] shadow-md cursor-pointer touch-none select-none"
            aria-label="Sol"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => handlePointerDownDir(e, 1, 0)}
            onPointerUp={handlePointerUpDir}
            onPointerLeave={handlePointerUpDir}
            onPointerCancel={handlePointerUpDir}
            onLostPointerCapture={handlePointerUpDir}
            className="pointer-events-auto col-start-3 row-start-2 min-h-12 min-w-12 rounded-xl bg-[var(--campus-surface)] active:bg-[var(--seljuk-teal)] active:text-white flex items-center justify-center text-[var(--seljuk-navy)] border border-[var(--campus-border)] shadow-md cursor-pointer touch-none select-none"
            aria-label="Sağ"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => handlePointerDownDir(e, 0, 1)}
            onPointerUp={handlePointerUpDir}
            onPointerLeave={handlePointerUpDir}
            onPointerCancel={handlePointerUpDir}
            onLostPointerCapture={handlePointerUpDir}
            className="pointer-events-auto col-start-2 row-start-3 min-h-12 min-w-12 rounded-xl bg-[var(--campus-surface)] active:bg-[var(--seljuk-teal)] active:text-white flex items-center justify-center text-[var(--seljuk-navy)] border border-[var(--campus-border)] shadow-md cursor-pointer touch-none select-none"
            aria-label="Aşağı"
          >
            <ArrowDown className="w-6 h-6" />
          </button>
        </div>
        )}

        {/* Sağ Alt / Masaüstü Yardımcı İpucu (telefonda Yardım panelinde anlatılır) */}
        {!phone && (
        <div className={'hidden sm:flex pointer-events-auto items-center gap-2 bg-[var(--campus-surface)]/90 backdrop-blur-xs px-4 py-2 rounded-xl border border-[var(--campus-border)] text-xs text-[var(--campus-ink-muted)]' + (hasLiftRoom ? ' ml-auto' : '')}>
          <HelpCircle className="w-4 h-4 text-[var(--seljuk-teal)]" />
          {coarse ? (
            <span>
              Yere <strong className="text-[var(--seljuk-navy)]">dokunarak</strong> yürü • Yaklaşınca çıkan{' '}
              <strong className="text-[var(--seljuk-navy)]">düğmeye dokun</strong>
            </span>
          ) : (
            <span>
              <strong className="text-[var(--seljuk-navy)]">Yön Tuşları</strong> veya{' '}
              <strong className="text-[var(--seljuk-navy)]">W-A-S-D</strong> ile yürü • Yere{' '}
              <strong className="text-[var(--seljuk-navy)]">tıkla</strong> • Yaklaşınca{' '}
              <strong className="text-[var(--seljuk-navy)]">[E]</strong> ile etkileşime gir
            </span>
          )}
        </div>
        )}
      </footer>
      )}
    </div>
  );
}
