import { expect, test } from '@playwright/test';
import { enterEnglishClassroom, setWalkablePosition } from './walkableEntry';

test('Aşama 5.1: dört masa, masa ön koşulları ve akıllı tahtaya doğrudan erişim', async ({ page }) => {
  await page.goto('/');
  await enterEnglishClassroom(page);

  const interact = page.getByRole('button', { name: 'Etkileşimi Başlat [E]', exact: true });
  await setWalkablePosition(page, { x: 265, y: 239 });
  await expect(page.getByText("Keşfet Masası'na Otur", { exact: true })).toBeVisible();
  await interact.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('#table-station-title')).toHaveText(/1\. KEŞFET MASASI.*GREETINGS/);
  await dialog.getByRole('button', { name: /Masadan kalk ve sınıfa dön/i }).click();
  await expect(dialog).not.toBeVisible();

  for (const [position, prompt] of [
    [{ x: 665, y: 239 }, 'Önce Keşfet Masası'],
    [{ x: 265, y: 379 }, 'Önce Öğren Masası'],
    [{ x: 665, y: 379 }, 'Önce Üret Masası'],
  ] as const) {
    await setWalkablePosition(page, position);
    await expect(page.getByText(prompt, { exact: true })).toBeVisible();
    await interact.click();
    await expect(page.getByRole('alert')).toContainText(/etkinliği tamamlamalısın/i);
    await expect(dialog).not.toBeVisible();
  }

  await setWalkablePosition(page, { x: 480, y: 160 });
  await expect(page.getByText(/Büyük Görev: Kervansaray Macerası/)).toBeVisible();
  await interact.click();
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
  await page.getByRole('button', { name: 'Sınıfa dön', exact: true }).click();
  await page.getByRole('button', { name: 'Avluya dön', exact: true }).click();
  await expect(page.locator('[data-scene="courtyard"]')).toBeVisible();
});
