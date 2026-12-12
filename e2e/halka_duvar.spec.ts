import { expect, test } from '@playwright/test';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import { enterEnglishClassroom, setWalkablePosition, zonePrompt } from './walkableEntry';

// Akıllı tahtaya doğru yukarı ok tutulduğunda öğrenci duvarda durur; "Büyük Görev"
// ipucu geçerken yanıp sönmemeli, durunca da görünür kalmalı.
test('akıllı tahtaya yukarı ok basılı yürüyen öğrenci duvarda durunca Büyük Görev ipucu kalır', async ({ page }) => {
  await page.goto('/');
  await enterEnglishClassroom(page);
  await setWalkablePosition(page, { x: 480, y: 320 });
  await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toHaveCount(0);

  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(1600);
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(500);

  const y = await page.evaluate(
    () => (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine }).__WALKABLE_ENGINE__.player.y,
  );
  expect(y, 'öğrenci duvara dayanmış olmalı').toBeLessThan(135);
  await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toBeVisible();

  await page.keyboard.press('e');
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible({ timeout: 12000 });
});
