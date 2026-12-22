import { expect, test, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { CLASSROOM_POINTS, COURTYARD_DOORS } from '../src/data/interactionPoints';
import { enterEnglishClassroom, exitScene, finishWalkableEntry, ringStandPoint, setWalkablePosition, triggerZone } from './walkableEntry';

const inScene = (page: Page, scene: string) =>
  expect(page.locator(`[data-scene="${scene}"]`)).toBeVisible({ timeout: 12000 });
const gate = (page: Page) => page.getByRole('button', { name: 'Kapıyı Aç ve İçeri Gir', exact: true });
/** Sahne geçişi sürerken basılan geri tuşu öğrenciyi yerinde tutar; geçişin bitmesi beklenir. */
const settled = (page: Page) => page.waitForTimeout(900);

test.describe('Tarayıcının geri tuşu ve sayfa yenileme', () => {
  test('geri tuşu sınıftan avluya, avludan kapıya, kapıdan önceki sayfaya götürür', async ({ page }) => {
    await page.goto('/ogretmen');
    await page.goto('/');
    await enterEnglishClassroom(page);
    await settled(page);

    await page.goBack();
    await inScene(page, 'courtyard');
    await settled(page);
    await page.goBack();
    await expect(gate(page)).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/ogretmen$/);
  });

  test('ekrandaki düğmeyle dönünce geri tuşu öğrenciyi yeniden sınıfa sokmaz; ileri tuşu yer değiştirmez', async ({ page }) => {
    await page.goto('/');
    await enterEnglishClassroom(page);
    await settled(page);
    await exitScene(page, 'Avluya dön');
    await inScene(page, 'courtyard');
    await settled(page);

    await page.goForward();
    await settled(page);
    await inScene(page, 'courtyard');
    await page.goBack();
    await expect(gate(page)).toBeVisible();
  });

  test('açık pencere varken geri tuşu yalnız pencereyi kapatır', async ({ page }) => {
    await page.goto('/');
    await enterEnglishClassroom(page);
    await settled(page);
    await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.tableKesfet));
    await triggerZone(page, { prompt: "Keşfet Masası'na Otur" });
    await expect(page.locator('#table-station-title')).toBeVisible();

    await page.goBack();
    await expect(page.locator('#table-station-title')).toHaveCount(0);
    await inScene(page, 'classroom');
    await settled(page);
    await page.goBack();
    await inScene(page, 'courtyard');
  });

  test('yenilenen sayfa öğrenciyi bulunduğu yerde açar; kapıya geri tuşuyla dönülür', async ({ page }) => {
    await page.goto('/');
    await enterEnglishClassroom(page);
    await settled(page);
    await page.reload();
    await inScene(page, 'classroom');
    await expect(gate(page)).toHaveCount(0);
    await settled(page);

    await page.goBack();
    await inScene(page, 'courtyard');
    await settled(page);
    await page.reload();
    await inScene(page, 'courtyard');
    await settled(page);
    await page.goBack();
    await expect(gate(page)).toBeVisible();
    // Kapıdayken yenilemek kapıyı açar.
    await page.reload();
    await expect(gate(page)).toBeVisible();
    await finishWalkableEntry(page);
    await inScene(page, 'courtyard');
  });

  test('meslek görevinde geri tuşu önce sorar', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await setWalkablePosition(page, COURTYARD_DOORS.discovery.approach);
    await triggerZone(page, { prompt: /Gir$/ });
    await inScene(page, 'discovery_classroom');
    await settled(page);
    await page.getByRole('button', { name: 'Doktor', exact: true }).first().dispatchEvent('click');
    await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
    await page.waitForTimeout(500);
    await page.keyboard.press('e');
    await inScene(page, 'discovery_doctor');
    await settled(page);

    await page.goBack();
    const question = page.getByRole('alertdialog');
    await expect(question).toBeVisible();
    await inScene(page, 'discovery_doctor');
    // İkinci geri tuşu soruyu kapatır; görev sürer.
    await page.goBack();
    await expect(question).toHaveCount(0);
    await inScene(page, 'discovery_doctor');
    // Yenilenen meslek görevi salondan açılır.
    await page.reload();
    await inScene(page, 'discovery_classroom');
  });
});
