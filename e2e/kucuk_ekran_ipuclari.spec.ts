import { expect, test, type Locator, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { FIREFIGHTER_DRILL } from '../src/data/firefighterStationContent';
import { COURTYARD_DOORS, FIREFIGHTER_POINTS } from '../src/data/interactionPoints';
import { VET_CARE_ITEMS } from '../src/data/veterinaryClinicContent';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition } from './walkableEntry';

async function career(page: Page, name: string, id: string) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.discovery.approach);
  await page.waitForTimeout(700);
  await page.keyboard.press('e');
  await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name, exact: true }).first().dispatchEvent('click');
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.waitForTimeout(500);
  await page.keyboard.press('e');
  await expect(page.locator(`[data-scene="${id}"]`)).toBeVisible({ timeout: 20000 });
}

const shot = (name: string) => test.info().outputPath(`${name}.png`);
const full = (target: Locator) => expect(target).toBeInViewport({ ratio: 1 });

for (const size of [{ width: 412, height: 915 }, { width: 360, height: 640 }, { width: 844, height: 390 }, { width: 740, height: 360 }]) {
  test.describe(`telefon ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test('Veteriner: ok sıradaki eşyayı, eşya seçilince bırakılacak yeri gösterir (D-022)', async ({ page }) => {
      test.setTimeout(90000);
      await career(page, 'Veteriner Hekim', 'discovery_vet');
      const arrow = page.getByTestId('scene-target-arrow');
      await expect(arrow).toHaveCSS('opacity', '1', { timeout: 40000 });
      await full(arrow);
      await page.screenshot({ path: shot('veteriner') });
      for (const item of VET_CARE_ITEMS) {
        await setWalkablePosition(page, { x: item.source.x - 20, y: item.source.y + 20 });
        await page.waitForTimeout(1200);
        await full(arrow);
        const source = page.locator(`[data-vet-pickup="${item.id}"]`);
        await source.tap();
        const drop = page.getByRole('button', { name: item.label + ' bakım alanına yerleştir' });
        await expect(drop).toBeVisible();
        await full(arrow);
        await drop.tap();
        await expect(source).toHaveCount(0);
      }
      await expect(arrow).toHaveCount(0);
    });

    test('İtfaiyeci: tuşlar ve Ara kaydırmadan görünür; "E\'ye bas" denmez (D-022, D-023)', async ({ page }) => {
      test.setTimeout(120000);
      await career(page, 'İtfaiyeci', 'discovery_firefighter');
      await page.getByRole('button', { name: FIREFIGHTER_DRILL.intro.action, exact: true }).tap({ timeout: 20000 });
      await page.getByTestId('firefighter-alarm-button').tap();
      const choose = async (step: 'exit' | 'report') => {
        const choice = FIREFIGHTER_DRILL[step].choices.find(({ correct }) => correct)!;
        await page.getByRole('button', { name: choice.label, exact: true }).tap({ timeout: 15000 });
      };
      await choose('exit');
      const bubble = page.getByTestId('firefighter-bubble');
      await expect(bubble).toContainText('çıkan düğmeye dokun', { timeout: 15000 });
      await expect(bubble).not.toContainText("E'ye");
      await page.screenshot({ path: shot('itfaiye-yuru') });
      await setWalkablePosition(page, ringStandPoint(FIREFIGHTER_POINTS.assembly));
      await page.getByTestId('phone-action').first().tap({ timeout: 10000 });
      const keys = page.getByRole('group', { name: 'Telefon tuşları' });
      await expect(keys).toBeVisible({ timeout: 15000 });
      await full(keys);
      await full(page.getByRole('button', { name: FIREFIGHTER_DRILL.call.callLabel, exact: true }));
      await page.screenshot({ path: shot('itfaiye-tuslar') });
      for (const digit of ['1', '1', '2']) await keys.getByRole('button', { name: digit, exact: true }).tap();
      await page.getByRole('button', { name: FIREFIGHTER_DRILL.call.callLabel, exact: true }).tap();
      await choose('report');
      await expect(bubble).toContainText('Tatbikat tamamlandı', { timeout: 15000 });
    });
  });
}
