import { enterEnglishClassroom, finishWalkableEntry, ringStandPoint, setWalkablePosition, expectSceneTitle, zonePrompt, triggerZone, exitScene, usesPhoneLayout, selectPhoneMenuItem } from './walkableEntry';
import { CLASSROOM_POINTS } from '../src/data/interactionPoints';
import { test, expect } from '@playwright/test';

test.describe('Dijital Eğitim Kampüsü Uçtan Uca Yolculuk', () => {
  test('kapanan eski sayfalar kampüse döner, kayıtlar silinmez', async ({ page }) => {
    await page.goto('/');
    await finishWalkableEntry(page);
    const saved = () => page.evaluate(() => localStorage.getItem('dek_campus_profiles_v1'));
    const before = JSON.parse((await saved())!)[0];
    for (const path of ['/gorev/kapilarin-anlattigi-hikaye', '/yolculugum', '/alan/gezi-ve-kesif', '/harita']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/$/);
      await finishWalkableEntry(page);
      expect(JSON.parse((await saved())!)[0]).toMatchObject({ id: before.id, alias: before.alias });
    }
  });

  test('Tasarım Sistemi ön izlemesi (/tasarim-sistemi): sınıf uyarlama, motifler ve mobil dokunma/taşma denetimi', async ({
    page,
  }) => {
    await page.goto('/tasarim-sistemi');

    await expect(
      page.getByRole('heading', { name: 'Yeni Nesil Külliye Tasarım Sistemi' }),
    ).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Görev Aşama İlerlemesi' })).toBeVisible();

    await page.getByRole('button', { name: /^4\. Sınıf$/ }).click();
    await expect(page.getByText(/En çok 12 sözcüklü yönerge/i)).toBeVisible();

    for (const vp of [
      { width: 390, height: 844 },
      { width: 1280, height: 840 },
    ]) {
      await page.setViewportSize(vp);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const smallButtons = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('main button, main a'));
      return els
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44);
        })
        .map((el) => ({ text: el.textContent?.trim(), w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }));
    });
    expect(smallButtons).toEqual([]);
  });

  test('Aşama 3: Yürünebilir avlu, İngilizce sınıfı, akıllı tahta ve geri dönüş', async ({ page }) => {
    await page.goto('/yuruyus');
    await finishWalkableEntry(page);
    await expectSceneTitle(page, 'Yürünebilir Kampüs Avlusu');
    await expect(page.getByTestId('walkable-canvas')).toBeVisible();

    await enterEnglishClassroom(page);
    await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
    await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toBeVisible();
    await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/i });
    await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
    await exitScene(page, /Sınıfa dön/i);
    await expect(page.locator('[data-scene="classroom"]')).toBeVisible();
    await exitScene(page, /Avluya dön/i);
    await expectSceneTitle(page, 'Yürünebilir Kampüs Avlusu');

    await page.setViewportSize({ width: 390, height: 844 });
    // Dar ekranda yön tuşları varsayılan gizlidir; "Yön tuşları" düğmesiyle açılır.
    await expect(page.getByRole('group', { name: /Dokunmatik yön kontrolleri/i })).toHaveCount(0);
    if (await usesPhoneLayout(page)) await selectPhoneMenuItem(page, 'Yön tuşları');
    else await page.getByRole('button', { name: 'Yön tuşları', exact: true }).click();
    await expect(page.getByRole('group', { name: /Dokunmatik yön kontrolleri/i })).toBeVisible();
  });
});


