import { CLASSROOM_POINTS, COURTYARD_DOORS, FEET_OFFSET } from '../src/data/interactionPoints';
import { finishWalkableEntry, ringStandPoint, zonePrompt, zoneButton, triggerZone, exitScene, selectPhoneMenuItem, usesPhoneLayout } from './walkableEntry';
import { test, expect, type Page } from '@playwright/test';
import { SULTANHANI_TOURIST_NPC } from '../src/data/sultanhaniNpc';
import { buildSultanhaniInnerDialogExchanges } from '../src/data/sultanhaniDialogContent';
import { PORTAL, SULTANHANI_INNER, SULTANHANI_SQUARE } from '../src/features/walkable/engine/sultanhaniSceneRenderer';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import {
  createInitialStudentState,
  getMissionProgressKey,
  getProfileStateKey,
  LOCAL_STORAGE_ACTIVE_PROFILE_KEY,
  LOCAL_STORAGE_PROFILES_KEY,
  PROFILE_STATE_KEY_PREFIX,
} from '../src/services/storage';
import type { MissionStageId, StudentProfile } from '../src/types/campus';

async function readEncounter(page: Page) {
  return page.evaluate(() => {
    const engine = (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine }).__WALKABLE_ENGINE__;
    const { player, npc } = engine;
    return {
      player: { x: player.x, y: player.y, direction: player.direction },
      playerState: player.state,
      alex: npc && { x: npc.x, y: npc.y, direction: npc.direction, state: npc.state },
      distance: npc ? Math.hypot(player.x - npc.x, player.y - npc.y) : Infinity,
    };
  });
}

/** `target` öğrencinin duracağı konumdur; ayaklar dokunulan yere bastığı için ayak hizasına dokunulur. */
async function walkOnCanvas(page: Page, target: { x: number; y: number }, isMobile: boolean) {
  const canvas = page.getByTestId('walkable-canvas');
  const position = await canvas.evaluate((element, target) => {
    const engine = (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine }).__WALKABLE_ENGINE__;
    const canvas = element as HTMLCanvasElement;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (target.x - engine.camera.x) * engine.zoom * rect.width / canvas.width,
      y: (target.y - engine.camera.y) * engine.zoom * rect.height / canvas.height,
    };
  }, { x: target.x, y: target.y + FEET_OFFSET });
  if (isMobile) {
    await canvas.tap({ position });
  } else {
    await canvas.click({ position });
  }
}

async function enterClassroomWithNewStudent(page: Page, isMobile: boolean) {
  await page.goto('/');
  await finishWalkableEntry(page);

  // Yön tabelalarının dışında, ekran kenarına da yakın olmayan açık zemin.
  const pathPoint = { x: 820, y: 505 };
  await walkOnCanvas(page, pathPoint, isMobile);
  await expect.poll(async () => {
    const { player } = await readEncounter(page);
    return Math.hypot(player.x - pathPoint.x, player.y - pathPoint.y);
  }).toBeLessThan(12);
  await walkOnCanvas(page, COURTYARD_DOORS.english.approach, isMobile);
  await expect(await zonePrompt(page, 'İngilizce Sınıfına Gir')).toBeVisible({ timeout: 12000 });
  await triggerZone(page, { prompt: 'İngilizce Sınıfına Gir', desktop: /Etkileşimi Başlat/i });
  await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 12000 });

  await walkOnCanvas(page, ringStandPoint(CLASSROOM_POINTS.smartBoard), isMobile);
  await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toBeVisible();
}

async function enterSquareFromBoard(page: Page) {
  await triggerZone(page, { prompt: /Büyük Görev: Kervansaray Macerası/i, desktop: /Etkileşimi Başlat/i });
  await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
}

async function returnToClassroom(page: Page) {
  await exitScene(page, 'Sınıfa dön');
  await expect(page.locator('[data-scene="classroom"]')).toBeVisible();
}

async function moveLeftFromInnerEntrance(page: Page, isMobile: boolean) {
  const waitForMovement = () => expect.poll(async () => (await readEncounter(page)).player.x).toBeLessThan(422);
  if (!isMobile) {
    await page.keyboard.down('ArrowLeft');
    try {
      await waitForMovement();
    } finally {
      await page.keyboard.up('ArrowLeft');
    }
    return;
  }

  // Yön tuşları telefonda varsayılan gizlidir; Menü'den açılır, iş bitince kapatılır.
  await selectPhoneMenuItem(page, 'Yön tuşları');
  const rect = await page.getByRole('button', { name: 'Sol', exact: true }).boundingBox();
  if (!rect) throw new Error('Mobile direction pad is not visible.');
  const touch = await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }],
  });
  try {
    await waitForMovement();
  } finally {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touch.detach();
  }
  await selectPhoneMenuItem(page, 'Yön tuşları');
}

async function interactAtPortal(page: Page, isMobile: boolean, prompt: string) {
  await expect(await zonePrompt(page, prompt, { exact: true })).toBeVisible();
  if (isMobile) {
    await (await zoneButton(page, { prompt, desktop: /Etkileşimi Başlat/i })).tap();
  } else {
    await page.keyboard.press('e');
  }
}

async function waitUntilNear(page: Page, target: { x: number; y: number }) {
  await expect.poll(async () => {
    const { player, playerState } = await readEncounter(page);
    return playerState === 'idle' && Math.hypot(player.x - target.x, player.y - target.y) < 12;
  }).toBe(true);
}

async function waitForAlexToStop(page: Page) {
  await expect.poll(async () => {
    const { alex, distance, playerState } = await readEncounter(page);
    return playerState === 'idle' && alex?.state === 'idle' && distance >= 32 && distance < 85;
  }).toBe(true);
}

async function exploreInnerCourtyard(page: Page, isMobile: boolean) {
  await expect(await zonePrompt(page, 'Sultanhanı Meydanı’na Çık', { exact: true })).toHaveCount(0);
  await moveLeftFromInnerEntrance(page, isMobile);
  await expect.poll(async () => (await readEncounter(page)).alex?.state).toBe('walk');
  await waitForAlexToStop(page);

  const besideStone = { x: 402, y: 444 };
  await walkOnCanvas(page, besideStone, isMobile);
  await waitUntilNear(page, besideStone);
  const beyondStone = { x: 520, y: 370 };
  await walkOnCanvas(page, beyondStone, isMobile);
  await expect.poll(() => page.evaluate(
    () => (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine }).__WALKABLE_ENGINE__.getPathWaypoints().length,
  )).toBeGreaterThan(1);
  await waitUntilNear(page, beyondStone);
  await waitForAlexToStop(page);
  const atRest = (await readEncounter(page)).alex;
  await page.waitForTimeout(400);
  expect((await readEncounter(page)).alex).toEqual(atRest);

  const towardsEntrance = { x: 520, y: 468 };
  await walkOnCanvas(page, towardsEntrance, isMobile);
  await waitUntilNear(page, towardsEntrance);
  await waitForAlexToStop(page);
  const reversed = await readEncounter(page);
  expect(reversed.alex!.y).toBeLessThan(reversed.player.y - 24);
}

async function exitToSquare(page: Page, isMobile: boolean) {
  await walkOnCanvas(page, SULTANHANI_INNER.exit, isMobile);
  await interactAtPortal(page, isMobile, 'Sultanhanı Meydanı’na Çık');
  const square = page.locator('[data-scene="sultanhani_square"]');
  await expect(square).toBeVisible();
  await expect(square).toHaveAttribute('data-encounter-phase', 'DONE');
  const arrived = await readEncounter(page);
  expect(arrived.player).toMatchObject(SULTANHANI_SQUARE.portalExit.player);
  expect(arrived.alex).toMatchObject({ ...SULTANHANI_SQUARE.portalExit.alex, state: 'idle' });
}

async function mockEncounterSpeech(page: Page) {
  await page.addInitScript(() => {
    class TestUtterance {
      constructor(public text: string) {}
      onend: (() => void) | null = null;
      pitch = 1;
    }
    const events: string[] = [];
    let current: TestUtterance | null = null;
    let timer = 0;
    const synth = Object.assign(new EventTarget(), {
      getVoices: () => [{ lang: 'en-US', name: 'English test voice' }],
      speak: (utterance: TestUtterance) => {
        if (current) events.push('overlap');
        current = utterance;
        const speaker = utterance.pitch > 1 ? 'student' : 'tourist';
        events.push(speaker + ':start:' + utterance.text);
        timer = window.setTimeout(() => {
          current = null;
          events.push(speaker + ':end:' + utterance.text);
          utterance.onend?.();
        // Alex'in balonu yavaş makinede de görülebilsin: iki konuşmacı aynı süre konuşur.
        }, 2300);
      },
      cancel: () => {
        if (current) events.push('cancel:' + current.text);
        window.clearTimeout(timer);
        current = null;
      },
    });
    Object.defineProperties(window, {
      speechSynthesis: { value: synth },
      SpeechSynthesisUtterance: { value: TestUtterance },
      sultanhaniTestSpeechEvents: { value: events },
    });
  });
  return () => page.evaluate(
    () => (window as unknown as { sultanhaniTestSpeechEvents: string[] }).sultanhaniTestSpeechEvents,
  );
}

test.describe('3. Sınıf Akıllı Tahta — Sultanhanı Kervansarayı Macerası (Aşama 6.5)', () => {

  for (const completedStages of [[], ['kesfet', 'ogren', 'uret']] satisfies MissionStageId[][]) {
    test('Senaryo 1: Akıllı tahta ' + completedStages.length + ' tamamlanmış masayla açılır', async ({ page }) => {
      const profileId = 'smartboard-test';
      const missionId = 'kapilarin-anlattigi-hikaye';
      const stateKey = getProfileStateKey(profileId);
      const missionKey = getMissionProgressKey(missionId, 3);
      const state = createInitialStudentState();
      state.hasSeenGate = true;
      state.hasCompletedOnboarding = true;
      state.selectedGrade = 3;
      state.speechEnabled = false;

      if (completedStages.length > 0) {
        state.missionProgressByKey[missionKey] = {
          missionId,
          missionVersion: '1.0.0',
          grade: 3,
          currentStage: 'paylas',
          completedStages,
          selections: {
            selectedDoorIds: ['greetings-table'],
            inspectedCampusGate: true,
            observationNotes: {},
            matchedVocabularyIds: ['vocab-hello'],
            matchedExampleSentence: true,
            doorName: 'Selamlaşma Masası',
            writtenText: 'Hello!',
            usedEnglishWords: ['Hello'],
          },
          draftArtifactId: null,
          selfEvaluation: null,
          completed: false,
          updatedAt: state.updatedAt,
        };
      }

      const profile: StudentProfile = {
        id: profileId,
        alias: 'Gezgin',
        avatarId: 'avatar_1',
        characterId: 'ece',
        selectedGrade: 3,
        createdAt: state.updatedAt,
        lastUsedAt: state.updatedAt,
      };
      await page.addInitScript((entries) => {
        for (const [key, value] of entries) window.localStorage.setItem(key, value);
      }, [
        [LOCAL_STORAGE_PROFILES_KEY, JSON.stringify([profile])],
        [LOCAL_STORAGE_ACTIVE_PROFILE_KEY, profileId],
        [stateKey, JSON.stringify(state)],
      ]);
      await page.goto('/');
      await finishWalkableEntry(page);

      const readSavedProgress = () => page.evaluate(({ stateKey, missionKey }) => {
        const raw = window.localStorage.getItem(stateKey);
        return raw ? JSON.parse(raw).missionProgressByKey[missionKey] : undefined;
      }, { stateKey, missionKey });
      const initialProgress = await readSavedProgress();

      const interact = async (x: number, y: number, prompt: RegExp) => {
        await page.evaluate((position) => {
          (window as unknown as { __WALKABLE_ENGINE__: WalkableCanvasEngine })
            .__WALKABLE_ENGINE__.setPosition(position);
        }, { x, y });
        await expect(await zonePrompt(page, prompt)).toBeVisible();
        await triggerZone(page, { prompt, desktop: /Etkileşimi Başlat|Oraya git/i });
      };

      const classroom = page.locator('[data-scene="classroom"]');
      const visitSmartBoard = async () => {
        const board = ringStandPoint(CLASSROOM_POINTS.smartBoard);
        await interact(board.x, board.y, /Büyük Görev: Kervansaray Macerası/i);
        await expect(page.locator('[data-scene="sultanhani_square"]')).toBeVisible();
        await exitScene(page, 'Sınıfa dön');
        await expect(classroom).toBeVisible();
      };

      await interact(COURTYARD_DOORS.english.approach.x, COURTYARD_DOORS.english.approach.y, /İngilizce Sınıfına Gir/i);
      await expect(classroom).toBeVisible();
      await visitSmartBoard();

      const desk = page.getByRole('dialog');
      const stageGroup = desk.getByRole('group', { name: 'Etkinlik aşamaları' });
      for (const stage of [1, 2, 3, 4]) {
        const kesfet = ringStandPoint(CLASSROOM_POINTS.tableKesfet);
        await interact(kesfet.x, kesfet.y, /Keşfet Masası'na Otur/i);
        // Telefonda aşamalar açılır listeden, diğer ekranlarda düğmelerden seçilir.
        if (await usesPhoneLayout(page)) {
          const list = desk.getByRole('combobox', { name: 'Aşama' });
          await list.selectOption({ index: stage - 1 });
          await expect(list.locator('option:checked')).toHaveText(new RegExp('^' + stage + '\\. Aşama'));
        } else {
          const button = stageGroup.getByRole('button', { name: new RegExp('^' + stage + '\\. Aşama') });
          await button.click();
          await expect(button).toHaveAttribute('aria-pressed', 'true');
        }
        await desk.getByRole('button', { name: 'Masadan kalk ve sınıfa dön' }).click();
        await visitSmartBoard();
      }

      if (completedStages.length > 0) {
        const ogren = ringStandPoint(CLASSROOM_POINTS.tableOgren);
        await interact(ogren.x, ogren.y, /Öğren Masası'na Otur/i);
        await expect(desk).toBeVisible();
      } else {
        const ogrenLocked = ringStandPoint(CLASSROOM_POINTS.tableOgren);
        await interact(ogrenLocked.x, ogrenLocked.y, /Önce Keşfet Masası/i);
        await expect(page.getByText("Önce Keşfet Masası'ndaki etkinliği tamamlamalısın.")).toBeVisible();
      }

      expect(await readSavedProgress()).toEqual(initialProgress);
    });
  }

  test('Akıllı tahtadan gelen öğrenci Alex ile tanışır, iç avluyu gezer ve meydana döner', async ({ page, isMobile }) => {
    test.setTimeout(120_000);
    const speechEvents = await mockEncounterSpeech(page);
    await enterClassroomWithNewStudent(page, isMobile);
    await enterSquareFromBoard(page);

    const panel = page.getByTestId('student-choice-panel');
    const bubble = page.getByTestId('npc-speech-bubble');
    const npc = SULTANHANI_TOURIST_NPC;
    const spawn = SULTANHANI_SQUARE.spawn;
    const startingDistance = Math.hypot(spawn.x - npc.startPosition.x, spawn.y - npc.startPosition.y);
    await expect.poll(async () => {
      const { alex, distance } = await readEncounter(page);
      return alex?.state === 'walk' && distance < startingDistance - 20 && distance > npc.interactionEnterRadius + 25;
    }).toBe(true);
    await expect(panel).toHaveCount(0);

    await expect(panel).toBeVisible();
    const meeting = await readEncounter(page);
    expect(meeting.player).toEqual({ ...spawn, direction: 'right' });
    expect(meeting.alex).toMatchObject({ direction: 'left', state: 'idle' });
    expect(meeting.distance).toBeLessThanOrEqual(npc.interactionEnterRadius);
    await expect(panel).toHaveCount(1);

    const introductionLine = "My name is Gezgin. What's your name?";
    const alexReply = 'My name is Alex. Nice to meet you!';
    const choices = page.getByRole('region', { name: 'İngilizce cevap seçenekleri', exact: true });
    for (const [studentText, touristText] of [
      ['Hello!', 'Hello!'],
      ['Good morning!', 'Good morning!'],
      [introductionLine, alexReply],
    ]) {
      const answer = choices.getByRole('button', { name: studentText, exact: true });
      await expect(answer).toBeVisible();
      if (studentText === introductionLine) {
        await expect(choices.getByText('Sen ne söylersin?', { exact: true })).toBeVisible();
        await expect(choices.getByRole('button', { name: "My name is Alex. What's your name?", exact: true })).toBeVisible();
        await expect(choices.getByRole('button', { name: 'Good morning! Nice to meet you!', exact: true })).toBeVisible();
      }
      await answer.click();
      await expect(bubble).toHaveAttribute('data-speaker', 'student');
      await expect(bubble.getByText(studentText, { exact: true })).toBeVisible();
      await expect(panel).toHaveCount(0);

      const alexBubble = page.getByRole('group', { name: 'Alex konuşması', exact: true });
      await expect(alexBubble.getByText(touristText, { exact: true })).toBeVisible();
    }

    await expect.poll(speechEvents).toContain('tourist:end:' + alexReply);
    const courtesyReply = choices.getByRole('button', { name: 'Nice to meet you, too!', exact: true });
    await expect(courtesyReply).toBeVisible();
    await expect(bubble).toHaveCount(0);
    await courtesyReply.click();
    await expect(bubble).toHaveAttribute('data-speaker', 'student');
    await expect(bubble.getByText('Nice to meet you, too!', { exact: true })).toBeVisible();
    await expect(panel).toHaveCount(0);

    const square = page.locator('[data-scene="sultanhani_square"]');
    await expect(square).toHaveAttribute('data-encounter-phase', 'WALK_TO_DOOR', { timeout: 6_000 });
    await expect.poll(async () => {
      const { player, alex } = await readEncounter(page);
      return player.y < meeting.player.y - 16 && Boolean(alex && meeting.alex && alex.x < meeting.alex.x - 16);
    }).toBe(true);
    const inner = page.locator('[data-scene="sultanhani_inner"]');
    await expect(inner).toBeVisible({ timeout: 8_000 });
    const onArrival = await readEncounter(page);
    expect(onArrival.player.x).toBe(SULTANHANI_INNER.playerSpawn.x);
    expect(onArrival.player.y).toBeLessThanOrEqual(SULTANHANI_INNER.playerSpawn.y);
    expect(onArrival.player.y).toBeGreaterThanOrEqual(SULTANHANI_INNER.innerWalkTargets.player.y);
    expect(onArrival.alex!.x).toBeGreaterThanOrEqual(SULTANHANI_INNER.touristSpawn.x);
    expect(onArrival.alex!.x).toBeLessThanOrEqual(SULTANHANI_INNER.innerWalkTargets.tourist.x);
    expect(onArrival.alex!.y).toBeLessThanOrEqual(SULTANHANI_INNER.touristSpawn.y);
    expect(onArrival.alex!.y).toBeGreaterThanOrEqual(SULTANHANI_INNER.innerWalkTargets.tourist.y);
    // İlk girişte iç avlu diyaloğu bitince serbest yürüyüş başlar.
    for (const { studentText } of buildSultanhaniInnerDialogExchanges()) {
      await choices.getByRole('button', { name: studentText, exact: true }).click();
    }
    await expect(inner).toHaveAttribute('data-inner-phase', 'DONE', { timeout: 15_000 });
    await exploreInnerCourtyard(page, isMobile);
    await exitToSquare(page, isMobile);
    await expect(square).toHaveAttribute('data-encounter-phase', 'DONE');
    await expect(panel).toHaveCount(0);
    await expect(bubble).toHaveCount(0);
    expect((await readEncounter(page)).alex).toMatchObject({ ...SULTANHANI_SQUARE.portalExit.alex, state: 'idle' });

    await walkOnCanvas(page, { x: PORTAL.centerX, y: PORTAL.triggerY + 24 }, isMobile);
    await interactAtPortal(page, isMobile, 'Taç Kapıdan İçeri Gir');
    await expect(inner).toBeVisible({ timeout: 8000 });
    await expect(inner).toHaveAttribute('data-encounter-phase', 'DONE');
    expect((await readEncounter(page)).player).toMatchObject(SULTANHANI_INNER.playerSpawn);

    await exitToSquare(page, isMobile);
    await expect(panel).toHaveCount(0);
    await returnToClassroom(page);

    const savedProgress = await page.evaluate(({ activeKey, profilePrefix }) => {
      const profileId = localStorage.getItem(activeKey);
      const raw = localStorage.getItem(profilePrefix + profileId + ':state');
      return raw ? JSON.parse(raw).missionProgressByKey : null;
    }, { activeKey: LOCAL_STORAGE_ACTIVE_PROFILE_KEY, profilePrefix: PROFILE_STATE_KEY_PREFIX });
    expect(savedProgress).toEqual({});
  });

  test('Yaklaşma veya replik sırasında sınıfa dönüldüğünde sonraki açılış temiz başlar', async ({ page, isMobile }) => {
    test.setTimeout(60_000);
    const speechEvents = await mockEncounterSpeech(page);
    const panel = page.getByTestId('student-choice-panel');
    const bubble = page.getByTestId('npc-speech-bubble');

    await enterClassroomWithNewStudent(page, isMobile);
    await enterSquareFromBoard(page);
    await expect(page.locator('[data-scene="sultanhani_square"]')).toHaveAttribute('data-encounter-phase', 'APPROACH');
    await returnToClassroom(page);
    await expect(panel).toHaveCount(0);

    // Sınıfa dönüşte öğrenci (480, 180) noktasında belirir; bu nokta halkanın biraz altında. Halkaya girilir.
    await walkOnCanvas(page, ringStandPoint(CLASSROOM_POINTS.smartBoard), isMobile);
    await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toBeVisible();
    await enterSquareFromBoard(page);
    await walkOnCanvas(page, { x: 733, y: 721 }, isMobile);
    await panel.getByRole('button', { name: 'Hello!', exact: true }).click();
    await expect(bubble).toHaveAttribute('data-speaker', 'student');
    await expect(bubble).toHaveAttribute('data-speaker', 'tourist');
    await expect.poll(speechEvents).toEqual([
      'student:start:Hello!',
      'student:end:Hello!',
      'tourist:start:Hello!',
      'tourist:end:Hello!',
    ]);

    await panel.getByRole('button', { name: 'Good morning!', exact: true }).click();
    await expect.poll(speechEvents).toContain('student:start:Good morning!');
    await returnToClassroom(page);
    await expect(bubble).toHaveCount(0);

    // Sınıfa dönüşte öğrenci (480, 180) noktasında belirir; bu nokta halkanın biraz altında. Halkaya girilir.
    await walkOnCanvas(page, ringStandPoint(CLASSROOM_POINTS.smartBoard), isMobile);
    await expect(await zonePrompt(page, /Büyük Görev: Kervansaray Macerası/i)).toBeVisible();
    await enterSquareFromBoard(page);
    await expect(panel.getByRole('button', { name: 'Hello!', exact: true })).toBeVisible();
    await expect(panel).toHaveCount(1);
    expect(await speechEvents()).toEqual([
      'student:start:Hello!',
      'student:end:Hello!',
      'tourist:start:Hello!',
      'tourist:end:Hello!',
      'student:start:Good morning!',
      'cancel:Good morning!',
    ]);
    await returnToClassroom(page);
  });
});
