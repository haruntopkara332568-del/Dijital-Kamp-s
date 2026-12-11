import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { prepareTurkishForSpeech } from '@/src/services/turkishSpeechText';
import type { MosqueScene } from '@/src/data/mosque';
import { MOSQUE_TEACHER } from '@/src/data/mosqueContent';
import { scaleSpeechRate } from '@/src/services/accessibilityRuntime';

export type MosqueNarrationOwner = 'welcome' | 'courtyard' | 'panel' | 'minbar' | 'story' | 'listening' | 'teacher-notes' | 'courtyard-map' | 'answer';
type NarrationOptions = {
  owner: MosqueNarrationOwner;
  pitch?: number;
  rate?: number | (() => number);
  voiceIndex?: number;
  onLine?: (index: number) => void;
  onDone?: () => void;
  append?: boolean;
};
type Reading = {
  owner: MosqueNarrationOwner;
  synth: SpeechSynthesis;
  timer?: number;
  utterance?: SpeechSynthesisUtterance;
  continueLine: () => void;
  append: (lines: { text: string; index: number }[]) => void;
  paused: boolean;
};

let narrationEnabled = true;

function turkishVoices(synth: SpeechSynthesis) {
  return synth.getVoices().filter((voice) => /^tr(?:[-_]|$)/i.test(voice.lang))
    .sort((first, second) => Number(second.localService) - Number(first.localService)
      || Number(second.lang.toLowerCase() === 'tr-tr') - Number(first.lang.toLowerCase() === 'tr-tr'));
}

export function useMosqueNarration(scene: MosqueScene | null, blockEffects: (blocked: boolean) => void) {
  const [enabled, setEnabled] = useState(() => narrationEnabled);
  const [hasVoice, setHasVoice] = useState(false);
  const [status, setStatus] = useState<{ owner: MosqueNarrationOwner; paused: boolean; sentence: string } | null>(null);
  const activated = useRef(false);
  const voices = useRef<SpeechSynthesisVoice[]>([]);
  const reading = useRef<Reading | null>(null);
  const quiet = useRef(false);
  const introduced = useRef(new Set<MosqueScene>());

  const cancelReading = useCallback(() => {
    const current = reading.current;
    if (!current) return;
    reading.current = null;
    window.clearTimeout(current.timer);
    if (current.utterance) current.synth.cancel();
    setStatus(null);
  }, []);

  const stop = useCallback((owner?: MosqueNarrationOwner) => {
    if (owner && reading.current?.owner !== owner) return;
    cancelReading();
    blockEffects(quiet.current);
  }, [blockEffects, cancelReading]);

  const setQuiet = useCallback((value: boolean) => {
    quiet.current = value;
    if (value) cancelReading();
    blockEffects(value || reading.current !== null);
  }, [blockEffects, cancelReading]);

  const play = useCallback((lines: readonly string[], options: NarrationOptions) => {
    const synth = window.speechSynthesis;
    if (!narrationEnabled || quiet.current || !synth || !activated.current) return false;
    const voice = voices.current[(options.voiceIndex ?? 0) % voices.current.length];
    if (!voice || typeof SpeechSynthesisUtterance === 'undefined') return false;
    const sentences = lines.flatMap((line, index) =>
      line.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean).map((text) => ({ text, index })));
    if (!sentences.length) return false;
    if (options.append && reading.current?.owner === options.owner) {
      reading.current.append(sentences);
      return true;
    }
    blockEffects(true);
    cancelReading();
    let nextSentence = 0;
    const current: Reading = {
      owner: options.owner, synth, paused: false,
      append: (additional) => { sentences.push(...additional); },
      continueLine: () => {
        if (reading.current !== current || current.paused) return;
        const sentence = sentences[nextSentence];
        if (!sentence) {
          reading.current = null;
          setStatus(null);
          options.onDone?.();
          blockEffects(quiet.current || reading.current !== null);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(prepareTurkishForSpeech(sentence.text));
        utterance.lang = 'tr-TR';
        utterance.voice = voice;
        utterance.pitch = options.pitch ?? 1;
        utterance.rate = scaleSpeechRate(typeof options.rate === 'function' ? options.rate() : options.rate ?? 0.92);
        current.utterance = utterance;
        setStatus({ owner: options.owner, paused: false, sentence: sentence.text });
        options.onLine?.(sentence.index);
        const advance = () => {
          if (reading.current !== current || current.utterance !== utterance) return;
          window.clearTimeout(current.timer);
          current.utterance = undefined;
          nextSentence++;
          current.continueLine();
        };
        utterance.onend = advance;
        utterance.onerror = advance;
        current.timer = window.setTimeout(() => {
          if (reading.current !== current || current.utterance !== utterance) return;
          utterance.onend = null;
          utterance.onerror = null;
          synth.cancel();
          advance();
        }, Math.max(5000, sentence.text.length * 180));
        try {
          synth.speak(utterance);
        } catch {
          advance();
        }
      },
    };
    reading.current = current;
    current.continueLine();
    return true;
  }, [blockEffects, cancelReading]);

  const pauseStory = useCallback(() => {
    const current = reading.current;
    if (!current || current.owner !== 'story') return;
    // Pause at the current sentence so browser engines need not resume a suspended utterance.
    current.paused = !current.paused;
    if (current.paused) {
      window.clearTimeout(current.timer);
      current.utterance = undefined;
      current.synth.cancel();
      setStatus((previous) => previous ? { ...previous, paused: true } : previous);
    } else {
      current.continueLine();
    }
  }, []);

  const toggle = useCallback(() => {
    narrationEnabled = !narrationEnabled;
    setEnabled(narrationEnabled);
    if (!narrationEnabled) stop();
  }, [stop]);

  const welcome = useCallback(() => {
    if (scene && !introduced.current.has(scene)
      && play([MOSQUE_TEACHER.welcome[scene]], { owner: 'welcome' })) {
      introduced.current.add(scene);
    }
  }, [play, scene]);

  useLayoutEffect(() => {
    const onGesture = (event: Event) => {
      if (event.isTrusted) activated.current = true;
    };
    const gestures = ['pointerup', 'click', 'keydown'] as const;
    for (const gesture of gestures) window.addEventListener(gesture, onGesture, true);
    if (navigator.userActivation?.hasBeenActive) activated.current = true;
    return () => {
      for (const gesture of gestures) window.removeEventListener(gesture, onGesture, true);
    };
  }, []);

  useLayoutEffect(() => {
    if (!scene || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    const refresh = () => {
      voices.current = typeof SpeechSynthesisUtterance === 'undefined' ? [] : turkishVoices(synth);
      setHasVoice(voices.current.length > 0);
    };
    refresh();
    const retry = window.setTimeout(refresh, 1000);
    synth.addEventListener('voiceschanged', refresh);
    return () => {
      window.clearTimeout(retry);
      synth.removeEventListener('voiceschanged', refresh);
      quiet.current = false;
      stop();
    };
  }, [scene, stop]);

  useLayoutEffect(() => {
    if (!scene || !hasVoice || introduced.current.has(scene)) return;
    if (activated.current) {
      welcome();
      return;
    }
    const announce = (event: Event) => {
      if (event.isTrusted) welcome();
    };
    window.addEventListener('click', announce, true);
    window.addEventListener('keydown', announce, true);
    window.addEventListener('pointerup', announce, true);
    return () => {
      window.removeEventListener('click', announce, true);
      window.removeEventListener('keydown', announce, true);
      window.removeEventListener('pointerup', announce, true);
    };
  }, [hasVoice, scene, welcome]);

  return { enabled, hasVoice, status, toggle, play, stop, pauseStory, setQuiet };
}

export type MosqueNarration = ReturnType<typeof useMosqueNarration>;
