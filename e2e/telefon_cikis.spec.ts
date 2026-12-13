import { expect, test, type Page } from '@playwright/test';
import { DISCOVERY_PEDESTAL_APPROACH } from '../src/data/discoveryCareerConfig';
import {
  CLASSROOM_POINTS, COURTYARD_DOORS, HALL_DOORS, PRESS_DISPLAY_POINT,
} from '../src/data/interactionPoints';
import { MOSQUE_DOORS } from '../src/data/mosque';
import { PRESS_READER_TEXT } from '../src/data/pressPublications';
import { buildSultanhaniDialogExchanges } from '../src/data/sultanhaniDialogContent';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition } from './walkableEntry';

/**
 * Telefonda hiçbir sahnede mahsur kalınmaz: her sahnede "Menü" açılır, çıkış eylemi
 * menünün İLK satırıdır, üstünde başka katman yoktur ve dokununca sahneden çıkılır.
 */
const CAREERS: [string, string][] = [
  ['Doktor', 'discovery_doctor'],
  ['Veteriner Hekim', 'discovery_vet'],
  ['Pilot', 'discovery_pilot'],
  ['Mimar', 'discovery_architect'],
  ['İtfaiyeci', 'discovery_firefighter'],
  ['Trafik Polisi', 'discovery_traffic_officer'],
  ['Arkeolog', 'discovery_archaeologist'],
  ['Yazılım Mühendisi', 'discovery_software_engineer'],
  ['Bilim İnsanı', 'discovery_scientist'],
  ['Ziraat Mühendisi', 'discovery_agricultural'],
  ['Deniz Biyoloğu', 'discovery_marine_biology'],
  ['Astronot', 'discovery_moon'],
];

const scene = (page: Page, id: string) => page.locator(`[data-scene="${id}"]`);

async function act(page: Page, position: { x: number; y: number }) {
  await setWalkablePosition(page, position);
  const action = page.getByTestId('phone-action').first();
  await expect(action).toBeEnabled({ timeout: 15000 });
  await page.waitForFunction(() => !(window as unknown as { __WALKABLE_ENGINE__: { getIsPaused(): boolean } }).__WALKABLE_ENGINE__.getIsPaused());
  await action.tap();
}

async function enterFromCourtyard(page: Page, door: keyof typeof COURTYARD_DOORS, id: string) {
  await page.goto('/');
  await finishWalkableEntry(page);
  await act(page, COURTYARD_DOORS[door].approach);
  await expect(scene(page, id)).toBeVisible({ timeout: 20000 });
}

async function enterCareer(page: Page, title: string, id: string) {
  await enterFromCourtyard(page, 'discovery', 'discovery_classroom');
  await page.getByRole('button', { name: title, exact: true }).first().dispatchEvent('click');
  await setWalkablePosition(page, DISCOVERY_PEDESTAL_APPROACH);
  await page.waitForTimeout(500);
  await page.keyboard.press('e');
  const start = page.getByRole('button', { name: /Ay Görevine Başla|Göbeklitepe Görevine Başla|Deneme Bahçesine Git|Araştırma Teknesine Geç/ });
  await expect(scene(page, id).or(start).first()).toBeVisible({ timeout: 20000 });
  if (await start.isVisible()) await start.click();
  await expect(scene(page, id)).toBeVisible({ timeout: 20000 });
}

/** Menüyü açar, ilk satırın çıkış olduğunu ve üstünün örtülü olmadığını doğrular, dokunur. */
async function leaveThroughMenu(page: Page, exitName: string | RegExp, from: string) {
  // Sahne açılış balonları ve panelleri yerleşsin.
  await page.waitForTimeout(1500);
  const menu = page.getByRole('button', { name: 'Menü', exact: true });
  await menu.tap({ timeout: 5000 });
  const rows = page.getByTestId('phone-menu-item');
  const exit = rows.first();
  await expect(exit).toHaveAccessibleName(exitName);
  await expect(exit).toBeInViewport({ ratio: 1 });
  const covered = await exit.evaluate((row) => {
    const box = row.getBoundingClientRect();
    return [0.15, 0.5, 0.85].map((part) => {
      const hit = document.elementFromPoint(box.left + box.width * part, box.top + box.height / 2);
      return row.contains(hit) ? null : hit?.outerHTML.slice(0, 120) ?? 'yok';
    }).filter(Boolean);
  });
  expect(covered, 'çıkış satırını örten katman').toEqual([]);
  await exit.tap({ timeout: 5000 });
  await expect(scene(page, from)).toHaveCount(0, { timeout: 20000 });
}

interface Stop { name: string; exit: string | RegExp; from: string; enter: (page: Page) => Promise<void> }

const STOPS: Stop[] = [
  ...CAREERS.map(([title, id]): Stop => ({ name: title, from: id, exit: 'Gözlüğü Çıkar', enter: (page) => enterCareer(page, title, id) })),
  { name: 'İngilizce sınıfı', from: 'classroom', exit: 'Avluya Dön', enter: (page) => enterFromCourtyard(page, 'english', 'classroom') },
  { name: 'VR sınıfı', from: 'discovery_classroom', exit: 'Avluya Dön', enter: (page) => enterFromCourtyard(page, 'discovery', 'discovery_classroom') },
  { name: 'Gözlemevi', from: 'observatory_classroom', exit: 'Avluya Dön', enter: (page) => enterFromCourtyard(page, 'observatory', 'observatory_classroom') },
  { name: 'Keşif ve Üretim salonu', from: 'production_center', exit: 'Avluya Dön', enter: (page) => enterFromCourtyard(page, 'library', 'production_center') },
  ...(['production_travel', 'production_workshop', 'production_press'] as const).map((room): Stop => ({
    name: room,
    from: room,
    exit: 'Salona Dön',
    enter: async (page) => {
      await enterFromCourtyard(page, 'library', 'production_center');
      await act(page, ringStandPoint(HALL_DOORS[room]));
      await expect(scene(page, room)).toBeVisible({ timeout: 20000 });
    },
  })),
  // Kulüp ekranından açılan okuma paneli: kendi düğmesiyle kapanır, ardından Menü'den salona dönülür.
  ...(['e-Gazete', 'e-Dergi'] as const).map((tab): Stop => ({
    name: `Basın Kulübü ${tab}`,
    from: 'production_press',
    exit: 'Salona Dön',
    enter: (page) => openAndClosePressReader(page, tab),
  })),
  { name: 'Cami avlusu', from: 'cami_avlusu', exit: /Kampüs/, enter: (page) => enterFromCourtyard(page, 'mosque', 'cami_avlusu') },
  {
    name: 'Harim',
    from: 'harim',
    exit: /Avlu/,
    enter: async (page) => {
      await enterFromCourtyard(page, 'mosque', 'cami_avlusu');
      await act(page, { x: MOSQUE_DOORS.hall.x, y: MOSQUE_DOORS.hall.y });
      await expect(scene(page, 'harim')).toBeVisible({ timeout: 20000 });
    },
  },
  { name: 'Sultanhanı meydanı', from: 'sultanhani_square', exit: 'Sınıfa Dön', enter: enterSultanhani },
  {
    name: 'Sultanhanı iç avlu',
    from: 'sultanhani_inner',
    exit: 'Sınıfa Dön',
    enter: async (page) => {
      await enterSultanhani(page);
      const choices = page.getByTestId('student-choice-panel');
      for (const { studentText } of buildSultanhaniDialogExchanges(0, 'Gezgin')) {
        await choices.getByRole('button', { name: studentText, exact: true }).tap({ timeout: 15000 });
      }
      await expect(scene(page, 'sultanhani_inner')).toBeVisible({ timeout: 20000 });
    },
  },
];

async function openAndClosePressReader(page: Page, tab: 'e-Gazete' | 'e-Dergi') {
  await enterFromCourtyard(page, 'library', 'production_center');
  await act(page, ringStandPoint(HALL_DOORS.production_press));
  await expect(scene(page, 'production_press')).toBeVisible({ timeout: 20000 });
  await setWalkablePosition(page, ringStandPoint(PRESS_DISPLAY_POINT));
  await page.getByRole('button', { name: /Ekranı aç$/ }).tap({ timeout: 15000 });
  const reader = page.getByTestId('press-reader');
  await expect(reader).toBeVisible({ timeout: 15000 });
  await reader.getByRole('tab', { name: tab }).tap();
  await expect(reader.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
  const close = reader.getByRole('button', { name: PRESS_READER_TEXT.close, exact: true });
  await expect(close).toBeInViewport({ ratio: 1 });
  await close.tap({ timeout: 5000 });
  await expect(reader).toHaveCount(0);
}

/** Dört masası tamamlanmış 3. sınıf öğrencisi: akıllı tahta Sultanhanı'na ışınlar. */
async function enterSultanhani(page: Page) {
  await page.goto('/');
  await page.evaluate(() => {
    const now = new Date().toISOString();
    localStorage.setItem('dek_campus_v1_state', JSON.stringify({
      schemaVersion: 1, hasSeenGate: false, hasCompletedOnboarding: true, discoveryPreference: 'independent',
      selectedGrade: 3, hasCompletedGuidedTour: true, speechEnabled: false,
      missionProgressByKey: {
        'kapilarin-anlattigi-hikaye::grade-3': {
          missionId: 'kapilarin-anlattigi-hikaye', missionVersion: '1.0.0', grade: 3, currentStage: 'paylas',
          completedStages: ['kesfet', 'ogren', 'uret', 'paylas'],
          selections: {
            selectedDoorIds: ['greetings-table'], inspectedCampusGate: true, observationNotes: {},
            matchedVocabularyIds: ['vocab-hello'], matchedExampleSentence: true, doorName: 'Selamlaşma Masası',
            writtenText: 'Good morning!', usedEnglishWords: ['Good'],
          },
          draftArtifactId: null, savedArtifactId: null, artifactSavedAt: null, selfEvaluation: null,
          completed: false, completedAt: null, updatedAt: now,
        },
      },
      lastActiveMissionKey: 'kapilarin-anlattigi-hikaye::grade-3', updatedAt: now,
    }));
    localStorage.removeItem('dek_campus_migrated_v1');
  });
  await page.reload();
  await finishWalkableEntry(page);
  await act(page, COURTYARD_DOORS.english.approach);
  await expect(scene(page, 'classroom')).toBeVisible({ timeout: 20000 });
  await act(page, ringStandPoint(CLASSROOM_POINTS.smartBoard));
  await expect(scene(page, 'sultanhani_square')).toBeVisible({ timeout: 20000 });
}

for (const size of [{ width: 412, height: 915 }, { width: 844, height: 390 }]) {
  test.describe(`telefon ${size.width}×${size.height}`, () => {
    test('her sahnede Menü açılır; ilk satır çıkıştır, örtülmez ve çalışır', async ({ browser, baseURL }) => {
      test.setTimeout(900_000);
      const failures: string[] = [];
      for (const stop of STOPS) {
        await test.step(stop.name, async () => {
          // Her sahne temiz bir öğrenciyle başlar; bir sahnedeki hata diğerlerini etkilemez.
          const context = await browser.newContext({
            baseURL, viewport: size, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
          });
          const page = await context.newPage();
          try {
            await stop.enter(page);
            await leaveThroughMenu(page, stop.exit, stop.from);
          } catch (error) {
            failures.push(`${stop.name}: ${String((error as Error).message).replace(new RegExp(String.fromCharCode(27) + '\\[[0-9;]*m', 'g'), '').replace(/\n+/g, ' ').slice(0, 300)}`);
          } finally {
            await context.close();
          }
        });
      }
      console.log(`${size.width}x${size.height}: ${STOPS.length} sahne, hata ${failures.length}\n${failures.join('\n')}`);
      expect(failures, failures.join('\n')).toEqual([]);
    });
  });
}
