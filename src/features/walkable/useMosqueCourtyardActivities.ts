import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getMosqueActivity, MOSQUE_ARCADE_COLUMNS, MOSQUE_DROP_INTERVAL_MS, MOSQUE_STOPS,
  type MosqueActivity,
} from '@/src/data/mosque';
import type { Position } from './types';

export type MosqueFountainSession = { kind: 'fountain'; startedAt: number; stoppedAt?: number };
export type MosqueActivitySession =
  | { kind: 'threshold' | 'threshold-finished' }
  | MosqueFountainSession
  | { kind: 'arcade'; counted: readonly string[] };

const REFLECTION_NOTICE_MS = 7500;
const COUNT_RADIUS = 25;

export function mosqueDropCount(startedAt: number, now: number) {
  return Math.max(0, Math.floor((now - startedAt) / MOSQUE_DROP_INTERVAL_MS));
}

const stopsByActivity = new Map(MOSQUE_STOPS.map((stop) => [getMosqueActivity(stop.id), stop.approach]));

function distance(a: Position, b: Position) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function soundDrop(context: AudioContext, output: GainNode) {
  if (context.state !== 'running') return;
  const now = context.currentTime;
  const tone = context.createOscillator();
  const envelope = context.createGain();
  tone.frequency.setValueAtTime(780, now);
  tone.frequency.exponentialRampToValueAtTime(380, now + 0.08);
  envelope.gain.setValueAtTime(0.001, now);
  envelope.gain.exponentialRampToValueAtTime(0.095, now + 0.012);
  envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  tone.connect(envelope).connect(output);
  tone.start(now);
  tone.stop(now + 0.16);
}

export function useMosqueCourtyardActivities(enabled: boolean, speechEnabled: boolean) {
  const [session, setSession] = useState<MosqueActivitySession | null>(null);
  const sessionRef = useRef<MosqueActivitySession | null>(null);
  const audio = useRef<{ context: AudioContext; timer: number } | null>(null);
  const stoppedFountain = useRef<MosqueFountainSession | null>(null);
  const previewStart = useRef<number | null>(null);
  const [fountainPreview, setFountainPreview] = useState<MosqueFountainSession | null>(null);
  const speech = useRef(speechEnabled);
  const reflectionTimer = useRef<number | undefined>(undefined);

  const update = useCallback((next: MosqueActivitySession | null) => {
    sessionRef.current = next;
    setSession(next);
  }, []);

  const stopAudio = useCallback(() => {
    const playing = audio.current;
    if (!playing) return;
    audio.current = null;
    window.clearInterval(playing.timer);
    void playing.context.close().catch(() => {});
  }, []);

  const close = useCallback(() => {
    stopAudio();
    window.clearTimeout(reflectionTimer.current);
    if (sessionRef.current) update(null);
  }, [stopAudio, update]);

  useEffect(() => {
    speech.current = speechEnabled;
    if (!speechEnabled) stopAudio();
  }, [speechEnabled, stopAudio]);

  const observeTap = useCallback((nearby: boolean) => {
    if (nearby === (previewStart.current !== null)) return;
    previewStart.current = nearby ? performance.now() : null;
    setFountainPreview(previewStart.current === null
      ? null : stoppedFountain.current ?? { kind: 'fountain', startedAt: previewStart.current });
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && sessionRef.current) close();
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      stoppedFountain.current = null;
      observeTap(false);
      close();
    };
  }, [enabled, close, observeTap]);

  const runFountain = useCallback((startedAt: number) => {
    stopAudio();
    stoppedFountain.current = null;
    const running: MosqueFountainSession = { kind: 'fountain', startedAt };
    if (previewStart.current !== null) setFountainPreview(running);
    update(running);
    if (!speech.current || typeof AudioContext === 'undefined') return;
    try {
      const context = new AudioContext();
      const output = context.createGain();
      output.connect(context.destination);
      const timer = window.setInterval(() => soundDrop(context, output), MOSQUE_DROP_INTERVAL_MS);
      audio.current = { context, timer };
      void context.resume().catch(() => {
        if (audio.current?.context === context) stopAudio();
      });
    } catch {
      // The visual activity is available without browser audio.
    }
  }, [stopAudio, update]);

  const startFountain = useCallback(() => runFountain(performance.now()), [runFountain]);

  const closeTap = useCallback(() => {
    const active = sessionRef.current;
    if (active && active.kind !== 'fountain') return;
    if (stoppedFountain.current) return;
    const startedAt = active?.startedAt ?? previewStart.current;
    if (startedAt === null) return;
    stopAudio();
    const stopped: MosqueFountainSession = { kind: 'fountain', startedAt, stoppedAt: performance.now() };
    stoppedFountain.current = stopped;
    if (previewStart.current !== null) setFountainPreview(stopped);
    update(stopped);
  }, [stopAudio, update]);

  const open = useCallback((activity: MosqueActivity) => {
    const active = sessionRef.current;
    if (active?.kind === activity) {
      if (activity === 'fountain') closeTap();
      return;
    }
    close();
    if (activity === 'fountain') {
      if (stoppedFountain.current) update(stoppedFountain.current);
      else runFountain(previewStart.current ?? performance.now());
    }
    else if (activity === 'arcade') update({ kind: 'arcade', counted: [] });
    else update({ kind: 'threshold' });
  }, [close, closeTap, runFountain, update]);

  const finishThreshold = useCallback(() => {
    if (sessionRef.current?.kind !== 'threshold') return;
    update({ kind: 'threshold-finished' });
    reflectionTimer.current = window.setTimeout(close, REFLECTION_NOTICE_MS);
  }, [close, update]);

  const count = useCallback((id: string) => {
    const active = sessionRef.current;
    if (active?.kind !== 'arcade' || active.counted.includes(id) ||
        !MOSQUE_ARCADE_COLUMNS.some((column) => column.id === id)) return;
    update({ ...active, counted: [...active.counted, id] });
  }, [update]);

  const onPosition = useCallback((position: Position) => {
    const active = sessionRef.current;
    if (!active || active.kind === 'threshold-finished') return;
    if (active.kind === 'arcade') {
      const column = MOSQUE_ARCADE_COLUMNS.find((column) => distance(position, column.approach) <= COUNT_RADIUS);
      if (column) count(column.id);
      else if (MOSQUE_ARCADE_COLUMNS.every((column) => distance(position, column.approach) > 132)) close();
      return;
    }
    const approach = stopsByActivity.get(active.kind);
    if (approach && distance(position, approach) > approach.exitRadius + 48) close();
  }, [close, count]);

  const read = useCallback(() => sessionRef.current, []);
  const readStoppedFountain = useCallback(() => stoppedFountain.current, []);

  return { session, fountainPreview: session ? null : fountainPreview, observeTap, open, close, closeTap, startFountain, finishThreshold, count, onPosition, read, readStoppedFountain };
}
