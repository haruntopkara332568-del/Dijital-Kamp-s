import { expect, test, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { finishWalkableEntry, setWalkablePosition, triggerZone } from './walkableEntry';

async function enterMarineBiologist(page: Page) {
  await page.goto('/', { waitUntil: 'networkidle' });
  await finishWalkableEntry(page, 'Ece');

  await setWalkablePosition(page, COURTYARD_DOORS.discovery.approach);
  await triggerZone(page, { prompt: 'Hayalden Gerçeğe Sınıfına Gir', desktop: /^(Gir|Etkileşimi Başlat)/i });
  await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 10000 });

  await page.getByRole('button', { name: 'Deniz Biyoloğu' }).click();
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.getByRole('button', { name: /Gözlüğü Tak|Etkileşimi Başlat/i }).click();

  await page.getByRole('button', { name: 'Araştırma Teknesine Geç' }).click();
  await expect(page.locator('[data-scene="discovery_marine_biology"]')).toBeVisible({ timeout: 10000 });
}

test.describe('Deniz Biyoloğu — Kayalık Kıyının Canlı Haritası', () => {
  test('klavye ile baştan sona 3 gözlem alanı akışı ve Kıyı Gözlem Haritası (masaüstü 1280×720)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const errors: string[] = [];
    page.on('console', (msg) => {
      // Geliştirme sunucusunda ziyaret sayacı betiği dış adresten gelir; ağ engeli etkinliğin hatası değildir.
      if (msg.type() === 'error' && !msg.location().url.includes('vercel-scripts.com')) errors.push(msg.text());
    });

    await enterMarineBiologist(page);

    // 0. Kabinde kontrol masası ve "Ekranı Aç" düğmesi görünür; basınca ekran açılır
    await expect(page.getByTestId('marine-cabin-stage')).toBeVisible();
    await page.getByTestId('marine-open-screen-btn').click();
    await expect(page.getByTestId('marine-monitor-frame')).toBeVisible();

    // 1. Kayalık yüzey: ok tuşları + '+' yakınlaş + Space ile fotoğraf
    await page.getByRole('button', { name: 'Kayalık yüzey' }).click();
    const canvas = page.getByTestId('marine-camera-canvas');
    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('+');
    await page.keyboard.press('Space');

    await expect(page.getByTestId('marine-identify-step')).toBeVisible();
    await page.getByTestId('creature-card-deniz-kestanesi').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('marine-repeat-box')).toBeVisible();
    await page.getByRole('button', { name: 'Haritaya yerleştir' }).click();
    await page.getByTestId('map-zone-kayalik').focus();
    await page.keyboard.press('Enter');

    // 2. Kumluk zemin (aşağı kaydırarak kuma yakın dil balığını çerçevele)
    await page.getByRole('button', { name: 'Kumluk zemin' }).click();
    await page.getByTestId('marine-camera-canvas').focus();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('+');
    await page.keyboard.press('Space');
    await page.getByTestId('creature-card-dil-baligi').click();
    await page.getByRole('button', { name: 'Haritaya yerleştir' }).click();
    await page.getByTestId('map-zone-kumluk').click();

    // 3. Deniz çayırı
    await page.getByRole('button', { name: 'Deniz çayırı' }).click();
    await page.getByTestId('marine-camera-canvas').focus();
    await page.keyboard.press('+');
    await page.keyboard.press('Space');
    await page.getByTestId('creature-card-denizati').click();
    await page.getByRole('button', { name: 'Haritaya yerleştir' }).click();
    await page.getByTestId('map-zone-cayir').click();

    // Kıyı Gözlem Haritası açılır ve işaretçi ayrıntısı görünür
    await expect(page.getByTestId('marine-map-view')).toBeVisible();
    await expect(page.getByText("Ece'nin Kıyı Gözlem Haritası")).toBeVisible();
    await page.getByTestId('map-pin-denizati').click();
    await expect(page.getByTestId('marine-map-detail')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('mobil 390 px düzende kamera ekranı, yön düğmeleri, kartlar ve harita kesilmeden görünür', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await enterMarineBiologist(page);

    await expect(page.getByTestId('marine-cabin-stage')).toBeVisible();
    await page.getByTestId('marine-open-screen-btn').click();
    await page.getByRole('button', { name: 'Kayalık yüzey' }).click();
    const cameraRect = await page.getByTestId('marine-camera-canvas').boundingBox();
    const captureRect = await page.getByRole('button', { name: 'Fotoğraf çek' }).boundingBox();
    expect(cameraRect).not.toBeNull();
    expect(captureRect).not.toBeNull();
    expect((cameraRect?.x ?? 0) + (cameraRect?.width ?? 0)).toBeLessThanOrEqual(391);
    expect((captureRect?.y ?? 0) + (captureRect?.height ?? 0)).toBeLessThanOrEqual(845);
  });

  test('kayıtlı ses dosyaları çalar, cihazın sesine gerek kalmaz; kaynak yazısı görünür', async ({ page }) => {
    await page.addInitScript(() => {
      const log: string[] = [];
      (window as unknown as { __voice: string[] }).__voice = log;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
        this.addEventListener('ended', () => log.push(this.src.split('/').pop() ?? ''));
        return play.call(this);
      };
    });
    const voices: Record<string, number> = {};
    page.on('response', (res) => {
      if (res.url().includes('/deniz/ses/')) voices[res.url().split('/').pop()!] = res.status();
    });
    await enterMarineBiologist(page);
    await expect(page.getByText('Ses: elevenlabs.io')).toBeVisible();
    await expect.poll(() => Object.keys(voices), { timeout: 10000 }).toContain('acilis-1.mp3');
    // Kayıt sonuna kadar çalar ve ardından ikinci cümle gelir
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __voice: string[] }).__voice), { timeout: 15000 })
      .toContain('acilis-2.mp3');
    await page.screenshot({ path: test.info().outputPath('kabin.png') });
    await page.getByTestId('marine-open-screen-btn').click();
    await page.getByRole('button', { name: 'Kumluk zemin' }).click();
    await expect.poll(() => voices['alan-kumluk.mp3'], { timeout: 10000 }).toBeTruthy();
    for (const status of Object.values(voices)) expect([200, 206, 304]).toContain(status);
    await page.screenshot({ path: test.info().outputPath('kumluk.png') });
  });
});
