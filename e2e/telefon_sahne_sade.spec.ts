import { expect, test, type Locator, type Page } from '@playwright/test';
import { COURTYARD_DOORS, HALL_DOORS, OBSERVATORY_POINTS } from '../src/data/interactionPoints';
import { LIFT_ROOMS } from '../src/data/liftRooms';
import { MOSQUE_STOP_POINTS } from '../src/data/mosque';
import { TUZ_GOLU_TOUR } from '../src/data/virtualTours';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition } from './walkableEntry';

const scene = (page: Page, id: string) => page.locator(`[data-scene="${id}"]`);
const table = LIFT_ROOMS.production_travel.tables.find((item) => item.travel?.mode === 'yap')!;

async function press(page: Page, position: { x: number; y: number }) {
  await setWalkablePosition(page, position);
  await page.waitForTimeout(900);
  await page.keyboard.press('e');
}
async function courtyard(page: Page, door: keyof typeof COURTYARD_DOORS, id: string) {
  await page.goto('/');
  await finishWalkableEntry(page);
  // Kapıdan telefondaki yuvarlak düğmeyle girilir (E tuşu yük altında erken basılabiliyor).
  await setWalkablePosition(page, COURTYARD_DOORS[door].approach);
  await expect(page.getByTestId('phone-action')).toBeEnabled({ timeout: 15000 });
  await page.waitForTimeout(500);
  await page.getByTestId('phone-action').tap();
  await expect(scene(page, id)).toBeVisible({ timeout: 20000 });
}
/** Öğenin ortasına dokunulduğunda gerçekten kendisi mi alıyor? */
const uncovered = (locator: Locator) => locator.evaluate((element) => {
  const box = element.getBoundingClientRect();
  return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
});
async function box48(locator: Locator) {
  const box = (await locator.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(48);
  expect(box.height).toBeGreaterThanOrEqual(48);
  return box;
}

for (const size of [{ width: 844, height: 390 }, { width: 412, height: 915 }]) {
  test.describe(`telefon ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test('cami avlusu: sahnede düğme yok; bilgi pencereleri Menü’den açılır; sayaç tek satır', async ({ page }) => {
      await courtyard(page, 'mosque', 'cami_avlusu');
      for (const name of ['Cami haritası', 'Sınıf öğretmeni için notlar']) {
        await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
      }
      await expect(page.getByText('Değer alanları', { exact: true })).toHaveCount(0);

      const menu = page.getByRole('button', { name: 'Menü', exact: true });
      for (const name of ['Değer alanları', 'Cami haritası', 'Sınıf öğretmeni için notlar']) {
        await menu.tap();
        await page.getByTestId('phone-menu').getByRole('button', { name, exact: true }).tap();
        const dialog = page.getByRole('dialog', { name });
        await expect(dialog).toBeVisible();
        const close = dialog.getByRole('button', { name: 'Kapat', exact: true });
        await close.scrollIntoViewIfNeeded();
        await close.tap();
        await expect(dialog).toHaveCount(0);
        await expect(menu).toBeFocused();
      }

      await setWalkablePosition(page, MOSQUE_STOP_POINTS.find((stop) => stop.id === 'cami-durak-2')!.approach);
      const counter = page.locator('aside').filter({ hasText: 'boşa damlayan damlalar' });
      await expect(counter).toBeVisible({ timeout: 10000 });
      const box = (await counter.boundingBox())!;
      expect(box.height).toBeLessThanOrEqual(40);
      expect(box.x + box.width).toBeGreaterThanOrEqual(size.width - 14);
      expect(box.y).toBeGreaterThanOrEqual(60); // Ses düğmesinin altında
    });

    test('Tuz Gölü: tek satır üst çubuk, ikon düğmeler, küçük görev çipi, açık bilgi noktası', async ({ page }) => {
      test.setTimeout(90_000);
      await courtyard(page, 'library', 'production_center');
      await press(page, ringStandPoint(HALL_DOORS.production_travel));
      await expect(scene(page, 'production_travel')).toBeVisible({ timeout: 20000 });
      await press(page, table.lift.approach);
      await page.keyboard.press('ArrowUp');
      await page.waitForTimeout(2500);
      await page.keyboard.press('e');
      await page.getByRole('button', { name: /Tuz Gölü.*Başla/ }).tap({ timeout: 15000 });
      await expect(page.getByText('Yükleniyor…')).toHaveCount(0, { timeout: 20000 });

      const bar = page.getByTestId('tour-phone-bar');
      expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(72);
      await expect(bar.getByText('Durak 1/6', { exact: false })).toBeVisible();
      for (const name of ['Cihazı hareket ettirerek bak', 'Masadan Çık']) {
        await box48(bar.getByRole('button', { name, exact: true }));
      }
      await expect(page.getByRole('button', { name: /Tam ekran/ })).toHaveCount(0);
      const chip = page.getByRole('button', { name: 'Gözlem görevi' });
      expect((await box48(chip)).width).toBeLessThan(160);

      for (let n = 1; n <= TUZ_GOLU_TOUR.stops.length; n += 1) {
        await expect(bar).toContainText(`Durak ${n}/6`);
        await page.waitForTimeout(800);
        for (const info of await page.locator('.tour-info:visible').all()) {
          const box = (await info.boundingBox())!;
          const onScreen = box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height;
          if (onScreen) expect(await uncovered(info), `Durak ${n} bilgi noktası örtülü`).toBe(true);
        }
        if (n === TUZ_GOLU_TOUR.stops.length) break;
        await page.getByRole('button', { name: `Durak ${n + 1}: ${TUZ_GOLU_TOUR.stops[n].title} durağına git` }).dispatchEvent('click');
      }
      await bar.getByRole('button', { name: 'Masadan Çık' }).tap();
      await expect(bar).toHaveCount(0);
    });

    test('Yıldız Ressamı: ≤48 px tek satır çerçeve, iframe kalanı kaplar, tam ekran yok', async ({ page }) => {
      await courtyard(page, 'observatory', 'observatory_classroom');
      await press(page, ringStandPoint(OBSERVATORY_POINTS.starsConstellations));
      const overlay = page.getByTestId('sky-painter-overlay');
      await expect(overlay).toBeVisible({ timeout: 20000 });
      const close = page.getByTestId('sky-painter-close-btn');
      const button = await box48(close);
      const title = overlay.getByText('Gökyüzünün Ressamı', { exact: true });
      await expect(title).toBeVisible();
      const titleBox = (await title.boundingBox())!;
      expect(titleBox.y + titleBox.height).toBeLessThanOrEqual(button.y + button.height);
      const frame = (await overlay.locator('iframe').boundingBox())!;
      expect(frame.y).toBeLessThanOrEqual(48);
      expect(frame.y + frame.height).toBeGreaterThanOrEqual(size.height - 1);
      expect(frame.width).toBe(size.width);
      await expect(overlay.getByRole('button', { name: /Tam ekran/ })).toHaveCount(0);
      await close.tap();
      await expect(overlay).toHaveCount(0);
    });
  });
}
