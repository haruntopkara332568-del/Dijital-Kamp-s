import { expect, type Page } from '@playwright/test';
import { COURTYARD_DOORS, FEET_OFFSET } from '../src/data/interactionPoints';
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
  // Masaüstünde kart düğmesi, telefonda sağ alttaki yuvarlak düğme.
  const desktop = page.getByRole('button', { name: 'Etkileşimi Başlat [E]', exact: true });
  const phone = page.getByRole('button', { name: 'İçeri gir: İngilizce Sınıfına Gir', exact: true });
  await desktop.or(phone).click();
  await expect(page.locator('[data-scene="classroom"]')).toBeVisible({ timeout: 12000 });
}
