import { expect, test, type Locator, type Page } from '@playwright/test';
import { finishWalkableEntry, selectPhoneMenuItem, usesPhoneLayout, zoneButton } from './walkableEntry';
import { COURTYARD_DOORS, FEET_OFFSET, courtyardDoorZone } from '../src/data/interactionPoints';
import { CAMPUS_BUILDING_NAMES } from '../src/data/brandConfig';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_DOORS, MOSQUE_HALL_RETURN, MOSQUE_NARRATION_TEXT, MOSQUE_PANEL_TEXT, MOSQUE_ROOMS,
  MOSQUE_STOPS, MOSQUE_STOP_POINTS, MOSQUE_TEXT, getMosqueActivity, getMosquePanelActivity, type MosqueScene,
} from '../src/data/mosque';
import {
  MOSQUE_COURTYARD_FINISH_LESSONS, MOSQUE_COURTYARD_TEXT, MOSQUE_HALL_LESSONS, MOSQUE_INSCRIPTION_CONTENT,
  MOSQUE_MAP_CONTENT, MOSQUE_MINARET_LEARNING, MOSQUE_TEACHER, MOSQUE_VALUE_AREAS,
} from '../src/data/mosqueContent';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import type { Position } from '../src/features/walkable/types';

interface EngineWindow {
  __WALKABLE_ENGINE__?: WalkableCanvasEngine;
}

declare global {
  interface Window {
    mosqueMicrophoneRequests: string[];
    mosqueSpeech: {
      spoken: { text: string; lang: string; voiceLang: string | undefined }[];
      pending: boolean;
      cancellations: number;
      finish: () => void;
      finishCanceled: () => void;
    };
  }
}

const scene = (page: Page, name: MosqueScene | 'courtyard') => page.locator('[data-scene="' + name + '"]');
const nextLabel = MOSQUE_COURTYARD_TEXT.next;
const reward = /\bpuan\b|\brozet\b|\bdamga\b|liderlik tablosu/i;

async function activate(button: Locator, isMobile: boolean) {
  if (isMobile) await button.tap();
  else await button.click();
}

async function expectNoFreeText(panel: Locator) {
  await expect(panel.getByRole('textbox')).toHaveCount(0);
  await expect(panel.getByRole('searchbox')).toHaveCount(0);
  await expect(panel.locator('[contenteditable]:not([contenteditable="false"])')).toHaveCount(0);
}

async function expectNoReward(panel: Locator) {
  await expect(panel.getByText(reward)).toHaveCount(0);
  await expect(panel.getByRole('button', { name: reward })).toHaveCount(0);
  await expect(panel.getByRole('progressbar')).toHaveCount(0);
}

async function mockSpeech(page: Page, turkishVoice = true) {
  await page.addInitScript((hasTurkishVoice) => {
    let current: SpeechSynthesisUtterance | undefined;
    let canceled: SpeechSynthesisUtterance | undefined;
    const finish = (utterance?: SpeechSynthesisUtterance) => {
      utterance?.onend?.(new Event('end') as SpeechSynthesisEvent);
    };
    const probe: Window['mosqueSpeech'] = {
      spoken: [], pending: false, cancellations: 0,
      finish() {
        const utterance = current;
        current = undefined;
        this.pending = false;
        finish(utterance);
      },
      finishCanceled: () => finish(canceled),
    };
    Object.assign(window, { SpeechSynthesisUtterance: class {
      constructor(readonly text: string) {}
    } });
    Object.assign(window.speechSynthesis, {
      getVoices: () => [
        { lang: 'en-US', localService: true },
        ...(hasTurkishVoice ? [{ lang: 'tr-TR', localService: true }] : []),
      ],
      speak(utterance: SpeechSynthesisUtterance) {
        current = utterance;
        probe.pending = true;
        probe.spoken.push({ text: utterance.text, lang: utterance.lang, voiceLang: utterance.voice?.lang });
      },
      cancel() {
        canceled = current;
        current = undefined;
        probe.pending = false;
        probe.cancellations++;
      },
    });
    window.mosqueSpeech = probe;
  }, turkishVoice);
}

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
  }, { x: target.x, y: target.y }), { timeout: 12_000 }).toBe(true);
}

/** Telefonda düğmenin kimliği yoktur; hangi noktaya ait olduğu ipucu metninden anlaşılır. */
const ZONE_PROMPTS = new Map<string, string>([
  ['enter-kiosk', CAMPUS_BUILDING_NAMES.missions],
  ['cami-harim-giris', MOSQUE_TEXT.toHall],
  ['harim-avlu-cikis', MOSQUE_TEXT.toCourtyard],
  ['cami-kampus-cikis', MOSQUE_TEXT.toCampus],
  ...MOSQUE_STOP_POINTS.map(({ id, name, valueArea }) => [id, name + ' · ' + MOSQUE_VALUE_AREAS[valueArea].label] as [string, string]),
]);

function zoneAction(page: Page, id: string) {
  return zoneButton(page, { prompt: ZONE_PROMPTS.get(id)!, desktop: page.locator('#walkable-zone-prompt-' + id + ' + button') });
}

async function interact(page: Page, id: string, isMobile: boolean) {
  const action = await zoneAction(page, id);
  await expect(action).toBeVisible();
  await expect(action).toBeEnabled();
  await expect(action).toHaveAttribute('aria-keyshortcuts', 'E');
  if (isMobile) await action.tap();
  else await page.keyboard.press('e');
}

async function approachHallExit(page: Page, isMobile: boolean) {
  // Etkileşim 7 Aralık 2026'dan beri (f0ecb74) yalnız halkanın içinde çalışır. Eski iniş noktası (üst basamağın
  // görünen kenarı, y = 1548 * ölçek) halkanın yaklaşık 2 px üstünde kalıyor; halkanın zemin merkezine tıklanır.
  const landing = { x: MOSQUE_DOORS.courtyard.x, y: MOSQUE_DOORS.courtyard.y + FEET_OFFSET };
  const locate = () => page.getByTestId('walkable-canvas').evaluate((canvas: HTMLCanvasElement, target) => {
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
  // Kısa ekranda halka başta görünmez; görünen zemine tıklanıp yaklaşılır, kamera inince halkaya basılır.
  const height = page.viewportSize()!.height;
  for (let step = 0; step < 4; step += 1) {
    const point = await locate();
    const y = Math.min(point.y, height - 24);
    if (isMobile) await page.touchscreen.tap(point.x, y);
    else await page.mouse.click(point.x, y);
    if (y === point.y) return;
    await expect.poll(() => page.evaluate(() =>
      (window as unknown as EngineWindow).__WALKABLE_ENGINE__!.getPathWaypoints().length)).toBe(0);
  }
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
    const courtyardWelcome = page.getByText(MOSQUE_TEACHER.welcome.cami_avlusu, { exact: true });
    await expect(courtyardWelcome).toBeVisible();
    await enterHall(page, isMobile);
    await expect(page.getByText(MOSQUE_TEACHER.welcome.harim, { exact: true })).toBeVisible();
    await expect(await zoneAction(page, 'harim-avlu-cikis')).toBeHidden();
    await approachHallExit(page, isMobile);
    await interact(page, 'harim-avlu-cikis', isMobile);
    await expect(scene(page, 'cami_avlusu')).toBeVisible();
    await expect.poll(() => position(page)).toEqual(MOSQUE_HALL_RETURN);
    await expect(courtyardWelcome).toBeHidden();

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
      await expect(panel.getByText(fountain.stopped, { exact: true }).first()).toBeVisible();
      await expect(page.getByRole('button', { name: fountain.closeLeftTap, exact: true })).toBeHidden();
      await expect(page.getByRole('button', { name: fountain.closeRightTap, exact: true })).toBeHidden();
      await panel.getByRole('button', { name: close, exact: true }).click();
    }
  });

  test('mihrapta güneyi bulunca şıklı soru olmadan hedef seçer ve pasif Kâbe düğmesini görür', async ({ page, isMobile }) => {
    await mockSpeech(page, false);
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
      await dial.tap({ position: { x: bounds.width / 2, y: bounds.height * 0.2 } });
      await control(compass.check).tap();
    } else {
      const x = bounds.x + bounds.width / 2;
      const y = bounds.y + bounds.height / 2;
      await page.mouse.move(x + bounds.width / 4, y);
      await page.mouse.down();
      await page.mouse.move(x, y - bounds.height / 4, { steps: 5 });
      await page.mouse.up();
      await control(compass.check).press('Enter');
    }

    await expect(panel.getByText(compass.explanation, { exact: true })).toBeFocused();
    await expect(control(compass.visit)).toHaveCount(0);
    await expect(panel.getByText(compass.question, { exact: true })).toHaveCount(0);
    for (const answer of compass.answers) await expect(control(answer.label)).toHaveCount(0);
    const lesson = MOSQUE_HALL_LESSONS.compass;
    await expect(panel.getByRole('heading', { name: lesson.steps[1].instruction, exact: true })).toBeVisible();
    await activate(control(compass.goals[0]), isMobile);
    await expect(panel.getByRole('heading', { name: compass.goal, exact: true })).toBeVisible();
    await expect(panel.getByRole('status')).toHaveText(compass.goals[0]);
    await expect(control(compass.visit)).toBeDisabled();
    await expect(control(compass.visit)).toHaveAccessibleDescription(compass.comingSoon);
    await expect(scene(page, 'harim')).toBeVisible();
    await activate(control(nextLabel), isMobile);
    await expect(panel.getByRole('heading', { name: lesson.shortQuestion.prompt, exact: true })).toBeVisible();
  });

  test('cami ses düğmesi avlu ve harimde aynı oturum tercihini kullanır', async ({ page, isMobile }) => {
    await enterMosque(page, isMobile);
    const sound = page.getByRole('button', { name: /^Ses: (Açık|Kapalı)\. / });
    const phone = await usesPhoneLayout(page);
    const expectSoundState = async (on: boolean) => {
      if (phone) await expect(sound.locator(on ? 'svg.lucide-volume2' : 'svg.lucide-volume-x')).toBeVisible();
      else await expect(sound).toHaveText(on ? MOSQUE_TEXT.soundOn : MOSQUE_TEXT.soundOff);
    };
    await expectSoundState(true);
    await expect(sound).toHaveAccessibleName(`${MOSQUE_TEXT.soundOn}. ${MOSQUE_TEXT.soundMute}`);
    if (isMobile) await sound.tap();
    else await sound.press('Enter');
    await expectSoundState(false);
    await expect(sound).toHaveAccessibleName(`${MOSQUE_TEXT.soundOff}. ${MOSQUE_TEXT.soundUnmute}`);
    await enterHall(page, isMobile);
    await expectSoundState(false);
    await sound.click();
    await expectSoundState(true);
    await expect(sound).toHaveAccessibleName(`${MOSQUE_TEXT.soundOn}. ${MOSQUE_TEXT.soundMute}`);
  });

  test('on bir etkinliği açar ve her kapanışta öğrenciyi durakta bırakır', async ({ page, isMobile }) => {
    test.setTimeout(90_000);
    await enterMosque(page, isMobile);
    for (const room of ['cami_avlusu', 'harim'] as const) {
      if (room === 'harim') await enterHall(page, isMobile);
      for (const stop of MOSQUE_STOPS.filter(({ scene }) => scene === room)) {
        await test.step(stop.name, async () => {
          const { panel, before, close } = await openStop(page, stop, isMobile);
          await expectNoFreeText(panel);
          const leave = panel.getByRole('button', { name: close, exact: true });
          if (isMobile) await leave.tap();
          else await leave.click();
          await expect(panel).toBeHidden();
          await expect(scene(page, room)).toBeVisible();
          await expect(await zoneAction(page, stop.id)).toBeVisible();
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
    await mockSpeech(page, false);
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

    await enterMosque(page, isMobile);
    await expect(page.getByRole('button', { name: `${MOSQUE_TEXT.soundOn}. ${MOSQUE_TEXT.soundMute}`, exact: true })).toBeVisible();
    const progressBefore = await page.evaluate(() => Object.entries(localStorage).sort());
    const minaret = MOSQUE_STOPS.find(({ id }) => getMosquePanelActivity(id) === 'minaret')!;
    const { panel } = await openStop(page, minaret, isMobile);
    const { minaret: text } = MOSQUE_PANEL_TEXT;
    const press = (name: string) => activate(panel.getByRole('button', { name, exact: true }), isMobile);
    const levels: number[] = [];
    for (const point of ['near', 'middle', 'far'] as const) {
      await press(text[point]);
      levels.push(await panel.getByRole('meter', { name: text.meter }).evaluate((meter: HTMLMeterElement) => meter.value));
      await press(text.listen);
    }
    expect(levels[0]).toBeGreaterThan(levels[1]);
    expect(levels[1]).toBeGreaterThan(levels[2]);
    await press(nextLabel);
    await press(text.winding);
    await press(text.send);
    await expect(panel.getByText(text.weaker, { exact: true })).toBeVisible();
    const weak = await panel.getByRole('meter', { name: text.delivery }).evaluate((meter: HTMLMeterElement) => meter.value);
    await press(text.clear);
    await press(text.send);
    expect(await panel.getByRole('meter', { name: text.delivery }).evaluate((meter: HTMLMeterElement) => meter.value)).toBeGreaterThan(weak);
    await press(nextLabel);
    const lesson = MOSQUE_COURTYARD_FINISH_LESSONS.minaret;
    for (const card of lesson.steps[2].question!.cards.slice(0, 3)) await press(card.label);
    await press(MOSQUE_TEACHER.submitCards);
    await press(lesson.shortQuestion.cards[0].label);
    await press(MOSQUE_MINARET_LEARNING.followUp.cards[0].label);
    await expect(panel.getByText(lesson.repeat, { exact: true })).toBeVisible();
    await expectNoReward(panel);
    await expectNoReward(scene(page, 'cami_avlusu'));
    await press(MOSQUE_PANEL_TEXT.leave);

    await enterHall(page, isMobile);
    const listen = MOSQUE_STOPS.find(({ id }) => getMosquePanelActivity(id) === 'listen')!;
    const listening = await openStop(page, listen, isMobile);
    await listening.panel.getByRole('button', { name: MOSQUE_PANEL_TEXT.listen.start, exact: true }).click();
    await expect(listening.panel.getByRole('timer')).toBeVisible();
    await expectNoReward(listening.panel);
    await expectNoReward(scene(page, 'harim'));

    expect(await page.evaluate(() => window.mosqueMicrophoneRequests)).toEqual([]);
    expect(await page.evaluate(() => Object.entries(localStorage).sort())).toEqual(progressBefore);
  });

  test('Cami Türkçe cümleleri sırayla okur ve panel kapanınca kuyruğu keser', async ({ page, isMobile }) => {
    await mockSpeech(page);
    await enterMosque(page, isMobile);
    const firstWelcome = MOSQUE_TEACHER.welcome.cami_avlusu.split('. ')[0] + '.';
    // Avludaki kapı sesi ("Burası Kızıl Minareli Cami.") anlatımdan önce okunur; karşılama ondan sonra gelir.
    const fromWelcome = () => page.evaluate((text) => {
      const { spoken } = window.mosqueSpeech;
      return spoken.slice(spoken.findIndex((line) => line.text === text));
    }, firstWelcome);
    await expect.poll(async () => (await fromWelcome())[0]).toEqual({
      text: firstWelcome, lang: 'tr-TR', voiceLang: 'tr-TR',
    });
    await page.evaluate(() => window.mosqueSpeech.finish());
    const secondWelcome = MOSQUE_TEACHER.welcome.cami_avlusu.split('. ')[1] + '.';
    await expect.poll(async () => (await fromWelcome())[1]?.text).toBe(secondWelcome);

    const stop = MOSQUE_STOPS.find(({ number }) => number === 1)!;
    const { panel, close } = await openStop(page, stop, isMobile);
    await expect(panel.getByText(MOSQUE_TEACHER.speaker, { exact: true })).toBeVisible();
    await activate(panel.getByRole('button', { name: MOSQUE_NARRATION_TEXT.listen, exact: true }), isMobile);
    await expect.poll(() => page.evaluate(() => window.mosqueSpeech.pending)).toBe(true);
    const beforeClose = await page.evaluate(() => ({ length: window.mosqueSpeech.spoken.length, canceled: window.mosqueSpeech.cancellations }));
    await activate(panel.getByRole('button', { name: close, exact: true }), isMobile);
    await expect(panel).toBeHidden();
    expect(await page.evaluate(() => window.mosqueSpeech.pending)).toBe(false);
    expect(await page.evaluate(() => window.mosqueSpeech.cancellations)).toBeGreaterThan(beforeClose.canceled);
    await page.evaluate(() => window.mosqueSpeech.finishCanceled());
    expect(await page.evaluate(() => window.mosqueSpeech.spoken.length)).toBe(beforeClose.length);
  });

  test('harimde yönerge bitince başlayan bir dakika boyunca Cami konuşmaz', async ({ page, isMobile }) => {
    test.setTimeout(60_000);
    await mockSpeech(page);
    await page.clock.install();
    await enterMosque(page, isMobile);
    await enterHall(page, isMobile);
    const stop = MOSQUE_STOPS.find(({ number }) => number === 4)!;
    const { panel } = await openStop(page, stop, isMobile);
    const listen = MOSQUE_PANEL_TEXT.listen;
    await activate(panel.getByRole('button', { name: listen.start, exact: true }), isMobile);
    await expect.poll(() => page.evaluate(() => window.mosqueSpeech.spoken.at(-1)?.text)).toBe(listen.instruction);
    const timer = panel.getByRole('timer', { name: listen.timer });
    await expect(timer).toHaveCount(0);
    await page.evaluate(() => window.mosqueSpeech.finish());
    await expect(timer).toHaveText('1:00');
    const length = await page.evaluate(() => window.mosqueSpeech.spoken.length);
    await page.clock.fastForward(30_000);
    await expect(timer).toHaveText('0:30');
    await expect(panel.getByRole('button', { name: MOSQUE_NARRATION_TEXT.listen, exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => window.mosqueSpeech.pending)).toBe(false);
    expect(await page.evaluate(() => window.mosqueSpeech.spoken.length)).toBe(length);
    await page.clock.fastForward(31_000);
    await expect(timer).toHaveText('0:00');
    await expect.poll(() => page.evaluate(() => window.mosqueSpeech.spoken.slice(-1)[0]?.text)).toBe(listen.invitation);
    expect(await page.evaluate(() => window.mosqueSpeech.spoken.length)).toBe(length + 1);
  });

  test('değer alanı açıklamasını gösterir ve kilitsiz cami haritasını puansız tamamlar', async ({ page, isMobile }) => {
    await mockSpeech(page, false);
    await enterMosque(page, isMobile);
    const phone = await usesPhoneLayout(page);
    const legend = phone
      ? page.getByRole('dialog', { name: MOSQUE_TEACHER.valueAreas, exact: true })
      : page.locator('details').filter({ has: page.getByText(MOSQUE_TEACHER.valueAreas, { exact: true }) });
    if (phone) await selectPhoneMenuItem(page, MOSQUE_TEACHER.valueAreas);
    else await activate(legend.locator('summary'), isMobile);
    for (const { label, color } of Object.values(MOSQUE_VALUE_AREAS)) {
      const item = legend.getByRole('listitem').filter({ hasText: label });
      await expect(item).toBeVisible();
      const icon = item.locator('svg');
      await expect(icon).toBeVisible();
      const channels = color.slice(1).match(/../g)!.map((value) => Number.parseInt(value, 16));
      await expect(icon).toHaveCSS('color', 'rgb(' + channels.join(', ') + ')');
    }
    if (phone) {
      await page.keyboard.press('Escape');
      await expect(legend).toBeHidden();
    } else await activate(legend.locator('summary'), isMobile);

    const copy = MOSQUE_MAP_CONTENT;
    const before = await position(page);
    const saved = await page.evaluate(() => Object.entries(localStorage).sort());
    if (phone) await selectPhoneMenuItem(page, copy.title);
    else await activate(page.getByRole('button', { name: copy.title, exact: true }), isMobile);
    const panel = page.getByRole('dialog', { name: copy.title, exact: true });
    await expect(panel).toBeVisible();
    const control = (name: string) => panel.getByRole('button', { name, exact: true });
    await expect(control(MOSQUE_NARRATION_TEXT.listen)).toHaveCount(0);
    await expectNoFreeText(panel);
    await expectNoReward(panel);
    const palette = panel.getByRole('region', { name: copy.symbols });
    const route = panel.getByRole('region', { name: copy.route });
    // Ters sırayı da koşulsuz kabul etmeli.
    const symbols = Object.values(copy.symbolLabels).reverse();
    await expect(palette.getByRole('button')).toHaveCount(11);
    for (const name of symbols) await activate(palette.getByRole('button', { name, exact: true }), isMobile);
    await expect(route.getByRole('listitem')).toHaveText(symbols);
    await activate(control(copy.earlier), isMobile);
    await expect(route.getByRole('listitem').nth(9)).toHaveText(copy.symbolLabels[1]);
    await activate(control(copy.later), isMobile);
    await expect(route.getByRole('listitem')).toHaveText(symbols);
    await expectNoReward(panel);
    await activate(control(nextLabel), isMobile);
    await expectNoFreeText(panel);
    const choice = copy.sentences[2];
    await activate(control(choice.start + '…'), isMobile);
    await activate(control(choice.endings[1]), isMobile);
    await expect(panel.getByText(choice.start + ' ' + choice.endings[1] + '.', { exact: true })).toBeVisible();
    await expect(panel.getByText(copy.farewell, { exact: true })).toBeVisible();
    await expectNoFreeText(panel);
    await expectNoReward(panel);
    await activate(control(MOSQUE_ACTIVITY_TEXT.close), isMobile);
    await expect(panel).toBeHidden();
    expect(await position(page)).toEqual(before);
    expect(await page.evaluate(() => Object.entries(localStorage).sort())).toEqual(saved);
  });

  test('kitabede harf, hazır kelime ve çerçeve seçilir, serbest yazı alanı açılmaz', async ({ page, isMobile }) => {
    await mockSpeech(page, false);
    await enterMosque(page, isMobile);
    const stop = MOSQUE_STOPS.find(({ number }) => number === 10)!;
    const { panel } = await openStop(page, stop, isMobile);
    const copy = MOSQUE_INSCRIPTION_CONTENT;
    const control = (name: string) => panel.getByRole('button', { name, exact: true });
    expect(await panel.getByText(copy.notice, { exact: true }).isVisible()).toBe(true);
    await expectNoFreeText(panel);
    const { letter, word } = copy.letters[4];
    await activate(control(letter), isMobile);
    await activate(control(copy.addWord + ' · ' + word), isMobile);
    await activate(control(nextLabel), isMobile);
    await expectNoFreeText(panel);
    for (const { label } of copy.frames) {
      await activate(control(label), isMobile);
      await expect(control(label)).toHaveAttribute('aria-pressed', 'true');
    }
    await expect(panel.getByText(word, { exact: true })).toBeVisible();
    await activate(control(nextLabel), isMobile);
    await expectNoFreeText(panel);
    const lesson = MOSQUE_COURTYARD_FINISH_LESSONS.inscription;
    await activate(control(lesson.shortQuestion.cards[0].label), isMobile);
    await expect(panel.getByText(lesson.repeat, { exact: true })).toBeVisible();
    await expectNoFreeText(panel);
  });
});
