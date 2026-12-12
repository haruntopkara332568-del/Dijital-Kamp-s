import { expect, test, type Page } from '@playwright/test';
import { finishWalkableEntry, setWalkablePosition } from './walkableEntry';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';

const menu = (page: Page) => page.getByRole('button', { name: 'Menü', exact: true });

for (const size of [{ width: 844, height: 390 }, { width: 412, height: 915 }]) {
  test.describe(`telefon ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test('üstte yalnız iki 48 px düğme; ipucu şeridi, sahne rozeti ve tam ekran yok', async ({ page }) => {
      await page.goto('/');
      await finishWalkableEntry(page);
      const buttons = page.getByTestId('phone-top-bar').getByRole('button');
      await expect(buttons).toHaveCount(2);
      for (const button of await buttons.all()) {
        const box = (await button.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(48);
        expect(box.height).toBeGreaterThanOrEqual(48);
      }
      await expect(page.getByText(/W-A-S-D/)).toHaveCount(0);
      await expect(page.getByText('Yürünebilir Kampüs Avlusu')).toHaveCount(0);
      await expect(page.getByRole('button', { name: /Tam ekran/ })).toHaveCount(0);
    });

    test('menü: başlık, rehber, yardım; Esc ve dışarı dokunma kapatır', async ({ page }) => {
      await page.goto('/');
      await finishWalkableEntry(page);
      await menu(page).tap();
      const panel = page.getByTestId('phone-menu');
      await expect(panel).toContainText('Yürünebilir Kampüs Avlusu');
      const box = (await panel.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(size.height);
      await page.keyboard.press('Escape');
      await expect(panel).toHaveCount(0);
      await expect(menu(page)).toBeFocused();

      await menu(page).tap();
      await page.touchscreen.tap(size.width - 20, size.height / 2);
      await expect(panel).toHaveCount(0);

      await menu(page).tap();
      await panel.getByRole('button', { name: 'Yardım', exact: true }).tap();
      const help = page.getByRole('dialog', { name: 'Yardım' });
      await expect(help).toContainText('Nasıl yürünür?');
      const helpBox = (await help.boundingBox())!;
      expect(helpBox.x).toBeGreaterThanOrEqual(0);
      expect(helpBox.x + helpBox.width).toBeLessThanOrEqual(size.width + 1);
      expect(helpBox.y + helpBox.height).toBeLessThanOrEqual(size.height + 1);
      await help.getByRole('button', { name: 'Kapat' }).tap();

      await menu(page).tap();
      await panel.getByRole('button', { name: 'Kampüs Rehberi' }).tap();
      await expect(page.getByRole('heading', { name: 'Kampüs Yön Rehberi' })).toBeVisible();
      // Rehber açıkken etkileşim düğmesi panelin üstüne binmez.
      await expect(page.getByTestId('phone-action')).toHaveCount(0);
    });

    test('etkileşim düğmesi sağ altta, ≥56 px; dokununca içeri girilir, menüden avluya dönülür', async ({ page }) => {
      await page.goto('/');
      await finishWalkableEntry(page);
      await setWalkablePosition(page, COURTYARD_DOORS.observatory.approach);
      const action = page.getByTestId('phone-action');
      await expect(action).toHaveText('İçeri gir');
      const box = (await action.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(56);
      expect(box.height).toBeGreaterThanOrEqual(56);
      expect(box.x).toBeGreaterThan(size.width / 2);
      expect(box.y).toBeGreaterThan(size.height / 2);
      await expect(page.getByText('[E]')).toHaveCount(0);

      await action.tap();
      await expect(page.locator('[data-scene="observatory_classroom"]')).toBeVisible({ timeout: 20000 });
      await menu(page).tap();
      await page.getByTestId('phone-menu').getByRole('button', { name: 'Avluya Dön' }).tap();
      await expect(page.locator('[data-scene="courtyard"]')).toBeVisible({ timeout: 20000 });
    });

    test('klavyeli telefonda E tuşu aynı davranır', async ({ page }) => {
      await page.goto('/');
      await finishWalkableEntry(page);
      await setWalkablePosition(page, COURTYARD_DOORS.observatory.approach);
      await expect(page.getByTestId('phone-action')).toBeEnabled();
      await page.waitForFunction(() => !(window as unknown as { __WALKABLE_ENGINE__: { getIsPaused(): boolean } }).__WALKABLE_ENGINE__.getIsPaused());
      await page.keyboard.press('e');
      await expect(page.locator('[data-scene="observatory_classroom"]')).toBeVisible({ timeout: 20000 });
    });
  });
}

test.describe('dokunmatik tablet 1024×768', () => {
  test.use({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });

  test('telefon düzeni uygulanmaz: tam ekran ve üst çubuk eskisi gibi', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await expect(page.getByTestId('phone-top-bar')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Tam ekran/ })).toBeVisible();
    await expect(page.getByText('Yürünebilir Kampüs Avlusu')).toBeVisible();
  });
});
