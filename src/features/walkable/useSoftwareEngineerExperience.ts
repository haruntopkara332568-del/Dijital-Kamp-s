import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ROBOT_COMMAND_LABELS,
  SOFTWARE_ENGINEER_LEVEL,
  SOFTWARE_ENGINEER_TEXT,
  type GridCoord,
  type RobotCommand,
  type RobotDirection,
  type RobotLevelConfig,
} from '@/src/data/softwareEngineerContent';
import { speakSegments, stopSpeaking } from '@/src/services/speech';
import {
  runRobotProgram,
  type RobotSimulationStep,
  type RobotStopReason,
} from './engine/robotProgram';
import { reducedMotionQuery } from '@/src/services/accessibilityRuntime';

export type SoftwareEngineerPhase = 'editing' | 'running' | RobotStopReason;

export interface UseSoftwareEngineerOptions {
  speechEnabled: boolean;
  suspended?: boolean;
  level?: RobotLevelConfig;
}

const NORMAL_STEP_MS = 520;
const REDUCED_MOTION_STEP_MS = 180;

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return reducedMotionQuery().matches;
}

export function useSoftwareEngineerExperience({
  speechEnabled,
  suspended = false,
  level = SOFTWARE_ENGINEER_LEVEL,
}: UseSoftwareEngineerOptions) {
  const [commands, setCommands] = useState<RobotCommand[]>([]);
  const [phase, setPhase] = useState<SoftwareEngineerPhase>('editing');
  const [robotPosition, setRobotPosition] = useState<GridCoord>(() => ({ ...level.start }));
  const [robotDirection, setRobotDirection] = useState<RobotDirection>(level.startDirection);
  const [visitedPath, setVisitedPath] = useState<GridCoord[]>(() => [{ ...level.start }]);
  const [activeCommandIndex, setActiveCommandIndex] = useState<number | null>(null);
  const [stoppedCommandIndex, setStoppedCommandIndex] = useState<number | null>(null);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  /** Konuşma sürerken okunan cümle konuşma kartında yazı olarak da görünür (altyazı). */
  const [spokenLine, setSpokenLine] = useState<string | null>(null);
  const [reducedMotion, setReducedMotion] = useState<boolean>(readReducedMotion);

  const stepTimerRef = useRef<number | null>(null);
  const openingSpokenRef = useRef(false);
  const speechEnabledRef = useRef(speechEnabled);
  const suspendedRef = useRef(suspended);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    speechEnabledRef.current = speechEnabled;
  }, [speechEnabled]);

  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  const clearStepTimer = useCallback(() => {
    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }
  }, []);

  const speakText = useCallback((text: string) => {
    if (!speechEnabledRef.current || suspendedRef.current) return;
    void speakSegments([{ lang: 'tr-TR', text }]);
  }, []);

  // Hareket azaltma tercihini canlı izle
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = reducedMotionQuery();
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Önce mühendis kendini tanıtır, sonra görevi söyler. Ses açıksa bir kez okunur;
  // ses kapatılırsa veya sahne askıya alınırsa susturulur. Cümleler kayıtlı ses dosyasından
  // çalar (akıllı tahtada konuşma motoru olmasa da); dosya açılmazsa cihazın Türkçe sesi denenir.
  useEffect(() => {
    if (suspended || !speechEnabled) {
      stopSpeaking();
      return;
    }
    if (!openingSpokenRef.current) {
      openingSpokenRef.current = true;
      const opening = [
        { lang: 'tr-TR' as const, text: SOFTWARE_ENGINEER_TEXT.welcomeLine },
        { lang: 'tr-TR' as const, text: SOFTWARE_ENGINEER_TEXT.openingLine },
      ];
      void speakSegments(opening, {
        onSegmentStart: (index) => setSpokenLine(opening[index]?.text ?? null),
        onEnd: () => setSpokenLine(null),
      });
    }
  }, [speechEnabled, suspended]);

  // Bileşen ayrıldığında zamanlayıcı ve seslendirmeyi temizle
  useEffect(() => {
    return () => {
      clearStepTimer();
      stopSpeaking();
    };
  }, [clearStepTimer]);

  const resetRobotToStart = useCallback(() => {
    setRobotPosition({ ...level.start });
    setRobotDirection(level.startDirection);
    setVisitedPath([{ ...level.start }]);
    setActiveCommandIndex(null);
    setStoppedCommandIndex(null);
  }, [level]);

  const addCommand = useCallback((command: RobotCommand) => {
    if (phase === 'running' || phase === 'goal') return;
    setCommands((prev) => {
      if (prev.length >= level.maxCommands) return prev;
      return [...prev, command];
    });
    setEditingSlotIndex(null);
    if (phase !== 'editing') {
      setPhase('editing');
      resetRobotToStart();
    }
  }, [level.maxCommands, phase, resetRobotToStart]);

  const replaceCommand = useCallback((index: number, command: RobotCommand) => {
    if (phase === 'running' || phase === 'goal') return;
    setCommands((prev) => {
      if (index < 0 || index >= prev.length) return prev;
      const next = [...prev];
      next[index] = command;
      return next;
    });
    setEditingSlotIndex(null);
    setPhase('editing');
    resetRobotToStart();
  }, [phase, resetRobotToStart]);

  const removeCommand = useCallback((index: number) => {
    if (phase === 'running' || phase === 'goal') return;
    setCommands((prev) => {
      if (index < 0 || index >= prev.length) return prev;
      return prev.filter((_, itemIndex) => itemIndex !== index);
    });
    setEditingSlotIndex(null);
    setPhase('editing');
    resetRobotToStart();
  }, [phase, resetRobotToStart]);

  const undoCommand = useCallback(() => {
    if (phase === 'running' || phase === 'goal') return;
    setCommands((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
    setEditingSlotIndex(null);
    if (phase !== 'editing') {
      setPhase('editing');
      resetRobotToStart();
    }
  }, [phase, resetRobotToStart]);

  const resetProgram = useCallback(() => {
    clearStepTimer();
    stopSpeaking();
    setCommands([]);
    setEditingSlotIndex(null);
    setPhase('editing');
    setLiveAnnouncement('');
    resetRobotToStart();
  }, [clearStepTimer, resetRobotToStart]);

  const toggleSlotEditor = useCallback((index: number) => {
    if (phase === 'running' || phase === 'goal') return;
    setEditingSlotIndex((prev) => (prev === index ? null : index));
  }, [phase]);

  const closeSlotEditor = useCallback(() => {
    setEditingSlotIndex(null);
  }, []);

  const runProgram = useCallback(() => {
    if (phase === 'running') return;
    if (commands.length === 0) {
      setLiveAnnouncement(SOFTWARE_ENGINEER_TEXT.liveAnnouncements.emptyRun);
      return;
    }

    clearStepTimer();
    stopSpeaking();
    setEditingSlotIndex(null);

    const result = runRobotProgram(commands, level);
    setPhase('running');
    setRobotPosition({ ...level.start });
    setRobotDirection(level.startDirection);
    setVisitedPath([{ ...level.start }]);
    setStoppedCommandIndex(null);
    setActiveCommandIndex(null);

    const stepDelay = reducedMotionRef.current ? REDUCED_MOTION_STEP_MS : NORMAL_STEP_MS;

    const finishExecution = () => {
      stepTimerRef.current = null;
      setActiveCommandIndex(null);
      setPhase(result.stopReason);
      setStoppedCommandIndex(result.stoppedCommandIndex);
      setLiveAnnouncement(SOFTWARE_ENGINEER_TEXT.liveAnnouncements[result.stopReason]);
      speakText(SOFTWARE_ENGINEER_TEXT.outcomes[result.stopReason]);
    };

    const applyStep = (stepIndex: number) => {
      const step: RobotSimulationStep | undefined = result.steps[stepIndex];
      if (!step) {
        finishExecution();
        return;
      }

      setActiveCommandIndex(step.commandIndex);
      setRobotPosition({ ...step.to });
      setRobotDirection(step.directionAfter);
      if (step.outcome === 'moved' || step.outcome === 'goal') {
        setVisitedPath((prev) => [...prev, { ...step.to }]);
      }
      setLiveAnnouncement(
        SOFTWARE_ENGINEER_TEXT.runningStepAnnouncement(
          step.commandIndex,
          ROBOT_COMMAND_LABELS[step.command],
        ),
      );

      stepTimerRef.current = window.setTimeout(() => {
        if (stepIndex + 1 < result.steps.length) {
          applyStep(stepIndex + 1);
        } else {
          finishExecution();
        }
      }, stepDelay);
    };

    applyStep(0);
  }, [clearStepTimer, commands, level, phase, speakText]);

  const statusMessage =
    phase === 'bench'
      ? SOFTWARE_ENGINEER_TEXT.outcomes.bench
      : phase === 'edge'
        ? SOFTWARE_ENGINEER_TEXT.outcomes.edge
        : phase === 'end'
          ? SOFTWARE_ENGINEER_TEXT.outcomes.end
          : phase === 'goal'
            ? SOFTWARE_ENGINEER_TEXT.outcomes.goal
            : spokenLine ?? SOFTWARE_ENGINEER_TEXT.openingLine;

  const isRunning = phase === 'running';
  const isCompleted = phase === 'goal';
  const canEdit = !isRunning && !isCompleted;
  const visibleSlotCount = Math.min(
    level.maxCommands,
    Math.max(level.minStripSlots, commands.length + (canEdit && commands.length >= level.minStripSlots ? 1 : 0)),
  );

  return {
    level,
    commands,
    phase,
    isRunning,
    isCompleted,
    canEdit,
    robotPosition,
    robotDirection,
    visitedPath,
    activeCommandIndex,
    stoppedCommandIndex,
    editingSlotIndex,
    liveAnnouncement,
    reducedMotion,
    statusMessage,
    visibleSlotCount,
    addCommand,
    replaceCommand,
    removeCommand,
    undoCommand,
    resetProgram,
    runProgram,
    toggleSlotEditor,
    closeSlotEditor,
  };
}
