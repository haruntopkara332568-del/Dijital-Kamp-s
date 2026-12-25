import { useCallback, useEffect, useReducer, useState } from 'react';
import { SCIENCE_EXPERIMENT, type ShadowPrediction, type ShadowReflection } from '@/src/data/scienceExperimentContent';
import { speakSegments, stopSpeaking } from '@/src/services/speech';
import { createExperiment, experimentPhase, experimentReducer } from './scienceShadow';

const OPENING_SENTENCES = SCIENCE_EXPERIMENT.opening.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean);

export function useScienceExperiment(active: boolean, speechEnabled: boolean) {
  const [state, dispatch] = useReducer(experimentReducer, undefined, createExperiment);
  const [session, setSession] = useState(0);

  // Açılış repliği: ses açıksa her yeni denemede bir kez okunur, kapalıysa sessiz kalınır.
  // Cümle cümle okunur: her cümlenin kayıtlı sesi önce çalar (akıllı tahtada Türkçe konuşma motoru olmayabilir).
  useEffect(() => {
    if (!active || !speechEnabled) return;
    void speakSegments(OPENING_SENTENCES.map((text) => ({ lang: 'tr-TR' as const, text })));
    return () => stopSpeaking();
  }, [active, speechEnabled, session]);

  const predict = useCallback((prediction: ShadowPrediction) => dispatch({ type: 'predict', prediction }), []);
  const moveMarker = useCallback((side: 0 | 1, value: number) => dispatch({ type: 'marker', side, value }), []);
  const moveLamp = useCallback((stop: number) => dispatch({ type: 'lamp', stop }), []);
  const record = useCallback(() => dispatch({ type: 'record' }), []);
  const reflect = useCallback((reflection: ShadowReflection) => dispatch({ type: 'reflect', reflection }), []);
  const retry = useCallback(() => {
    dispatch({ type: 'reset' });
    setSession((value) => value + 1);
  }, []);

  return { state, phase: experimentPhase(state), predict, moveMarker, moveLamp, record, reflect, retry };
}
