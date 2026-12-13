import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PRESS_CLUB_SCREENS } from '@/src/data/pressClub';
import { PRESS_GAZETTE } from '@/src/data/pressPublications';
import {
  PRESS_SCREEN_FADE_MS,
  PRESS_SCREEN_HEADLINE,
  PRESS_SCREEN_PHOTOS,
  PRESS_SCREEN_SLIDE_MS,
  PRESS_SCREEN_SOURCE,
  PRESS_SCREENS,
  pressScreenSlideIndex,
} from '@/src/data/pressScreens';
import { TUZ_GOLU_TOUR } from '@/src/data/virtualTours';
import { pressScreenTiming, wrapLines } from '@/src/features/walkable/engine/pressClubScreens';

describe('Basın ve Yayın Kulübü ekranları', () => {
  it('kulüpteki her ekranın üstüne çizilecek bir içerik tanımı vardır', () => {
    expect(PRESS_SCREENS.map((screen) => screen.id).sort())
      .toEqual(PRESS_CLUB_SCREENS.map((screen) => screen.id).sort());
  });

  it('ekran köşeleri oda fotoğrafının içinde kalır', () => {
    for (const screen of PRESS_SCREENS) {
      for (const corner of screen.quad) {
        expect(corner.x).toBeGreaterThanOrEqual(0);
        expect(corner.x).toBeLessThanOrEqual(PRESS_SCREEN_SOURCE.width);
        expect(corner.y).toBeGreaterThanOrEqual(0);
        expect(corner.y).toBeLessThanOrEqual(PRESS_SCREEN_SOURCE.height);
      }
    }
  });

  it('manşet e-Gazete’deki Tuz Gölü haberinden gelir', () => {
    expect(PRESS_GAZETTE.articles).toContain(PRESS_SCREEN_HEADLINE);
    expect(PRESS_SCREEN_HEADLINE.title).toContain('Tuz Gölü');
  });

  it('dönen fotoğraflar Tuz Gölü gezisinin duraklarıdır ve dosyaları vardır', () => {
    expect(PRESS_SCREEN_PHOTOS).toHaveLength(TUZ_GOLU_TOUR.stops.length);
    PRESS_SCREEN_PHOTOS.forEach((photo, index) => {
      const stop = TUZ_GOLU_TOUR.stops[index];
      expect(photo.label).toBe(`Durak ${index + 1} · ${stop.title}`);
      expect(photo.fact).toBe(stop.learned);
      expect(existsSync(resolve(process.cwd(), 'public', photo.src.replace(/^\//, '')))).toBe(true);
    });
  });

  it('fotoğraf ekranları aynı anda farklı durakları gösterir ve sırayla döner', () => {
    const photoScreens = PRESS_SCREENS.filter((screen) => screen.layout !== 'fact');
    for (let slide = 0; slide < PRESS_SCREEN_PHOTOS.length; slide++) {
      const shown = photoScreens.map((screen) => pressScreenSlideIndex(screen, slide));
      expect(new Set(shown).size).toBe(shown.length);
    }
    const lead = PRESS_SCREENS[0];
    const order = Array.from({ length: PRESS_SCREEN_PHOTOS.length + 1 }, (_, slide) => pressScreenSlideIndex(lead, slide));
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 0]);
  });

  it('geçiş sakin modda anlıktır', () => {
    const justChanged = PRESS_SCREEN_SLIDE_MS + PRESS_SCREEN_FADE_MS / 2;
    expect(pressScreenTiming(justChanged, false)).toEqual({ slideNumber: 1, fade: 0.5 });
    expect(pressScreenTiming(justChanged, true)).toEqual({ slideNumber: 1, fade: 1 });
    expect(pressScreenTiming(0, false)).toEqual({ slideNumber: 0, fade: 1 });
  });

  it('uzun metni satırlara böler ve sığmayanı üç noktayla bitirir', () => {
    const measure = (text: string) => text.length;
    expect(wrapLines(measure, 'Su buharlaşınca geriye tuz kalır.', 16, 3))
      .toEqual(['Su buharlaşınca', 'geriye tuz', 'kalır.']);
    const cut = wrapLines(measure, 'bir iki üç dört beş altı yedi', 8, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1].endsWith('…')).toBe(true);
  });
});
