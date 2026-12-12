import { expect, type Page } from '@playwright/test';
import { COURTYARD_DOORS, OBSERVATORY_POINTS } from '../src/data/interactionPoints';
import { finishWalkableEntry, ringStandPoint, setWalkablePosition } from './walkableEntry';

export const STOPS = ['takimyildiz', 'sicaklik', 'derinlik', 'isik'] as const;

/** Kampüsten Gözlemevi'ne girip Gökyüzünün Ressamı katmanını açar; iframe'i döndürür. */
export async function openSkyPainter(page: Page) {
  await page.goto('/');
  await finishWalkableEntry(page);
  const press = async (position: { x: number; y: number }, opened: () => Promise<void>) => {
    await setWalkablePosition(page, position);
    // Motor hazır olmadan basılan tuş yok sayılır; açılana kadar yinelenir.
    await expect(async () => {
      await page.keyboard.press('e');
      await opened();
    }).toPass({ timeout: 30000, intervals: [1000] });
  };
  await press(COURTYARD_DOORS.observatory.approach, () =>
    expect(page.locator('[data-scene="observatory_classroom"]')).toBeVisible({ timeout: 5000 }));
  await press(ringStandPoint(OBSERVATORY_POINTS.starsConstellations), () =>
    expect(page.getByTestId('sky-painter-overlay')).toBeVisible({ timeout: 3000 }));
  const frame = page.frameLocator('iframe[title="Gökyüzünün Ressamı"]');
  await expect(frame.locator('#durak-cubugu button')).toHaveCount(STOPS.length, { timeout: 30000 });
  return frame;
}
