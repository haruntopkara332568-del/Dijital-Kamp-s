import { useCallback, useEffect, useRef, useState } from 'react';
import { pickTurkishFemaleVoice } from '@/src/services/speech';
import { prepareTurkishForSpeech } from '@/src/services/turkishSpeechText';
import { scaleSpeechRate } from '@/src/services/accessibilityRuntime';

/**
 * Kızıl Minareli Cami anlatımıyla aynı yöntem: tarayıcının Web Speech API'si, tr-TR,
 * metin `prepareTurkishForSpeech` ile hazırlanır ve cümle cümle okunur (uzun metinlerde
 * bazı motorların takılmasını önler). Kadın sesi varsa o seçilir.
 * Ses kendiliğinden başlamaz; yeni anlatım öncekini susturur.
 * İngilizce sınıfının ses ayarlarına dokunmaz (yalnız kendi sözcesini iptal eder).
 *
 * Cihazda tr-TR ses yoksa `unavailable` true olur; düğme pasifleşir ve not gösterilir.
 * Sesler bazı tarayıcılarda geç yüklenir: `voiceschanged` beklenir, en çok
 * VOICE_WAIT_MS sonra ses listesi hâlâ boşsa Türkçe ses yok sayılır.
 */
const VOICE_WAIT_MS = 2000;

type TurkishVoiceState = 'unknown' | 'yes' | 'no';

function detectTurkishVoice(): TurkishVoiceState {
  if (typeof window === 'undefined') return 'no';
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return 'no';
  const voices = synth.getVoices();
  if (!voices.length) return 'unknown';
  return pickTurkishFemaleVoice(voices) ? 'yes' : 'no';
}

export function useTourNarration() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [turkishVoice, setTurkishVoice] = useState<TurkishVoiceState>(detectTurkishVoice);
  const run = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  const stop = useCallback(() => {
    run.current++;
    window.clearTimeout(timer.current);
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id: string, text: string) => {
    stop();
    const synth = window.speechSynthesis;
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') {
      setTurkishVoice('no');
      return;
    }
    const voice = pickTurkishFemaleVoice(synth.getVoices());
    if (!voice) {
      // Türkçe ses yok: başka dilde (yanlış telaffuzla) okumak yerine düğme pasifleşir.
      setTurkishVoice('no');
      return;
    }
    const sentences = text.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean);
    const token = run.current;
    setTurkishVoice('yes');
    setSpeakingId(id);

    const next = (index: number) => {
      if (run.current !== token) return;
      const sentence = sentences[index];
      if (!sentence) {
        setSpeakingId(null);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(prepareTurkishForSpeech(sentence));
      utterance.lang = 'tr-TR';
      utterance.voice = voice;
      utterance.rate = scaleSpeechRate(0.92);
      let done = false;
      const advance = () => {
        if (done) return;
        done = true;
        window.clearTimeout(timer.current);
        next(index + 1);
      };
      utterance.onend = advance;
      utterance.onerror = advance;
      // Bazı motorlar onend göndermez; cümle uzunluğuna göre güvenlik süresi.
      timer.current = window.setTimeout(() => {
        if (run.current !== token) return;
        synth.cancel();
        advance();
      }, Math.max(5000, sentence.length * 180));
      try {
        synth.speak(utterance);
      } catch {
        advance();
      }
    };
    next(0);
  }, [stop]);

  useEffect(() => stop, [stop]);

  useEffect(() => {
    if (turkishVoice !== 'unknown') return;
    const synth = window.speechSynthesis;
    const update = () => {
      const state = detectTurkishVoice();
      if (state !== 'unknown') setTurkishVoice(state);
    };
    synth?.addEventListener?.('voiceschanged', update);
    const timeout = window.setTimeout(() => {
      setTurkishVoice((current) => (current === 'unknown' ? (detectTurkishVoice() === 'yes' ? 'yes' : 'no') : current));
    }, VOICE_WAIT_MS);
    return () => {
      synth?.removeEventListener?.('voiceschanged', update);
      window.clearTimeout(timeout);
    };
  }, [turkishVoice]);

  return { speak, stop, speakingId, unavailable: turkishVoice === 'no', voicesReady: turkishVoice !== 'unknown' };
}
