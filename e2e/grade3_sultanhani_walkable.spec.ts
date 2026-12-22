import { CLASSROOM_POINTS, COURTYARD_DOORS, FEET_OFFSET } from '../src/data/interactionPoints';
import { finishWalkableEntry, ringStandPoint, zonePrompt, triggerZone, exitScene, expectSceneTitle, expectActiveProfile, usesPhoneLayout } from './walkableEntry';
import { test, expect, type Page } from '@playwright/test';
import { buildSultanhaniDialogExchanges, buildSultanhaniInnerDialogExchanges } from '../src/data/sultanhaniDialogContent';
import { PORTAL, SULTANHANI_INNER } from '../src/features/walkable/engine/sultanhaniSceneRenderer';

test.describe('Aşama 6.5: Sultanhanı Meydanında Aynı Karakterle Yürüyüş ve Taç Kapıdan Geçiş', () => {

  test('Masaüstü ve Mobil: Sınıftan ışınlanma, öğrenci kontrollü yürüyüş ve taç kapıdan geçiş', async ({ page }, testInfo) => {
    test.setTimeout(90000);

    // 1. Dört masası tamamlanmış 3. sınıf öğrencisi durumu
    await page.goto('/');
    await page.evaluate(() => {
      window.localStorage.clear();
      const state = {
        schemaVersion: 1,
        hasSeenGate: false,
        hasCompletedOnboarding: true,
        discoveryPreference: 'independent',
        selectedGrade: 3,
        hasCompletedGuidedTour: true,
        speechEnabled: false,
        missionProgressByKey: {
          'kapilarin-anlattigi-hikaye::grade-3': {
            missionId: 'kapilarin-anlattigi-hikaye',
            missionVersion: '1.0.0',
            grade: 3,
            currentStage: 'paylas',
            completedStages: ['kesfet', 'ogren', 'uret', 'paylas'],
            selections: {
              selectedDoorIds: ['greetings-table'],
              inspectedCampusGate: true,
              observationNotes: {},
              matchedVocabularyIds: ['vocab-hello', 'vocab-morning', 'vocab-goodbye', 'vocab-night'],
              matchedExampleSentence: true,
              doorName: 'Selamlaşma Masası',
              writtenText: 'Good morning!',
              usedEnglishWords: ['Good', 'morning'],
            },
            draftArtifactId: null,
            savedArtifactId: null,
            artifactSavedAt: null,
            selfEvaluation: null,
            completed: false,
            completedAt: null,
            updatedAt: new Date().toISOString(),
          },
        },
        lastActiveMissionKey: 'kapilarin-anlattigi-hikaye::grade-3',
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem('dek_campus_v1_state', JSON.stringify(state));
    });
    await page.evaluate(() => localStorage.removeItem('dek_campus_migrated_v1'));
    await page.reload();
    await finishWalkableEntry(page);

    const touch = !!testInfo.project.use.hasTouch;
    if (!touch) await page.setViewportSize({ width: 1000, height: 650 });

    const walkableCanvas = page.locator('canvas[data-testid="walkable-canvas"]');
    await expect(walkableCanvas).toBeVisible({ timeout: 10000 });
    await page.waitForTimeout(600);

    const city = await readScene(page);
    if (city.width < 620) {
      await pointAtWorld(page, !!testInfo.project.use.hasTouch, 850, 500);
      await expect.poll(async () => (await readScene(page)).x).toBeGreaterThan(800);
      // Yürüyüş ve kamera durmadan kapının ekrandaki yeri kesinleşmez.
      await expect.poll(async () => (await readScene(page)).pathLength).toBe(0);
      await page.waitForTimeout(500);
    }
    await pointAtWorld(page, touch, COURTYARD_DOORS.english.approach.x, COURTYARD_DOORS.english.approach.y);
    // Masaüstünde kart düğmesi, telefonda sağ alttaki yuvarlak düğme.
    const desktopAction = /Etkileşimi başlat/i;
    await expect(await zonePrompt(page, 'İngilizce Sınıfına Gir', { exact: true })).toBeVisible({ timeout: 12000 });
    await triggerZone(page, { prompt: 'İngilizce Sınıfına Gir', desktop: desktopAction });
    await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 12000 });
    await expectSceneTitle(page, 'İngilizce Sınıfı', { exact: true });

    await expect(await zonePrompt(page, 'İngilizce Sınıfına Gir', { exact: true })).toBeHidden();
    await expect.poll(async () => (await readScene(page)).y).toBeGreaterThan(500);
    // Etkileşim 7 Aralık 2026'dan beri (f0ecb74) yalnız akıllı tahta halkasının içinde çalışır.
    const board = ringStandPoint(CLASSROOM_POINTS.smartBoard);
    const boardPrompt = await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/);
    if (touch) {
      await pointAtWorld(page, true, board.x, board.y);
      await expect.poll(async () => (await readScene(page)).y).toBeLessThan(board.y + 10);
    } else {
      // Yukarı yürüyüş ön duvarda (y ≈ 125) halkanın hemen üstünde durur: tuş bırakılınca öğrenci halkanın dışında
      // kalır. Halkanın içine, tıklayıp yürüyerek girilir (tuş bırakma gecikmesi halka payından büyük).
      await page.keyboard.down('ArrowUp');
      try {
        await expect.poll(async () => (await readScene(page)).y, { timeout: 15000 }).toBeLessThan(board.y - 8);
      } finally {
        await page.keyboard.up('ArrowUp');
      }
      await pointAtWorld(page, false, board.x, board.y);
      await expect.poll(async () => (await readScene(page)).y).toBeLessThan(board.y + 10);
    }
    await expect(boardPrompt).toBeVisible();
    await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/, desktop: desktopAction });

    const teleport = page.getByTestId('teleport-overlay');
    await expect(teleport).toContainText('Sultanhanı Kervansarayı');
    await expect(teleport).toBeHidden();
    await expectSceneTitle(page, 'Sultanhanı Kervansarayı — Dış Meydan');
    const firstArrival = await readScene(page);
    await page.waitForTimeout(550);
    expect(await readScene(page)).toEqual(firstArrival);

    // İlk gelişte Alex ile konuşmak gerekir; serbest hareketi dönüşte ölç.
    const choices = page.getByTestId('student-choice-panel');
    if (await usesPhoneLayout(page)) await expectActiveProfile(page, 'Gezgin');
    else await expect(page.getByRole('button', { name: /^Öğrenci Profili: Gezgin/ })).toBeVisible();
    for (const { studentText } of buildSultanhaniDialogExchanges(0, 'Gezgin')) {
      await choices.getByRole('button', { name: studentText, exact: true }).click({ timeout: 10000 });
    }
    await expect(page.locator('[data-scene="sultanhani_inner"]')).toBeVisible({ timeout: 10000 });
    for (const { studentText } of buildSultanhaniInnerDialogExchanges()) {
      await choices.getByRole('button', { name: studentText, exact: true }).click({ timeout: 12000 });
    }
    await expect(choices).toHaveCount(0);
    await expect(page.getByTestId('npc-speech-bubble')).toHaveCount(0, { timeout: 10000 });
    await expect.poll(() => page.evaluate(() => (window as unknown as {
      __WALKABLE_ENGINE__: { getInputDisabled: () => boolean };
    }).__WALKABLE_ENGINE__.getInputDisabled())).toBe(false);
    await pointAtWorld(page, touch, SULTANHANI_INNER.exit.x, SULTANHANI_INNER.exit.y);
    await expect(await zonePrompt(page, 'Sultanhanı Meydanı’na Çık', { exact: true })).toBeVisible();
    await triggerZone(page, { prompt: 'Sultanhanı Meydanı’na Çık', desktop: desktopAction });
    await expect(page.locator('[data-scene="sultanhani_square"]')).toHaveAttribute('data-encounter-phase', 'DONE');

    const arrival = await readScene(page);
    await pointAtWorld(page, touch, arrival.x - 85, arrival.y + 15);
    await expect.poll(async () => (await readScene(page)).x).toBeLessThan(arrival.x - 70);

    if (!touch) {
      await page.keyboard.down('ArrowUp');
      try {
        await expect.poll(async () => (await readScene(page)).y).toBeLessThan(595);
        await page.waitForTimeout(350);
      } finally {
        await page.keyboard.up('ArrowUp');
      }
      const atWall = await readScene(page);
      expect(atWall.y).toBeGreaterThanOrEqual(585);
      await page.keyboard.down('ArrowDown');
      try {
        await expect.poll(async () => (await readScene(page)).y).toBeGreaterThan(atWall.y + 55);
      } finally {
        await page.keyboard.up('ArrowDown');
      }
      const stopped = await readScene(page);
      await page.waitForTimeout(350);
      expect(Math.abs((await readScene(page)).y - stopped.y)).toBeLessThan(4);
    }

    await expect.poll(async () => (await readScene(page)).pathLength).toBe(0);
    await pointAtWorld(page, touch, PORTAL.centerX, touch ? 653 : 645);
    await expect.poll(async () => (await readScene(page)).pathLength).toBe(0);
    await expect.poll(async () => Math.abs((await readScene(page)).x - PORTAL.centerX)).toBeLessThan(8);
    await pointAtWorld(page, touch, PORTAL.centerX, PORTAL.passageEnd + 10);
    await expect.poll(async () => (await readScene(page)).y).toBeLessThan(556);

    const passage = await readScene(page);
    expect(passage.x).toBeGreaterThan(596);
    expect(passage.x).toBeLessThan(654);
    expect(passage.cameraX).toBeLessThanOrEqual(596);
    expect(passage.cameraX + passage.width).toBeGreaterThanOrEqual(654);
    expect(passage.cameraY).toBeLessThanOrEqual(486);
    expect(passage.cameraY + passage.height).toBeGreaterThanOrEqual(592);
    expect(passage.y + 18).toBeLessThan(592);

    await page.waitForTimeout(650);
    await exitScene(page, /Sınıfa dön/i);
    await expectSceneTitle(page, 'İngilizce Sınıfı', { exact: true });
    await page.waitForTimeout(1200);

    await page.close();
    const video = page.video();
    if (video) {
      await video.saveAs(testInfo.outputPath(touch
        ? 'grade3_sultanhani_walkable_mobile.webm'
        : 'grade3_sultanhani_walkable_desktop.webm'));
    }
  });
});

async function readScene(page: Page) {
  return page.getByTestId('walkable-canvas').evaluate((canvas: HTMLCanvasElement) => {
    const engine = (window as unknown as {
      __WALKABLE_ENGINE__: {
        getPosition: () => { x: number; y: number };
        camera: { x: number; y: number };
        getPathWaypoints: () => readonly unknown[];
      };
    }).__WALKABLE_ENGINE__;
    return {
      ...engine.getPosition(),
      cameraX: Math.round(engine.camera.x),
      cameraY: Math.round(engine.camera.y),
      width: canvas.width,
      height: canvas.height,
      pathLength: engine.getPathWaypoints().length,
    };
  });
}

/** Verilen konum öğrencinin duracağı yerdir; ayaklar dokunulan yere bastığı için ayak hizasına dokunulur. */
async function pointAtWorld(page: Page, touch: boolean, worldX: number, worldY: number) {
  const { bounds, x, y } = await page.getByTestId('walkable-canvas').evaluate((canvas: HTMLCanvasElement, point) => {
    const engine = (window as unknown as {
      __WALKABLE_ENGINE__: { getRenderTransform: () => { zoom: number; offsetX: number; offsetY: number } };
    }).__WALKABLE_ENGINE__;
    const { zoom, offsetX, offsetY } = engine.getRenderTransform();
    const { left, top, width, height } = canvas.getBoundingClientRect();
    return {
      bounds: { x: left, y: top, width, height },
      x: left + (point.x * zoom + offsetX) * width / canvas.width,
      y: top + (point.y * zoom + offsetY) * height / canvas.height,
    };
  }, { x: worldX, y: worldY + FEET_OFFSET });
  expect(x).toBeGreaterThan(bounds.x);
  expect(x).toBeLessThan(bounds.x + bounds.width);
  expect(y).toBeGreaterThan(bounds.y);
  expect(y).toBeLessThan(bounds.y + bounds.height);
  if (touch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
}
