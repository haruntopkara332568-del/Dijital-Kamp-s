import { useEffect, useState } from 'react';
import { useOptionalCampus } from '@/src/app/CampusProviders';
import { anyRecorded } from '@/src/data/recordedVoices';
import { speakSegments, stopSpeaking } from '@/src/services/speech';

/** O an okuyan kancanın durdurucusu: yeni bir yazı okunmaya başlayınca önceki susar ve kaynak notu kapanır. */
let stopCurrent: (() => void) | null = null;

function deviceTurkishVoice(): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    return voices.find((voice) => /^tr([-_]|$)/i.test(voice.lang)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Ekranda değişen kısa bir durum ya da bilgi yazısını sesli okur (kayıtlı ses önce çalar; Pardus akıllı
 * tahtada Türkçe konuşma motoru yok). `text` null ise ya da kampüste ses kapalıysa okunmaz.
 * `delayMs`: yazı bu kadar süre değişmeden kalınca okunur (sürüklerken her ara değer okunmasın diye).
 * Dönen değer: kayıtlı ses çalarken true (kaynak notu "Ses: elevenlabs.io" için).
 */
export function useSpokenStatus(text: string | null, delayMs = 0): boolean {
  const campus = useOptionalCampus();
  const speechEnabled = campus?.state.speechEnabled ?? true;
  const [recordedPlaying, setRecordedPlaying] = useState(false);
  const spoken = speechEnabled ? text : null;

  useEffect(() => {
    if (!spoken) return;
    const controller = new AbortController();
    const stop = () => {
      controller.abort();
      setRecordedPlaying(false);
      if (stopCurrent === stop) {
        stopCurrent = null;
        stopSpeaking();
      }
    };
    const timer = setTimeout(() => {
      stopCurrent?.();
      stopSpeaking();
      stopCurrent = stop;
      if (anyRecorded([spoken])) setRecordedPlaying(true);
      void speakSegments([{ lang: 'tr-TR', text: spoken }], {
        queued: {
          signal: controller.signal,
          voices: { 'tr-TR': deviceTurkishVoice(), 'en-US': null },
          rates: { 'tr-TR': 0.98, 'en-US': 0.92 },
        },
      })
        .catch(() => undefined)
        .finally(() => {
          if (controller.signal.aborted) return;
          if (stopCurrent === stop) stopCurrent = null;
          setRecordedPlaying(false);
        });
    }, delayMs);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [spoken, delayMs]);

  return recordedPlaying;
}
