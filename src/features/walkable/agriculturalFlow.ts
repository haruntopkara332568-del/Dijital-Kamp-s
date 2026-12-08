/** Toprak nemi etkinliğinin saf akışı ve etkileşim noktaları. Tarayıcıya bağlı değildir. */
import {
  AGRICULTURAL_ENGINEER as COPY,
  AGRICULTURAL_GARDEN,
  AGRICULTURAL_PARCELS,
  MOISTURE_LIMITS,
  MOISTURE_ZONES,
  WATERED_MOISTURE,
  WATERED_PARCEL,
  type AgriculturalLineId,
  type MoistureZone,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';
import { FEET_OFFSET, ringZone } from '@/src/data/interactionPoints';
import type { InteractionRing, InteractiveZone, Position } from './types';

export type AgriculturalStep =
  | 'intro' | 'measure' | 'recap' | 'question' | 'goValve'
  | 'watering' | 'closeValve' | 'closing' | 'done';

export interface AgriculturalState {
  step: AgriculturalStep;
  /** Sırayla gösterilen konuşma satırları ve şu anki satır. */
  queue: AgriculturalLineId[];
  index: number;
  /** Her yeni gösterimde artar; aynı satırın yeniden okunmasını sağlar. */
  take: number;
  moisture: Record<ParcelId, number>;
  /** Ölçülen parseller; her birinde bir ölçer dikili kalır. */
  readings: Partial<Record<ParcelId, number>>;
  /** Son okunan ve vurgulanan parsel. */
  shown: ParcelId | null;
  valveOpen: boolean;
  /** Akışı bölmeden söylenen bilgi (diğer vanalar). */
  aside: boolean;
}

export type AgriculturalAction =
  | { type: 'next' | 'replay' | 'openValve' | 'closeValve' | 'reset' | 'valveInfo' | 'endAside' }
  | { type: 'measure' | 'answer'; parcel: ParcelId };

export function zoneFor(moisture: number): MoistureZone {
  if (moisture <= MOISTURE_LIMITS.dry) return 'dry';
  return moisture <= MOISTURE_LIMITS.ok ? 'ok' : 'wet';
}

export function readingText(parcel: ParcelId, moisture: number): string {
  return `Parsel ${parcel}: ${COPY.moisture} ${moisture}, ${MOISTURE_ZONES[zoneFor(moisture)].label}`;
}

export function createVisit(): AgriculturalState {
  return {
    step: 'intro',
    queue: ['intro1', 'intro2', 'intro3'],
    index: 0,
    take: 0,
    moisture: Object.fromEntries(AGRICULTURAL_PARCELS.map(({ id, moisture }) => [id, moisture])) as Record<ParcelId, number>,
    readings: {},
    shown: null,
    valveOpen: false,
    aside: false,
  };
}

/** Mühendis açılışta ölçeri elinde tanıtır; öğrenci ilk ölçeri dikince elinden bırakır. */
export const engineerHoldsMeter = ({ step, readings }: AgriculturalState) =>
  (step === 'intro' || step === 'measure') && Object.keys(readings).length === 0;

export const currentLineId = (state: AgriculturalState): AgriculturalLineId =>
  state.aside ? 'valveInfo' : state.queue[state.index];

export const allMeasured = (state: AgriculturalState) =>
  AGRICULTURAL_PARCELS.every(({ id }) => state.readings[id] !== undefined);

const hasMoreLines = (state: AgriculturalState) => state.index < state.queue.length - 1;

/** Okuma bitince kendiliğinden ilerlenir mi? Öğrencinin yürüyüp yapması gereken adımlar bekler. */
export function advancesByItself(state: AgriculturalState): boolean {
  if (state.aside) return false;
  if (hasMoreLines(state)) return true;
  return state.step === 'recap' || state.step === 'watering' || state.step === 'closing'
    || (state.step === 'measure' && allMeasured(state));
}

/** "Devam" düğmesi okumayı beklemeden ilerletir. Sulama süresince yoktur. */
export const canContinue = (state: AgriculturalState) => state.step !== 'watering' && state.step !== 'done' && advancesByItself(state);

function enter(
  state: AgriculturalState,
  step: AgriculturalStep,
  queue: AgriculturalLineId[],
  extra: Partial<AgriculturalState> = {},
): AgriculturalState {
  return { ...state, step, queue, index: 0, take: state.take + 1, aside: false, ...extra };
}

function next(state: AgriculturalState): AgriculturalState {
  if (state.aside) return state;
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
    case 'measure':
      if (state.step !== 'measure' || state.readings[action.parcel] !== undefined) return state;
      return enter(state, 'measure', [`parcel${action.parcel}`], {
        readings: { ...state.readings, [action.parcel]: state.moisture[action.parcel] },
        shown: action.parcel,
      });
    case 'answer':
      if (state.step !== 'question') return state;
      return action.parcel === WATERED_PARCEL
        ? enter(state, 'goValve', ['chosen1', 'goValve'], { shown: action.parcel })
        : enter(state, 'question', [`chosen${action.parcel}`, 'question'], { shown: action.parcel });
    case 'openValve':
      return state.step === 'goValve' ? enter(state, 'watering', ['drip'], { valveOpen: true }) : state;
    case 'closeValve':
      return state.step === 'closeValve' ? enter(state, 'closing', ['closing'], { valveOpen: false, shown: null }) : state;
    case 'valveInfo':
      return { ...state, aside: true, take: state.take + 1 };
    case 'endAside':
      return state.aside ? { ...state, aside: false, take: state.take + 1 } : state;
    case 'reset':
      return { ...createVisit(), take: state.take + 1 };
  }
}

// ---------------------------------------------------------------------------
// Etkileşim noktaları
// ---------------------------------------------------------------------------

export interface AgriculturalZoneActions {
  measure: (parcel: ParcelId) => void;
  openValve: () => void;
  closeValve: () => void;
  valveInfo: () => void;
  exit: () => void;
}

/** Dokunma alanı halkadan geniştir; küçük ekranda da en az 48 px kalır. */
const TAP_RADIUS = 54;

function zone(id: string, name: string, buttonLabel: string, ring: InteractionRing, action: () => void): InteractiveZone {
  const walkTarget: Position = { x: ring.x, y: ring.y - FEET_OFFSET };
  return {
    id,
    name,
    // Düğme yazısı değişince motor yeni bölgeyi bildirsin diye ipucu yazıyı da taşır.
    prompt: `${name}: ${buttonLabel}`,
    buttonLabel,
    ...ringZone(ring),
    walkTarget,
    tapArea: (position) => Math.hypot(position.x - walkTarget.x, position.y - walkTarget.y) <= TAP_RADIUS,
    interactionKey: 'e',
    action,
  };
}

export function agriculturalZones(state: AgriculturalState, actions: AgriculturalZoneActions): InteractiveZone[] {
  const { step, readings } = state;
  const zones: InteractiveZone[] = [
    zone('agri-exit', COPY.exitName, COPY.exitButton, AGRICULTURAL_GARDEN.exit, actions.exit),
  ];
  for (const { id } of AGRICULTURAL_PARCELS) {
    const { measure, valve } = AGRICULTURAL_GARDEN.parcels[id];
    if (step === 'measure' && readings[id] === undefined) {
      zones.push(zone(`agri-measure-${id}`, COPY.measureName(id), COPY.measureButton, measure, () => actions.measure(id)));
    }
    if (id === WATERED_PARCEL) {
      if (step === 'goValve') zones.push(zone(`agri-valve-${id}`, COPY.valveName(id), COPY.openValve, valve, actions.openValve));
      if (step === 'closeValve') zones.push(zone(`agri-valve-${id}`, COPY.valveName(id), COPY.closeValve, valve, actions.closeValve));
    } else if (step === 'measure' || step === 'goValve') {
      zones.push(zone(`agri-valve-${id}`, COPY.valveName(id), COPY.valveButton, valve, actions.valveInfo));
    }
  }
  return zones;
}
