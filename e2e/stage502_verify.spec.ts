import { expect, test } from '@playwright/test';
import { enterEnglishClassroom, ringStandPoint, setWalkablePosition, zonePrompt, triggerZone, exitScene } from './walkableEntry';
import { CLASSROOM_POINTS, COURTYARD_POINTS } from '../src/data/interactionPoints';

test('Aşama 5.0.2: kapı, akıllı tahta, avlu ve dış kapı dönüş döngüsü', async ({ page }) => {
  await page.goto('/');
  const gate = page.getByRole('heading', { name: 'Yeni Nesil Külliye' });
  await expect(gate).toBeVisible();
  await enterEnglishClassroom(page);

  await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
  await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/)).toBeVisible();
  await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/ });
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
  await exitScene(page, 'Sınıfa dön');
  await expect(page.locator('[data-scene="classroom"]')).toBeVisible();

  await exitScene(page, 'Avluya dön');
  await expect(page.locator('[data-scene="courtyard"]')).toBeVisible();
  await setWalkablePosition(page, ringStandPoint(COURTYARD_POINTS.exitGate));
  await expect(await zonePrompt(page, 'Kampüsten Çık', { exact: true })).toBeVisible();
  await triggerZone(page, { prompt: 'Kampüsten Çık' });
  await expect(gate).toBeVisible();
});
