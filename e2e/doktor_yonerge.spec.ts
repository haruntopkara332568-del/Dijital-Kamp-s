import { expect, test, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { finishWalkableEntry, setWalkablePosition } from './walkableEntry';

async function enterDoctor(page: Page) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.discovery.approach);
  await expect(page.getByTestId('phone-action')).toBeEnabled({ timeout: 15000 });
  await page.waitForTimeout(500);
  await page.getByTestId('phone-action').tap();
  await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Doktor', exact: true }).first().dispatchEvent('click');
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.waitForTimeout(500);
  await page.keyboard.press('e');
  await expect(page.locator('[data-scene="discovery_doctor"]')).toBeVisible({ timeout: 20000 });
}

/** Telefonda çocuk her adımda ne yapacağını görür ve yalnız yönergelere dokunarak sahneyi bitirir (D-001). */
for (const size of [{ width: 412, height: 915 }, { width: 360, height: 640 }, { width: 844, height: 390 }]) {
  test.describe(`Doktor, telefon ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test('yönerge ve ok hep görünür; stetoskop alınır, kalp dinlenir', async ({ page }) => {
      test.setTimeout(90000);
      await enterDoctor(page);
      const step = page.getByTestId('doctor-step');
      const arrow = page.getByTestId('scene-target-arrow');
      const visibleArrow = async () => {
        await expect(arrow).toHaveCSS('opacity', '1');
        const box = (await arrow.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(size.width);
        expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      };

      await expect(step).toHaveText('Stetoskobu al', { timeout: 30000 });
      await expect(step).toBeInViewport({ ratio: 1 });
      await visibleArrow();
      // Balonlar kapandıktan sonra da yönerge kaybolmaz.
      await page.waitForTimeout(3000);
      await expect(step).toBeVisible();

      await step.tap();
      await expect(step).toHaveText(/yaklaş$/, { timeout: 15000 });
      await page.waitForTimeout(400);
      await visibleArrow();
      await step.tap();
      await expect(page.getByText('Stetoskobu işarete sürükle ya da işareti basılı tut.')).toBeInViewport({ ratio: 1, timeout: 15000 });
      await expect(arrow).toHaveCount(0);

      await page.waitForTimeout(1200);
      const chest = page.getByRole('button', { name: 'Kalp sesini dinlemek için işareti basılı tut' });
      const box = (await chest.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await expect(page.getByText('Kalbi dinledin. Şimdi stetoskobu çek.')).toBeVisible({ timeout: 8000 });
      await page.mouse.up();
      await page.getByRole('button', { name: 'Sınıfa Dön' }).first().tap();
      await expect(page.locator('[data-scene="discovery_doctor"]')).toHaveCount(0, { timeout: 20000 });
    });
  });
}
