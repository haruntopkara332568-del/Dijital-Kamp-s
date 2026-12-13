/**
 * Gözlemevi (Yerden Göklere) için boş zamanda önceden ısıtma.
 *
 * Sınıf sahnesi hazır olduktan sonra, tarayıcı boştayken sırayla:
 *  1. Güneş Sistemi etkinliğinin sayfası ve JS/CSS dosyaları HTTP önbelleğine alınır (fetch),
 *  2. Ay Gezgini'nin kod parçası ve dokuları önbelleğe alınır, ardından getMoonSceneTextures() başlar.
 *
 * - Veri tasarrufu açıksa ya da bağlantı 2g/3g ise hiçbiri başlamaz.
 * - Her adım ayrı bir boş zaman diliminde başlar; indirmeler ana iş parçacığını bloklamaz.
 * - Sahneden çıkınca bekleyen iş AbortController ile iptal edilir.
 * - Aynı oturumda tamamlanan dosya bir daha indirilmez.
 */

export const SOLAR_SYSTEM_PAGE = '/gunes-sistemi/index.html';

const MOON_TEXTURE_URLS = [
  '/assets/walkable/moon/surface.webp',
  '/assets/walkable/moon/elevation.webp',
  '/assets/walkable/earth/surface.webp',
] as const;

interface ConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

export interface ObservatoryWarmupDeps {
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  /** Tarayıcı boşalınca çağırır; iptal edilirse çağırmaz. */
  whenIdle: (signal: AbortSignal) => Promise<void>;
  /** Gerçek uygulamada Ay Gezgini parçasını yükleyip getMoonSceneTextures()'ı başlatır. */
  startMoonTextures: () => Promise<unknown>;
  /** Sahnenin (ve odaya girişteki küçük dokuların) hazır olmasını bekler. */
  sceneReady: () => Promise<unknown>;
  connection: () => ConnectionLike | undefined;
  origin: string;
  /** Belleği az cihazda (4 GB ve altı) büyük Ay dokuları önceden açılmaz; dosyalar yalnız önbelleğe alınır. */
  lowMemory?: () => boolean;
}

export function isLowMemoryDevice(): boolean {
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return typeof memory === 'number' && memory <= 4;
}

/** Veri tasarrufu ya da yavaş bağlantıda önceden yükleme yapılmaz. */
export function shouldSkipWarmup(connection: ConnectionLike | undefined): boolean {
  if (!connection) return false;
  if (connection.saveData === true) return true;
  return connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g' || connection.effectiveType === '3g';
}

/** index.html içindeki aynı kökenli betik ve stil dosyalarının adreslerini çıkarır (karma adlar sabit kodlanmaz). */
export function extractActivityAssetUrls(html: string, pageUrl: string): string[] {
  const urls: string[] = [];
  const pattern = /<(script|link)\b[^>]*>/gi;
  for (const [tag, kind] of html.matchAll(pattern)) {
    if (kind.toLowerCase() === 'link' && !/\brel=["']?stylesheet/i.test(tag)) continue;
    const ref = /\b(?:src|href)=["']([^"']+)["']/i.exec(tag)?.[1];
    if (!ref) continue;
    const url = new URL(ref, pageUrl);
    if (url.origin !== new URL(pageUrl).origin || !/\.(?:js|css)$/i.test(url.pathname)) continue;
    if (!urls.includes(url.pathname)) urls.push(url.pathname);
  }
  return urls;
}

function defaultWhenIdle(signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    let cancel: () => void;
    const onAbort = () => {
      cancel();
      reject(signal.reason);
    };
    const done = () => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    };
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(done, { timeout: 4000 });
      cancel = () => window.cancelIdleCallback(id);
    } else {
      const id = window.setTimeout(done, 1500);
      cancel = () => window.clearTimeout(id);
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function defaultDeps(): ObservatoryWarmupDeps {
  return {
    fetch: (url, init) => window.fetch(url, init),
    whenIdle: defaultWhenIdle,
    startMoonTextures: () => import('../components/MoonExplorerView')
      .then(() => import('./moonExplorerScene'))
      .then(({ getMoonSceneTextures }) => getMoonSceneTextures()),
    sceneReady: () => import('./celestialBodyTextures')
      .then(({ preloadBodyTextures }) => preloadBodyTextures(['sun', 'earth', 'moon'])),
    connection: () => (navigator as Navigator & { connection?: ConnectionLike }).connection,
    origin: window.location.origin,
    lowMemory: isLowMemoryDevice,
  };
}

/** Bu oturumda tamamen indirilmiş adresler (iptal edilen indirme sayılmaz). */
const completed = new Set<string>();
let moonStarted = false;
let solarAssetUrls: string[] | undefined;

/** Yalnız testler için: oturum belleğini sıfırlar. */
export function resetObservatoryWarmupForTests() {
  completed.clear();
  moonStarted = false;
  solarAssetUrls = undefined;
}

async function warmUrl(url: string, deps: ObservatoryWarmupDeps, signal: AbortSignal): Promise<Response | null> {
  if (completed.has(url)) return null;
  await deps.whenIdle(signal);
  const response = await deps.fetch(url, { signal, credentials: 'same-origin', priority: 'low' } as RequestInit);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  // Gövde tamamen okunmadan yanıt önbelleğe yazılmaz.
  return response;
}

async function run(deps: ObservatoryWarmupDeps, signal: AbortSignal) {
  await deps.sceneReady();
  if (signal.aborted) return;

  // 1) Güneş Sistemi: sayfa, sonra sayfanın bildirdiği JS/CSS dosyaları.
  if (!solarAssetUrls) {
    const page = await warmUrl(SOLAR_SYSTEM_PAGE, deps, signal);
    if (page) {
      const html = await page.text();
      solarAssetUrls = extractActivityAssetUrls(html, deps.origin + SOLAR_SYSTEM_PAGE);
      completed.add(SOLAR_SYSTEM_PAGE);
    }
  }
  for (const url of solarAssetUrls ?? []) {
    const response = await warmUrl(url, deps, signal);
    if (response) {
      await response.arrayBuffer();
      completed.add(url);
    }
  }

  // 2) Ay Gezgini: dokular önbelleğe, sonra kod parçası ve getMoonSceneTextures().
  if (moonStarted) return;
  for (const url of MOON_TEXTURE_URLS) {
    const response = await warmUrl(url, deps, signal);
    if (response) {
      await response.arrayBuffer();
      completed.add(url);
    }
  }
  await deps.whenIdle(signal);
  if (signal.aborted || moonStarted) return;
  // Zayıf cihazda ~48 MB'lık çözme işi Ay bölümü açılınca yapılır.
  if (deps.lowMemory?.()) return;
  moonStarted = true;
  await deps.startMoonTextures().catch(() => {
    // Ay Gezgini açılınca kendi hata durumunu gösterir; burada yeniden denenebilsin.
    moonStarted = false;
  });
}

/**
 * Önceden ısıtmayı başlatır; dönen işlev bekleyen işi iptal eder.
 * Sahne değişince (ya da bileşen kaldırılınca) çağrılmalıdır.
 */
export function startObservatoryWarmup(overrides: Partial<ObservatoryWarmupDeps> = {}): () => void {
  const deps = { ...defaultDeps(), ...overrides };
  const controller = new AbortController();
  if (shouldSkipWarmup(deps.connection())) return () => controller.abort();
  void run(deps, controller.signal).catch(() => {
    // İptal ya da ağ hatası: istasyon açılınca normal yükleme yapılır.
  });
  return () => controller.abort();
}
