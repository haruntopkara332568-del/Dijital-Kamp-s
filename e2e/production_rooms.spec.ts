import { expect, test, type Page } from '@playwright/test';
import { COURTYARD_DOORS, HALL_DOORS } from '../src/data/interactionPoints';
import { LIFT_ROOMS } from '../src/data/liftRooms';
import { ROTA_AKSARAY_URL } from '../src/data/productionCenter';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition, zonePrompt, zoneButton, triggerZone, expectExit, usesPhoneLayout } from './walkableEntry';

async function enterRoom(page: Page, room: 'production_travel' | 'production_workshop') {
  await page.goto('/');
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.library.approach);
  await expect(await zonePrompt(page, 'Keşif ve Üretim Merkezine Gir', { exact: true })).toBeVisible();
  await triggerZone(page, { prompt: 'Keşif ve Üretim Merkezine Gir' });
  await expect(page.locator('[data-scene="production_center"]')).toBeVisible({ timeout: 12000 });
  await expectExit(page, 'Avluya dön');
  await setWalkablePosition(page, ringStandPoint(HALL_DOORS[room]));
  // Masa adı kapıdan kapıya değiştiği için telefonda "…’ne Gir" ipucu aranır.
  await triggerZone(page, { prompt: /Gir$/, desktop: 'Gir [E]' });
  await expect(page.locator(`[data-scene="${room}"]`)).toBeVisible({ timeout: 10000 });
  await expectExit(page, 'Salona dön');
}

test('Gezi masaları ayrı kiplerle açılır ve iki geri dönüş yolu kulübe döner', async ({ page }) => {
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

test('Atölye kaldırılan koltuktan Kesirleri Kodluyorum oyununu doğrudan açar ve kapanınca koltuk yukarıda kalır', async ({ page }) => {
  await page.route('https://kesirleri-kodluyorum.vercel.app/**', (route) => route.fulfill({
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
  await lift.getByRole('button', { name: 'Etkinlikleri Aç', exact: true }).click();

  // Etkinlik Masası 4 Aralık 2026'dan beri (e5a3909) seçici açmaz; Kesirleri Kodluyorum'u doğrudan açar.
  const game = page.getByRole('dialog', { name: 'Kesirleri Kodluyorum' });
  await expect(game).toBeVisible();
  await expect(game.getByRole('button', { name: /^Motifi Tamamla/ })).toHaveCount(0);
  await expect(game.getByRole('button', { name: /^Gezi Rotamı Oluştur/ })).toHaveCount(0);
  await expect(game.locator('iframe[title="Kesirleri Kodluyorum"]')).toHaveAttribute('src', 'https://kesirleri-kodluyorum.vercel.app/');
  await page.keyboard.press('Escape');
  await expect(game).toBeVisible();
  await game.getByRole('button', { name: 'Masadan ayrıl', exact: true }).click();
  await expect(game).toBeHidden();
  await expect(lift.getByRole('button', { name: 'Aşağı', exact: true })).toBeEnabled();
  await lift.getByRole('button', { name: 'Aşağı', exact: true }).click();
  // Telefonda klavye ipucu gösterilmez: "Kalk".
  await lift.getByRole('button', { name: (await usesPhoneLayout(page)) ? 'Kalk' : 'Kalk [E]', exact: true }).click();
  await expectExit(page, 'Salona dön');
  await expect(await zoneButton(page, { prompt: /koltuğa oturmak/, desktop: 'Koltuğa otur [E]' })).toHaveCount(0);
});
