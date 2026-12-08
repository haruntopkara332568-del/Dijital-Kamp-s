/** Gölge deneyinin saf mantığı: fizik, ölçüm ve akış. Tarayıcıya bağlı değildir. */
import {
  SCIENCE_EXPERIMENT,
  SHADOW_PHYSICS,
  SHADOW_SCREEN,
  type ShadowPrediction,
  type ShadowReflection,
} from '@/src/data/scienceExperimentContent';

const { toyWidth, toyHeight, toyToScreen, lampStops } = SHADOW_PHYSICS;

/** Nokta ışık kaynağında benzer üçgenler oranı: (d_lo + d_os) / d_lo. */
export function shadowScale(lampDistance: number): number {
  return (lampDistance + toyToScreen) / lampDistance;
}

/** Kayan nokta artığı bırakmamak için binde bire yuvarlanır. */
const tidy = (value: number) => Math.round(value * 1000) / 1000;

export const shadowWidth = (lampDistance: number) => tidy(toyWidth * shadowScale(lampDistance));
export const shadowHeight = (lampDistance: number) => tidy(toyHeight * shadowScale(lampDistance));

/** Perde üzerinde gölgenin sol ve sağ kenarı (kare). Gölge perdenin ortasındadır. */
export function shadowEdges(lampDistance: number): [number, number] {
  const half = shadowWidth(lampDistance) / 2;
  const middle = SHADOW_SCREEN.columns / 2;
  return [tidy(middle - half), tidy(middle + half)];
}

export function clampDistance(distance: number): number {
  return Math.min(lampStops[0], Math.max(lampStops[lampStops.length - 1], distance));
}

export function nearestStop(distance: number): number {
  return lampStops.reduce<number>(
    (best, stop, index) => (Math.abs(stop - distance) < Math.abs(lampStops[best] - distance) ? index : best),
    0,
  );
}

export function snapToHalf(value: number): number {
  const { markerStep, columns } = SHADOW_SCREEN;
  return Math.min(columns, Math.max(0, Math.round(value / markerStep) * markerStep));
}

export function isMeasurementAccepted(markers: readonly [number, number], lampDistance: number): boolean {
  const edges = shadowEdges(lampDistance);
  return markers.every((marker, i) => Math.abs(marker - edges[i]) <= SHADOW_SCREEN.tolerance + 1e-9);
}

export type SizeChange = 'grew' | 'shrank' | 'same';

export function sizeChange(first: number, second: number): SizeChange {
  if (second > first) return 'grew';
  return second < first ? 'shrank' : 'same';
}

const CHANGE_WORDS: Record<SizeChange, string> = { grew: 'büyüdü', shrank: 'küçüldü', same: 'aynı kaldı' };

export interface Measurement {
  distance: number;
  width: number;
}

export function resultSentence(first: Measurement, second: Measurement): string {
  const lamp = second.distance < first.distance
    ? 'Lamba oyuncağa yaklaşınca'
    : second.distance > first.distance ? 'Lamba oyuncaktan uzaklaşınca' : 'Lamba yerinde kalınca';
  const { unit } = SCIENCE_EXPERIMENT;
  return `${lamp} gölge ${CHANGE_WORDS[sizeChange(first.width, second.width)]}: ${first.width} ${unit} → ${second.width} ${unit}.`;
}

export const measurementLabel = (index: 0 | 1, width: number) =>
  `${SCIENCE_EXPERIMENT.measurementName[index]}: ${width} ${SCIENCE_EXPERIMENT.unit}`;

// ---------------------------------------------------------------------------
// Akış

export type ExperimentPhase = 'predict' | 'measureFirst' | 'moveLamp' | 'measureSecond' | 'compare' | 'done';

export interface ExperimentState {
  prediction: ShadowPrediction | null;
  stop: number;
  markers: [number, number];
  first: Measurement | null;
  second: Measurement | null;
  reflection: ShadowReflection | null;
  /** İşaretler kenardan uzakken gösterilen yönlendirme. */
  needsCloser: boolean;
  /** Ekran okuyucuya bildirilecek son olay. */
  announcement: string;
}

export type ExperimentAction =
  | { type: 'predict'; prediction: ShadowPrediction }
  | { type: 'marker'; side: 0 | 1; value: number }
  | { type: 'lamp'; stop: number }
  | { type: 'record' }
  | { type: 'reflect'; reflection: ShadowReflection }
  | { type: 'reset' };

export function createExperiment(): ExperimentState {
  return {
    prediction: null,
    stop: 0,
    markers: [SHADOW_SCREEN.markerStart[0], SHADOW_SCREEN.markerStart[1]],
    first: null,
    second: null,
    reflection: null,
    needsCloser: false,
    announcement: '',
  };
}

export function experimentPhase(state: ExperimentState): ExperimentPhase {
  if (!state.first) {
    return state.prediction ? 'measureFirst' : 'predict';
  }
  if (!state.second) return state.stop === 0 ? 'moveLamp' : 'measureSecond';
  return state.reflection ? 'done' : 'compare';
}

export const canMeasure = (phase: ExperimentPhase) => phase === 'measureFirst' || phase === 'measureSecond';
export const canMoveLamp = (phase: ExperimentPhase) => phase === 'moveLamp' || phase === 'measureSecond';

export function experimentReducer(state: ExperimentState, action: ExperimentAction): ExperimentState {
  const phase = experimentPhase(state);
  switch (action.type) {
    case 'predict':
      // İlk ölçüm kaydedilene kadar değiştirilebilir.
      return state.first ? state : { ...state, prediction: action.prediction };

    case 'marker': {
      if (!canMeasure(phase)) return state;
      const gap = SHADOW_SCREEN.markerStep;
      const markers: [number, number] = [...state.markers];
      const value = snapToHalf(action.value);
      markers[action.side] = action.side === 0
        ? Math.min(value, markers[1] - gap)
        : Math.max(value, markers[0] + gap);
      if (markers[action.side] === state.markers[action.side]) return state;
      return { ...state, markers, needsCloser: false, announcement: '' };
    }

    case 'lamp': {
      const stop = Math.min(lampStops.length - 1, Math.max(0, action.stop));
      if (!canMoveLamp(phase) || stop === state.stop) return state;
      const announcement = stop > state.stop ? 'Lamba yaklaştı. Gölge büyüdü.' : 'Lamba uzaklaştı. Gölge küçüldü.';
      return { ...state, stop, needsCloser: false, announcement };
    }

    case 'record': {
      if (!canMeasure(phase)) return state;
      const distance = lampStops[state.stop];
      if (!isMeasurementAccepted(state.markers, distance)) {
        return { ...state, needsCloser: true, announcement: SCIENCE_EXPERIMENT.guidance };
      }
      const measurement = { distance, width: shadowWidth(distance) };
      if (!state.first) {
        return {
          ...state,
          first: measurement,
          markers: createExperiment().markers,
          needsCloser: false,
          announcement: measurementLabel(0, measurement.width),
        };
      }
      return {
        ...state,
        second: measurement,
        needsCloser: false,
        announcement: `${measurementLabel(1, measurement.width)}. ${resultSentence(state.first, measurement)}`,
      };
    }

    case 'reflect':
      // İki seçenek de her tahminde geçerlidir.
      return state.second ? { ...state, reflection: action.reflection, announcement: SCIENCE_EXPERIMENT.instructions.done } : state;

    case 'reset':
      return createExperiment();
  }
}
