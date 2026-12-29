import { SALT_CRYSTAL_ASSETS, SALT_CRYSTAL_ROUTE, SALT_CRYSTAL_TEXT } from '@/src/data/saltCrystal';
import { xrSystem } from './webxr';

/**
 * Kristali masaya koymanın cihaza göre yolu.
 *
 * - Android, Chrome: sayfanın kendi artırılmış gerçeklik oturumu (WebXR, `crystalArSession.ts`).
 * - Android, WebXR'ı olmayan tarayıcı: Google uygulamasındaki Scene Viewer. Asıl yol değildir: Google uygulamasının
 *   Ekim 2026 sürümlerinde açılıp hemen kapanıyor (github.com/google/model-viewer/issues/5210).
 * - iPhone ve iPad: AR Quick Look, USDZ modeli (webkit.org/blog/8421).
 */
export type ArViewer = 'scene-viewer' | 'quick-look' | null;

/** Scene Viewer açılamazsa Android bu adrese döner. */
const FAILED_PARAM = 'ar';
const FAILED_VALUE = 'yok';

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

export function sceneViewerHref(origin: string): string {
  const query = [
    `file=${encodeURIComponent(origin + SALT_CRYSTAL_ASSETS.glb)}`,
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

/** Tarayıcı cihazın desteğini bildirir; WebXR'ı olmayan tarayıcıda `undefined` döner. */
export async function reportsArSupport(): Promise<boolean | undefined> {
  try {
    return await xrSystem()?.isSessionSupported('immersive-ar');
  } catch {
    return false;
  }
}

/** Hata adı ekranda da yazılır; öğretmen sorunu bildirirken işe yarar. */
export function arErrorText(error: unknown): string {
  const { ar } = SALT_CRYSTAL_TEXT;
  const name = error instanceof Error || error instanceof DOMException ? error.name : 'Error';
  const refused = ['NotAllowedError', 'NotSupportedError', 'SecurityError', 'InvalidStateError'].includes(name);
  return `${refused ? ar.failedPermission : ar.failedModel} (${ar.errorCode} ${name})`;
}
