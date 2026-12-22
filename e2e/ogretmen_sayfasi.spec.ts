import { expect, test, type Page } from '@playwright/test';

const help = (page: Page) => page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true });
const panel = (page: Page) => page.getByRole('dialog', { name: 'Yardım' });
const noHorizontalScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

async function setLargestReading(page: Page) {
  await help(page).click();
  await panel(page).getByText('Çok büyük', { exact: true }).click();
  await panel(page).getByText('Okumayı kolaylaştır', { exact: true }).click();
  await panel(page).getByText('Yüksek kontrast', { exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-text-size', 'xlarge');
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);
}

test.describe('/ogretmen sayfası (1366×768)', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('başlık, içindekiler bağlantıları ve kampüse dönüş çalışır', async ({ page }) => {
    await page.goto('/ogretmen');
    await expect(page.getByRole('heading', { level: 1, name: 'Öğretmenler ve Veliler İçin Kılavuz' })).toBeVisible();
    await expect(page).toHaveTitle(/Öğretmenler ve Veliler İçin Kılavuz/);
    const toc = page.getByRole('navigation', { name: 'İçindekiler' });
    const links = toc.getByRole('link');
    expect(await links.count()).toBeGreaterThanOrEqual(7);

    await toc.getByRole('link', { name: 'Gizlilik ve ilkeler' }).click();
    await expect(page).toHaveURL(/#gizlilik$/);
    await expect(page.getByRole('heading', { level: 2, name: 'Gizlilik ve ilkeler' })).toBeInViewport();

    await page.getByRole('link', { name: 'Kampüse dön' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('yazdırma düzeni: menüler gizli, tablo sayfaya sığar', async ({ page }) => {
    await page.goto('/ogretmen');
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByRole('link', { name: 'Kampüse dön' })).toBeHidden();
    await expect(help(page)).toBeHidden();
    const table = page.getByRole('table', { name: 'Öğrenme çıktıları: Kızıl Minareli Cami' });
    await expect(table.getByRole('columnheader', { name: 'Öğrenme çıktısı' })).toBeVisible();
    expect(await noHorizontalScroll(page)).toBe(true);
    const box = await table.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(1366);
    // Kapalı duran tablolar da yazdırırken açılır; hepsi sayfaya sığar.
    await expect(page.getByRole('table')).toHaveCount(16);
    for (const handle of await page.getByRole('table').elementHandles()) {
      const tableBox = (await handle.boundingBox())!;
      expect(tableBox.x + tableBox.width).toBeLessThanOrEqual(1366);
    }
  });

  test('"Bu bölümü yazdır" seçildiğinde yalnızca öğrenme çıktıları bölümü yazdırılır', async ({ page }) => {
    await page.goto('/ogretmen');
    await page.evaluate(() => {
      window.print = () => {};
    });
    await page.getByRole('button', { name: 'Bu bölümü yazdır' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-yazdirilan-bolum', 'ogrenme-ciktilari');
    await page.emulateMedia({ media: 'print' });
    await expect(page.getByRole('heading', { level: 2, name: 'Türkiye Yüzyılı Maarif Modeli ile ilişkilendirme' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Gizlilik ve ilkeler' })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'İçindekiler' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Bu bölümü yazdır' })).toBeHidden();
    expect(await noHorizontalScroll(page)).toBe(true);
  });

  test('en büyük yazı, okumayı kolaylaştır ve yüksek kontrastla yatay taşma olmaz; ayarlar sayfada uygulanır', async ({ page }) => {
    await page.goto('/ogretmen');
    await setLargestReading(page);
    await expect(page.locator('html')).toHaveAttribute('data-easy-reading', '');
    await expect(page.locator('html')).toHaveAttribute('data-high-contrast', '');
    expect(await noHorizontalScroll(page)).toBe(true);
    const h2 = await page.getByRole('heading', { level: 2, name: 'Kampüs kısaca' }).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(h2).toBeGreaterThan(24 * 1.25);
  });
});

test.describe('/ogretmen sayfası (700×900, tablo düzeni)', () => {
  test.use({ viewport: { width: 700, height: 900 } });
  test('büyük yazıda taşma olmaz', async ({ page }) => {
    await page.goto('/ogretmen');
    await setLargestReading(page);
    expect(await noHorizontalScroll(page)).toBe(true);
  });
});

test.describe('/ogretmen sayfası (412×915 telefon)', () => {
  test.use({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });

  test('öğrenme çıktıları tablosu kartlara dönüşür; büyük yazıda taşma olmaz', async ({ page }) => {
    await page.goto('/ogretmen');
    await page.getByRole('button', { name: 'İngilizce Öğreniyorum' }).click();
    const table = page.getByRole('table', { name: 'Öğrenme çıktıları: İngilizce Öğreniyorum' });
    await expect(table.getByRole('columnheader', { name: 'Etkinlik' })).toBeHidden();
    const display = await table.getByRole('row').nth(1).evaluate((el) => getComputedStyle(el).display);
    expect(display).toBe('block');
    const firstCell = table.getByRole('cell').first();
    await expect(firstCell).toContainText('1. aşama: Hello Garden');
    await page.getByRole('button', { name: 'On bir durak: öğrenci ne yapar?' }).click();
    const mosque = page.getByRole('table', { name: 'Cami durakları ve değer alanları' });
    await expect(mosque.getByRole('row')).toHaveCount(12);
    await expect(mosque.getByRole('cell', { name: /Kapanış: Cami Haritası/ })).toBeVisible();
    expect(await noHorizontalScroll(page)).toBe(true);

    await setLargestReading(page);
    expect(await noHorizontalScroll(page)).toBe(true);
  });

  test('Yardım paneli telefonda ekranı kapatmaz (≤%60)', async ({ page }) => {
    await page.goto('/ogretmen');
    await help(page).click();
    const box = await panel(page).boundingBox();
    expect(box!.height).toBeLessThanOrEqual(915 * 0.6 + 1);
    expect(box!.width).toBeGreaterThanOrEqual(411);
  });
});
