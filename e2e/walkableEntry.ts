import { expect, type Locator, type Page } from '@playwright/test';
import { COURTYARD_DOORS, FEET_OFFSET } from '../src/data/interactionPoints';
import { PHONE_UI_TEXT } from '../src/data/mobileUiContent';
import { PHONE_LAYOUT_QUERY } from '../src/features/walkable/phoneLayout';
import type { WalkableCanvasEngine } from '../src/features/walkable/engine/WalkableCanvasEngine';
import type { Position } from '../src/features/walkable/types';

export async function finishWalkableEntry(page: Page, character = 'Ece') {
  const canvas = page.getByTestId('walkable-canvas');
  const gate = page.getByRole('button', { name: 'Kapıyı Aç ve İçeri Gir', exact: true });
  const profileStart = page.getByTestId('start-learning-btn');
  const confirm = page.getByRole('button', { name: 'Bu karakterle devam et' });

  await expect(canvas.or(gate).or(profileStart).or(confirm).first()).toBeVisible({ timeout: 10000 });
  if (await gate.isVisible()) await gate.click();
  await expect(canvas.or(profileStart).or(confirm).first()).toBeVisible({ timeout: 10000 });
  if (await profileStart.isVisible()) {
    await page.getByTestId('alias-chip-Gezgin').click();
    await expect(page.getByRole('group', { name: 'Sınıf seçimi' })).toHaveCount(0);
    await profileStart.click();
  }

  await expect(canvas.or(confirm).first()).toBeVisible({ timeout: 10000 });
  // Cihazda birden çok profil varsa kapıdan sonra "Sen kimsin?" sorulur; etkin profille devam edilir.
  const activeProfile = page.getByRole('group', { name: 'Kayıtlı Öğrenci Profilleri' }).locator('[aria-pressed="true"]');
  if (await activeProfile.waitFor({ timeout: 400 }).then(() => true, () => false)) {
    await activeProfile.click();
    await expect(activeProfile).toHaveCount(0);
  }
  await expect(canvas.or(confirm).first()).toBeVisible({ timeout: 10000 });
  if (await confirm.isVisible()) {
    await page.getByRole('group', { name: 'Yürüyüş karakteri' }).getByText(character, { exact: true }).click();
    await expect(page.getByRole('radio', { name: character, exact: true })).toBeChecked();
    await confirm.click();
  }

  await expect(canvas).toBeVisible({ timeout: 10000 });
  await page.waitForFunction(() => Boolean((window as unknown as EngineWindow).__WALKABLE_ENGINE__));
}

interface EngineWindow {
  __WALKABLE_ENGINE__?: WalkableCanvasEngine;
}

/** Halkanın zemin merkezinden öğrencinin duracağı konumu üretir (halkalar ayak hizasıyla tanımlıdır). */
export function ringStandPoint(ring: Position): Position {
  return { x: ring.x, y: ring.y - FEET_OFFSET };
}

export async function setWalkablePosition(page: Page, position: Position) {
  await page.evaluate((point) => {
    const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
    if (!engine) throw new Error('Yürüyüş motoru hazır değil.');
    engine.setPosition(point);
  }, position);
}

export async function enterEnglishClassroom(page: Page) {
  await finishWalkableEntry(page);
  await setWalkablePosition(page, COURTYARD_DOORS.english.approach);
  // Avlu görselleri yüklenirken motor duraklatılmıştır; o sırada basılan düğme işlemez.
  await page.waitForFunction(() => {
    const engine = (window as unknown as EngineWindow).__WALKABLE_ENGINE__;
    return Boolean(engine && !engine.getIsPaused() && !engine.getInputDisabled());
  });
  await triggerZone(page, { prompt: 'İngilizce Sınıfına Gir' });
  await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 12000 });
}

/*
 * Telefon / masaüstü ortak yardımcıları. Düzen ölçütü uygulamanınkiyle aynıdır (PHONE_LAYOUT_QUERY):
 * telefonda sahne başlığı ve üst bar eylemleri "Menü" içinde, etkileşim sağ alttaki yuvarlak düğmededir.
 */
export function usesPhoneLayout(page: Page): Promise<boolean> {
  return page.evaluate((query) => window.matchMedia(query).matches, PHONE_LAYOUT_QUERY);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Telefon düğmesinin erişilebilir adı "Etiket: ipucu" ya da yalnız ipucudur. */
function phoneActionWith(page: Page, prompt: string | RegExp): Locator {
  const name = typeof prompt === 'string' ? new RegExp(`(^|: )${escapeRegExp(prompt)}$`) : prompt;
  return page.getByTestId('phone-action').and(page.getByRole('button', { name }));
}

/** Ekrandaki etkileşim ipucu: masaüstünde kart metni, telefonda yuvarlak düğmenin adı. */
export async function zonePrompt(page: Page, prompt: string | RegExp, options?: { exact: boolean }): Promise<Locator> {
  return (await usesPhoneLayout(page)) ? phoneActionWith(page, prompt) : page.getByText(prompt, options);
}

/** Dokunmatik ekranda "[E]" ipucu gösterilmez; büyük dokunmatik ekranda düğmenin adı ipuçsuzdur. */
export const INTERACT_BUTTON = /^Etkileşimi Başlat( \[E\])?$/;

interface ZoneButtonOptions {
  /** Telefonda düğmenin hangi noktaya ait olduğunu doğrular. */
  prompt: string | RegExp;
  /** Masaüstü kart düğmesinin adı; verilmezse `INTERACT_BUTTON`. */
  desktop?: string | RegExp | Locator;
}

export async function zoneButton(page: Page, { prompt, desktop = INTERACT_BUTTON }: ZoneButtonOptions): Promise<Locator> {
  if (await usesPhoneLayout(page)) return phoneActionWith(page, prompt);
  if (typeof desktop === 'string') {
    const label = desktop.replace(/\s*\[E\]$/, '');
    return page.getByRole('button', { name: new RegExp(`^${escapeRegExp(label)}( \\[E\\])?$`) });
  }
  return desktop instanceof RegExp ? page.getByRole('button', { name: desktop }) : desktop;
}

export async function triggerZone(page: Page, options: ZoneButtonOptions) {
  await (await zoneButton(page, options)).click();
}

export async function openPhoneMenu(page: Page): Promise<Locator> {
  const menu = page.getByTestId('phone-menu');
  await page.getByRole('button', { name: PHONE_UI_TEXT.menu, exact: true }).click();
  await expect(menu).toBeVisible();
  return menu;
}

export async function closePhoneMenu(page: Page) {
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('phone-menu')).toBeHidden();
}

export async function selectPhoneMenuItem(page: Page, name: string | RegExp) {
  const menu = await openPhoneMenu(page);
  await menu.getByRole('button', { name, exact: typeof name === 'string' }).click();
}

/** Telefonda çıkış adları üst bardakilerden yalnız büyük/küçük harfle ayrılır ("Avluya Dön"). */
const exitName = (name: string | RegExp) =>
  typeof name === 'string' ? new RegExp(`^${escapeRegExp(name)}$`, 'i') : name;

/** Çıkış eylemi: telefonda Menü'nün ilk satırı, masaüstünde üst çubuk düğmesi. */
export async function exitScene(page: Page, name: string | RegExp) {
  if (await usesPhoneLayout(page)) {
    const first = (await openPhoneMenu(page)).getByTestId('phone-menu-item').first();
    await expect(first).toHaveAccessibleName(exitName(name));
    await first.click();
    return;
  }
  await page.getByRole('button', { name, exact: typeof name === 'string' }).click();
}

export async function expectExit(page: Page, name: string | RegExp, available = true) {
  if (await usesPhoneLayout(page)) {
    const menu = await openPhoneMenu(page);
    if (available) await expect(menu.getByTestId('phone-menu-item').first()).toHaveAccessibleName(exitName(name));
    else await expect(menu.getByRole('button', { name: exitName(name) })).toHaveCount(0);
    await closePhoneMenu(page);
    return;
  }
  const button = page.getByRole('button', { name, exact: typeof name === 'string' });
  if (available) await expect(button).toBeVisible();
  else await expect(button).toHaveCount(0);
}

/** Sahne adı: masaüstünde rozet, telefonda Menü başlığı. */
export async function expectSceneTitle(page: Page, title: string, options?: { exact: boolean }) {
  if (await usesPhoneLayout(page)) {
    const menu = await openPhoneMenu(page);
    await expect(menu.getByRole('heading', { name: title, ...options })).toBeVisible();
    await closePhoneMenu(page);
    return;
  }
  await expect(page.getByText(title, options)).toBeVisible();
}

export async function expectActiveProfile(page: Page, alias: string) {
  if (await usesPhoneLayout(page)) {
    const menu = await openPhoneMenu(page);
    await expect(menu.getByRole('button', { name: alias, exact: true })).toBeVisible();
    await closePhoneMenu(page);
    return;
  }
  await expect(page.getByText(alias).first()).toBeVisible();
}

export async function openProfileSwitcher(page: Page, alias: string) {
  if (await usesPhoneLayout(page)) {
    await selectPhoneMenuItem(page, alias);
    return;
  }
  const button = page.getByRole('button', { name: new RegExp(alias, 'i') }).first();
  await expect(button).toBeVisible();
  await button.click();
}
