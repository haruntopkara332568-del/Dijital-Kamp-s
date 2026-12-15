import { expect, test } from '@playwright/test';

/** Hazır paketlerde de rozet, sayaç, "yanlış" ve yazı alanı yoktur (D-011, D-012). */
test('Güneş Sistemi: görevlerde sayaç yok, bitişte madalya yok', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/gunes-sistemi/index.html?2b');
  await page.evaluate(() => {
    localStorage.setItem('gunes_sistemi_yonerge', 'true');
    localStorage.setItem('gunes_sistemi_gorev', '1');
  });
  await page.reload();
  await page.getByRole('button', { name: 'Görevler', exact: true }).click();
  const panel = page.getByRole('region', { name: 'Keşif Görevleri' });
  await expect(panel.getByRole('heading', { name: 'Sıradaki görev' })).toBeVisible();
  await expect(panel).not.toContainText(/\d\s*\/\s*\d/);
  await expect(page.locator('.meter, .medal, .sparks')).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('gunes_gorev.png') });

  await page.evaluate(() => localStorage.setItem('gunes_sistemi_gorev', '99'));
  await page.reload();
  await page.getByRole('button', { name: 'Görevler', exact: true }).click();
  await expect(panel.getByText('Görevleri tamamladın')).toBeVisible();
  await expect(panel).not.toContainText(/tebrikler|kâşif/i);
  await page.screenshot({ path: test.info().outputPath('gunes_bitis.png') });
  expect(errors).toEqual([]);
});

test('Samanyolu: adres tamamlanınca yazı kutusu yerine sesli anlatım önerilir', async ({ page }) => {
  await page.goto('/samanyolu/index.html');
  await page.getByRole('button', { name: 'Galaktik adresim' }).click();
  const cards = page.getByRole('group', { name: 'Adres kartları' }).getByRole('button');
  const tell = page.getByText('Yanındaki arkadaşına ya da sınıfına sesli anlat.');
  for (let turn = 0; turn < 30 && !(await tell.isVisible()); turn += 1) {
    const enabled = cards.and(page.locator(':enabled:visible'));
    const count = await enabled.count();
    if (count) await enabled.nth(turn % count).click();
  }
  await expect(tell).toBeVisible();
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await tell.scrollIntoViewIfNeeded();
  await page.screenshot({ path: test.info().outputPath('samanyolu.png') });
});
