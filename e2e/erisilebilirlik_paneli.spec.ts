import { expect, test, type Page } from '@playwright/test';
import { finishWalkableEntry, INTERACT_BUTTON, setWalkablePosition } from './walkableEntry';
import { COURTYARD_DOORS } from '../src/data/interactionPoints';

const panel = (page: Page) => page.getByRole('dialog', { name: 'Yardım' });
const button = (page: Page) => page.getByRole('button', { name: 'Yardım ve erişilebilirlik ayarları', exact: true });

async function openWithKeyboard(page: Page) {
  await button(page).focus();
  await page.keyboard.press('Enter');
  await expect(panel(page)).toBeVisible();
}

test.describe('Erişilebilirlik paneli (1366×768)', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('klavyeyle açılır, odak panele girer, Esc kapatır ve odak düğmeye döner', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    const box = await button(page).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(48);
    expect(box!.height).toBeGreaterThanOrEqual(48);
    await expect(button(page)).toHaveAttribute('aria-expanded', 'false');

    await openWithKeyboard(page);
    await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
    expect(await panel(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
    // Tanı adı kullanılmaz.
    await expect(panel(page)).not.toContainText(/DEHB|otizm|disleksi/i);

    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);
    await expect(button(page)).toBeFocused();
    await expect(button(page)).toHaveAttribute('aria-expanded', 'false');

    // Boşluk ile de açılır; "Kapat" düğmesi kapatır.
    await page.keyboard.press(' ');
    await expect(panel(page)).toBeVisible();
    await panel(page).getByRole('button', { name: 'Kapat' }).click();
    await expect(panel(page)).toHaveCount(0);
    await expect(button(page)).toBeFocused();
  });

  test('"Yardım" düğmesi yazı gösterir; öğretmen bağlantısı /ogretmen adresini yeni sekmede açar, oyun yerinde kalır', async ({ page, context }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await expect(button(page)).toContainText('Yardım');
    await button(page).click();
    const link = panel(page).getByRole('link', { name: /Öğretmenler ve Veliler İçin Kılavuz/ });
    await expect(link).toContainText('(yeni sekmede açılır)');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
    const linkBox = await link.boundingBox();
    expect(linkBox!.height).toBeGreaterThanOrEqual(48);

    const [popup] = await Promise.all([context.waitForEvent('page'), link.click()]);
    await popup.waitForLoadState();
    expect(new URL(popup.url()).pathname).toBe('/ogretmen');
    await expect(popup.getByRole('heading', { level: 1, name: 'Öğretmenler ve Veliler İçin Kılavuz' })).toBeVisible();
    // Oyun sekmesi yerinde: konum ve açık panel korunur.
    await expect(page.getByTestId('walkable-canvas')).toBeVisible();
    await expect(panel(page)).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/');
    await popup.close();
  });

  test('büyük yazı uygulanır ve yeniden yüklemede kalır', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await openWithKeyboard(page);
    const intro = panel(page).getByText('Kampüsü sana en rahat gelen biçimde ayarla.');
    const before = await intro.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));

    // Odak işaretli "Normal" seçeneğinde; ok tuşları radyo grubunda gezinir.
    await expect(panel(page).getByRole('radio', { name: 'Normal' }).first()).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await expect(panel(page).getByRole('radio', { name: 'Çok büyük' })).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-text-size', 'xlarge');
    const after = await intro.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(after / before).toBeGreaterThan(1.25);

    await page.reload();
    await finishWalkableEntry(page);
    await expect(page.locator('html')).toHaveAttribute('data-text-size', 'xlarge');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('dek_campus_v1_state') ?? '{}').accessibility);
    expect(saved).toMatchObject({ textSize: 'xlarge' });
  });

  test('sakin mod hareketi durdurur, canvas motoru da bunu görür ve ayar kalır', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    const engineCalm = () => page.evaluate(() =>
      (window as unknown as { __WALKABLE_ENGINE__: { reducedMotion?: { matches: boolean } } }).__WALKABLE_ENGINE__.reducedMotion?.matches);
    expect(await engineCalm()).toBe(false);

    await openWithKeyboard(page);
    const calm = panel(page).getByRole('switch', { name: /Sakin mod/ });
    await calm.focus();
    await page.keyboard.press(' ');
    await expect(calm).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-calm', 'true');
    expect(await engineCalm()).toBe(true);
    const duration = await panel(page).evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(duration).toMatch(/^(0s|1e-05s|0\.00001s)/);

    await page.reload();
    await finishWalkableEntry(page);
    await expect(page.locator('html')).toHaveAttribute('data-calm', 'true');
    expect(await engineCalm()).toBe(true);
  });

  test('Enter halka içinde etkileşimi başlatır; odak düğmedeyken başlatmaz', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    await setWalkablePosition(page, COURTYARD_DOORS.english.approach);
    await expect(page.getByRole('button', { name: INTERACT_BUTTON })).toBeVisible();

    // Odak düğmedeyken Enter düğmenin kendi işini yapar (panel açılır), sahne değişmez.
    await button(page).focus();
    await page.keyboard.press('Enter');
    await expect(panel(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-scene="classroom"]')).toHaveCount(0);

    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    // Avlu görselleri yüklenirken motor duraklatılmış olabilir; hazır olunca dene.
    await expect.poll(() => page.evaluate(() =>
      (window as unknown as { __WALKABLE_ENGINE__: { getIsPaused: () => boolean } }).__WALKABLE_ENGINE__.getIsPaused())).toBe(false);
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 12000 });
  });
});

test.describe('Erişilebilirlik paneli (412×915 telefon)', () => {
  test.use({ viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });

  test('alt sayfa olarak açılır, ekranı kapatmaz; yön tuşları anahtarı aynı ayarı yönetir', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    // Telefonda "Yardım", "Menü" içindedir.
    await page.getByRole('button', { name: 'Menü', exact: true }).click();
    await page.getByTestId('phone-menu').getByRole('button', { name: 'Yardım', exact: true }).click();
    const box = await panel(page).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(411);
    expect(box!.height).toBeLessThanOrEqual(915 * 0.6 + 1);
    expect(box!.y + box!.height).toBeGreaterThanOrEqual(914);

    // Öğretmen bağlantısı kaydırmadan, panelin görünen alanında ve ayarlardan önce durur.
    const teacher = panel(page).getByRole('link', { name: /Öğretmenler ve Veliler İçin Kılavuz/ });
    const linkBox = (await teacher.boundingBox())!;
    expect(linkBox.height).toBeGreaterThanOrEqual(48);
    expect(linkBox.y).toBeGreaterThanOrEqual(box!.y);
    expect(linkBox.y + linkBox.height).toBeLessThanOrEqual(box!.y + box!.height);
    expect(await panel(page).evaluate((el) => el.scrollTop)).toBe(0);
    const firstRadio = (await panel(page).getByRole('radio').first().boundingBox())!;
    expect(linkBox.y).toBeLessThan(firstRadio.y);

    const padSwitch = panel(page).getByRole('switch', { name: /Yön tuşları/ });
    await expect(padSwitch).not.toBeChecked();
    await panel(page).getByText('Yön tuşları', { exact: true }).click();
    await expect(padSwitch).toBeChecked();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Menü', exact: true }).click();
    await expect(page.getByTestId('phone-menu').getByRole('button', { name: 'Yön tuşları', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('group', { name: /Dokunmatik yön kontrolleri/i })).toBeVisible();
  });
});
