import { expect, test } from '@playwright/test';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import { enterEnglishClassroom, finishWalkableEntry, setWalkablePosition } from './walkableEntry';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';

type EngineWindow = { __WALKABLE_ENGINE__: WalkableCanvasEngine };
const pad = (page: import('@playwright/test').Page) => page.getByRole('group', { name: /Dokunmatik yön kontrolleri/i });

/** Telefonda "Yön tuşları" anahtarı "Menü" içindedir. */
async function padToggle(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Menü', exact: true }).click();
  return page.getByTestId('phone-menu').getByRole('button', { name: 'Yön tuşları', exact: true });
}

test.describe('Telefon (390×844): yön tuşları', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('varsayılan gizli, düğmeyle açılır ve kapanır; tercih saklanır', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    const toggle = await padToggle(page);
    await expect(toggle).toBeVisible();
    const box = await toggle.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(48);
    expect(box!.height).toBeGreaterThanOrEqual(48);
    await expect(pad(page)).toHaveCount(0);

    await toggle.click();
    await expect(pad(page)).toBeVisible();
    await expect(await padToggle(page)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    for (const name of ['Yukarı', 'Aşağı', 'Sol', 'Sağ']) {
      const b = await pad(page).getByRole('button', { name, exact: true }).boundingBox();
      expect(b!.width).toBeGreaterThanOrEqual(48);
      expect(b!.height).toBeGreaterThanOrEqual(48);
    }

    await page.reload();
    await finishWalkableEntry(page);
    await expect(pad(page)).toBeVisible();
    await (await padToggle(page)).click();
    await expect(pad(page)).toHaveCount(0);
  });

  test('dokunarak yürüme öğrenciyi hareket ettirir', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    const canvas = page.getByTestId('walkable-canvas');
    const read = () => page.evaluate(() => {
      const { player } = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
      return { x: player.x, y: player.y };
    });
    await setWalkablePosition(page, { x: 700, y: 700 });
    const before = await read();
    const target = await canvas.evaluate((element) => {
      const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
      const c = element as HTMLCanvasElement;
      const r = c.getBoundingClientRect();
      const t = { x: 700, y: 640 };
      return {
        x: (t.x - engine.camera.x) * engine.zoom * r.width / c.width,
        y: (t.y - engine.camera.y) * engine.zoom * r.height / c.height,
      };
    });
    await canvas.tap({ position: target });
    await expect.poll(async () => Math.hypot((await read()).x - before.x, (await read()).y - before.y)).toBeGreaterThan(15);
  });

  test('etkileşim düğmesi ≥48 px ve çalışır (kapıya yürü → İngilizce sınıfı)', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await setWalkablePosition(page, COURTYARD_DOORS.english.approach);
    const button = page.getByTestId('phone-action');
    await expect(button).toBeVisible();
    const box = await button.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(48);
    await button.click();
    await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 12000 });
  });

  test('sınıfta halkaya dokunmak öğrenciyi halkaya yürütür', async ({ page }) => {
    await page.goto('/');
    await enterEnglishClassroom(page);
    await setWalkablePosition(page, { x: 480, y: 330 });
    const canvas = page.getByTestId('walkable-canvas');
    const pos = await canvas.evaluate((element) => {
      const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
      const c = element as HTMLCanvasElement;
      const r = c.getBoundingClientRect();
      const t = { x: 480, y: 160 };
      return {
        x: (t.x - engine.camera.x) * engine.zoom * r.width / c.width,
        y: (t.y - engine.camera.y) * engine.zoom * r.height / c.height,
      };
    });
    await canvas.tap({ position: pos });
    // Telefonda istem metni kart yerine düğmenin erişilebilir adındadır.
    await expect(page.getByRole('button', { name: /Büyük Görev: Kervansaray Macerası/i })).toBeVisible({ timeout: 8000 });
  });
});
