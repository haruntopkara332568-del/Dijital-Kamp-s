import { expect, test, type Page } from '@playwright/test';
import { COURTYARD_DOORS, HALL_DOORS } from '../src/data/interactionPoints';
import { LIFT_ROOMS } from '../src/data/liftRooms';
import { ROTA_AKSARAY_URL } from '../src/data/productionCenter';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition, zonePrompt, zoneButton, triggerZone, expectExit } from './walkableEntry';

async function enterRoom(page: Page, room: 'production_travel' | 'production_workshop') {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.library.approach);
  await expect(await zonePrompt(page, 'Keşif Merkezi’ne Gir', { exact: true })).toBeVisible();
  await triggerZone(page, { prompt: 'Keşif Merkezi’ne Gir' });
  await expect(page.locator('[data-scene="production_center"]')).toBeVisible({ timeout: 12000 });
  await expectExit(page, 'Avluya dön');
  await setWalkablePosition(page, ringStandPoint(HALL_DOORS[room]));
  // Masa adı kapıdan kapıya değiştiği için telefonda "…’ne Gir" ipucu aranır.
  await triggerZone(page, { prompt: /Gir$/, desktop: 'Gir [E]' });
  await expect(page.locator(`[data-scene="${room}"]`)).toBeVisible({ timeout: 10000 });
  await expectExit(page, 'Salona dön');
}

async function openTable(page: Page, room: 'production_travel' | 'production_workshop', openLabel: string) {
  await enterRoom(page, room);
  const table = LIFT_ROOMS[room].tables[0];
  await setWalkablePosition(page, table.lift.approach);
  await triggerZone(page, { prompt: `${table.name}: koltuğa oturmak için E`, desktop: 'Koltuğa otur [E]' });
  const lift = page.getByRole('group', { name: `${table.name}: asansörlü koltuk kontrolleri` });
  await lift.getByRole('button', { name: 'Yukarı', exact: true }).click();
  await lift.getByRole('button', { name: openLabel, exact: true }).click();
}

test('Ağ iki dış etkinliği engellerse boş ekran yerine hata ekranı çıkar', async ({ page }) => {
  await page.route('https://kesirler.haruntopkara.com/**', (route) => route.abort('connectionreset'));
  await openTable(page, 'production_workshop', 'Etkinliği Aç');
  await page.getByRole('button', { name: /^Kesirleri Kodluyorum/ }).click();
  const game = page.getByRole('dialog', { name: 'Kesirleri Kodluyorum' });
  await expect(game.getByRole('alert')).toContainText('Oyun yüklenemedi');
  await expect(game.getByRole('button', { name: 'Tekrar dene' })).toBeVisible();

  // Filtre kendi "engellendi" sayfasını 200 ile döndürse de etkinlik açılmış sayılmaz.
  await page.route(`${ROTA_AKSARAY_URL}**`, (route) => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    body: '<h1>Bu siteye erişim engellendi</h1>',
  }));
  // Aynı adresi yeniden açmak yenileme sayılır ve kampüs kaldığı yerden açılır; baştan girmek için sekme boşaltılır.
  await page.goto('about:blank');
  await openTable(page, 'production_travel', 'Geziyi Planla');
  await expect(page.getByRole('alert')).toContainText('Rota Aksaray açılamadı');
  await expect(page.getByRole('link', { name: /Kulübe dön/ })).toBeVisible();
});

test('Gezi masaları ayrı kiplerle açılır ve iki geri dönüş yolu kulübe döner', async ({ page }) => {
  await page.route(`${ROTA_AKSARAY_URL}meb/**`, (route) => route.fulfill({
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
  }));
  await page.route(ROTA_AKSARAY_URL, (route) => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    body: '<main><h1>Rota Aksaray örnek yanıtı</h1></main>',
  }));
  await enterRoom(page, 'production_travel');
  for (const [index, table] of LIFT_ROOMS.production_travel.tables.entries()) {
    await setWalkablePosition(page, table.lift.approach);
    await expect(await zonePrompt(page, `${table.name}: koltuğa oturmak için E`, { exact: true })).toBeVisible();
    await triggerZone(page, { prompt: `${table.name}: koltuğa oturmak için E`, desktop: 'Koltuğa otur [E]' });
    const lift = page.getByRole('group', { name: `${table.name}: asansörlü koltuk kontrolleri` });
    await expectExit(page, 'Salona dön', false);
    await lift.getByRole('button', { name: 'Yukarı', exact: true }).click();
    await lift.getByRole('button', { name: table.name, exact: true }).click();

    await expect(page).toHaveURL(/\/alan\/gezi-ve-kesif$/);
    const state = await page.evaluate(() => window.history.state?.usr);
    expect(state).toMatchObject({ fromProductionTravelRoom: true, travelMode: index === 0 ? 'planla' : 'yap' });
    const planner = page.locator('iframe[title="Rota Aksaray"]');
    if (table.travel?.mode === 'planla') {
      await expect(planner).toHaveAttribute('src', ROTA_AKSARAY_URL);
      await expect(planner.contentFrame().getByRole('heading', { name: 'Rota Aksaray örnek yanıtı' })).toBeVisible();
      await expect(page.getByText('Rota Aksaray yükleniyor…')).toHaveCount(0);
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(page.getByRole('link', { name: /Kulübe dön/ })).toBeVisible();
      await page.goBack();
    } else {
      await expect(planner).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Sanal Geziler' })).toBeVisible();
      await page.getByRole('button', { name: 'Masadan Çık' }).click();
    }
    await expect(page.locator('[data-scene="production_travel"]')).toBeVisible();
    await expectExit(page, 'Salona dön');
    await expect(await zoneButton(page, { prompt: /koltuğa oturmak/, desktop: 'Koltuğa otur [E]' })).toHaveCount(0);
  }
});

test('Atölye kaldırılan koltuktan iki etkinlik sunar, seçilen Kesirleri Kodluyorum oyununu açar ve kapanınca koltuk yukarıda kalır', async ({ page }) => {
  await page.route('https://kesirler.haruntopkara.com/**', (route) => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    body: '<main><h1>Kesirleri Kodluyorum örnek yanıtı</h1></main>',
  }));
  await enterRoom(page, 'production_workshop');
  const table = LIFT_ROOMS.production_workshop.tables[0];
  await setWalkablePosition(page, table.lift.approach);
  await expect(await zonePrompt(page, 'Etkinlik Masası: koltuğa oturmak için E')).toBeVisible();
  await triggerZone(page, { prompt: 'Etkinlik Masası: koltuğa oturmak için E', desktop: 'Koltuğa otur [E]' });
  const lift = page.getByRole('group', { name: 'Etkinlik Masası: asansörlü koltuk kontrolleri' });
  await lift.getByRole('button', { name: 'Yukarı', exact: true }).click();
  await lift.getByRole('button', { name: 'Etkinliği Aç', exact: true }).click();

  // Harun'un kararı (29 Aralık 2026): masada önce Kesirleri Kodluyorum ve Tuz Kristali seçenekleri çıkar.
  const chooser = page.getByRole('dialog', { name: 'Bir etkinlik seç' });
  await chooser.getByRole('button', { name: /^Tuz Kristali/ }).click();
  const crystal = page.getByRole('dialog', { name: 'Tuz Kristali' });
  await expect(crystal.getByRole('img', { name: /tuz kristali modeli/ })).toBeVisible();
  await crystal.getByRole('button', { name: 'Etkinlikler' }).click();
  await chooser.getByRole('button', { name: /^Kesirleri Kodluyorum/ }).click();
  const game = page.getByRole('dialog', { name: 'Kesirleri Kodluyorum' });
  await expect(game).toBeVisible();
  await expect(game.getByRole('button', { name: /^Motifi Tamamla/ })).toHaveCount(0);
  await expect(game.getByRole('button', { name: /^Gezi Rotamı Oluştur/ })).toHaveCount(0);
  await expect(game.locator('iframe[title="Kesirleri Kodluyorum"]')).toHaveAttribute('src', 'https://kesirler.haruntopkara.com/');
  await expect(game.getByText(/yükleniyor/)).toHaveCount(0);
  await expect(game.getByRole('alert')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(game).toBeVisible();
  // Masadan Çık: koltuk kendiliğinden iner, öğrenci masanın önünde ayağa kalkar.
  await game.getByRole('button', { name: 'Masadan Çık', exact: true }).click();
  await expect(game).toBeHidden();
  await expect(lift).toBeHidden();
  await expectExit(page, 'Salona dön');
  await expect(await zoneButton(page, { prompt: /koltuğa oturmak/, desktop: 'Koltuğa otur [E]' })).toHaveCount(0);
});
