import { expect, test, type Locator, type Page } from '@playwright/test';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import { finishWalkableEntry, setWalkablePosition } from './walkableEntry';

async function enterGarden(page: Page) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.discovery.approach);
  await page.getByRole('button', { name: 'Etkileşimi Başlat [E]', exact: true }).click();
  await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 12000 });
  await page.getByRole('button', { name: 'Ziraat Mühendisi', exact: true }).first().dispatchEvent('click');
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.keyboard.press('e');
  await expect(page.getByRole('region', { name: /Toprak Nemi ve Sulama Kararı/ })).toBeVisible({ timeout: 12000 });
}

/** Yalnız Tab ile hedefe gider ve verilen tuşla seçer. */
async function pressWithKeyboard(page: Page, target: Locator, key: 'Enter' | 'Space' = 'Enter') {
  await expect(target).toBeEnabled({ timeout: 30000 });
  for (let step = 0; step < 40; step += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      await page.keyboard.press(key);
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error(`Klavye ile ulaşılamadı: ${target}`);
}

/** Düğme üst çubuğun altında kalmamalı, ekranın dışına taşmamalı ve en az 48 px olmalı. */
async function expectTouchable(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const result = await target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return {
      width: box.width,
      height: box.height,
      inside: box.left >= 0 && box.right <= window.innerWidth + 0.5,
      uncovered: element === top || element.contains(top),
    };
  });
  expect(result.width).toBeGreaterThanOrEqual(48);
  expect(result.height).toBeGreaterThanOrEqual(48);
  expect(result.inside).toBe(true);
  expect(result.uncovered).toBe(true);
}

async function playThrough(page: Page) {
  const bubble = page.locator('.agri-bubble [role="status"]');
  const button = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });

  await enterGarden(page);
  await expect(bubble).toContainText('Ziraat Mühendisi: Merhaba');
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('Hasan Amca: Hoş geldin!');
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('Bir parsel seç');

  for (const name of ['Parsel 1: ölç', 'Parsel 2: ölç', 'Parsel 3: ölç']) await expectTouchable(button(name));
  await pressWithKeyboard(page, button('Parsel 3: ölç'));
  await expect(page.locator('.agri-sr')).toHaveText('Parsel 3: nem yüzde 80, Çok ıslak');
  await pressWithKeyboard(page, button('Parsel 1: ölç'), 'Space');
  await expect(page.locator('.agri-sr')).toHaveText('Parsel 1: nem yüzde 15, Kuru');
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('Yapraklar da biraz sarkmış');
  await pressWithKeyboard(page, button('Parsel 2: ölç'));
  await pressWithKeyboard(page, button('Devam'));
  await expect(page.getByRole('heading', { name: 'Birlikte tekrar' })).toBeVisible();

  const question = page.getByRole('group', { name: 'Parsel seçenekleri' });
  await expect(question).toBeVisible({ timeout: 30000 });
  await pressWithKeyboard(page, question.getByRole('button', { name: 'Parsel 3' }));
  await expect(bubble).toContainText("Parsel 3'ün nemi daha fazlaydı");
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('suya ihtiyacı var?');
  await expectTouchable(question.getByRole('button', { name: 'Parsel 1' }));
  await pressWithKeyboard(page, question.getByRole('button', { name: 'Parsel 1' }));
  await pressWithKeyboard(page, button('Devam'));

  await expectTouchable(button('Parsel 1 vanasını aç'));
  await expectTouchable(button('Vanayı aç'));
  await pressWithKeyboard(page, button('Parsel 1 vanasını aç'));
  await expect(page.getByText('Su akıyor')).toBeVisible();
  // Azaltılmış harekette ilerleyen damlalar yerine düz mavi boru görünür.
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  await expect(page.locator('.agri-drops')).toBeVisible({ visible: !reduced });

  await expect(button('Vanayı kapat')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.agri-sr')).toHaveText('Parsel 1: nem yüzde 45, Uygun');
  await pressWithKeyboard(page, button('Vanayı kapat'));
  await expect(page.getByText('Su akıyor')).toHaveCount(0);
  await pressWithKeyboard(page, button('Devam'));
  await expect(bubble).toContainText('Hasan Amca: Sağ ol evladım');
  await pressWithKeyboard(page, button('Devam'));
  await expect(page.getByRole('heading', { name: 'Gerçek hayatta ziraat mühendisleri' })).toBeVisible();
  await expect(page.locator('.agri-jobs li')).toHaveCount(4);
  await expect(bubble).toContainText('Çiftçilere öneri verir.', { timeout: 30000 });
  await expectTouchable(button('Tekrar ölç'));
  await expectTouchable(button('Kampüse dön'));
}

test.describe('Ziraat Mühendisi · Toprak Nemi ve Sulama Kararı', () => {
  test.setTimeout(120000);

  test('yalnız klavyeyle baştan sona oynanır ve "Kampüse dön" ile çıkılır', async ({ page }) => {
    await playThrough(page);
    await pressWithKeyboard(page, page.getByRole('button', { name: 'Kampüse dön' }));
    await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 12000 });
  });

  test('fareyle ölçülür ve üst çubuktan gözlük çıkarılır', async ({ page }) => {
    await enterGarden(page);
    const next = page.getByRole('button', { name: 'Devam', exact: true });
    await next.click();
    await next.click();
    await page.getByRole('button', { name: 'Parsel 2: ölç' }).click();
    await expect(page.locator('.agri-sr')).toHaveText('Parsel 2: nem yüzde 45, Uygun');
    await page.getByRole('button', { name: 'Gözlüğü çıkar ve sınıfa dön' }).click();
    await expect(page.locator('[data-scene="discovery_classroom"]')).toBeVisible({ timeout: 12000 });
  });

  test.describe('390 px telefon', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('azaltılmış harekette kartlar kesilmeden klavyeyle oynanır', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await playThrough(page);
      const overflow = await page.locator('.agri').evaluate((element) => element.scrollWidth - element.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await pressWithKeyboard(page, page.getByRole('button', { name: 'Tekrar ölç' }));
      await expect(page.locator('.agri-bubble [role="status"]')).toContainText('Merhaba, ben ziraat mühendisiyim.');
    });
  });
});
