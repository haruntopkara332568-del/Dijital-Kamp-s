import { expect, test } from '@playwright/test';
import { enterEnglishClassroom, ringStandPoint, setWalkablePosition } from './walkableEntry';
import { CLASSROOM_POINTS } from '../src/data/interactionPoints';

test('Aşama 5.1: dört masa, masa ön koşulları ve akıllı tahtaya doğrudan erişim', async ({ page }) => {
  await page.goto('/');
  await enterEnglishClassroom(page);

  const interact = page.getByRole('button', { name: 'Etkileşimi Başlat [E]', exact: true });
  await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.tableKesfet));
  await expect(page.getByText("Keşfet Masası'na Otur", { exact: true })).toBeVisible();
  await interact.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('#table-station-title')).toHaveText(/1\. KEŞFET MASASI.*GREETINGS/);
  await dialog.getByRole('button', { name: /Masadan kalk ve sınıfa dön/i }).click();
  await expect(dialog).not.toBeVisible();

  for (const [position, prompt] of [
    [ringStandPoint(CLASSROOM_POINTS.tableOgren), 'Önce Keşfet Masası'],
    [ringStandPoint(CLASSROOM_POINTS.tableUret), 'Önce Öğren Masası'],
    [ringStandPoint(CLASSROOM_POINTS.tablePaylas), 'Önce Üret Masası'],
  ] as const) {
    await setWalkablePosition(page, position);
    await expect(page.getByText(prompt, { exact: true })).toBeVisible();
    await interact.click();
    await expect(page.getByRole('alert')).toContainText(/etkinliği tamamlamalısın/i);
    await expect(dialog).not.toBeVisible();
  }

  await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
  await expect(page.getByText(/Büyük Görev: Kervansaray Macerası/)).toBeVisible();
  await interact.click();
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
  await page.getByRole('button', { name: 'Sınıfa dön', exact: true }).click();
  await page.getByRole('button', { name: 'Avluya dön', exact: true }).click();
  await expect(page.locator('[data-scene="courtyard"]')).toBeVisible();
});
