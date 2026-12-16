import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CABIN_DESK_LAYOUT,
  getMarineArea,
  getMarineCreature,
  MARINE_BIOLOGIST_TEXT,
  MARINE_CAMERA_CONFIG,
  type MarineAreaId,
  type MarineCreatureId,
} from '@/src/data/marineBiologistContent';
import { marineSpeechSegment } from '@/src/data/marineBiologistVoice';
import { speakSegments, stopSpeaking } from '@/src/services/speech';
import { createMarineAudioController, type MarineAudioController } from './engine/marineAudio';
import {
  createInitialCamera,
  evaluateIdentificationChoice,
  evaluateMapZoneChoice,
  evaluatePhotoCapture,
  findHintTarget,
  hasAllAreasRecorded,
  isDuplicateObservation,
  panCamera,
  resolveDuplicatePhoto,
  stepCameraZoom,
  toggleCameraZoom,
  type CameraState,
  type SavedObservation,
} from './engine/marineBiologistLogic';
import { reducedMotionQuery } from '@/src/services/accessibilityRuntime';

export type MarineVisitPhase =
  | 'cabin'
  | 'opening'
  | 'explore'
  | 'identify'
  | 'identify_matched'
  | 'place'
  | 'duplicate'
  | 'map';

export interface PendingCapture {
  creatureId: MarineCreatureId;
  areaId: MarineAreaId;
  photoDataUrl: string;
}

export interface UseMarineBiologistVisitOptions {
  speechEnabled: boolean;
  suspended?: boolean;
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return reducedMotionQuery().matches;
}

export function useMarineBiologistVisit({
  speechEnabled,
  suspended = false,
}: UseMarineBiologistVisitOptions) {
  const [phase, setPhase] = useState<MarineVisitPhase>('cabin');
  const [activeAreaId, setActiveAreaId] = useState<MarineAreaId | null>(null);
  const [camera, setCamera] = useState<CameraState>(createInitialCamera);
  const [observations, setObservations] = useState<
    Partial<Record<MarineCreatureId, SavedObservation>>
  >({});
  const [pendingCapture, setPendingCapture] = useState<PendingCapture | null>(null);
  const [mentorLine, setMentorLine] = useState<string>(MARINE_BIOLOGIST_TEXT.openingLines[0]);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>(
    MARINE_BIOLOGIST_TEXT.openingLines[0],
  );
  const [highlightedTrait, setHighlightedTrait] = useState<string | null>(null);
  const [highlightedMapZone, setHighlightedMapZone] = useState<MarineAreaId | null>(null);
  const [hintActive, setHintActive] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [ambientEnabled, setAmbientEnabled] = useState(false);
  const [selectedMapCreatureId, setSelectedMapCreatureId] = useState<MarineCreatureId | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(readReducedMotion);
  const [studentArrivedAtDesk, setStudentArrivedAtDesk] = useState<boolean>(readReducedMotion);

  const audioRef = useRef<MarineAudioController | null>(null);
  const openingSpokenRef = useRef(false);
  const screenOpenedOnceRef = useRef(false);
  const closingShownRef = useRef(false);
  const speechEnabledRef = useRef(speechEnabled);
  const suspendedRef = useRef(suspended);
  const idleTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const walkTimerRef = useRef<number | null>(null);

  useEffect(() => {
    speechEnabledRef.current = speechEnabled;
  }, [speechEnabled]);

  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);

  useEffect(() => {
    const controller = createMarineAudioController();
    audioRef.current = controller;
    return () => {
      controller.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = reducedMotionQuery();
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const clearFlashTimer = useCallback(() => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
  }, []);

  const speakLines = useCallback((lines: readonly string[]) => {
    if (!speechEnabledRef.current || suspendedRef.current || lines.length === 0) return;
    void speakSegments(lines.map(marineSpeechSegment), { maleTurkishOnly: true });
  }, []);

  const sayLine = useCallback(
    (line: string) => {
      setMentorLine(line);
      setLiveAnnouncement(line);
      speakLines([line]);
    },
    [speakLines],
  );

  // Öğrenci kabine girince ekran kontrol masasına yürür (hareketi azaltmada anında masada)
  useEffect(() => {
    if (phase !== 'cabin' || studentArrivedAtDesk || reducedMotion) return;
    walkTimerRef.current = window.setTimeout(() => {
      walkTimerRef.current = null;
      setStudentArrivedAtDesk(true);
    }, CABIN_DESK_LAYOUT.walkDurationMs);
    return () => {
      if (walkTimerRef.current !== null) {
        window.clearTimeout(walkTimerRef.current);
        walkTimerRef.current = null;
      }
    };
  }, [phase, reducedMotion, studentArrivedAtDesk]);

  // Açılış cümlelerini sırayla seslendir; ses kapalıysa metinler görünür kalır
  useEffect(() => {
    if (suspended || !speechEnabled) {
      stopSpeaking();
      return;
    }
    if (!openingSpokenRef.current) {
      openingSpokenRef.current = true;
      const cabinIntroLines = MARINE_BIOLOGIST_TEXT.openingLines.slice(0, 2);
      void speakSegments(
        cabinIntroLines.map(marineSpeechSegment),
        {
          // Kayıt çalmazsa tarayıcı sesine düşülür; deniz biyoloğu erkektir, erkek ses yoksa yazıyla devam edilir.
          maleTurkishOnly: true,
          onSegmentStart: (index) => {
            const line = cabinIntroLines[index];
            if (line) {
              setMentorLine(line);
              setLiveAnnouncement(line);
            }
          },
        },
      );
    }
  }, [speechEnabled, suspended]);

  // Çıkışta tüm sesleri ve zamanlayıcıları durdur
  useEffect(() => {
    return () => {
      // Sahne yeniden kurulursa susturulan açılış cümleleri baştan okunur.
      openingSpokenRef.current = false;
      clearIdleTimer();
      clearFlashTimer();
      if (walkTimerRef.current !== null) {
        window.clearTimeout(walkTimerRef.current);
        walkTimerRef.current = null;
      }
      stopSpeaking();
    };
  }, [clearFlashTimer, clearIdleTimer]);

  // 15 sn hareketsizlikte otomatik yumuşak ipucu (ceza ve süre baskısı yok)
  const scheduleIdleHint = useCallback(() => {
    clearIdleTimer();
    if (phase !== 'explore' || !activeAreaId) return;
    idleTimerRef.current = window.setTimeout(() => {
      idleTimerRef.current = null;
      setHintActive(true);
      sayLine(MARINE_BIOLOGIST_TEXT.hintLine);
    }, MARINE_CAMERA_CONFIG.idleHintDelayMs);
  }, [activeAreaId, clearIdleTimer, phase, sayLine]);

  useEffect(() => {
    if (phase === 'explore' && activeAreaId) {
      scheduleIdleHint();
    } else {
      clearIdleTimer();
    }
    return () => clearIdleTimer();
  }, [activeAreaId, clearIdleTimer, phase, scheduleIdleHint]);

  const unlockAudio = useCallback(() => {
    audioRef.current?.unlock();
  }, []);

  const toggleAmbient = useCallback(() => {
    audioRef.current?.unlock();
    setAmbientEnabled((prev) => {
      const next = !prev;
      audioRef.current?.setAmbientEnabled(next);
      return next;
    });
  }, []);

  const replayMentorLine = useCallback(() => {
    audioRef.current?.unlock();
    if (phase === 'cabin') {
      speakLines(MARINE_BIOLOGIST_TEXT.openingLines.slice(0, 2));
    } else if (phase === 'opening') {
      speakLines([MARINE_BIOLOGIST_TEXT.openingLines[2]]);
    } else {
      speakLines([mentorLine]);
    }
  }, [mentorLine, phase, speakLines]);

  const openControlScreen = useCallback(() => {
    audioRef.current?.unlock();
    audioRef.current?.playConsoleSwitch();
    if (walkTimerRef.current !== null) {
      window.clearTimeout(walkTimerRef.current);
      walkTimerRef.current = null;
    }
    setStudentArrivedAtDesk(true);
    if (activeAreaId) {
      setPhase('explore');
      sayLine(MARINE_BIOLOGIST_TEXT.areaSelectedLine(getMarineArea(activeAreaId).label));
      return;
    }
    setPhase('opening');
    if (!screenOpenedOnceRef.current) {
      screenOpenedOnceRef.current = true;
    }
    sayLine(MARINE_BIOLOGIST_TEXT.openingLines[2]);
  }, [activeAreaId, sayLine]);

  const returnToCabinDesk = useCallback(() => {
    audioRef.current?.unlock();
    audioRef.current?.playConsoleSwitch();
    setPendingCapture(null);
    setHighlightedTrait(null);
    setHighlightedMapZone(null);
    setHintActive(false);
    setSelectedMapCreatureId(null);
    setStudentArrivedAtDesk(true);
    setPhase('cabin');
    setMentorLine(MARINE_BIOLOGIST_TEXT.openScreenHint);
    setLiveAnnouncement(MARINE_BIOLOGIST_TEXT.openScreenHint);
  }, []);

  const selectArea = useCallback(
    (areaId: MarineAreaId) => {
      audioRef.current?.unlock();
      const area = getMarineArea(areaId);
      setActiveAreaId(areaId);
      setCamera(createInitialCamera());
      setPendingCapture(null);
      setHighlightedTrait(null);
      setHighlightedMapZone(null);
      setHintActive(false);
      setSelectedMapCreatureId(null);
      setPhase('explore');
      sayLine(MARINE_BIOLOGIST_TEXT.areaSelectedLine(area.label));
    },
    [sayLine],
  );

  const moveCamera = useCallback(
    (dx: number, dy: number) => {
      audioRef.current?.unlock();
      setHintActive(false);
      setCamera((prev) => panCamera(prev, dx, dy));
      scheduleIdleHint();
    },
    [scheduleIdleHint],
  );

  const toggleZoom = useCallback(() => {
    audioRef.current?.unlock();
    setHintActive(false);
    setCamera((prev) => toggleCameraZoom(prev));
    scheduleIdleHint();
  }, [scheduleIdleHint]);

  const zoomStep = useCallback(
    (direction: 'in' | 'out') => {
      audioRef.current?.unlock();
      setHintActive(false);
      setCamera((prev) => stepCameraZoom(prev, direction));
      scheduleIdleHint();
    },
    [scheduleIdleHint],
  );

  const triggerHint = useCallback(() => {
    if (!activeAreaId || phase !== 'explore') return;
    audioRef.current?.unlock();
    setHintActive(true);
    sayLine(MARINE_BIOLOGIST_TEXT.hintLine);
  }, [activeAreaId, phase, sayLine]);

  const capturePhoto = useCallback(
    (renderPhotoDataUrl: () => string) => {
      if (!activeAreaId || phase !== 'explore') return;
      audioRef.current?.unlock();
      scheduleIdleHint();

      const evaluation = evaluatePhotoCapture(activeAreaId, camera);
      if (!evaluation.ok) {
        if (evaluation.reason === 'no_creature') {
          sayLine(MARINE_BIOLOGIST_TEXT.noCreatureInFrame);
        } else {
          sayLine(MARINE_BIOLOGIST_TEXT.zoomNeeded);
        }
        return;
      }

      audioRef.current?.playShutterClick();
      if (!reducedMotion) {
        clearFlashTimer();
        setFlashActive(true);
        flashTimerRef.current = window.setTimeout(() => {
          flashTimerRef.current = null;
          setFlashActive(false);
        }, 160);
      }

      const photoDataUrl = renderPhotoDataUrl();
      const capture: PendingCapture = {
        creatureId: evaluation.creatureId,
        areaId: activeAreaId,
        photoDataUrl,
      };
      setPendingCapture(capture);
      setHintActive(false);
      setHighlightedTrait(null);
      setHighlightedMapZone(null);

      if (isDuplicateObservation(observations, evaluation.creatureId)) {
        setPhase('duplicate');
        sayLine(MARINE_BIOLOGIST_TEXT.duplicatePrompt);
        return;
      }

      setPhase('identify');
      sayLine(MARINE_BIOLOGIST_TEXT.identifyPrompt);
    },
    [
      activeAreaId,
      camera,
      clearFlashTimer,
      observations,
      phase,
      reducedMotion,
      sayLine,
      scheduleIdleHint,
    ],
  );

  const chooseCreatureCard = useCallback(
    (chosenId: MarineCreatureId) => {
      if (phase !== 'identify' || !pendingCapture) return;
      audioRef.current?.unlock();
      const target = getMarineCreature(pendingCapture.creatureId);

      if (evaluateIdentificationChoice(pendingCapture.creatureId, chosenId)) {
        setHighlightedTrait(null);
        setPhase('identify_matched');
        const matchedLine = MARINE_BIOLOGIST_TEXT.identifyMatched(target.name, target.info);
        setMentorLine(matchedLine);
        setLiveAnnouncement(`${matchedLine} ${target.displayName}`);
        speakLines([matchedLine, target.displayName]);
      } else {
        setHighlightedTrait(target.trait);
        sayLine(MARINE_BIOLOGIST_TEXT.identifyRetry(target.trait));
      }
    },
    [pendingCapture, phase, sayLine, speakLines],
  );

  const speakMatchedCreatureName = useCallback(() => {
    if (!pendingCapture) return;
    audioRef.current?.unlock();
    const target = getMarineCreature(pendingCapture.creatureId);
    setLiveAnnouncement(target.displayName);
    speakLines([target.displayName]);
  }, [pendingCapture, speakLines]);

  const proceedToMapPlacement = useCallback(() => {
    if (phase !== 'identify_matched' || !pendingCapture) return;
    audioRef.current?.unlock();
    const area = getMarineArea(pendingCapture.areaId);
    setHighlightedMapZone(null);
    setPhase('place');
    sayLine(MARINE_BIOLOGIST_TEXT.placePrompt(area.label));
  }, [pendingCapture, phase, sayLine]);

  const placeOnMapZone = useCallback(
    (chosenAreaId: MarineAreaId) => {
      if (phase !== 'place' || !pendingCapture) return;
      audioRef.current?.unlock();
      const expectedArea = getMarineArea(pendingCapture.areaId);

      if (!evaluateMapZoneChoice(pendingCapture.areaId, chosenAreaId)) {
        setHighlightedMapZone(pendingCapture.areaId);
        sayLine(MARINE_BIOLOGIST_TEXT.placeWrongZone(expectedArea.label));
        return;
      }

      audioRef.current?.playMapPlop();
      const creature = getMarineCreature(pendingCapture.creatureId);
      const nextObservations: Partial<Record<MarineCreatureId, SavedObservation>> = {
        ...observations,
        [pendingCapture.creatureId]: {
          creatureId: pendingCapture.creatureId,
          areaId: pendingCapture.areaId,
          photoDataUrl: pendingCapture.photoDataUrl,
          recordedAt: Date.now(),
        },
      };
      setObservations(nextObservations);
      setPendingCapture(null);
      setHighlightedMapZone(null);

      if (hasAllAreasRecorded(nextObservations) && !closingShownRef.current) {
        closingShownRef.current = true;
        setSelectedMapCreatureId(null);
        setPhase('map');
        sayLine(MARINE_BIOLOGIST_TEXT.mapClosingLine);
        return;
      }

      setPhase('explore');
      sayLine(MARINE_BIOLOGIST_TEXT.placeSaved(creature.displayName));
    },
    [observations, pendingCapture, phase, sayLine],
  );

  const handleDuplicateDecision = useCallback(
    (decision: 'save_new' | 'keep_old') => {
      if (phase !== 'duplicate' || !pendingCapture) return;
      audioRef.current?.unlock();
      if (decision === 'save_new') {
        audioRef.current?.playMapPlop();
      }
      const nextObservations = resolveDuplicatePhoto(
        observations,
        {
          creatureId: pendingCapture.creatureId,
          areaId: pendingCapture.areaId,
          photoDataUrl: pendingCapture.photoDataUrl,
          recordedAt: Date.now(),
        },
        decision,
      );
      setObservations(nextObservations);
      const creature = getMarineCreature(pendingCapture.creatureId);
      setPendingCapture(null);
      setPhase('explore');
      sayLine(
        decision === 'save_new'
          ? MARINE_BIOLOGIST_TEXT.placeSaved(creature.displayName)
          : MARINE_BIOLOGIST_TEXT.areaSelectedLine(getMarineArea(pendingCapture.areaId).label),
      );
    },
    [observations, pendingCapture, phase, sayLine],
  );

  const openMyMap = useCallback(() => {
    audioRef.current?.unlock();
    setSelectedMapCreatureId(null);
    setPhase('map');
    if (hasAllAreasRecorded(observations)) {
      sayLine(MARINE_BIOLOGIST_TEXT.mapClosingLine);
    }
  }, [observations, sayLine]);

  const continueObserving = useCallback(() => {
    audioRef.current?.unlock();
    setSelectedMapCreatureId(null);
    if (activeAreaId) {
      setPhase('explore');
      sayLine(MARINE_BIOLOGIST_TEXT.areaSelectedLine(getMarineArea(activeAreaId).label));
    } else {
      setPhase('opening');
      sayLine(MARINE_BIOLOGIST_TEXT.openingLines[2]);
    }
  }, [activeAreaId, sayLine]);

  const hintTarget = useMemo(() => {
    if (!hintActive || !activeAreaId || phase !== 'explore') return null;
    return findHintTarget(activeAreaId, camera, observations);
  }, [activeAreaId, camera, hintActive, observations, phase]);

  const mapUnlocked = useMemo(() => hasAllAreasRecorded(observations), [observations]);

  const observationList = useMemo(
    () => Object.values(observations).filter((item): item is SavedObservation => Boolean(item)),
    [observations],
  );

  return {
    phase,
    activeAreaId,
    camera,
    observations,
    observationList,
    pendingCapture,
    mentorLine,
    liveAnnouncement,
    highlightedTrait,
    highlightedMapZone,
    hintTarget,
    flashActive,
    ambientEnabled,
    selectedMapCreatureId,
    reducedMotion,
    studentArrivedAtDesk,
    mapUnlocked,
    setSelectedMapCreatureId,
    unlockAudio,
    toggleAmbient,
    replayMentorLine,
    openControlScreen,
    returnToCabinDesk,
    selectArea,
    moveCamera,
    toggleZoom,
    zoomStep,
    triggerHint,
    capturePhoto,
    chooseCreatureCard,
    speakMatchedCreatureName,
    proceedToMapPlacement,
    placeOnMapZone,
    handleDuplicateDecision,
    openMyMap,
    continueObserving,
  };
}
