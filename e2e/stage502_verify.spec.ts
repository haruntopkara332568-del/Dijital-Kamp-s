import { expect, test } from '@playwright/test';
import { enterEnglishClassroom, ringStandPoint, setWalkablePosition } from './walkableEntry';
import { CLASSROOM_POINTS, COURTYARD_POINTS } from '../src/data/interactionPoints';

test('Aşama 5.0.2: kapı, akıllı tahta, avlu ve dış kapı dönüş döngüsü', async ({ page }) => {
  await page.goto('/');
  const gate = page.getByRole('heading', { name: 'Yeni Nesil Külliye' });
  await expect(gate).toBeVisible();
  await enterEnglishClassroom(page);

  await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
  await expect(page.getByText(/Büyük Görev: Kervansaray Macerası/)).toBeVisible();
  await page.getByRole('button', { name: 'Etkileşimi Başlat [E]' }).click();
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
  await page.getByRole('button', { name: 'Sınıfa dön', exact: true }).click();
  await expect(page.locator('[data-scene="classroom"]')).toBeVisible();

  await page.getByRole('button', { name: 'Avluya dön', exact: true }).click();
  await expect(page.locator('[data-scene="courtyard"]')).toBeVisible();
  await setWalkablePosition(page, ringStandPoint(COURTYARD_POINTS.exitGate));
  await expect(page.getByText('Kampüsten Çık', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Etkileşimi Başlat [E]' }).click();
  await expect(gate).toBeVisible();
});
