import { expect, test } from '@playwright/test';
import { finishWalkableEntry } from './walkableEntry';

test.describe('Kampüs Yön Rehberi', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('Keşif ve Üretim Merkezi ile Kızıl Minareli Cami AÇIK olarak listelenir, "Yakında" kalmaz', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await page.getByRole('button', { name: 'Kampüs binaları ve yön rehberi' }).click();
    const guide = page.getByRole('heading', { name: 'Kampüs Yön Rehberi' }).locator('xpath=ancestor::div[contains(@class,"border-2")][1]');
    await expect(guide).toContainText('Keşif ve Üretim Merkezi (Kuzey — AÇIK):');
    await expect(guide).toContainText('Kızıl Minareli Cami (Güneydoğu — AÇIK):');
    await expect(guide).toContainText('Avlu ve harimde 11 duraklı konuşan cami gezisi ve Cami Haritası.');
    await expect(guide).not.toContainText('Yakında');
    await expect(guide.getByRole('listitem')).toHaveCount(6);
  });
});
