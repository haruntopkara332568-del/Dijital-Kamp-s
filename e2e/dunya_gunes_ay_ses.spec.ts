import { expect, test, type Page } from '@playwright/test';
import { DAY_NIGHT_LABELS, SUNLIGHT_HINTS } from '../src/data/earthSunMoonExperiments';
import { COURTYARD_DOORS, OBSERVATORY_POINTS } from '../src/data/interactionPoints';
import { MOON_PLACES, moonPlaceVoiceText } from '../src/data/moonExplorer';
import { recordedVoiceSrc } from '../src/data/recordedVoices';
import { CELESTIAL_INTRO_LINES } from '../src/data/solarSystemVoiceLines';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition } from './walkableEntry';

// earthExplorer.ts harita JSON'ı yüklediği için burada içe aktarılamaz; metin kayarsa kaydı bulunmaz ve test düşer.
const LAYERS = [
  ['Yer kabuğu', 'Dıştaki ince, katı kaya katmanı.'],
  ['Manto', 'En kalın katman. Büyük ölçüde katı, sıcak kayadan oluşur.'],
  ['Dış çekirdek', 'Sıvı metalden oluşur.'],
  ['İç çekirdek', 'Dünya’nın merkezindeki katı metal katmanı.'],
] as const;

/** Çalmaya gerçekten başlayan kayıtlar (dosya bulunamaz ya da açılamazsa listeye girmez). */
const played = (page: Page) => page.evaluate(() => (window as unknown as { started: string[] }).started);

async function expectPlayed(page: Page, text: string) {
  const src = recordedVoiceSrc(text);
  expect(src, `kaydı var: ${text}`).toBeDefined();
  await expect.poll(() => played(page), { message: text, timeout: 8000 }).toContain(src);
}

test('Dünya, Güneş ve Ay: Türkçe ses motoru yokken her sekme ve deney kayıttan konuşur', async ({ page }) => {
  test.setTimeout(150000);
  await page.addInitScript(() => {
    const started: string[] = [];
    (window as unknown as { started: string[] }).started = started;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      this.addEventListener('playing', () => started.push(new URL(this.src).pathname), { once: true });
      return play.call(this);
    };
    // Akıllı tahta (Pardus): cihazda hiç ses yok.
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [], speak: () => {}, cancel: () => {}, addEventListener: () => {}, removeEventListener: () => {} },
    });
  });
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.observatory.approach);
  await page.waitForTimeout(700);
  await page.keyboard.press('e');
  await expect(page.locator('[data-scene="observatory_classroom"]')).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(700);
  await setWalkablePosition(page, ringStandPoint(OBSERVATORY_POINTS.earthSunMoon));
  await page.waitForTimeout(700);
  await page.keyboard.press('e');
  const dialog = page.getByTestId('earth-sun-moon-modal');
  await expect(dialog).toBeVisible({ timeout: 20000 });

  // Sekmeler: açılınca tanıtım okunur.
  for (const id of ['sun', 'earth', 'moon'] as const) {
    await page.getByTestId(`celestial-tab-${id}`).click();
    await expectPlayed(page, CELESTIAL_INTRO_LINES[id]!);
  }
  await expect(dialog.getByText('Ses: elevenlabs.io')).toHaveCount(1);

  // Dünya'nın içi: seçilen katman okunur.
  await page.getByTestId('celestial-tab-earth').click();
  await dialog.getByRole('button', { name: 'Dünya’nın İçini Gör' }).click();
  for (const [name, description] of LAYERS) {
    await dialog.getByRole('button', { name, exact: true }).click();
    await expectPlayed(page, `${name}. ${description}`);
  }

  // Ay yüzeyi: açılan yer okunur.
  await page.getByTestId('celestial-tab-moon').click();
  for (const place of MOON_PLACES) {
    const button = dialog.getByRole('button', { name: place.name, exact: true });
    if (!(await button.isVisible())) continue; // modelin arka yüzünde kalmış olabilir
    await button.click();
    await expectPlayed(page, moonPlaceVoiceText(place));
  }

  // Deneyler: yönerge ve sonuç okunur.
  await page.getByTestId('workspace-tab-experiments').click();
  await expectPlayed(page, SUNLIGHT_HINTS.start);
  await dialog.getByRole('button', { name: /Gündüz ve Gece/ }).click();
  await expect.poll(async () => {
    const list = await played(page);
    return Object.values(DAY_NIGHT_LABELS).some((label) => list.includes(recordedVoiceSrc(label)!));
  }, { timeout: 8000 }).toBe(true);
});
