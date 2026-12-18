import { MARINE_VOICE_CREDIT } from '@/src/data/marineBiologistVoice';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Check,
  Compass,
  DoorOpen,
  Lightbulb,
  Map as MapIcon,
  MapPin,
  Monitor,
  Power,
  Volume2,
  VolumeX,
  Waves,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CAREER_ATLAS } from '@/src/data/discoveryCareerConfig';
import {
  CABIN_DESK_LAYOUT,
  formatStudentMapTitle,
  getCreaturesInArea,
  getMarineArea,
  getMarineCreature,
  MARINE_AREAS,
  MARINE_BIOLOGIST_TEXT,
  MARINE_CAMERA_CONFIG,
  type MarineAreaId,
  type MarineCreatureId,
} from '@/src/data/marineBiologistContent';
import {
  getStudentCharacter,
  STUDENT_ATLAS_FRAME,
  STUDENT_CHARACTERS,
  type StudentCharacterId,
} from '@/src/data/studentCharacters';
import {
  getLoadedAsset,
  hasWalkableImageLoaded,
  loadWalkableImage,
  MARINE_CABIN_ASSET_URL,
  MARINE_MAP_ASSET_URL,
  MARINE_MENTOR_ASSET_URL,
  preloadMarineBiologistAssets,
} from '../engine/assetLoader';
import { getCameraViewport, type CameraState } from '../engine/marineBiologistLogic';
import { useMarineBiologistVisit } from '../useMarineBiologistVisit';
import './marineBiologistExperience.css';

export interface MarineBiologistExperienceProps {
  characterId?: StudentCharacterId;
  speechEnabled: boolean;
  suspended?: boolean;
  onExit: () => void;
}

/**
 * Öğrenci karakter atlasında sola bakan yandan duruş (satır 3, sütun 0).
 * characterRenderer.ts ile doğrulanmıştır: 0=ön, 1=arka, 2=sağ, 3=sol.
 */
export const MARINE_STUDENT_ATLAS_POSE = {
  row: 3,
  col: 0,
  scale: 1.2,
} as const;

const MENTOR_PORTRAIT_INDEX = 11;
const FALLBACK_DATA_URL = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const VIEWPORT_CANVAS_W = 720;
const VIEWPORT_CANVAS_H = 420;

function drawSceneToContext(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  areaId: MarineAreaId,
  camera: CameraState,
  elapsedMs: number,
  reducedMotion: boolean,
  hintCreatureId: MarineCreatureId | null,
  includeUiOverlay: boolean,
) {
  const area = getMarineArea(areaId);
  const viewport = getCameraViewport(camera);
  const pano = getLoadedAsset(area.panoramaUrl);

  ctx.clearRect(0, 0, width, height);

  if (pano && pano.naturalWidth > 0 && pano.naturalHeight > 0) {
    const sx = viewport.left * pano.naturalWidth;
    const sy = viewport.top * pano.naturalHeight;
    const sw = viewport.width * pano.naturalWidth;
    const sh = viewport.height * pano.naturalHeight;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(pano, sx, sy, sw, sh, 0, 0, width, height);
  } else {
    // Görsel henüz yüklenmediyse veya eksikse düz renk yer tutucusu
    ctx.fillStyle = areaId === 'kayalik' ? '#2f6278' : areaId === 'kumluk' ? '#4a8598' : '#2c6f72';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = areaId === 'kayalik' ? '#4b5c60' : areaId === 'kumluk' ? '#c8ae7d' : '#3d7854';
    ctx.fillRect(0, height * 0.62, width, height * 0.38);
  }

  const creatures = getCreaturesInArea(areaId);
  for (let idx = 0; idx < creatures.length; idx += 1) {
    const creature = creatures[idx];
    const idleOffsetPx = reducedMotion ? 0 : Math.sin(elapsedMs * 0.0018 + idx * 2.1) * 2.5;
    const drawX = ((creature.box.x - viewport.left) / viewport.width) * width;
    const drawY = ((creature.box.y - viewport.top) / viewport.height) * height + idleOffsetPx;
    const drawW = (creature.box.w / viewport.width) * width;
    const drawH = (creature.box.h / viewport.height) * height;

    // Görünür alan dışındaysa çizme (Pardus performansı)
    if (drawX + drawW < -8 || drawX > width + 8 || drawY + drawH < -8 || drawY > height + 8) {
      continue;
    }

    const sprite = getLoadedAsset(creature.spriteUrl);
    if (sprite && sprite.naturalWidth > 0 && sprite.naturalHeight > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sprite, drawX, drawY, drawW, drawH);
    } else {
      // Sprite eksikse düz etiketli yer tutucu
      ctx.fillStyle = 'rgba(255, 250, 236, 0.88)';
      ctx.strokeStyle = '#0e768a';
      ctx.lineWidth = 2;
      ctx.fillRect(drawX, drawY, drawW, drawH);
      ctx.strokeRect(drawX, drawY, drawW, drawH);
      ctx.fillStyle = '#1b3152';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(creature.displayName, drawX + drawW / 2, drawY + drawH / 2);
    }

    if (includeUiOverlay && hintCreatureId === creature.id) {
      const pulse = reducedMotion ? 0.75 : 0.45 + 0.35 * Math.sin(elapsedMs * 0.005);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 236, 148, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(
        drawX + drawW / 2,
        drawY + drawH / 2,
        Math.max(22, drawW * 0.62),
        Math.max(22, drawH * 0.62),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
      ctx.restore();
    }
  }

  // Kamera vizör köşe işaretleri (yalnızca arayüz çerçevesi)
  if (includeUiOverlay) {
    const pad = 14;
    const arm = 22;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 253, 245, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    // Sol üst
    ctx.moveTo(pad, pad + arm);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + arm, pad);
    // Sağ üst
    ctx.moveTo(width - pad - arm, pad);
    ctx.lineTo(width - pad, pad);
    ctx.lineTo(width - pad, pad + arm);
    // Sol alt
    ctx.moveTo(pad, height - pad - arm);
    ctx.lineTo(pad, height - pad);
    ctx.lineTo(pad + arm, height - pad);
    // Sağ alt
    ctx.moveTo(width - pad - arm, height - pad);
    ctx.lineTo(width - pad, height - pad);
    ctx.lineTo(width - pad, height - pad - arm);
    ctx.stroke();
    ctx.restore();
  }
}

function StudentCabinFigure({
  atlasUrl,
  label,
  walking = false,
  reducedMotion = false,
  className = 'mb-student-figure',
  style,
}: {
  atlasUrl: string;
  label: string;
  walking?: boolean;
  reducedMotion?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(() => hasWalkableImageLoaded(atlasUrl));
  const [walkStep, setWalkStep] = useState(0);

  useEffect(() => {
    let active = true;
    void loadWalkableImage(atlasUrl)
      .then(() => {
        if (active) setLoaded(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [atlasUrl]);

  useEffect(() => {
    if (!walking || reducedMotion) return;
    const timer = window.setInterval(() => {
      setWalkStep((step) => (step + 1) % 4);
    }, 150);
    return () => window.clearInterval(timer);
  }, [reducedMotion, walking]);

  const activeCol = walking && !reducedMotion ? walkStep : MARINE_STUDENT_ATLAS_POSE.col;

  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    const img = getLoadedAsset(atlasUrl);
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: fw, height: fh } = STUDENT_ATLAS_FRAME;
    const sx = activeCol * fw;
    const sy = MARINE_STUDENT_ATLAS_POSE.row * fh;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, sx, sy, fw, fh, 0, 0, canvas.width, canvas.height);
  }, [activeCol, atlasUrl, loaded]);

  if (!loaded) return null;

  const w = Math.round(STUDENT_ATLAS_FRAME.width * MARINE_STUDENT_ATLAS_POSE.scale);
  const h = Math.round(STUDENT_ATLAS_FRAME.height * MARINE_STUDENT_ATLAS_POSE.scale);

  return (
    <div className={className} style={style} aria-hidden="true" title={label}>
      <canvas
        ref={canvasRef}
        width={w}
        height={h}
        className="mb-student-canvas"
        data-testid="marine-student-figure"
        data-atlas-row={MARINE_STUDENT_ATLAS_POSE.row}
        data-atlas-col={activeCol}
      />
    </div>
  );
}

export function MarineBiologistExperience({
  characterId,
  speechEnabled,
  suspended = false,
  onExit,
}: MarineBiologistExperienceProps) {
  const player = getStudentCharacter(characterId) ?? STUDENT_CHARACTERS[0];
  const visit = useMarineBiologistVisit({ speechEnabled, suspended });
  const {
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
  } = visit;

  const [assetsVersion, setAssetsVersion] = useState(0);
  const [cabinError, setCabinError] = useState(false);
  const [mentorImgError, setMentorImgError] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [walkToDeskStarted, setWalkToDeskStarted] = useState(reducedMotion);
  const [touchRipple, setTouchRipple] = useState<{ x: number; y: number; key: number } | null>(null);

  const viewportCanvasRef = useRef<HTMLCanvasElement>(null);
  const openScreenBtnRef = useRef<HTMLButtonElement>(null);
  const rippleTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Kabine girince yürüyüş geçişini bir kare sonra başlat (azaltılmış harekette anında masada)
  useEffect(() => {
    if (phase !== 'cabin') return;
    if (reducedMotion || studentArrivedAtDesk) {
      const raf = window.requestAnimationFrame(() => setWalkToDeskStarted(true));
      return () => window.cancelAnimationFrame(raf);
    }
    const raf = window.requestAnimationFrame(() => {
      setWalkToDeskStarted(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [phase, reducedMotion, studentArrivedAtDesk]);

  useEffect(() => {
    if (phase === 'cabin' && studentArrivedAtDesk) {
      openScreenBtnRef.current?.focus();
    }
  }, [phase, studentArrivedAtDesk]);

  useEffect(() => {
    return () => {
      if (rippleTimerRef.current !== null) {
        window.clearTimeout(rippleTimerRef.current);
      }
    };
  }, []);

  // Yalnızca bu mesleğe girildiğinde deniz varlık grubunu yükle
  useEffect(() => {
    let active = true;
    void preloadMarineBiologistAssets().then(() => {
      if (active) setAssetsVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, []);

  const cabinLoaded = !cabinError && hasWalkableImageLoaded(MARINE_CABIN_ASSET_URL);
  const mentorLoaded = !mentorImgError && hasWalkableImageLoaded(MARINE_MENTOR_ASSET_URL);
  const mapLoaded = !mapError && hasWalkableImageLoaded(MARINE_MAP_ASSET_URL);

  // Su altı kamera canvas çizimi (yalnızca viewport kırpığı; azaltılmış harekette statik)
  useEffect(() => {
    if (phase !== 'explore' || !activeAreaId) return;
    const canvas = viewportCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hintId = hintTarget?.creature.id ?? null;

    if (reducedMotion) {
      drawSceneToContext(
        ctx,
        canvas.width,
        canvas.height,
        activeAreaId,
        camera,
        0,
        true,
        hintId,
        true,
      );
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const renderFrame = (now: number) => {
      drawSceneToContext(
        ctx,
        canvas.width,
        canvas.height,
        activeAreaId,
        camera,
        now - start,
        false,
        hintId,
        true,
      );
      rafId = window.requestAnimationFrame(renderFrame);
    };
    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeAreaId, assetsVersion, camera, hintTarget, phase, reducedMotion]);

  // 360×270 bellek içi fotoğraf kırpığı oluştur (localStorage yok)
  const renderSnapshotDataUrl = useCallback((): string => {
    if (!activeAreaId || typeof document === 'undefined') return FALLBACK_DATA_URL;
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = MARINE_CAMERA_CONFIG.photoWidth;
      offscreen.height = MARINE_CAMERA_CONFIG.photoHeight;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return FALLBACK_DATA_URL;
      drawSceneToContext(
        ctx,
        offscreen.width,
        offscreen.height,
        activeAreaId,
        camera,
        0,
        true,
        null,
        false,
      );
      return offscreen.toDataURL('image/jpeg', 0.86);
    } catch {
      return FALLBACK_DATA_URL;
    }
  }, [activeAreaId, camera]);

  const handleCapture = useCallback(() => {
    capturePhoto(renderSnapshotDataUrl);
  }, [capturePhoto, renderSnapshotDataUrl]);

  // Klavye kısayolları: ok tuşları kamera, +/- yakınlaş, Space/Enter fotoğraf (explore modunda)
  useEffect(() => {
    if (phase !== 'explore' || !activeAreaId || suspended) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInteractiveTarget =
        target && (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT');

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        moveCamera(-MARINE_CAMERA_CONFIG.panStep, 0);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        moveCamera(MARINE_CAMERA_CONFIG.panStep, 0);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        moveCamera(0, -MARINE_CAMERA_CONFIG.panStep);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        moveCamera(0, MARINE_CAMERA_CONFIG.panStep);
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        zoomStep('in');
      } else if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        zoomStep('out');
      } else if ((event.key === ' ' || event.key === 'Enter') && !isInteractiveTarget) {
        event.preventDefault();
        handleCapture();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAreaId, handleCapture, moveCamera, phase, suspended, zoomStep]);

  // Kamera tuvali sürükleme / dokunma kaydırması
  const handleCanvasPointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    unlockAudio();
    dragRef.current = { active: true, lastX: event.clientX, lastY: event.clientY };
    if (!reducedMotion) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const rx = ((event.clientX - rect.left) / rect.width) * 100;
        const ry = ((event.clientY - rect.top) / rect.height) * 100;
        setTouchRipple({ x: rx, y: ry, key: Date.now() });
        if (rippleTimerRef.current !== null) {
          window.clearTimeout(rippleTimerRef.current);
        }
        rippleTimerRef.current = window.setTimeout(() => {
          rippleTimerRef.current = null;
          setTouchRipple(null);
        }, 420);
      }
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Tarayıcı emniyeti
    }
  };

  const handleCanvasPointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const canvas = viewportCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dxPx = event.clientX - dragRef.current.lastX;
    const dyPx = event.clientY - dragRef.current.lastY;
    dragRef.current.lastX = event.clientX;
    dragRef.current.lastY = event.clientY;
    if (rect.width > 0 && rect.height > 0) {
      moveCamera((-dxPx / rect.width) * 0.55, (-dyPx / rect.height) * 0.55);
    }
  };

  const handleCanvasPointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.active = false;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Emniyet
    }
  };

  const mentorCol = MENTOR_PORTRAIT_INDEX % CAREER_ATLAS.columns;
  const mentorRow = Math.floor(MENTOR_PORTRAIT_INDEX / CAREER_ATLAS.columns);
  const mapTitle = formatStudentMapTitle(player.label);
  const areaCreatures = useMemo(
    () => (activeAreaId ? getCreaturesInArea(activeAreaId) : []),
    [activeAreaId],
  );
  const matchedCreature = pendingCapture ? getMarineCreature(pendingCapture.creatureId) : null;
  const previousDuplicate = pendingCapture ? observations[pendingCapture.creatureId] : null;
  const selectedMapObservation = selectedMapCreatureId ? observations[selectedMapCreatureId] : null;
  const selectedMapCreature = selectedMapCreatureId
    ? getMarineCreature(selectedMapCreatureId)
    : null;

  // İpucu yön okunu belirle (canlı görüş alanının dışındaysa kenarda hafif parıltı yönü göster)
  const hintDirectionArrow = useMemo(() => {
    if (!hintTarget || hintTarget.inViewport) return null;
    if (Math.abs(hintTarget.dx) >= Math.abs(hintTarget.dy)) {
      return hintTarget.dx > 0 ? 'right' : 'left';
    }
    return hintTarget.dy > 0 ? 'down' : 'up';
  }, [hintTarget]);

  const isZoomedIn = camera.zoom >= MARINE_CAMERA_CONFIG.minPhotoZoom;

  return (
    <section
      className="mb-experience"
      aria-label={MARINE_BIOLOGIST_TEXT.sceneTitle}
      data-phase={phase}
      data-area={activeAreaId ?? 'none'}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      onPointerDownCapture={unlockAudio}
    >
      {/* Tekne kabini arka plan görseli (monitör açıkken tam arka plan; kabin aşamasında sahnenin kendisi gösterilir) */}
      {cabinLoaded && phase !== 'cabin' && (
        <img
          src={MARINE_CABIN_ASSET_URL}
          alt=""
          aria-hidden="true"
          className="mb-cabin-bg"
          onError={() => setCabinError(true)}
        />
      )}

      {/* Ekran okuyucu için canlı durum bildirimleri */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <div className="mb-shell">
        {/* Mentor konuşma balonu + portre + dinle + su altı ortam sesi düğmesi */}
        <div
          className="mb-mentor-bar"
          role="status"
          data-speaker-below={phase === 'cabin' ? 'true' : 'false'}
        >
          <span
            className="mb-mentor-portrait"
            aria-hidden="true"
            style={{
              backgroundImage: `url(${CAREER_ATLAS.url})`,
              backgroundSize: `${CAREER_ATLAS.columns * 100}% ${CAREER_ATLAS.rows * 100}%`,
              backgroundPosition: `${(mentorCol * 100) / (CAREER_ATLAS.columns - 1)}% ${(mentorRow * 100) / (CAREER_ATLAS.rows - 1)}%`,
            }}
          />
          <p className="mb-mentor-text">
            <strong className="mb-mentor-label">{MARINE_BIOLOGIST_TEXT.mentorLabel}</strong>{' '}
            <span>{mentorLine}</span>
          </p>
          <div className="mb-mentor-actions">
            <button
              type="button"
              className="mb-icon-btn"
              onClick={replayMentorLine}
              aria-label={MARINE_BIOLOGIST_TEXT.listenMentorAria}
              title={MARINE_BIOLOGIST_TEXT.listenMentorAria}
            >
              <Volume2 width={18} height={18} aria-hidden="true" />
              <span className="mb-btn-label-sm">Dinle</span>
            </button>
            <button
              type="button"
              className="mb-icon-btn"
              aria-label={`${ambientEnabled
                ? MARINE_BIOLOGIST_TEXT.ambientOnLabel
                : MARINE_BIOLOGIST_TEXT.ambientOffLabel}. ${MARINE_BIOLOGIST_TEXT.ambientToggleAria}`}
              onClick={toggleAmbient}
            >
              {ambientEnabled ? (
                <Waves width={18} height={18} aria-hidden="true" />
              ) : (
                <VolumeX width={18} height={18} aria-hidden="true" />
              )}
              <span className="mb-btn-label-sm">
                {ambientEnabled
                  ? MARINE_BIOLOGIST_TEXT.ambientOnLabel
                  : MARINE_BIOLOGIST_TEXT.ambientOffLabel}
              </span>
            </button>
          </div>
        </div>

        {/* Kabin girişi: öğrenci ekran kontrol masasına gelir ve düğmeye basıp ekranı açar */}
        {phase === 'cabin' ? (
          <div className="mb-cabin-stage-wrap" data-testid="marine-cabin-stage">
            <div
              className="mb-cabin-stage"
              role="region"
              aria-label={MARINE_BIOLOGIST_TEXT.cabinStageAria}
              style={{
                aspectRatio: `${CABIN_DESK_LAYOUT.aspectWidth} / ${CABIN_DESK_LAYOUT.aspectHeight}`,
                '--mb-cabin-aspect': CABIN_DESK_LAYOUT.aspectWidth / CABIN_DESK_LAYOUT.aspectHeight,
              } as CSSProperties}
            >
              {cabinLoaded ? (
                <img
                  src={MARINE_CABIN_ASSET_URL}
                  alt=""
                  aria-hidden="true"
                  className="mb-cabin-stage-img"
                  onError={() => setCabinError(true)}
                />
              ) : (
                <div className="mb-cabin-stage-fallback" aria-hidden="true" />
              )}

              {/* Kontrol masasındaki monitör dokunma alanı */}
              <button
                type="button"
                className="mb-cabin-monitor-hotspot"
                aria-label={MARINE_BIOLOGIST_TEXT.monitorHotspotAria}
                onClick={openControlScreen}
                style={{
                  left: `${CABIN_DESK_LAYOUT.monitorHotspot.x * 100}%`,
                  top: `${CABIN_DESK_LAYOUT.monitorHotspot.y * 100}%`,
                  width: `${CABIN_DESK_LAYOUT.monitorHotspot.w * 100}%`,
                  height: `${CABIN_DESK_LAYOUT.monitorHotspot.h * 100}%`,
                }}
              >
                <span className="mb-cabin-monitor-glow" aria-hidden="true" />
              </button>

              {/* Kontrol masasındaki ana güç düğmesi ("Ekranı Aç") */}
              <button
                ref={openScreenBtnRef}
                type="button"
                className="mb-console-power-btn"
                data-testid="marine-open-screen-btn"
                data-arrived={studentArrivedAtDesk ? 'true' : 'false'}
                onClick={openControlScreen}
                style={{
                  left: `${CABIN_DESK_LAYOUT.consoleButton.x * 100}%`,
                  top: `${CABIN_DESK_LAYOUT.consoleButton.y * 100}%`,
                }}
              >
                <span className="mb-console-power-ring" aria-hidden="true" />
                <Power width={20} height={20} aria-hidden="true" />
                <span>{MARINE_BIOLOGIST_TEXT.openScreenButton}</span>
              </button>

              {/* Deniz Biyoloğu: öğrencinin yanında ayakta durur ve konuşmasını yapar */}
              {mentorLoaded && (
                <img
                  src={MARINE_MENTOR_ASSET_URL}
                  alt="Deniz biyoloğu"
                  className="mb-cabin-mentor"
                  data-testid="marine-cabin-mentor"
                  style={{
                    left: `${CABIN_DESK_LAYOUT.mentorStanding.x * 100}%`,
                    top: `${CABIN_DESK_LAYOUT.mentorStanding.y * 100}%`,
                  }}
                  onError={() => setMentorImgError(true)}
                />
              )}

              {/* Öğrenci karakteri: girişten kontrol masasına yürür ve masanın önünde durur */}
              <StudentCabinFigure
                atlasUrl={player.atlasUrl}
                label={player.label}
                walking={!studentArrivedAtDesk}
                reducedMotion={reducedMotion}
                className="mb-cabin-walker"
                style={{
                  left: `${(walkToDeskStarted ? CABIN_DESK_LAYOUT.studentAtDesk.x : CABIN_DESK_LAYOUT.studentStart.x) * 100}%`,
                  top: `${(walkToDeskStarted ? CABIN_DESK_LAYOUT.studentAtDesk.y : CABIN_DESK_LAYOUT.studentStart.y) * 100}%`,
                  transitionDuration: reducedMotion
                    ? '0ms'
                    : `${CABIN_DESK_LAYOUT.walkDurationMs}ms`,
                }}
              />
            </div>
            <p className="mb-cabin-hint-pill">{MARINE_BIOLOGIST_TEXT.openScreenHint}</p>
          </div>
        ) : (
        /* Ana kamera ekranı kabuğu (kabin monitörü — kontrol masası ekranı) */
        <div className="mb-monitor-frame" data-testid="marine-monitor-frame">
          <span className="mb-monitor-dial" aria-hidden="true" />
          {/* Sol şerit: 3 gözlem alanı küçük resmi + Haritam + Masaya dön */}
          <nav
            className="mb-area-sidebar"
            aria-label={MARINE_BIOLOGIST_TEXT.areasNavLabel}
          >
            {MARINE_AREAS.map((area) => {
              const isSelected = activeAreaId === area.id && phase !== 'map';
              const areaThumbLoaded = hasWalkableImageLoaded(area.panoramaUrl);
              return (
                <button
                  key={area.id}
                  type="button"
                  className="mb-area-thumb-btn"
                  aria-pressed={isSelected}
                  data-area-id={area.id}
                  onClick={() => selectArea(area.id)}
                >
                  <span
                    className="mb-area-thumb-preview"
                    aria-hidden="true"
                    style={
                      areaThumbLoaded
                        ? {
                            backgroundImage: `url(${area.panoramaUrl})`,
                            backgroundPosition: `${area.thumbnailCrop.x}% ${area.thumbnailCrop.y}%`,
                          }
                        : { background: area.placeholderGradient }
                    }
                  />
                  <span className="mb-area-thumb-label">{area.label}</span>
                </button>
              );
            })}

            {mapUnlocked && (
              <button
                type="button"
                className="mb-map-shortcut-btn"
                aria-pressed={phase === 'map'}
                onClick={openMyMap}
              >
                <MapIcon width={20} height={20} aria-hidden="true" />
                <span>{MARINE_BIOLOGIST_TEXT.myMapButton}</span>
              </button>
            )}

            <button
              type="button"
              className="mb-back-desk-btn"
              onClick={returnToCabinDesk}
            >
              <Monitor width={18} height={18} aria-hidden="true" />
              <span>{MARINE_BIOLOGIST_TEXT.backToCabinButton}</span>
            </button>
          </nav>

          {/* Sağ ana çalışma alanı: Açılış / Kamera / Tanı / Tekrar / Haritaya Yerleştir / Haritam */}
          <div className="mb-monitor-main">
            {phase === 'opening' && (
              <div className="mb-opening-panel">
                <Compass width={42} height={42} className="mb-opening-icon" aria-hidden="true" />
                <h2 className="mb-opening-title">{MARINE_BIOLOGIST_TEXT.activityTitle}</h2>
                <p className="mb-opening-desc">{MARINE_BIOLOGIST_TEXT.emptyAreaPrompt}</p>
              </div>
            )}

            {phase === 'explore' && activeAreaId && (
              <div className="mb-explore-view">
                <div className="mb-viewport-wrap">
                  <canvas
                    ref={viewportCanvasRef}
                    width={VIEWPORT_CANVAS_W}
                    height={VIEWPORT_CANVAS_H}
                    tabIndex={0}
                    role="img"
                    aria-label={`${MARINE_BIOLOGIST_TEXT.cameraCanvasAria}: ${getMarineArea(activeAreaId).label}, yakınlaşma ${camera.zoom.toFixed(1)}×`}
                    className="mb-viewport-canvas"
                    data-testid="marine-camera-canvas"
                    data-zoom={camera.zoom.toFixed(2)}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    onPointerCancel={handleCanvasPointerUp}
                  />

                  {flashActive && <div className="mb-shutter-flash" aria-hidden="true" />}

                  {touchRipple && !reducedMotion && (
                    <span
                      key={touchRipple.key}
                      className="mb-touch-ripple"
                      aria-hidden="true"
                      style={{ left: `${touchRipple.x}%`, top: `${touchRipple.y}%` }}
                    />
                  )}

                  {hintDirectionArrow && (
                    <span
                      className={`mb-hint-edge mb-hint-edge-${hintDirectionArrow}`}
                      aria-hidden="true"
                    >
                      {hintDirectionArrow === 'left' && <ArrowLeft width={22} height={22} />}
                      {hintDirectionArrow === 'right' && <ArrowRight width={22} height={22} />}
                      {hintDirectionArrow === 'up' && <ArrowUp width={22} height={22} />}
                      {hintDirectionArrow === 'down' && <ArrowDown width={22} height={22} />}
                    </span>
                  )}

                  <span className="mb-zoom-pill" aria-hidden="true">
                    {camera.zoom.toFixed(1)}×
                  </span>
                </div>

                {/* Kamera yön, yakınlaşma, fotoğraf çek ve ipucu düğmeleri (tümü ≥48 px) */}
                <div
                  className="mb-camera-toolbar"
                  role="group"
                  aria-label={MARINE_BIOLOGIST_TEXT.cameraControlsLabel}
                >
                  <div className="mb-pan-group">
                    <button
                      type="button"
                      className="mb-ctrl-btn"
                      aria-label={MARINE_BIOLOGIST_TEXT.panLabels.left}
                      onClick={() => moveCamera(-MARINE_CAMERA_CONFIG.panStep, 0)}
                    >
                      <ArrowLeft width={20} height={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="mb-ctrl-btn"
                      aria-label={MARINE_BIOLOGIST_TEXT.panLabels.up}
                      onClick={() => moveCamera(0, -MARINE_CAMERA_CONFIG.panStep)}
                    >
                      <ArrowUp width={20} height={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="mb-ctrl-btn"
                      aria-label={MARINE_BIOLOGIST_TEXT.panLabels.down}
                      onClick={() => moveCamera(0, MARINE_CAMERA_CONFIG.panStep)}
                    >
                      <ArrowDown width={20} height={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="mb-ctrl-btn"
                      aria-label={MARINE_BIOLOGIST_TEXT.panLabels.right}
                      onClick={() => moveCamera(MARINE_CAMERA_CONFIG.panStep, 0)}
                    >
                      <ArrowRight width={20} height={20} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mb-action-group">
                    <button
                      type="button"
                      className="mb-ctrl-btn mb-zoom-btn"
                      aria-pressed={isZoomedIn}
                      onClick={toggleZoom}
                    >
                      {isZoomedIn ? (
                        <ZoomOut width={19} height={19} aria-hidden="true" />
                      ) : (
                        <ZoomIn width={19} height={19} aria-hidden="true" />
                      )}
                      <span>
                        {isZoomedIn
                          ? MARINE_BIOLOGIST_TEXT.zoomOutButton
                          : MARINE_BIOLOGIST_TEXT.zoomInButton}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="mb-ctrl-btn mb-hint-btn"
                      onClick={triggerHint}
                    >
                      <Lightbulb width={19} height={19} aria-hidden="true" />
                      <span>{MARINE_BIOLOGIST_TEXT.hintButton}</span>
                    </button>

                    <button
                      type="button"
                      className="mb-capture-btn"
                      onClick={handleCapture}
                    >
                      <Camera width={20} height={20} aria-hidden="true" />
                      <span>{MARINE_BIOLOGIST_TEXT.takePhotoButton}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {(phase === 'identify' || phase === 'identify_matched') && pendingCapture && (
              <div className="mb-identify-view" data-testid="marine-identify-step">
                <div className="mb-photo-stage">
                  <img
                    src={pendingCapture.photoDataUrl}
                    alt="Çektiğin su altı fotoğrafı"
                    className="mb-captured-photo"
                  />
                  {highlightedTrait && (
                    <p className="mb-trait-callout" role="status">
                      <Lightbulb width={18} height={18} aria-hidden="true" />
                      <span>{highlightedTrait}</span>
                    </p>
                  )}
                </div>

                {phase === 'identify' ? (
                  <div
                    className="mb-creature-cards"
                    role="group"
                    aria-label="Bu alandaki canlı kartları"
                  >
                    {areaCreatures.map((creature) => (
                      <button
                        key={creature.id}
                        type="button"
                        className="mb-creature-card"
                        data-testid={`creature-card-${creature.id}`}
                        onClick={() => chooseCreatureCard(creature.id)}
                      >
                        <img
                          src={creature.spriteUrl}
                          alt=""
                          aria-hidden="true"
                          className="mb-creature-card-img"
                        />
                        <span className="mb-creature-card-name">{creature.displayName}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  matchedCreature && (
                    <div className="mb-repeat-box" data-testid="marine-repeat-box">
                      <div className="mb-repeat-row">
                        <span className="mb-repeat-tag">
                          {MARINE_BIOLOGIST_TEXT.repeatTogetherLabel}
                        </span>
                        <strong className="mb-repeat-name">{matchedCreature.displayName}</strong>
                        <button
                          type="button"
                          className="mb-ctrl-btn"
                          onClick={speakMatchedCreatureName}
                        >
                          <Volume2 width={18} height={18} aria-hidden="true" />
                          <span>{MARINE_BIOLOGIST_TEXT.repeatSpeakButton}</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        className="mb-primary-btn"
                        onClick={proceedToMapPlacement}
                      >
                        <MapPin width={20} height={20} aria-hidden="true" />
                        <span>{MARINE_BIOLOGIST_TEXT.continueToMapButton}</span>
                      </button>
                    </div>
                  )
                )}
              </div>
            )}

            {phase === 'duplicate' && pendingCapture && previousDuplicate && (
              <div className="mb-duplicate-view" data-testid="marine-duplicate-step">
                <div className="mb-duplicate-photos">
                  <figure className="mb-duplicate-card">
                    <img
                      src={previousDuplicate.photoDataUrl}
                      alt={MARINE_BIOLOGIST_TEXT.duplicateOldLabel}
                      className="mb-duplicate-img"
                    />
                    <figcaption>{MARINE_BIOLOGIST_TEXT.duplicateOldLabel}</figcaption>
                  </figure>
                  <figure className="mb-duplicate-card">
                    <img
                      src={pendingCapture.photoDataUrl}
                      alt={MARINE_BIOLOGIST_TEXT.duplicateNewLabel}
                      className="mb-duplicate-img"
                    />
                    <figcaption>{MARINE_BIOLOGIST_TEXT.duplicateNewLabel}</figcaption>
                  </figure>
                </div>
                <div className="mb-duplicate-actions">
                  <button
                    type="button"
                    className="mb-primary-btn"
                    onClick={() => handleDuplicateDecision('save_new')}
                  >
                    <Check width={19} height={19} aria-hidden="true" />
                    <span>{MARINE_BIOLOGIST_TEXT.saveNewPhotoButton}</span>
                  </button>
                  <button
                    type="button"
                    className="mb-secondary-btn"
                    onClick={() => handleDuplicateDecision('keep_old')}
                  >
                    <span>{MARINE_BIOLOGIST_TEXT.keepOldPhotoButton}</span>
                  </button>
                </div>
              </div>
            )}

            {(phase === 'place' || phase === 'map') && (
              <div
                className="mb-map-view"
                data-testid={phase === 'place' ? 'marine-place-step' : 'marine-map-view'}
              >
                {phase === 'map' && (
                  <header className="mb-map-header">
                    <MapIcon width={20} height={20} aria-hidden="true" />
                    <h2 className="mb-map-title">{mapTitle}</h2>
                  </header>
                )}

                <div
                  className="mb-map-board"
                  role="region"
                  aria-label={MARINE_BIOLOGIST_TEXT.mapAriaLabel}
                >
                  {mapLoaded ? (
                    <img
                      src={MARINE_MAP_ASSET_URL}
                      alt=""
                      aria-hidden="true"
                      className="mb-map-img"
                      onError={() => setMapError(true)}
                    />
                  ) : (
                    <div className="mb-map-placeholder" aria-hidden="true" />
                  )}

                  {/* Adım 3: Haritada 3 tıklanabilir / klavye odaklanabilir bölge */}
                  {phase === 'place' &&
                    MARINE_AREAS.map((area) => {
                      const isGlowing = highlightedMapZone === area.id;
                      return (
                        <button
                          key={area.id}
                          type="button"
                          className="mb-map-zone-btn"
                          data-testid={`map-zone-${area.id}`}
                          data-highlighted={isGlowing ? 'true' : undefined}
                          style={{
                            left: `${area.mapRegion.x * 100}%`,
                            top: `${area.mapRegion.y * 100}%`,
                            width: `${area.mapRegion.w * 100}%`,
                            height: `${area.mapRegion.h * 100}%`,
                          }}
                          aria-label={`${area.label} — ${MARINE_BIOLOGIST_TEXT.placeHereButton}`}
                          onClick={() => placeOnMapZone(area.id)}
                        >
                          <span className="mb-map-zone-pill">
                            <MapPin width={14} height={14} aria-hidden="true" />
                            <span>{area.label}</span>
                            <span className="mb-map-zone-cta">
                              {MARINE_BIOLOGIST_TEXT.placeHereButton}
                            </span>
                          </span>
                        </button>
                      );
                    })}

                  {/* Kaydedilen gözlemlerin harita işaretçileri */}
                  {observationList.map((obs) => {
                    const area = getMarineArea(obs.areaId);
                    const creatures = getCreaturesInArea(obs.areaId);
                    const slotIdx = Math.max(
                      0,
                      creatures.findIndex((item) => item.id === obs.creatureId),
                    );
                    const slot = area.mapMarkerSlots[slotIdx] ?? area.mapMarkerSlots[0];
                    const creature = getMarineCreature(obs.creatureId);

                    if (phase === 'place') {
                      return (
                        <span
                          key={obs.creatureId}
                          className="mb-map-pin-static"
                          style={{ left: `${slot.x * 100}%`, top: `${slot.y * 100}%` }}
                          aria-hidden="true"
                        >
                          <img src={obs.photoDataUrl} alt="" className="mb-map-pin-thumb" />
                        </span>
                      );
                    }

                    return (
                      <button
                        key={obs.creatureId}
                        type="button"
                        className="mb-map-pin-btn"
                        data-testid={`map-pin-${obs.creatureId}`}
                        data-selected={selectedMapCreatureId === obs.creatureId ? 'true' : undefined}
                        style={{ left: `${slot.x * 100}%`, top: `${slot.y * 100}%` }}
                        aria-label={`${creature.displayName} gözlemini aç`}
                        onClick={() => setSelectedMapCreatureId(obs.creatureId)}
                      >
                        <img
                          src={obs.photoDataUrl}
                          alt=""
                          aria-hidden="true"
                          className="mb-map-pin-thumb"
                        />
                        <span className="mb-map-pin-name">{creature.displayName}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Haritam'da seçili işaretçinin ayrıntı kartı */}
                {phase === 'map' && selectedMapObservation && selectedMapCreature && (
                  <div className="mb-map-detail-card" data-testid="marine-map-detail">
                    <img
                      src={selectedMapObservation.photoDataUrl}
                      alt={selectedMapCreature.displayName}
                      className="mb-map-detail-photo"
                    />
                    <div className="mb-map-detail-copy">
                      <h3 className="mb-map-detail-name">{selectedMapCreature.displayName}</h3>
                      <p className="mb-map-detail-info">{selectedMapCreature.info}</p>
                    </div>
                    <button
                      type="button"
                      className="mb-ctrl-btn"
                      onClick={() => setSelectedMapCreatureId(null)}
                      aria-label={MARINE_BIOLOGIST_TEXT.closeCardButton}
                    >
                      <X width={18} height={18} aria-hidden="true" />
                    </button>
                  </div>
                )}

                {phase === 'map' && (
                  <div className="mb-map-footer">
                    <button
                      type="button"
                      className="mb-primary-btn"
                      onClick={continueObserving}
                    >
                      <Camera width={19} height={19} aria-hidden="true" />
                      <span>{MARINE_BIOLOGIST_TEXT.continueObservingButton}</span>
                    </button>
                    <button
                      type="button"
                      className="mb-secondary-btn"
                      onClick={onExit}
                    >
                      <DoorOpen width={19} height={19} aria-hidden="true" />
                      <span>{MARINE_BIOLOGIST_TEXT.returnClassButton}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Ekran açıkken seçilen öğrenci karakteri sağ altta kamera ekranına bakar */}
      {phase !== 'cabin' && (
        <StudentCabinFigure
          atlasUrl={player.atlasUrl}
          label={player.label}
          reducedMotion={reducedMotion}
        />
      )}
      <p className="voice-credit">{MARINE_VOICE_CREDIT}</p>
    </section>
  );
}
