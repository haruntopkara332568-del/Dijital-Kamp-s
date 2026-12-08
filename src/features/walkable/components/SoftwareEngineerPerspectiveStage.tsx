import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, MapPin } from 'lucide-react';
import { SeljukStarMotif } from '@/src/components/svg/SeljukStarMotif';
import {
  ROBOT_DIRECTION_LABELS,
  SOFTWARE_ENGINEER_TEXT,
  type GridCoord,
  type RobotDirection,
  type RobotLevelConfig,
} from '@/src/data/softwareEngineerContent';
import {
  COURTYARD_BG_CONFIG,
  COURTYARD_PERSPECTIVE_QUAD,
  WORKSHOP_PLAQUE_ANCHOR,
  type NormalizedPoint,
} from '@/src/data/softwareEngineerStageConfig';
import {
  SOFTWARE_ENGINEER_BENCH_ASSET_URL,
  SOFTWARE_ENGINEER_BG_ASSET_URL,
  SOFTWARE_ENGINEER_ROBOT_BACK_ASSET_URL,
  SOFTWARE_ENGINEER_ROBOT_FRONT_ASSET_URL,
  SOFTWARE_ENGINEER_ROBOT_SIDE_ASSET_URL,
  SOFTWARE_ENGINEER_STONE_ASSET_URL,
} from '../engine/assetLoader';
import {
  createQuadHomography,
  projectCellCenterAndScale,
  projectCellQuad,
  projectCoverAnchor,
  projectNormalized,
} from '../engine/courtyardPerspective';

export interface PerspectiveAssetsAvailability {
  background: boolean;
  stone: boolean;
  bench: boolean;
  robotBack: boolean;
  robotSide: boolean;
  robotFront: boolean;
}

export interface SoftwareEngineerPerspectiveStageProps {
  level: RobotLevelConfig;
  robotPosition: GridCoord;
  robotDirection: RobotDirection;
  visitedPath: readonly GridCoord[];
  isCompleted: boolean;
  reducedMotion: boolean;
  assets: PerspectiveAssetsAvailability;
  onAssetError: (key: keyof PerspectiveAssetsAvailability) => void;
}

const WALK_DURATION_MS = 340;
const DEFAULT_STAGE_SIZE = { width: 1024, height: 500 };

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function toStagePoints(
  points: readonly NormalizedPoint[],
  width: number,
  height: number,
): string {
  return points
    .map((pt) => `${(pt.x * width).toFixed(1)},${(pt.y * height).toFixed(1)}`)
    .join(' ');
}

function DirectionArrowBadge({ direction }: { direction: RobotDirection }) {
  if (direction === 'up') return <ArrowUp width={12} height={12} strokeWidth={3} aria-hidden="true" />;
  if (direction === 'right') return <ArrowRight width={12} height={12} strokeWidth={3} aria-hidden="true" />;
  if (direction === 'down') return <ArrowDown width={12} height={12} strokeWidth={3} aria-hidden="true" />;
  return <ArrowLeft width={12} height={12} strokeWidth={3} aria-hidden="true" />;
}

export function SoftwareEngineerPerspectiveStage({
  level,
  robotPosition,
  robotDirection,
  visitedPath,
  isCompleted,
  reducedMotion,
  assets,
  onAssetError,
}: SoftwareEngineerPerspectiveStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState(DEFAULT_STAGE_SIZE);
  const [visualPos, setVisualPos] = useState<GridCoord>(() => ({ ...robotPosition }));
  const visualPosRef = useRef<GridCoord>({ ...robotPosition });
  const rafRef = useRef<number | null>(null);

  // Sahne boyutunu izle (16:9 tahta ve 390 px telefon için canlı hizalama)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize((prev) =>
          Math.abs(prev.width - rect.width) < 1 && Math.abs(prev.height - rect.height) < 1
            ? prev
            : { width: rect.width, height: rect.height },
        );
      }
    };

    const frame = window.requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(el);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, []);

  // Hücre uzayında yürüme animasyonu: yalnızca hareket sırasında çalışır, her karede perspektife projekte edilir
  useEffect(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const from = visualPosRef.current;
    const dx = robotPosition.x - from.x;
    const dy = robotPosition.y - from.y;
    const distance = Math.hypot(dx, dy);

    // Hareketi azaltma açıksa, yer değişmediyse veya sıfırlamada (uzun sıçrama) anında konumlan
    if (reducedMotion || distance < 0.001 || distance > 1.5) {
      const snapped = { x: robotPosition.x, y: robotPosition.y };
      visualPosRef.current = snapped;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        setVisualPos(snapped);
      });
      return () => {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }

    const startTime = performance.now();
    const startX = from.x;
    const startY = from.y;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / WALK_DURATION_MS);
      const eased = easeOutCubic(progress);
      const next = {
        x: startX + dx * eased,
        y: startY + dy * eased,
      };
      visualPosRef.current = next;
      setVisualPos(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [reducedMotion, robotPosition.x, robotPosition.y]);

  const activeVisualPos = reducedMotion ? robotPosition : visualPos;

  const homography = useMemo(
    () => createQuadHomography(COURTYARD_PERSPECTIVE_QUAD),
    [],
  );

  const visitedSet = useMemo(() => {
    const keys = new Set<string>();
    for (const point of visitedPath) {
      keys.add(`${point.x},${point.y}`);
    }
    return keys;
  }, [visitedPath]);

  const { width: stageW, height: stageH } = stageSize;

  // Arka plandaki taç kapı üstündeki "Tasarım Atölyesi" çini levhası konumu
  const plaqueRect = useMemo(
    () =>
      projectCoverAnchor(
        stageW,
        stageH,
        COURTYARD_BG_CONFIG.naturalWidth,
        COURTYARD_BG_CONFIG.naturalHeight,
        COURTYARD_BG_CONFIG.focalX,
        COURTYARD_BG_CONFIG.focalY,
        WORKSHOP_PLAQUE_ANCHOR.u,
        WORKSHOP_PLAQUE_ANCHOR.v,
        WORKSHOP_PLAQUE_ANCHOR.widthFraction,
      ),
    [stageH, stageW],
  );

  // 5x5 perspektif hücre çokgenleri
  const projectedCells = useMemo(() => {
    const list: Array<{
      x: number;
      y: number;
      points: string;
      isStart: boolean;
      isGoal: boolean;
      isBench: boolean;
    }> = [];
    for (let row = 0; row < level.rows; row += 1) {
      for (let col = 0; col < level.cols; col += 1) {
        const quad = projectCellQuad(homography, col, row, level.cols, level.rows);
        list.push({
          x: col,
          y: row,
          points: toStagePoints(quad, stageW, stageH),
          isStart: col === level.start.x && row === level.start.y,
          isGoal: col === level.goal.x && row === level.goal.y,
          isBench: col === level.bench.x && row === level.bench.y,
        });
      }
    }
    return list;
  }, [homography, level, stageH, stageW]);

  // Alçak ahşap zemin kenarlığı (dörtgenin dış çevresi)
  const borderGeometry = useMemo(() => {
    const tl = projectNormalized(homography, 0, 0);
    const tr = projectNormalized(homography, 1, 0);
    const br = projectNormalized(homography, 1, 1);
    const bl = projectNormalized(homography, 0, 1);

    const padXTop = 0.012;
    const padXBot = 0.018;
    const railLiftTop = 0.016;
    const railDropBot = 0.018;
    const frontThickness = 0.022;

    const oTL = { x: tl.x - padXTop, y: tl.y - railLiftTop };
    const oTR = { x: tr.x + padXTop, y: tr.y - railLiftTop };
    const oBR = { x: br.x + padXBot, y: br.y + railDropBot };
    const oBL = { x: bl.x - padXBot, y: bl.y + railDropBot };

    return {
      topBeam: toStagePoints([oTL, oTR, tr, tl], stageW, stageH),
      leftBeam: toStagePoints([oTL, tl, bl, oBL], stageW, stageH),
      rightBeam: toStagePoints([tr, oTR, oBR, br], stageW, stageH),
      bottomBeam: toStagePoints([bl, br, oBR, oBL], stageW, stageH),
      frontFace: toStagePoints(
        [
          oBL,
          oBR,
          { x: oBR.x, y: Math.min(0.995, oBR.y + frontThickness) },
          { x: oBL.x, y: Math.min(0.995, oBL.y + frontThickness) },
        ],
        stageW,
        stageH,
      ),
      innerOutline: toStagePoints([tl, tr, br, bl], stageW, stageH),
    };
  }, [homography, stageH, stageW]);

  // Ziyaret edilen karoların merkezlerinden geçen parlayan mavi noktalı yol
  const projectedTrail = useMemo(() => {
    return visitedPath.map((pt) => {
      const m = projectCellCenterAndScale(homography, pt.x, pt.y, level.cols, level.rows);
      return {
        x: m.x * stageW,
        y: m.y * stageH,
        radius: Math.max(3.5, m.cellWidth * stageW * 0.055),
      };
    });
  }, [homography, level.cols, level.rows, stageH, stageW, visitedPath]);

  const trailPolylinePoints = projectedTrail
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');

  // Başlangıç pin elipsi, hedef elipsi ve hedef bayrağı (robot ve bankla çakışmaz)
  const startMetrics = useMemo(
    () => projectCellCenterAndScale(homography, level.start.x, level.start.y, level.cols, level.rows),
    [homography, level.cols, level.rows, level.start.x, level.start.y],
  );
  const startPinAnchor = useMemo(
    () => projectCellCenterAndScale(homography, level.start.x - 0.34, level.start.y + 0.14, level.cols, level.rows),
    [homography, level.cols, level.rows, level.start.x, level.start.y],
  );
  const goalMetrics = useMemo(
    () => projectCellCenterAndScale(homography, level.goal.x, level.goal.y, level.cols, level.rows),
    [homography, level.cols, level.rows, level.goal.x, level.goal.y],
  );
  const goalFlagMetrics = useMemo(
    () => projectCellCenterAndScale(homography, level.goal.x + 0.54, level.goal.y - 0.14, level.cols, level.rows),
    [homography, level.cols, level.rows, level.goal.x, level.goal.y],
  );

  // Bank ve robot projeksiyonları (derinliğe göre ölçeklenir)
  const benchMetrics = useMemo(
    () => projectCellCenterAndScale(homography, level.bench.x, level.bench.y, level.cols, level.rows),
    [homography, level.bench.x, level.bench.y, level.cols, level.rows],
  );
  const robotMetrics = useMemo(
    () => projectCellCenterAndScale(homography, activeVisualPos.x, activeVisualPos.y, level.cols, level.rows),
    [activeVisualPos.x, activeVisualPos.y, homography, level.cols, level.rows],
  );

  const benchWidthPx = Math.max(44, benchMetrics.cellWidth * stageW * 0.92);
  const robotWidthPx = Math.max(36, robotMetrics.cellWidth * stageW * (robotDirection === 'left' || robotDirection === 'right' ? 0.72 : 0.58));
  const robotSpriteUrl =
    robotDirection === 'up'
      ? SOFTWARE_ENGINEER_ROBOT_BACK_ASSET_URL
      : robotDirection === 'down'
        ? SOFTWARE_ENGINEER_ROBOT_FRONT_ASSET_URL
        : SOFTWARE_ENGINEER_ROBOT_SIDE_ASSET_URL;
  const robotAssetKey: keyof PerspectiveAssetsAvailability =
    robotDirection === 'up'
      ? 'robotBack'
      : robotDirection === 'down'
        ? 'robotFront'
        : 'robotSide';
  const isRobotMirrored = robotDirection === 'left';

  const robotAriaLabel = `${SOFTWARE_ENGINEER_TEXT.robotLabel}, yön: ${ROBOT_DIRECTION_LABELS[robotDirection]}`;

  // Derinliğe göre çizim sırası (arkadaki önce, öndeki sonra)
  const actors = [
    { id: 'goalFlag' as const, depthY: goalFlagMetrics.y },
    { id: 'bench' as const, depthY: benchMetrics.y },
    { id: 'robot' as const, depthY: robotMetrics.y },
  ].sort((a, b) => a.depthY - b.depthY);

  // Başlangıç etiketi tahta dışına taşmadan alt kenar boyunca hizalanır
  const startLabelLeftPx = Math.max(54, Math.min(stageW - 54, startMetrics.x * stageW));
  const startLabelTopPx = Math.min(stageH - 14, (startMetrics.y + startMetrics.cellHeight * 0.56) * stageH);

  // Hedef bayrağı genişlik/yükseklik ölçeği
  const flagHeightPx = Math.max(30, Math.min(54, goalMetrics.cellWidth * stageW * 0.46));

  return (
    <div
      ref={stageRef}
      className="se-perspective-stage"
      role="region"
      aria-label={SOFTWARE_ENGINEER_TEXT.gridAriaLabel}
    >
      {/* Tam sahne Selçuklu avlusu arka planı */}
      {assets.background && (
        <img
          src={SOFTWARE_ENGINEER_BG_ASSET_URL}
          alt=""
          aria-hidden="true"
          className="se-stage-bg"
          onError={() => onAssetError('background')}
        />
      )}

      {/* Arka plandaki taç kapı üstünde koddan çizilen "Tasarım Atölyesi" çini levhası */}
      <div
        className="se-workshop-plaque"
        style={{
          left: `${Math.max(72, Math.min(stageW - 72, plaqueRect.left)).toFixed(1)}px`,
          top: `${Math.max(56, Math.min(stageH * 0.44, plaqueRect.top)).toFixed(1)}px`,
          minWidth: `${Math.max(108, Math.min(210, plaqueRect.width)).toFixed(0)}px`,
        }}
      >
        <svg viewBox="0 0 24 24" className="se-plaque-star" aria-hidden="true">
          <SeljukStarMotif
            cx={12}
            cy={12}
            radius={9.5}
            fill="var(--seljuk-turquoise-bright)"
            stroke="var(--seljuk-teal-shade)"
            innerFill="var(--sandstone-gold-soft)"
            accentFill="var(--seljuk-teal)"
          />
        </svg>
        <span className="se-plaque-label">{SOFTWARE_ENGINEER_TEXT.workshopTitle}</span>
        <svg viewBox="0 0 24 24" className="se-plaque-star" aria-hidden="true">
          <SeljukStarMotif
            cx={12}
            cy={12}
            radius={9.5}
            fill="var(--seljuk-turquoise-bright)"
            stroke="var(--seljuk-teal-shade)"
            innerFill="var(--sandstone-gold-soft)"
            accentFill="var(--seljuk-teal)"
          />
        </svg>
      </div>

      {/* Perspektifli 5x5 taş zemin, alçak ahşap kenarlık, başlangıç/hedef zemin işaretleri ve parlayan mavi iz */}
      <svg
        className="se-perspective-svg"
        viewBox={`0 0 ${stageW} ${stageH}`}
        preserveAspectRatio="none"
        data-testid="robot-grid"
        aria-hidden="true"
      >
        <defs>
          {assets.stone && (
            <pattern
              id="se-courtyard-stone-pattern"
              patternUnits="userSpaceOnUse"
              width="144"
              height="144"
            >
              <image
                href={SOFTWARE_ENGINEER_STONE_ASSET_URL}
                width="144"
                height="144"
                preserveAspectRatio="xMidYMid slice"
              />
            </pattern>
          )}
          <linearGradient id="se-wood-rail-top" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c58c4f" />
            <stop offset="100%" stopColor="#8d5827" />
          </linearGradient>
          <linearGradient id="se-wood-rail-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6f411a" />
            <stop offset="100%" stopColor="#4c2b10" />
          </linearGradient>
        </defs>

        {/* Alçak ahşap zemin kenarlığı */}
        <g className="se-wood-border">
          <polygon points={borderGeometry.topBeam} fill="url(#se-wood-rail-top)" stroke="#5b3414" strokeWidth="1.2" />
          <polygon points={borderGeometry.leftBeam} fill="url(#se-wood-rail-top)" stroke="#5b3414" strokeWidth="1.2" />
          <polygon points={borderGeometry.rightBeam} fill="url(#se-wood-rail-top)" stroke="#5b3414" strokeWidth="1.2" />
          <polygon points={borderGeometry.bottomBeam} fill="url(#se-wood-rail-top)" stroke="#5b3414" strokeWidth="1.2" />
          <polygon points={borderGeometry.frontFace} fill="url(#se-wood-rail-front)" stroke="#3e220b" strokeWidth="1.2" />
        </g>

        {/* 5x5 perspektif karoları (yarı saydam taş dokulu + ince açık çizgiler) */}
        <g>
          {projectedCells.map((cell) => {
            const isVisited = visitedPath.length > 1 && visitedSet.has(`${cell.x},${cell.y}`);
            const isAlt = (cell.x + cell.y) % 2 === 1;
            return (
              <g key={`${cell.x}-${cell.y}`} data-coord={`${cell.x},${cell.y}`}>
                <polygon
                  points={cell.points}
                  fill={assets.stone ? 'url(#se-courtyard-stone-pattern)' : '#efe3cc'}
                  fillOpacity={assets.stone ? (isAlt ? 0.36 : 0.26) : (isAlt ? 0.56 : 0.44)}
                  stroke="rgba(255, 246, 224, 0.72)"
                  strokeWidth="1.35"
                />
                {isVisited && (
                  <polygon
                    points={cell.points}
                    fill="rgba(46, 152, 232, 0.42)"
                    stroke="rgba(186, 236, 255, 0.92)"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}
          <polygon
            points={borderGeometry.innerOutline}
            fill="none"
            stroke="rgba(104, 64, 29, 0.65)"
            strokeWidth="1.8"
          />
        </g>

        {/* Başlangıç hücresinde zeminde pin işaretli elips */}
        <ellipse
          cx={startMetrics.x * stageW}
          cy={startMetrics.y * stageH}
          rx={startMetrics.cellWidth * stageW * 0.36}
          ry={startMetrics.cellHeight * stageH * 0.34}
          fill="rgba(14, 118, 138, 0.22)"
          stroke="var(--seljuk-teal)"
          strokeWidth="2.2"
          strokeDasharray="6 4"
        />

        {/* Hedef hücresinde zeminde elips işareti */}
        <ellipse
          cx={goalMetrics.x * stageW}
          cy={goalMetrics.y * stageH}
          rx={goalMetrics.cellWidth * stageW * 0.38}
          ry={goalMetrics.cellHeight * stageH * 0.36}
          fill={isCompleted ? 'rgba(45, 115, 80, 0.36)' : 'rgba(45, 115, 80, 0.22)'}
          stroke="var(--courtyard-sage)"
          strokeWidth="2.4"
        />

        {/* Parlayan mavi yol ve noktalı çizgi */}
        {projectedTrail.length > 1 && (
          <g data-testid="robot-path-trail">
            <polyline
              points={trailPolylinePoints}
              fill="none"
              stroke="rgba(64, 178, 255, 0.55)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={trailPolylinePoints}
              fill="none"
              stroke="#e5f8ff"
              strokeWidth="3.5"
              strokeDasharray="7 7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {projectedTrail.map((pt, idx) => (
              <circle
                key={`${idx}-${pt.x.toFixed(0)}`}
                cx={pt.x}
                cy={pt.y}
                r={pt.radius}
                fill="#ffffff"
                stroke="#1887d8"
                strokeWidth="2.2"
              />
            ))}
          </g>
        )}

        {/* Yumuşak elips gölgeler (bank ve robot altında) */}
        <ellipse
          cx={benchMetrics.x * stageW}
          cy={benchMetrics.y * stageH + 2}
          rx={benchWidthPx * 0.44}
          ry={Math.max(6, benchMetrics.cellHeight * stageH * 0.22)}
          fill="rgba(34, 21, 9, 0.32)"
        />
        <ellipse
          cx={robotMetrics.x * stageW}
          cy={robotMetrics.y * stageH + 2}
          rx={robotWidthPx * 0.44}
          ry={Math.max(5, robotMetrics.cellHeight * stageH * 0.22)}
          fill="rgba(26, 22, 34, 0.34)"
        />
      </svg>

      {/* Başlangıç hücresindeki zemin pini ve çakışmayan alt rozet */}
      <span
        className="se-start-pin"
        style={{
          left: `${(startPinAnchor.x * stageW).toFixed(1)}px`,
          top: `${(startPinAnchor.y * stageH).toFixed(1)}px`,
        }}
        aria-hidden="true"
      >
        <MapPin width={15} height={15} strokeWidth={2.5} />
      </span>
      <span
        className="se-ground-label se-ground-label-start"
        style={{
          left: `${startLabelLeftPx.toFixed(1)}px`,
          top: `${startLabelTopPx.toFixed(1)}px`,
        }}
      >
        <MapPin width={11} height={11} aria-hidden="true" />
        <span>{SOFTWARE_ENGINEER_TEXT.startLabel}</span>
      </span>

      {/* Derinliğe göre sıralanmış dik figürler (hedef bayrağı, ahşap bank, kitap kolili robot) */}
      <div className="se-actors-layer">
        {actors.map((actor) => {
          if (actor.id === 'goalFlag') {
            return (
              <div
                key="goalFlag"
                className="se-goal-flag"
                style={{
                  left: `${(goalFlagMetrics.x * stageW).toFixed(1)}px`,
                  top: `${(goalFlagMetrics.y * stageH).toFixed(1)}px`,
                  height: `${flagHeightPx.toFixed(0)}px`,
                }}
              >
                <span className="se-goal-flag-pole" aria-hidden="true" />
                <span className="se-goal-flag-pennant">
                  {SOFTWARE_ENGINEER_TEXT.goalLabel}
                </span>
              </div>
            );
          }

          if (actor.id === 'bench') {
            return (
              <div
                key="bench"
                className="se-standing-actor se-standing-bench"
                style={{
                  left: `${(benchMetrics.x * stageW).toFixed(1)}px`,
                  top: `${(benchMetrics.y * stageH).toFixed(1)}px`,
                  width: `${benchWidthPx.toFixed(1)}px`,
                }}
              >
                <img
                  src={SOFTWARE_ENGINEER_BENCH_ASSET_URL}
                  alt={SOFTWARE_ENGINEER_TEXT.benchLabel}
                  className="se-standing-img"
                  onError={() => onAssetError('bench')}
                />
              </div>
            );
          }

          return (
            <div
              key="robot"
              className="se-standing-actor se-standing-robot"
              data-testid="campus-robot"
              data-x={robotPosition.x}
              data-y={robotPosition.y}
              data-direction={robotDirection}
              style={{
                left: `${(robotMetrics.x * stageW).toFixed(1)}px`,
                top: `${(robotMetrics.y * stageH).toFixed(1)}px`,
                width: `${robotWidthPx.toFixed(1)}px`,
              }}
            >
              <span className="se-robot-dir-chip" aria-hidden="true">
                <DirectionArrowBadge direction={robotDirection} />
              </span>
              <img
                src={robotSpriteUrl}
                alt={robotAriaLabel}
                className="se-standing-img se-robot-standing-img"
                data-mirrored={isRobotMirrored ? 'true' : 'false'}
                onError={() => onAssetError(robotAssetKey)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
