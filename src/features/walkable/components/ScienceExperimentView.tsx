import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Check, Lock, RotateCcw } from 'lucide-react';
import {
  HEDGEHOG_SILHOUETTE,
  SCIENCE_EXPERIMENT as content,
  SHADOW_PHYSICS,
  SHADOW_SCREEN,
} from '@/src/data/scienceExperimentContent';
import {
  canMeasure,
  canMoveLamp,
  clampDistance,
  measurementLabel,
  nearestStop,
  resultSentence,
  shadowHeight,
  shadowWidth,
  type Measurement,
} from '../scienceShadow';
import { SCIENCE_ASSET_URLS } from '../engine/assetLoader';
import { loadScienceArt, preparedScienceArt, type ScienceArt } from '../scienceArt';
import { useScienceExperiment } from '../useScienceExperiment';
import './scienceExperiment.css';

const { columns, rows, baseline } = SHADOW_SCREEN;
const { lampStops, toyWidth, toyHeight, toyToScreen } = SHADOW_PHYSICS;

/** Deney rayı (yandan görünüş): perde ile en uzak lamba arası birim uzunluklarıyla çizilir. */
const BENCH = { width: 14, height: 3.4, toyCenter: 9, floor: 2.5 } as const;
const SCREEN_X = BENCH.toyCenter + toyToScreen;
const percentX = (units: number, total: number) => `${(units / total) * 100}%`;

/**
 * Görselli masa sahnesi, masa-ray görselinin piksel ölçüsündedir (genişlik 1600).
 * Lambanın yatay konumu ampulün ortasıdır.
 */
const ART = { width: 1600, height: 670, unit: 88, toyX: 1180, toyWidth: 220, railY: 284, lampWidth: 330 } as const;
const ART_GEOMETRY = { width: ART.width / ART.unit, toyCenter: ART.toyX / ART.unit };
const LAMP_HEIGHT = ART.lampWidth * (474 / 520);
const BULB = { x: 0.704, y: ART.railY - LAMP_HEIGHT * (0.94 - 0.37) };
const artX = (value: number) => percentX(value, ART.width);
const artY = (value: number) => percentX(value, ART.height);

function useScienceArt() {
  const [art, setArt] = useState<ScienceArt | null>(preparedScienceArt);
  useEffect(() => {
    let active = true;
    loadScienceArt().then(
      (loaded) => { if (active) setArt(loaded); },
      () => {}, // Yüklenemezse kodla çizilen görünüm kalır.
    );
    return () => { active = false; };
  }, []);
  return art;
}

function Shadow({ distance, art }: { distance: number; art: ScienceArt | null }) {
  const width = shadowWidth(distance);
  const height = art ? width * art.ratio : shadowHeight(distance);
  if (art) {
    return (
      <g
        className="science-shadow"
        data-testid="science-shadow"
        data-width={width}
        style={{ transform: `translate(${(columns - width) / 2}px, ${baseline - height}px) scale(${width / 100})` }}
      >
        <image href={art.silhouette} width={100} height={100 * art.ratio} className="science-shadow-art" />
      </g>
    );
  }
  return (
    <g
      className="science-shadow"
      data-testid="science-shadow"
      data-width={width}
      style={{ transform: `translate(${(columns - width) / 2}px, ${baseline - height}px) scale(${width / 200})` }}
    >
      {/* Yumuşak kenar: filtre yerine yarı saydam kalın çizgi. */}
      <path d={HEDGEHOG_SILHOUETTE} className="science-shadow-soft" />
      <path d={HEDGEHOG_SILHOUETTE} className="science-shadow-core" />
    </g>
  );
}

function Dimension({ index, measurement }: { index: 0 | 1; measurement: Measurement }) {
  const left = (columns - measurement.width) / 2;
  return (
    <div
      className="science-dimension"
      data-index={index}
      aria-hidden="true"
      style={{ left: percentX(left, columns), width: percentX(measurement.width, columns) }}
    >
      <span>{measurementLabel(index, measurement.width)}</span>
    </div>
  );
}

export function ScienceExperimentView({ speechEnabled, suspended }: {
  speechEnabled: boolean;
  suspended: boolean;
}) {
  const experiment = useScienceExperiment(!suspended, speechEnabled);
  const art = useScienceArt();
  const geometry = art ? ART_GEOMETRY : BENCH;
  const { state, phase } = experiment;
  const measuring = canMeasure(phase) && !suspended;
  const lampMovable = canMoveLamp(phase) && !suspended;

  const screenRef = useRef<HTMLDivElement>(null);
  const benchRef = useRef<HTMLDivElement>(null);
  /** Sürükleme başında işaretçi ile çizgi arasındaki fark; tutunca sıçramayı önler. */
  const grabRef = useRef(0);
  const dragDistanceRef = useRef<number | null>(null);
  const [dragDistance, setDragDistance] = useState<number | null>(null);
  const distance = dragDistance ?? lampStops[state.stop];

  const capture = (event: PointerEvent<HTMLElement>) => {
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Yakalama desteklenmiyorsa sürükleme öğe üzerinde sürer.
    }
  };

  const unitsAt = (element: HTMLElement | null, clientX: number, total: number) => {
    const box = element?.getBoundingClientRect();
    return box && box.width ? ((clientX - box.left) / box.width) * total : null;
  };

  const markerProps = (side: 0 | 1) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      const units = unitsAt(screenRef.current, event.clientX, columns);
      if (!measuring || units === null) return;
      capture(event);
      grabRef.current = state.markers[side] - units;
      event.currentTarget.dataset.dragging = 'true';
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.currentTarget.dataset.dragging !== 'true') return;
      const units = unitsAt(screenRef.current, event.clientX, columns);
      if (units !== null) experiment.moveMarker(side, units + grabRef.current);
    },
    onPointerUp: (event: PointerEvent<HTMLButtonElement>) => { delete event.currentTarget.dataset.dragging; },
    onPointerCancel: (event: PointerEvent<HTMLButtonElement>) => { delete event.currentTarget.dataset.dragging; },
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      const step = SHADOW_SCREEN.markerStep;
      const next = {
        ArrowLeft: state.markers[side] - step,
        ArrowDown: state.markers[side] - step,
        ArrowRight: state.markers[side] + step,
        ArrowUp: state.markers[side] + step,
        Home: 0,
        End: columns,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      experiment.moveMarker(side, next);
    },
  });

  const lampDistanceAt = (clientX: number) => {
    const units = unitsAt(benchRef.current, clientX, geometry.width);
    return units === null ? null : clampDistance(geometry.toyCenter - units - grabRef.current);
  };

  const dragLampTo = (value: number | null) => {
    dragDistanceRef.current = value;
    setDragDistance(value);
  };

  const finishLampDrag = () => {
    const value = dragDistanceRef.current;
    if (value === null) return;
    dragLampTo(null);
    experiment.moveLamp(nearestStop(value));
  };

  const lampProps = {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      const units = unitsAt(benchRef.current, event.clientX, geometry.width);
      if (!lampMovable || units === null) return;
      capture(event);
      grabRef.current = geometry.toyCenter - distance - units;
      dragLampTo(distance);
    },
    onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
      if (dragDistanceRef.current === null) return;
      const value = lampDistanceAt(event.clientX);
      if (value !== null) dragLampTo(value);
    },
    onPointerUp: finishLampDrag,
    onPointerCancel: finishLampDrag,
    onLostPointerCapture: finishLampDrag,
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      const next = {
        ArrowRight: state.stop + 1,
        ArrowUp: state.stop + 1,
        ArrowLeft: state.stop - 1,
        ArrowDown: state.stop - 1,
        Home: 0,
        End: lampStops.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      if (lampMovable) experiment.moveLamp(next);
    },
  };

  const instruction = phase === 'predict' ? content.opening : content.instructions[phase];
  const lampX = geometry.toyCenter - distance;

  /* Işık hüzmesi: ampulden oyuncağa doğru, kodla çizilen hafif geçiş. */
  const bulbX = lampX * ART.unit;
  const spread = (ART.width - bulbX) / (ART.toyX - bulbX);
  const toyTop = ART.railY - ART.toyWidth * (art?.ratio ?? 0.8);
  const beam = `${bulbX},${BULB.y} ${ART.width},${BULB.y + (toyTop - BULB.y) * spread - 40} ${ART.width},${ART.railY + 30}`;

  const lampSlider = (
    <button
      type="button"
      role="slider"
      className="science-lamp"
      aria-label={content.lamp}
      aria-valuemin={1}
      aria-valuemax={lampStops.length}
      aria-valuenow={state.stop + 1}
      aria-valuetext={`${state.stop + 1}. durak`}
      aria-disabled={!lampMovable}
      data-highlight={phase === 'moveLamp'}
      style={{ left: percentX(lampX, geometry.width) }}
      {...lampProps}
    >
      {art && <img src={SCIENCE_ASSET_URLS.lamp} alt="" draggable={false} />}
      <span aria-hidden="true">◀ ▶</span>
    </button>
  );

  return (
    <section
      className="science"
      aria-label={content.title}
      data-phase={phase}
      data-dragging={dragDistance !== null}
      data-art={Boolean(art)}
      style={art ? ({ '--science-background': `url(${SCIENCE_ASSET_URLS.background})` } as CSSProperties) : undefined}
    >
      <p role="status" className="science-live">{state.announcement}</p>
      <div className="science-layout">
        <div className="science-bubble">
          <p>{instruction}</p>
          {state.needsCloser && <p className="science-guidance">{content.guidance}</p>}
        </div>

        <div className="science-stage">
          <div className="science-screen-frame">
            <div ref={screenRef} className="science-screen" role="group" aria-label={content.screenLabel}>
              <svg viewBox={`0 0 ${columns} ${rows}`} aria-hidden="true">
                {Array.from({ length: columns + 1 }, (_, x) => <line key={`x${x}`} x1={x} y1={0} x2={x} y2={rows} className="science-grid" />)}
                {Array.from({ length: rows + 1 }, (_, y) => <line key={`y${y}`} x1={0} y1={y} x2={columns} y2={y} className="science-grid" />)}
                <line x1={0} y1={baseline} x2={columns} y2={baseline} className="science-baseline" />
                <Shadow distance={distance} art={art} />
              </svg>
              {state.first && <Dimension index={0} measurement={state.first} />}
              {state.second && <Dimension index={1} measurement={state.second} />}
              {measuring && ([0, 1] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  role="slider"
                  className="science-marker"
                  data-side={side}
                  aria-label={side === 0 ? content.leftMarker : content.rightMarker}
                  aria-valuemin={0}
                  aria-valuemax={columns}
                  aria-valuenow={state.markers[side]}
                  aria-valuetext={`${state.markers[side]}. ${content.unit} çizgisi`}
                  style={{ left: percentX(state.markers[side], columns) }}
                  {...markerProps(side)}
                >
                  <span className="science-marker-knob" aria-hidden="true">
                    {side === 0 ? `◀ ${content.left}` : `${content.right} ▶`}
                  </span>
                </button>
              ))}
            </div>
            <span className="science-tag science-tag-screen">
              <Lock aria-hidden="true" />{content.screen} {content.fixed}
            </span>
          </div>

          {art ? (
            <div ref={benchRef} className="science-bench" role="group" aria-label={content.benchLabel}>
              <img src={SCIENCE_ASSET_URLS.table} alt="" draggable={false} className="science-table" style={{ top: artY(ART.railY - 9) }} />
              <svg className="science-beam" viewBox={`0 0 ${ART.width} ${ART.height}`} aria-hidden="true">
                <defs>
                  <linearGradient id="science-beam-fade" gradientUnits="userSpaceOnUse" x1={bulbX} y1={0} x2={ART.width} y2={0}>
                    <stop offset="0" className="science-beam-from" />
                    <stop offset="1" className="science-beam-to" />
                  </linearGradient>
                </defs>
                <polygon points={beam} fill="url(#science-beam-fade)" />
              </svg>
              <img
                src={SCIENCE_ASSET_URLS.toy}
                alt=""
                draggable={false}
                className="science-toy"
                style={{ left: artX(ART.toyX), width: artX(ART.toyWidth), bottom: artY(ART.height - ART.railY - 14) }}
              />
              {lampSlider}
              <span className="science-tag" style={{ left: artX(ART.toyX), top: artY(ART.railY + 52), bottom: 'auto' }}>
                <Lock aria-hidden="true" />{content.toy} {content.fixed}
              </span>
            </div>
          ) : (
          <div ref={benchRef} className="science-bench" role="group" aria-label={content.benchLabel}>
            <svg viewBox={`0 0 ${BENCH.width} ${BENCH.height}`} aria-hidden="true">
              {/* Işık: lambadan oyuncağın tepesinin üzerinden perdeye. */}
              <path
                className="science-light"
                d={`M${lampX} ${BENCH.floor - 0.7} L${SCREEN_X} ${BENCH.floor - 0.7 - (SCREEN_X - lampX) * 0.2} L${SCREEN_X} ${BENCH.floor} Z`}
              />
              <rect x={0.4} y={BENCH.floor} width={BENCH.width - 0.6} height={0.45} rx={0.08} className="science-wood" />
              <line x1={0.6} y1={BENCH.floor + 0.1} x2={SCREEN_X - 0.3} y2={BENCH.floor + 0.1} className="science-rail" />
              {lampStops.map((stop) => (
                <circle key={stop} cx={BENCH.toyCenter - stop} cy={BENCH.floor + 0.27} r={0.09} className="science-stop" />
              ))}
              <g transform={`translate(${BENCH.toyCenter - toyWidth / 2} ${BENCH.floor - toyHeight}) scale(${toyWidth / 200})`}>
                <path d={HEDGEHOG_SILHOUETTE} className="science-toy-body" />
                <path d="M0 98 C8 84 34 66 62 62 C74 84 76 110 70 128 L68 140 H50 L48 122 C34 122 18 116 8 108 C2 106 0 102 0 98 Z" className="science-toy-face" />
                <circle cx={52} cy={66} r={11} className="science-toy-ear" />
                <circle cx={34} cy={88} r={6} className="science-toy-dark" />
                <circle cx={4} cy={99} r={7} className="science-toy-dark" />
              </g>
              <rect x={SCREEN_X - 0.12} y={0.15} width={0.24} height={BENCH.floor - 0.15} className="science-side-screen" />
              <g className="science-lamp-art" style={{ transform: `translate(${lampX}px, ${BENCH.floor}px)` }}>
                <rect x={-0.55} y={-0.28} width={1.1} height={0.3} rx={0.06} className="science-wood-deep" />
                <rect x={-0.14} y={-0.72} width={0.28} height={0.46} className="science-brass" />
                <circle cx={0} cy={-1.18} r={0.8} className="science-glow" />
                <circle cx={0} cy={-1.18} r={0.48} className="science-bulb" />
              </g>
            </svg>

            {lampSlider}
            <span className="science-tag" style={{ left: percentX(BENCH.toyCenter, BENCH.width) }}>
              <Lock aria-hidden="true" />{content.toy} {content.fixed}
            </span>
          </div>
          )}
        </div>

        <div className="science-panel">
          <div className="science-predictions" role="group" aria-label={content.predictionTitle}>
            <span aria-hidden="true">{content.predictionTitle}:</span>
            {content.predictions.map(({ id, label }) => {
              const chosen = state.prediction === id;
              return (
                <button
                  key={id}
                  type="button"
                  className="science-balloon"
                  aria-pressed={chosen}
                  disabled={suspended || Boolean(state.first)}
                  onClick={() => experiment.predict(id)}
                >
                  {chosen && (state.first ? <Lock aria-hidden="true" /> : <Check aria-hidden="true" />)}
                  {label}
                </button>
              );
            })}
          </div>

          {canMeasure(phase) && (
            <button type="button" className="science-button science-primary" disabled={!measuring} onClick={experiment.record}>
              {content.record}
            </button>
          )}

          {state.first && (
            <div className="science-cards">
              <p>{measurementLabel(0, state.first.width)}</p>
              {state.second && <p>{measurementLabel(1, state.second.width)}</p>}
            </div>
          )}

          {state.first && <p className="science-note">{content.variableNote}</p>}

          {state.first && state.second && (
            <div className="science-result">
              <p>{resultSentence(state.first, state.second)}</p>
              {content.reflections.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  className="science-button"
                  aria-pressed={state.reflection === id}
                  disabled={suspended}
                  onClick={() => experiment.reflect(id)}
                >
                  {state.reflection === id && <Check aria-hidden="true" />}
                  {label}
                </button>
              ))}
              <button type="button" className="science-button science-quiet" disabled={suspended} onClick={experiment.retry}>
                <RotateCcw aria-hidden="true" />{content.retry}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
