import { SALT_CRYSTAL_ASSETS, SALT_CRYSTAL_ROUTE, SALT_CRYSTAL_TEXT } from '@/src/data/saltCrystal';

/**
 * Kristali telefonun kendi artırılmış gerçeklik görüntüleyicisinde açar.
 *
 * - Android: Scene Viewer (Google uygulaması), glTF modeli. developers.google.com/ar/develop/scene-viewer
 * - iPhone ve iPad: AR Quick Look, USDZ modeli. webkit.org/blog/8421
 *
 * Kampüs kamera izni istemez ve kamera görüntüsünü almaz; yalnız model dosyasının adresini verir.
 */
export type ArViewer = 'scene-viewer' | 'quick-look' | null;

/** Scene Viewer açılamazsa Android bu adrese döner. */
const FAILED_PARAM = 'ar';
const FAILED_VALUE = 'yok';

/** Modelin oturum açmadan indirilebildiği yayın adresleri. */
const PUBLIC_VERCEL_HOST = 'dijital-kamp-s.vercel.app';
/**
 * Scene Viewer modeli kendi indirir ve tarayıcının oturumunu taşımaz. Vercel önizlemeleri oturum istediği için
 * orada aynı dosya herkese açık depodan verilir; yayındaki sitede bu adres kullanılmaz.
 */
const PREVIEW_ASSETS =
  'https://raw.githubusercontent.com/haruntopkara332568-del/dijital-kamp-s/onizleme/tuz-kristali/public';

export function detectArViewer(
  userAgent: string,
  supportsArLink: boolean,
): ArViewer {
  // Firefox, Android'in görüntüleyici bağlantısını açmaz.
  if (/android/i.test(userAgent)) return /firefox|fxios/i.test(userAgent) ? null : 'scene-viewer';
  // iPad'deki Safari kendini Mac olarak tanıtır; ayırt eden tek işaret rel="ar" desteğidir.
  return supportsArLink ? 'quick-look' : null;
}

export function currentArViewer(): ArViewer {
  const relList = document.createElement('a').relList as DOMTokenList | undefined;
  let supportsArLink = false;
  try {
    supportsArLink = relList?.supports?.('ar') ?? false;
  } catch {
    // Bazı tarayıcılar `rel` için desteği sorgulatmaz; destek yok sayılır.
  }
  return detectArViewer(navigator.userAgent, supportsArLink);
}

export function sceneViewerModelUrl(origin: string): string {
  const { hostname } = new URL(origin);
  const needsSignIn = hostname.endsWith('.vercel.app') && hostname !== PUBLIC_VERCEL_HOST;
  return (needsSignIn ? PREVIEW_ASSETS : origin) + SALT_CRYSTAL_ASSETS.glb;
}

export function sceneViewerHref(origin: string): string {
  const query = [
    `file=${encodeURIComponent(sceneViewerModelUrl(origin))}`,
    // Önce kamera; cihaz desteklemiyorsa Scene Viewer modeli kamerasız gösterir.
    'mode=ar_preferred',
    `title=${encodeURIComponent(SALT_CRYSTAL_TEXT.title)}`,
  ].join('&');
  const fallback = encodeURIComponent(`${origin}${SALT_CRYSTAL_ROUTE}?${FAILED_PARAM}=${FAILED_VALUE}`);
  return `intent://arvr.google.com/scene-viewer/1.0?${query}#Intent;scheme=https;` +
    `package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${fallback};end;`;
}

export function arFailed(search: string): boolean {
  return new URLSearchParams(search).get(FAILED_PARAM) === FAILED_VALUE;
}

/** Safari yalnız içinde tek bir görsel bulunan `rel="ar"` bağlantısını AR Quick Look'ta açar. */
export function openQuickLook() {
  const link = document.createElement('a');
  link.rel = 'ar';
  link.href = SALT_CRYSTAL_ASSETS.usdz;
  link.appendChild(document.createElement('img'));
  link.click();
}

/** Chrome cihazın desteğini bildirebilir; bildirmeyen tarayıcıda `undefined` döner. */
export async function reportsArSupport(): Promise<boolean | undefined> {
  const xr = (navigator as Navigator & {
    xr?: { isSessionSupported?: (mode: string) => Promise<boolean> };
  }).xr;
  try {
    return await xr?.isSessionSupported?.('immersive-ar');
  } catch {
    return undefined;
  }
}
