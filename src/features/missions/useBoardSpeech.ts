import { useCallback, useRef, useState } from 'react';
import { getSpeechVoices, speakSegments, stopSpeaking } from '@/src/services/speech';

export const ENGLISH_VOICE_MISSING_NOTICE =
  'Bu cihazda İngilizce ses bulunamadı; kelimeyi yazıdan okuyabilirsin.';

export type BoardSpeaker = 'deniz' | 'leo';
type Line = { text: string; role: BoardSpeaker; slow: boolean; replay: boolean };

/**
 * Akıllı tahtanın tek okuma kuyruğu.
 * say: diyalog repliği; sırasını bekler. Öğrencinin cevabı (cutReplay) yalnızca süren dinleme/ipucu okumasını keser.
 * replay: "Dinle" veya yanlış seçenek okuması; süren okumayı bırakıp hemen başlar.
 */
export function useBoardSpeech(speechEnabled: boolean) {
  const [speakingRole, setSpeakingRole] = useState<BoardSpeaker | null>(null);
  const [voiceMissing, setVoiceMissing] = useState(false);
  const queue = useRef<Line[]>([]);
  // Etkin okumanın kimliği: iptal edilen eski okuma yeni okumanın durumuna dokunamaz.
  const run = useRef<{ controller: AbortController; replay: boolean } | null>(null);

  const stop = useCallback(() => {
    queue.current = [];
    const active = run.current;
    run.current = null;
    if (active) {
      active.controller.abort();
      stopSpeaking();
    }
    setSpeakingRole(null);
  }, []);

  const drain = useCallback(async () => {
    if (run.current) return;
    const current = { controller: new AbortController(), replay: false };
    run.current = current;
    const { signal } = current.controller;
    try {
      const voices = await getSpeechVoices(signal);
      while (!signal.aborted && queue.current.length > 0) {
        const line = queue.current.shift()!;
        if (!voices?.['en-US']) {
          queue.current = [];
          setVoiceMissing(true);
          break;
        }
        setVoiceMissing(false);
        current.replay = line.replay;
        setSpeakingRole(line.role);
        await speakSegments([{ lang: 'en-US', text: line.text }], {
          queued: {
            signal,
            voices,
            rates: { 'en-US': line.slow ? 0.65 : 0.85, 'tr-TR': 0.93 },
            pitch: line.role === 'deniz' ? 1.15 : 1.1,
            onTimeoutFallback: () => stopSpeaking(),
          },
        });
      }
    } catch {
      // Ses motoru hatası etkinliği durdurmaz; yazı ekranda kalır.
      queue.current = [];
    } finally {
      if (run.current === current) {
        run.current = null;
        setSpeakingRole(null);
      }
    }
  }, []);

  const say = useCallback((text: string, role: BoardSpeaker, cutReplay = false) => {
    if (!speechEnabled) return;
    if (cutReplay && run.current?.replay) stop();
    queue.current.push({ text, role, slow: false, replay: false });
    void drain();
  }, [drain, speechEnabled, stop]);

  const replay = useCallback((text: string, role: BoardSpeaker, slow = false) => {
    if (!speechEnabled) return;
    stop();
    queue.current.push({ text, role, slow, replay: true });
    void drain();
  }, [drain, speechEnabled, stop]);

  return { say, replay, stop, speakingRole, voiceMissing };
}
