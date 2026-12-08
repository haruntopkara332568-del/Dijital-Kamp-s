import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  AGRICULTURAL_ENGINEER,
  AGRICULTURAL_LINES,
  WATERING_MS,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';
import { getSpeechVoices, speakSegments, stopSpeaking } from '@/src/services/speech';
import { advancesByItself, agriculturalReducer, createVisit } from './agriculturalFlow';
import { playBeep, playProbe, playValve, playWater } from './agriculturalSounds';

/** Ses yokken satırın okunması için tanınan süre. */
const readingMs = (text: string) => Math.max(1800, text.length * 65);

export function useAgriculturalEngineerVisit(active: boolean, speechEnabled: boolean) {
  const [state, dispatch] = useReducer(agriculturalReducer, undefined, createVisit);
  /** Okunması (veya okuma süresi) biten son gösterim. */
  const [heard, setHeard] = useState(-1);
  const audio = useRef<AudioContext | null>(null);
  const stopWater = useRef<(() => void) | null>(null);
  const wateringStarted = useRef(0);
  const lineId = state.queue[state.index];
  const { take, step } = state;

  /** Ses bağlamı yalnız çocuğun dokunuşu veya tuşuyla açılır. */
  const withAudio = useCallback((play: (context: AudioContext) => void) => {
    if (!speechEnabled || typeof AudioContext !== 'function') return;
    try {
      const context = audio.current ??= new AudioContext();
      if (context.state === 'suspended') void context.resume().catch(() => {});
      play(context);
    } catch {
      // Ses üretilemese de görsel akış sürer.
    }
  }, [speechEnabled]);

  const silenceWater = useCallback(() => {
    stopWater.current?.();
    stopWater.current = null;
  }, []);

  useEffect(() => () => {
    silenceWater();
    const context = audio.current;
    audio.current = null;
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }, [silenceWater]);

  useEffect(() => {
    if (!speechEnabled) silenceWater();
  }, [speechEnabled, silenceWater]);

  // Görünen satır okunur; ses kapalıysa veya uygun ses yoksa okuma süresi beklenir.
  useEffect(() => {
    if (!active) return;
    const line = AGRICULTURAL_LINES[lineId];
    const controller = new AbortController();
    const { signal } = controller;
    const shownAt = Date.now();
    let timer: number | undefined;
    let speaking = false;
    const waitForReading = () => {
      timer = window.setTimeout(() => setHeard(take), Math.max(0, readingMs(line.text) - (Date.now() - shownAt)));
    };

    if (!speechEnabled || navigator.userActivation?.hasBeenActive === false) {
      waitForReading();
    } else {
      void (async () => {
        const voices = await getSpeechVoices(signal).catch(() => null);
        if (signal.aborted) return;
        if (!voices?.['tr-TR']) {
          waitForReading();
          return;
        }
        const { rate, pitch } = AGRICULTURAL_ENGINEER.voice[line.speaker];
        stopSpeaking();
        speaking = true;
        const result = await speakSegments([{ lang: 'tr-TR', text: line.say ?? line.text }], {
          queued: { voices, signal, pitch, rates: { 'tr-TR': rate, 'en-US': rate }, onTimeoutFallback: () => stopSpeaking() },
        });
        speaking = false;
        if (signal.aborted) return;
        if (result.spoken) setHeard(take);
        else waitForReading();
      })();
    }

    return () => {
      controller.abort();
      window.clearTimeout(timer);
      if (speaking) stopSpeaking();
    };
  }, [active, speechEnabled, lineId, take]);

  // Sahneden çıkışta konuşma kesilir.
  useEffect(() => () => stopSpeaking(), []);

  // Kendiliğinden ilerleyen adımlar okumanın bitmesini bekler; sulama en az WATERING_MS sürer.
  useEffect(() => {
    if (!active || heard !== take || !advancesByItself(state)) return;
    const delay = step === 'watering' ? Math.max(350, wateringStarted.current + WATERING_MS - Date.now()) : 350;
    const timer = window.setTimeout(() => dispatch({ type: 'next' }), delay);
    return () => window.clearTimeout(timer);
  }, [active, heard, take, step, state]);

  // Sulamadan sonraki otomatik ölçümün sesi
  useEffect(() => {
    if (step !== 'closeValve') return;
    withAudio((context) => {
      playProbe(context);
      playBeep(context);
    });
  }, [step, withAudio]);

  const measure = useCallback((parcel: ParcelId) => {
    withAudio((context) => {
      playProbe(context);
      playBeep(context);
    });
    dispatch({ type: 'measure', parcel });
  }, [withAudio]);

  const openValve = useCallback(() => {
    wateringStarted.current = Date.now();
    silenceWater();
    withAudio((context) => {
      playValve(context);
      stopWater.current = playWater(context, WATERING_MS / 1000);
    });
    dispatch({ type: 'openValve' });
  }, [silenceWater, withAudio]);

  const closeValve = useCallback(() => {
    silenceWater();
    withAudio(playValve);
    dispatch({ type: 'closeValve' });
  }, [silenceWater, withAudio]);

  const answer = useCallback((parcel: ParcelId) => dispatch({ type: 'answer', parcel }), []);
  const next = useCallback(() => dispatch({ type: 'next' }), []);
  const replay = useCallback(() => dispatch({ type: 'replay' }), []);
  const reset = useCallback(() => {
    silenceWater();
    dispatch({ type: 'reset' });
  }, [silenceWater]);

  return { state, lineId, line: AGRICULTURAL_LINES[lineId], measure, answer, openValve, closeValve, next, replay, reset };
}
