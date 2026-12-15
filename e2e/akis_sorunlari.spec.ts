import { expect, test, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { finishWalkableEntry, INTERACT_BUTTON, setWalkablePosition } from './walkableEntry';

async function enter(page: Page, door: keyof typeof COURTYARD_DOORS, id: string) {
  await setWalkablePosition(page, COURTYARD_DOORS[door].approach);
  await page.waitForTimeout(700);
  await page.keyboard.press('e');
  await expect(page.locator(`[data-scene="${id}"]`)).toBeVisible({ timeout: 20000 });
}

async function career(page: Page, name: string, id: string) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await enter(page, 'discovery', 'discovery_classroom');
  await page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.waitForTimeout(500);
  await page.keyboard.press('e');
  const start = page.getByRole('button', { name: /Ay Görevine Başla/ });
  const scene = page.locator(`[data-scene="${id}"]`);
  await expect(scene.or(start).first()).toBeVisible({ timeout: 20000 });
  if (await start.isVisible()) await start.click();
  await expect(scene).toBeVisible({ timeout: 20000 });
}

const shot = (name: string) => test.info().outputPath(`${name}.png`);

test('avluya ve salona girince ilk öneri çıkış değildir (D-013)', async ({ page }) => {
  await page.goto('/');
  await finishWalkableEntry(page);
  await page.waitForTimeout(1500);
  await expect(page.getByText('Kampüsten Çık').locator('visible=true')).toHaveCount(0);
  await expect(page.getByRole('button', { name: INTERACT_BUTTON })).toHaveCount(0);
  await page.screenshot({ path: shot('avlu') });
  await enter(page, 'library', 'production_center');
  await page.waitForTimeout(1500);
  // "Avluya Dön" üst çubukta hep vardır; burada yalnız halkanın öneri düğmesi aranır.
  await expect(page.getByRole('button', { name: INTERACT_BUTTON })).toHaveCount(0);
  await page.screenshot({ path: shot('salon') });
});

test('Ay görevinde Esc önce sorar (D-025)', async ({ page }) => {
  test.setTimeout(90000);
  await career(page, 'Astronot', 'discovery_moon');
  const moon = page.locator('[data-scene="discovery_moon"]');
  const confirm = page.getByTestId('career-exit-confirm');
  await page.keyboard.press('Escape');
  await expect(confirm).toBeVisible();
  await page.screenshot({ path: shot('ay') });
  await confirm.getByRole('button', { name: 'Hayır, devam et' }).click();
  await expect(confirm).toHaveCount(0);
  await expect(moon).toBeVisible();
  await page.keyboard.press('Escape');
  await confirm.getByRole('button', { name: 'Evet, sınıfa dön' }).click();
  await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 20000 });
});

for (const size of [{ width: 1366, height: 768 }, { width: 844, height: 390 }, { width: 412, height: 915 }]) {
  const phone = size.width < 1000;
  test.describe(`${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: phone, isMobile: phone });

    test('Trafik Polisi sahnesi kaydırmadan sığar (D-021)', async ({ page }) => {
      test.setTimeout(90000);
      await career(page, 'Trafik Polisi', 'discovery_traffic_officer');
      const view = page.locator('.traffic-experience');
      const skip = page.getByRole('button', { name: 'Gösterimi atla' });
      const fits = async () => {
        expect(await view.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
        await expect(page.locator('.traffic-scene')).toBeInViewport({ ratio: 0.99 });
      };
      await expect(skip).toBeInViewport({ ratio: 1, timeout: 20000 });
      await fits();
      await page.screenshot({ path: shot('trafik') });
      await skip.click();
      const walk = page.getByRole('button', { name: /Polis şapkası|Yaya geçidine yürü/ }).first();
      await expect(walk).toBeInViewport({ ratio: 1, timeout: 20000 });
      await fits();
      await page.screenshot({ path: shot('trafik-2') });
    });
  });
}
