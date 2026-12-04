import { expect, test, type Page } from '@playwright/test';
import { finishWalkableEntry } from './walkableEntry';
import { COURTYARD_DOORS, courtyardDoorZone } from '../src/data/courtyardDoors';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_DOORS, MOSQUE_HALL_RETURN, MOSQUE_PANEL_TEXT,
  MOSQUE_STOPS, getMosqueActivity, getMosquePanelActivity, type MosqueScene,
} from '../src/data/mosque';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import type { Position } from '../src/features/walkable/types';

interface EngineWindow {
  __WALKABLE_ENGINE__?: WalkableCanvasEngine;
}

declare global {
  interface Window {
    mosqueMicrophoneRequests: string[];
  }
}

const scene = (page: Page, name: MosqueScene | 'courtyard') => page.locator('[data-scene="' + name + '"]');

async function position(page: Page) {
  return page.evaluate(() => {
    const { x, y } = (window as unknown as EngineWindow).__WALKABLE_ENGINE__!.player;
    return { x, y };
  });
}

async function walkTo(page: Page, target: Position) {
  await expect.poll(() => page.evaluate(() => {
    const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
    return !!engine && !engine.getIsPaused() && !engine.getInputDisabled();
  })).toBe(true);

  // Motorun normal yol bulma işlevi yürüyüşü gerçekleştirir; karakterin konumu yazılmaz.
  await page.evaluate(({ x, y }) => (window as unknown as EngineWindow).__WALKABLE_ENGINE__!.navigateWalkToTarget(x, y), { x: target.x, y: target.y });
  await expect.poll(async () => {
    const player = await position(page);
    return Math.hypot(player.x - target.x, player.y - target.y);
  }, { timeout: 12_000 }).toBeLessThan(7);
}

function zoneAction(page: Page, id: string) {
  return page.locator('#walkable-zone-prompt-' + id + ' + button');
}

async function interact(page: Page, id: string, isMobile: boolean) {
  const action = zoneAction(page, id);
  await expect(action).toBeVisible();
  await expect(action).toBeEnabled();
  if (isMobile) await action.tap();
  else await page.keyboard.press('e');
}

async function enterMosque(page: Page, isMobile: boolean) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await expect(scene(page, 'courtyard')).toBeVisible();
  await walkTo(page, courtyardDoorZone(COURTYARD_DOORS.mosque).walkTarget!);
  await interact(page, 'enter-kiosk', isMobile);
  await expect(scene(page, 'cami_avlusu')).toBeVisible();
}

async function enterHall(page: Page, isMobile: boolean) {
  await walkTo(page, MOSQUE_DOORS.hall);
  await interact(page, 'cami-harim-giris', isMobile);
  await expect(scene(page, 'harim')).toBeVisible();
}

async function openStop(page: Page, stop: (typeof MOSQUE_STOPS)[number], isMobile: boolean) {
  const courtyardActivity = getMosqueActivity(stop.id);
  const panelActivity = getMosquePanelActivity(stop.id);
  const name = courtyardActivity ? MOSQUE_ACTIVITY_TEXT[courtyardActivity].title : MOSQUE_PANEL_TEXT[panelActivity!].title;
  const panel = page.getByRole(courtyardActivity ? 'region' : 'dialog', { name, exact: true });
  await walkTo(page, stop.approach);
  const before = await position(page);
  await interact(page, stop.id, isMobile);
  await expect(panel).toBeVisible();
  return { panel, before, close: courtyardActivity ? MOSQUE_ACTIVITY_TEXT.close : MOSQUE_PANEL_TEXT.leave };
}

test.describe('Kızıl Minareli Cami', () => {
  test.use({ reducedMotion: 'reduce' });

  test('avludan harime girer ve aynı kapılardan kampüse döner', async ({ page, isMobile }) => {
    test.setTimeout(60_000);
    await enterMosque(page, isMobile);
    await enterHall(page, isMobile);
    await walkTo(page, MOSQUE_DOORS.courtyard);
    await interact(page, 'harim-avlu-cikis', isMobile);
    await expect(scene(page, 'cami_avlusu')).toBeVisible();
    await expect.poll(() => position(page)).toEqual(MOSQUE_HALL_RETURN);

    await walkTo(page, MOSQUE_DOORS.campus);
    await interact(page, 'cami-kampus-cikis', isMobile);
    await expect(scene(page, 'courtyard')).toBeVisible();
    await expect.poll(() => position(page)).toEqual(COURTYARD_DOORS.mosque.returnPosition);
  });

  test('on bir etkinliği açar ve her kapanışta öğrenciyi durakta bırakır', async ({ page, isMobile }) => {
    test.setTimeout(90_000);
    await enterMosque(page, isMobile);
    for (const room of ['cami_avlusu', 'harim'] as const) {
      if (room === 'harim') await enterHall(page, isMobile);
      for (const stop of MOSQUE_STOPS.filter(({ scene }) => scene === room)) {
        await test.step(stop.name, async () => {
          const { panel, before, close } = await openStop(page, stop, isMobile);
          const leave = panel.getByRole('button', { name: close, exact: true });
          if (isMobile) await leave.tap();
          else await leave.click();
          await expect(panel).toBeHidden();
          await expect(scene(page, room)).toBeVisible();
          await expect(zoneAction(page, stop.id)).toBeVisible();
          expect(await position(page)).toEqual(before);
        });
      }
    }
  });

  test('puan veya ödül rozeti sunmaz ve sesi kullanırken mikrofon istemez', async ({ page, isMobile }) => {
    test.setTimeout(60_000);
    await page.addInitScript(() => {
      window.mosqueMicrophoneRequests = [];
      navigator.mediaDevices.getUserMedia = (constraints) => {
        if (constraints?.audio) window.mosqueMicrophoneRequests.push('getUserMedia');
        return Promise.reject(new DOMException('Testte medya girişi kapalı.', 'NotAllowedError'));
      };
      class SpeechRecognitionProbe {
        start() { window.mosqueMicrophoneRequests.push('SpeechRecognition.start'); }
      }
      Object.assign(window, { SpeechRecognition: SpeechRecognitionProbe, webkitSpeechRecognition: SpeechRecognitionProbe });
    });

    const reward = /\bpuan\b|\brozet\b|liderlik tablosu/i;
    const assertNoReward = async (room: MosqueScene) => {
      const root = scene(page, room);
      await expect(root.getByText(reward)).toHaveCount(0);
      await expect(root.getByRole('button', { name: reward })).toHaveCount(0);
    };

    await enterMosque(page, isMobile);
    const toggleOn = page.getByRole('button', { name: 'Sesli anlatımı aç', exact: true });
    if (await toggleOn.isVisible()) await toggleOn.click();
    const progressBefore = await page.evaluate(() => Object.entries(localStorage).sort());
    const minaret = MOSQUE_STOPS.find(({ id }) => getMosquePanelActivity(id) === 'minaret')!;
    const { panel } = await openStop(page, minaret, isMobile);
    const { minaret: text } = MOSQUE_PANEL_TEXT;
    await panel.getByRole('button', { name: text.listen, exact: true }).click();
    await panel.getByRole('button', { name: text.far, exact: true }).click();
    await panel.getByRole('button', { name: text.listen, exact: true }).click();
    await panel.getByRole('button', { name: text.clear, exact: true }).click();
    await panel.getByRole('button', { name: text.send, exact: true }).click();
    await expect(panel.getByText(MOSQUE_ACTIVITY_TEXT.reflection, { exact: true })).toBeVisible();
    await assertNoReward('cami_avlusu');
    await panel.getByRole('button', { name: MOSQUE_PANEL_TEXT.leave, exact: true }).click();

    await enterHall(page, isMobile);
    const listen = MOSQUE_STOPS.find(({ id }) => getMosquePanelActivity(id) === 'listen')!;
    const listening = await openStop(page, listen, isMobile);
    await listening.panel.getByRole('button', { name: MOSQUE_PANEL_TEXT.listen.start, exact: true }).click();
    await expect(listening.panel.getByRole('timer')).toBeVisible();
    await assertNoReward('harim');

    expect(await page.evaluate(() => window.mosqueMicrophoneRequests)).toEqual([]);
    expect(await page.evaluate(() => Object.entries(localStorage).sort())).toEqual(progressBefore);
  });
});
