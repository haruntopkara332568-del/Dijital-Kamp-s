import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { pickTurkishFemaleVoice } from '@/src/services/speech';
import { prepareTurkishForSpeech } from '@/src/services/turkishSpeechText';
import { scaleSpeechRate } from '@/src/services/accessibilityRuntime';
import { anyRecorded, recordedVoiceSrc } from '@/src/data/recordedVoices';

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

/**
 * Akıllı tahtalarda tarayıcının Türkçe konuşma motoru çoğu zaman yoktur. Bazı cümlelerin kayıtlı ses
 * dosyası vardır (ör. `kayitli-ses/tuz-*.mp3`): kayıt önce çalar, açılmazsa cihazın Türkçe sesi denenir.
 * `recordedLines`: bu kancayı kullanan görünümün okuyacağı cümleler. Bunlardan kaydı olan varsa
 * Türkçe ses olmayan cihazda da anlatım etkin kalır; yoksa (ör. Gökyüzünün Ressamı) eski davranış sürer.
 */
const NO_LINES: readonly string[] = [];

type TurkishVoiceState = 'unknown' | 'yes' | 'no';

function detectTurkishVoice(): TurkishVoiceState {
  if (typeof window === 'undefined') return 'no';
  const synth = window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return 'no';
  const voices = synth.getVoices();
  if (!voices.length) return 'unknown';
  return pickTurkishFemaleVoice(voices) ? 'yes' : 'no';
}

export function useTourNarration(recordedLines: readonly string[] = NO_LINES) {
  const hasRecordings = useMemo(() => anyRecorded(recordedLines), [recordedLines]);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [turkishVoice, setTurkishVoice] = useState<TurkishVoiceState>(detectTurkishVoice);
  const [recordedPlaying, setRecordedPlaying] = useState(false);
  const run = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const audio = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    run.current++;
    window.clearTimeout(timer.current);
    if (audio.current) {
      audio.current.onended = null;
      audio.current.onerror = null;
      audio.current.pause();
      audio.current = null;
    }
    setRecordedPlaying(false);
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback((id: string, text: string) => {
    stop();
    const sentences = text.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean);
    const anyRecording = sentences.some((sentence) => recordedVoiceSrc(sentence) !== undefined);
    const synth = typeof window !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined'
      ? window.speechSynthesis
      : undefined;
    const voice = synth ? pickTurkishFemaleVoice(synth.getVoices()) : null;
    if (!voice && !anyRecording) {
      // Türkçe ses de kayıt da yok: başka dilde (yanlış telaffuzla) okumak yerine düğme pasifleşir.
      setTurkishVoice('no');
      return;
    }
    const token = run.current;
    if (voice) setTurkishVoice('yes');
    setSpeakingId(id);

    const next = (index: number) => {
      if (run.current !== token) return;
      const sentence = sentences[index];
      if (!sentence) {
        setRecordedPlaying(false);
        setSpeakingId(null);
        return;
      }
      const src = recordedVoiceSrc(sentence);
      if (src && typeof Audio !== 'undefined') {
        const player = new Audio(src);
        audio.current = player;
        let settled = false;
        const finish = (played: boolean) => {
          if (settled || run.current !== token) return;
          settled = true;
          audio.current = null;
          if (played) next(index + 1);
          else speakDevice(index);
        };
        player.onended = () => finish(true);
        player.onerror = () => finish(false);
        setRecordedPlaying(true);
        // Eski tarayıcılarda play() söz (Promise) döndürmeyebilir ya da hemen hata atabilir.
        try {
          const result: unknown = player.play();
          if (result instanceof Promise) result.catch(() => finish(false));
        } catch {
          finish(false);
        }
        return;
      }
      speakDevice(index);
    };

    /** Kaydı olmayan ya da açılmayan cümle cihazın Türkçe sesiyle okunur; ses yoksa atlanır. */
    const speakDevice = (index: number) => {
      if (run.current !== token) return;
      const sentence = sentences[index];
      if (!sentence) {
        next(index);
        return;
      }
      if (!synth || !voice) {
        next(index + 1);
        return;
      }
      setRecordedPlaying(false);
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

  return {
    speak,
    stop,
    speakingId,
    recordedPlaying,
    unavailable: turkishVoice === 'no' && !hasRecordings,
    voicesReady: hasRecordings || turkishVoice !== 'unknown',
  };
}
