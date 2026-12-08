import { expect, test, type Locator, type Page } from '@playwright/test';
import { AGRICULTURAL_GARDEN } from '../src/data/agriculturalEngineerContent';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { COURTYARD_DOORS, FEET_OFFSET } from '../src/data/interactionPoints';
import type { InteractionRing } from '../src/features/walkable/types';
import { finishWalkableEntry, setWalkablePosition } from './walkableEntry';

const { parcels, exit } = AGRICULTURAL_GARDEN;
/** Öğrencinin parseller önünde rahatça yürüdüğü yatay hat. */
const CORRIDOR_Y = 548;

interface EngineWindow {
  __WALKABLE_ENGINE__: {
    player: { x: number; y: number; direction: string };
    getRenderTransform: () => { zoom: number; offsetX: number; offsetY: number };
  };
}

async function enterGarden(page: Page) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.discovery.approach);
  await page.getByRole('button', { name: 'Etkileşimi Başlat [E]', exact: true }).click();
  await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 12000 });
  await page.getByRole('button', { name: 'Ziraat Mühendisi', exact: true }).first().dispatchEvent('click');
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.keyboard.press('e');
  await expect(page.locator('[data-scene="discovery_agricultural"]')).toBeVisible({ timeout: 12000 });
  await expect(page.locator('.agri-panel')).toBeVisible();
}

const position = (page: Page) =>
  page.evaluate(() => ({ ...(window as unknown as EngineWindow).__WALKABLE_ENGINE__.player }));

/** Ok tuşunu hedef eksene ulaşana kadar basılı tutar. */
async function holdUntil(page: Page, axis: 'x' | 'y', target: number) {
  const current = (await position(page))[axis];
  if (Math.abs(current - target) < 4) return;
  const forward = target > current;
  const key = axis === 'x' ? (forward ? 'ArrowRight' : 'ArrowLeft') : forward ? 'ArrowDown' : 'ArrowUp';
  await page.keyboard.down(key);
  await page.waitForFunction(
    ([name, value, sign]) => ((window as unknown as EngineWindow).__WALKABLE_ENGINE__.player[name as 'x'] - (value as number)) * (sign as number) >= -2,
    [axis, target, forward ? 1 : -1] as const,
  );
  await page.keyboard.up(key);
}

/** Yalnız ok tuşlarıyla halkanın içine yürür. */
async function walkTo(page: Page, ring: InteractionRing) {
  await holdUntil(page, 'y', CORRIDOR_Y);
  await holdUntil(page, 'x', ring.x);
  await holdUntil(page, 'y', ring.y - FEET_OFFSET);
}

async function pressWithKeyboard(page: Page, target: Locator) {
  await expect(target).toBeEnabled({ timeout: 30000 });
  for (let step = 0; step < 30; step += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      await page.keyboard.press('Enter');
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error(`Klavye ile ulaşılamadı: ${target}`);
}

/** Düğme ekranın içinde, açıkta ve en az 48 px olmalı. */
async function expectTouchable(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const result = await target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return {
      height: box.height,
      inside: box.left >= 0 && box.right <= window.innerWidth + 0.5 && box.bottom <= window.innerHeight + 0.5,
      uncovered: element === top || element.contains(top),
    };
  });
  expect(result).toMatchObject({ inside: true, uncovered: true });
  expect(result.height).toBeGreaterThanOrEqual(48);
}

/** Halkanın ekrandaki yeri; balon veya düğmelerin altında kalmamalıdır. */
async function ringPoint(page: Page, ring: InteractionRing) {
  return page.evaluate(({ x, y }) => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas')!;
    const box = canvas.getBoundingClientRect();
    const { zoom, offsetX, offsetY } = (window as unknown as EngineWindow).__WALKABLE_ENGINE__.getRenderTransform();
    const px = box.x + ((x * zoom + offsetX) * box.width) / canvas.width;
    const py = box.y + ((y * zoom + offsetY) * box.height) / canvas.height;
    return { x: px, y: py, uncovered: document.elementFromPoint(px, py) === canvas };
  }, ring);
}

async function playThrough(page: Page) {
  const bubble = page.locator('.agri-bubble [role="status"]');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const values = page.locator('.agri-value');

  await enterGarden(page);
  await expect(bubble).toContainText('Ziraat Mühendisi: Merhaba');
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('toprak nem ölçer');
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('Bir parselin yanına git');

  for (const ring of [exit, ...Object.values(parcels).map((parcel) => parcel.measure)]) {
    expect(await ringPoint(page, ring)).toMatchObject({ uncovered: true });
  }

  await walkTo(page, parcels[3].measure);
  await expectTouchable(button('Ölç [E]'));
  await page.keyboard.press('e');
  await expect(page.locator('.agri-sr')).toHaveText('Parsel 3: nem yüzde 80, Çok ıslak');
  expect((await position(page)).direction).toBe('up');
  await walkTo(page, parcels[1].measure);
  await page.keyboard.press('e');
  await expect(bubble).toContainText('Yapraklar da biraz sarkmış');
  await walkTo(page, parcels[2].measure);
  await pressWithKeyboard(page, button('Ölç [E]'));
  // Üç ölçer toprakta dikili kalır.
  await expect(values).toHaveCount(3);
  await pressWithKeyboard(page, button('Devam'));
  await expect(page.getByRole('heading', { name: 'Birlikte tekrar' })).toBeVisible();

  const question = page.getByRole('group', { name: 'Parsel seçenekleri' });
  await expect(question).toBeVisible({ timeout: 30000 });
  await pressWithKeyboard(page, question.getByRole('button', { name: 'Parsel 2' }));
  await expect(bubble).toContainText("Parsel 2'nin nemi daha uygundu");
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('suya ihtiyacı var?');
  await expectTouchable(question.getByRole('button', { name: 'Parsel 1' }));
  await pressWithKeyboard(page, question.getByRole('button', { name: 'Parsel 1' }));
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('Vananın yanına git');

  expect(await ringPoint(page, parcels[1].valve)).toMatchObject({ uncovered: true });
  await walkTo(page, parcels[1].valve);
  await expectTouchable(button('Vanayı aç [E]'));
  await page.keyboard.press('e');
  await expect(page.getByText('Su akıyor')).toBeVisible();
  await expect(button('Vanayı kapat [E]')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.agri-value[data-anchor="1"]')).toContainText('%45 Uygun');
  await page.keyboard.press('e');
  await expect(page.getByText('Su akıyor')).toHaveCount(0);
  await expect(bubble).toContainText('Bugün toprağı ölçtük');
  await pressWithKeyboard(page, button('Devam'));
  await expect(page.getByRole('heading', { name: 'Gerçek hayatta ziraat mühendisleri' })).toBeVisible();
  await expect(page.locator('.agri-jobs li')).toHaveCount(4);
  await expect(bubble).toContainText('Çiftçilere öneri verir.', { timeout: 30000 });
  await expectTouchable(button('Tekrar ölç'));
  await expectTouchable(button('Kampüse dön'));
}

test.describe('Ziraat Mühendisi · Toprak Nemi ve Sulama Kararı', () => {
  test.setTimeout(150000);

  test('klavyeyle yürüyüp baştan sona oynanır ve "Kampüse dön" ile çıkılır', async ({ page }) => {
    await playThrough(page);
    await pressWithKeyboard(page, page.getByRole('button', { name: 'Kampüse dön', exact: true }));
    await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 12000 });
  });

  test('halkaya tıklayınca yürünür; kapı yanındaki çıkış sınıfa döndürür', async ({ page }) => {
    await enterGarden(page);
    const next = page.getByRole('button', { name: 'Devam', exact: true });
    await next.click();
    await next.click();
    for (const [ring, label] of [[parcels[2].measure, 'Ölç [E]'], [exit, 'Kampüse dön [E]']] as const) {
      const point = await ringPoint(page, ring);
      await page.mouse.click(point.x, point.y);
      await page.getByRole('button', { name: label, exact: true }).click({ timeout: 20000 });
    }
    await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 12000 });
  });

  test.describe('yatay telefon', () => {
    test.use({ viewport: { width: 667, height: 375 } });

    test('kapanış düğmeleri kaydırmadan görünür', async ({ page }) => {
      await playThrough(page);
      await expect(page.locator('.agri-panel')).toHaveJSProperty('scrollTop', 0);
    });
  });

  test.describe('390 px telefon', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('azaltılmış harekette klavyeyle oynanır ve sahne sıfırlanır', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await playThrough(page);
      await pressWithKeyboard(page, page.getByRole('button', { name: 'Tekrar ölç', exact: true }));
      await expect(page.locator('.agri-bubble [role="status"]')).toContainText('Merhaba, ben ziraat mühendisiyim.');
      await expect(page.locator('.agri-value')).toHaveCount(0);
    });
  });
});
