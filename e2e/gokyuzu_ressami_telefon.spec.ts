import { expect, test, type FrameLocator, type Locator } from '@playwright/test';
import { openSkyPainter, STOPS } from './ressamHelpers';

const PANELS = ['.ust-bar', '#sol-firca-panel', '#aktif-gorev-kutusu', '#sag-bilgi-panel', '#alt-zaman-bar'];

/** Panellerin ve 3D sahnenin iframe içindeki kutuları. */
const layout = (frame: FrameLocator) => frame.locator('#uygulama').evaluate((root, panels) => {
  const rect = (selector: string) => {
    const { left, top, right, bottom } = root.querySelector(selector)!.getBoundingClientRect();
    return { name: selector, left, top, right, bottom };
  };
  return { width: innerWidth, height: innerHeight, panels: panels.map(rect), scene: rect('#sahne-alani') };
}, PANELS);

type Box = Awaited<ReturnType<typeof layout>>['scene'];
const overlap = (a: Box, b: Box) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/** Ortasına dokunulduğunda dokunuşu öğenin kendisi alır. */
const uncovered = (locator: Locator) => locator.evaluate((element) => {
  const box = element.getBoundingClientRect();
  return element.contains(element.ownerDocument.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
});

async function expectClean(frame: FrameLocator, stop: string) {
  const { width, height, panels, scene } = await layout(frame);
  for (const [i, a] of panels.entries()) {
    expect(a.left >= 0 && a.top >= 0 && a.right <= width + 0.5 && a.bottom <= height + 0.5, `${stop} ${a.name} ekran içinde`).toBe(true);
    for (const b of panels.slice(i + 1)) expect(overlap(a, b), `${stop}: ${a.name} ∩ ${b.name}`).toBeLessThan(1);
    expect(overlap(a, scene), `${stop}: ${a.name} sahneyi örtmez`).toBeLessThan(1);
  }
  const share = ((scene.right - scene.left) * (scene.bottom - scene.top)) / (width * height);
  expect(share, `${stop}: sahne oranı`).toBeGreaterThanOrEqual(0.5);
  const sheet = panels[3];
  expect((sheet.bottom - sheet.top) / height, `${stop}: bilgi kartı`).toBeLessThanOrEqual(0.28);

  const targets = [frame.locator('#btn-dinle'), frame.locator('#derinlik-kaydirici'),
    frame.locator('#btn-dunyaya-don'), frame.locator('#btn-isik-postacisi')];
  if (stop === 'isik') targets.push(frame.locator('#btn-zarf-firlat'));
  if (stop === 'sicaklik') targets.push(frame.locator('.termo-surukle-tutamac'), frame.locator('[data-lab-yildiz="rigel"]'));
  for (const target of targets) {
    await expect(target).toBeVisible();
    const box = (await target.boundingBox())!;
    expect(box.width, `${stop}: ${target} genişlik`).toBeGreaterThanOrEqual(48);
    expect(box.height, `${stop}: ${target} yükseklik`).toBeGreaterThanOrEqual(48);
    expect(await uncovered(target), `${stop}: ${target} örtülü değil`).toBe(true);
  }
  // Kaydırılan şeritlerdeki düğmeler dahil her görünür düğme en az 48 px.
  const small = await frame.locator('#uygulama').evaluate((root) =>
    [...root.querySelectorAll('button')].filter((button) => button.offsetParent !== null)
      .filter((button) => button.getBoundingClientRect().width < 47.5 || button.getBoundingClientRect().height < 47.5)
      .map((button) => button.textContent!.trim()));
  expect(small, `${stop}: 48 px altı düğme`).toEqual([]);
}

for (const size of [{ width: 412, height: 915 }, { width: 844, height: 390 }]) {
  test.describe(`Gökyüzünün Ressamı telefon ${size.width}×${size.height}`, () => {
    test.use({ viewport: size, hasTouch: true, isMobile: true });

    test('4 durakta paneller çakışmaz; Dinle ve kaydırıcı görünür, dokunulabilir ve çalışır', async ({ page }) => {
      test.setTimeout(90_000);
      const frame = await openSkyPainter(page);
      for (const [i, stop] of STOPS.entries()) {
        await frame.locator('#durak-cubugu button').nth(i).tap();
        await expect(frame.locator('#durak-cubugu button').nth(i)).toHaveAttribute('aria-current', 'step');
        await expectClean(frame, stop);
        await frame.locator('#btn-dinle').tap();
      }

      const slider = frame.locator('#derinlik-kaydirici');
      const track = (await slider.boundingBox())!;
      // Dokunmatik sürükleme (tek dokunuş, telefon.css olmadan da kaydırıcı değerini değiştirmiyor).
      const cdp = await page.context().newCDPSession(page);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x?: number) => cdp.send('Input.dispatchTouchEvent', {
        type, touchPoints: x === undefined ? [] : [{ x, y: track.y + track.height / 2 }],
      });
      await touch('touchStart', track.x + 8);
      for (let i = 1; i <= 8; i += 1) await touch('touchMove', track.x + 8 + (track.width * 0.8 * i) / 8);
      await touch('touchEnd');
      await expect.poll(() => slider.inputValue().then(Number)).toBeGreaterThan(50);

      // Küçültülen çizim yüzeyinde yıldıza dokunma koordinatları doğru kalır.
      await frame.locator('#durak-cubugu button').nth(1).tap();
      const measured = frame.locator('#durak2-sayac strong');
      await expect(measured).toHaveText('0 / 3');
      const label = frame.locator('.yildiz-etiket', { hasText: 'Güneş' });
      await expect(async () => {
        const box = (await label.boundingBox())!;
        await page.touchscreen.tap(box.x + box.width / 2, box.y - 22);
        await expect(measured).toHaveText('1 / 3', { timeout: 1000 });
      }).toPass({ timeout: 15000 });

      await frame.locator('#btn-yardim').tap();
      await expect(frame.locator('#modal-katmani')).toBeVisible();
      await frame.locator('#modal-kapat').tap();
      await expect(frame.locator('#modal-katmani')).toBeHidden();
    });
  });
}

for (const size of [{ width: 1024, height: 700 }, { width: 1366, height: 768 }]) {
  test(`Gökyüzünün Ressamı masaüstü ${size.width}×${size.height}: telefon.css yerleşimi değiştirmez`, async ({ page }) => {
    await page.setViewportSize(size);
    const measure = async () => {
      await page.goto('/gokyuzunun-ressami/index.html');
      await expect(page.locator('#durak-cubugu button')).toHaveCount(4);
      await page.waitForTimeout(500);
      return page.evaluate(() => [...document.querySelectorAll('#uygulama *:not(.yildiz-etiket)')]
        .filter((element) => !element.closest('.etiket-katmani'))
        .map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return [x, y, width, height, style.display, style.fontSize, style.padding].join();
        }));
    };
    const withSheet = await measure();
    await page.route('**/telefon.css', (route) => route.fulfill({ contentType: 'text/css', body: '' }));
    expect(await measure()).toEqual(withSheet);
  });
}
