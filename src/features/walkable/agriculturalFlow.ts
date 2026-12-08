/** Toprak nemi etkinliğinin saf akışı. Tarayıcıya bağlı değildir. */
import {
  AGRICULTURAL_PARCELS,
  MOISTURE_LIMITS,
  MOISTURE_ZONES,
  WATERED_MOISTURE,
  WATERED_PARCEL,
  type AgriculturalLineId,
  type MoistureZone,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';

export type AgriculturalStep =
  | 'intro' | 'measure' | 'recap' | 'question' | 'openValve'
  | 'watering' | 'remeasure' | 'closeValve' | 'closing' | 'done';

export interface AgriculturalState {
  step: AgriculturalStep;
  /** Sırayla gösterilen konuşma satırları ve şu anki satır. */
  queue: AgriculturalLineId[];
  index: number;
  /** Her yeni gösterimde artar; aynı satırın yeniden okunmasını sağlar. */
  take: number;
  moisture: Record<ParcelId, number>;
  readings: Partial<Record<ParcelId, number>>;
  /** Cihaz ekranında gösterilen parsel. */
  shown: ParcelId | null;
  valveOpen: boolean;
}

export type AgriculturalAction =
  | { type: 'next' | 'replay' | 'openValve' | 'closeValve' | 'reset' }
  | { type: 'measure' | 'answer'; parcel: ParcelId };

export function zoneFor(moisture: number): MoistureZone {
  if (moisture <= MOISTURE_LIMITS.dry) return 'dry';
  return moisture <= MOISTURE_LIMITS.ok ? 'ok' : 'wet';
}

export function readingText(parcel: ParcelId, moisture: number): string {
  return `Parsel ${parcel}: nem yüzde ${moisture}, ${MOISTURE_ZONES[zoneFor(moisture)].label}`;
}

export function createVisit(): AgriculturalState {
  return {
    step: 'intro',
    queue: ['introEngineer', 'introFarmer', 'introTool'],
    index: 0,
    take: 0,
    moisture: Object.fromEntries(AGRICULTURAL_PARCELS.map(({ id, moisture }) => [id, moisture])) as Record<ParcelId, number>,
    readings: {},
    shown: null,
    valveOpen: false,
  };
}

export const allMeasured = (state: AgriculturalState) =>
  AGRICULTURAL_PARCELS.every(({ id }) => state.readings[id] !== undefined);

const hasMoreLines = (state: AgriculturalState) => state.index < state.queue.length - 1;

/** Çocuk "Devam" ile ilerleyebilir mi? Sulama süresince düğme yoktur. */
export function canContinue(state: AgriculturalState): boolean {
  if (state.step === 'done' || state.step === 'watering') return false;
  if (hasMoreLines(state)) return true;
  return state.step === 'recap' || state.step === 'remeasure' || state.step === 'closing'
    || (state.step === 'measure' && allMeasured(state));
}

/** Okuma bitince kendiliğinden ilerleyen adımlar. */
export function advancesByItself(state: AgriculturalState): boolean {
  if (state.step === 'done') return hasMoreLines(state);
  return state.step === 'recap' || state.step === 'watering' || state.step === 'remeasure';
}

function enter(
  state: AgriculturalState,
  step: AgriculturalStep,
  queue: AgriculturalLineId[],
  extra: Partial<AgriculturalState> = {},
): AgriculturalState {
  return { ...state, step, queue, index: 0, take: state.take + 1, ...extra };
}

function next(state: AgriculturalState): AgriculturalState {
  if (hasMoreLines(state)) {
    const index = state.index + 1;
    const step = state.step === 'intro' && index === state.queue.length - 1 ? 'measure' : state.step;
    return { ...state, step, index, take: state.take + 1 };
  }
  switch (state.step) {
    case 'measure':
      return allMeasured(state) ? enter(state, 'recap', ['recapDry', 'recapOk', 'recapWet'], { shown: null }) : state;
    case 'recap':
      return enter(state, 'question', ['question']);
    case 'watering':
      return enter(state, 'remeasure', ['remeasure']);
    case 'remeasure':
      return enter(state, 'closeValve', ['nowGood'], {
        moisture: { ...state.moisture, [WATERED_PARCEL]: WATERED_MOISTURE },
        readings: { ...state.readings, [WATERED_PARCEL]: WATERED_MOISTURE },
        shown: WATERED_PARCEL,
      });
    case 'closing':
      return enter(state, 'done', ['job1', 'job2', 'job3', 'job4'], { shown: null });
    default:
      return state;
  }
}

export function agriculturalReducer(state: AgriculturalState, action: AgriculturalAction): AgriculturalState {
  switch (action.type) {
    case 'next':
      return next(state);
    case 'replay':
      return { ...state, take: state.take + 1 };
    case 'measure': {
      if (state.step !== 'measure') return state;
      const queue: AgriculturalLineId[] = action.parcel === 1 ? ['parcel1', 'parcel1Farmer'] : [`parcel${action.parcel}`];
      return enter(state, 'measure', queue, {
        readings: { ...state.readings, [action.parcel]: state.moisture[action.parcel] },
        shown: action.parcel,
      });
    }
    case 'answer':
      if (state.step !== 'question') return state;
      return action.parcel === WATERED_PARCEL
        ? enter(state, 'openValve', ['chosen1', 'valveOffer'], { shown: action.parcel })
        : enter(state, 'question', [`chosen${action.parcel}`, 'question'], { shown: action.parcel });
    case 'openValve':
      return state.step === 'openValve' ? enter(state, 'watering', ['drip'], { valveOpen: true }) : state;
    case 'closeValve':
      return state.step === 'closeValve'
        ? enter(state, 'closing', ['closingEngineer', 'closingFarmer'], { valveOpen: false, shown: null })
        : state;
    case 'reset':
      return { ...createVisit(), take: state.take + 1 };
  }
}
