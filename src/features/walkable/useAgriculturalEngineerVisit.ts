import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import {
  AGRICULTURAL_GUIDE,
  AGRICULTURAL_LINES,
  AGRICULTURAL_VOICE_FOLDER,
  AGRICULTURAL_VOICE_FORMATS,
  PROBE_DROP_MS,
  WATERING_MS,
  type AgriculturalLineId,
  type ParcelId,
} from '@/src/data/agriculturalEngineerContent';
import { getSpeechVoices, isKnownMaleTurkishVoice, pickTurkishFemaleVoice, speakSegments, stopSpeaking } from '@/src/services/speech';
import { advancesByItself, agriculturalReducer, createVisit, currentLineId } from './agriculturalFlow';
import { createGuide, guideGoal, stepGuide } from './agriculturalGuide';
import { playBeep, playProbe, playValve, playWater } from './agriculturalSounds';
import { loadClip, type ClipSource, type VoiceAudio } from './useVeterinaryClinicVisit';
import type { Position } from './types';

/** Her satırın denenecek ses dosyaları; nesneler sabittir ki önbellek çalışsın. */
const VOICE_SOURCES = Object.fromEntries(
  Object.entries(AGRICULTURAL_LINES).map(([id, { file }]) => [
    id,
    AGRICULTURAL_VOICE_FORMATS.map((format) => ({ audioSrc: `${AGRICULTURAL_VOICE_FOLDER}${file}.${format}` })),
  ]),
) as Record<AgriculturalLineId, ClipSource[]>;

/** Ses yokken satırın okunması için tanınan süre. */
const readingMs = (text: string) => Math.max(1800, text.length * 65);

async function findClip(audio: VoiceAudio, id: AgriculturalLineId) {
  for (const source of VOICE_SOURCES[id]) {
    const buffer = await loadClip(audio, source);
    if (buffer) return buffer;
  }
  return null;
}

export function useAgriculturalEngineerVisit(active: boolean, speechEnabled: boolean) {
  const [state, dispatch] = useReducer(agriculturalReducer, undefined, createVisit);
  const stateRef = useRef(state);
  /** Okunması (veya okuma süresi) biten son gösterim. */
  const [heard, setHeard] = useState(-1);
  /** ElevenLabs kaydı çalarken kaynak notu gösterilir (ücretsiz plan şartı). */
  const [clipPlaying, setClipPlaying] = useState(false);
  const audio = useRef<VoiceAudio | null>(null);
  const speechRef = useRef(speechEnabled);
  const stopWater = useRef<(() => void) | null>(null);
  const timers = useRef<number[]>([]);
  const wateringStarted = useRef(0);
  const plantedAt = useRef<Partial<Record<ParcelId, number>>>({});
  const guide = useRef(createGuide());
  const lastFrame = useRef(0);
  const { take, step } = state;
  const lineId = currentLineId(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    speechRef.current = speechEnabled;
    if (!speechEnabled) stopWater.current?.();
  }, [speechEnabled]);

  /** Ses bağlamı çocuğun dokunuşu veya tuşuyla açılır; klipler ve efektler onu paylaşır. */
  const openAudio = useCallback((): VoiceAudio | null => {
    if (typeof AudioContext !== 'function') return null;
    try {
      const output = audio.current ??= { context: new AudioContext(), controller: new AbortController(), clips: new Map() };
      if (output.context.state === 'suspended') void output.context.resume().catch(() => {});
      return output;
    } catch {
      return null;
    }
  }, []);

  const withAudio = useCallback((play: (context: AudioContext) => void) => {
    const output = speechRef.current ? openAudio() : null;
    if (!output) return;
    try {
      play(output.context);
    } catch {
      // Ses üretilemese de görsel akış sürer.
    }
  }, [openAudio]);

  const silence = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    stopWater.current?.();
    stopWater.current = null;
    stopSpeaking();
  }, []);

  const cancel = useCallback(() => {
    silence();
    const output = audio.current;
    audio.current = null;
    if (!output) return;
    output.controller.abort();
    if (output.context.state !== 'closed') void output.context.close().catch(() => {});
  }, [silence]);

  useEffect(() => cancel, [cancel]);

  const prepare = useCallback(() => {
    const output = speechRef.current ? openAudio() : null;
    if (!output) return;
    for (const id of Object.keys(VOICE_SOURCES) as AgriculturalLineId[]) void findClip(output, id);
  }, [openAudio]);

  const begin = useCallback(() => {
    plantedAt.current = {};
    guide.current = createGuide();
    lastFrame.current = 0;
    setHeard(-1);
    dispatch({ type: 'reset' });
  }, []);

  // Görünen satır: önce ses dosyası, yoksa kadın Türkçe tarayıcı sesi, o da yoksa yalnız yazı (okuma süresi).
  useEffect(() => {
    if (!active) return;
    const line = AGRICULTURAL_LINES[lineId];
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number | undefined;
    let source: AudioBufferSourceNode | null = null;
    let speaking = false;
    const done = () => { if (!signal.aborted) setHeard(take); };
    const waitForReading = () => { timer = window.setTimeout(done, readingMs(line.text)); };

    const speakWithBrowser = async () => {
      const voices = await getSpeechVoices(signal).catch(() => null);
      if (signal.aborted) return;
      if (!voices?.['tr-TR']) {
        waitForReading();
        return;
      }
      // Ziraat mühendisi bir kadın; kadın Türkçe ses yoksa başka sese geçilmez, yazıyla devam edilir.
      const female = pickTurkishFemaleVoice(window.speechSynthesis.getVoices());
      if (!female || isKnownMaleTurkishVoice(female)) {
        waitForReading();
        return;
      }
      speaking = true;
      const result = await speakSegments([{ lang: 'tr-TR', text: line.say ?? line.text }], {
        queued: {
          voices: { ...voices, 'tr-TR': female }, signal, pitch: 1.08,
          rates: { 'tr-TR': 0.95, 'en-US': 0.95 }, onTimeoutFallback: () => stopSpeaking(),
        },
      });
      speaking = false;
      if (result.spoken) done();
      else if (!signal.aborted) waitForReading();
    };

    const output = speechEnabled ? openAudio() : null;
    if (!speechEnabled) {
      waitForReading();
    } else if (!output) {
      void speakWithBrowser();
    } else {
      void findClip(output, lineId).then((buffer) => {
        if (signal.aborted) return;
        if (!buffer || output.context.state !== 'running') {
          void speakWithBrowser();
          return;
        }
        source = output.context.createBufferSource();
        source.buffer = buffer;
        source.connect(output.context.destination);
        source.onended = () => { setClipPlaying(false); done(); };
        setClipPlaying(true);
        source.start();
      }).catch(() => waitForReading());
    }

    return () => {
      controller.abort();
      window.clearTimeout(timer);
      if (source) {
        source.onended = null;
        try { source.stop(); } catch { /* Henüz başlamamış olabilir. */ }
        source.disconnect();
      }
      if (speaking) stopSpeaking();
      setClipPlaying(false);
    };
  }, [active, speechEnabled, lineId, take, openAudio]);

  // Okuma bitince kendiliğinden ilerlenir; sulama en az WATERING_MS sürer.
  useEffect(() => {
    if (!active || heard !== take) return;
    if (!state.aside && !advancesByItself(state)) return;
    const delay = state.aside ? 600
      : step === 'watering' ? Math.max(350, wateringStarted.current + WATERING_MS - Date.now()) : 450;
    const timer = window.setTimeout(() => dispatch({ type: state.aside ? 'endAside' : 'next' }), delay);
    return () => window.clearTimeout(timer);
  }, [active, heard, take, step, state]);

  // Sulamadan sonra dikili ölçer yeniden okur.
  useEffect(() => {
    if (step === 'closeValve') withAudio(playBeep);
  }, [step, withAudio]);

  const measure = useCallback((parcel: ParcelId) => {
    const current = stateRef.current;
    if (current.step !== 'measure' || current.readings[parcel] !== undefined) return;
    plantedAt.current[parcel] = performance.now();
    // Uç toprağa değdiğinde "tık", ardından "bip".
    timers.current.push(window.setTimeout(() => withAudio((context) => {
      playProbe(context);
      playBeep(context);
    }), PROBE_DROP_MS));
    dispatch({ type: 'measure', parcel });
  }, [withAudio]);

  const openValve = useCallback(() => {
    if (stateRef.current.step !== 'goValve') return;
    wateringStarted.current = Date.now();
    stopWater.current?.();
    withAudio((context) => {
      playValve(context);
      stopWater.current = playWater(context, WATERING_MS / 1000);
    });
    dispatch({ type: 'openValve' });
  }, [withAudio]);

  const closeValve = useCallback(() => {
    if (stateRef.current.step !== 'closeValve') return;
    stopWater.current?.();
    stopWater.current = null;
    withAudio(playValve);
    dispatch({ type: 'closeValve' });
  }, [withAudio]);

  const valveInfo = useCallback(() => dispatch({ type: 'valveInfo' }), []);
  const answer = useCallback((parcel: ParcelId) => dispatch({ type: 'answer', parcel }), []);
  const next = useCallback(() => dispatch({ type: stateRef.current.aside ? 'endAside' : 'next' }), []);
  const replay = useCallback(() => dispatch({ type: 'replay' }), []);
  const reset = useCallback(() => {
    silence();
    begin();
  }, [silence, begin]);

  /** Çizim döngüsü her karede çağırır; mühendisi de bu sırada yürütür. */
  const readScene = useCallback((player: Position, reducedMotion: boolean) => {
    const current = stateRef.current;
    const now = performance.now();
    const delta = lastFrame.current ? Math.min((now - lastFrame.current) / 1000, 0.1) : 0;
    lastFrame.current = now;
    const speed = AGRICULTURAL_GUIDE.speed * (reducedMotion ? AGRICULTURAL_GUIDE.reducedSpeedFactor : 1);
    stepGuide(guide.current, guideGoal(current.step, player, guide.current.goal), player, delta, speed);
    return { state: current, guide: guide.current, plantedAt: plantedAt.current, now };
  }, []);

  return {
    state, lineId, line: AGRICULTURAL_LINES[lineId], clipPlaying,
    begin, cancel, prepare, readScene, measure, answer, openValve, closeValve, valveInfo, next, replay, reset,
  };
}
