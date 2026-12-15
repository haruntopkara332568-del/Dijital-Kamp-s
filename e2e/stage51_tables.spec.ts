import { expect, test } from '@playwright/test';
import { enterEnglishClassroom, ringStandPoint, setWalkablePosition, zonePrompt, triggerZone, exitScene } from './walkableEntry';
import { CLASSROOM_POINTS } from '../src/data/interactionPoints';

test('Aşama 5.1: dört masa, masa ön koşulları ve akıllı tahtaya doğrudan erişim', async ({ page }) => {
  await page.goto('/');
  await enterEnglishClassroom(page);

  await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.tableKesfet));
  await expect(await zonePrompt(page, "Keşfet Masası'na Otur", { exact: true })).toBeVisible();
  await triggerZone(page, { prompt: "Keşfet Masası'na Otur" });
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
    await expect(await zonePrompt(page, prompt, { exact: true })).toBeVisible();
    await triggerZone(page, { prompt });
    await expect(page.getByRole('status').filter({ hasText: 'tamamlamalısın' })).toContainText(/etkinliği tamamlamalısın/i);
    await expect(dialog).not.toBeVisible();
  }

  await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
  await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/)).toBeVisible();
  await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/ });
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
  await exitScene(page, 'Sınıfa dön');
  await exitScene(page, 'Avluya dön');
  await expect(page.locator('[data-scene="courtyard"]')).toBeVisible();
});
