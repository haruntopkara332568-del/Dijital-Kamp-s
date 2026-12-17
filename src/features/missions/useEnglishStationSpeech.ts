import { useCallback, useEffect, useState } from 'react';
import { scaleSpeechRate } from '@/src/services/accessibilityRuntime';
import { pickEnglishFemaleVoice } from '@/src/features/walkable/engine/sultanhaniSpeechRunner';

export type EnglishSpeechSpeed = 'normal' | 'slow';

/**
 * İngilizce sınıfı masalarının (Öğren, Üret, Paylaş) ortak telaffuz kancası (D-034).
 * Web Speech API ile İngilizce kadın sesi seçer; "Yavaş" düğmesi daha yavaş okur.
 * Masa kapanınca konuşma durur.
 */
export function useEnglishStationSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeSpeed, setActiveSpeed] = useState<EnglishSpeechSpeed | null>(null);

  useEffect(() => () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, []);

  const playSpeech = useCallback((text: string, speed: EnglishSpeechSpeed = 'normal') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    setActiveSpeed(speed);
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = scaleSpeechRate(speed === 'slow' ? 0.65 : 0.85);
    utterance.pitch = 1.05;
    const englishVoice = pickEnglishFemaleVoice(window.speechSynthesis.getVoices());
    if (englishVoice) utterance.voice = englishVoice;

    const finish = () => {
      setIsSpeaking(false);
      setActiveSpeed(null);
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      window.speechSynthesis.speak(utterance);
    } catch {
      finish();
    }
  }, []);

  return { isSpeaking, activeSpeed, playSpeech };
}
