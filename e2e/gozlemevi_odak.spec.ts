import { expect, test, type Page } from '@playwright/test';
import { COURTYARD_DOORS, OBSERVATORY_POINTS } from '../src/data/interactionPoints';
import { OBSERVATORY_STATIONS } from '../src/data/observatoryClassroomConfig';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition } from './walkableEntry';

/** Pencere açıkken odak, Tab ve Shift+Tab ile dolaşırken hiç arkadaki sahneye geçmez (D-015). */
async function expectFocusTrapped(page: Page, testId: string) {
  const inside = () => page.evaluate((id) => {
    const root = document.querySelector(`[data-testid="${id}"]`);
    return Boolean(root?.contains(document.activeElement));
  }, testId);
  expect(await inside(), `${testId}: açılışta odak içeride`).toBe(true);
  const seen = new Set<string>();
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press(key);
      expect(await inside(), `${testId}: ${key} ${i + 1}`).toBe(true);
      seen.add(await page.evaluate(() => document.activeElement!.outerHTML.slice(0, 300)));
    }
  }
  expect(seen.size, `${testId}: odak düğmeler arasında dolaşır`).toBeGreaterThan(1);
}

test('gözlemevi pencerelerinde Tab pencerenin dışına çıkmaz', async ({ page }) => {
  test.setTimeout(150000);
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.observatory.approach);
  await page.waitForTimeout(700);
  await page.keyboard.press('e');
  await expect(page.locator('[data-scene="observatory_classroom"]')).toBeVisible({ timeout: 20000 });

  for (const [point, testId] of [
    [ringStandPoint(OBSERVATORY_POINTS.earthSunMoon), 'earth-sun-moon-modal'],
    [ringStandPoint(OBSERVATORY_POINTS.starsConstellations), 'sky-painter-overlay'],
    [OBSERVATORY_STATIONS.find(({ id }) => id === 'observatory-center-solar-system')!.interaction, 'observatory-station-card'],
  ] as const) {
    await page.waitForTimeout(700);
    await setWalkablePosition(page, point);
    await page.waitForTimeout(700);
    await page.keyboard.press('e');
    const dialog = page.getByTestId(testId);
    await expect(dialog).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(800);
    await expectFocusTrapped(page, testId);
    if (testId === 'earth-sun-moon-modal') {
      await page.getByTestId('workspace-tab-experiments').click();
      await page.waitForTimeout(500);
      await expectFocusTrapped(page, testId);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }
});
