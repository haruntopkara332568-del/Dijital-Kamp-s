import { test, expect } from '@playwright/test';
import { finishWalkableEntry } from './walkableEntry';

/**
 * G16: Akıllı tahta (1920×1080, dokunmatik) ve tablet için kısa duman testleri.
 * Yalnız playwright.config.ts içindeki "akilli-tahta" ve "tablet" projelerinde çalışır.
 */
test.describe('Cihaz profilleri: akıllı tahta ve tablet', () => {
  test('giriş, karakter seçimi ve avlu dokunmatik ekranda açılır, sayfa yana taşmaz', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Yeni Nesil Külliye' })).toBeVisible();
    await finishWalkableEntry(page);

    const canvas = page.getByTestId('walkable-canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    const viewport = page.viewportSize();
    expect(box && viewport).toBeTruthy();
    // Sahne ekranın büyük bölümünü kaplar (akıllı tahtada küçük kalmasın).
    expect(box!.width).toBeGreaterThan(viewport!.width * 0.6);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);

    // Dokunmatik ekranda sahneye dokunmak sayfayı bozmaz.
    await canvas.tap({ position: { x: box!.width / 2, y: box!.height / 2 } });
    await expect(canvas).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('görev sayfasındaki ana düğmeler dokunmaya yetecek kadar büyük', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await page.goto('/gorev/kapilarin-anlattigi-hikaye');
    const next = page.getByRole('button', { name: /Öğren Aşamasına Geç/i });
    await expect(next).toBeVisible();
    const size = await next.boundingBox();
    expect(size!.height).toBeGreaterThanOrEqual(44);
    await next.tap();
    await expect(page.getByText(/Door.*kelimesinin Türkçe karşılığı hangisidir/i)).toBeVisible();
  });
});
