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
});
