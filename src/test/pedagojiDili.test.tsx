import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { CampusProviders } from '@/src/app/CampusProviders';
import { ARCHITECT_STEP_INSTRUCTIONS } from '@/src/data/architectExperienceConfig';
import { EARTH_SUN_MOON_UI_COPY } from '@/src/data/earthSunMoonActivity';
import { FIREFIGHTER_DRILL } from '@/src/data/firefighterStationContent';
import { ProfileSelectionModal } from '@/src/features/profile/ProfileSelectionModal';
import { STUDENT_ALIASES } from '@/src/types/campus';

/** Kaynak metinler: yorumlar da taranır, bu yüzden yalnız simgelere ve sayaç kalıbına bakılır. */
const sources = import.meta.glob('../features/**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('Pedagoji dili', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('yeni profilde yazı alanı yoktur; yalnız hazır takma adlar seçilir', () => {
    render(<MemoryRouter><CampusProviders><ProfileSelectionModal open onClose={() => undefined} initialMode="create" /></CampusProviders></MemoryRouter>);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    for (const alias of STUDENT_ALIASES) expect(screen.getByTestId(`alias-chip-${alias}`)).toBeInTheDocument();
  });

  it('ekran kodunda kupa ve kutlama simgesi, "(n/4)" sayacı yoktur', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(50);
    for (const [path, text] of Object.entries(sources)) {
      expect(text, path).not.toMatch(/🏆|🏅|🎉|🌟/u);
      expect(text, path).not.toMatch(/\}\/4\)/);
    }
  });

  it('Mimar, İtfaiyeci ve Kısa Pekiştirme metinlerinde sayaç ve "yanlış" yoktur', () => {
    const text = JSON.stringify([ARCHITECT_STEP_INSTRUCTIONS, FIREFIGHTER_DRILL, EARTH_SUN_MOON_UI_COPY]);
    expect(text).not.toMatch(/\d\/\d/);
    expect(text).not.toMatch(/yanlış|tebrikler/i);
  });
});
