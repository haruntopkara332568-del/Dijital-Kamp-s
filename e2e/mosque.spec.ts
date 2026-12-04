import { expect, test, type Page } from '@playwright/test';
import { finishWalkableEntry } from './walkableEntry';
import { COURTYARD_DOORS, courtyardDoorZone } from '../src/data/courtyardDoors';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_DOORS, MOSQUE_HALL_RETURN, MOSQUE_PANEL_TEXT, MOSQUE_ROOMS,
  MOSQUE_STOPS, MOSQUE_STOP_POINTS, MOSQUE_TEXT, getMosqueActivity, getMosquePanelActivity, type MosqueScene,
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
    const player = (window as unknown as EngineWindow).__WALKABLE_ENGINE__?.player;
    return player ? { x: player.x, y: player.y } : null;
  });
}

async function walkTo(page: Page, target: Position) {
  await expect.poll(() => page.evaluate(() => {
    const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
    return !!engine && !engine.getIsPaused() && !engine.getInputDisabled();
  })).toBe(true);

  // Motorun normal yol bulma işlevi yürüyüşü gerçekleştirir; karakterin konumu yazılmaz.
  await page.evaluate(({ x, y }) => (window as unknown as EngineWindow).__WALKABLE_ENGINE__!.navigateWalkToTarget(x, y), { x: target.x, y: target.y });
  await expect.poll(() => page.evaluate(({ x, y }) => {
    const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__!;
    return Math.hypot(engine.player.x - x, engine.player.y - y) < 7 && engine.getPathWaypoints().length === 0;
  }, target), { timeout: 12_000 }).toBe(true);
}

function zoneAction(page: Page, id: string) {
  return page.locator('#walkable-zone-prompt-' + id + ' + button');
}

async function interact(page: Page, id: string, isMobile: boolean) {
  const action = zoneAction(page, id);
  await expect(action).toBeVisible();
  await expect(action).toBeEnabled();
  await expect(action).toHaveAttribute('aria-keyshortcuts', 'E');
  if (isMobile) await action.tap();
  else await page.keyboard.press('e');
}

async function approachHallExit(page: Page, isMobile: boolean) {
  // Üst basamağın görünen kenarı. Kapının veri merkezine yürümek eski hatayı gizliyordu.
  const landing = { x: MOSQUE_ROOMS.harim.width / 2, y: 1548 * MOSQUE_ROOMS.harim.scale };
  const point = await page.getByTestId('walkable-canvas').evaluate((canvas: HTMLCanvasElement, target) => {
    const { __WALKABLE_ENGINE__: engine } = window as unknown as {
      __WALKABLE_ENGINE__: { getRenderTransform: () => { zoom: number; offsetX: number; offsetY: number } };
    };
    const { zoom, offsetX, offsetY } = engine.getRenderTransform();
    const bounds = canvas.getBoundingClientRect();
    return {
      x: bounds.left + (target.x * zoom + offsetX) * bounds.width / canvas.width,
      y: bounds.top + (target.y * zoom + offsetY) * bounds.height / canvas.height,
    };
  }, landing);
  if (isMobile) await page.touchscreen.tap(point.x, point.y);
  else await page.mouse.click(point.x, point.y);
}

async function enterMosque(page: Page, isMobile: boolean) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await expect(scene(page, 'courtyard')).toBeVisible();
  await walkTo(page, courtyardDoorZone(COURTYARD_DOORS.mosque).walkTarget!);
  await interact(page, 'enter-kiosk', isMobile);
  await expect(scene(page, 'cami_avlusu')).toBeVisible();
  await expect.poll(() => position(page)).toEqual(MOSQUE_ROOMS.cami_avlusu.spawn);
}

async function enterHall(page: Page, isMobile: boolean) {
  await walkTo(page, MOSQUE_DOORS.hall);
  await interact(page, 'cami-harim-giris', isMobile);
  await expect(scene(page, 'harim')).toBeVisible();
  await expect.poll(() => position(page)).toEqual(MOSQUE_ROOMS.harim.spawn);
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
    const hint = page.getByText(MOSQUE_TEXT.stopMarkers, { exact: true });
    await expect(hint).toBeVisible();
    await enterHall(page, isMobile);
    await expect(hint).toBeVisible();
    await expect(zoneAction(page, 'harim-avlu-cikis')).toBeHidden();
    await approachHallExit(page, isMobile);
    await interact(page, 'harim-avlu-cikis', isMobile);
    await expect(scene(page, 'cami_avlusu')).toBeVisible();
    await expect.poll(() => position(page)).toEqual(MOSQUE_HALL_RETURN);
    await expect(hint).toBeHidden();

    await walkTo(page, MOSQUE_DOORS.campus);
    await interact(page, 'cami-kampus-cikis', isMobile);
    await expect(scene(page, 'courtyard')).toBeVisible();
    await expect.poll(() => position(page)).toEqual(COURTYARD_DOORS.mosque.returnPosition);
  });

  test('şadırvanı iki yandan açar, her bir musluk aynı su akışını durdurur', async ({ page, isMobile }) => {
    await enterMosque(page, isMobile);
    const { fountain } = MOSQUE_ACTIVITY_TEXT;
    const sides = [
      { id: 'cami-durak-2-left', tapName: fountain.closeLeftTap },
      { id: 'cami-durak-2', tapName: fountain.closeRightTap },
    ];
    for (const [index, { id, tapName }] of sides.entries()) {
      const point = MOSQUE_STOP_POINTS.find((stop) => stop.id === id)!;
      const { panel, close } = await openStop(page, point, isMobile);
      if (index > 0) await panel.getByRole('button', { name: fountain.restart, exact: true }).click();
      const tap = page.getByRole('button', { name: tapName, exact: true });
      await expect(tap).toBeVisible();
      if (isMobile) await tap.tap();
      else await tap.click();
      await expect(panel.getByText(fountain.stopped, { exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: fountain.closeLeftTap, exact: true })).toBeHidden();
      await expect(page.getByRole('button', { name: fountain.closeRightTap, exact: true })).toBeHidden();
      await panel.getByRole('button', { name: close, exact: true }).click();
    }
  });

  test('mihrapta güneyi bulur, soruyu yanıtlar ve pasif Kâbe düğmesini görür', async ({ page, isMobile }) => {
    await enterMosque(page, isMobile);
    await enterHall(page, isMobile);
    const compass = MOSQUE_PANEL_TEXT.compass;
    const stop = MOSQUE_STOPS.find(({ id }) => getMosquePanelActivity(id) === 'compass')!;
    const { panel } = await openStop(page, stop, isMobile);
    const control = (name: string) => panel.getByRole('button', { name, exact: true });
    await expect(panel.getByText(/temsilî kuzey/i)).toHaveCount(0);
    await expect(panel.getByText(compass.instruction, { exact: true })).toBeVisible();
    const dial = panel.getByRole('img', { name: compass.dial });
    for (const letter of compass.letters) await expect(dial.getByText(letter, { exact: true })).toBeVisible();

    await control(compass.check).click();
    await expect(panel.getByText(compass.hint, { exact: true })).toBeVisible();
    const bounds = (await dial.boundingBox())!;
    if (isMobile) {
      await dial.tap({ position: { x: bounds.width / 2, y: bounds.height * 0.8 } });
      await control(compass.check).tap();
    } else {
      const x = bounds.x + bounds.width / 2;
      const y = bounds.y + bounds.height / 2;
      await page.mouse.move(x + bounds.width / 4, y);
      await page.mouse.down();
      await page.mouse.move(x, y + bounds.height / 4, { steps: 5 });
      await page.mouse.up();
      await control(compass.check).press('Enter');
    }

    await expect(panel.getByRole('heading', { name: compass.question, exact: true })).toBeFocused();
    await expect(control(compass.visit)).toHaveCount(0);
    for (const answer of compass.answers) await expect(control(answer.label)).toBeVisible();
    await control(compass.answers[1].label).click();
    await expect(panel.getByText(compass.answerHint, { exact: true })).toBeVisible();
    await control(compass.answers[0].label).click();
    await expect(panel.getByText(compass.explanation, { exact: true })).toBeVisible();
    await expect(panel.getByRole('heading', { name: compass.goal, exact: true })).toBeVisible();
    await control(compass.goals[0]).click();
    await expect(control(compass.visit)).toBeDisabled();
    await expect(control(compass.visit)).toHaveAccessibleDescription(compass.comingSoon);
    await expect(scene(page, 'harim')).toBeVisible();
  });

  test('cami ses düğmesi avlu ve harimde aynı oturum tercihini kullanır', async ({ page, isMobile }) => {
    await enterMosque(page, isMobile);
    const sound = page.getByRole('button', { name: MOSQUE_TEXT.soundControl, exact: true });
    await expect(sound).toHaveText(MOSQUE_TEXT.soundOn);
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    if (isMobile) await sound.tap();
    else await sound.press('Enter');
    await expect(sound).toHaveText(MOSQUE_TEXT.soundOff);
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await enterHall(page, isMobile);
    await expect(sound).toHaveText(MOSQUE_TEXT.soundOff);
    await sound.click();
    await expect(sound).toHaveText(MOSQUE_TEXT.soundOn);
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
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
          if (getMosqueActivity(stop.id) === 'fountain') {
            // Şadırvanın önündeki açık zeminden revak tarafına geç.
            const openFloorY = 540 * MOSQUE_ROOMS.cami_avlusu.scale;
            await walkTo(page, { x: stop.approach.x, y: openFloorY });
            await walkTo(page, { x: stop.secondApproach!.x, y: openFloorY });
          }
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
    await expect(page.getByRole('button', { name: MOSQUE_TEXT.soundControl, exact: true })).toHaveAttribute('aria-pressed', 'true');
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
