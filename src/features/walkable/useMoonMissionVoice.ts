import { useEffect, useState } from 'react';
import { DISCOVERY_VR_CONFIG, type DiscoveryVrState } from '@/src/data/discoveryCareerConfig';
import { anyRecorded } from '@/src/data/recordedVoices';
import { speakSegments, stopSpeaking } from '@/src/services/speech';

const INSTRUCTIONS = DISCOVERY_VR_CONFIG.part3Mission.instructions;

/** Ay görevinde o an ekranda olan yönerge: araca erken gelince çıkan ipucu öne geçer. */
export function moonMissionLine(vrState: DiscoveryVrState, earlyHint: string | null): string | null {
  if (earlyHint) return earlyHint;
  if (vrState === 'GO_TO_ROCK') return INSTRUCTIONS.goToRock;
  if (vrState === 'SAMPLE_TAKEN') return INSTRUCTIONS.sampleTaken;
  if (vrState === 'COMPLETE') return INSTRUCTIONS.complete;
  return null;
}

/** Ay görevi yönergelerinin sesli okunması (kayıtlı ses önce çalar; Pardus akıllı tahtada Türkçe konuşma motoru yok). */
export function moonMissionVoiceLines(): string[] {
  return [INSTRUCTIONS.goToRock, INSTRUCTIONS.sampleTaken, INSTRUCTIONS.complete, INSTRUCTIONS.earlyLanderHint];
}

/**
 * Astronotun Ay görevinde yönerge değiştikçe onu okur. Ses kapalıysa ya da iniş bitmediyse sessiz kalır.
 * Dönen değer: kayıtlı ses çalarken true (kaynak notu "Ses: elevenlabs.io" için).
 */
export function useMoonMissionVoice({ active, landed, vrState, earlyHint, speechEnabled }: {
  active: boolean;
  landed: boolean;
  vrState: DiscoveryVrState;
  earlyHint: string | null;
  speechEnabled: boolean;
}): boolean {
  const [recordedPlaying, setRecordedPlaying] = useState(false);
  const text = active && landed && speechEnabled ? moonMissionLine(vrState, earlyHint) : null;

  useEffect(() => {
    if (!text) return;
    let cancelled = false;
    const recorded = anyRecorded([text]);
    void speakSegments([{ lang: 'tr-TR', text }], {
      onStart: () => { if (!cancelled && recorded) setRecordedPlaying(true); },
    })
      .catch(() => undefined)
      .finally(() => { if (!cancelled) setRecordedPlaying(false); });
    return () => {
      cancelled = true;
      setRecordedPlaying(false);
      stopSpeaking();
    };
  }, [text]);

  return recordedPlaying;
}
