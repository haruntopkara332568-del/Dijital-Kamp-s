import { expect, test, type Page } from '@playwright/test';
import { CLASSROOM_POINTS } from '../src/data/interactionPoints';
import { enterEnglishClassroom, ringStandPoint, setWalkablePosition } from './walkableEntry';

const MINUTE = 60_000;

/** Sahte saati dakika dakika ilerletir; her dakika bir fare hareketi çocuğun etkin olduğunu gösterir. */
async function useCampusFor(page: Page, minutes: number) {
  for (let i = 0; i < minutes; i += 1) {
    await page.mouse.move(200 + (i % 7), 200 + (i % 5));
    await page.clock.runFor(MINUTE);
  }
}

const card = (page: Page) => page.getByRole('dialog', { name: 'Biraz dinlenelim mi?' });
const rest = (page: Page) => page.getByRole('dialog', { name: 'Hazır olunca devam edebilirsin.' });

test.describe('Mola önerisi (1366×768)', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('15 dakikalık etkin kullanımdan sonra kart çıkar; "Devam et" ve "Biraz dinleneyim" akışı', async ({ page }) => {
    await page.clock.install();
    await page.goto('/yolculugum');
    await expect(page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true })).toBeVisible();

    await useCampusFor(page, 14);
    await expect(card(page)).toHaveCount(0);
    await useCampusFor(page, 2);
    await expect(card(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Devam et', exact: true })).toBeFocused();
    await expect(card(page)).toContainText('Gözlerini ekrandan ayırıp etrafına bakabilirsin, bir yudum su içebilirsin.');
    for (const name of ['Devam et', 'Biraz dinleneyim']) {
      const box = await card(page).getByRole('button', { name }).boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(48);
      expect(box!.width).toBeGreaterThanOrEqual(48);
    }

    // "Devam et": kart kapanır, sayaç sıfırlanır, 15 dakika sonra yeniden çıkar.
    await card(page).getByRole('button', { name: 'Devam et' }).click();
    await expect(card(page)).toHaveCount(0);
    await useCampusFor(page, 14);
    await expect(card(page)).toHaveCount(0);
    await useCampusFor(page, 2);
    await expect(card(page)).toBeVisible();

    // Esc "Devam et" gibi çalışır.
    await page.keyboard.press('Escape');
    await expect(card(page)).toHaveCount(0);
    await useCampusFor(page, 16);
    await expect(card(page)).toBeVisible();

    // "Biraz dinleneyim": süre veya ilerleme göstermeyen sakin ekran.
    await card(page).getByRole('button', { name: 'Biraz dinleneyim' }).click();
    await expect(rest(page)).toBeVisible();
    await expect(rest(page)).toHaveText('Hazır olunca devam edebilirsin.Hazırım');
    await expect(page.getByRole('progressbar')).toHaveCount(0);
    await page.clock.runFor(30 * MINUTE);
    await expect(rest(page)).toBeVisible();
    await rest(page).getByRole('button', { name: 'Hazırım' }).click();
    await expect(rest(page)).toHaveCount(0);
    await useCampusFor(page, 14);
    await expect(card(page)).toHaveCount(0);
  });

  test('etkileşimsiz geçen süre sayılmaz', async ({ page }) => {
    await page.clock.install();
    await page.goto('/yolculugum');
    await expect(page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true })).toBeVisible();
    await page.clock.runFor(30 * MINUTE);
    await expect(card(page)).toHaveCount(0);
  });

  test('panelden kapatılır; ayar yeniden yüklemede kalır ve kart çıkmaz', async ({ page }) => {
    await page.clock.install();
    await page.goto('/yolculugum');
    await page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true }).click();
    const toggle = page.getByRole('switch', { name: /Mola önerisi/ });
    await expect(toggle).toBeChecked();
    await page.getByText('Mola önerisi', { exact: true }).click();
    await expect(toggle).not.toBeChecked();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('dek_campus_v1_state') ?? '{}').accessibility);
    expect(saved).toMatchObject({ breakReminder: false });
    await page.keyboard.press('Escape');

    await useCampusFor(page, 20);
    await expect(card(page)).toHaveCount(0);

    await page.reload();
    await page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true }).click();
    await expect(page.getByRole('switch', { name: /Mola önerisi/ })).not.toBeChecked();
    await page.keyboard.press('Escape');
    await useCampusFor(page, 20);
    await expect(card(page)).toHaveCount(0);

    // Kullanım süresi hiçbir yerde saklanmaz: yalnızca ayar vardır.
    const dump = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(dump).not.toMatch(/elapsed|activeMs|accumulated|usage/i);
  });

  test('sınıf panosu açıkken kart ertelenir, kapanınca birkaç saniye sonra çıkar', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await enterEnglishClassroom(page);
    await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.gradeBoard));
    await expect(page.getByText(/Sınıfını Seç \/ Değiştir/i)).toBeVisible({ timeout: 8000 });
    await page.getByRole('button', { name: 'Etkileşimi Başlat [E]', exact: true }).click();
    const board = page.getByRole('dialog').first();
    await expect(board).toBeVisible();

    // Pano açıkken oyun duraklar; saat ilerlese de kart çıkmaz.
    await useCampusFor(page, 20);
    await expect(card(page)).toHaveCount(0);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog').first()).toHaveCount(0);
    await useCampusFor(page, 1);
    await expect(card(page)).toBeVisible();
    // Kart açıkken oyun duraklatılmıştır.
    const paused = await page.evaluate(() =>
      (window as unknown as { __WALKABLE_ENGINE__: { getIsPaused: () => boolean } }).__WALKABLE_ENGINE__.getIsPaused());
    expect(paused).toBe(true);
    await card(page).getByRole('button', { name: 'Devam et' }).click();
    await expect.poll(() => page.evaluate(() =>
      (window as unknown as { __WALKABLE_ENGINE__: { getIsPaused: () => boolean } }).__WALKABLE_ENGINE__.getIsPaused())).toBe(false);
  });
});

test.describe('Mola önerisi (412×915 telefon)', () => {
  test.use({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });

  test('kart ekranı kapatmayacak kadar kompakt; dinlenme ekranı tam ekran', async ({ page }) => {
    await page.clock.install();
    await page.goto('/yolculugum');
    await expect(page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true })).toBeVisible();
    for (let i = 0; i < 16; i += 1) {
      await page.dispatchEvent('body', 'pointerdown');
      await page.clock.runFor(MINUTE);
    }
    await expect(card(page)).toBeVisible();
    const box = await card(page).boundingBox();
    expect(box!.height).toBeLessThanOrEqual(915 * 0.4);
    expect(box!.width).toBeLessThanOrEqual(412);
    await card(page).getByRole('button', { name: 'Biraz dinleneyim' }).click();
    const full = await rest(page).boundingBox();
    expect(full!.width).toBeGreaterThanOrEqual(411);
    expect(full!.height).toBeGreaterThanOrEqual(914);
  });
});
