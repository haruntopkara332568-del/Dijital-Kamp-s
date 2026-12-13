import { useEffect } from 'react';
import { getSpeechVoices, speakSegments, stopSpeaking } from '@/src/services/speech';
import type { InteractiveZone } from './types';

/** Avlu kapısının önüne gelen öğrenciye binanın adını kısa bir cümleyle söyler (G4). */
export function courtyardDoorSentence(zone: Pick<InteractiveZone, 'name'>): string {
  return `Burası ${zone.name}.`;
}

/**
 * Ses açıkken avludaki bir kapı halkasına girildiğinde kapının adı bir kez okunur.
 * Halkadan çıkınca veya başka kapıya geçince okuma kesilir. Türkçe ses yoksa sessiz kalır (yazı yine görünür).
 */
export function useCourtyardDoorVoice(zone: InteractiveZone | null, enabled: boolean): void {
  const doorZone = zone?.walkTarget ? zone : null;
  const zoneId = doorZone?.id ?? null;
  const sentence = doorZone ? courtyardDoorSentence(doorZone) : null;

  useEffect(() => {
    if (!enabled || !zoneId || !sentence) return;
    const controller = new AbortController();
    const { signal } = controller;
    let speaking = false;
    void (async () => {
      try {
        const voices = await getSpeechVoices(signal);
        if (signal.aborted || !voices?.['tr-TR']) return;
        speaking = true;
        await speakSegments([{ lang: 'tr-TR', text: sentence }], {
          queued: { voices, signal, rates: { 'tr-TR': 0.95, 'en-US': 0.92 }, onTimeoutFallback: () => stopSpeaking() },
        });
      } catch {
        // Kapı adı yazıyla da görünür; ses olmadan devam edilir.
      }
      speaking = false;
    })();
    return () => {
      controller.abort();
      if (speaking) stopSpeaking();
    };
  }, [enabled, sentence, zoneId]);
}
