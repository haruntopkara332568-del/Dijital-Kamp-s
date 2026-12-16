import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EMERGENCY_NUMBER,
  FIREFIGHTER_DRILL,
  type FirefighterChoice,
  type FirefighterStep,
} from '@/src/data/firefighterStationContent';
import { keyHintText } from './touchPadVisibility';
import { getSpeechVoices, isKnownMaleTurkishVoice, pickTurkishFemaleVoice, speakSegments, stopSpeaking } from '@/src/services/speech';

/** take: her yeni söz için artar; ekranda ve seste aynı metin kullanılır. */
type Say = { step: FirefighterStep; text: string; take: number; tone: 'prompt' | 'success' | 'retry' };

const DIAL_LENGTH = EMERGENCY_NUMBER.length;
/** Başarı sözünden sonra sıradaki adıma geçmeden önce beklenen süre. */
export const FIREFIGHTER_ADVANCE_MS = 2200;

function promptFor(step: FirefighterStep): string {
  // Balon ve ses aynı metni kullanır; dokunmatikte "E'ye bas" yerine düğme söylenir.
  return keyHintText(FIREFIGHTER_DRILL[step].text);
}

/**
 * İtfaiyeci yangın tatbikatı: öğrenci alarma basar, 112'yi tuşlar, görevliye ne söyleyeceğini seçer,
 * güvenli çıkış yolunu seçer ve toplanma alanına yürür. Her adımın sözü (ses açıksa) Türkçe okunur.
 */
export function useFirefighterVisit(active: boolean, speechEnabled: boolean) {
  const [say, setSay] = useState<Say>({ step: 'intro', text: promptFor('intro'), take: 0, tone: 'prompt' });
  const sayRef = useRef(say);
  const [alarmOn, setAlarmOn] = useState(false);
  const [dialed, setDialed] = useState('');
  const dialedRef = useRef('');
  const [wrongChoices, setWrongChoices] = useState<readonly string[]>([]);
  const spokenTake = useRef<number | null>(null);
  const playback = useRef<AbortController | null>(null);
  const speaking = useRef(false);
  const advanceTimer = useRef<number | null>(null);

  const setDial = useCallback((value: string) => {
    dialedRef.current = value;
    setDialed(value);
  }, []);

  const cancel = useCallback(() => {
    const controller = playback.current;
    playback.current = null;
    controller?.abort();
    if (speaking.current) {
      speaking.current = false;
      stopSpeaking();
    }
    if (advanceTimer.current !== null) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
    }
  }, []);

  const speak = useCallback((step: FirefighterStep, text: string, tone: Say['tone']) => {
    cancel();
    const next = { step, text, tone, take: sayRef.current.take + 1 };
    sayRef.current = next;
    setSay(next);
  }, [cancel]);

  const goTo = useCallback((step: FirefighterStep) => {
    setWrongChoices([]);
    setDial('');
    speak(step, promptFor(step), 'prompt');
  }, [setDial, speak]);

  /** Başarı sözü görünür, kısa bir süre sonra sıradaki adım gelir. */
  const succeed = useCallback((text: string, next: FirefighterStep) => {
    speak(sayRef.current.step, text, 'success');
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null;
      goTo(next);
    }, FIREFIGHTER_ADVANCE_MS);
  }, [goTo, speak]);

  const begin = useCallback(() => {
    setAlarmOn(false);
    goTo('intro');
  }, [goTo]);

  /** Ekip liderinin önünde [E] ya da "Yeniden dinle": o anki söz yeniden okunur. */
  const listen = useCallback(() => {
    const { step, text, tone } = sayRef.current;
    if (tone === 'success') return;
    speak(step, text, tone);
  }, [speak]);

  const start = useCallback(() => {
    if (sayRef.current.step === 'intro') goTo('alarm');
  }, [goTo]);

  const pressAlarm = useCallback(() => {
    if (sayRef.current.step !== 'alarm' || sayRef.current.tone === 'success') return;
    setAlarmOn(true);
    succeed(FIREFIGHTER_DRILL.alarm.success, 'call');
  }, [succeed]);

  const pressDigit = useCallback((digit: string) => {
    if (sayRef.current.step !== 'call' || sayRef.current.tone === 'success') return;
    if (dialedRef.current.length >= DIAL_LENGTH) return;
    setDial(dialedRef.current + digit);
  }, [setDial]);

  const clearDigit = useCallback(() => setDial(dialedRef.current.slice(0, -1)), [setDial]);

  const placeCall = useCallback(() => {
    if (sayRef.current.step !== 'call' || sayRef.current.tone === 'success') return;
    if (dialedRef.current === EMERGENCY_NUMBER) {
      succeed(FIREFIGHTER_DRILL.call.success, 'report');
    } else {
      setDial('');
      speak('call', FIREFIGHTER_DRILL.call.hint, 'retry');
    }
  }, [setDial, speak, succeed]);

  const choose = useCallback((choice: FirefighterChoice) => {
    const { step, tone } = sayRef.current;
    if ((step !== 'report' && step !== 'exit') || tone === 'success') return;
    if (choice.correct) {
      succeed(choice.feedback, step === 'report' ? 'exit' : 'walk');
    } else {
      setWrongChoices((current) => (current.includes(choice.label) ? current : [...current, choice.label]));
      speak(step, choice.feedback, 'retry');
    }
  }, [speak, succeed]);

  const isAwaitingAssembly = useCallback(() => sayRef.current.step === 'walk', []);

  const arriveAtAssembly = useCallback(() => {
    if (sayRef.current.step !== 'walk') return;
    setAlarmOn(false);
    goTo('done');
  }, [goTo]);

  const restart = useCallback(() => {
    setAlarmOn(false);
    goTo('alarm');
  }, [goTo]);

  useEffect(() => {
    const { text, take } = say;
    if (!active || !speechEnabled || spokenTake.current === take) return;
    const controller = new AbortController();
    const { signal } = controller;
    playback.current = controller;
    void (async () => {
      try {
        const voices = await getSpeechVoices(signal);
        if (signal.aborted || !voices?.['tr-TR']) return;
        // Ekip lideri bir kadın; kadın Türkçe ses yoksa başka sese geçilmez, balon yazıyla devam eder.
        const female = pickTurkishFemaleVoice(window.speechSynthesis.getVoices());
        if (!female || isKnownMaleTurkishVoice(female)) return;
        speaking.current = true;
        await speakSegments([{ lang: 'tr-TR', text }], {
          queued: {
            voices: { ...voices, 'tr-TR': female },
            signal,
            rates: { 'tr-TR': 0.93, 'en-US': 0.92 },
            onTimeoutFallback: () => stopSpeaking(),
          },
        });
      } catch {
        // Konuşma balonu seslendirme olmadan da kullanılabilir.
      }
      if (signal.aborted) return;
      spokenTake.current = take;
      speaking.current = false;
      if (playback.current === controller) playback.current = null;
    })();
    return () => {
      if (playback.current !== controller) return;
      playback.current = null;
      controller.abort();
      if (speaking.current) {
        speaking.current = false;
        stopSpeaking();
      }
    };
  }, [active, say, speechEnabled]);

  useEffect(() => () => {
    if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
  }, []);

  return {
    begin,
    cancel,
    listen,
    start,
    pressAlarm,
    pressDigit,
    clearDigit,
    placeCall,
    choose,
    restart,
    isAwaitingAssembly,
    arriveAtAssembly,
    step: say.step,
    text: say.text,
    tone: say.tone,
    alarmOn,
    dialed,
    wrongChoices,
    bubbleVisible: active,
  };
}
