import { expect, test, type Page } from '@playwright/test';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { PHONE_UI_TEXT } from '../src/data/mobileUiContent';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import type { Position } from '../src/features/walkable/types';
import { finishWalkableEntry, selectPhoneMenuItem, setWalkablePosition } from './walkableEntry';

type DoorId = keyof typeof COURTYARD_DOORS;
const SCENES: Record<DoorId, string> = {
  english: 'classroom', discovery: 'discovery_classroom', library: 'production_center',
  observatory: 'observatory_classroom', mosque: 'cami_avlusu',
};
const GUIDE_NAMES: Record<DoorId, RegExp> = {
  english: /^İngilizce Öğreniyorum \(/, discovery: /^Hayalden Gerçeğe \(/, library: /^Keşif Merkezi \(/,
  observatory: /^Yerden Göklere \(/, mosque: /^Kızıl Minareli Cami \(/,
};
const DOOR_IDS = Object.keys(SCENES) as DoorId[];

const engineReady = (page: Page) => page.waitForFunction(() => {
  const engine = (window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }).__WALKABLE_ENGINE__;
  return Boolean(engine && !engine.getIsPaused() && !engine.getInputDisabled());
});

const toScreen = (page: Page, point: Position) => page.evaluate(({ x, y }) => {
  const engine = (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine }).__WALKABLE_ENGINE__;
  const box = document.querySelector('[data-testid="walkable-canvas"]')!.getBoundingClientRect();
  return { x: box.left + (x - engine.camera.x) * engine.zoom, y: box.top + (y - engine.camera.y) * engine.zoom };
}, point);

const scene = (page: Page, name: string) => page.locator(`[data-scene="${name}"]`);

test.describe('Binaya dokununca kapıya yürüme', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('Keşif Merkezi kapısından diğer dört binaya dokununca kapıya yürünür, E ile girilir', async ({ page }) => {
    test.setTimeout(120000);
    await page.goto('/');
    await finishWalkableEntry(page);
    for (const id of DOOR_IDS.filter((door) => door !== 'library')) {
      await engineReady(page);
      await setWalkablePosition(page, COURTYARD_DOORS.library.returnPosition);
      await page.waitForTimeout(300);
      const { x, y } = await toScreen(page, COURTYARD_DOORS[id].ring);
      await page.mouse.click(x, y);
      await expect(page.locator('[id^="walkable-zone-prompt-enter-"] + button')).toBeVisible({ timeout: 15000 });
      // Karakter kapıda durur; onay verilmeden içeri girilmez.
      await page.waitForTimeout(1500);
      await expect(scene(page, 'courtyard')).toBeVisible();
      await page.keyboard.press('e');
      await expect(scene(page, SCENES[id])).toBeVisible({ timeout: 25000 });
      await page.getByRole('button', { name: /^(Avluya dön|Kampüse Dön|Kampüse Çık)/i }).first().click();
      await expect(scene(page, 'courtyard')).toBeVisible({ timeout: 15000 });
    }
  });

  test('Yerden Göklere kapısında giriş düğmesinin üstü örtülmez', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await engineReady(page);
    await setWalkablePosition(page, COURTYARD_DOORS.observatory.approach);
    const button = page.getByRole('button', { name: /^Etkileşimi Başlat/ });
    await expect(button).toBeVisible();
    await button.click();
    await expect(scene(page, SCENES.observatory)).toBeVisible({ timeout: 15000 });
  });
});

test.describe('Kampüs Rehberi’nden seçilen binaya yürüme', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('telefonda ekranda görünmeyen binaya da rehberden gidilir', async ({ page }) => {
    test.setTimeout(150000);
    await page.goto('/');
    await finishWalkableEntry(page);
    for (const id of DOOR_IDS) {
      await engineReady(page);
      await setWalkablePosition(page, COURTYARD_DOORS[id === 'discovery' ? 'english' : 'discovery'].returnPosition);
      await selectPhoneMenuItem(page, PHONE_UI_TEXT.guide);
      await page.getByRole('button', { name: GUIDE_NAMES[id] }).click();
      await expect(page.getByRole('heading', { name: 'Kampüs Yön Rehberi' })).toHaveCount(0);
      const enter = page.getByTestId('phone-action');
      await expect(enter).toBeVisible({ timeout: 20000 });
      await page.waitForTimeout(1500);
      await expect(scene(page, 'courtyard')).toBeVisible();
      await enter.tap();
      await expect(scene(page, SCENES[id])).toBeVisible({ timeout: 25000 });
      await selectPhoneMenuItem(page, /^(Avluya Dön|Kampüse Dön|Kampüse Çık)/i);
      await expect(scene(page, 'courtyard')).toBeVisible({ timeout: 15000 });
    }
  });
});
