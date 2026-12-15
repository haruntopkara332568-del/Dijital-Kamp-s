import { test, expect } from '@playwright/test';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { finishWalkableEntry, INTERACT_BUTTON, setWalkablePosition } from './walkableEntry';

/**
 * G16: Akıllı tahta (1920×1080, dokunmatik) ve tablet için kısa duman testleri.
 * Yalnız playwright.config.ts içindeki "akilli-tahta" ve "tablet" projelerinde çalışır.
 */
test.describe('Cihaz profilleri: akıllı tahta ve tablet', () => {
  test('giriş, karakter seçimi ve avlu dokunmatik ekranda açılır, sayfa yana taşmaz', async ({ page }) => {
    test.setTimeout(90_000);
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
    await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(canvas).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('üst çubuk ve etkileşim düğmeleri dokunmaya yetecek kadar büyük; sınıfa dokunarak girilir', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await finishWalkableEntry(page);
    const buttons = page.getByRole('banner').getByRole('button');
    await expect(buttons.first()).toBeVisible();
    for (const button of await buttons.all()) {
      const size = (await button.boundingBox())!;
      expect(size.height, await button.getAttribute('aria-label') ?? '').toBeGreaterThanOrEqual(44);
    }
    await setWalkablePosition(page, COURTYARD_DOORS.english.approach);
    const enter = page.getByRole('button', { name: INTERACT_BUTTON });
    await expect(enter).toBeVisible({ timeout: 15000 });
    expect((await enter.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await enter.tap();
    await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 20000 });
  });
});
