import { lazy, Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import SamanyoluActivityDialog from './components/SamanyoluActivityDialog';
import SolarSystemActivityDialog from './components/SolarSystemActivityDialog';
import { Sparkles, DoorOpen } from 'lucide-react';
import { SINIF_SECIMI_ACIK } from '@/src/data/gradeSelectionConfig';
import { SUPPORTED_GRADES } from '@/src/types/campus';
import { WalkableCanvasEngine } from './engine/WalkableCanvasEngine';
import { drawCharacter } from './engine/characterRenderer';
import { projectLiftTableAnchor, renderLiftRoomBackground, renderLiftRoomEntities } from './engine/travelClubSceneRenderer';
import { getLiftRoom, type LiftRoomTable, type RoomLiftState } from '@/src/data/liftRooms';
import {
  PRODUCTION_CENTER,
  PRODUCTION_CENTER_TITLE,
  PRODUCTION_HALL,
  PRODUCTION_HALL_FLOOR,
  PRODUCTION_HALL_OBSTACLES,
  PRODUCTION_ROOM_SCENES,
  PRODUCTION_ROOMS,
  PRODUCTION_TRAVEL_ROUTE,
  PRODUCTION_TRAVEL_STATE,
  isProductionCenterScene,
  isProductionTravelState,
  productionDoorReturn,
  type ProductionCenterScene,
  type ProductionRoomScene,
} from '@/src/data/productionCenter';
import { PRESS_CLUB, PRESS_CLUB_FLOOR, PRESS_CLUB_FLOOR_OBSTACLES } from '@/src/data/pressClub';
import { connectPressClubStairs } from './engine/pressClubStairs';
import { renderPressClubBackground, renderPressClubStudent } from './engine/pressClubSceneRenderer';
import { WORKSHOP_TITLE } from '@/src/data/workshop';
import { createCourtyardLavenderLayer } from './engine/courtyardLavender';
import {
  CLASSROOM_POINTS, CLINIC_EXITS, COURTYARD_DOORS,
  COURTYARD_GATE_ARRIVAL, COURTYARD_POINTS, courtyardDoorZone, DISCOVERY_CLASSROOM_EXIT, doorZone,
  FIREFIGHTER_POINTS, GOBEKLI_POINTS, HALL_DOORS, liftRoomExitRing, MOON_POINTS, OBSERVATORY_POINTS, PRESS_EXIT,
  ringActivates, ringZone, standRing, SULTANHANI_POINTS,
} from '@/src/data/interactionPoints';
import {
  getMosqueActivity, getMosquePanelActivity, isMosqueScene, MOSQUE_ACTIVITY_TEXT, MOSQUE_ARCADE_COLUMNS, MOSQUE_DOORS,
  MOSQUE_HALL_RETURN, MOSQUE_PANEL_TEXT, MOSQUE_ROOMS, MOSQUE_STOPS, MOSQUE_STOP_POINTS, MOSQUE_TEXT,
  type MosqueActivity, type MosquePanelActivity, type MosqueHallVisual, type MosqueScene,
} from '@/src/data/mosque';
import { MOSQUE_TEACHER, MOSQUE_VALUE_AREAS } from '@/src/data/mosqueContent';
import { RECORDED_VOICE_CREDIT } from '@/src/data/recordedVoices';
import { useMosqueCourtyardActivities } from './useMosqueCourtyardActivities';
import { useMosqueNarration } from './useMosqueNarration';
import { MosqueCourtyardActivities } from './components/MosqueCourtyardActivities';
import { MosqueCourtyardInformation, type MosqueCourtyardHandle } from './components/MosqueCourtyardInformation';
import {
  canPreloadCourtyardInterior, courtyardInteriorByZone, DOOR_ENTRY_TIMEOUT_MS, interiorRenderers,
  isDoorInteriorReady, prefetchDoorInterior, prepareDoorEntry, prepareCourtyardInterior, type CourtyardInterior, type DoorInterior,
} from './engine/courtyardInteriorLoader';
import { startObservatoryWarmup } from './engine/observatoryWarmup';
import { isKeyOwnedByFocusedElement } from './engine/interactionKeys';
import { registerBreakGuard, useBreakPhase } from '@/src/services/breakReminder';
import {
  COURTYARD_OBSTACLES,
  renderCourtyardBackground,
  renderCourtyardLayeredBackground,
  renderCourtyardEntities,
  renderCourtyardForeground,
} from './engine/courtyardSceneRenderer';
import {
  MOON_SCENE,
  DISCOVERY_MOON_OBSTACLES,
  renderDiscoveryMoonBackground,
  renderDiscoveryMoonEntities,
  renderDiscoveryMoonWalkableScene,
} from './engine/discoveryMoonSceneRenderer';
import {
  CAREER_LIST,
  DISCOVERY_VR_CONFIG,
  type CareerDefinition,
  type DiscoveryVrState,
} from '@/src/data/discoveryCareerConfig';
import type { ObservatoryStationDefinition } from '@/src/data/observatoryClassroomConfig';
import { DOCTOR_ROOM, DOCTOR_STETHOSCOPE, canReachDoctorPatient } from '@/src/data/doctorVisitContent';
import { CareerExitConfirm, CAREER_ESCAPE_SCENES } from './components/CareerExitConfirm';
import { WALK_ERROR_TEXT } from '@/src/data/walkMessages';
import { useDoctorVisit } from './useDoctorVisit';
import { VETERINARY_CLINIC, VET_ITEM_REACH } from '@/src/data/veterinaryClinicContent';
import { useVeterinaryClinicVisit } from './useVeterinaryClinicVisit';
import { PILOT_APRON } from '@/src/data/pilotExperienceContent';
import { usePilotExperience } from './usePilotExperience';
import { hasStartedLaterGrade3Stage } from '@/src/services/grade3LaterStageProgress';
import {
  PILOT_APRON_OBSTACLES, PILOT_CAPTAIN_ATLAS, preloadPilotExperience,
  renderPilotApron, renderPilotApronActors,
} from './engine/pilotApronSceneRenderer';
import { preloadArchitectAssets } from './engine/architectPavilionRenderer';
import { FIREFIGHTER_STATION } from '@/src/data/firefighterStationContent';
import { TRAFFIC_OFFICER } from '@/src/data/trafficOfficerContent';
import { SCIENCE_EXPERIMENT } from '@/src/data/scienceExperimentContent';
import { SOFTWARE_ENGINEER_TEXT } from '@/src/data/softwareEngineerContent';
import { MARINE_BIOLOGIST_TEXT } from '@/src/data/marineBiologistContent';
import { AGRICULTURAL_ENGINEER, agriculturalSceneBase } from '@/src/data/agriculturalEngineerContent';
import { agriculturalZones } from './agriculturalFlow';
import { useAgriculturalEngineerVisit } from './useAgriculturalEngineerVisit';
import { AgriculturalGardenOverlay } from './components/AgriculturalGardenOverlay';
import { renderAgriculturalGardenBackground, renderAgriculturalGardenEntities } from './engine/agriculturalGardenSceneRenderer';
import {
  GOBEKLI_COORDS,
  GOBEKLI_EXCAVATION_CONFIG,
  GOBEKLI_OBSTACLES,
  GOBEKLI_SCENE,
  GOBEKLI_UI_TEXT,
  GOBEKLI_WALKABLE_MASK,
} from '@/src/data/gobeklitepeConfig';
import {
  preloadGobeklitepeAssets,
  renderGobeklitepeActors,
  renderGobeklitepeBackground,
} from './engine/gobeklitepeSceneRenderer';
import { useGobeklitepeDiscovery } from './useGobeklitepeDiscovery';
import {
  FIREFIGHTER_STATION_OBSTACLES,
  preloadFirefighterStation,
  renderFirefighterStationActors,
  renderFirefighterStationBackground,
} from './engine/firefighterStationSceneRenderer';
import { useFirefighterVisit } from './useFirefighterVisit';
import { useCourtyardDoorVoice } from './useCourtyardDoorVoice';
import { FirefighterVisitOverlay } from './components/FirefighterVisitOverlay';
import {
  VETERINARY_ADULTS_ATLAS,
  VETERINARY_CLINIC_OBSTACLES,
  preloadVeterinaryClinic,
  renderVeterinaryClinicBackground,
  renderVeterinaryClinicEntities,
} from './engine/veterinaryClinicSceneRenderer';
import {
  DOCTOR_ROOM_OBSTACLES,
  preloadDoctorRoom,
  renderDoctorRoomBackground,
  renderDoctorRoomEntities,
  updateDoctorSpeechAnchor,
} from './engine/doctorRoomSceneRenderer';
import {
  PORTAL,
  renderSultanhaniBackground,
  renderSultanhaniEntities,
  renderSultanhaniInnerBackground,
  renderSultanhaniInnerEntities,
  SULTANHANI_INNER,
  SULTANHANI_SQUARE,
} from './engine/sultanhaniSceneRenderer';
import {
  getSultanhaniTouristAtlas, isCourtyardAssetsReady, preloadCourtyardAssets, preloadMarineBiologistAssets, preloadMoonAssets, preloadScienceAssets, preloadSoftwareEngineerAssets,
  preloadAgriculturalAssets,
} from './engine/assetLoader';
import { WalkableControlsOverlay } from './components/WalkableControlsOverlay';
import {
  NpcSpeechBubble,
  type ActiveSpeechBubbleState,
  type StudentChoicePromptState,
} from './components/NpcSpeechBubble';
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';
import { STUDENT_REFERENCE_SPEED_PX, SULTANHANI_TOURIST_NPC } from '@/src/data/sultanhaniNpc';
import {
  advanceSultanhaniFlowState,
  advanceSultanhaniInnerFlowState,
  buildSultanhaniDialogExchanges,
  buildSultanhaniInnerDialogExchanges,
  logSultanhaniFlow,
  mapFlowStateToEncounterPhase,
  resolveStudentVoiceGender,
  resolveSultanhaniStudentName,
  SULTANHANI_FEEDBACK_COPY,
  SULTANHANI_TIMINGS,
  type SultanhaniDialogChoiceOption,
  type SultanhaniDialogExchange,
  type SultanhaniEncounterPhase,
  type SultanhaniFlowEvent,
  type SultanhaniFlowState,
  type SultanhaniInnerFlowEvent,
  type SultanhaniInnerFlowState,
} from '@/src/data/sultanhaniDialogContent';
import {
  initSultanhaniSceneVoices,
  playSultanhaniSpeechLine,
  resetSultanhaniSceneVoices,
  waitAbortable,
} from './engine/sultanhaniSpeechRunner';
import { stopSpeaking } from '@/src/services/speech';
import type { StudentCharacterId } from '@/src/data/studentCharacters';
import { useOptionalCampus } from '../../app/CampusProviders';
import type { CharacterDirection, InteractiveZone, Position, SceneObstacle, WalkableSceneConfig } from './types';
import type { MissionStageId } from '@/src/types/campus';
import { reducedMotionQuery } from '@/src/services/accessibilityRuntime';
import { placeCourtyardDoorHint, studentWorldBox } from './courtyardDoorHintPlacement';

const ObservatoryArchitecturalLabels = lazy(() => import('./components/ObservatoryClassroomOverlay').then((module) => ({ default: module.ObservatoryArchitecturalLabels })));
const ObservatoryStationCard = lazy(() => import('./components/ObservatoryClassroomOverlay').then((module) => ({ default: module.ObservatoryStationCard })));
const TelescopeView = lazy(() => import('./components/TelescopeView'));
const SAMANYOLU_STATION_ID = 'observatory-area-galaxies-space';
const SKY_PAINTER_STATION_ID = 'observatory-area-stars-constellations';
const SOLAR_SYSTEM_STATION_ID = 'observatory-area-solar-system';
const TELESCOPE_STATION_ID = 'observatory-telescope';
const EarthSunMoonModal = lazy(() => import('./components/EarthSunMoonModal').then((module) => ({ default: module.EarthSunMoonModal })));
const PressReaderPanel = lazy(() => import('@/src/features/press-club/PressReaderPanel'));
// Harimdeki durak panelleri yalnız bir durak açılınca indirilir (G13: ilk yükü küçültür).
const loadMosqueHallActivities = () => import('./components/MosqueHallActivities');
const MosqueStopActivities = lazy(() => loadMosqueHallActivities().then((module) => ({ default: module.MosqueStopActivities })));
const SkyPainterModal = lazy(() => import('./components/SkyPainterModal').then((module) => ({ default: module.SkyPainterModal })));
const DiscoveryCareerLayer = lazy(() => import('./components/DiscoveryCareerModal').then((module) => ({ default: module.DiscoveryCareerLayer })));
const DiscoveryCareerModal = lazy(() => import('./components/DiscoveryCareerModal').then((module) => ({ default: module.DiscoveryCareerModal })));
const PilotApronOverlay = lazy(() => import('./components/PilotApronOverlay').then((module) => ({ default: module.PilotApronOverlay })));
const PilotCockpit = lazy(() => import('./components/PilotCockpit').then((module) => ({ default: module.PilotCockpit })));
const loadTrafficOfficer = () => import('./components/TrafficOfficerExperience');
const TrafficOfficerExperience = lazy(() => loadTrafficOfficer().then((module) => ({ default: module.TrafficOfficerExperience })));

const loadScienceExperiment = () => import('./components/ScienceExperimentView');
const ScienceExperimentView = lazy(() => loadScienceExperiment().then((module) => ({ default: module.ScienceExperimentView })));
function preloadScienceExperiment() {
  void loadScienceExperiment().catch(() => {});
  void preloadScienceAssets();
}

function preloadTrafficOfficer() {
  void loadTrafficOfficer().then((module) => module.preloadTrafficOfficer()).catch(() => {});
}
const loadSoftwareEngineer = () => import('./components/SoftwareEngineerExperience');
const SoftwareEngineerExperience = lazy(() => loadSoftwareEngineer().then((module) => ({ default: module.SoftwareEngineerExperience })));
const loadMarineBiologist = () => import('./components/MarineBiologistExperience');
const MarineBiologistExperience = lazy(() => loadMarineBiologist().then((module) => ({ default: module.MarineBiologistExperience })));
const ArchitectExperienceView = lazy(() => import('./components/ArchitectExperienceView').then((module) => ({ default: module.ArchitectExperienceView })));
const GobeklitepeOverlay = lazy(() => import('./components/GobeklitepeOverlay').then((module) => ({ default: module.GobeklitepeOverlay })));
const VeterinaryClinicOverlay = lazy(() => import('./components/VeterinaryClinicOverlay').then((module) => ({ default: module.VeterinaryClinicOverlay })));
const loadDoctorVisitOverlay = () => import('./components/DoctorVisitOverlay');
const DoctorVisitOverlay = lazy(() => loadDoctorVisitOverlay().then((module) => ({ default: module.DoctorVisitOverlay })));
const GradeBoardModal = lazy(() => import('./components/GradeBoardModal').then((module) => ({ default: module.GradeBoardModal })));
const TableStationModal = lazy(() => import('./components/TableStationModal').then((module) => ({ default: module.TableStationModal })));
const loadWorkshopTablePanel = () => import('./components/WorkshopTablePanel');
const WorkshopTablePanel = lazy(() => loadWorkshopTablePanel().then((module) => ({ default: module.WorkshopTablePanel })));

const REQUIRE_TABLE_COMPLETION_FOR_SMARTBOARD = false;
const ROOM_LIFT_DISMOUNT_LOCK_MS = 400;
const COURTYARD_START_TIMEOUT_MS = 3000;
const LOADING_INDICATOR_DELAY_MS = 350;
const LOADING_INDICATOR_MIN_MS = 400;

function deferLoadingIndicator(show: () => void, timeoutMs: number) {
  const deadline = performance.now() + timeoutMs;
  let visibleUntil = 0;
  let finishTimer: ReturnType<typeof setTimeout> | undefined;
  const showTimer = setTimeout(() => {
    const minimumEnd = performance.now() + LOADING_INDICATOR_MIN_MS;
    if (minimumEnd > deadline) return;
    visibleUntil = minimumEnd;
    show();
  }, LOADING_INDICATOR_DELAY_MS);

  return {
    finish(complete: () => void) {
      clearTimeout(showTimer);
      const remaining = visibleUntil - performance.now();
      if (remaining > 0) finishTimer = setTimeout(complete, remaining);
      else complete();
    },
    cancel() {
      clearTimeout(showTimer);
      clearTimeout(finishTimer);
    },
  };
}

export interface WalkableCampusViewProps {
  characterId?: StudentCharacterId;
  arrivedThroughGate?: boolean;
  initialScene?:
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
    | ProductionCenterScene;
  onBackToMap?: () => void;
  onExitToGate?: () => void;
}

export function WalkableCampusView(props: WalkableCampusViewProps) {
  const scene = props.initialScene;
  if ((scene === 'classroom' || scene === 'discovery_classroom' ||
      scene === 'production_center' || scene === 'observatory_classroom') && !isDoorInteriorReady(scene)) {
    use(prepareCourtyardInterior(scene));
  }
  return <WalkableCampusScene {...props} />;
}

function WalkableCampusScene({
  characterId,
  arrivedThroughGate = false,
  initialScene = 'courtyard',
  onBackToMap,
  onExitToGate,
}: WalkableCampusViewProps) {
  const navigate = useNavigate();
  const { pathname, search, hash, state: locationState } = useLocation();
  const campusHistoryState = useRef(locationState);
  useEffect(() => { campusHistoryState.current = locationState; }, [locationState]);
  const campus = useOptionalCampus();
  const selectedGrade = campus?.state.selectedGrade ?? null;
  const selectedGradeRef = useRef<number | null>(selectedGrade);
  const onExitToGateRef = useRef(onExitToGate);
  const campusRef = useRef(campus);

  const currentMissionProgress =
    campus && selectedGrade
      ? campus.getMissionProgress('kapilarin-anlattigi-hikaye', selectedGrade)
      : null;
  const completedStages = useMemo(() => {
    if (!SINIF_SECIMI_ACIK && campus) {
      const merged = new Set<string>();
      for (const grade of SUPPORTED_GRADES) {
        const progress = campus.getMissionProgress('kapilarin-anlattigi-hikaye', grade);
        for (const s of progress?.completedStages ?? []) merged.add(s);
      }
      return Array.from(merged);
    }
    return currentMissionProgress?.completedStages ?? [];
  }, [campus, currentMissionProgress?.completedStages]);
  const completedStagesRef = useRef<string[]>(completedStages);

  useEffect(() => {
    completedStagesRef.current = completedStages;
  }, [completedStages]);

  useEffect(() => {
    selectedGradeRef.current = selectedGrade;
  }, [selectedGrade]);

  useEffect(() => {
    onExitToGateRef.current = onExitToGate;
  }, [onExitToGate]);

  useEffect(() => {
    campusRef.current = campus;
  }, [campus]);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<WalkableCanvasEngine | null>(null);
  const characterIdRef = useRef(characterId);

  useEffect(() => {
    characterIdRef.current = characterId;
    if (engineRef.current) engineRef.current.player.characterId = characterId;
  }, [characterId]);
  const sceneTransitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const productionWaitIndicator = useRef<ReturnType<typeof deferLoadingIndicator> | null>(null);

  // Sahne içi son konumları saklayarak geri dönüşlerde konumu koruma (Section 6)
  const lastCourtyardPosRef = useRef<Position>(
    arrivedThroughGate ? COURTYARD_GATE_ARRIVAL : { x: 700, y: 560 },
  );
  const lastClassroomPosRef = useRef<Position>({ x: 480, y: 520 });
  const lastDiscoveryClassroomPosRef = useRef<Position | null>(null);
  const lastObservatoryClassroomPosRef = useRef<Position | null>(null);
  // Gezi masasından "Masadan Çık" ile dönen öğrenci o masanın önünde belirir.
  const returnTable = getLiftRoom(initialScene)?.tables.find(({ travel }) =>
    travel && typeof locationState === 'object' && locationState !== null &&
    (locationState as { travelTable?: unknown }).travelTable === travel.mode);
  const productionArrivalRef = useRef<{ position: Position; direction: CharacterDirection }>({
    position: returnTable?.lift.dismount ?? getLiftRoom(initialScene)?.spawn ??
      (initialScene === 'production_press' ? PRESS_CLUB.spawn : PRODUCTION_HALL.spawn),
    direction: returnTable?.lift.direction ?? 'up',
  });
  const lastSultanhaniPosRef = useRef<Position>(SULTANHANI_SQUARE.spawn);
  const sultanhaniSquareEntryRef = useRef<'initial' | 'smart-board' | 'courtyard-exit'>('initial');
  const discoveryDoorOpeningLockRef = useRef(false);
  const discoveryDoorProgressRef = useRef(0);
  const discoveryDoorAnimFrameRef = useRef<number | null>(null);
  const discoveryDoorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [currentScene, setCurrentScene] = useState<NonNullable<WalkableCampusViewProps['initialScene']> | MosqueScene>(initialScene);
  const [courtyardStarted, setCourtyardStarted] = useState(() => isCourtyardAssetsReady(characterId));
  const [courtyardWaitVisible, setCourtyardWaitVisible] = useState(false);
  const courtyardStarting = currentScene === 'courtyard' && !courtyardStarted &&
    (courtyardWaitVisible || !isCourtyardAssetsReady(characterId));

  // Gözlemevi sınıfı hazırken boş zamanda Güneş Sistemi ve Ay Gezgini dosyalarını önceden ısıt;
  // sahneden çıkınca bekleyen iş iptal edilir.
  useEffect(() => {
    if (currentScene !== 'observatory_classroom') return;
    return startObservatoryWarmup();
  }, [currentScene]);

  useEffect(() => {
    if (currentScene !== 'courtyard') return;
    const assets = preloadCourtyardAssets(characterId);
    if (courtyardStarted) return;

    const indicator = deferLoadingIndicator(() => setCourtyardWaitVisible(true), COURTYARD_START_TIMEOUT_MS);
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      indicator.finish(() => {
        // Refresh the paused Canvas before revealing the first frame.
        if (engineRef.current?.getIsPaused()) engineRef.current.pause();
        setCourtyardStarted(true);
        setCourtyardWaitVisible(false);
      });
    };
    const timer = window.setTimeout(finish, COURTYARD_START_TIMEOUT_MS);
    void assets.then(finish);
    return () => {
      settled = true;
      window.clearTimeout(timer);
      indicator.cancel();
    };
  }, [characterId, courtyardStarted, currentScene]);

  const liftRoom = getLiftRoom(currentScene);
  const roomLiftRef = useRef<RoomLiftState>({ phase: 'standing' });
  const [roomLift, setRoomLift] = useState<RoomLiftState>({ phase: 'standing' });
  const roomLiftTimer = useRef<number | null>(null);
  const roomLiftUnlockAt = useRef(0);
  const liftTableActionRef = useRef<HTMLButtonElement>(null);
  const [activeZone, setActiveZone] = useState<InteractiveZone | null>(null);
  const courtyardDoorHintRef = useRef<HTMLDivElement>(null);
  const courtyardActiveDoor = useRef<CourtyardInterior | undefined>(undefined);
  const courtyardEntry = useRef<{ indicator: ReturnType<typeof deferLoadingIndicator> } | null>(null);
  const [doorFeedback, setDoorFeedback] = useState<{
    scene: CourtyardInterior;
    status: 'pending' | 'loading' | 'error';
  } | null>(null);

  const requestCourtyardEntry = useCallback((scene: CourtyardInterior, enter: () => void) => {
    if (courtyardActiveDoor.current !== scene || courtyardEntry.current ||
        campusRef.current?.isProfileModalOpen) return;
    if (isDoorInteriorReady(scene)) {
      enter();
      return;
    }

    const indicator = deferLoadingIndicator(() => {
      if (courtyardEntry.current === request) setDoorFeedback({ scene, status: 'loading' });
    }, DOOR_ENTRY_TIMEOUT_MS);
    const request = { indicator };
    courtyardEntry.current = request;
    setDoorFeedback({ scene, status: 'pending' });

    const settle = (error: boolean) => {
      if (courtyardEntry.current !== request) return;
      indicator.finish(() => {
        if (courtyardEntry.current !== request) return;
        courtyardEntry.current = null;
        setDoorFeedback(error ? { scene, status: 'error' } : null);
        if (!error && !campusRef.current?.isProfileModalOpen) enter();
      });
    };
    void prepareDoorEntry(scene, () => courtyardEntry.current === request).then(
      () => settle(false),
      () => settle(true),
    );
  }, []);
  const [pressSpaceZone, setPressSpaceZone] = useState<InteractiveZone | null>(null);
  const [pressScreenOpen, setPressScreenOpen] = useState(false);
  const [careerExitConfirmScene, setCareerExitConfirmScene] = useState<string | null>(null);
  const [workshopOpen, setWorkshopOpen] = useState(false);
  const workshopOpenRef = useRef(false);
  const workshopPanelRef = useRef<HTMLDivElement>(null);

  const [unreachableMessage, setUnreachableMessage] = useState<string | null>(null);
  const [activeObservatoryStation, setActiveObservatoryStation] =
    useState<ObservatoryStationDefinition | null>(null);
  const closeObservatoryStation = useCallback(() => setActiveObservatoryStation(null), []);
  const [isEarthSunMoonOpen, setIsEarthSunMoonOpen] = useState(false);
  const observatoryLayerRef = useRef<HTMLDivElement>(null);

  // Hayalden Gerçeğe — VR Meslek Keşfi Durum Makinesi
  const [vrState, setVrState] = useState<DiscoveryVrState>('CLASS_IDLE');
  const vrStateRef = useRef<DiscoveryVrState>('CLASS_IDLE');
  const [isCareerModalOpen, setIsCareerModalOpen] = useState(false);
  const [activeCareerSlot, setActiveCareerSlot] = useState(0);
  const clinicTransitionRef = useRef<number | null>(null);
  const doctorBubbleRef = useRef<HTMLDivElement>(null);
  const doctorToolLayerRef = useRef<HTMLDivElement>(null);
  const doctorPickupPendingRef = useRef(false);
  const vetBubbleRef = useRef<HTMLDivElement>(null);
  const vetCareLayerRef = useRef<HTMLDivElement>(null);
  const vetReducedMotionRef = useRef(false);
  const pilotBoardTimer = useRef<number | null>(null);
  const pilotReducedMotion = useRef(false);
  const [architectSessionKey, setArchitectSessionKey] = useState(0);
  const [softwareEngineerSessionKey, setSoftwareEngineerSessionKey] = useState(0);
  const [marineBiologistSessionKey, setMarineBiologistSessionKey] = useState(0);
  const doctorSpeechEnabled = campus?.state.speechEnabled ?? false;
  // G4: avluda kapı halkasına gelince binanın adı sesli okunur (ses açıksa).
  useCourtyardDoorVoice(currentScene === 'courtyard' ? activeZone : null, doctorSpeechEnabled);

  useEffect(() => () => {
    if (clinicTransitionRef.current !== null) window.clearTimeout(clinicTransitionRef.current);
    if (pilotBoardTimer.current !== null) window.clearTimeout(pilotBoardTimer.current);
  }, []);
  const activeCareerSlotRef = useRef(0);
  const careerLayerRef = useRef<HTMLDivElement>(null);
  const vrTransitionLockRef = useRef(false);
  const [isMoonLandingComplete, setIsMoonLandingComplete] = useState(false);
  const isMoonLandingCompleteRef = useRef(false);
  const isMoonLandingSkippedRef = useRef(false);
  const moonAnimStartTimeRef = useRef(0);
  const moonWatchdogTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    vrStateRef.current = vrState;
  }, [vrState]);

  // Parça 3 — Ay Yüzeyi Görevi ve Kaya Örneği Durumları
  const [isSampleTaken, setIsSampleTaken] = useState(false);
  const isSampleTakenRef = useRef(false);
  const [, setIsCollectingSample] = useState(false);
  const isCollectingSampleRef = useRef(false);
  const sampleCollectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isMissionCompletedModalOpen, setIsMissionCompletedModalOpen] = useState(false);
  const [landerEarlyHint, setLanderEarlyHint] = useState<string | null>(null);
  const landerEarlyHintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [offScreenIndicator, setOffScreenIndicator] = useState<{
    visible: boolean;
    angle: number;
    targetName: string;
  } | null>(null);
  const [isGradeModalOpen, setIsGradeModalOpen] = useState(false);
  const [activeTableStage, setActiveTableStage] = useState<MissionStageId | null>(null);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  // 2-5. aşamalardan birine başlayan öğrenci için sınıftaki 1. aşama masa kilidi kalkar.
  const activeProfileId = campus?.activeProfile?.id ?? null;
  // Masa penceresi her kapandığında yeniden okunur (öğrenci o sırada bir aşamada masa bitirmiş olabilir).
  const laterStageStarted = useMemo(
    () => !isTableModalOpen && hasStartedLaterGrade3Stage(activeProfileId),
    [activeProfileId, isTableModalOpen],
  );
  const laterStageStartedRef = useRef(laterStageStarted);
  useEffect(() => {
    laterStageStartedRef.current = laterStageStarted;
  }, [laterStageStarted]);
  const [isSmartBoardPoweringOn, setIsSmartBoardPoweringOn] = useState(false);
  const [isSmartBoardActive, setIsSmartBoardActive] = useState(false);
  const [isTeleporting, setIsTeleporting] = useState(false);
  const mosqueActivityAnchors = useRef<Record<string, HTMLButtonElement>>({});
  const mosqueHallAnchors = useRef<Record<string, HTMLButtonElement>>({});
  const {
    session: mosqueActivity, open: openMosqueActivity, close: closeMosqueActivity,
    closeTap: closeMosqueTap, startFountain: replayMosqueFountain, finishThreshold: finishMosqueThreshold,
    count: countMosqueColumn, onPosition: updateMosqueActivityPosition, read: readMosqueActivity,
    readStoppedFountain: readStoppedMosqueFountain,
    fountainPreview: mosqueFountainPreview, observeTap: observeMosqueTap,
    audio: mosqueAudio,
  } = useMosqueCourtyardActivities(
    currentScene === 'cami_avlusu' && !isTeleporting && !campus?.isProfileModalOpen,
    isMosqueScene(currentScene),
  );
  const mosqueNarration = useMosqueNarration(
    !isTeleporting && isMosqueScene(currentScene) ? currentScene : null,
    mosqueAudio.setNarrationBlocked,
  );
  const stopMosqueNarration = mosqueNarration.stop;
  // Cami sahnesine girilince durak panellerini arka planda indir; ilk durak beklemeden açılsın.
  const inMosqueScene = isMosqueScene(currentScene);
  useEffect(() => {
    if (inMosqueScene) void loadMosqueHallActivities().catch(() => undefined);
  }, [inMosqueScene]);
  const stopMosqueTone = mosqueAudio.stopTone;
  const doctorVisit = useDoctorVisit(
    currentScene === 'discovery_doctor' && !isTeleporting && !campus?.isProfileModalOpen,
    doctorSpeechEnabled,
  );
  const {
    begin: beginDoctorVisit, cancel: cancelDoctorSpeech, pickUp: pickUpDoctorStethoscope,
    moveTip: moveDoctorTip, read: readDoctorVisit, readAnimation: readDoctorAnimation,
  } = doctorVisit;
  const vetVisit = useVeterinaryClinicVisit(
    currentScene === 'discovery_vet' && !isTeleporting && !campus?.isProfileModalOpen,
    doctorSpeechEnabled,
    campus?.activeProfile?.id ?? null,
    campus?.activeProfile?.selectedGrade ?? 3,
  );
  const { begin: beginVetVisit, cancel: cancelVetVoice, prepareVoice: prepareVetVoice, readScene: readVetScene } = vetVisit;
  const isVetVisitLocked = vetVisit.dialogOpen;
  const pilotVisit = usePilotExperience(
    currentScene === 'discovery_pilot' && !isTeleporting && !campus?.isProfileModalOpen,
    campus?.activeProfile?.id ?? null,
    campus?.activeProfile?.selectedGrade ?? 3,
  );
  const { begin: beginPilot, boarding: startPilotBoarding, enterCockpit: enterPilotCockpit } = pilotVisit;
  const pilotSeated = pilotVisit.state.milestone > 0;
  const agriVisit = useAgriculturalEngineerVisit(
    currentScene === 'discovery_agricultural' && !isTeleporting && !campus?.isProfileModalOpen,
    doctorSpeechEnabled,
  );
  const {
    begin: beginAgriVisit, cancel: cancelAgriVoice, prepare: prepareAgriVoice, readScene: readAgriScene,
    measure: measureAgriParcel, openValve: openAgriValve, closeValve: closeAgriValve, valveInfo: showAgriValveInfo,
    reset: resetAgriVisit,
  } = agriVisit;
  /** getSceneConfig sabit kalsın diye ziraat durumu başvurudan okunur; yoksa motor her adımda sıfırlanır. */
  const agriStateRef = useRef(agriVisit.state);
  const agriLayerRef = useRef<HTMLDivElement>(null);

  const firefighterVisit = useFirefighterVisit(
    currentScene === 'discovery_firefighter' && !isTeleporting && !campus?.isProfileModalOpen,
    doctorSpeechEnabled,
  );
  const {
    begin: beginFirefighterVisit,
    cancel: cancelFirefighterVoice,
    listen: listenFirefighter,
    isAwaitingAssembly: isFirefighterAwaitingAssembly,
    arriveAtAssembly: arriveFirefighterAssembly,
  } = firefighterVisit;
  const gobekliDiscovery = useGobeklitepeDiscovery(
    currentScene === 'discovery_archaeologist' && !isTeleporting && !campus?.isProfileModalOpen,
    campus?.activeProfile?.id ?? null,
    doctorSpeechEnabled,
  );
  const {
    reset: resetGobekliDiscovery,
    cancelSpeech: cancelGobekliSpeech,
    openFoxCloseUp: openGobekliFoxCloseUp,
    beginWalkToPit: beginGobekliWalkToPit,
    arriveAtPit: arriveGobekliAtPit,
    getRenderState: getGobekliRenderState,
  } = gobekliDiscovery;
  const handleStartGobekliExcavation = useCallback(() => {
    beginGobekliWalkToPit();
    setActiveZone(null);
    const engine = engineRef.current;
    if (engine) {
      engine.startScriptedWalk(GOBEKLI_COORDS.studentPitEdge, 'left', arriveGobekliAtPit);
    } else {
      arriveGobekliAtPit();
    }
  }, [arriveGobekliAtPit, beginGobekliWalkToPit]);
  const clientToGobekliWorld = useCallback(
    (clientX: number, clientY: number) => engineRef.current?.clientToWorld(clientX, clientY) ?? null,
    [],
  );
  const getGobekliBrushRadiusWorld = useCallback(
    () => GOBEKLI_EXCAVATION_CONFIG.brushRadiusPx / Math.max(0.5, engineRef.current?.zoom ?? 1),
    [],
  );
  const gobekliPhaseRef = useRef(gobekliDiscovery.phase);
  useEffect(() => {
    gobekliPhaseRef.current = gobekliDiscovery.phase;
  }, [gobekliDiscovery.phase]);
  const [teleportMessage, setTeleportMessage] = useState("Sultanhanı Kervansarayı Meydanı'na Işınlanıyorsun... 🏛️✨");

  // Sultanhanı Dış Meydan ve İç Mekân karşılaşma durum makineleri
  const [flowState, setFlowState] = useState<SultanhaniFlowState>({
    stepPhase: initialScene === 'sultanhani_inner' ? 'DONE' : 'ARRIVAL',
    exchangeIndex: 0,
  });
  const flowStateRef = useRef(flowState);
  const encounterPhase = mapFlowStateToEncounterPhase(flowState);
  const encounterPhaseRef = useRef(encounterPhase);
  const [innerFlowState, setInnerFlowState] = useState<SultanhaniInnerFlowState>({
    stepPhase: initialScene === 'sultanhani_inner' ? 'WALK_IN' : 'DONE',
    exchangeIndex: 0,
  });
  const innerFlowStateRef = useRef(innerFlowState);
  const innerDialogueCompletedRef = useRef(false);
  const currentSceneRef = useRef(currentScene);
  useEffect(() => {
    currentSceneRef.current = currentScene;
  }, [currentScene]);
  const [activeBubble, setActiveBubble] = useState<ActiveSpeechBubbleState | null>(null);
  const [choicePrompt, setChoicePrompt] = useState<StudentChoicePromptState | null>(null);
  const [isSpeakingLine, setIsSpeakingLine] = useState(false);
  const [npcAnchorPos, setNpcAnchorPos] = useState<Position | null>(null);
  const [studentAnchorPos, setStudentAnchorPos] = useState<Position | null>(null);

  const speechEnabledRef = useRef(campus?.state.speechEnabled ?? true);
  useEffect(() => {
    speechEnabledRef.current = campus?.state.speechEnabled ?? true;
    if (!speechEnabledRef.current) {
      stopSpeaking();
    }
  }, [campus?.state.speechEnabled]);

  const encounterAbortRef = useRef<AbortController | null>(null);
  const speechAbortRef = useRef<AbortController | null>(null);
  const walkWatchdogTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const innerWalkWatchdogTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialogExchangesRef = useRef<readonly SultanhaniDialogExchange[]>(
    buildSultanhaniDialogExchanges(0),
  );
  const lastTouristLineRef = useRef<string | null>(null);
  const encounterSeedRef = useRef(0);

  // Akıllı tahta animasyon durumunu ref üzerinden aktararak motorun gereksiz sıfırlanmasını önle
  const smartBoardVisualStateRef = useRef({
    active: false,
    poweringOn: false,
  });

  useEffect(() => {
    smartBoardVisualStateRef.current = {
      active: isSmartBoardActive,
      poweringOn: isSmartBoardPoweringOn,
    };
  }, [isSmartBoardActive, isSmartBoardPoweringOn]);

  const handleBackToMap = useCallback(() => {
    if (onBackToMap) {
      onBackToMap();
    } else {
      navigate('/harita');
    }
  }, [onBackToMap, navigate]);

  const dispatchFlowEvent = useCallback((event: SultanhaniFlowEvent): SultanhaniFlowState | null => {
    const totalExchanges = Math.max(1, dialogExchangesRef.current.length);
    const next = advanceSultanhaniFlowState(flowStateRef.current, event, totalExchanges);
    if (!next) return null;
    flowStateRef.current = next;
    encounterPhaseRef.current = mapFlowStateToEncounterPhase(next);
    setFlowState(next);
    logSultanhaniFlow(`${next.stepPhase} (${next.exchangeIndex + 1}/${totalExchanges})`);
    return next;
  }, []);

  const dispatchInnerFlowEvent = useCallback(
    (event: SultanhaniInnerFlowEvent): SultanhaniInnerFlowState | null => {
      const totalExchanges = Math.max(1, dialogExchangesRef.current.length);
      const next = advanceSultanhaniInnerFlowState(innerFlowStateRef.current, event, totalExchanges);
      if (!next) return null;
      innerFlowStateRef.current = next;
      setInnerFlowState(next);
      logSultanhaniFlow(`INNER:${next.stepPhase} (${next.exchangeIndex + 1}/${totalExchanges})`);
      return next;
    },
    [],
  );

  const getStudentVoiceMeta = useCallback(() => {
    const effectiveCharacterId =
      characterIdRef.current ?? campusRef.current?.activeProfile?.characterId ?? null;
    const studentName = resolveSultanhaniStudentName(
      campusRef.current?.activeProfile?.alias,
      effectiveCharacterId,
    );
    const studentGender = resolveStudentVoiceGender(effectiveCharacterId);
    return { studentName, studentGender };
  }, []);

  const cancelAllEncounterAsync = useCallback(() => {
    if (walkWatchdogTimerRef.current !== null) {
      clearTimeout(walkWatchdogTimerRef.current);
      walkWatchdogTimerRef.current = null;
    }
    if (innerWalkWatchdogTimerRef.current !== null) {
      clearTimeout(innerWalkWatchdogTimerRef.current);
      innerWalkWatchdogTimerRef.current = null;
    }
    if (encounterAbortRef.current) {
      encounterAbortRef.current.abort();
      encounterAbortRef.current = null;
    }
    if (speechAbortRef.current) {
      speechAbortRef.current.abort();
      speechAbortRef.current = null;
    }
    stopSpeaking();
  }, []);

  const resetEncounterState = useCallback(
    (targetPhase: SultanhaniEncounterPhase = 'ARRIVAL') => {
      cancelAllEncounterAsync();
      const initialFlow: SultanhaniFlowState = {
        stepPhase: targetPhase === 'DONE' ? 'DONE' : 'ARRIVAL',
        exchangeIndex: 0,
      };
      flowStateRef.current = initialFlow;
      encounterPhaseRef.current = targetPhase;
      setFlowState(initialFlow);
      const doneInner: SultanhaniInnerFlowState = { stepPhase: 'DONE', exchangeIndex: 0 };
      innerFlowStateRef.current = doneInner;
      setInnerFlowState(doneInner);
      lastTouristLineRef.current = null;
      setIsSpeakingLine(false);
      setActiveBubble(null);
      setChoicePrompt(null);
      setNpcAnchorPos(null);
      setStudentAnchorPos(null);
      engineRef.current?.stopEncounterControl();
    },
    [cancelAllEncounterAsync],
  );

  const clearDiscoveryDoorTimers = useCallback(() => {
    if (discoveryDoorAnimFrameRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(discoveryDoorAnimFrameRef.current);
      discoveryDoorAnimFrameRef.current = null;
    }
    if (discoveryDoorTimerRef.current !== null) {
      clearTimeout(discoveryDoorTimerRef.current);
      discoveryDoorTimerRef.current = null;
    }
    discoveryDoorOpeningLockRef.current = false;
    discoveryDoorProgressRef.current = 0;
  }, []);

  useEffect(
    () => () => {
      if (sceneTransitionTimer.current !== null) {
        clearTimeout(sceneTransitionTimer.current);
        sceneTransitionTimer.current = null;
      }
      productionWaitIndicator.current?.cancel();
      productionWaitIndicator.current = null;
      clearDiscoveryDoorTimers();
      cancelAllEncounterAsync();
      resetSultanhaniSceneVoices();
    },
    [cancelAllEncounterAsync, clearDiscoveryDoorTimers],
  );

  const speakEncounterLine = useCallback(
    async (
      text: string,
      speaker: 'student' | 'tourist' | 'can',
      signal: AbortSignal,
      cancelPrevious = true,
    ) => {
      if (speechAbortRef.current) {
        speechAbortRef.current.abort();
      }
      const lineAbort = new AbortController();
      speechAbortRef.current = lineAbort;
      const onParentAbort = () => lineAbort.abort();
      signal.addEventListener('abort', onParentAbort, { once: true });
      const { studentName, studentGender } = getStudentVoiceMeta();

      try {
        return await playSultanhaniSpeechLine({
          text,
          speaker,
          studentGender,
          extraTurkishName: studentName,
          speechEnabled: speechEnabledRef.current,
          signal: lineAbort.signal,
          cancelPrevious,
          waitWhenSilent: true,
          onSpeakingChange: setIsSpeakingLine,
        });
      } finally {
        signal.removeEventListener('abort', onParentAbort);
        if (speechAbortRef.current === lineAbort) {
          speechAbortRef.current = null;
        }
      }
    },
    [getStudentVoiceMeta],
  );

  const triggerPortalTransition = useCallback(
    (fromWatchdog = false) => {
      const next = dispatchFlowEvent({
        type: fromWatchdog ? 'FORCE_DOOR_WATCHDOG' : 'ARRIVED_AT_DOOR',
      });
      if (!next) return;

      if (walkWatchdogTimerRef.current !== null) {
        clearTimeout(walkWatchdogTimerRef.current);
        walkWatchdogTimerRef.current = null;
      }
      if (sceneTransitionTimer.current !== null) {
        clearTimeout(sceneTransitionTimer.current);
        sceneTransitionTimer.current = null;
      }

      setActiveBubble(null);
      setChoicePrompt(null);
      setActiveZone(null);
      const reducedMotion =
        typeof window !== 'undefined' &&
        reducedMotionQuery().matches;
      const delay = reducedMotion
        ? SULTANHANI_TIMINGS.reducedMotionTransitionMs
        : SULTANHANI_TIMINGS.transitionFadeMs;

      setTeleportMessage('Sultanhanı iç avlusuna giriliyor…');
      setIsTeleporting(true);
      sceneTransitionTimer.current = setTimeout(() => {
        sceneTransitionTimer.current = null;
        setIsTeleporting(false);
        dispatchFlowEvent({ type: 'TRANSITION_COMPLETE' });
        setCurrentScene('sultanhani_inner');
      }, delay);
    },
    [dispatchFlowEvent],
  );

  const beginWalkToDoorEngine = useCallback(() => {
    setActiveBubble(null);
    setChoicePrompt(null);

    const engine = engineRef.current;
    if (walkWatchdogTimerRef.current !== null) {
      clearTimeout(walkWatchdogTimerRef.current);
    }

    walkWatchdogTimerRef.current = setTimeout(() => {
      walkWatchdogTimerRef.current = null;
      if (flowStateRef.current.stepPhase === 'WALK_TO_DOOR') {
        console.warn(
          '[akış-bekçi] ADIM: TRANSITION — Kapıya yürüyüş 12 sn içinde tamamlanamadı; güvenli geçiş uygulanıyor.',
        );
        triggerPortalTransition(true);
      }
    }, SULTANHANI_TIMINGS.walkToDoorWatchdogMs);

    if (!engine) {
      triggerPortalTransition(false);
      return;
    }

    engine.startWalkToDoor(PORTAL.doorWalkTarget, PORTAL.threshold, () => {
      triggerPortalTransition(false);
    });
  }, [triggerPortalTransition]);

  const openExchangeChoice = useCallback((exchangeIndex: number) => {
    const exchange = dialogExchangesRef.current[exchangeIndex];
    if (!exchange) return;
    setActiveBubble(null);
    setChoicePrompt({
      stepId: exchange.id,
      options: exchange.options,
      wrongAttempts: 0,
      hintTurkish: exchange.hintTurkish,
      learningNote: exchange.learningNote,
    });
  }, []);

  const finishInnerDialogue = useCallback(() => {
    innerDialogueCompletedRef.current = true;
    setActiveBubble(null);
    setChoicePrompt(null);
    engineRef.current?.stopEncounterControl();
  }, []);

  const speakTouristLine = useCallback(
    (text: string, signal: AbortSignal) => {
      const anchors = engineRef.current?.getEntityScreenPositions();
      if (anchors?.npc) setNpcAnchorPos(anchors.npc);
      if (anchors?.student) setStudentAnchorPos(anchors.student);

      setActiveBubble({ speaker: 'tourist', speakerLabel: SULTANHANI_TOURIST_NPC.name, text });
      lastTouristLineRef.current = text;
      return speakEncounterLine(text, 'tourist', signal, true);
    },
    [speakEncounterLine],
  );

  const executeTouristReply = useCallback(
    async (exchangeIndex: number, isInnerScene: boolean) => {
      const controller = encounterAbortRef.current;
      if (!controller || controller.signal.aborted) return;
      const { signal } = controller;
      const exchange = dialogExchangesRef.current[exchangeIndex];
      if (!exchange || !exchange.touristText) return;

      setChoicePrompt(null);
      await speakTouristLine(exchange.touristText, signal);
      if (signal.aborted) return;

      const speechDone = isInnerScene
        ? dispatchInnerFlowEvent({ type: 'TOURIST_SPEECH_COMPLETE' })
        : dispatchFlowEvent({ type: 'TOURIST_SPEECH_COMPLETE' });
      if (!speechDone) return;
      setActiveBubble(null);

      const ok = await waitAbortable(SULTANHANI_TIMINGS.afterTouristLinePauseMs, signal);
      if (!ok || signal.aborted) return;

      if (isInnerScene) {
        const afterPause = dispatchInnerFlowEvent({ type: 'AFTER_TOURIST_PAUSE_COMPLETE' });
        if (afterPause?.stepPhase === 'STUDENT_CHOICE') {
          openExchangeChoice(afterPause.exchangeIndex);
        } else if (afterPause?.stepPhase === 'DONE') {
          finishInnerDialogue();
        }
        return;
      }

      const afterPause = dispatchFlowEvent({ type: 'AFTER_TOURIST_PAUSE_COMPLETE' });
      if (afterPause?.stepPhase === 'STUDENT_CHOICE') {
        openExchangeChoice(afterPause.exchangeIndex);
      } else if (afterPause?.stepPhase === 'WALK_TO_DOOR') {
        beginWalkToDoorEngine();
      }
    },
    [
      beginWalkToDoorEngine,
      dispatchFlowEvent,
      dispatchInnerFlowEvent,
      finishInnerDialogue,
      openExchangeChoice,
      speakTouristLine,
    ],
  );

  const handleSelectOption = useCallback(
    (option: SultanhaniDialogChoiceOption) => {
      const controller = encounterAbortRef.current;
      if (!controller || controller.signal.aborted) return;
      const isInnerScene = currentSceneRef.current === 'sultanhani_inner';
      const activePhase = isInnerScene
        ? innerFlowStateRef.current.stepPhase
        : flowStateRef.current.stepPhase;
      if (activePhase !== 'STUDENT_CHOICE') return;

      if (!option.isCorrect) {
        let shouldReplayLastTouristLine = false;
        setChoicePrompt((prev) => {
          if (!prev) return prev;
          const nextAttempts = prev.wrongAttempts + 1;
          shouldReplayLastTouristLine = nextAttempts === 1;
          return {
            ...prev,
            wrongAttempts: nextAttempts,
          };
        });
        if (shouldReplayLastTouristLine && lastTouristLineRef.current) {
          void speakEncounterLine(lastTouristLineRef.current, 'tourist', controller.signal, true);
        }
        return;
      }

      const studentSpeakingState = isInnerScene
        ? dispatchInnerFlowEvent({ type: 'STUDENT_OPTION_SELECTED' })
        : dispatchFlowEvent({ type: 'STUDENT_OPTION_SELECTED' });
      if (!studentSpeakingState) return;

      const currentExchangeIndex = studentSpeakingState.exchangeIndex;
      const currentExchange = dialogExchangesRef.current[currentExchangeIndex];
      setChoicePrompt(null);
      const anchors = engineRef.current?.getEntityScreenPositions();
      if (anchors?.student) setStudentAnchorPos(anchors.student);

      setActiveBubble({
        speaker: 'student',
        speakerLabel: SULTANHANI_FEEDBACK_COPY.studentSpeakerLabel,
        text: option.text,
      });

      void (async () => {
        await speakEncounterLine(option.text, 'student', controller.signal, true);
        if (controller.signal.aborted) return;

        const waitBeforeTourist = isInnerScene
          ? dispatchInnerFlowEvent({ type: 'STUDENT_SPEECH_COMPLETE' })
          : dispatchFlowEvent({ type: 'STUDENT_SPEECH_COMPLETE' });
        if (!waitBeforeTourist) return;

        // Öğrenci repliği bitince öğrenci balonu kapanır, kısa bekleme (~500 ms)
        setActiveBubble(null);

        const ok = await waitAbortable(
          SULTANHANI_TIMINGS.afterStudentLinePauseMs,
          controller.signal,
        );
        if (!ok || controller.signal.aborted) return;

        if (currentExchange?.touristText) {
          const touristStart = isInnerScene
            ? dispatchInnerFlowEvent({ type: 'START_TOURIST_REPLY' })
            : dispatchFlowEvent({ type: 'START_TOURIST_REPLY' });
          if (!touristStart) return;
          void executeTouristReply(currentExchangeIndex, isInnerScene);
          return;
        }

        if (isInnerScene) {
          const afterSkip = dispatchInnerFlowEvent({ type: 'SKIP_TOURIST_REPLY' });
          if (afterSkip?.stepPhase === 'STUDENT_CHOICE') {
            openExchangeChoice(afterSkip.exchangeIndex);
          } else if (afterSkip?.stepPhase === 'DONE') {
            finishInnerDialogue();
          }
          return;
        }

        const afterSkip = dispatchFlowEvent({ type: 'SKIP_TOURIST_REPLY' });
        if (afterSkip?.stepPhase === 'STUDENT_CHOICE') {
          openExchangeChoice(afterSkip.exchangeIndex);
        } else if (afterSkip?.stepPhase === 'WALK_TO_DOOR') {
          beginWalkToDoorEngine();
        }
      })();
    },
    [
      beginWalkToDoorEngine,
      dispatchFlowEvent,
      dispatchInnerFlowEvent,
      executeTouristReply,
      finishInnerDialogue,
      openExchangeChoice,
      speakEncounterLine,
    ],
  );

  const handlePreviewOption = useCallback(
    (optionText: string) => {
      const parentSignal = encounterAbortRef.current?.signal;
      if (parentSignal?.aborted) return;
      if (speechAbortRef.current) {
        speechAbortRef.current.abort();
      }
      const previewController = new AbortController();
      speechAbortRef.current = previewController;
      const onParentAbort = () => previewController.abort();
      parentSignal?.addEventListener('abort', onParentAbort, { once: true });
      const { studentName, studentGender } = getStudentVoiceMeta();

      void playSultanhaniSpeechLine({
        text: optionText,
        speaker: 'student',
        studentGender,
        extraTurkishName: studentName,
        speechEnabled: speechEnabledRef.current,
        signal: previewController.signal,
        cancelPrevious: true,
        waitWhenSilent: false,
        onSpeakingChange: setIsSpeakingLine,
      }).finally(() => {
        parentSignal?.removeEventListener('abort', onParentAbort);
        if (speechAbortRef.current === previewController) {
          speechAbortRef.current = null;
        }
      });
    },
    [getStudentVoiceMeta],
  );

  const handleExitSultanhani = useCallback(() => {
    if (sceneTransitionTimer.current !== null) {
      clearTimeout(sceneTransitionTimer.current);
      sceneTransitionTimer.current = null;
    }
    sultanhaniSquareEntryRef.current = 'initial';
    innerDialogueCompletedRef.current = false;
    resetSultanhaniSceneVoices();
    resetEncounterState('ARRIVAL');
    engineRef.current?.setInputDisabled(true);
    setActiveZone(null);
    lastSultanhaniPosRef.current = SULTANHANI_SQUARE.spawn;
    setTeleportMessage("İngilizce Sınıfına Geri Dönülüyor... 🎒");
    setIsTeleporting(true);
    sceneTransitionTimer.current = setTimeout(() => {
      sceneTransitionTimer.current = null;
      setIsTeleporting(false);
      lastClassroomPosRef.current = { x: 480, y: 180 };
      setCurrentScene('classroom');
    }, 600);
  }, [resetEncounterState]);

  const handleExitInnerCourtyard = useCallback(() => {
    if (sceneTransitionTimer.current !== null) return;
    resetEncounterState('DONE');
    engineRef.current?.setInputDisabled(true);
    setActiveZone(null);
    setUnreachableMessage(null);
    setTeleportMessage('Sultanhanı Meydanı’na çıkılıyor…');
    setIsTeleporting(true);
    sceneTransitionTimer.current = setTimeout(() => {
      sceneTransitionTimer.current = null;
      sultanhaniSquareEntryRef.current = 'courtyard-exit';
      lastSultanhaniPosRef.current = SULTANHANI_SQUARE.portalExit.player;
      setIsTeleporting(false);
      setCurrentScene('sultanhani_square');
    }, SULTANHANI_TIMINGS.transitionFadeMs);
  }, [resetEncounterState]);

  const handleEnterDiscoveryClassroom = useCallback(() => {
    if (discoveryDoorOpeningLockRef.current) return;
    discoveryDoorOpeningLockRef.current = true;
    discoveryDoorProgressRef.current = 0;

    if (engineRef.current) {
      engineRef.current.setInputDisabled(true);
      engineRef.current.player.direction = 'up';
    }
    setActiveZone(null);

    const isReducedMotion =
      typeof window !== 'undefined' &&
      reducedMotionQuery().matches;
    const durationMs = isReducedMotion ? 160 : 620;
    const holdOpenMs = isReducedMotion ? 60 : 160;
    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const stepDoorAnimation = () => {
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsed = Math.max(0, now - startedAt);
      const progress = Math.min(1, elapsed / durationMs);
      discoveryDoorProgressRef.current = progress;
      if (progress < 1 && typeof requestAnimationFrame === 'function') {
        discoveryDoorAnimFrameRef.current = requestAnimationFrame(stepDoorAnimation);
      } else {
        discoveryDoorAnimFrameRef.current = null;
      }
    };

    if (typeof requestAnimationFrame === 'function') {
      discoveryDoorAnimFrameRef.current = requestAnimationFrame(stepDoorAnimation);
    } else {
      discoveryDoorProgressRef.current = 1;
    }

    discoveryDoorTimerRef.current = setTimeout(() => {
      discoveryDoorTimerRef.current = null;
      if (discoveryDoorAnimFrameRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(discoveryDoorAnimFrameRef.current);
        discoveryDoorAnimFrameRef.current = null;
      }
      discoveryDoorProgressRef.current = 0;
      discoveryDoorOpeningLockRef.current = false;
      lastDiscoveryClassroomPosRef.current = interiorRenderers.discovery!.DISCOVERY_CLASSROOM.playerSpawn;
      setCurrentScene('discovery_classroom');
    }, durationMs + holdOpenMs);
  }, []);

  const handleExitDiscoveryClassroom = useCallback(() => {
    clearDiscoveryDoorTimers();
    lastCourtyardPosRef.current = COURTYARD_DOORS.discovery.returnPosition;
    setActiveZone(null);
    setCurrentScene('courtyard');
  }, [clearDiscoveryDoorTimers]);

  const handleExitEnglishClassroom = useCallback(() => {
    lastCourtyardPosRef.current = COURTYARD_DOORS.english.returnPosition;
    setActiveZone(null);
    setCurrentScene('courtyard');
  }, []);

  const handleEnterObservatoryClassroom = useCallback(() => {
    setActiveZone(null);
    setActiveObservatoryStation(null);
    setIsEarthSunMoonOpen(false);
    lastCourtyardPosRef.current = COURTYARD_DOORS.observatory.returnPosition;
    lastObservatoryClassroomPosRef.current = interiorRenderers.observatoryConfig!.OBSERVATORY_CLASSROOM.playerSpawn;
    setCurrentScene('observatory_classroom');
  }, []);

  const handleExitObservatoryClassroom = useCallback(() => {
    setActiveObservatoryStation(null);
    setIsEarthSunMoonOpen(false);
    lastCourtyardPosRef.current = COURTYARD_DOORS.observatory.returnPosition;
    setActiveZone(null);
    setCurrentScene('courtyard');
  }, []);

  const transitionProductionCenter = useCallback((
    message: string,
    onArrival: () => void,
    ready?: Promise<void>,
  ) => {
    if (sceneTransitionTimer.current !== null) return;
    engineRef.current?.setInputDisabled(true);
    if (!ready) setActiveZone(null);
    setUnreachableMessage(null);
    setTeleportMessage(message);
    setIsTeleporting(true);

    let imagesReady = !ready;
    let transitionElapsed = false;
    const arrive = () => {
      sceneTransitionTimer.current = null;
      productionWaitIndicator.current = null;
      setActiveZone(null);
      setIsTeleporting(false);
      onArrival();
    };
    const timer = setTimeout(() => {
      transitionElapsed = true;
      if (imagesReady) arrive();
    }, 360);
    sceneTransitionTimer.current = timer;

    if (ready) {
      const indicator = deferLoadingIndicator(() => {
        if (sceneTransitionTimer.current === timer) setTeleportMessage('Hazırlanıyor…');
      }, DOOR_ENTRY_TIMEOUT_MS);
      productionWaitIndicator.current = indicator;

      const settle = (error: boolean) => {
        if (sceneTransitionTimer.current !== timer) return;
        indicator.finish(() => {
          if (sceneTransitionTimer.current !== timer) return;
          if (error) {
            clearTimeout(timer);
            sceneTransitionTimer.current = null;
            productionWaitIndicator.current = null;
            setIsTeleporting(false);
            engineRef.current?.setInputDisabled(Boolean(campusRef.current?.isProfileModalOpen));
            setUnreachableMessage(WALK_ERROR_TEXT.prepareFailed);
            return;
          }
          imagesReady = true;
          if (transitionElapsed) arrive();
          else setActiveZone(null);
        });
      };
      void ready.then(() => settle(false), () => settle(true));
    }
  }, []);

  const updateRoomLift = useCallback((state: RoomLiftState) => {
    roomLiftRef.current = state;
    setRoomLift(state);
  }, []);

  useEffect(() => () => {
    if (roomLiftTimer.current !== null) {
      window.clearTimeout(roomLiftTimer.current);
      roomLiftTimer.current = null;
    }
  }, []);

  const canUseLiftRoomZones = useCallback(() =>
    roomLiftRef.current.phase === 'standing' && performance.now() >= roomLiftUnlockAt.current, []);

  const seatInRoomLift = useCallback((tableId: string) => {
    const engine = engineRef.current;
    if (!engine || engine.getInputDisabled() || !canUseLiftRoomZones() || campusRef.current?.isProfileModalOpen) return;
    engine.setInputDisabled(true);
    setActiveZone(null);
    setUnreachableMessage(null);
    updateRoomLift({ phase: 'seated', tableId });
  }, [canUseLiftRoomZones, updateRoomLift]);

  const replaceCampusHistoryState = useCallback((state: object) =>
    navigate({ pathname, search, hash }, { replace: true, preventScrollReset: true, state }),
  [hash, navigate, pathname, search]);

  const operateRoomLift = useCallback((action: 'raise' | 'lower' | 'interact') => {
    const engine = engineRef.current;
    const state = roomLiftRef.current;
    if (!engine || !liftRoom || state.phase === 'standing' || workshopOpenRef.current ||
        sceneTransitionTimer.current !== null || campusRef.current?.isProfileModalOpen) return;
    const table = liftRoom.tables.find(({ id }) => id === state.tableId);
    if (!table) return;
    const { phase, tableId } = state;

    if (action === 'interact') {
      if (phase === 'seated') {
        roomLiftUnlockAt.current = performance.now() + ROOM_LIFT_DISMOUNT_LOCK_MS;
        updateRoomLift({ phase: 'standing' });
        engine.player.direction = table.lift.direction;
        engine.setPosition(table.lift.dismount);
        engine.setInputDisabled(false);
      } else if (phase === 'raised') {
        if (liftRoom.tableAction === 'activities') {
          workshopOpenRef.current = true;
          setWorkshopOpen(true);
        } else if (table.travel) {
          const travelMode = table.travel.mode;
          transitionProductionCenter(`${table.name} açılıyor…`, async () => {
            const locationState = campusHistoryState.current;
            if (!isProductionTravelState(locationState)) {
              // The browser's Back button restores this history entry.
              await replaceCampusHistoryState({ ...locationState, ...PRODUCTION_TRAVEL_STATE });
            }
            await navigate(PRODUCTION_TRAVEL_ROUTE, { state: { ...PRODUCTION_TRAVEL_STATE, travelMode } });
          });
        }
      }
      return;
    }

    const rising = action === 'raise';
    if (phase !== (rising ? 'seated' : 'raised')) return;
    const next = { phase: rising ? 'raised' : 'seated', tableId } as const;
    if (reducedMotionQuery().matches) {
      updateRoomLift(next);
      return;
    }

    updateRoomLift({ phase: rising ? 'raising' : 'lowering', tableId, startedAt: performance.now() });
    roomLiftTimer.current = window.setTimeout(() => {
      roomLiftTimer.current = null;
      updateRoomLift(next);
    }, table.lift.durationMs);
  }, [liftRoom, navigate, replaceCampusHistoryState, transitionProductionCenter, updateRoomLift]);

  useEffect(() => {
    if (!liftRoom) return;
    const onLiftKeyDown = (event: KeyboardEvent) => {
      if (roomLiftRef.current.phase === 'standing' || workshopOpenRef.current ||
        campusRef.current?.isProfileModalOpen || event.ctrlKey || event.altKey || event.metaKey) return;

      const key = event.key.toLowerCase();
      // Enter/Boşluk odaktaki düğmeye, oklar açık paneldeki seçeneklere kalır.
      const focused = document.activeElement;
      if ((key === 'enter' || key === ' ') && isKeyOwnedByFocusedElement(focused)) return;
      if (key !== 'e' && focused?.closest?.('[role="dialog"], input, select, textarea')) return;
      const action = key === 'arrowup' || key === 'w' ? 'raise'
        : key === 'arrowdown' || key === 's' ? 'lower'
          : key === 'e' || key === 'enter' || key === ' ' ? 'interact' : null;
      if (!action) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) operateRoomLift(action);
    };
    window.addEventListener('keydown', onLiftKeyDown, true);
    return () => window.removeEventListener('keydown', onLiftKeyDown, true);
  }, [liftRoom, operateRoomLift]);

  const mosqueArrivalRef = useRef({ position: MOSQUE_ROOMS.cami_avlusu.spawn, direction: 'up' as CharacterDirection });
  const mosqueScenesIntroduced = useRef(new Set<MosqueScene>());
  const mosqueCourtyardRef = useRef<MosqueCourtyardHandle>(null);
  const [mosqueMarkerHint, setMosqueMarkerHint] = useState<MosqueScene | null>(null);
  const [mosquePanelActivity, setMosquePanelActivity] = useState<MosquePanelActivity | null>(null);
  const mosqueHallVisual = useRef<MosqueHallVisual | null>(null);
  const mosqueTileCompletedRef = useRef(false);
  // Oturum boyunca açılan cami durakları; halkada ince bir işaretle gösterilir (puan değildir).
  const mosqueVisitedStops = useRef(new Set<string>());
  const [mosqueTileCompleted, setMosqueTileCompleted] = useState(false);
  const playMosqueCompletion = mosqueAudio.complete;
  const lastFountainCompletion = useRef<number | null>(null);

  useEffect(() => {
    if (!mosqueMarkerHint) return;
    const timer = window.setTimeout(() => setMosqueMarkerHint(null), 5000);
    return () => window.clearTimeout(timer);
  }, [mosqueMarkerHint]);

  useEffect(() => {
    if (!mosqueActivity) return;
    let finished: MosqueActivity;
    if (mosqueActivity.kind === 'fountain' && mosqueActivity.stoppedAt !== undefined) {
      if (lastFountainCompletion.current === mosqueActivity.stoppedAt) return;
      lastFountainCompletion.current = mosqueActivity.stoppedAt;
      finished = 'fountain';
    }
    else if (mosqueActivity.kind === 'arcade' && mosqueActivity.counted.length === MOSQUE_ARCADE_COLUMNS.length) finished = 'arcade';
    else return;
    const stop = MOSQUE_STOPS.find(({ id }) => getMosqueActivity(id) === finished);
    if (stop) {
      playMosqueCompletion();
    }
  }, [mosqueActivity, playMosqueCompletion]);

  const settleMosquePanelStop = useCallback(() => {
    if (!mosquePanelActivity) return;
    const stop = MOSQUE_STOPS.find(({ id }) => getMosquePanelActivity(id) === mosquePanelActivity);
    if (stop) {
      playMosqueCompletion();
    }
  }, [mosquePanelActivity, playMosqueCompletion]);

  const completeMosqueTile = useCallback(() => {
    mosqueTileCompletedRef.current = true;
    setMosqueTileCompleted(true);
  }, []);

  const updateMosqueHallVisual = useCallback((visual: MosqueHallVisual | null) => {
    mosqueHallVisual.current = visual;
  }, []);

  const openMosquePanelActivity = useCallback((activity: MosquePanelActivity) => {
    const engine = engineRef.current;
    if (!engine || engine.getInputDisabled() || sceneTransitionTimer.current !== null || campusRef.current?.isProfileModalOpen) return;
    engine.setInputDisabled(true);
    mosqueHallVisual.current = null;
    setMosquePanelActivity(activity);
  }, []);

  const closeMosquePanelActivity = useCallback(() => {
    stopMosqueTone();
    stopMosqueNarration();
    mosqueHallVisual.current = null;
    setMosquePanelActivity(null);
    if (sceneTransitionTimer.current === null) engineRef.current?.setInputDisabled(false);
  }, [stopMosqueNarration, stopMosqueTone]);
  const lockMosqueCourtyardInput = useCallback((locked: boolean) => {
    if (locked || sceneTransitionTimer.current === null) engineRef.current?.setInputDisabled(locked);
  }, []);
  const enterMosqueScene = useCallback((scene: MosqueScene, fromHarim = false) => {
    if (campusRef.current?.isProfileModalOpen) return;
    const message = fromHarim ? MOSQUE_TEXT.returningToCourtyard
      : scene === 'harim' ? MOSQUE_TEXT.enteringHall : MOSQUE_TEXT.entering;
    transitionProductionCenter(message, () => {
      mosqueHallVisual.current = null;
      setMosquePanelActivity(null);
      mosqueArrivalRef.current = {
        position: fromHarim ? MOSQUE_HALL_RETURN : MOSQUE_ROOMS[scene].spawn,
        direction: fromHarim ? 'down' : 'up',
      };
      setMosqueMarkerHint(mosqueScenesIntroduced.current.has(scene) ? null : scene);
      mosqueScenesIntroduced.current.add(scene);
      setCurrentScene(scene);
    });
  }, [transitionProductionCenter]);

  const exitMosqueToCampus = useCallback(() => {
    if (campusRef.current?.isProfileModalOpen) return;
    transitionProductionCenter(MOSQUE_TEXT.returningToCampus, () => {
      mosqueTileCompletedRef.current = false;
      setMosqueTileCompleted(false);
      setMosquePanelActivity(null);
      setMosqueMarkerHint(null);
      lastCourtyardPosRef.current = COURTYARD_DOORS.mosque.returnPosition;
      setCurrentScene('courtyard');
    });
  }, [transitionProductionCenter]);

  const enterProductionCenterScene = useCallback((
    scene: ProductionCenterScene,
    position: Position,
    direction: CharacterDirection,
    message: string,
    waitForImages = false,
  ) => {
    if (sceneTransitionTimer.current !== null || campusRef.current?.isProfileModalOpen) return;
    const engine = engineRef.current;
    const needsPreparation = waitForImages ? !isDoorInteriorReady(scene)
      : scene === 'production_center' && !interiorRenderers.production;
    const ready = needsPreparation
      ? prepareDoorEntry(scene, () => engineRef.current === engine, waitForImages)
      : undefined;

    transitionProductionCenter(message, () => {
      if (getLiftRoom(scene)) {
        roomLiftUnlockAt.current = 0;
        updateRoomLift({ phase: 'standing' });
      }
      productionArrivalRef.current = { position, direction };
      setCurrentScene(scene);
    }, ready);
  }, [transitionProductionCenter, updateRoomLift]);

  const handleExitProductionCenter = useCallback(() => {
    transitionProductionCenter('Avluya dönülüyor…', () => {
      lastCourtyardPosRef.current = PRODUCTION_CENTER.courtyardReturn;
      setCurrentScene('courtyard');
    });
  }, [transitionProductionCenter]);

  const handleReturnToProductionHall = useCallback((scene: ProductionRoomScene) => {
    if (getLiftRoom(scene) && !canUseLiftRoomZones()) return;
    const locationState = campusHistoryState.current;
    if (scene === 'production_travel' && isProductionTravelState(locationState)) {
      const nextState = { ...locationState };
      delete nextState.fromProductionTravelRoom;
      void replaceCampusHistoryState(nextState);
    }
    enterProductionCenterScene('production_center', productionDoorReturn(scene), PRODUCTION_ROOMS[scene].returnDirection, 'Salona dönülüyor…');
  }, [canUseLiftRoomZones, enterProductionCenterScene, replaceCampusHistoryState]);

  const handleSelectCareerSlot = useCallback((slot: number) => {
    const career = CAREER_LIST[slot];
    if (!career || activeCareerSlotRef.current === slot) return;
    activeCareerSlotRef.current = slot;
    setActiveCareerSlot(slot);

    switch (career.sceneId) {
      case 'discovery_doctor': preloadDoctorRoom(); break;
      case 'discovery_vet': preloadVeterinaryClinic(); break;
      case 'discovery_pilot': preloadPilotExperience(); break;
      case 'discovery_architect': preloadArchitectAssets(); break;
      case 'discovery_firefighter': preloadFirefighterStation(); break;
      case 'discovery_traffic_officer': preloadTrafficOfficer(); break;
      case 'discovery_scientist': preloadScienceExperiment(); break;
      case 'discovery_agricultural': void preloadAgriculturalAssets(); break;
      case 'discovery_software_engineer':
        void preloadSoftwareEngineerAssets();
        void loadSoftwareEngineer().catch(() => {});
        break;
      case 'discovery_marine_biology':
        void preloadMarineBiologistAssets();
        void loadMarineBiologist().catch(() => {});
        break;
    }
  }, []);

  const closeCareerGallery = useCallback(() => {
    setIsCareerModalOpen(false);
    setVrState('CLASS_IDLE');
  }, []);

  const transitionClinicVisit = useCallback((target: Exclude<CareerDefinition['sceneId'], 'discovery_moon' | undefined> | 'discovery_classroom') => {
    if (vrTransitionLockRef.current) return;
    vrTransitionLockRef.current = true;
    const entering = target !== 'discovery_classroom';
    if (target === 'discovery_doctor') {
      preloadDoctorRoom();
      void loadDoctorVisitOverlay().catch((error: unknown) => {
        console.warn('[walkable] Doktor paneli önyüklenemedi.', error);
      });
      doctorPickupPendingRef.current = false;
      beginDoctorVisit();
    }
    if (target === 'discovery_vet') {
      preloadVeterinaryClinic();
      if (speechEnabledRef.current) prepareVetVoice();
    }
    if (target === 'discovery_pilot') preloadPilotExperience();
    if (target === 'discovery_architect') preloadArchitectAssets();
    if (target === 'discovery_firefighter') preloadFirefighterStation();
    if (target === 'discovery_traffic_officer') preloadTrafficOfficer();
    if (target === 'discovery_scientist') preloadScienceExperiment();
    if (target === 'discovery_agricultural') {
      void preloadAgriculturalAssets();
      prepareAgriVoice();
    }
    if (target === 'discovery_software_engineer') {
      void preloadSoftwareEngineerAssets();
      void loadSoftwareEngineer().catch(() => {});
    }
    if (target === 'discovery_marine_biology') {
      void preloadMarineBiologistAssets();
      void loadMarineBiologist().catch(() => {});
    }
    if (target === 'discovery_archaeologist') {
      preloadGobeklitepeAssets(characterIdRef.current ?? campusRef.current?.activeProfile?.characterId);
    }
    if (!entering) {
      cancelDoctorSpeech();
      cancelVetVoice();
      cancelFirefighterVoice();
      cancelAgriVoice();
      cancelGobekliSpeech();
      stopSpeaking();
      if (pilotBoardTimer.current !== null) {
        window.clearTimeout(pilotBoardTimer.current);
        pilotBoardTimer.current = null;
      }
    }

    engineRef.current?.setInputDisabled(true);
    setActiveZone(null);
    setUnreachableMessage(null);
    setIsTeleporting(true);
    setTeleportMessage(
      target === 'discovery_doctor'
        ? 'Çocuk hastanesinin muayene odasına gidiyorsun…'
        : target === 'discovery_vet'
          ? 'Veteriner kliniğine gidiyorsun…'
          : target === 'discovery_pilot'
            ? 'Kaptanla havaalanında buluşuyorsun…'
            : target === 'discovery_architect'
              ? 'Köşk tasarım alanına gidiyorsun…'
              : target === 'discovery_firefighter'
                ? FIREFIGHTER_STATION.transitionMessage
                : target === 'discovery_traffic_officer'
                  ? TRAFFIC_OFFICER.goToStreet
                  : target === 'discovery_archaeologist'
                    ? GOBEKLI_SCENE.transitionMessage
                    : target === 'discovery_scientist'
                      ? SCIENCE_EXPERIMENT.transitionMessage
                      : target === 'discovery_software_engineer'
                        ? SOFTWARE_ENGINEER_TEXT.transitionMessage
                        : target === 'discovery_marine_biology'
                          ? MARINE_BIOLOGIST_TEXT.transitionMessage
                        : target === 'discovery_agricultural'
                          ? AGRICULTURAL_ENGINEER.transitionMessage
                          : 'Gözlüğünü çıkarıp sınıfa dönüyorsun…',
    );
    setVrState(target === 'discovery_doctor' ? 'DOCTOR_VISIT'
      : target === 'discovery_vet' ? 'VETERINARY_VISIT'
        : target === 'discovery_pilot' ? 'PILOT_VISIT'
          : target === 'discovery_architect' ? 'ARCHITECT_VISIT'
            : target === 'discovery_firefighter' ? 'FIREFIGHTER_VISIT'
              : target === 'discovery_traffic_officer' ? 'TRAFFIC_OFFICER_VISIT'
                : target === 'discovery_archaeologist' ? 'ARCHAEOLOGIST_VISIT'
                  : target === 'discovery_scientist' ? 'SCIENTIST_VISIT'
                    : target === 'discovery_software_engineer' ? 'SOFTWARE_ENGINEER_VISIT'
                      : target === 'discovery_marine_biology' ? 'MARINE_BIOLOGIST_VISIT' : target === 'discovery_agricultural' ? 'AGRICULTURAL_VISIT' : 'CLASS_RETURN');
    const reducedMotion = reducedMotionQuery().matches;
    if (target === 'discovery_vet') vetReducedMotionRef.current = Boolean(reducedMotion);
    if (target === 'discovery_pilot') pilotReducedMotion.current = Boolean(reducedMotion);
    clinicTransitionRef.current = window.setTimeout(() => {
      clinicTransitionRef.current = null;
      if (target === 'discovery_vet') {
        const profile = campusRef.current?.activeProfile;
        beginVetVisit(profile?.id ?? null, profile?.selectedGrade ?? 3);
      }
      if (target === 'discovery_pilot') {
        const profile = campusRef.current?.activeProfile;
        beginPilot(profile?.id ?? null, profile?.selectedGrade ?? 3);
      }
      if (target === 'discovery_firefighter') beginFirefighterVisit();
      if (target === 'discovery_agricultural') beginAgriVisit();
      if (target === 'discovery_archaeologist') resetGobekliDiscovery();
      if (target === 'discovery_architect') {
        setArchitectSessionKey((k) => k + 1);
      }
      if (target === 'discovery_software_engineer') {
        setSoftwareEngineerSessionKey((k) => k + 1);
      }
      if (target === 'discovery_marine_biology') {
        setMarineBiologistSessionKey((k) => k + 1);
      }
      if (!entering) lastDiscoveryClassroomPosRef.current = DISCOVERY_VR_CONFIG.returnClassroomSpawn;
      setCurrentScene(target);
      if (!entering) setVrState('CLASS_IDLE');
      setIsTeleporting(false);
      vrTransitionLockRef.current = false;
    }, reducedMotion ? 140 : DISCOVERY_VR_CONFIG.fadeTransitionMs);
  }, [beginAgriVisit, beginDoctorVisit, beginFirefighterVisit, beginPilot, beginVetVisit, cancelAgriVoice, cancelDoctorSpeech, cancelFirefighterVoice, cancelGobekliSpeech, cancelVetVoice, prepareAgriVoice, prepareVetVoice, resetGobekliDiscovery]);

  const handleExitClinic = useCallback(() => transitionClinicVisit('discovery_classroom'), [transitionClinicVisit]);

  const handleReplayGobeklitepe = useCallback(() => {
    resetGobekliDiscovery();
    setActiveZone(null);
    if (engineRef.current) {
      engineRef.current.cancelScriptedWalk();
      engineRef.current.setCameraFocus(null, 0);
      engineRef.current.stopMoving();
      engineRef.current.setPosition(GOBEKLI_COORDS.arrivalRing);
      engineRef.current.player.direction = 'down';
      engineRef.current.setInputDisabled(true);
    }
  }, [resetGobekliDiscovery]);

  const handleDoctorPickup = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getInputDisabled() || readDoctorVisit().stage !== 'pickup') return;
    const student = engine.getPosition();
    const { pickup, pickupRadius } = DOCTOR_STETHOSCOPE;
    if (Math.hypot(student.x - pickup.x, student.y - pickup.y) > pickupRadius) {
      // Çocuk tezgâha varınca stetoskop kendiliğinden alınır; ikinci dokunuş gerekmez.
      doctorPickupPendingRef.current = true;
      engine.navigateWalkToTarget(pickup.x, pickup.y);
      return;
    }
    doctorPickupPendingRef.current = false;
    engine.stopMoving();
    pickUpDoctorStethoscope();
  }, [pickUpDoctorStethoscope, readDoctorVisit]);

  const walkToDoctorPatient = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || engine.getInputDisabled()) return;
    const { approach } = DOCTOR_STETHOSCOPE;
    engine.navigateWalkToTarget(approach.x, approach.y);
  }, []);

  const canUseDoctorStethoscope = useCallback(() => {
    const engine = engineRef.current;
    return Boolean(engine && !engine.getInputDisabled() && canReachDoctorPatient(engine.getPosition()));
  }, []);

  const reachVetItem = useCallback((position: Position) => {
    const engine = engineRef.current;
    if (!engine || engine.getInputDisabled()) return false;
    const student = engine.getPosition();
    if (Math.hypot(student.x - position.x, student.y - position.y) > VET_ITEM_REACH) {
      engine.navigateWalkToTarget(position.x, position.y + 23);
      return false;
    }
    engine.stopMoving();
    return true;
  }, []);

  const handlePilotBoard = useCallback(() => {
    const engine = engineRef.current;
    if (!engine || pilotBoardTimer.current !== null || !startPilotBoarding()) return;
    setActiveZone(null);
    engine.setInputDisabled(true);
    engine.stopMoving();
    const finish = () => {
      if (pilotBoardTimer.current === null || engineRef.current !== engine) return;
      window.clearTimeout(pilotBoardTimer.current);
      pilotBoardTimer.current = null;
      engine.pause();
      enterPilotCockpit();
    };
    pilotBoardTimer.current = window.setTimeout(finish, pilotReducedMotion.current ? 0 : 3000);
    if (!pilotReducedMotion.current) engine.startWalkTogether(PILOT_APRON.boardingStudent, PILOT_APRON.boardingCaptain, finish);
  }, [enterPilotCockpit, startPilotBoarding]);

  const handlePutOnGlasses = useCallback(() => {
    if (vrTransitionLockRef.current) return;
    const career = CAREER_LIST[activeCareerSlotRef.current];
    if (
      career?.sceneId === 'discovery_doctor' ||
      career?.sceneId === 'discovery_vet' ||
      career?.sceneId === 'discovery_pilot' ||
      career?.sceneId === 'discovery_architect' ||
      career?.sceneId === 'discovery_firefighter' ||
      career?.sceneId === 'discovery_traffic_officer' ||
      career?.sceneId === 'discovery_scientist' ||
      career?.sceneId === 'discovery_software_engineer' ||
      career?.sceneId === 'discovery_agricultural'
    ) {
      transitionClinicVisit(career.sceneId);
      return;
    }
    if (
      career?.sceneId !== 'discovery_moon' &&
      career?.sceneId !== 'discovery_archaeologist' &&
      career?.sceneId !== 'discovery_marine_biology'
    ) return;
    engineRef.current?.stopMoving();
    setVrState('CAREER_SELECT');
    setIsCareerModalOpen(true);
  }, [transitionClinicVisit]);

  const handleSelectCareer = useCallback((career: CareerDefinition) => {
    if (career.sceneId === 'discovery_archaeologist' || career.sceneId === 'discovery_marine_biology') {
      setIsCareerModalOpen(false);
      transitionClinicVisit(career.sceneId);
      return;
    }
    if (career.sceneId !== 'discovery_moon' || vrTransitionLockRef.current) return;
    vrTransitionLockRef.current = true;
    void preloadMoonAssets();
    setActiveZone(null);
    setIsMoonLandingComplete(false);
    isMoonLandingCompleteRef.current = false;
    isMoonLandingSkippedRef.current = false;
    setIsCareerModalOpen(false);
    setVrState('LANDING');
    setIsTeleporting(true);
    setTeleportMessage('Ay’a gidiyorsun…');
    setTimeout(() => {
      setCurrentScene('discovery_moon');
      setIsTeleporting(false);
      vrTransitionLockRef.current = false;
    }, DISCOVERY_VR_CONFIG.fadeTransitionMs);
  }, [transitionClinicVisit]);

  const handleRemoveGlasses = useCallback(() => {
    if (vrTransitionLockRef.current) return;
    vrTransitionLockRef.current = true;
    setActiveZone(null);
    if (moonWatchdogTimerRef.current) {
      clearTimeout(moonWatchdogTimerRef.current);
      moonWatchdogTimerRef.current = null;
    }
    if (sampleCollectTimerRef.current) {
      clearTimeout(sampleCollectTimerRef.current);
      sampleCollectTimerRef.current = null;
    }
    if (landerEarlyHintTimerRef.current) {
      clearTimeout(landerEarlyHintTimerRef.current);
      landerEarlyHintTimerRef.current = null;
    }
    moonAnimStartTimeRef.current = 0;
    isMoonLandingCompleteRef.current = false;
    isMoonLandingSkippedRef.current = false;
    setIsMoonLandingComplete(false);
    setIsCareerModalOpen(false);
    isSampleTakenRef.current = false;
    setIsSampleTaken(false);
    isCollectingSampleRef.current = false;
    setIsCollectingSample(false);
    setIsMissionCompletedModalOpen(false);
    setLanderEarlyHint(null);
    setOffScreenIndicator(null);
    setVrState('CLASS_RETURN');
    setIsTeleporting(true);
    setTeleportMessage('Gözlüğü çıkarıyorsun, sınıfa dönülüyor…');
    setTimeout(() => {
      lastDiscoveryClassroomPosRef.current = DISCOVERY_VR_CONFIG.returnClassroomSpawn;
      setCurrentScene('discovery_classroom');
      setVrState('CLASS_IDLE');
      setIsTeleporting(false);
      vrTransitionLockRef.current = false;
      if (engineRef.current) {
        engineRef.current.player.direction = 'up';
      }
    }, DISCOVERY_VR_CONFIG.fadeTransitionMs);
  }, []);

  const handleSkipLandingAnimation = useCallback(() => {
    isMoonLandingSkippedRef.current = true;
    isMoonLandingCompleteRef.current = true;
    setIsMoonLandingComplete(true);
    setVrState('GO_TO_ROCK');
    if (moonWatchdogTimerRef.current) {
      clearTimeout(moonWatchdogTimerRef.current);
      moonWatchdogTimerRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.setPosition(DISCOVERY_VR_CONFIG.astronautLanding.surfacePosition);
      engineRef.current.stopMoving();
      engineRef.current.setInputDisabled(false);
    }
  }, []);

  const handleTakeRockSample = useCallback(() => {
    if (isSampleTakenRef.current || isCollectingSampleRef.current) return;
    isCollectingSampleRef.current = true;
    setIsCollectingSample(true);
    setActiveZone(null);

    if (engineRef.current) {
      engineRef.current.setInputDisabled(true);
      engineRef.current.stopMoving();
    }

    if (sampleCollectTimerRef.current) clearTimeout(sampleCollectTimerRef.current);
    sampleCollectTimerRef.current = setTimeout(() => {
      sampleCollectTimerRef.current = null;
      isCollectingSampleRef.current = false;
      setIsCollectingSample(false);
      isSampleTakenRef.current = true;
      setIsSampleTaken(true);
      setVrState('SAMPLE_TAKEN');
      if (engineRef.current) {
        engineRef.current.setInputDisabled(false);
      }
    }, DISCOVERY_VR_CONFIG.part3Mission.sampleCollectDurationMs);
  }, []);

  const handleLanderEarlyHint = useCallback(() => {
    if (landerEarlyHintTimerRef.current) clearTimeout(landerEarlyHintTimerRef.current);
    setLanderEarlyHint(DISCOVERY_VR_CONFIG.part3Mission.instructions.earlyLanderHint);
    landerEarlyHintTimerRef.current = setTimeout(() => {
      landerEarlyHintTimerRef.current = null;
      setLanderEarlyHint(null);
    }, 2800);
  }, []);

  const handleCompleteMoonMission = useCallback(() => {
    if (!isSampleTakenRef.current) return;
    setActiveZone(null);
    if (engineRef.current) {
      engineRef.current.setInputDisabled(true);
      engineRef.current.stopMoving();
    }
    setVrState('COMPLETE');
    setIsMissionCompletedModalOpen(true);
  }, []);

  useEffect(() => {
    if (currentScene === 'discovery_moon') {
      const prefersReduced =
        typeof window !== 'undefined' &&
        reducedMotionQuery().matches;
      prefersReducedMotionRef.current = prefersReduced;
      moonAnimStartTimeRef.current = performance.now();
      isMoonLandingCompleteRef.current = false;
      isMoonLandingSkippedRef.current = false;

      if (moonWatchdogTimerRef.current) clearTimeout(moonWatchdogTimerRef.current);
      moonWatchdogTimerRef.current = setTimeout(() => {
        if (!isMoonLandingCompleteRef.current) {
          console.warn('[MoonLanding] 15 sn bekçi zaman aşımı: iniş son duruma zorlandı.');
          isMoonLandingSkippedRef.current = true;
          isMoonLandingCompleteRef.current = true;
          setIsMoonLandingComplete(true);
          setVrState('GO_TO_ROCK');
          if (engineRef.current) {
            engineRef.current.setPosition(DISCOVERY_VR_CONFIG.astronautLanding.surfacePosition);
            engineRef.current.stopMoving();
            engineRef.current.setInputDisabled(false);
          }
        }
      }, DISCOVERY_VR_CONFIG.watchdogTimeoutMs);
    } else {
      if (moonWatchdogTimerRef.current) {
        clearTimeout(moonWatchdogTimerRef.current);
        moonWatchdogTimerRef.current = null;
      }
      if (sampleCollectTimerRef.current) {
        clearTimeout(sampleCollectTimerRef.current);
        sampleCollectTimerRef.current = null;
      }
      if (landerEarlyHintTimerRef.current) {
        clearTimeout(landerEarlyHintTimerRef.current);
        landerEarlyHintTimerRef.current = null;
      }
      moonAnimStartTimeRef.current = 0;
      isMoonLandingCompleteRef.current = false;
      isMoonLandingSkippedRef.current = false;
    }

    return () => {
      if (moonWatchdogTimerRef.current) {
        clearTimeout(moonWatchdogTimerRef.current);
        moonWatchdogTimerRef.current = null;
      }
      if (sampleCollectTimerRef.current) {
        clearTimeout(sampleCollectTimerRef.current);
        sampleCollectTimerRef.current = null;
      }
      if (landerEarlyHintTimerRef.current) {
        clearTimeout(landerEarlyHintTimerRef.current);
        landerEarlyHintTimerRef.current = null;
      }
    };
  }, [currentScene]);

  // Esc her meslekte aynı çalışır: önce kısa bir onay sorulur, yanlışlıkla etkinlikten çıkılmaz.
  const isCareerScene = CAREER_ESCAPE_SCENES.has(currentScene);
  // Onay yalnız açıldığı sahnede görünür; sahne değişince kendiliğinden kapanmış sayılır.
  const careerExitConfirmOpen = isCareerScene && careerExitConfirmScene === currentScene;
  useEffect(() => {
    if (!isCareerScene) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // Açık bir pencere varsa Esc önce o pencereyi kapatır.
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      // Ay görevi bittiyse kaybedilecek bir şey yoktur; bitiş penceresinden doğrudan sınıfa dönülür.
      if (currentScene === 'discovery_moon' && isMissionCompletedModalOpen) {
        handleRemoveGlasses();
        return;
      }
      setCareerExitConfirmScene((open) => (open === currentScene ? null : currentScene));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentScene, isCareerScene, isMissionCompletedModalOpen, handleRemoveGlasses]);

  // Sahneye göre konfigürasyon belirleme
  const getSceneConfig = useCallback(
    (scene: NonNullable<WalkableCampusViewProps['initialScene']> | MosqueScene): WalkableSceneConfig => {
      const room = getLiftRoom(scene);
      if (room) {
        const activityZones = room.tables.map(({ lift }) => lift.approach);
        const floorHint = room.floorHint;
        const floorHintTable = floorHint ? room.tables[0] : undefined;
        if (floorHint) activityZones.push(floorHint);

        return {
          width: room.width,
          height: room.height,
          playerSpawn: productionArrivalRef.current.position,
          obstacles: room.obstacles,
          walkableArea: room.floor,
          cameraFrame: room.cameraFrame,
          ignoreInteractionKeyRepeat: true,
          interactiveZones: [
            ...room.exits.map((exit) => ({
              ...doorZone(liftRoomExitRing(room.height, exit)),
              id: exit.id,
              name: 'Salona Dön',
              prompt: 'Salona Dön',
              buttonLabel: 'Çık [E]',
              canInteractAt: canUseLiftRoomZones,
              action: () => handleReturnToProductionHall(room.scene),
            })),
            ...room.tables.map(({ id, name, lift }): InteractiveZone => ({
              id,
              name,
              prompt: `${name}: koltuğa oturmak için E`,
              ...ringZone(standRing(lift.approach)),
              interactionKey: 'e',
              buttonLabel: 'Koltuğa otur [E]',
              canInteractAt: canUseLiftRoomZones,
              action: () => seatInRoomLift(id),
            })),
            ...room.tables.flatMap(({ id, name, travel }): InteractiveZone[] => travel ? [{
              id: `${id}-hint`,
              name,
              prompt: `${name}: masaya çıkmak için koltuğu kullan`,
              ...travel.floorHint,
              hintOnly: true,
              interactionKey: 'e',
              canInteractAt: (position) => canUseLiftRoomZones() &&
                activityZones.every(({ x, y, radius, exitRadius }) =>
                  Math.hypot(position.x - x, position.y - y) > (exitRadius ?? radius),
                ),
              action: () => {},
            }] : []),
            ...(floorHint && floorHintTable ? [{
              id: 'production-travel-map',
              hintOnly: true,
              name: floorHintTable.name,
              prompt: `${floorHintTable.name}: masaya çıkmak için koltuğu kullan`,
              ...floorHint,
              canInteractAt: canUseLiftRoomZones,
              action: () => {},
            }] : []),
          ],
        };
      }

      if (scene === 'production_center') {
        return {
          width: PRODUCTION_HALL.width,
          height: PRODUCTION_HALL.height,
          playerSpawn: productionArrivalRef.current.position,
          obstacles: PRODUCTION_HALL_OBSTACLES,
          walkableArea: PRODUCTION_HALL_FLOOR,
          cameraFrame: PRODUCTION_HALL.cameraFrame,
          interactiveZones: [
            ...PRODUCTION_ROOM_SCENES.map((roomScene) => {
              const room = PRODUCTION_ROOMS[roomScene];
              const doorName = roomScene === 'production_workshop' ? WORKSHOP_TITLE : room.name;
              return {
                id: 'enter-' + roomScene,
                name: doorName,
                prompt: doorName + '’ne Gir',
                buttonLabel: 'Gir [E]',
                ...doorZone(HALL_DOORS[roomScene]),
                action: () => enterProductionCenterScene(
                  roomScene,
                  getLiftRoom(roomScene)?.spawn ?? PRESS_CLUB.spawn,
                  'up',
                  'Bölüme giriliyor…',
                  true,
                ),
              };
            }),
            {
              id: 'production-courtyard-exit',
              name: 'Avluya Dön',
              prompt: 'Avluya Dön',
              buttonLabel: 'Çık [E]',
              ...doorZone(HALL_DOORS.exit),
              action: handleExitProductionCenter,
            },
          ],
        };
      }

      if (isMosqueScene(scene)) {
        const room = MOSQUE_ROOMS[scene];
        const passage = scene === 'cami_avlusu'
          ? { id: 'cami-harim-giris', name: MOSQUE_TEXT.toHall, position: MOSQUE_DOORS.hall, action: () => enterMosqueScene('harim') }
          : { id: 'harim-avlu-cikis', name: MOSQUE_TEXT.toCourtyard, position: MOSQUE_DOORS.courtyard, action: () => enterMosqueScene('cami_avlusu', true) };
        const doors = scene === 'cami_avlusu'
          ? [passage, { id: 'cami-kampus-cikis', name: MOSQUE_TEXT.toCampus, position: MOSQUE_DOORS.campus, action: exitMosqueToCampus }]
          : [passage];
        return {
          width: room.width,
          height: room.height,
          playerSpawn: mosqueArrivalRef.current.position,
          walkableArea: room.floor,
          obstacles: room.obstacles,
          cameraFrame: room.cameraFrame,
          ignoreInteractionKeyRepeat: true,
          pathClearance: 8,
          interactiveZones: [
            ...doors.map(({ id, name, position, action }): InteractiveZone => ({
              ...position, id, name, prompt: name, buttonLabel: name + ' [E]', interactionKey: 'e', action,
            })),
            ...MOSQUE_STOP_POINTS.filter((stop) => stop.scene === scene).map(({ id, stopId, name, approach, buttonLabel, valueArea }): InteractiveZone => {
              const prompt = name + ' · ' + MOSQUE_VALUE_AREAS[valueArea].label;
              const panelActivity = getMosquePanelActivity(id);
              if (panelActivity) {
                return {
                  ...approach, ...ringZone(standRing(approach)), id, name, prompt,
                  buttonLabel: MOSQUE_PANEL_TEXT[panelActivity].title + ' [E]', interactionKey: 'e',
                  action: () => {
                    mosqueVisitedStops.current.add(stopId);
                    openMosquePanelActivity(panelActivity);
                  },
                };
              }
              const activity = getMosqueActivity(id);
              if (!activity) return { ...approach, id, name, prompt, buttonLabel, hintOnly: true, action: () => {} };
              const title = MOSQUE_ACTIVITY_TEXT[activity].title;
              return {
                ...approach, ...ringZone(standRing(approach)), id, name, prompt, buttonLabel: title + ' [E]', interactionKey: 'e',
                action: () => {
                  if (campusRef.current?.isProfileModalOpen || sceneTransitionTimer.current !== null) return;
                  mosqueVisitedStops.current.add(stopId);
                  openMosqueActivity(activity);
                },
              };
            }),
          ],
        };
      }

      if (scene === 'production_press') {
        return {
          width: PRESS_CLUB.width,
          height: PRESS_CLUB.height,
          playerSpawn: productionArrivalRef.current.position,
          walkableArea: PRESS_CLUB_FLOOR,
          obstacles: PRESS_CLUB_FLOOR_OBSTACLES,
          cameraFrame: PRESS_CLUB.cameraFrame,
          interactiveZones: [{
            id: 'production-room-exit',
            name: 'Salona Dön',
            prompt: 'Salona Dön',
            buttonLabel: 'Çık [E]',
            ...doorZone(PRESS_EXIT),
            action: () => handleReturnToProductionHall(scene),
          }],
        };
      }

      if (scene === 'discovery_agricultural') {
        return {
          ...agriculturalSceneBase,
          interactiveZones: agriculturalZones(agriStateRef.current, {
            measure: (parcel) => {
              if (engineRef.current) engineRef.current.player.direction = 'up';
              measureAgriParcel(parcel);
            },
            openValve: openAgriValve,
            closeValve: closeAgriValve,
            valveInfo: showAgriValveInfo,
            exit: handleExitClinic,
          }),
        };
      }
      if (scene === 'discovery_firefighter') {
        return {
          width: FIREFIGHTER_STATION.width,
          height: FIREFIGHTER_STATION.height,
          playerSpawn: FIREFIGHTER_STATION.spawn,
          obstacles: FIREFIGHTER_STATION_OBSTACLES,
          interactiveZones: [{
            id: 'firefighter-leader', name: FIREFIGHTER_STATION.speakerName,
            prompt: FIREFIGHTER_STATION.listenButtonLabel,
            ...ringZone(FIREFIGHTER_POINTS.leader),
            interactionKey: 'e' as const, buttonLabel: 'Yeniden dinle [E]', action: listenFirefighter,
          }, {
            // Tatbikatın yürüme adımında görünür ve çalışır; diğer adımlarda halka gizlidir.
            id: 'firefighter-assembly', name: FIREFIGHTER_STATION.assemblyLabel,
            prompt: FIREFIGHTER_STATION.assemblyPrompt,
            ...ringZone(FIREFIGHTER_POINTS.assembly),
            distanceTo: (position: Position) => (
              isFirefighterAwaitingAssembly() && ringActivates(FIREFIGHTER_POINTS.assembly, position) ? 0 : Infinity
            ),
            ringVisible: isFirefighterAwaitingAssembly,
            interactionKey: 'e' as const, buttonLabel: `${FIREFIGHTER_STATION.assemblyPrompt} [E]`,
            action: arriveFirefighterAssembly,
          }],
        };
      }
      if (scene === 'discovery_archaeologist') {
        const zones: InteractiveZone[] = [
          {
            id: 'gobeklitepe-fox-stop',
            name: GOBEKLI_UI_TEXT.foxCloseUpTitle,
            prompt: GOBEKLI_UI_TEXT.foxZonePrompt,
            ...ringZone(GOBEKLI_POINTS.fox),
            interactionKey: 'e' as const,
            buttonLabel: GOBEKLI_UI_TEXT.foxZonePrompt + ' [E]',
            action: openGobekliFoxCloseUp,
          },
        ];
        if (gobekliPhaseRef.current === 'WALK_TO_TABLE') {
          zones.push({
            id: 'gobeklitepe-table-stop',
            name: 'Çalışma Masası',
            prompt: GOBEKLI_UI_TEXT.tableZonePrompt,
            ...ringZone(GOBEKLI_POINTS.table),
            interactionKey: 'e' as const,
            buttonLabel: GOBEKLI_UI_TEXT.tableZoneButtonLabel,
            action: handleStartGobekliExcavation,
          });
        }
        return {
          width: GOBEKLI_SCENE.width,
          height: GOBEKLI_SCENE.height,
          playerSpawn: GOBEKLI_COORDS.arrivalRing,
          obstacles: GOBEKLI_OBSTACLES,
          walkableMask: GOBEKLI_WALKABLE_MASK,
          pathClearance: 10,
          ignoreInteractionKeyRepeat: true,
          interactiveZones: zones,
        };
      }
      if (scene === 'discovery_architect') {
        return {
          width: 960,
          height: 640,
          playerSpawn: { x: 480, y: 520 },
          obstacles: [],
          interactiveZones: [],
        };
      }
      if (scene === 'discovery_pilot') {
        return {
          width: PILOT_APRON.width, height: PILOT_APRON.height, playerSpawn: PILOT_APRON.spawn,
          obstacles: PILOT_APRON_OBSTACLES, interactiveZones: [],
          npc: {
            id: 'pilot-captain', name: 'Kaptan Pilot', scene: 'discovery_pilot', atlasUrl: PILOT_CAPTAIN_ATLAS,
            width: 28, height: 96, startPosition: PILOT_APRON.captainSpawn, speed: 154,
            interactionEnterRadius: 0, interactionExitRadius: 0,
          },
          npcInitialDirection: 'left', npcFollowsPlayer: true,
        };
      }
      if (scene === 'discovery_vet') {
        const interactiveZones: InteractiveZone[] = [
          {
            id: 'vet-exit', name: 'Sınıfa Dön', prompt: 'Sınıfa Dön',
            ...ringZone(CLINIC_EXITS.vet),
            action: handleExitClinic,
          },
        ];
        return {
          width: VETERINARY_CLINIC.width,
          height: VETERINARY_CLINIC.height,
          playerSpawn: VETERINARY_CLINIC.playerSpawn,
          obstacles: VETERINARY_CLINIC_OBSTACLES,
          interactiveZones,
          npc: {
            id: 'vet-father',
            name: 'Baba',
            scene: 'discovery_vet',
            atlasUrl: VETERINARY_ADULTS_ATLAS,
            width: 28,
            height: 108,
            startPosition: VETERINARY_CLINIC.fatherSpawn,
            speed: 152,
            interactionEnterRadius: 0,
            interactionExitRadius: 0,
          },
          npcInitialDirection: 'left',
          npcFollowsPlayer: true,
        };
      }
      if (scene === 'discovery_doctor') {
        const interactiveZones: InteractiveZone[] = [
          {
            id: 'doctor-exit', name: 'Sınıfa Dön', prompt: 'Sınıfa Dön',
            ...ringZone(CLINIC_EXITS.doctor),
            action: handleExitClinic,
          },
        ];
        if (readDoctorVisit().stage === 'pickup') {
          interactiveZones.push({
            id: 'doctor-stethoscope', name: 'Stetoskop', prompt: 'Stetoskobu Al',
            ...ringZone(standRing(DOCTOR_STETHOSCOPE.pickup)),
            action: handleDoctorPickup,
          });
        }
        return {
          width: DOCTOR_ROOM.width, height: DOCTOR_ROOM.height, playerSpawn: DOCTOR_ROOM.playerSpawn,
          obstacles: DOCTOR_ROOM_OBSTACLES, interactiveZones,
        };
      }
      if (scene === 'observatory_classroom') {
        const { OBSERVATORY_CLASSROOM, OBSERVATORY_CLASSROOM_OBSTACLES, OBSERVATORY_STATIONS } = interiorRenderers.observatoryConfig!;
        const interactiveZones: InteractiveZone[] = [
          {
            id: OBSERVATORY_CLASSROOM.exitDoor.id,
            name: OBSERVATORY_CLASSROOM.exitDoor.name,
            prompt: OBSERVATORY_CLASSROOM.exitDoor.prompt,
            buttonLabel: 'Çık [E]',
            ...doorZone(OBSERVATORY_POINTS.exit),
            action: handleExitObservatoryClassroom,
          },
          ...OBSERVATORY_STATIONS.map((station) => ({
            id: station.id,
            name: station.title,
            prompt: station.prompt,
            ...(station.id === SAMANYOLU_STATION_ID
              ? { ...doorZone(OBSERVATORY_POINTS.galaxiesSpace), buttonLabel: 'Keşfet [E]' }
              : station.id === SKY_PAINTER_STATION_ID
                ? { ...doorZone(OBSERVATORY_POINTS.starsConstellations), buttonLabel: 'Keşfet [E]' }
                : station.id === SOLAR_SYSTEM_STATION_ID
                  ? { ...doorZone(OBSERVATORY_POINTS.solarSystem), buttonLabel: 'Keşfet [E]' }
                  : station.hasActivity ? ringZone(OBSERVATORY_POINTS.earthSunMoon) : station.interaction),
            action: () => {
              engineRef.current?.stopMoving();
              if (station.id === 'observatory-area-earth-sun-moon') {
                setActiveObservatoryStation(null);
                setIsEarthSunMoonOpen(true);
              } else {
                setActiveObservatoryStation(station);
              }
            },
          })),
        ];

        return {
          width: OBSERVATORY_CLASSROOM.width,
          height: OBSERVATORY_CLASSROOM.height,
          playerSpawn: lastObservatoryClassroomPosRef.current ?? OBSERVATORY_CLASSROOM.playerSpawn,
          obstacles: [...OBSERVATORY_CLASSROOM_OBSTACLES],
          interactiveZones,
        };
      }
      if (scene === 'discovery_classroom') {
        const interactiveZones: InteractiveZone[] = [
          {
            id: 'discovery-exit-door',
            name: 'Avluya Dönüş Kapısı',
            prompt: 'Avluya Dön',
            buttonLabel: 'Çık [E]',
            ...doorZone(DISCOVERY_CLASSROOM_EXIT),
            action: handleExitDiscoveryClassroom,
          },
        ];
        if (CAREER_LIST[activeCareerSlotRef.current]?.sceneId) {
          interactiveZones.push({
            id: 'discovery-vr-glasses',
            name: 'VR Gözlüğü',
            prompt: 'Gözlüğü Tak',
            ...ringZone(standRing(DISCOVERY_VR_CONFIG.pedestalInteraction)),
            action: handlePutOnGlasses,
          });
        }

        return {
          width: interiorRenderers.discovery!.DISCOVERY_CLASSROOM.width,
          height: interiorRenderers.discovery!.DISCOVERY_CLASSROOM.height,
          playerSpawn: lastDiscoveryClassroomPosRef.current ?? interiorRenderers.discovery!.DISCOVERY_CLASSROOM.playerSpawn,
          obstacles: interiorRenderers.discovery!.DISCOVERY_CLASSROOM_OBSTACLES,
          interactiveZones,
        };
      }
      if (scene === 'discovery_moon') {
        const mission = DISCOVERY_VR_CONFIG.part3Mission;
        return {
          width: MOON_SCENE.width,
          height: MOON_SCENE.height,
          playerSpawn: DISCOVERY_VR_CONFIG.astronautLanding.surfacePosition,
          obstacles: DISCOVERY_MOON_OBSTACLES,
          interactiveZones: [
            {
              id: 'moon-target-rock',
              name: 'İşaretli Ay Kayası',
              prompt: 'Kaya Örneği Al',
              x: mission.targetRock.x,
              y: mission.targetRock.y,
              radius: mission.targetRock.interactionRadius,
              exitRadius: mission.targetRock.exitRadius,
              ...(isSampleTakenRef.current ? {} : ringZone(MOON_POINTS.rock)),
              action: handleTakeRockSample,
            },
            {
              id: 'moon-lander-station',
              name: 'Ay Modülü',
              prompt: isSampleTakenRef.current
                ? 'Görevi Tamamla'
                : 'Önce işaretli kayadan örnek al.',
              x: mission.landerReturn.x,
              y: mission.landerReturn.y,
              radius: mission.landerReturn.interactionRadius,
              exitRadius: mission.landerReturn.exitRadius,
              ...(isSampleTakenRef.current ? ringZone(MOON_POINTS.lander) : {}),
              action: isSampleTakenRef.current
                ? handleCompleteMoonMission
                : handleLanderEarlyHint,
            },
          ],
        };
      }
      if (scene === 'sultanhani_inner') {
        return {
          width: SULTANHANI_INNER.width,
          height: SULTANHANI_INNER.height,
          playerSpawn: SULTANHANI_INNER.playerSpawn,
          obstacles: SULTANHANI_INNER.obstacles,
          interactiveZones: [{
            id: 'sultanhani-portal-exit',
            name: 'Sultanhanı Meydanı’na Çık',
            prompt: 'Sultanhanı Meydanı’na Çık',
            ...ringZone(SULTANHANI_POINTS.innerExit),
            targetScene: 'sultanhani_square',
            action: handleExitInnerCourtyard,
          }],
          npc: {
            ...SULTANHANI_TOURIST_NPC,
            scene: 'sultanhani_inner',
            patrol: undefined,
            startPosition: SULTANHANI_INNER.touristSpawn,
            speed: STUDENT_REFERENCE_SPEED_PX * 1.1,
          },
          npcInitialDirection: 'up',
          npcFollowsPlayer: true,
          isNpcVisible: () => getSultanhaniTouristAtlas() !== null,
        };
      }

      if (scene === 'sultanhani_square') {
        const returningFromInner = sultanhaniSquareEntryRef.current === 'courtyard-exit';
        const interactiveZones: InteractiveZone[] = [
          // Sultanhanı Taç Kapı geçiş bölgesi (Diyalog sonrası birlikte girilir)
          {
            id: 'sultanhani-portal-enter',
            name: 'Sultanhanı Taç Kapısı',
            prompt: 'Taç Kapıdan İçeri Gir',
            x: PORTAL.centerX,
            y: PORTAL.triggerY,
            radius: PORTAL.triggerRadius,
            // İlk gelişte kapı diyalogla açılır; halka yalnız dönüşte etkindir.
            ...(returningFromInner ? ringZone(SULTANHANI_POINTS.squarePortal) : {}),
            targetScene: 'sultanhani_inner',
            action: () => {
              if (returningFromInner) {
                if (dispatchFlowEvent({ type: 'REENTER_PORTAL' })) beginWalkToDoorEngine();
                return;
              }
              const phase = encounterPhaseRef.current;
              if (phase !== 'ARRIVAL' && phase !== 'APPROACH') {
                return;
              }
              setUnreachableMessage('Önce meydandaki turist arkadaşın Alex ile tanışmalısın.');
              setTimeout(() => setUnreachableMessage(null), 3000);
            },
          },
          // Meydanın güney çıkış portalı: İngilizce sınıfına geri dönüş
          {
            id: 'return-classroom-portal',
            name: 'İngilizce Sınıfına Dönüş',
            prompt: 'Sınıfa Geri Dön [E]',
            ...ringZone(SULTANHANI_POINTS.squareReturn),
            ringVisible: () => ['ARRIVAL', 'APPROACH', 'DONE'].includes(encounterPhaseRef.current),
            action: () => {
              const phase = encounterPhaseRef.current;
              if (phase !== 'ARRIVAL' && phase !== 'APPROACH' && phase !== 'DONE') {
                return;
              }
              handleExitSultanhani();
            },
          },
        ];

        return {
          width: SULTANHANI_SQUARE.width,
          height: SULTANHANI_SQUARE.height,
          playerSpawn: lastSultanhaniPosRef.current,
          obstacles: SULTANHANI_SQUARE.obstacles,
          interactiveZones,
          npc: returningFromInner ? {
            ...SULTANHANI_TOURIST_NPC,
            patrol: undefined,
            startPosition: SULTANHANI_SQUARE.portalExit.alex,
          } : SULTANHANI_TOURIST_NPC,
          npcInitialDirection: returningFromInner ? 'down' : undefined,
          isNpcVisible: () => getSultanhaniTouristAtlas() !== null,
        };
      }

      if (scene === 'classroom') {
        const isDeskOpenAfter = (previous: string) =>
          completedStagesRef.current.includes(previous) || laterStageStartedRef.current;
        const canStartSmartBoardAdventure = () =>
          !REQUIRE_TABLE_COMPLETION_FOR_SMARTBOARD ||
          ['kesfet', 'ogren', 'uret', 'paylas'].every((stage) => completedStagesRef.current.includes(stage));

        const obstacles: SceneObstacle[] = [
          // Kuzey ön duvar ve akıllı tahta altı
          { id: 'north-wall', name: 'Ön Duvar', x: 0, y: 0, width: 960, height: 130 },
          // Öğretmen kürsüsü
          { id: 'podium', name: 'Öğretmen Kürsüsü', x: 670, y: 160, width: 100, height: 50 },
          // Kitaplık
          { id: 'bookshelf', name: 'Kitaplık', x: 40, y: 150, width: 60, height: 85 },
          // Öğrenci sıraları (Dört Öğrenme Masası)
          { id: 'desk-1', name: 'Keşfet Masası', x: 190, y: 260, width: 150, height: 55 },
          { id: 'desk-2', name: 'Öğren Masası', x: 590, y: 260, width: 150, height: 55 },
          { id: 'desk-3', name: 'Üret Masası', x: 190, y: 390, width: 150, height: 55 },
          { id: 'desk-4', name: 'Paylaş Masası', x: 590, y: 390, width: 150, height: 55 },
        ];

        const interactiveZones: InteractiveZone[] = [
          {
            id: 'grade-board',
            name: 'Sınıf Seçim Panosu',
            prompt: 'Sınıfını Seç / Değiştir',
            ...ringZone(CLASSROOM_POINTS.gradeBoard),
            action: () => {
              setIsGradeModalOpen(true);
            },
          },
          {
            id: 'smart-board',
            name: 'Akıllı Tahta',
            prompt: !selectedGradeRef.current
              ? 'Önce Sınıfını Seç'
              : !SINIF_SECIMI_ACIK || selectedGradeRef.current === 3
                ? (canStartSmartBoardAdventure()
                    ? 'Büyük Görev: Kervansaray Macerası [E]'
                    : 'Büyük Görev (Önce 4 Masayı Bitir)')
                : 'Akıllı Tahta (Yakında)',
            x: 480,
            y: 160,
            radius: 80,
            ...(selectedGradeRef.current && (!SINIF_SECIMI_ACIK || selectedGradeRef.current === 3) &&
              canStartSmartBoardAdventure() ? ringZone(CLASSROOM_POINTS.smartBoard) : {}),
            action: () => {
              if (!selectedGradeRef.current) {
                setUnreachableMessage(
                  'Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin.',
                );
                setTimeout(() => setUnreachableMessage(null), 3500);
                return;
              }

              if (!SINIF_SECIMI_ACIK || selectedGradeRef.current === 3) {
                if (!canStartSmartBoardAdventure()) {
                  setUnreachableMessage(
                    'Büyük Görev için önce sınıftaki dört masadaki (Keşfet, Öğren, Üret, Paylaş) görevleri tamamlamalısın.',
                  );
                  setTimeout(() => setUnreachableMessage(null), 4000);
                  return;
                }

                // Açılış animasyonu ve ardından Sultanhanı Kervansarayı Meydanı'na ışınlanma
                if (sceneTransitionTimer.current !== null) return;
                engineRef.current?.setInputDisabled(true);
                setIsSmartBoardPoweringOn(true);
                sceneTransitionTimer.current = setTimeout(() => {
                  setIsSmartBoardPoweringOn(false);
                  setIsSmartBoardActive(true);
                  setTeleportMessage("Sultanhanı Kervansarayı Meydanı'na Işınlanıyorsun... 🏛️✨");
                  setActiveZone(null);
                  setIsTeleporting(true);
                  sceneTransitionTimer.current = setTimeout(() => {
                    sceneTransitionTimer.current = null;
                    setIsTeleporting(false);
                    lastClassroomPosRef.current = { x: 480, y: 180 };
                    lastSultanhaniPosRef.current = SULTANHANI_SQUARE.spawn;
                    resetEncounterState('ARRIVAL');
                    sultanhaniSquareEntryRef.current = 'smart-board';
                    setCurrentScene('sultanhani_square');
                  }, 650);
                }, 350);
                return;
              }

              // Diğer sınıflar için korunan mevcut davranış
              setIsSmartBoardPoweringOn(true);
              setTimeout(() => {
                setIsSmartBoardPoweringOn(false);
                setIsSmartBoardActive(true);
                setUnreachableMessage(
                  'Öğrenme etkinlikleri sınıftaki dört masaya (Keşfet, Öğren, Üret, Paylaş) taşınmıştır. Akıllı tahta yakında gerçek yaşam uygulama alanı olarak açılacaktır.',
                );
                setTimeout(() => setUnreachableMessage(null), 4000);
              }, 600);
            },
          },
          // 1. KEŞFET MASASI (Sol Ön)
          {
            id: 'table-kesfet',
            name: 'Keşfet Masası',
            prompt: !selectedGradeRef.current
              ? 'Önce Sınıfını Seç'
              : "Keşfet Masası'na Otur",
            x: 265,
            y: 288,
            radius: 75,
            ...(selectedGradeRef.current ? ringZone(CLASSROOM_POINTS.tableKesfet) : {}),
            action: () => {
              if (!selectedGradeRef.current) {
                setUnreachableMessage(
                  'Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin.',
                );
                setTimeout(() => setUnreachableMessage(null), 3500);
                return;
              }
              setActiveTableStage('kesfet');
              setIsTableModalOpen(true);
            },
          },
          // 2. ÖĞREN MASASI (Sağ Ön)
          {
            id: 'table-ogren',
            name: 'Öğren Masası',
            prompt: !selectedGradeRef.current
              ? 'Önce Sınıfını Seç'
              : !isDeskOpenAfter('kesfet')
                ? 'Önce Keşfet Masası'
                : "Öğren Masası'na Otur",
            x: 665,
            y: 288,
            radius: 75,
            ...(selectedGradeRef.current && isDeskOpenAfter('kesfet') ? ringZone(CLASSROOM_POINTS.tableOgren) : {}),
            action: () => {
              if (!selectedGradeRef.current) {
                setUnreachableMessage(
                  'Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin.',
                );
                setTimeout(() => setUnreachableMessage(null), 3500);
                return;
              }
              if (!isDeskOpenAfter('kesfet')) {
                setUnreachableMessage("Önce Keşfet Masası'ndaki etkinliği tamamlamalısın.");
                setTimeout(() => setUnreachableMessage(null), 3000);
                return;
              }
              setActiveTableStage('ogren');
              setIsTableModalOpen(true);
            },
          },
          // 3. ÜRET MASASI (Sol Arka)
          {
            id: 'table-uret',
            name: 'Üret Masası',
            prompt: !selectedGradeRef.current
              ? 'Önce Sınıfını Seç'
              : !isDeskOpenAfter('ogren')
                ? 'Önce Öğren Masası'
                : "Üret Masası'na Otur",
            x: 265,
            y: 418,
            radius: 75,
            ...(selectedGradeRef.current && isDeskOpenAfter('ogren') ? ringZone(CLASSROOM_POINTS.tableUret) : {}),
            action: () => {
              if (!selectedGradeRef.current) {
                setUnreachableMessage(
                  'Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin.',
                );
                setTimeout(() => setUnreachableMessage(null), 3500);
                return;
              }
              if (!isDeskOpenAfter('ogren')) {
                setUnreachableMessage("Önce Öğren Masası'ndaki etkinliği tamamlamalısın.");
                setTimeout(() => setUnreachableMessage(null), 3000);
                return;
              }
              setActiveTableStage('uret');
              setIsTableModalOpen(true);
            },
          },
          // 4. PAYLAŞ MASASI (Sağ Arka)
          {
            id: 'table-paylas',
            name: 'Paylaş Masası',
            prompt: !selectedGradeRef.current
              ? 'Önce Sınıfını Seç'
              : !isDeskOpenAfter('uret')
                ? 'Önce Üret Masası'
                : "Paylaş Masası'na Otur",
            x: 665,
            y: 418,
            radius: 75,
            ...(selectedGradeRef.current && isDeskOpenAfter('uret') ? ringZone(CLASSROOM_POINTS.tablePaylas) : {}),
            action: () => {
              if (!selectedGradeRef.current) {
                setUnreachableMessage(
                  'Kampüsümüz artık 2, 3 ve 4. sınıflara yönelik çalışmalar sunuyor. Devam etmek için sınıfını seçebilirsin.',
                );
                setTimeout(() => setUnreachableMessage(null), 3500);
                return;
              }
              if (!isDeskOpenAfter('uret')) {
                setUnreachableMessage("Önce Üret Masası'ndaki etkinliği tamamlamalısın.");
                setTimeout(() => setUnreachableMessage(null), 3000);
                return;
              }
              setActiveTableStage('paylas');
              setIsTableModalOpen(true);
            },
          },
          {
            id: 'exit-door',
            name: 'Avluya Dönüş Kapısı',
            prompt: 'Avluya Dön',
            buttonLabel: 'Çık [E]',
            ...doorZone(CLASSROOM_POINTS.exit),
            action: handleExitEnglishClassroom,
          },
        ];

        return {
          width: 960,
          height: 640,
          playerSpawn: lastClassroomPosRef.current,
          obstacles,
          interactiveZones,
        };
      }

      // 'courtyard' (Kampüs Avlusu)
      const obstacles: SceneObstacle[] = [...COURTYARD_OBSTACLES];

      const interactiveZones: InteractiveZone[] = [
        // 1. İngilizce Öğreniyorum Binası (Sinematik Sınıf ve Akıllı Tahta)
        {
          id: 'enter-english',
          name: CAMPUS_BUILDING_NAMES.english,
          prompt: 'İngilizce Sınıfına Gir',
          ...courtyardDoorZone(COURTYARD_DOORS.english),
          action: () => requestCourtyardEntry('classroom', () => {
            lastClassroomPosRef.current = { x: 480, y: 520 };
            setActiveZone(null);
            setCurrentScene('classroom');
          }),
        },
        // 2. Hayalden Gerçeğe Binası (Açılır Taç Kapı ve Selçuklu VR Sınıfı)
        {
          id: 'enter-discovery',
          name: CAMPUS_BUILDING_NAMES.discovery,
          prompt: CAMPUS_BUILDING_NAMES.discovery + ' Sınıfına Gir',
          ...courtyardDoorZone(COURTYARD_DOORS.discovery),
          action: () => requestCourtyardEntry('discovery_classroom', handleEnterDiscoveryClassroom),
        },
        // 3. Keşif Merkezi
        {
          id: 'enter-library',
          name: PRODUCTION_CENTER_TITLE,
          prompt: 'Keşif Merkezi’ne Gir',
          ...courtyardDoorZone(COURTYARD_DOORS.library),
          action: () => enterProductionCenterScene(
            'production_center', PRODUCTION_HALL.spawn, 'up', 'Keşif Merkezi’ne giriliyor…', true,
          ),
        },
        // 4. Yerden Göklere gözlem evi (ön ahşap kapı ve merdiven önü)
        {
          id: 'enter-journey',
          name: CAMPUS_BUILDING_NAMES.observatory,
          prompt: `${CAMPUS_BUILDING_NAMES.observatory} Gözlemevine Gir`,
          ...courtyardDoorZone(COURTYARD_DOORS.observatory),
          action: () => requestCourtyardEntry('observatory_classroom', handleEnterObservatoryClassroom),
        },
        {
          id: 'enter-kiosk',
          name: CAMPUS_BUILDING_NAMES.missions,
          prompt: CAMPUS_BUILDING_NAMES.missions,
          buttonLabel: MOSQUE_TEXT.enter + ' [E]',
          ...courtyardDoorZone(COURTYARD_DOORS.mosque),
          action: () => requestCourtyardEntry('cami_avlusu', () => enterMosqueScene('cami_avlusu')),
        },
        // 6. Selçuklu Yıldız Havuzu (Meydan Dinlenme Noktası)
        {
          id: 'fountain-rest',
          name: 'Selçuklu Yıldız Havuzu',
          prompt: 'Havuz Başında Dinlen',
          ...ringZone(COURTYARD_POINTS.fountain),
          action: () => {
            setUnreachableMessage(
              'Selçuklu sekiz köşeli yıldız havuzunun şırıltısıyla kampüsün tüm yolları burada birleşiyor.',
            );
            setTimeout(() => setUnreachableMessage(null), 3500);
          },
        },
        // 7. Kampüs Giriş/Çıkış Kapısı (Dış Kapı Çıkışı)
        {
          id: 'exit-gate',
          name: 'Kampüs Giriş Kapısı',
          prompt: 'Kampüsten Çık',
          ...ringZone(COURTYARD_POINTS.exitGate),
          action: () => {
            if (onExitToGateRef.current) {
              onExitToGateRef.current();
            } else if (campusRef.current) {
              campusRef.current.replayWelcomeFlow();
            }
          },
        },
      ];

      return {
        width: 1400,
        height: 900,
        playerSpawn: lastCourtyardPosRef.current,
        obstacles,
        interactiveZones,
        ignoreInteractionKeyRepeat: true,
        ringsInEntityLayer: true,
      };
    },
    [
      beginWalkToDoorEngine,
      dispatchFlowEvent,
      handleEnterDiscoveryClassroom,
      handleExitDiscoveryClassroom,
      handleExitEnglishClassroom,
      handleExitProductionCenter,
      handleReturnToProductionHall,
      handleExitClinic,
      handleDoctorPickup,
      handleStartGobekliExcavation,
      openGobekliFoxCloseUp,
      readDoctorVisit,
      listenFirefighter,
      isFirefighterAwaitingAssembly,
      arriveFirefighterAssembly,
      measureAgriParcel,
      openAgriValve,
      closeAgriValve,
      showAgriValveInfo,
      handleEnterObservatoryClassroom,
      handleExitObservatoryClassroom,
      handleExitInnerCourtyard,
      handleExitSultanhani,
      handlePutOnGlasses,
      handleTakeRockSample,
      handleCompleteMoonMission,
      handleLanderEarlyHint,
      enterProductionCenterScene,
      enterMosqueScene,
      exitMosqueToCampus,
      openMosqueActivity,
      openMosquePanelActivity,
      resetEncounterState,
      canUseLiftRoomZones,
      seatInRoomLift,
      requestCourtyardEntry,
    ],
  );

  // Sınıf seçimi, aşama tamamlanma veya Ay görevi örnek alımı durumunda etkileşim bölgelerini dinamik güncelle
  useEffect(() => {
    selectedGradeRef.current = selectedGrade;
    completedStagesRef.current = completedStages;
    if (engineRef.current) {
      if (currentScene === 'classroom') {
        const config = getSceneConfig('classroom');
        engineRef.current.updateInteractiveZones(config.interactiveZones);
      } else if (currentScene === 'discovery_moon') {
        const config = getSceneConfig('discovery_moon');
        engineRef.current.updateInteractiveZones(config.interactiveZones);
      }
    }
  }, [selectedGrade, completedStages, laterStageStarted, currentScene, isSampleTaken, getSceneConfig]);

  // Motor başlatma ve sahne yükleme (Yalnızca sahne değiştiğinde çalışır, React durum güncellemelerinde motor sıfırlanmaz)
  useEffect(() => {
    if (
      currentScene === 'discovery_traffic_officer' ||
      currentScene === 'discovery_scientist' ||
      currentScene === 'discovery_software_engineer' ||
      currentScene === 'discovery_marine_biology'
    ) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    if (currentScene === 'discovery_moon') void preloadMoonAssets();
    const config = getSceneConfig(currentScene);
    const cameraViewport = liftRoom || currentScene === 'discovery_agricultural' ? canvas : container;
    const lavender = currentScene === 'courtyard' ? createCourtyardLavenderLayer() : undefined;
    let careerOverlayScaleX = 1;
    let careerOverlayScaleY = 1;
    let liftCanvasTop = 0;

    // Canvas boyutunu container ve ekran alanına göre tam uyarla
    const updateCanvasSize = () => {
      const rect = cameraViewport.getBoundingClientRect();
      const rawW = rect.width || cameraViewport.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 800);
      const rawH = rect.height || cameraViewport.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 600);
      const cover = config.cameraFrame?.fit === 'cover';
      const newW = Math.max(cover ? 1 : 320, Math.round(rawW));
      const newH = Math.max(cover ? 1 : 240, Math.round(rawH));
      careerOverlayScaleX = rawW / newW;
      careerOverlayScaleY = rawH / newH;
      if (liftRoom) liftCanvasTop = canvas.offsetTop;
      if (engineRef.current) {
        engineRef.current.updateDimensions(newW, newH);
      } else {
        canvas.width = newW;
        canvas.height = newH;
      }
    };

    updateCanvasSize();

    const spawnPos =
      (isProductionCenterScene(currentScene) || isMosqueScene(currentScene))
        ? config.playerSpawn
        : currentScene === 'sultanhani_inner'
        ? SULTANHANI_INNER.playerSpawn
        : currentScene === 'sultanhani_square'
          ? lastSultanhaniPosRef.current
          : currentScene === 'observatory_classroom'
            ? config.playerSpawn
            : currentScene === 'discovery_classroom'
              ? config.playerSpawn
              : currentScene === 'discovery_moon'
                ? { x: 480, y: 320 }
                : currentScene === 'discovery_doctor'
                  ? DOCTOR_ROOM.playerSpawn
                  : currentScene === 'discovery_vet'
                    ? VETERINARY_CLINIC.playerSpawn
                    : currentScene === 'discovery_pilot'
                      ? PILOT_APRON.spawn
                      : currentScene === 'discovery_architect'
                        ? { x: 480, y: 520 }
                        : currentScene === 'discovery_agricultural'
                          ? agriculturalSceneBase.playerSpawn
                        : currentScene === 'discovery_firefighter'
                          ? FIREFIGHTER_STATION.spawn
                          : currentScene === 'discovery_archaeologist'
                            ? GOBEKLI_COORDS.arrivalRing
                            : currentScene === 'classroom'
                        ? lastClassroomPosRef.current
                        : lastCourtyardPosRef.current;

    if (currentScene !== 'courtyard') {
      clearDiscoveryDoorTimers();
    }

    if (currentScene === 'sultanhani_square' && sultanhaniSquareEntryRef.current !== 'courtyard-exit') {
      cancelAllEncounterAsync();
      flowStateRef.current = { stepPhase: 'ARRIVAL', exchangeIndex: 0 };
      encounterPhaseRef.current = 'ARRIVAL';
      innerDialogueCompletedRef.current = false;
      lastTouristLineRef.current = null;
      encounterSeedRef.current += 1;
      const controller = new AbortController();
      encounterAbortRef.current = controller;
      const { studentName, studentGender } = getStudentVoiceMeta();
      resetSultanhaniSceneVoices();
      void initSultanhaniSceneVoices({ studentGender, signal: controller.signal });
      dialogExchangesRef.current = buildSultanhaniDialogExchanges(
        encounterSeedRef.current,
        studentName,
      );
    } else if (currentScene === 'sultanhani_inner') {
      cancelAllEncounterAsync();
      lastTouristLineRef.current = null;
      if (!innerDialogueCompletedRef.current) {
        const initialInner: SultanhaniInnerFlowState = { stepPhase: 'WALK_IN', exchangeIndex: 0 };
        innerFlowStateRef.current = initialInner;
        setInnerFlowState(initialInner);
        encounterSeedRef.current += 1;
        const controller = new AbortController();
        encounterAbortRef.current = controller;
        const { studentGender } = getStudentVoiceMeta();
        void initSultanhaniSceneVoices({ studentGender, signal: controller.signal });
        dialogExchangesRef.current = buildSultanhaniInnerDialogExchanges(encounterSeedRef.current);
      } else {
        const doneInner: SultanhaniInnerFlowState = { stepPhase: 'DONE', exchangeIndex: 0 };
        innerFlowStateRef.current = doneInner;
        setInnerFlowState(doneInner);
      }
    }

    let pressStairs: ReturnType<typeof connectPressClubStairs> | undefined;
    let nearbyLiftTable: LiftRoomTable | undefined;
    let courtyardDoor: InteractiveZone | null = null;
    let nearbyMosqueActivity: MosqueActivity | undefined;
    let mosquePreviewStartedAt = 0;
    const mosqueMotion = isMosqueScene(currentScene) ? reducedMotionQuery() : undefined;
    let doorPreloadTimer: number | undefined;
    let doorPreloadVersion = 0;
    const scheduleDoorPreload = (interior: DoorInterior | undefined) => {
      window.clearTimeout(doorPreloadTimer);
      const version = ++doorPreloadVersion;
      if (!interior || isDoorInteriorReady(interior) || !canPreloadCourtyardInterior()) return;

      doorPreloadTimer = window.setTimeout(() => {
        if (!canPreloadCourtyardInterior()) return;
        void prefetchDoorInterior(interior, () => version === doorPreloadVersion).catch((error: unknown) => {
          console.warn('[walkable] Bina önyüklenemedi.', error);
        });
      }, 280);
    };
    const engine = new WalkableCanvasEngine(
      canvas,
      config,
      {
        onActiveZoneChange: (zone) => {
          if (currentScene === 'cami_avlusu') {
            const activity = zone ? getMosqueActivity(zone.id) : undefined;
            if (activity !== nearbyMosqueActivity) mosquePreviewStartedAt = performance.now();
            nearbyMosqueActivity = activity;
            observeMosqueTap(activity === 'fountain');
          }
          if (currentScene === 'courtyard') {
            courtyardDoor = zone?.walkTarget ? zone : null;
            const interior = zone ? courtyardInteriorByZone[zone.id] : undefined;
            if (courtyardActiveDoor.current !== interior) {
              courtyardActiveDoor.current = interior;
              scheduleDoorPreload(interior);
              courtyardEntry.current?.indicator.cancel();
              courtyardEntry.current = null;
              setDoorFeedback(null);
            }
          }
          if (currentScene === 'production_center') {
            scheduleDoorPreload(PRODUCTION_ROOM_SCENES.find((scene) => zone?.id === 'enter-' + scene));
          }
          if (liftRoom) {
            nearbyLiftTable = liftRoom.tables.find((table) => table.id === zone?.id);
            if (nearbyLiftTable && liftRoom.tableAction === 'activities') {
              void loadWorkshopTablePanel().catch((error: unknown) => {
                console.warn('[walkable] Atölye paneli önyüklenemedi.', error);
              });
            }
          }
          setActiveZone(zone);
        },
        onSpaceZoneChange: currentScene === 'production_press' ? setPressSpaceZone : undefined,
        onDirectionalMove: currentScene === 'production_press' ? (x, y) => pressStairs?.handleDirection(x, y) ?? false : undefined,
        onPositionChange: (pos) => {
          if (currentScene === 'cami_avlusu') {
            updateMosqueActivityPosition(pos);
          } else if (isProductionCenterScene(currentScene)) {
            productionArrivalRef.current.position = pos;
            productionArrivalRef.current.direction = engineRef.current?.player.direction ?? productionArrivalRef.current.direction;
          } else if (currentScene === 'sultanhani_square') {
            lastSultanhaniPosRef.current = pos;
          } else if (currentScene === 'observatory_classroom') {
            lastObservatoryClassroomPosRef.current = pos;
          } else if (currentScene === 'discovery_doctor') {
            if (!canReachDoctorPatient(pos)) moveDoctorTip(null);
            const { pickup, pickupRadius } = DOCTOR_STETHOSCOPE;
            if (doctorPickupPendingRef.current && Math.hypot(pos.x - pickup.x, pos.y - pickup.y) <= pickupRadius / 2) {
              handleDoctorPickup();
            }
          } else if (currentScene === 'discovery_classroom') {
            lastDiscoveryClassroomPosRef.current = pos;
          } else if (currentScene === 'classroom') {
            lastClassroomPosRef.current = pos;
          } else if (currentScene === 'courtyard') {
            lastCourtyardPosRef.current = pos;
          }
        },
        onUnreachableTarget: () => {
          setUnreachableMessage(WALK_ERROR_TEXT.unreachable);
          setTimeout(() => setUnreachableMessage(null), 2500);
        },
        onRenderBackground: (ctx) => {
          if (liftRoom) {
            renderLiftRoomBackground(ctx, liftRoom, nearbyLiftTable);
          } else if (currentScene === 'production_press') {
            renderPressClubBackground(ctx);
          } else if (isMosqueScene(currentScene)) {
            interiorRenderers.mosque?.renderMosqueBackground(ctx, currentScene);
            if (currentScene === 'cami_avlusu' && (nearbyMosqueActivity === 'arcade' || readMosqueActivity()?.kind === 'arcade')) {
              interiorRenderers.mosque?.renderMosqueArcadeStrip(ctx);
            } else if (currentScene === 'harim') {
              const visual = mosqueHallVisual.current;
              if (mosqueTileCompletedRef.current) interiorRenderers.mosque?.renderCompletedMosqueTile(ctx);
              if (visual?.kind === 'light') interiorRenderers.mosque?.renderMosqueHallLight(ctx, visual.position);
              const player = engineRef.current?.player;
              if (visual?.kind === 'compass' && player) interiorRenderers.mosque?.renderMosqueHallDirection(ctx, player, visual.heading);
            }
            interiorRenderers.mosque?.renderMosqueStops(ctx, currentScene, mosqueVisitedStops.current);
          } else if (currentScene === 'production_center') {
            interiorRenderers.production?.renderProductionCenterBackground(ctx, currentScene);
          } else if (currentScene === 'sultanhani_inner') {
            renderSultanhaniInnerBackground(ctx);
          } else if (currentScene === 'sultanhani_square') {
            renderSultanhaniBackground(ctx);
          } else if (currentScene === 'observatory_classroom') {
            interiorRenderers.observatory?.renderObservatoryClassroomLayeredBackground(ctx, config.width, config.height);
            const layer = observatoryLayerRef.current;
            const projection = ctx.getTransform?.();
            if (layer && projection) {
              const { a, d, e, f } = projection;
              const sx = careerOverlayScaleX;
              const sy = careerOverlayScaleY;
              const values = [a * sx, 0, 0, d * sy, e * sx, f * sy];
              const transform = 'matrix(' + values.map((value) => Number(value.toFixed(4))).join(', ') + ')';
              if (layer.style.transform !== transform) layer.style.transform = transform;
              if (layer.style.visibility !== 'visible') layer.style.visibility = 'visible';
            }
          } else if (currentScene === 'discovery_classroom') {
            interiorRenderers.discovery?.renderDiscoveryClassroomLayeredBackground(ctx, config.width, config.height);
            const layer = careerLayerRef.current;
            const projection = ctx.getTransform?.();
            if (layer && projection) {
              const { a, d, e, f } = projection;
              const sx = careerOverlayScaleX;
              const sy = careerOverlayScaleY;
              const values = [a * sx, 0, 0, d * sy, e * sx, f * sy];
              const transform = 'matrix(' + values.map((value) => Number(value.toFixed(4))).join(', ') + ')';
              if (layer.style.transform !== transform) layer.style.transform = transform;
              if (layer.style.visibility !== 'visible') layer.style.visibility = 'visible';
            }
          } else if (currentScene === 'discovery_pilot') {
            renderPilotApron(ctx);
          } else if (currentScene === 'discovery_architect') {
            ctx.fillStyle = '#a9d7f0';
            ctx.fillRect(0, 0, config.width, config.height);
          } else if (currentScene === 'discovery_agricultural') {
            renderAgriculturalGardenBackground(ctx, config.interactiveZones, prefersReducedMotionRef.current);
          } else if (currentScene === 'discovery_firefighter') {
            renderFirefighterStationBackground(ctx);
          } else if (currentScene === 'discovery_archaeologist') {
            renderGobeklitepeBackground(ctx, getGobekliRenderState(), prefersReducedMotionRef.current);
          } else if (currentScene === 'discovery_vet') {
            renderVeterinaryClinicBackground(ctx);
          } else if (currentScene === 'discovery_doctor') {
            renderDoctorRoomBackground(ctx);
          } else if (currentScene === 'discovery_moon') {
            renderDiscoveryMoonBackground(ctx, config.width, config.height);
          } else if (currentScene === 'classroom') {
            interiorRenderers.classroom?.renderClassroomLayeredBackground(
              ctx,
              config.width,
              config.height,
              smartBoardVisualStateRef.current.active,
              smartBoardVisualStateRef.current.poweringOn,
              selectedGradeRef.current,
              completedStagesRef.current,
            );
          } else {
            renderCourtyardLayeredBackground(ctx, config.width, config.height, lavender);
          }
        },
        onRenderEntities: (ctx, player, _camera, npc) => {
          if (liftRoom) {
            const state = roomLiftRef.current;
            renderLiftRoomEntities(ctx, liftRoom, player, state);
            if (state.phase === 'raised') {
              const table = liftRoom.tables.find(({ id }) => id === state.tableId);
              if (table) {
                const anchor = projectLiftTableAnchor(ctx, table.actionAnchor, careerOverlayScaleX, careerOverlayScaleY, liftCanvasTop);
                const button = liftTableActionRef.current;
                const panel = workshopPanelRef.current;
                if (button) {
                  const canvasWidth = ctx.canvas.width * careerOverlayScaleX;
                  const margin = Math.min(106, canvasWidth / 2);
                  const x = Math.max(margin, Math.min(canvasWidth - margin, anchor.x));
                  const canvasBottom = liftCanvasTop + ctx.canvas.height * careerOverlayScaleY;
                  const y = Math.max(liftCanvasTop + 22, Math.min(canvasBottom - 22, anchor.y));
                  const transform = 'translate(' + x + 'px, ' + y + 'px)';
                  if (button.style.transform !== transform) button.style.transform = transform;
                  if (button.style.visibility !== 'visible') button.style.visibility = 'visible';
                }
                if (panel) {
                  if (panel.style.getPropertyValue('--workshop-table-x') !== anchor.x + 'px') {
                    panel.style.setProperty('--workshop-table-x', anchor.x + 'px');
                  }
                  if (panel.style.getPropertyValue('--workshop-table-y') !== anchor.y + 'px') {
                    panel.style.setProperty('--workshop-table-y', anchor.y + 'px');
                  }
                }
              }
            }
          } else if (isMosqueScene(currentScene)) {
            interiorRenderers.mosque?.renderMosqueStudent(ctx, currentScene, player);
          } else if (currentScene === 'production_center') {
            interiorRenderers.production?.renderProductionHallStudent(ctx, player);
          } else if (currentScene === 'production_press') {
            renderPressClubStudent(ctx, player);

          } else if (isProductionCenterScene(currentScene)) {
            drawCharacter(ctx, player, 'idle');
          } else if (currentScene === 'sultanhani_inner') {
            renderSultanhaniInnerEntities(ctx, player, npc);
          } else if (currentScene === 'sultanhani_square') {
            renderSultanhaniEntities(ctx, player, npc);
          } else if (currentScene === 'observatory_classroom') {
            interiorRenderers.observatory?.renderObservatoryClassroomEntities(ctx, player);
          } else if (currentScene === 'discovery_classroom') {
            interiorRenderers.discovery?.renderDiscoveryClassroomEntities(ctx, player, config.width, config.height);
          } else if (currentScene === 'discovery_pilot') {
            renderPilotApronActors(ctx, player, npc, pilotReducedMotion.current);
          } else if (currentScene === 'discovery_architect') {
            // Parça 1 kendi tek requestAnimationFrame döngüsüyle ArchitectExperienceView içinde çizilir
          } else if (currentScene === 'discovery_agricultural') {
            renderAgriculturalGardenEntities(
              ctx, player, readAgriScene(player, prefersReducedMotionRef.current), agriLayerRef.current,
              careerOverlayScaleX, careerOverlayScaleY, prefersReducedMotionRef.current,
            );
          } else if (currentScene === 'discovery_firefighter') {
            renderFirefighterStationActors(ctx, player, prefersReducedMotionRef.current);
          } else if (currentScene === 'discovery_archaeologist') {
            renderGobeklitepeActors(ctx, player, getGobekliRenderState(), prefersReducedMotionRef.current);
          } else if (currentScene === 'discovery_vet') {
            renderVeterinaryClinicEntities(
              ctx, player, npc, readVetScene(), vetBubbleRef.current, vetCareLayerRef.current,
              careerOverlayScaleX, careerOverlayScaleY, vetReducedMotionRef.current,
            );
          } else if (currentScene === 'discovery_doctor') {
            const animation = readDoctorAnimation();
            renderDoctorRoomEntities(
              ctx, player, animation, doctorToolLayerRef.current, careerOverlayScaleX, careerOverlayScaleY,
            );
            if (doctorBubbleRef.current && animation.displaySpeaker) {
              updateDoctorSpeechAnchor(ctx, doctorBubbleRef.current, player, animation.displaySpeaker, careerOverlayScaleX, careerOverlayScaleY);
            }
          } else if (currentScene === 'discovery_moon') {
            if (!isMoonLandingCompleteRef.current) {
              const elapsed = moonAnimStartTimeRef.current > 0 ? performance.now() - moonAnimStartTimeRef.current : 0;
              const calc = renderDiscoveryMoonEntities(
                ctx,
                elapsed,
                isMoonLandingSkippedRef.current,
                prefersReducedMotionRef.current,
              );
              if (calc.isComplete && !isMoonLandingCompleteRef.current) {
                isMoonLandingCompleteRef.current = true;
                setIsMoonLandingComplete(true);
                setVrState('GO_TO_ROCK');
                if (engineRef.current) {
                  engineRef.current.setPosition(DISCOVERY_VR_CONFIG.astronautLanding.surfacePosition);
                  engineRef.current.stopMoving();
                  engineRef.current.setInputDisabled(false);
                }
              }
            } else {
              renderDiscoveryMoonWalkableScene(
                ctx,
                player,
                vrStateRef.current,
                isCollectingSampleRef.current,
                isSampleTakenRef.current,
              );

              // Ekran dışı yön oku hesaplaması (Kaya veya Araç yönü)
              const mission = DISCOVERY_VR_CONFIG.part3Mission;
              const target = isSampleTakenRef.current ? mission.landerReturn : mission.targetRock;
              const targetName = isSampleTakenRef.current ? 'Araç' : 'Kaya';

              if (containerRef.current) {
                const viewportW = containerRef.current.clientWidth;
                const viewportH = containerRef.current.clientHeight;
                const zoom = engineRef.current ? engineRef.current.zoom : 1;
                const camX = _camera.x;
                const camY = _camera.y;

                const screenTargetX = (target.x - camX) * zoom;
                const screenTargetY = (target.y - camY) * zoom;

                const padX = 65;
                const padY = 85;
                const isOffScreen =
                  screenTargetX < padX ||
                  screenTargetX > viewportW - padX ||
                  screenTargetY < padY ||
                  screenTargetY > viewportH - padY;

                if (isOffScreen && vrStateRef.current !== 'COMPLETE') {
                  const centerX = viewportW / 2;
                  const centerY = viewportH / 2;
                  const angle = Math.atan2(screenTargetY - centerY, screenTargetX - centerX);
                  setOffScreenIndicator({ visible: true, angle, targetName });
                } else {
                  setOffScreenIndicator((prev) => (prev ? null : prev));
                }
              }
            }
          } else if (currentScene === 'classroom') {
            interiorRenderers.classroom?.renderClassroomEntities(
              ctx,
              player,
              config.width,
              config.height,
              completedStagesRef.current,
            );
          } else {
            renderCourtyardEntities(
              ctx,
              player,
              config.width,
              config.height,
              discoveryDoorProgressRef.current,
            );
          }
        },
        onNpcProximityChange: ({ inRange, screenPos, studentScreenPos }) => {
          if (currentScene === 'discovery_vet' || currentScene === 'discovery_pilot' || currentScene === 'discovery_architect' || currentScene === 'discovery_firefighter' || currentScene === 'discovery_archaeologist') return;
          setNpcAnchorPos(screenPos);
          if (studentScreenPos) {
            setStudentAnchorPos(studentScreenPos);
          }

          if (currentScene !== 'sultanhani_square') return;
          if (!inRange) return;

          const activeController = encounterAbortRef.current;
          if (!activeController || activeController.signal.aborted) return;

          const facingState = dispatchFlowEvent({ type: 'ENTER_PROXIMITY' });
          if (!facingState) return;
          engineRef.current?.startEncounterFacing();

          const anchors = engineRef.current?.getEntityScreenPositions();
          if (anchors?.npc) setNpcAnchorPos(anchors.npc);
          if (anchors?.student) setStudentAnchorPos(anchors.student);

          void (async () => {
            const ok = await waitAbortable(SULTANHANI_TIMINGS.facingPauseMs, activeController.signal);
            if (!ok || activeController.signal.aborted) return;
            const choiceState = dispatchFlowEvent({ type: 'FACING_COMPLETE' });
            if (!choiceState) return;
            openExchangeChoice(choiceState.exchangeIndex);
          })();
        },
        onRenderForeground: (ctx) => {
          if (isMosqueScene(currentScene)) {
            interiorRenderers.mosque?.positionMosqueActivityControls(
              ctx, currentScene === 'harim' ? mosqueHallAnchors.current : mosqueActivityAnchors.current,
              careerOverlayScaleX, careerOverlayScaleY,
            );
          }
          if (currentScene === 'cami_avlusu') {
            const session = readMosqueActivity();
            if (session?.kind === 'fountain' || nearbyMosqueActivity === 'fountain') {
              const now = performance.now();
              const fountain = session?.kind === 'fountain' ? session : readStoppedMosqueFountain();
              interiorRenderers.mosque?.renderMosqueFountain(
                ctx, now - (fountain?.startedAt ?? mosquePreviewStartedAt),
                fountain?.stoppedAt === undefined, now - (fountain?.stoppedAt ?? now), mosqueMotion?.matches ?? false,
              );
            }
          } else if (currentScene === 'classroom') {
            interiorRenderers.classroom?.renderClassroomForeground(ctx, config.width, config.height);
          } else if (currentScene === 'courtyard') {
            renderCourtyardForeground(ctx, config.width, config.height);
            const hint = courtyardDoorHintRef.current;
            if (hint && courtyardDoor?.walkTarget) {
              const transform = ctx.getTransform();
              const toScreen = (point: { x: number; y: number }) => {
                const p = transform.transformPoint(point);
                return { x: p.x * careerOverlayScaleX, y: p.y * careerOverlayScaleY };
              };
              const door = toScreen(courtyardDoor.walkTarget);
              const studentPos = engineRef.current?.player;
              let student = null;
              if (studentPos) {
                const world = studentWorldBox(studentPos.x, studentPos.y);
                const topLeft = toScreen({ x: world.left, y: world.top });
                const bottomRight = toScreen({ x: world.right, y: world.bottom });
                student = { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y };
              }
              // Balon öğrencinin üstüne binmesin: öğrenci yarım görünüyordu (Keşif Merkezi kapısı, akıllı tahta).
              const { x, y } = placeCourtyardDoorHint({
                viewportWidth: canvas.width * careerOverlayScaleX,
                viewportHeight: canvas.height * careerOverlayScaleY,
                door,
                student,
                hint: { width: hint.offsetWidth, height: hint.offsetHeight },
              });
              if (hint.style.left !== `${x}px`) hint.style.left = `${x}px`;
              if (hint.style.top !== `${y}px`) hint.style.top = `${y}px`;
            }
          }
        },
        onCustomRender: (ctx) => {
          if (liftRoom) {
            renderLiftRoomBackground(ctx, liftRoom, nearbyLiftTable);
          } else if (currentScene === 'production_press') {
            renderPressClubBackground(ctx);
          } else if (isMosqueScene(currentScene)) {
            interiorRenderers.mosque?.renderMosqueBackground(ctx, currentScene);
          } else if (currentScene === 'production_center') {
            interiorRenderers.production?.renderProductionCenterBackground(ctx, currentScene);
          } else if (currentScene === 'sultanhani_inner') {
            renderSultanhaniInnerBackground(ctx);
          } else if (currentScene === 'sultanhani_square') {
            renderSultanhaniBackground(ctx);
          } else if (currentScene === 'observatory_classroom') {
            interiorRenderers.observatory?.renderObservatoryClassroomLayeredBackground(ctx, config.width, config.height);
          } else if (currentScene === 'discovery_classroom') {
            interiorRenderers.discovery?.renderDiscoveryClassroomBackground(ctx, config.width, config.height);
          } else if (currentScene === 'discovery_pilot') {
            renderPilotApron(ctx);
          } else if (currentScene === 'discovery_architect') {
            ctx.fillStyle = '#a9d7f0';
            ctx.fillRect(0, 0, config.width, config.height);
          } else if (currentScene === 'discovery_agricultural') {
            renderAgriculturalGardenBackground(ctx, config.interactiveZones, prefersReducedMotionRef.current);
          } else if (currentScene === 'discovery_firefighter') {
            renderFirefighterStationBackground(ctx);
          } else if (currentScene === 'discovery_archaeologist') {
            renderGobeklitepeBackground(ctx, getGobekliRenderState(), prefersReducedMotionRef.current);
          } else if (currentScene === 'discovery_vet') {
            renderVeterinaryClinicBackground(ctx);
          } else if (currentScene === 'discovery_doctor') {
            renderDoctorRoomBackground(ctx);
          } else if (currentScene === 'discovery_moon') {
            renderDiscoveryMoonBackground(ctx, config.width, config.height);
          } else if (currentScene === 'classroom') {
            interiorRenderers.classroom?.renderClassroomBackground(
              ctx,
              config.width,
              config.height,
              smartBoardVisualStateRef.current.active,
              smartBoardVisualStateRef.current.poweringOn,
              selectedGradeRef.current,
              completedStagesRef.current,
            );
          } else {
            renderCourtyardBackground(
              ctx,
              config.width,
              config.height,
              discoveryDoorProgressRef.current,
            );
          }
        },
      },
      spawnPos,
    );

    engine.player.characterId = characterIdRef.current;
    if (isMosqueScene(currentScene)) {
      engine.player.direction = mosqueArrivalRef.current.direction;
      engine.player.speed = 118;
    }
    if (isProductionCenterScene(currentScene)) {
      engine.player.direction = productionArrivalRef.current.direction;
    }
    if (liftRoom && roomLiftRef.current.phase !== 'standing') {
      engine.setInputDisabled(true);
    }
    if (currentScene === 'production_press') {
      pressStairs = connectPressClubStairs(engine, config.interactiveZones, () => {
        if (campusRef.current?.isProfileModalOpen) return;
        engine.setInputDisabled(true);
        setPressScreenOpen(true);
      });
    }
    if (currentScene === 'discovery_archaeologist') {
      engine.player.speed = 210;
      if (gobekliPhaseRef.current !== 'WALK_TO_FOX' && gobekliPhaseRef.current !== 'WALK_TO_TABLE') {
        engine.setInputDisabled(true);
      }
    }
    engine.start();
    if (
      (currentScene === 'courtyard' && spawnPos === COURTYARD_GATE_ARRIVAL) ||
      currentScene === 'discovery_classroom' ||
      currentScene === 'discovery_doctor' ||
      currentScene === 'discovery_vet' ||
      currentScene === 'discovery_pilot' ||
      currentScene === 'discovery_architect' ||
      currentScene === 'discovery_firefighter' ||
      currentScene === 'discovery_agricultural' ||
      currentScene === 'observatory_classroom' ||
      (currentScene === 'sultanhani_square' && sultanhaniSquareEntryRef.current !== 'courtyard-exit') ||
      currentScene === 'sultanhani_inner'
    ) {
      engine.player.direction = 'up';
    }
    engineRef.current = engine;
    if (typeof window !== 'undefined') {
      (window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }).__WALKABLE_ENGINE__ = engine;
    }

    if (currentScene === 'sultanhani_square') {
      const controllerForScene = encounterAbortRef.current;
      queueMicrotask(() => {
        if (controllerForScene && !controllerForScene.signal.aborted) {
          const ready = dispatchFlowEvent({ type: 'SCENE_READY' });
          if (ready && sultanhaniSquareEntryRef.current === 'smart-board') engine.startEncounterApproach();
        }
      });
    } else if (currentScene === 'sultanhani_inner' && !innerDialogueCompletedRef.current) {
      const controllerForScene = encounterAbortRef.current;
      const finishInnerWalk = () => {
        if (innerWalkWatchdogTimerRef.current !== null) {
          clearTimeout(innerWalkWatchdogTimerRef.current);
          innerWalkWatchdogTimerRef.current = null;
        }
        if (!controllerForScene || controllerForScene.signal.aborted) return;
        const facing = dispatchInnerFlowEvent({ type: 'INNER_WALK_COMPLETE' });
        if (!facing) return;
        engine.startEncounterFacing();

        const anchors = engine.getEntityScreenPositions();
        if (anchors?.npc) setNpcAnchorPos(anchors.npc);
        if (anchors?.student) setStudentAnchorPos(anchors.student);

        void (async () => {
          const ok = await waitAbortable(SULTANHANI_TIMINGS.facingPauseMs, controllerForScene.signal);
          if (!ok || controllerForScene.signal.aborted) return;
          const choiceState = dispatchInnerFlowEvent({ type: 'FACING_COMPLETE' });
          if (!choiceState) return;
          openExchangeChoice(choiceState.exchangeIndex);
        })();
      };

      engine.startWalkTogether(
        SULTANHANI_INNER.innerWalkTargets.player,
        SULTANHANI_INNER.innerWalkTargets.tourist,
        finishInnerWalk,
      );

      innerWalkWatchdogTimerRef.current = setTimeout(() => {
        innerWalkWatchdogTimerRef.current = null;
        if (innerFlowStateRef.current.stepPhase === 'WALK_IN') {
          engine.setPosition(SULTANHANI_INNER.innerWalkTargets.player);
          if (engine.npc) {
            engine.npc.x = SULTANHANI_INNER.innerWalkTargets.tourist.x;
            engine.npc.y = SULTANHANI_INNER.innerWalkTargets.tourist.y;
          }
          finishInnerWalk();
        }
      }, SULTANHANI_TIMINGS.innerWalkWatchdogMs);
    }

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0 && engineRef.current) {
            engineRef.current.updateDimensions(Math.round(width), Math.round(height));
          }
        }
      });
      ro.observe(cameraViewport);
    }

    window.addEventListener('resize', updateCanvasSize);
    document.addEventListener('fullscreenchange', updateCanvasSize);
    document.addEventListener('webkitfullscreenchange', updateCanvasSize);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateCanvasSize);
      document.removeEventListener('fullscreenchange', updateCanvasSize);
      document.removeEventListener('webkitfullscreenchange', updateCanvasSize);
      cancelAllEncounterAsync();
      setActiveBubble(null);
      setChoicePrompt(null);
      setNpcAnchorPos(null);
      setStudentAnchorPos(null);
      if (typeof window !== 'undefined') {
        delete (window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }).__WALKABLE_ENGINE__;
      }
      if (currentScene === 'discovery_pilot' && pilotBoardTimer.current !== null) {
        window.clearTimeout(pilotBoardTimer.current);
        pilotBoardTimer.current = null;
      }
      if (liftRoom?.tableAction === 'activities') {
        workshopOpenRef.current = false;
        setWorkshopOpen(false);
      }
      window.clearTimeout(doorPreloadTimer);
      doorPreloadVersion++;
      if (currentScene === 'courtyard') {
        courtyardEntry.current?.indicator.cancel();
        courtyardEntry.current = null;
        courtyardActiveDoor.current = undefined;
        setDoorFeedback(null);
      }
      if (pressStairs) {
        pressStairs.dispose();
        setPressSpaceZone(null);
      }
      engine.destroy();
      lavender?.dispose();
      engineRef.current = null;
    };
  }, [
    cancelAllEncounterAsync,
    clearDiscoveryDoorTimers,
    currentScene,
    dispatchFlowEvent,
    dispatchInnerFlowEvent,
    getSceneConfig,
    handleDoctorPickup,
    getGobekliRenderState,
    getStudentVoiceMeta,
    liftRoom,
    openExchangeChoice,
    moveDoctorTip,
    readDoctorAnimation,
    readMosqueActivity,
    readStoppedMosqueFountain,
    observeMosqueTap,
    updateMosqueActivityPosition,
    readVetScene,
    readAgriScene,
    resetEncounterState,
  ]);

  // Sınıf seviyesi veya tamamlanan aşamalar değiştiğinde sınıf etkileşim bölgelerini güncelle
  useEffect(() => {
    if (engineRef.current && currentScene === 'classroom') {
      const config = getSceneConfig('classroom');
      engineRef.current.updateInteractiveZones(config.interactiveZones);
    }
  }, [currentScene, getSceneConfig, selectedGrade, completedStages, laterStageStarted]);

  useEffect(() => {
    if (currentScene === 'discovery_classroom') {
      engineRef.current?.updateInteractiveZones(getSceneConfig('discovery_classroom').interactiveZones);
    }
  }, [activeCareerSlot, currentScene, getSceneConfig]);

  useEffect(() => {
    if (currentScene === 'discovery_doctor') {
      engineRef.current?.updateInteractiveZones(getSceneConfig('discovery_doctor').interactiveZones);
    }
  }, [currentScene, doctorVisit.stage, getSceneConfig]);

  useEffect(() => {
    agriStateRef.current = agriVisit.state;
    if (currentScene === 'discovery_agricultural') {
      engineRef.current?.updateInteractiveZones(getSceneConfig('discovery_agricultural').interactiveZones);
    }
  }, [agriVisit.state, currentScene, getSceneConfig]);

  useEffect(() => {
    if (currentScene === 'discovery_agricultural') {
      engineRef.current?.setInputDisabled(isTeleporting || Boolean(campus?.isProfileModalOpen));
    }
  }, [campus?.isProfileModalOpen, currentScene, isTeleporting]);

  useEffect(() => {
    if (currentScene === 'discovery_doctor' || currentScene === 'discovery_vet') {
      const activityOpen = currentScene === 'discovery_doctor' ? doctorVisit.isDialogOpen : isVetVisitLocked;
      const locked = activityOpen || isTeleporting || Boolean(campus?.isProfileModalOpen);
      engineRef.current?.setInputDisabled(locked);
      if (currentScene === 'discovery_vet') engineRef.current?.setNpcTalking(locked);
    }
  }, [campus?.isProfileModalOpen, currentScene, doctorVisit.isDialogOpen, isTeleporting, isVetVisitLocked]);

  useEffect(() => {
    if (currentScene !== 'discovery_pilot') return;
    if (pilotSeated) {
      engineRef.current?.setInputDisabled(true);
      engineRef.current?.pause();
    } else if (!isTeleporting && !campus?.isProfileModalOpen) {
      handlePilotBoard();
    }
  }, [campus?.isProfileModalOpen, currentScene, getSceneConfig, handlePilotBoard, isTeleporting, pilotSeated]);

  // Mimar Parça 1: yalnızca tek rAF döngüsü çalışsın diye arka plan yürüyüş motorunu duraklat
  useEffect(() => {
    if (currentScene !== 'discovery_architect') return;
    engineRef.current?.setInputDisabled(true);
    engineRef.current?.pause();
  }, [currentScene]);

  // Arkeolog (Göbeklitepe): yürüyüş kilidi, duraklar ve sahne içi kazı kamera yakınlaşması
  useEffect(() => {
    if (currentScene !== 'discovery_archaeologist') return;
    const engine = engineRef.current;
    if (!engine) return;
    const locked = !gobekliDiscovery.isWalkAllowed || isTeleporting || Boolean(campus?.isProfileModalOpen);
    engine.setInputDisabled(locked);
    if (locked) {
      engine.updateInteractiveZones([]);
    } else {
      const cfg = getSceneConfig('discovery_archaeologist');
      engine.updateInteractiveZones(cfg.interactiveZones);
    }
    if (gobekliDiscovery.phase === 'EXCAVATING') {
      const { x, y, zoomMultiplier, durationMs } = GOBEKLI_EXCAVATION_CONFIG.cameraFocus;
      engine.setCameraFocus({ x, y, zoomMultiplier }, durationMs);
    } else if (gobekliDiscovery.phase === 'RECORD_FIND' || gobekliDiscovery.phase === 'INTRO') {
      engine.setCameraFocus(null, GOBEKLI_EXCAVATION_CONFIG.cameraFocus.durationMs);
    }
  }, [campus?.isProfileModalOpen, currentScene, getSceneConfig, gobekliDiscovery.isWalkAllowed, gobekliDiscovery.phase, isTeleporting]);

  // Mola kartı veya dinlenme ekranı açıkken oyun duraklar; etkinlik/diyalog sürerken kart ertelenir.
  const breakPhase = useBreakPhase();
  useEffect(
    () => registerBreakGuard(() => engineRef.current?.isBusyForBreak() ?? false),
    [],
  );

  // Kesirleri Kodluyorum masası ya da gazete ekranı kampüsü kapladığında arkadaki çizim boşa döner;
  // tahtada akıcılık için bu iki pencere açıkken kampüs motoru da duraklar.
  const isFullScreenPanelOpen =
    (liftRoom?.tableAction === 'activities' && workshopOpen && roomLift.phase === 'raised') ||
    (currentScene === 'production_press' && pressScreenOpen);

  // Modallar açıldığında motoru duraklat
  useEffect(() => {
    if (!engineRef.current) return;
    if (
      courtyardStarting ||
      isGradeModalOpen ||
      isTableModalOpen ||
      isCareerModalOpen ||
      isMissionCompletedModalOpen ||
      activeObservatoryStation !== null ||
      isEarthSunMoonOpen ||
      isFullScreenPanelOpen ||
      breakPhase !== 'idle'
    ) {
      engineRef.current.pause();
    } else {
      engineRef.current.resume();
    }
  }, [
    courtyardStarting,
    isGradeModalOpen,
    isTableModalOpen,
    isCareerModalOpen,
    isMissionCompletedModalOpen,
    activeObservatoryStation,
    isEarthSunMoonOpen,
    isFullScreenPanelOpen,
    breakPhase,
  ]);

  const handleVirtualDirection = (vx: number, vy: number) => {
    if (engineRef.current) {
      engineRef.current.setVirtualDirection(vx, vy);
    }
  };

  const handleTriggerInteraction = () => {
    if (engineRef.current) {
      engineRef.current.triggerActiveInteraction();
    }
  };

  const closePressScreen = () => {
    setPressScreenOpen(false);
    engineRef.current?.setInputDisabled(false);
  };

  // "Masadan Çık": panel kapanır, koltuk iner ve öğrenci masanın önünde ayağa kalkar.
  const leaveWorkshopTable = () => {
    workshopOpenRef.current = false;
    setWorkshopOpen(false);
    const engine = engineRef.current;
    const state = roomLiftRef.current;
    if (!engine || !liftRoom || state.phase === 'standing') return;
    const table = liftRoom.tables.find(({ id }) => id === state.tableId);
    if (!table) return;
    if (roomLiftTimer.current !== null) {
      window.clearTimeout(roomLiftTimer.current);
      roomLiftTimer.current = null;
    }
    const standUp = () => {
      roomLiftUnlockAt.current = performance.now() + ROOM_LIFT_DISMOUNT_LOCK_MS;
      updateRoomLift({ phase: 'standing' });
      engine.player.direction = table.lift.direction;
      engine.setPosition(table.lift.dismount);
      engine.setInputDisabled(false);
    };
    if (state.phase !== 'raised' || reducedMotionQuery().matches) {
      standUp();
      return;
    }
    updateRoomLift({ phase: 'lowering', tableId: state.tableId, startedAt: performance.now() });
    roomLiftTimer.current = window.setTimeout(() => {
      roomLiftTimer.current = null;
      standUp();
    }, table.lift.durationMs);
  };

  const isPressClub = currentScene === 'production_press';
  const isRoomLiftOccupied = Boolean(liftRoom) && roomLift.phase !== 'standing';
  const activeLiftTable = roomLift.phase === 'standing' ? undefined
    : liftRoom?.tables.find(({ id }) => id === roomLift.tableId);
  const liftActionLabel = activeLiftTable?.travel ? activeLiftTable.name : 'Etkinliği Aç';
  const liftActionHint = activeLiftTable?.travel ? `${activeLiftTable.name} için E` : 'Etkinliği açmak için E';
  const isEncounterLocked =
    (isMosqueScene(currentScene) && mosquePanelActivity !== null) ||
    (isPressClub && pressScreenOpen) ||
    isRoomLiftOccupied ||
    (currentScene === 'sultanhani_square' &&
      encounterPhase !== 'ARRIVAL' &&
      encounterPhase !== 'APPROACH' &&
      encounterPhase !== 'DONE') ||
    (currentScene === 'sultanhani_inner' && innerFlowState.stepPhase !== 'DONE') ||
    (currentScene === 'discovery_doctor' && doctorVisit.isDialogOpen) ||
    (currentScene === 'discovery_vet' && isVetVisitLocked) ||
    currentScene === 'discovery_pilot' ||
    currentScene === 'discovery_traffic_officer' ||
    currentScene === 'discovery_scientist' ||
    currentScene === 'discovery_architect' ||
    currentScene === 'discovery_software_engineer' ||
    currentScene === 'discovery_marine_biology' ||
    (currentScene === 'discovery_agricultural' && ['recap', 'question', 'done'].includes(agriVisit.state.step)) ||
    (currentScene === 'discovery_archaeologist' && !gobekliDiscovery.isWalkAllowed);

  const activeBubbleAnchor =
    activeBubble?.speaker === 'student' ? studentAnchorPos : npcAnchorPos;

  const showCourtyardInformation = currentScene === 'cami_avlusu' && !isTeleporting && !campus?.isProfileModalOpen && !mosquePanelActivity && !mosqueActivity;
  return (
    <div
      ref={containerRef}
      data-scene={currentScene}
      data-encounter-phase={encounterPhase}
      data-inner-phase={innerFlowState.stepPhase}
      data-vr-state={vrState}
      className={(isPressClub || isMosqueScene(currentScene) || liftRoom?.fullBleed ? 'fixed inset-0' : 'relative') + ' w-full h-dvh bg-[var(--campus-canvas)] overflow-hidden select-none' +
        (isRoomLiftOccupied
          ? ' [--travel-lift-panel-height:calc(6.5rem_+_env(safe-area-inset-bottom,0px))] [--travel-lift-panel-width:clamp(8rem,22vw,11rem)]'
          : '')}
    >
      <canvas
        ref={canvasRef}
        data-testid="walkable-canvas"
        className={'block cursor-crosshair touch-none ' + (isRoomLiftOccupied
          ? 'w-full h-[calc(100%_-_var(--travel-lift-panel-height))] landscape:h-full landscape:w-[calc(100%_-_var(--travel-lift-panel-width))]' +
            ' [@media(orientation:portrait)_and_(max-height:620px)]:mt-24 [@media(orientation:portrait)_and_(max-height:620px)]:h-[calc(100%_-_var(--travel-lift-panel-height)_-_6rem)]'
          : currentScene === 'discovery_agricultural'
            ? 'w-full h-full portrait:mt-[7.75rem] portrait:h-[40dvh] [@media(orientation:landscape)_and_(max-height:500px)]:w-[calc(100%_-_18rem)]'
            : 'w-full h-full')}
      />

      <Suspense fallback={null}>
      {currentScene === 'discovery_classroom' && (
        <DiscoveryCareerLayer
          activeSlot={activeCareerSlot}
          onSelectSlot={handleSelectCareerSlot}
          layerRef={careerLayerRef}
        />
      )}

      {currentScene === 'observatory_classroom' && (
        <ObservatoryArchitecturalLabels layerRef={observatoryLayerRef} />
      )}

      </Suspense>

      {/* Ekran Üstü Kontroller ve İpuçları */}
      <WalkableControlsOverlay
        mosqueAudio={isMosqueScene(currentScene) ? mosqueAudio : undefined}
        mosqueNarration={isMosqueScene(currentScene) ? mosqueNarration : undefined}
        onOpenCourtyardPanel={showCourtyardInformation ? (panel) => mosqueCourtyardRef.current?.open(panel) : undefined}
        activeZone={activeZone?.id === 'doctor-stethoscope' || activeZone?.id.startsWith('agri-') ||
          (activeZone && mosqueActivity && getMosqueActivity(activeZone.id) === mosqueActivity.kind) ? null : activeZone}
        courtyardDoorHintRef={courtyardDoorHintRef}
        courtyardDoorStatus={currentScene === 'courtyard' && activeZone &&
          courtyardInteriorByZone[activeZone.id] === doorFeedback?.scene ? doorFeedback?.status : undefined}
        spaceZone={isPressClub ? pressSpaceZone : null}
        onTriggerSpace={() => engineRef.current?.triggerActiveInteraction('space')}
        onTriggerInteraction={handleTriggerInteraction}
        onVirtualDirection={handleVirtualDirection}
        onBackToMap={handleBackToMap}
        onExitClassroom={
          currentScene === 'discovery_doctor' ||
          currentScene === 'discovery_vet' ||
          currentScene === 'discovery_pilot' ||
          currentScene === 'discovery_architect' ||
          currentScene === 'discovery_firefighter' ||
          currentScene === 'discovery_traffic_officer' ||
          currentScene === 'discovery_scientist' ||
          currentScene === 'discovery_archaeologist' ||
          currentScene === 'discovery_software_engineer' ||
          currentScene === 'discovery_marine_biology' ||
          currentScene === 'discovery_agricultural'
            ? handleExitClinic
            : currentScene === 'discovery_moon'
              ? handleRemoveGlasses
              : currentScene === 'classroom'
                ? handleExitEnglishClassroom
                : currentScene === 'discovery_classroom'
                  ? handleExitDiscoveryClassroom
                  : currentScene === 'observatory_classroom'
                    ? handleExitObservatoryClassroom
                    : currentScene === 'sultanhani_square' || currentScene === 'sultanhani_inner'
                      ? handleExitSultanhani
                      : currentScene === 'cami_avlusu'
                        ? exitMosqueToCampus
                        : currentScene === 'harim'
                          ? () => enterMosqueScene('cami_avlusu', true)
                          : currentScene === 'production_center'
                        ? handleExitProductionCenter
                        : liftRoom && !isRoomLiftOccupied
                          ? () => handleReturnToProductionHall(liftRoom.scene)
                          : currentScene === 'production_press' && !pressScreenOpen
                            ? () => handleReturnToProductionHall(currentScene)
                            : undefined
        }
        unreachableMessage={liftRoom && (activeZone || isRoomLiftOccupied) ? null : unreachableMessage}
        currentScene={currentScene}
        isEncounterLocked={isEncounterLocked}
        roomLift={activeLiftTable ? {
          phase: roomLift.phase,
          operate: operateRoomLift,
          tableName: activeLiftTable.name,
          raisedAction: { label: liftActionLabel, hint: liftActionHint },
        } : undefined}
      />

      {mosqueMarkerHint === currentScene && !isTeleporting && !mosqueActivity && !mosquePanelActivity && (
        <p role="status" className="pointer-events-none absolute inset-x-3 top-[max(6.5rem,env(safe-area-inset-top))] z-20 mx-auto w-fit max-w-[calc(100%-1.5rem)] rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] px-4 py-2 text-center text-sm font-semibold text-[var(--seljuk-navy)] shadow-sm md:top-20">
          <span className="font-bold text-[var(--seljuk-teal)]">{MOSQUE_TEACHER.speaker}</span>{' '}
          <span>{MOSQUE_TEACHER.welcome[mosqueMarkerHint]}</span>
        </p>
      )}

      {isMosqueScene(currentScene) && !isTeleporting && mosqueNarration.status && (
        <>
          {/* Karşılama başka yerde yazılı değilse okunurken altyazı olarak görünür. */}
          {/* Bir durak paneli açılınca karşılama balonu kapanır; büyük yazıda panelin altında kalıyordu (D-039). */}
          {mosqueNarration.status.owner === 'welcome' && mosqueMarkerHint !== currentScene && !mosqueActivity && !mosquePanelActivity && (
            <p role="status" className="pointer-events-none absolute inset-x-3 top-[max(6.5rem,env(safe-area-inset-top))] z-20 mx-auto w-fit max-w-[calc(100%-1.5rem)] rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] px-4 py-2 text-center text-sm font-semibold text-[var(--seljuk-navy)] shadow-sm md:top-20">
              <span className="font-bold text-[var(--seljuk-teal)]">{MOSQUE_TEACHER.speaker}</span>{' '}
              <span>{mosqueNarration.status.sentence}</span>
            </p>
          )}
          {/* Kayıtlı sesin kaynağı (ElevenLabs ücretsiz planı). */}
          <p className="pointer-events-none fixed bottom-[max(2px,env(safe-area-inset-bottom))] left-2 z-20 m-0 rounded-md bg-white/85 px-1.5 py-px text-[0.7rem] text-[#12303b]">
            {RECORDED_VOICE_CREDIT}
          </p>
        </>
      )}

      {showCourtyardInformation && (
        <MosqueCourtyardInformation ref={mosqueCourtyardRef} narration={mosqueNarration} setInputLocked={lockMosqueCourtyardInput} />
      )}

      {isMosqueScene(currentScene) && mosquePanelActivity && !isTeleporting && (
        <Suspense fallback={null}>
        <MosqueStopActivities
          activity={mosquePanelActivity} onLeave={closeMosquePanelActivity} onVisual={updateMosqueHallVisual}
          tileCompleted={mosqueTileCompleted} onTileComplete={completeMosqueTile}
          onComplete={settleMosquePanelStop}
          audio={mosqueAudio}
          narration={mosqueNarration}
          anchors={mosqueHallAnchors}
        />
        </Suspense>
      )}

      {currentScene === 'cami_avlusu' && !isTeleporting && !campus?.isProfileModalOpen && (mosqueActivity || mosqueFountainPreview) && (
        <MosqueCourtyardActivities
          session={mosqueActivity} fountainPreview={mosqueFountainPreview} anchors={mosqueActivityAnchors} onClose={closeMosqueActivity}
          onThresholdChoice={finishMosqueThreshold} onCloseTap={closeMosqueTap}
          onReplay={replayMosqueFountain} onCount={countMosqueColumn}
          narration={mosqueNarration}
        />
      )}

      {liftRoom && roomLift.phase === 'raised' && (
        <button
          ref={liftTableActionRef}
          type="button"
          style={{ visibility: 'hidden' }}
          aria-keyshortcuts="E"
          aria-label={liftActionLabel}
          onClick={() => operateRoomLift('interact')}
          className="absolute top-0 left-0 z-20 flex min-h-[48px] -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[var(--seljuk-teal)] bg-[var(--campus-surface)] px-3 py-2 text-sm font-bold text-[var(--seljuk-navy)] shadow-lg hover:bg-[var(--seljuk-teal-soft)]"
        >
          <kbd className="rounded bg-[var(--seljuk-teal)] px-1.5 py-0.5 text-white phone:hidden">E</kbd>
          {liftActionLabel}
        </button>
      )}

      <Suspense fallback={null}>
      {liftRoom?.tableAction === 'activities' && workshopOpen && roomLift.phase === 'raised' && (
        <WorkshopTablePanel panelRef={workshopPanelRef} onLeave={leaveWorkshopTable} />
      )}

      {isPressClub && pressScreenOpen && <PressReaderPanel onClose={closePressScreen} />}

      {currentScene === 'discovery_architect' && (
        <ArchitectExperienceView
          key={`architect-session-${architectSessionKey}`}
          characterId={characterId ?? campus?.activeProfile?.characterId}
          grade={selectedGrade ?? campus?.activeProfile?.selectedGrade ?? 3}
          speechEnabled={campus?.state.speechEnabled ?? true}
          suspended={isTeleporting || Boolean(campus?.isProfileModalOpen)}
          onExit={handleExitClinic}
        />
      )}

      {currentScene === 'discovery_pilot' && (pilotSeated ? (
        <PilotCockpit
          key={(pilotVisit.state.profileId ?? 'guest') + ':' + pilotVisit.state.grade}
          milestone={pilotVisit.state.milestone}
          grade={pilotVisit.state.grade}
          characterId={characterId ?? campus?.activeProfile?.characterId}
          speechEnabled={doctorSpeechEnabled}
          suspended={isTeleporting || Boolean(campus?.isProfileModalOpen)}
          onMilestone={pilotVisit.saveCheckpoint}
          onExit={handleExitClinic}
        />
      ) : (
        <PilotApronOverlay />
      ))}

      {currentScene === 'discovery_firefighter' && <FirefighterVisitOverlay visit={firefighterVisit} />}

      {careerExitConfirmOpen && (
        <CareerExitConfirm
          onStay={() => setCareerExitConfirmScene(null)}
          onLeave={() => {
            setCareerExitConfirmScene(null);
            if (currentScene === 'discovery_moon') handleRemoveGlasses();
            else handleExitClinic();
          }}
        />
      )}

      {currentScene === 'discovery_archaeologist' && (
        <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center text-white">{GOBEKLI_SCENE.loadingLabel}</p>}>
          <GobeklitepeOverlay
            discovery={gobekliDiscovery}
            clientToWorld={clientToGobekliWorld}
            getBrushRadiusWorld={getGobekliBrushRadiusWorld}
            onReplay={handleReplayGobeklitepe}
            onReturnCampus={handleExitClinic}
          />
        </Suspense>
      )}

      {currentScene === 'discovery_traffic_officer' && (
        <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center">{TRAFFIC_OFFICER.loading}</p>}>
          <TrafficOfficerExperience
            characterId={characterId ?? campus?.activeProfile?.characterId}
            speechEnabled={doctorSpeechEnabled}
            suspended={isTeleporting || Boolean(campus?.isProfileModalOpen)}
            onExit={handleExitClinic}
          />
        </Suspense>
      )}

      {currentScene === 'discovery_scientist' && (
        <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center">{SCIENCE_EXPERIMENT.loading}</p>}>
          <ScienceExperimentView
            speechEnabled={doctorSpeechEnabled}
            suspended={isTeleporting || Boolean(campus?.isProfileModalOpen)}
          />
        </Suspense>
      )}

      {currentScene === 'discovery_software_engineer' && (
        <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center">{SOFTWARE_ENGINEER_TEXT.loadingLabel}</p>}>
          <SoftwareEngineerExperience
            key={`software-engineer-session-${softwareEngineerSessionKey}`}
            speechEnabled={doctorSpeechEnabled}
            suspended={isTeleporting || Boolean(campus?.isProfileModalOpen)}
            onExit={handleExitClinic}
          />
        </Suspense>
      )}

      {currentScene === 'discovery_marine_biology' && (
        <Suspense fallback={<p role="status" className="absolute inset-0 grid place-items-center">{MARINE_BIOLOGIST_TEXT.loadingLabel}</p>}>
          <MarineBiologistExperience
            key={`marine-biologist-session-${marineBiologistSessionKey}`}
            characterId={characterId ?? campus?.activeProfile?.characterId}
            speechEnabled={doctorSpeechEnabled}
            suspended={isTeleporting || Boolean(campus?.isProfileModalOpen)}
            onExit={handleExitClinic}
          />
        </Suspense>
      )}

      {currentScene === 'discovery_agricultural' && !isTeleporting && !campus?.isProfileModalOpen && (
        <AgriculturalGardenOverlay
          visit={agriVisit}
          layerRef={agriLayerRef}
          activeZone={activeZone}
          onInteract={handleTriggerInteraction}
          onRetry={() => {
            engineRef.current?.setPosition(agriculturalSceneBase.playerSpawn);
            resetAgriVisit();
          }}
          onExit={handleExitClinic}
        />
      )}

      {currentScene === 'discovery_vet' && (
        <VeterinaryClinicOverlay
          visit={vetVisit}
          bubbleRef={vetBubbleRef}
          layerRef={vetCareLayerRef}
          reachItem={reachVetItem}
          showInstruction={!activeZone}
          onExit={handleExitClinic}
        />
      )}

      {currentScene === 'discovery_doctor' && (
        <DoctorVisitOverlay
          visit={doctorVisit}
          bubbleRef={doctorBubbleRef}
          layerRef={doctorToolLayerRef}
          canReach={canUseDoctorStethoscope}
          onPickUp={handleDoctorPickup}
          onWalkToPatient={walkToDoctorPatient}
          showInstruction={!activeZone || activeZone.id === 'doctor-stethoscope'}
          onExit={handleExitClinic}
          playerCharacterId={characterId ?? campus?.activeProfile?.characterId}
        />
      )}

      {/* Yerden Göklere Gözlemevi İstasyon Bilgi Kartı */}
      {currentScene === 'observatory_classroom' && (
        <>
          {activeObservatoryStation?.id === SAMANYOLU_STATION_ID ? (
            <SamanyoluActivityDialog onClose={closeObservatoryStation} />
          ) : activeObservatoryStation?.id === SKY_PAINTER_STATION_ID ? (
            <SkyPainterModal onClose={closeObservatoryStation} />
          ) : activeObservatoryStation?.id === SOLAR_SYSTEM_STATION_ID ? (
            <SolarSystemActivityDialog onClose={closeObservatoryStation} />
          ) : activeObservatoryStation?.id === TELESCOPE_STATION_ID ? (
            <TelescopeView
              onClose={closeObservatoryStation}
              speechEnabled={campus?.state.speechEnabled ?? true}
            />
          ) : (
            <ObservatoryStationCard station={activeObservatoryStation} onClose={closeObservatoryStation} />
          )}
          {isEarthSunMoonOpen && <EarthSunMoonModal
            isOpen={isEarthSunMoonOpen}
            onClose={() => setIsEarthSunMoonOpen(false)}
          />}
        </>
      )}

      {/* Sultanhanı Dış Meydan ve İç Mekân Konuşma Balonu ve Seçenek Paneli */}
      {(currentScene === 'sultanhani_square' || currentScene === 'sultanhani_inner') && (
        <NpcSpeechBubble
          activeBubble={activeBubble}
          anchorPos={activeBubbleAnchor}
          choicePrompt={choicePrompt}
          isSpeaking={isSpeakingLine}
          onSelectOption={handleSelectOption}
          onPreviewOption={handlePreviewOption}
        />
      )}

      {/* Işınlanma Geçiş Efekti (Portal Teleport Animation) */}
      {(isTeleporting || courtyardStarting) && (
        <div
          data-testid={isTeleporting ? 'teleport-overlay' : undefined}
          role={courtyardStarting && courtyardWaitVisible ? 'status' : undefined}
          className={'absolute inset-0 z-50 flex flex-col items-center justify-center ' + (courtyardStarting
            ? 'bg-[var(--seljuk-navy)]'
            : 'bg-[var(--seljuk-navy)]/80 backdrop-blur-md animate-fade-in transition-all duration-300 pointer-events-none')}
        >
          {(!courtyardStarting || courtyardWaitVisible) && (
            <div className="relative flex flex-col items-center gap-4 text-center px-6 py-8 rounded-2xl bg-[var(--campus-surface)]/95 border border-[var(--campus-border)] shadow-2xl max-w-sm mx-4">
              <div className="w-16 h-16 rounded-full bg-[var(--seljuk-teal)]/15 border-2 border-[var(--seljuk-teal)] flex items-center justify-center animate-spin motion-reduce:animate-none">
                <Sparkles className="w-8 h-8 text-[var(--seljuk-teal)]" />
              </div>
              <p className="text-sm font-bold text-[var(--seljuk-navy)]">
                {courtyardStarting ? 'Hazırlanıyor…' : teleportMessage}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Sınıf Seçim Panosu Modal Penceresi */}
      {currentScene === 'classroom' && <GradeBoardModal
        isOpen={isGradeModalOpen}
        onClose={() => setIsGradeModalOpen(false)}
        selectedGrade={selectedGrade}
        onSelectGrade={(grade) => {
          campus?.setGrade(grade);
        }}
      />}

      {/* Dört Öğrenme Masası İstasyon Modalı */}
      {activeTableStage && (
        <TableStationModal
          isOpen={isTableModalOpen}
          stage={activeTableStage}
          enableGrade3StageTwo
          enableGrade3StageThree
          enableGrade3StageFour
          enableGrade3StageFive={currentScene === 'classroom'}
          missionId="kapilarin-anlattigi-hikaye"
          onClose={() => setIsTableModalOpen(false)}
          onAdvanceToStage={(nextStage) => {
            setActiveTableStage(nextStage);
          }}
        />
      )}

      {/* Meslek Seçim Modalı */}
      {currentScene === 'discovery_classroom' && <DiscoveryCareerModal
        isOpen={isCareerModalOpen}
        career={CAREER_LIST[activeCareerSlot]}
        onStartCareer={handleSelectCareer}
        onClose={closeCareerGallery}
      />}
      </Suspense>

      {/* İniş Animasyonunu Atla ("Geç") Düğmesi */}
      {currentScene === 'discovery_moon' && !isMoonLandingComplete && (
        <div className="absolute top-16 right-4 sm:top-20 sm:right-6 z-30 pointer-events-auto animate-fade-in">
          <button
            type="button"
            onClick={handleSkipLandingAnimation}
            className="min-h-[48px] min-w-[48px] px-4 py-2 rounded-xl bg-stone-900/90 hover:bg-stone-800 text-amber-200 hover:text-amber-100 border-2 border-amber-500/50 hover:border-amber-400 shadow-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer backdrop-blur-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label="Geç. İniş animasyonunu atla"
          >
            <span>Geç</span>
            <span aria-hidden="true">⏭</span>
          </button>
        </div>
      )}

      {/* Parça 3 — Ay Görevi Üst Yönerge Satırı */}
      {currentScene === 'discovery_moon' && isMoonLandingComplete && (
        <aside
          role="region"
          aria-label="Ay görevi yönergesi"
          className="absolute top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none max-w-[90vw] sm:max-w-md animate-fade-in"
        >
          <div className="flex items-center gap-2.5 px-4 py-2 sm:px-5 sm:py-2.5 rounded-2xl bg-stone-950/90 border border-amber-500/60 shadow-2xl text-center backdrop-blur-md">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
            <p className="text-xs sm:text-sm font-semibold text-amber-100 tracking-wide">
              {vrState === 'GO_TO_ROCK' && DISCOVERY_VR_CONFIG.part3Mission.instructions.goToRock}
              {vrState === 'SAMPLE_TAKEN' && DISCOVERY_VR_CONFIG.part3Mission.instructions.sampleTaken}
              {vrState === 'COMPLETE' && DISCOVERY_VR_CONFIG.part3Mission.instructions.complete}
            </p>
          </div>
        </aside>
      )}

      {/* Parça 3 — Ekran Dışı Hedefe Yönlendiren Ok Göstergesi */}
      {currentScene === 'discovery_moon' && isMoonLandingComplete && offScreenIndicator && (
        <div
          role="status"
          aria-label={`${offScreenIndicator.targetName} yönü`}
          className="fixed pointer-events-none z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-900/95 border-2 border-amber-400 shadow-2xl text-amber-200 text-xs font-bold backdrop-blur-xs animate-pulse transition-all duration-150"
          style={{
            left: `calc(50% + ${Math.cos(offScreenIndicator.angle) * 42}vw)`,
            top: `calc(50% + ${Math.sin(offScreenIndicator.angle) * 38}vh)`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <span
            className="inline-block text-base leading-none text-cyan-300 transition-transform duration-150"
            style={{ transform: `rotate(${offScreenIndicator.angle}rad)` }}
          >
            ➔
          </span>
          <span>{offScreenIndicator.targetName}</span>
        </div>
      )}

      {/* Parça 3 — Örnek Almadan Araca Yaklaşınca Kısa İpucu */}
      {landerEarlyHint && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-28 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-bounce"
        >
          <div className="px-5 py-2.5 rounded-xl bg-amber-500 text-stone-950 font-bold text-xs sm:text-sm shadow-2xl border-2 border-amber-300">
            {landerEarlyHint}
          </div>
        </div>
      )}

      {/* Parça 3 — Ay Görevi Tamamlandı Kutlama Modalı */}
      {isMissionCompletedModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mission-complete-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
        >
          <div className="relative w-full max-w-md bg-stone-900 border-2 border-amber-500 rounded-3xl p-6 sm:p-8 shadow-2xl text-stone-100 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-3xl mb-4 animate-bounce">
              🌕
            </div>
            <h2 id="mission-complete-title" className="text-xl sm:text-2xl font-bold text-amber-200 mb-2">
              Ay Görevi Tamamlandı
            </h2>
            <p className="text-sm text-stone-300 leading-relaxed mb-6">
              {DISCOVERY_VR_CONFIG.part3Mission.instructions.complete}
            </p>
            <button
              type="button"
              onClick={handleRemoveGlasses}
              className="min-h-[48px] px-8 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm sm:text-base border-2 border-amber-300 shadow-xl inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-300"
            >
              <DoorOpen className="w-5 h-5 text-stone-950" />
              <span>Sınıfa Dön</span>
              <kbd className="hidden sm:inline-block pointer-coarse:hidden! px-1.5 py-0.5 text-[length:calc(10px*var(--a11y-text-scale,1))] rounded bg-amber-600/30 border border-amber-700/50 text-stone-900 font-mono">
                Esc
              </kbd>
            </button>
          </div>
        </div>
      )}

      {/* Ay Sahnesinde Ekrandaki "Sınıfa Dön" Düğmesi */}
      {currentScene === 'discovery_moon' && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <button
            type="button"
            onClick={handleRemoveGlasses}
            className="min-h-[48px] px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold border-2 border-amber-300 shadow-2xl text-sm flex items-center gap-2 cursor-pointer transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-amber-300"
          >
            <DoorOpen className="w-5 h-5 text-stone-950" aria-hidden="true" />
            <span>Sınıfa Dön</span>
            <kbd className="hidden sm:inline-block pointer-coarse:hidden! px-1.5 py-0.5 text-[length:calc(10px*var(--a11y-text-scale,1))] rounded bg-amber-600/30 border border-amber-700/50 text-stone-900 font-mono">
              Esc
            </kbd>
          </button>
        </div>
      )}
    </div>
  );
}
