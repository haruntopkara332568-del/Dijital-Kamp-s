import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getMosqueActivity, MOSQUE_ARCADE_COLUMNS, MOSQUE_DROP_INTERVAL_MS, MOSQUE_STOP_POINTS, MOSQUE_TAPS,
  type MosqueActivity,
} from '@/src/data/mosque';
import type { Position } from './types';
import { useMosqueAudio } from './useMosqueAudio';

export type MosqueFountainSession = { kind: 'fountain'; startedAt: number; stoppedAt?: number };
export type MosqueActivitySession =
  | { kind: 'threshold' | 'threshold-finished' }
  | MosqueFountainSession
  | { kind: 'arcade'; counted: readonly string[] };

const REFLECTION_NOTICE_MS = 7500;
const COUNT_RADIUS = 25;
const FOUNTAIN_DROP_INTERVAL_MS = MOSQUE_DROP_INTERVAL_MS / MOSQUE_TAPS.length;

export function mosqueDropCount(startedAt: number, now: number) {
  return Math.max(0, Math.floor((now - startedAt) / FOUNTAIN_DROP_INTERVAL_MS));
}

const fountainApproaches = MOSQUE_STOP_POINTS
  .filter(({ id }) => getMosqueActivity(id) === 'fountain')
  .map(({ approach }) => approach);
const fountainLeftEdge = Math.min(...fountainApproaches.map(({ x }) => x));
const fountainRightEdge = Math.max(...fountainApproaches.map(({ x }) => x));
const fountainApproach = fountainApproaches[0];
const thresholdApproach = MOSQUE_STOP_POINTS.find(({ id }) => getMosqueActivity(id) === 'threshold')!.approach;

function distance(a: Position, b: Position) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function useMosqueCourtyardActivities(enabled: boolean, mosqueAudioActive: boolean) {
  const [session, setSession] = useState<MosqueActivitySession | null>(null);
  const sessionRef = useRef<MosqueActivitySession | null>(null);
  const stoppedFountain = useRef<MosqueFountainSession | null>(null);
  const previewStart = useRef<number | null>(null);
  const [fountainPreview, setFountainPreview] = useState<MosqueFountainSession | null>(null);
  const reflectionTimer = useRef<number | undefined>(undefined);
  const flowingFountain = session?.kind === 'fountain' ? session : session === null ? fountainPreview : null;
  const audio = useMosqueAudio(mosqueAudioActive, enabled && flowingFountain !== null && flowingFountain.stoppedAt === undefined, FOUNTAIN_DROP_INTERVAL_MS);

  const update = useCallback((next: MosqueActivitySession | null) => {
    sessionRef.current = next;
    setSession(next);
  }, []);

  const close = useCallback(() => {
    window.clearTimeout(reflectionTimer.current);
    if (sessionRef.current) update(null);
  }, [update]);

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
    stoppedFountain.current = null;
    const running: MosqueFountainSession = { kind: 'fountain', startedAt };
    if (previewStart.current !== null) setFountainPreview(running);
    update(running);
  }, [update]);

  const startFountain = useCallback(() => runFountain(performance.now()), [runFountain]);

  const closeTap = useCallback(() => {
    const active = sessionRef.current;
    if (active && active.kind !== 'fountain') return;
    if (stoppedFountain.current) return;
    const startedAt = active?.startedAt ?? previewStart.current;
    if (startedAt === null) return;
    const stopped: MosqueFountainSession = { kind: 'fountain', startedAt, stoppedAt: performance.now() };
    stoppedFountain.current = stopped;
    if (previewStart.current !== null) setFountainPreview(stopped);
    update(stopped);
  }, [update]);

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
    const atFountain = active.kind === 'fountain';
    const approach = atFountain ? fountainApproach : thresholdApproach;
    const nearestX = atFountain ? Math.min(fountainRightEdge, Math.max(fountainLeftEdge, position.x)) : approach.x;
    if (distance(position, { x: nearestX, y: approach.y }) > approach.exitRadius + 48) close();
  }, [close, count]);

  const read = useCallback(() => sessionRef.current, []);
  const readStoppedFountain = useCallback(() => stoppedFountain.current, []);

  return { session, fountainPreview: session ? null : fountainPreview, observeTap, open, close, closeTap, startFountain, finishThreshold, count, onPosition, read, readStoppedFountain, audio };
}
