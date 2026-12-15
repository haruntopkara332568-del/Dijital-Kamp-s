import { expect, test, type Locator, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { MOSQUE_STOP_POINTS } from '../src/data/mosque';
import { finishWalkableEntry, setWalkablePosition } from './walkableEntry';

async function enter(page: Page, door: keyof typeof COURTYARD_DOORS, scene: string) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS[door].approach);
  await expect(page.getByTestId('phone-action')).toBeEnabled({ timeout: 15000 });
  await page.waitForTimeout(500);
  await page.getByTestId('phone-action').tap();
  await expect(page.locator(`[data-scene="${scene}"]`)).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(900);
}

/** Öğelerin dikdörtgenleri çakışmıyor ve ikisi de ekranda. */
async function expectApart(first: Locator, second: Locator, name: string) {
  const a = (await first.boundingBox())!;
  const b = (await second.boundingBox())!;
  const apart = a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
  expect(apart, `${name}: ${JSON.stringify(a)} / ${JSON.stringify(b)}`).toBe(true);
}

for (const size of [{ width: 412, height: 915 }, { width: 360, height: 640 }, { width: 844, height: 390 }]) {
  const landscape = size.width > size.height;
  test.describe(`telefon ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test('cami: şadırvan ve revak işaretleri panelden ayrı durur', async ({ page }) => {
      test.setTimeout(90000);
      await enter(page, 'mosque', 'cami_avlusu');
      for (const [stop, title, marks] of [
        ['cami-durak-2', 'Suyu fark et', /musluğu kapat/i],
        ['cami-durak-3', 'Sütunların ritmini bul', /^Sütun/i],
      ] as const) {
        await setWalkablePosition(page, MOSQUE_STOP_POINTS.find(({ id }) => id === stop)!.approach);
        await page.waitForTimeout(900);
        await page.keyboard.press('e');
        const panel = page.getByRole('region', { name: title });
        await expect(panel).toBeVisible({ timeout: 10000 });
        await expect(panel).toBeInViewport({ ratio: 1 });
        await page.waitForTimeout(900);
        const spots = page.locator('button.rounded-full.h-12:visible').and(page.getByRole('button', { name: marks }));
        expect(await spots.count(), title).toBeGreaterThanOrEqual(2);
        for (const spot of await spots.all()) await expectApart(spot, panel, title);
        await panel.getByRole('button', { name: 'Kapat', exact: true }).tap();
        await expect(panel).toHaveCount(0);
      }
    });

    test('mimar: parça paneli köşkü örtmez, dört parça seçilip köşke girilir', async ({ page }) => {
      test.setTimeout(120000);
      await enter(page, 'discovery', 'discovery_classroom');
      await page.getByRole('button', { name: 'Mimar', exact: true }).first().dispatchEvent('click');
      await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
      await page.waitForTimeout(500);
      await page.keyboard.press('e');
      const view = page.getByTestId('architect-experience-view');
      await expect(view).toBeVisible({ timeout: 25000 });
      const controls = page.getByRole('region', { name: 'Köşk kontrolleri' });
      const place = page.getByTestId('architect-place-btn');
      for (const step of ['STEP_DOOR', 'STEP_WINDOW', 'STEP_ROOF', 'STEP_ORNAMENT']) {
        await expect(view).toHaveAttribute('data-architect-state', step, { timeout: 20000 });
        await page.locator('[data-testid^="architect-option-"]').first().tap();
        await page.waitForTimeout(900);
        await expect(controls).toBeInViewport({ ratio: 1 });
        await expectApart(controls, page.getByTestId('architect-instruction'), step);
        // Yatayda panel sağ sütunda kalır; dikeyde köşkün altındadır.
        const box = (await controls.boundingBox())!;
        if (landscape) expect(box.x).toBeGreaterThan(size.width * 0.6);
        else expect(box.y).toBeGreaterThan(size.height * 0.6);
        await place.tap();
      }
      await expect(view).toHaveAttribute('data-architect-state', 'INTERIOR_WALK', { timeout: 20000 });
      const exit = (await page.getByTestId('architect-return-btn').boundingBox())!;
      if (landscape) expect(exit.x).toBeGreaterThan(size.width * 0.6);
    });
  });
}
