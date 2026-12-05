import { useCallback, useEffect, useRef, useState } from 'react';
import { FIREFIGHTER_LINES } from '@/src/data/firefighterStationContent';
import { getSpeechVoices, speakSegments, stopSpeaking } from '@/src/services/speech';

/** take: her dinleme isteğinde artar; manual: istek düğme veya [E] ile geldi. */
type Request = { index: number; take: number; manual: boolean };
type Outcome = { take: number; status: 'played' | 'failed' | 'text' };

export function useFirefighterVisit(active: boolean, speechEnabled: boolean) {
  const [request, setRequest] = useState<Request>({ index: 0, take: 0, manual: false });
  const requestRef = useRef(request);
  const outcome = useRef<Outcome | null>(null);
  const playback = useRef<AbortController | null>(null);
  const speaking = useRef(false);
  const enabledRef = useRef(speechEnabled);
  useEffect(() => {
    enabledRef.current = speechEnabled;
  }, [speechEnabled]);

  const cancel = useCallback(() => {
    const controller = playback.current;
    playback.current = null;
    controller?.abort();
    if (speaking.current) {
      speaking.current = false;
      stopSpeaking();
    }
  }, []);

  const show = useCallback((index: number, manual: boolean) => {
    cancel();
    const next = { index, take: requestRef.current.take + 1, manual };
    requestRef.current = next;
    setRequest(next);
  }, [cancel]);

  const begin = useCallback(() => show(0, false), [show]);

  // Süren veya tarayıcının otomatik başlatmayı engellediği replik baştan okunur; diğer durumda sıradakine geçilir.
  const listen = useCallback(() => {
    const { index, take, manual } = requestRef.current;
    const status = outcome.current?.take === take ? outcome.current.status : undefined;
    const replay = enabledRef.current && (status === undefined
      ? playback.current !== null
      : status === 'failed' && !manual);
    show(replay ? index : (index + 1) % FIREFIGHTER_LINES.length, true);
  }, [show]);

  useEffect(() => {
    const { index, take } = request;
    if (!active || !speechEnabled || outcome.current?.take === take) return;
    const controller = new AbortController();
    const { signal } = controller;
    playback.current = controller;
    void (async () => {
      let status: Outcome['status'] = 'text';
      try {
        const voices = await getSpeechVoices(signal);
        if (signal.aborted) return;
        if (voices?.['tr-TR']) {
          let timedOut = false;
          speaking.current = true;
          const result = await speakSegments([{ lang: 'tr-TR', text: FIREFIGHTER_LINES[index].text }], {
            queued: {
              voices,
              signal,
              rates: { 'tr-TR': 0.93, 'en-US': 0.92 },
              onTimeoutFallback: () => {
                timedOut = true;
                stopSpeaking();
              },
            },
          });
          status = result.spoken && !timedOut ? 'played' : 'failed';
        }
      } catch {
        // Konuşma balonu seslendirme olmadan da kullanılabilir.
        status = 'failed';
      }
      if (signal.aborted) return;
      speaking.current = false;
      outcome.current = { take, status };
    })();
    return () => {
      if (playback.current === controller) cancel();
    };
  }, [active, cancel, request, speechEnabled]);

  return {
    begin,
    cancel,
    listen,
    line: FIREFIGHTER_LINES[request.index],
    lineNumber: request.index + 1,
    bubbleVisible: active,
  };
}
