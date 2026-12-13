import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { TRAFFIC_OFFICER as content, type TrafficEquipment } from '@/src/data/trafficOfficerContent';
import { applySpeechPlaybackRate } from '@/src/services/accessibilityRuntime';

type Round = 0 | 1 | 2;
type Phase = 'opening' | 'approach' | 'hold' | 'brake' | 'stopped' | 'cross' | 'depart' | 'dress' | 'ready' | 'walk' | 'finish' | 'done';
type TrafficState = {
  phase: Phase;
  round: Round;
  cap: boolean;
  vest: boolean;
  stopRequested: boolean;
};
type Action = { type: 'advance' | 'stop' | 'cross' | 'skip' | 'walk' } | { type: 'equip'; item: TrafficEquipment };

// İlk turdaki gösterim (açılış ve örnek geçiş) atlanabilir.
const DEMO_PHASES: readonly Phase[] = ['opening', 'approach', 'brake', 'cross', 'depart'];

const durationByPhase: Partial<Record<Phase, number>> = content.timing;

function transition(state: TrafficState, action: Action): TrafficState {
  const { phase, round } = state;
  const go = (next: Phase): TrafficState => ({ ...state, phase: next });
  if (action.type === 'equip') {
    if (phase !== 'dress' || state[action.item]) return state;
    const updated = { ...state, [action.item]: true };
    return updated.cap && updated.vest ? { ...updated, phase: 'ready' } : updated;
  }
  if (action.type === 'skip') return round === 0 && DEMO_PHASES.includes(phase) ? go('dress') : state;
  if (action.type === 'walk') return phase === 'ready' ? go('walk') : state;
  if (action.type === 'stop') {
    if (round === 0 || state.stopRequested) return state;
    if (phase === 'approach') return { ...state, stopRequested: true };
    return phase === 'hold' ? go('brake') : state;
  }
  if (action.type === 'cross') return phase === 'stopped' ? go('cross') : state;
  switch (phase) {
    case 'opening': return go('approach');
    case 'approach': return go(round === 0 || state.stopRequested ? 'brake' : 'hold');
    case 'brake': return go(round === 0 ? 'cross' : 'stopped');
    case 'cross': return go('depart');
    case 'depart':
      return round === 0 ? go('dress')
        : round === 1 ? { ...state, round: 2, phase: 'approach', stopRequested: false }
          : go('finish');
    case 'walk': return { ...state, round: 1, phase: 'approach' };
    case 'finish': return go('done');
    default: return state;
  }
}

function playWhistle(context: AudioContext) {
  const time = context.currentTime;
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.type = 'sine';
  tone.frequency.setValueAtTime(1020, time);
  tone.frequency.linearRampToValueAtTime(1430, time + 0.11);
  volume.gain.setValueAtTime(0, time);
  volume.gain.linearRampToValueAtTime(0.045, time + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0005, time + 0.23);
  tone.connect(volume).connect(context.destination);
  tone.start(time);
  tone.stop(time + 0.24);
  tone.onended = () => { tone.disconnect(); volume.disconnect(); };
}

export function useTrafficOfficer(active: boolean, speechEnabled: boolean) {
  const [state, dispatch] = useReducer(transition, { phase: 'opening', round: 0, cap: false, vest: false, stopRequested: false });
  const [waiting, setWaiting] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const demoWhistle = useRef(false);
  const playedNarration = useRef(new Set<keyof typeof content.voice>());
  const reduced = Boolean(useReducedMotion());
  const { phase, round, stopRequested } = state;
  const duration = durationByPhase[phase];
  const durationMs = duration && (reduced ? Math.min(duration, 1250) : duration);
  const narration = phase === 'opening' || phase === 'dress' || phase === 'finish' ? phase : null;
  const cue = narration === 'opening' ? content.lines.opening.join(' ') : narration ? content.lines[narration]
    : phase === 'ready' ? content.lines.ready : '';

  const unlock = useCallback(async () => {
    if (!speechEnabled || !active || typeof AudioContext !== 'function') return null;
    try {
      const audio = context.current ??= new AudioContext();
      if (audio.state === 'suspended') await audio.resume();
      return context.current === audio && audio.state === 'running' ? audio : null;
    } catch {
      return null;
    }
  }, [active, speechEnabled]);

  useEffect(() => () => {
    const audio = context.current;
    context.current = null;
    if (audio && audio.state !== 'closed') void audio.close().catch(() => {});
  }, [active, speechEnabled]);

  useEffect(() => {
    if (!active || durationMs === undefined) return;
    const timer = window.setTimeout(() => dispatch({ type: 'advance' }), durationMs);
    return () => window.clearTimeout(timer);
  }, [active, durationMs, phase, round]);

  useEffect(() => {
    if (phase !== 'brake' || round !== 0 || demoWhistle.current || !navigator.userActivation?.hasBeenActive) return;
    let current = true;
    void unlock().then((audio) => {
      if (current && audio) {
        demoWhistle.current = true;
        playWhistle(audio);
      }
    });
    return () => { current = false; };
  }, [phase, round, unlock]);

  useEffect(() => {
    if (!active || !narration) return;
    const shownAt = performance.now();
    let recording: HTMLAudioElement | undefined;
    let timeout: number | undefined;
    let readingTimer: number | undefined;
    let current = true;
    let settled = false;

    function settle(played: boolean) {
      if (!current || settled) return;
      settled = true;
      window.clearTimeout(timeout);
      recording?.pause();

      if (played && narration) playedNarration.current.add(narration);
      if (narration !== 'opening') return;
      const remaining = played ? 0 : Math.max(0, content.openingReadingMs - (performance.now() - shownAt));
      readingTimer = window.setTimeout(() => dispatch({ type: 'advance' }), remaining);
    }

    if (speechEnabled && !playedNarration.current.has(narration)) {
      recording = new Audio(content.voice[narration]);
      applySpeechPlaybackRate(recording);
      recording.onended = () => settle(true);
      recording.onerror = () => settle(false);
      timeout = window.setTimeout(() => settle(false), 4000);
      void recording.play().then(() => {
        if (!current || settled) return;
        window.clearTimeout(timeout);
        timeout = window.setTimeout(() => settle(false), 30000);
      }, () => settle(false));
    } else {
      settle(playedNarration.current.has(narration));
    }

    return () => {
      current = false;
      window.clearTimeout(timeout);
      window.clearTimeout(readingTimer);
      if (recording) {
        recording.onended = null;
        recording.onerror = null;
        recording.pause();
      }
    };
  }, [active, narration, speechEnabled]);

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setTimeout(() => setWaiting(false), 1250);
    return () => window.clearTimeout(timer);
  }, [waiting]);

  const canSkipDemo = active && round === 0 && DEMO_PHASES.includes(phase);
  const canStop = active && round > 0 && !stopRequested && (phase === 'approach' || phase === 'hold');
  const canTryCross = active && round > 0 && (phase === 'approach' || phase === 'hold' || phase === 'brake' || phase === 'stopped');

  function stop() {
    if (!canStop) return;
    void unlock().then((audio) => { if (audio) playWhistle(audio); });
    dispatch({ type: 'stop' });
  }

  function cross() {
    if (!canTryCross) return;
    if (phase !== 'stopped') {
      setWaiting(true);
      return;
    }
    setWaiting(false);
    dispatch({ type: 'cross' });
  }

  function skipDemo() {
    if (canSkipDemo) dispatch({ type: 'skip' });
  }

  function walk() {
    if (active) dispatch({ type: 'walk' });
  }

  function equip(item: TrafficEquipment) {
    if (active) dispatch({ type: 'equip', item });
  }

  return { state, cue, reduced, durationMs, waiting, canSkipDemo, canStop, canTryCross, equip, stop, cross, skipDemo, walk, unlock };
}

export type TrafficOfficerSession = ReturnType<typeof useTrafficOfficer>;
