import { expect, test, type Page } from '@playwright/test';
import { CLASSROOM_POINTS, COURTYARD_DOORS } from '../src/data/interactionPoints';
import { buildSultanhaniDialogExchanges, buildSultanhaniInnerDialogExchanges } from '../src/data/sultanhaniDialogContent';
import { enterEnglishClassroom, finishWalkableEntry, ringStandPoint, setWalkablePosition, triggerZone, usesPhoneLayout } from './walkableEntry';

interface SceneEngine {
  getPosition(): { x: number; y: number };
  getRenderTransform(): { zoom: number; offsetX: number; offsetY: number };
}

/** Öğrencinin gövdesinin ekrandaki yeri panelin içinde kalıyor mu? */
const studentCovered = (page: Page) => page.evaluate(() => {
  const engine = (window as unknown as { __WALKABLE_ENGINE__: SceneEngine }).__WALKABLE_ENGINE__;
  const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="walkable-canvas"]')!;
  const box = canvas.getBoundingClientRect();
  const { zoom, offsetX, offsetY } = engine.getRenderTransform();
  const { x, y } = engine.getPosition();
  const at = (dy: number) => ({
    x: box.left + ((x * zoom + offsetX) * box.width) / canvas.width,
    y: box.top + (((y + dy) * zoom + offsetY) * box.height) / canvas.height,
  });
  const panel = document.querySelector('[data-testid="student-choice-panel"]')!.getBoundingClientRect();
  return [-30, 0, 20].some((dy) => {
    const point = at(dy);
    return point.x > panel.left && point.x < panel.right && point.y > panel.top && point.y < panel.bottom;
  });
});

for (const [name, viewport] of [
  ['bilgisayar', { width: 1366, height: 768 }],
  ['akıllı tahta', { width: 1920, height: 1080 }],
  ['dik telefon', { width: 390, height: 844 }],
  ['yatay telefon', { width: 844, height: 390 }],
] as const) {
  test(`Sultanhanı'nda cevap paneli öğrenciyi örtmez: ${name}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await page.goto('/');
    await enterEnglishClassroom(page);
    await setWalkablePosition(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
    await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/ });
    const panel = page.getByTestId('student-choice-panel');
    for (const { studentText } of [...buildSultanhaniDialogExchanges(0, 'Gezgin'), ...buildSultanhaniInnerDialogExchanges()]) {
      const answer = panel.getByRole('button', { name: studentText, exact: true });
      await expect(answer).toBeVisible({ timeout: 25_000 });
      expect(await studentCovered(page)).toBe(false);
      await answer.click();
    }
  });
}

test('giriş kartı dikkat çekerken yazısı solmaz', async ({ page }) => {
  await page.goto('/');
  await finishWalkableEntry(page);
  test.skip(await usesPhoneLayout(page), 'Telefonda kart yerine yuvarlak düğme vardır.');
  await setWalkablePosition(page, COURTYARD_DOORS.english.approach);
  const text = page.getByText('İngilizce Sınıfına Gir', { exact: true });
  await expect(text).toBeVisible();
  const lowest = await text.evaluate(async (node) => {
    let min = 1;
    for (const end = performance.now() + 2200; performance.now() < end; await new Promise(requestAnimationFrame)) {
      let opacity = 1;
      for (let el: Element | null = node; el; el = el.parentElement) opacity *= Number(getComputedStyle(el).opacity);
      min = Math.min(min, opacity);
    }
    return min;
  });
  expect(lowest).toBeGreaterThan(0.94);
});
