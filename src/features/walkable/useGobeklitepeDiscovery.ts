import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GOBEKLI_CHARACTER_CONFIG,
  GOBEKLI_EXCAVATION_CONFIG,
  GOBEKLI_SELIN_SPEECH_LINES,
  GOBEKLI_WALKABLE_MASK,
  type GobekliPoseIndex,
  type GobekliSelinSpeechEntry,
  type GobekliSelinSpeechId,
  type GobekliSelinStopId,
} from '@/src/data/gobeklitepeConfig';
import { getArchaeologistProgressKey } from '@/src/services/storage';
import { stopSpeaking } from '@/src/services/speech';
import type { Position } from './types';
import { GobeklitepePitDigSurface } from './engine/gobeklitepeDigLayers';
import type { GobekliRenderState } from './engine/gobeklitepeSceneRenderer';

export type GobekliPhase =
  | 'INTRO'
  | 'WALK_TO_FOX'
  | 'FOX_CLOSEUP'
  | 'WALK_TO_TABLE'
  | 'WALKING_TO_PIT'
  | 'EXCAVATING'
  | 'RECORD_FIND'
  | 'CLOSING'
  | 'COMPLETED';

interface SelinFadeTransition {
  from: GobekliSelinStopId;
  to: GobekliSelinStopId;
  startMs: number;
  halfMs: number;
}

function readInitialDebugFlag(): boolean {
  if (import.meta.env.PROD || typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return (
    params.get('gobekliDebug') === '1' ||
    Boolean((window as unknown as { __GOBEKLI_DEBUG__?: boolean }).__GOBEKLI_DEBUG__)
  );
}

function persistArchaeologistCompletion(profileId: string | null): void {
  if (!profileId || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getArchaeologistProgressKey(profileId),
      JSON.stringify({ completed: true, completedAt: new Date().toISOString() }),
    );
  } catch {
    // Depolama kısıtı varsa sessizce geç
  }
}

const INTRO_SPEECH_IDS: readonly GobekliSelinSpeechId[] = ['intro-0', 'intro-1', 'intro-2'];
const CLOSING_SPEECH_IDS: readonly GobekliSelinSpeechId[] = ['closing-0', 'closing-1'];

/**
 * Yalnızca Selin'in konuşma balonu gösterdiği adımlar için tek kaynak onaylı metni döndürür.
 * Düğme etiketleri, ipuçları, başlıklar ve kazı yüzdeleri seslendirilmez.
 */
export function getGobeklitepeActiveSelinSpeech(
  phase: GobekliPhase,
  introIndex: number,
  closingIndex: number,
  demoDone: boolean,
): GobekliSelinSpeechEntry | null {
  if (phase === 'INTRO') {
    const id = INTRO_SPEECH_IDS[introIndex];
    return id ? GOBEKLI_SELIN_SPEECH_LINES[id] : null;
  }
  if (phase === 'EXCAVATING' && !demoDone) {
    return GOBEKLI_SELIN_SPEECH_LINES['excavation-intro'];
  }
  if (phase === 'RECORD_FIND') {
    return GOBEKLI_SELIN_SPEECH_LINES['record-prompt'];
  }
  if (phase === 'CLOSING') {
    const id = CLOSING_SPEECH_IDS[closingIndex];
    return id ? GOBEKLI_SELIN_SPEECH_LINES[id] : null;
  }
  return null;
}

function hasUserActivatedAudio(): boolean {
  if (typeof navigator === 'undefined') return true;
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return ua ? ua.hasBeenActive : true;
}

export function useGobeklitepeDiscovery(
  active: boolean,
  profileId: string | null,
  speechEnabled = true,
) {
  const [phase, setPhase] = useState<GobekliPhase>('INTRO');
  const [introIndex, setIntroIndex] = useState(0);
  const [closingIndex, setClosingIndex] = useState(0);
  const [foxInspected, setFoxInspected] = useState(false);
  const [photoSaved, setPhotoSaved] = useState(false);
  const [flashActive, setFlashActive] = useState(false);
  const [demoDone, setDemoDone] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [revealPercent, setRevealPercent] = useState(0);
  const [selinStop, setSelinStop] = useState<GobekliSelinStopId>('intro');
  const [debugOverlay, setDebugOverlay] = useState<boolean>(readInitialDebugFlag);
  const [speechSession, setSpeechSession] = useState(0);
  const [userActivated, setUserActivated] = useState<boolean>(hasUserActivatedAudio);

  const phaseRef = useRef<GobekliPhase>(phase);
  const selinStopRef = useRef<GobekliSelinStopId>(selinStop);
  const selinFadeRef = useRef<SelinFadeTransition | null>(null);
  const debugOverlayRef = useRef<boolean>(debugOverlay);
  const profileIdRef = useRef<string | null>(profileId);
  const digSurfaceRef = useRef<GobeklitepePitDigSurface | null>(null);
  const brushCursorRef = useRef<Position | null>(null);
  const brushRadiusWorldRef = useRef<number>(GOBEKLI_EXCAVATION_CONFIG.brushRadiusPx);
  const demoTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const digCompletedRef = useRef<boolean>(false);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const playedClipsRef = useRef<Set<string>>(new Set());

  const cancelSpeech = useCallback(() => {
    const audio = activeAudioRef.current;
    activeAudioRef.current = null;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ses durdurma hatasını sessizce geç
      }
    }
    stopSpeaking();
  }, []);

  const ensureDigSurface = useCallback(() => {
    if (!digSurfaceRef.current) {
      digSurfaceRef.current = new GobeklitepePitDigSurface(GOBEKLI_WALKABLE_MASK.holes[0]);
    }
    return digSurfaceRef.current;
  }, []);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    selinStopRef.current = selinStop;
  }, [selinStop]);
  useEffect(() => {
    debugOverlayRef.current = debugOverlay;
  }, [debugOverlay]);
  useEffect(() => {
    profileIdRef.current = profileId;
  }, [profileId]);

  useEffect(() => {
    return () => {
      if (demoTimerRef.current !== null) window.clearInterval(demoTimerRef.current);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      cancelSpeech();
    };
  }, [cancelSpeech]);

  // Otomatik oynatma kısıtı: henüz kullanıcı etkileşimi yoksa ilk tıklama/tuş basımını dinle
  useEffect(() => {
    if (!active || userActivated) return;
    const markActivated = () => setUserActivated(true);
    window.addEventListener('pointerdown', markActivated, { once: true });
    window.addEventListener('keydown', markActivated, { once: true });
    return () => {
      window.removeEventListener('pointerdown', markActivated);
      window.removeEventListener('keydown', markActivated);
    };
  }, [active, userActivated]);

  // Selin'in konuşma balonuyla tek kaynaktan eşleşen seslendirme (uyumlu dosya yoksa sessizce yazıya düşer)
  const activeSelinSpeech = getGobeklitepeActiveSelinSpeech(phase, introIndex, closingIndex, demoDone);
  const activeSpeechId = activeSelinSpeech?.id ?? null;
  const activeSpeechText = activeSelinSpeech?.text ?? null;
  const activeSpeechAudioSrc = activeSelinSpeech?.audioSrc ?? null;

  useEffect(() => {
    if (!active || !speechEnabled) {
      cancelSpeech();
      if (!active) {
        playedClipsRef.current.clear();
      }
      return;
    }
    if (!activeSpeechId || !activeSpeechText) {
      cancelSpeech();
      return;
    }
    if (!userActivated && !hasUserActivatedAudio()) return;

    const spokenToken = `${speechSession}:${activeSpeechId}`;
    if (playedClipsRef.current.has(spokenToken)) return;

    // Hızlı geçişlerde önceki sesi kes; aynı adım üst üste çalmasın
    cancelSpeech();
    playedClipsRef.current.add(spokenToken);

    const screenText = GOBEKLI_SELIN_SPEECH_LINES[activeSpeechId].text;
    const spokenText = activeSpeechText;
    if (import.meta.env.DEV) {
      console.log(`${activeSpeechId} | ${screenText} | ${spokenText} | ${String(screenText === spokenText)}`);
    }

    // Metinle birebir eşleşen ses dosyası henüz yoksa yanlış ses çalma, sessizce yazıya düş
    if (!activeSpeechAudioSrc || typeof Audio === 'undefined') return;
    try {
      const audio = new Audio(activeSpeechAudioSrc);
      activeAudioRef.current = audio;
      audio.onended = () => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
      };
      audio.onerror = () => {
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        void playPromise.catch(() => {
          if (activeAudioRef.current === audio) activeAudioRef.current = null;
        });
      }
    } catch {
      // Ses oynatılamazsa sessizce ekrandaki metinle devam et
    }
  }, [
    active,
    activeSpeechAudioSrc,
    activeSpeechId,
    activeSpeechText,
    cancelSpeech,
    speechEnabled,
    speechSession,
    userActivated,
  ]);

  const moveSelinWithFade = useCallback((nextStop: GobekliSelinStopId) => {
    const prevStop = selinStopRef.current;
    if (prevStop === nextStop) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      selinFadeRef.current = null;
      selinStopRef.current = nextStop;
      setSelinStop(nextStop);
      return;
    }
    selinFadeRef.current = {
      from: prevStop,
      to: nextStop,
      startMs: performance.now(),
      halfMs: GOBEKLI_CHARACTER_CONFIG.selinFadeMs,
    };
    selinStopRef.current = nextStop;
    setSelinStop(nextStop);
  }, []);

  const reset = useCallback(() => {
    cancelSpeech();
    playedClipsRef.current.clear();
    if (demoTimerRef.current !== null) {
      window.clearInterval(demoTimerRef.current);
      demoTimerRef.current = null;
    }
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    selinFadeRef.current = null;
    selinStopRef.current = 'intro';
    phaseRef.current = 'INTRO';
    brushCursorRef.current = null;
    digCompletedRef.current = false;
    digSurfaceRef.current?.refillSoil();
    setSelinStop('intro');
    setPhase('INTRO');
    setIntroIndex(0);
    setClosingIndex(0);
    setFoxInspected(false);
    setPhotoSaved(false);
    setFlashActive(false);
    setDemoDone(false);
    setDemoRunning(false);
    setRevealPercent(0);
    setSpeechSession((s) => s + 1);
  }, [cancelSpeech]);

  // Yalnızca geliştirme modunda F9 ile hata ayıklama katmanını aç/kapa (üretim derlemesinde kapalı)
  useEffect(() => {
    if (import.meta.env.PROD || !active) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'F9') {
        event.preventDefault();
        setDebugOverlay((prev) => {
          const next = !prev;
          debugOverlayRef.current = next;
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [active]);

  const advanceIntro = useCallback(() => {
    setIntroIndex((prev) => {
      const next = prev + 1;
      if (next < INTRO_SPEECH_IDS.length) {
        return next;
      }
      phaseRef.current = 'WALK_TO_FOX';
      setPhase('WALK_TO_FOX');
      moveSelinWithFade('fox');
      return prev;
    });
  }, [moveSelinWithFade]);

  const openFoxCloseUp = useCallback(() => {
    if (phaseRef.current !== 'WALK_TO_FOX' && phaseRef.current !== 'WALK_TO_TABLE') return;
    phaseRef.current = 'FOX_CLOSEUP';
    setPhase('FOX_CLOSEUP');
    setFoxInspected(true);
  }, []);

  const closeFoxCloseUp = useCallback(() => {
    if (phaseRef.current !== 'FOX_CLOSEUP') return;
    phaseRef.current = 'WALK_TO_TABLE';
    setPhase('WALK_TO_TABLE');
    moveSelinWithFade('table');
  }, [moveSelinWithFade]);

  /** "Kazıya başla" seçilince çukur yüzeyini hazırlar, Selin'i karşı kenara alır ve yürüyüş fazına geçer. */
  const beginWalkToPit = useCallback(() => {
    if (phaseRef.current !== 'WALK_TO_TABLE') return;
    const surface = ensureDigSurface();
    surface.refillSoil();
    digCompletedRef.current = false;
    brushCursorRef.current = null;
    setDemoDone(false);
    setDemoRunning(false);
    setRevealPercent(0);
    phaseRef.current = 'WALKING_TO_PIT';
    setPhase('WALKING_TO_PIT');
    moveSelinWithFade('pit');
  }, [ensureDigSurface, moveSelinWithFade]);

  /** Öğrenci çukur kenarına ulaşınca sahne içi kazı aşamasını başlatır (kamera yaklaşır). */
  const arriveAtPit = useCallback(() => {
    if (phaseRef.current !== 'WALKING_TO_PIT') return;
    phaseRef.current = 'EXCAVATING';
    setPhase('EXCAVATING');
  }, []);

  const checkDigCompletion = useCallback((pct: number) => {
    setRevealPercent(pct);
    if (!digCompletedRef.current && pct >= GOBEKLI_EXCAVATION_CONFIG.completePercent) {
      digCompletedRef.current = true;
      digSurfaceRef.current?.clearAllSoil();
      brushCursorRef.current = null;
      setRevealPercent(100);
      phaseRef.current = 'RECORD_FIND';
      setPhase('RECORD_FIND');
    }
  }, []);

  /** Selin'in kısa örnek fırça hareketi: çukur içindeki taşın küçük bir kısmında tek fırça izi. */
  const runSelinDemoStroke = useCallback((brushRadiusWorld: number) => {
    if (phaseRef.current !== 'EXCAVATING' || demoDone || demoRunning) return;
    const surface = ensureDigSurface();
    brushRadiusWorldRef.current = brushRadiusWorld;
    setDemoRunning(true);

    const { stoneBounds } = GOBEKLI_EXCAVATION_CONFIG;
    const start: Position = {
      x: stoneBounds.x + stoneBounds.width * 0.28,
      y: stoneBounds.y + stoneBounds.height * 0.34,
    };
    const end: Position = {
      x: stoneBounds.x + stoneBounds.width * 0.56,
      y: stoneBounds.y + stoneBounds.height * 0.44,
    };

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      const res = surface.brushAt(end.x, end.y, brushRadiusWorld, start, true);
      brushCursorRef.current = end;
      setRevealPercent(res.revealPercent);
      setDemoRunning(false);
      setDemoDone(true);
      return;
    }

    const totalSteps = 14;
    let step = 0;
    let prev = start;
    brushCursorRef.current = start;
    demoTimerRef.current = window.setInterval(() => {
      step++;
      const t = step / totalSteps;
      const nx = start.x + (end.x - start.x) * t;
      const ny = start.y + (end.y - start.y) * t + Math.sin(t * Math.PI) * 10;
      const res = surface.brushAt(nx, ny, brushRadiusWorld, prev, false);
      prev = { x: nx, y: ny };
      brushCursorRef.current = prev;
      setRevealPercent(res.revealPercent);
      if (step >= totalSteps) {
        if (demoTimerRef.current !== null) {
          window.clearInterval(demoTimerRef.current);
          demoTimerRef.current = null;
        }
        setDemoRunning(false);
        setDemoDone(true);
      }
    }, 36);
  }, [demoDone, demoRunning, ensureDigSurface]);

  const setBrushHoverWorld = useCallback((pos: Position | null, brushRadiusWorld: number) => {
    brushRadiusWorldRef.current = brushRadiusWorld;
    brushCursorRef.current = pos;
  }, []);

  /** Fare veya dokunmatik sürükleme: yalnızca çukur çokgeninin içinde siler. */
  const brushAtWorld = useCallback(
    (
      worldX: number,
      worldY: number,
      brushRadiusWorld: number,
      fromWorld?: Position | null,
    ): boolean => {
      if (phaseRef.current !== 'EXCAVATING' || digCompletedRef.current) return false;
      const surface = ensureDigSurface();
      brushRadiusWorldRef.current = brushRadiusWorld;
      brushCursorRef.current = { x: worldX, y: worldY };
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const res = surface.brushAt(worldX, worldY, brushRadiusWorld, fromWorld, Boolean(reduced));
      if (!res.erased) return false;
      checkDigCompletion(res.revealPercent);
      return true;
    },
    [checkDigCompletion, ensureDigSurface],
  );

  /** Klavye yedeği (Boşluk veya E): her basışta çukur içindeki taşta ilerleyen bir fırça izi çizer. */
  const triggerKeyboardQuickClean = useCallback(
    (brushRadiusWorld: number) => {
      if (phaseRef.current !== 'EXCAVATING' || digCompletedRef.current) return;
      const surface = ensureDigSurface();
      brushRadiusWorldRef.current = brushRadiusWorld;
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const res = surface.applyKeyboardSweep(brushRadiusWorld, Boolean(reduced));
      brushCursorRef.current = res.cursor;
      checkDigCompletion(res.revealPercent);
    },
    [checkDigCompletion, ensureDigSurface],
  );

  const recordFindPhoto = useCallback(() => {
    if (phaseRef.current !== 'RECORD_FIND') return;
    setFlashActive(true);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      flashTimerRef.current = null;
      setFlashActive(false);
    }, 260);
    setPhotoSaved(true);
    setClosingIndex(0);
    phaseRef.current = 'CLOSING';
    setPhase('CLOSING');
  }, []);

  const advanceClosing = useCallback(() => {
    setClosingIndex((prev) => {
      const next = prev + 1;
      if (next < CLOSING_SPEECH_IDS.length) {
        return next;
      }
      persistArchaeologistCompletion(profileIdRef.current);
      phaseRef.current = 'COMPLETED';
      setPhase('COMPLETED');
      return prev;
    });
  }, []);

  /** Canvas döngüsünden her karede çağrılır (React re-render tetiklemeden akıcı fade ve kazı çizimi). */
  const getRenderState = useCallback((): GobekliRenderState => {
    const fade = selinFadeRef.current;
    let renderStop: GobekliSelinStopId = selinStopRef.current;
    let opacity = 1;

    if (fade) {
      const elapsed = performance.now() - fade.startMs;
      if (elapsed < fade.halfMs) {
        renderStop = fade.from;
        opacity = Math.max(0, 1 - elapsed / fade.halfMs);
      } else if (elapsed < fade.halfMs * 2) {
        renderStop = fade.to;
        opacity = Math.min(1, (elapsed - fade.halfMs) / fade.halfMs);
      } else {
        renderStop = fade.to;
        opacity = 1;
        selinFadeRef.current = null;
      }
    }

    const currentPhase = phaseRef.current;
    // Selin'in 3. pozu (sarmal taş) asla kullanılmaz
    const selinPose: GobekliPoseIndex =
      currentPhase === 'INTRO' || currentPhase === 'WALK_TO_FOX' || currentPhase === 'WALK_TO_TABLE'
        ? 2
        : GOBEKLI_CHARACTER_CONFIG.selinWorkingPoseIndex;

    const activeObjective =
      currentPhase === 'WALK_TO_FOX'
        ? 'fox'
        : currentPhase === 'WALK_TO_TABLE'
          ? 'table'
          : null;

    const showDigSurface =
      currentPhase === 'WALKING_TO_PIT' ||
      currentPhase === 'EXCAVATING' ||
      currentPhase === 'RECORD_FIND' ||
      currentPhase === 'CLOSING' ||
      currentPhase === 'COMPLETED';

    const showDigSoil = currentPhase === 'WALKING_TO_PIT' || currentPhase === 'EXCAVATING';

    const windowDebug =
      !import.meta.env.PROD &&
      typeof window !== 'undefined' &&
      Boolean((window as unknown as { __GOBEKLI_DEBUG__?: boolean }).__GOBEKLI_DEBUG__);

    return {
      selinStop: renderStop,
      selinPose,
      selinOpacity: opacity,
      activeObjective,
      showDigSurface,
      showDigSoil,
      brushCursor: currentPhase === 'EXCAVATING' ? brushCursorRef.current : null,
      brushRadiusWorld: brushRadiusWorldRef.current,
      debugOverlay: !import.meta.env.PROD && (debugOverlayRef.current || windowDebug),
      digSurface: digSurfaceRef.current,
    };
  }, []);

  const isWalkAllowed = phase === 'WALK_TO_FOX' || phase === 'WALK_TO_TABLE';

  return {
    phase,
    introIndex,
    closingIndex,
    foxInspected,
    photoSaved,
    flashActive,
    demoDone,
    demoRunning,
    revealPercent,
    selinStop,
    debugOverlay: !import.meta.env.PROD && debugOverlay,
    activeSelinSpeech,
    isWalkAllowed,
    reset,
    cancelSpeech,
    advanceIntro,
    openFoxCloseUp,
    closeFoxCloseUp,
    beginWalkToPit,
    arriveAtPit,
    runSelinDemoStroke,
    setBrushHoverWorld,
    brushAtWorld,
    triggerKeyboardQuickClean,
    recordFindPhoto,
    advanceClosing,
    getRenderState,
  };
}

export type GobeklitepeDiscoveryController = ReturnType<typeof useGobeklitepeDiscovery>;
