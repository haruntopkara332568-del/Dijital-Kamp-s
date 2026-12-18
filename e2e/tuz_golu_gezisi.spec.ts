import { expect, test, type Locator, type Page } from '@playwright/test';
import { COURTYARD_DOORS, HALL_DOORS } from '../src/data/interactionPoints';
import { LIFT_ROOMS } from '../src/data/liftRooms';
import { TUZ_GOLU_TOUR } from '../src/data/virtualTours';
import { recordedVoiceSrc } from '../src/data/recordedVoices';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import { finishWalkableEntry, INTERACT_BUTTON, ringStandPoint, setWalkablePosition } from './walkableEntry';

const table = LIFT_ROOMS.production_travel.tables.find((item) => item.travel?.mode === 'yap')!;

async function openTravelTable(page: Page) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.library.approach);
  await page.getByRole('button', { name: INTERACT_BUTTON }).click();
  await expect(page.locator('[data-scene="production_center"]')).toBeVisible({ timeout: 12000 });
  await setWalkablePosition(page, ringStandPoint(HALL_DOORS.production_travel));
  await page.getByRole('button', { name: /^Gir( \[E\])?$/ }).click();
  await expect(page.locator('[data-scene="production_travel"]')).toBeVisible({ timeout: 10000 });
  await setWalkablePosition(page, table.lift.approach);
  await page.keyboard.press('e');
  const lift = page.getByRole('group', { name: `${table.name}: asansörlü koltuk kontrolleri` });
  await expect(lift).toBeVisible();
  await page.keyboard.press('ArrowUp');
  await expect(lift.getByRole('button', { name: table.name, exact: true })).toBeVisible();
  await page.keyboard.press('e');
  await expect(page.getByRole('heading', { name: 'Sanal Geziler' })).toBeVisible({ timeout: 12000 });
}

const stopLine = (page: Page, n: number) =>
  page.getByText(`Durak ${n} / 6 — ${TUZ_GOLU_TOUR.stops[n - 1].title}`, { exact: true });

/**
 * Pannellum, bakışın 90°'den fazla arkasında kalan sıcak noktaları gizler (erişilebilirlik
 * ağacından da çıkar). Öğrenci gibi ok tuşuyla dönülür; dönüş yönü yaklaşık bakış yönünden seçilir.
 */
async function turnUntilVisible(page: Page, target: Locator, yaw: number, view: { yaw: number }) {
  const delta = ((yaw - view.yaw + 540) % 360) - 180;
  view.yaw = yaw;
  if (await target.isVisible()) return;
  const key = delta >= 0 ? 'ArrowRight' : 'ArrowLeft';
  await page.getByRole('application', { name: /360° görüntü/ }).focus();
  await page.keyboard.down(key);
  // Görüntü kartı olmayan makinede 360° görüntü yavaş döner.
  await expect(target).toBeVisible({ timeout: 45000 });
  await page.keyboard.up(key);
}

async function waitLoaded(page: Page) {
  await expect(page.getByText('Yükleniyor…')).toHaveCount(0, { timeout: 15000 });
}

/** Kayıtlı sesleri taklit eder: çalınan dosyalar `window.played` içine yazılır. */
function fakeAudioScript(endsAfterMs: number | null) {
  return `(() => {
    const played = [];
    window.played = played;
    class FakeAudio {
      constructor(src) { this.src = src; this.onended = null; this.onerror = null; }
      play() {
        played.push(new URL(this.src, location.href).pathname);
        ${endsAfterMs === null ? '' : `setTimeout(() => this.onended && this.onended(new Event('ended')), ${endsAfterMs});`}
        return Promise.resolve();
      }
      pause() {}
    }
    Object.defineProperty(window, 'Audio', { configurable: true, value: FakeAudio });
  })();`;
}

test.describe('Tuz Gölü sanal gezisi', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test('masadan açılır, klavyeyle baştan sona tamamlanır, kaldığı yerden sürer ve masanın önüne döner', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Klavye akışıdır; telefondaki gezi telefon_sahne_sade.spec.ts içinde denetlenir.');
    test.setTimeout(300_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(fakeAudioScript(10));
    await page.addInitScript(() => {
      // Sesli dinle: konuşma motoru taklit edilir, okunan metin kaydedilir.
      const spoken: string[] = [];
      (window as unknown as { spoken: string[] }).spoken = spoken;
      // Tarayıcının gerçek SpeechSynthesisUtterance'ı sahte ses nesnesini kabul etmez;
      // yerine düz bir sınıf konur ve tr-TR bir ses sunulur.
      class FakeUtterance {
        text: string; lang = ''; rate = 1; voice: unknown = null;
        onend: ((event: Event) => void) | null = null;
        onerror: ((event: Event) => void) | null = null;
        constructor(text: string) { this.text = text; }
      }
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
      const turkish = { name: 'Test Türkçe', lang: 'tr-TR', default: true, localService: true, voiceURI: 'test-tr' };
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speaking: false, pending: false,
          getVoices: () => [turkish],
          speak: (utterance: SpeechSynthesisUtterance) => {
            spoken.push(utterance.text);
            setTimeout(() => utterance.onend?.(new Event('end') as SpeechSynthesisEvent), 10);
          },
          cancel: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        },
      });
    });

    await openTravelTable(page);
    await expect(page.getByText('6 durak', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Tuz Gölü Sanal Gezisi: Başla' }).focus();
    await page.keyboard.press('Enter');
    await expect(stopLine(page, 1)).toBeVisible();
    await waitLoaded(page);
    // Gerçek fotoğraf yüklüdür: yer tutucu notu görünmez.
    await expect(page.getByText('Bu durağın fotoğrafı yakında eklenecek')).toHaveCount(0);

    for (let n = 1; n <= 6; n++) {
      const stop = TUZ_GOLU_TOUR.stops[n - 1];
      await expect(stopLine(page, n)).toBeVisible();
      await waitLoaded(page);
      const view = { yaw: 0 };
      // Her bilgi kartı açılır, sesli dinlenir ve Esc ile kapanır.
      for (const info of stop.infos) {
        const point = page.getByRole('button', { name: 'Bilgi: ' + info.title, exact: true });
        await turnUntilVisible(page, point, info.yaw, view);
        await point.focus();
        await page.keyboard.press('Enter');
        const dialog = page.getByRole('dialog', { name: info.title });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByText(info.text, { exact: true })).toBeVisible();
        await page.keyboard.press('Enter'); // odak "Sesli dinle"de
        // Bilgi kartının her cümlesinin kaydı vardır: önce başlığın kaydı çalar.
        await expect.poll(() => page.evaluate(() => (window as unknown as { played: string[] }).played))
          .toContain(recordedVoiceSrc(info.title + '.'));
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
      }
      await page.getByRole('button', { name: 'Düşündüm' }).focus();
      await page.keyboard.press('Enter');
      if (n < 6) {
        await expect(page.getByText('Düşündün, harika!')).toBeVisible();
        const forward = page.getByRole('button', { name: `Durak ${n + 1}: ${TUZ_GOLU_TOUR.stops[n].title} durağına git` });
        await turnUntilVisible(page, forward, 0, view);
        await forward.focus();
        await page.keyboard.press('Enter');
      }
    }

    await expect(page.getByRole('heading', { name: 'Geziyi Tamamladın!' })).toBeVisible();
    await expect(page.getByText(/rozet/i)).toHaveCount(0);
    for (const stop of TUZ_GOLU_TOUR.stops) await expect(page.getByText(stop.learned)).toBeVisible();

    // Geri ok: Baştan başlayıp ileri ve geri gidilir.
    await page.getByRole('button', { name: 'Baştan Başla' }).click();
    await expect(stopLine(page, 1)).toBeVisible();
    await waitLoaded(page);
    await page.getByRole('button', { name: /Durak 2: .* durağına git/ }).click();
    await expect(stopLine(page, 2)).toBeVisible();
    await waitLoaded(page);
    // Geri ok arkada (180°): klavyeyle dönülerek bulunur.
    const back = page.getByRole('button', { name: /Durak 1: .* durağına git/ });
    await page.getByRole('application', { name: /360° görüntü/ }).focus();
    await page.keyboard.down('ArrowRight');
    await expect(back).toBeVisible({ timeout: 15000 });
    await page.keyboard.up('ArrowRight');
    await back.focus();
    await page.keyboard.press('Enter');
    await expect(stopLine(page, 1)).toBeVisible();
    await waitLoaded(page);
    // İlerleme noktası: ziyaret edilen Durak 2'ye dönülür.
    await page.getByRole('list', { name: 'Duraklar' }).getByRole('button', { name: 'Durak 2: Beyaz Tuz Düzlüğü', exact: true }).click();
    await expect(stopLine(page, 2)).toBeVisible();

    // Masadan Çık → kulüpte Gezi Yap masasının önü.
    await page.getByRole('button', { name: 'Masadan Çık' }).click();
    await expect(page.locator('[data-scene="production_travel"]')).toBeVisible({ timeout: 12000 });
    const player = await page.evaluate(() => {
      const { player } = (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine }).__WALKABLE_ENGINE__;
      return { x: player.x, y: player.y };
    });
    expect(Math.hypot(player.x - table.lift.dismount.x, player.y - table.lift.dismount.y)).toBeLessThan(4);

    // Yeniden girişte "Kaldığın yerden devam et".
    await setWalkablePosition(page, table.lift.approach);
    await expect(page.getByText(`${table.name}: koltuğa oturmak için E`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Koltuğa otur [E]', exact: true }).click();
    const lift = page.getByRole('group', { name: `${table.name}: asansörlü koltuk kontrolleri` });
    await lift.getByRole('button', { name: 'Yukarı', exact: true }).click();
    await lift.getByRole('button', { name: table.name, exact: true }).click();
    await expect(page.getByText(/rozet/i)).toHaveCount(0);
    await page.getByRole('button', { name: 'Tuz Gölü Sanal Gezisi: Başla' }).click();
    await page.getByRole('button', { name: 'Kaldığın yerden devam et' }).click();
    await expect(stopLine(page, 2)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Türkçe ses yoksa kayıtlı ses çalar; fotoğraf yoksa yer tutucu görünür', async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    // Kayıt bitmez: çalarken görünen kaynak notu denetlenir.
    await page.addInitScript(fakeAudioScript(null));
    await page.addInitScript(() => {
      const spoken: string[] = [];
      (window as unknown as { spoken: string[] }).spoken = spoken;
      // Yalnızca İngilizce ses var (akıllı tahtalardaki gibi).
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speaking: false, pending: false,
          getVoices: () => [{ name: 'Test English', lang: 'en-US', default: true, localService: true, voiceURI: 'test-en' }],
          speak: (utterance: SpeechSynthesisUtterance) => spoken.push(utterance.text),
          cancel: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        },
      });
    });
    await page.route('**/gezi/tuz-golu/durak-1*.jpg', (route) => route.fulfill({ status: 404, body: '' }));

    await openTravelTable(page);
    await page.getByRole('button', { name: 'Tuz Gölü Sanal Gezisi: Başla' }).click();
    await expect(stopLine(page, 1)).toBeVisible();
    await waitLoaded(page);
    await expect(page.getByText('Bu durağın fotoğrafı yakında eklenecek')).toBeVisible();

    const info = TUZ_GOLU_TOUR.stops[0].infos[0];
    // Bilgi noktası nabız animasyonuyla hareket ettiği için tıklama yerine odak + Enter.
    await page.getByRole('button', { name: 'Bilgi: ' + info.title, exact: true }).focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: info.title });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Bu cihazda Türkçe sesli okuma desteklenmiyor.')).toHaveCount(0);
    const speak = dialog.getByRole('button', { name: 'Sesli dinle' });
    await expect(speak).not.toHaveAttribute('aria-disabled', 'true');
    await speak.click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { played: string[] }).played))
      .toEqual([recordedVoiceSrc(info.title + '.')]);
    await expect(dialog.getByText('Ses: elevenlabs.io')).toBeVisible();
    // İngilizce sesle yanlış telaffuzlu okuma yapılmaz.
    expect(await page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)).toEqual([]);
    await dialog.getByRole('button', { name: 'Kapat' }).click();
    await expect(dialog).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
