import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { prepareTurkishForSpeech } from '@/src/services/turkishSpeechText';
import type { MosqueScene } from '@/src/data/mosque';
import { MOSQUE_TEACHER } from '@/src/data/mosqueContent';
import { applySpeechPlaybackRate, scaleSpeechRate } from '@/src/services/accessibilityRuntime';
import { hasRecordedVoices, recordedVoiceSrc } from '@/src/data/recordedVoices';
import { splitNarrationSentences } from '@/src/data/recordedVoiceCatalog';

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
  synth: SpeechSynthesis | null;
  timer?: number;
  utterance?: SpeechSynthesisUtterance;
  /** Kayıtlı cümle çalıyorsa ses dosyası (akıllı tahtada konuşma motoru olmasa da çalar). */
  audio?: HTMLAudioElement;
  /** Her cümlede artar; geç gelen bitiş olayları bir sonraki cümleyi atlatmasın. */
  step: number;
  continueLine: () => void;
  append: (lines: { text: string; index: number }[]) => void;
  paused: boolean;
};

let narrationEnabled = true;

function stopAudio(current: Reading) {
  const audio = current.audio;
  if (!audio) return;
  current.audio = undefined;
  audio.onended = null;
  audio.onerror = null;
  try {
    audio.pause();
  } catch {
    // Bazı tarayıcılar yüklenmemiş sesi durdururken hata verir.
  }
}

function turkishVoices(synth: SpeechSynthesis) {
  return synth.getVoices().filter((voice) => /^tr(?:[-_]|$)/i.test(voice.lang))
    .sort((first, second) => Number(second.localService) - Number(first.localService)
      || Number(second.lang.toLowerCase() === 'tr-tr') - Number(first.lang.toLowerCase() === 'tr-tr'));
}

/**
 * Akıllı tahtalar ve bazı Android tarayıcıları ses listesini hiç doldurmaz (getVoices() boş döner),
 * ama `lang = 'tr-TR'` verilen cümleyi varsayılan Türkçe motorla okur. Diğer binalardaki ortak
 * konuşma motoru da böyle davranır. Liste doluysa ve içinde Türkçe ses yoksa okumayız; aksi
 * hâlde Türkçe metin yabancı aksanla okunur.
 */
export function mosqueSpeechPlan(synth: SpeechSynthesis | undefined | null): { canSpeak: boolean; voices: SpeechSynthesisVoice[] } {
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return { canSpeak: false, voices: [] };
  const all = synth.getVoices();
  const voices = turkishVoices(synth);
  return { canSpeak: voices.length > 0 || all.length === 0, voices };
}

export function useMosqueNarration(scene: MosqueScene | null, blockEffects: (blocked: boolean) => void) {
  const [enabled, setEnabled] = useState(() => narrationEnabled);
  const [engineVoice, setEngineVoice] = useState(false);
  // Kayıtlı sesler motor olmadan da çalar; düğme ve karşılama bunlarla da açılır.
  const hasVoice = engineVoice || hasRecordedVoices();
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
    current.step++;
    stopAudio(current);
    if (current.utterance) current.synth?.cancel();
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
    const synth = window.speechSynthesis ?? null;
    if (!narrationEnabled || quiet.current || !activated.current) return false;
    // Sesler sayfa açıldıktan çok sonra yüklenebilir; her okumada listeyi yeniden sor.
    const plan = mosqueSpeechPlan(synth);
    voices.current = plan.voices;
    const voice: SpeechSynthesisVoice | undefined = plan.voices.length
      ? plan.voices[(options.voiceIndex ?? 0) % plan.voices.length]
      : undefined;
    const sentences = lines.flatMap((line, index) =>
      splitNarrationSentences(line).map((text) => ({ text, index })));
    if (!sentences.length) return false;
    // Konuşma motoru yoksa yalnız kayıtlı cümleler çalar (akıllı tahta).
    if (!plan.canSpeak && !sentences.some((sentence) => recordedVoiceSrc(sentence.text))) return false;
    if (options.append && reading.current?.owner === options.owner) {
      reading.current.append(sentences);
      return true;
    }
    blockEffects(true);
    cancelReading();
    let nextSentence = 0;
    const rateNow = () => scaleSpeechRate(typeof options.rate === 'function' ? options.rate() : options.rate ?? 0.92);
    const current: Reading = {
      owner: options.owner, synth, paused: false, step: 0,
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
        const step = ++current.step;
        const live = () => reading.current === current && current.step === step;
        const advance = () => {
          if (!live()) return;
          window.clearTimeout(current.timer);
          current.utterance = undefined;
          stopAudio(current);
          nextSentence++;
          current.continueLine();
        };
        setStatus({ owner: options.owner, paused: false, sentence: sentence.text });
        options.onLine?.(sentence.index);

        const speakWithEngine = () => {
          if (!live()) return;
          if (!synth || !plan.canSpeak) {
            advance();
            return;
          }
          const utterance = new SpeechSynthesisUtterance(prepareTurkishForSpeech(sentence.text));
          utterance.lang = 'tr-TR';
          if (voice) utterance.voice = voice;
          utterance.pitch = options.pitch ?? 1;
          utterance.rate = rateNow();
          current.utterance = utterance;
          utterance.onend = advance;
          utterance.onerror = advance;
          window.clearTimeout(current.timer);
          current.timer = window.setTimeout(() => {
            if (!live() || current.utterance !== utterance) return;
            utterance.onend = null;
            utterance.onerror = null;
            synth.cancel();
            advance();
          }, Math.max(5000, sentence.text.length * 180));
          try {
            // Bazı Chromium sürümleri motoru duraklatılmış bırakır; konuşmadan önce uyandır.
            if (synth.paused) synth.resume();
            synth.speak(utterance);
          } catch {
            advance();
          }
        };

        const src = recordedVoiceSrc(sentence.text);
        if (!src || typeof Audio === 'undefined') {
          speakWithEngine();
          return;
        }
        // Kayıtlı ses: musluk ve minare sesleri gibi doğrudan çalar; dosya açılmazsa motor denenir.
        let audio: HTMLAudioElement;
        try {
          audio = new Audio(src);
        } catch {
          speakWithEngine();
          return;
        }
        applySpeechPlaybackRate(audio);
        audio.playbackRate = Math.min(2, Math.max(0.5, audio.playbackRate * (rateNow() / scaleSpeechRate(0.92))));
        current.audio = audio;
        let fellBack = false;
        const fallBack = () => {
          if (fellBack || !live() || current.audio !== audio) return;
          fellBack = true;
          stopAudio(current);
          speakWithEngine();
        };
        audio.onended = advance;
        audio.onerror = fallBack;
        current.timer = window.setTimeout(() => {
          // Ses takılırsa anlatım durmasın.
          if (live() && current.audio === audio) advance();
        }, Math.max(8000, sentence.text.length * 200) / Math.max(0.5, audio.playbackRate));
        try {
          const started = audio.play();
          if (started && typeof started.catch === 'function') started.catch(fallBack);
        } catch {
          fallBack();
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
      current.step++;
      stopAudio(current);
      if (current.utterance) current.synth?.cancel();
      current.utterance = undefined;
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
    if (!scene) return;
    const synth = window.speechSynthesis;
    if (!synth) {
      return () => {
        quiet.current = false;
        stop();
      };
    }
    const refresh = () => {
      const plan = mosqueSpeechPlan(synth);
      voices.current = plan.voices;
      setEngineVoice(plan.canSpeak);
    };
    refresh();
    const retries = [1000, 3000].map((delay) => window.setTimeout(refresh, delay));
    synth.addEventListener('voiceschanged', refresh);
    return () => {
      retries.forEach((retry) => window.clearTimeout(retry));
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
