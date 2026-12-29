import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EMERGENCY_NUMBER,
  FIREFIGHTER_DRILL,
  type FirefighterChoice,
  type FirefighterStep,
} from '@/src/data/firefighterStationContent';
import { keyHintText } from './touchPadVisibility';
import { getSpeechVoices, isKnownMaleTurkishVoice, pickTurkishFemaleVoice, speakSegments, stopSpeaking } from '@/src/services/speech';
import { prepareTurkishForSpeech } from '@/src/services/turkishSpeechText';
import { anyRecorded } from '@/src/data/recordedVoices';

/** take: her yeni söz için artar; ekranda ve seste aynı metin kullanılır. */
type Say = { step: FirefighterStep; text: string; take: number; tone: 'prompt' | 'success' | 'retry' };

const DIAL_LENGTH = EMERGENCY_NUMBER.length;
/** Başarı sözünden sonra sıradaki adıma geçmeden önce beklenen en kısa süre. */
export const FIREFIGHTER_ADVANCE_MS = 2200;
/** Başarı sözü sesli okunduğunda, söz bittikten sonra sıradaki adıma geçmeden önceki kısa ara. */
export const FIREFIGHTER_AFTER_SPEECH_MS = 600;

/**
 * Sözün kesilmeden okunması için tanınan süre. Yavaş konuşma ayarı (0,8) ve "112" gibi
 * sayıların okunuşta uzaması da hesaba katılır; süre dolarsa söz durdurulur.
 */
export function firefighterSpeechTimeoutMs(text: string): number {
  return Math.max(6000, prepareTurkishForSpeech(text).length * 180);
}

function promptFor(step: FirefighterStep): string {
  // Balon ve ses aynı metni kullanır; dokunmatikte "E'ye bas" yerine düğme söylenir.
  return keyHintText(FIREFIGHTER_DRILL[step].text);
}

/**
 * İtfaiyeci yangın tatbikatı: öğrenci alarma basar, güvenli çıkış yolunu seçer, toplanma alanına yürür;
 * 112'yi ancak orada, güvenli yerde tuşlar ve görevliye ne söyleyeceğini seçer. Her adımın sözü (ses açıksa) Türkçe okunur.
 */
export function useFirefighterVisit(active: boolean, speechEnabled: boolean) {
  const speechEnabledRef = useRef(speechEnabled);
  const activeRef = useRef(active);
  useEffect(() => {
    speechEnabledRef.current = speechEnabled;
    activeRef.current = active;
  }, [active, speechEnabled]);
  const [say, setSay] = useState<Say>({ step: 'intro', text: promptFor('intro'), take: 0, tone: 'prompt' });
  const sayRef = useRef(say);
  const [alarmOn, setAlarmOn] = useState(false);
  const [dialed, setDialed] = useState('');
  const dialedRef = useRef('');
  const [wrongChoices, setWrongChoices] = useState<readonly string[]>([]);
  const spokenTake = useRef<number | null>(null);
  const playback = useRef<AbortController | null>(null);
  const speaking = useRef(false);
  /** Kayıtlı ses çalarken balonda kaynak notu gösterilir. */
  const [recordedSpeaking, setRecordedSpeaking] = useState(false);
  const advanceTimer = useRef<number | null>(null);
  /** Başarı sözünden sonra gidilecek adım ve sözün başladığı an. */
  const pendingAdvance = useRef<{ next: FirefighterStep; take: number; startedAt: number } | null>(null);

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
    pendingAdvance.current = null;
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
    // Alarm, tatbikat bitene kadar çalar.
    if (step === 'done') setAlarmOn(false);
    speak(step, promptFor(step), 'prompt');
  }, [setDial, speak]);

  /** Bekleyen adıma, verilen süre sonra geçer. */
  const scheduleAdvance = useCallback((delayMs: number) => {
    const pending = pendingAdvance.current;
    if (!pending || advanceTimer.current !== null) return;
    advanceTimer.current = window.setTimeout(() => {
      advanceTimer.current = null;
      pendingAdvance.current = null;
      goTo(pending.next);
    }, delayMs);
  }, [goTo]);

  /**
   * Başarı sözü görünür ve (ses açıksa) SONUNA KADAR okunur; sıradaki adım ancak söz bitince gelir.
   * Ses kapalıysa ya da okunamıyorsa en az FIREFIGHTER_ADVANCE_MS beklenir.
   */
  const succeed = useCallback((text: string, next: FirefighterStep) => {
    speak(sayRef.current.step, text, 'success');
    pendingAdvance.current = { next, take: sayRef.current.take, startedAt: Date.now() };
    if (!speechEnabledRef.current || !activeRef.current) scheduleAdvance(FIREFIGHTER_ADVANCE_MS);
  }, [scheduleAdvance, speak]);

  /** Bir sözün okunması bitti (ya da okunamadı): bekleyen başarı geçişi varsa zamanlanır. */
  const finishedSpeaking = useCallback((take: number, spoke: boolean) => {
    const pending = pendingAdvance.current;
    if (!pending || pending.take !== take) return;
    const elapsed = Date.now() - pending.startedAt;
    const delay = spoke
      ? Math.max(FIREFIGHTER_AFTER_SPEECH_MS, FIREFIGHTER_ADVANCE_MS - elapsed)
      : Math.max(0, FIREFIGHTER_ADVANCE_MS - elapsed);
    scheduleAdvance(delay);
  }, [scheduleAdvance]);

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
    succeed(FIREFIGHTER_DRILL.alarm.success, 'exit');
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
      succeed(choice.feedback, step === 'report' ? 'done' : 'walk');
    } else {
      setWrongChoices((current) => (current.includes(choice.label) ? current : [...current, choice.label]));
      speak(step, choice.feedback, 'retry');
    }
  }, [speak, succeed]);

  const isAwaitingAssembly = useCallback(() => sayRef.current.step === 'walk', []);

  const arriveAtAssembly = useCallback(() => {
    if (sayRef.current.step !== 'walk') return;
    goTo('call');
  }, [goTo]);

  const restart = useCallback(() => {
    setAlarmOn(false);
    goTo('alarm');
  }, [goTo]);

  useEffect(() => {
    const { text, take } = say;
    if (spokenTake.current === take) return;
    if (!active || !speechEnabled) {
      // Ses kapandıysa (ya da sahne gizlendiyse) başarı sözünden sonra tatbikat yine de ilerler.
      finishedSpeaking(take, false);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    playback.current = controller;
    void (async () => {
      let spoke = false;
      // Cümle cümle okunur: kaydı olan cümle önce kayıttan çalar (akıllı tahtada Türkçe konuşma motoru olmayabilir).
      const sentences = text.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean);
      const recorded = anyRecorded(sentences);
      try {
        const voices = await getSpeechVoices(signal);
        // Ekip lideri bir kadın; kadın Türkçe ses yoksa başka sese geçilmez. Kayıt da yoksa balon yazıyla devam eder.
        const female = !signal.aborted && voices?.['tr-TR']
          ? pickTurkishFemaleVoice(window.speechSynthesis.getVoices())
          : null;
        const voice = female && !isKnownMaleTurkishVoice(female) ? female : null;
        if (!signal.aborted && (voice || recorded)) {
          speaking.current = true;
          if (recorded) setRecordedSpeaking(true);
          const result = await speakSegments(sentences.map((sentence) => ({ lang: 'tr-TR' as const, text: sentence })), {
            queued: {
              voices: { 'en-US': voices?.['en-US'] ?? null, 'tr-TR': voice },
              signal,
              rates: { 'tr-TR': 0.93, 'en-US': 0.92 },
              timeoutMs: firefighterSpeechTimeoutMs,
              onTimeoutFallback: () => stopSpeaking(),
            },
          });
          spoke = result.spoken;
        }
      } catch {
        // Konuşma balonu seslendirme olmadan da kullanılabilir.
      }
      setRecordedSpeaking(false);
      if (signal.aborted) return;
      spokenTake.current = take;
      speaking.current = false;
      if (playback.current === controller) playback.current = null;
      finishedSpeaking(take, spoke);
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
  }, [active, finishedSpeaking, say, speechEnabled]);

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
    recordedSpeaking,
  };
}
