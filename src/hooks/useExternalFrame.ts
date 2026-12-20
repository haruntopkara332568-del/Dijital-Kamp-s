import { useCallback, useEffect, useRef, useState } from 'react';

export type ExternalFrameStatus = 'loading' | 'ready' | 'failed';

export interface ExternalFrameCheck {
  url: string;
  /**
   * Etkinlik açılınca üst pencereye gönderdiği ileti. Etkinlik bu iletiyi yalnız `origins`
   * adreslerindeki kampüse yollar; kampüs başka adresteyse (önizleme, yerel) erişim denemesi yeter.
   */
  readyMessage?: { source: string; type: string; origins: readonly string[] };
  /**
   * Etkinlik sitesindeki küçük görseller (sırayla denenir). Filtrenin gösterdiği "engellendi"
   * sayfası görsel döndüremez; bu yüzden düz adres denemesinden güvenilirdir.
   */
  probeImages?: readonly string[];
}

/** Dış etkinlik bu sürede açılmazsa hata ekranı gösterilir. */
export const EXTERNAL_FRAME_TIMEOUT_MS = 12_000;

function imageLoads(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });
}

async function canReach({ url, probeImages }: ExternalFrameCheck): Promise<boolean> {
  if (!probeImages) {
    return fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(() => true, () => false);
  }
  for (const path of probeImages) {
    // Önbellekteki görsel, sonradan engellenen siteyi açık gösterebilir; her denemede adres değişir.
    if (await imageLoads(`${new URL(path, url).href}?deneme=${Date.now()}`)) return true;
  }
  return false;
}

function isReadyMessage(data: unknown, expected: { source: string; type: string }): boolean {
  return typeof data === 'object' && data !== null &&
    'source' in data && data.source === expected.source &&
    'type' in data && data.type === expected.type;
}

/**
 * Dış etkinlik çerçevesinin gerçekten açılıp açılmadığını izler.
 * Çerçevenin `load` olayı engelli sayfada da geldiği için tek başına "hazır" sayılmaz.
 * `check` sabit (modül düzeyinde) bir nesne olmalıdır.
 */
export function useExternalFrame(check: ExternalFrameCheck) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const progress = useRef({ loaded: false, reachable: false });
  const [status, setStatus] = useState<ExternalFrameStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  const waitsForMessage = check.readyMessage?.origins.includes(window.location.origin) ?? false;

  const settle = useCallback(() => {
    if (!waitsForMessage && progress.current.loaded && progress.current.reachable) setStatus('ready');
  }, [waitsForMessage]);

  useEffect(() => {
    let cancelled = false;
    progress.current = { loaded: false, reachable: false };
    const fail = () => setStatus((current) => (current === 'loading' ? 'failed' : current));
    const timer = window.setTimeout(fail, EXTERNAL_FRAME_TIMEOUT_MS);

    // İleti geç gelirse (yavaş ağ) hata ekranı kendiliğinden kalkar.
    const handleMessage = (event: MessageEvent) => {
      if (!check.readyMessage || event.origin !== new URL(check.url).origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if (isReadyMessage(event.data, check.readyMessage)) setStatus('ready');
    };
    window.addEventListener('message', handleMessage);

    void canReach(check).then((reachable) => {
      if (cancelled) return;
      progress.current.reachable = reachable;
      if (reachable) settle();
      else fail();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', handleMessage);
    };
  }, [check, attempt, settle]);

  const handleLoad = () => {
    progress.current.loaded = true;
    settle();
  };

  const retry = () => {
    setStatus('loading');
    setAttempt((value) => value + 1);
  };

  return { frameRef, status, attempt, handleLoad, retry };
}
