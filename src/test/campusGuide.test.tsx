import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';
import { COURTYARD_DOORS, COURTYARD_POINTS } from '@/src/data/interactionPoints';
import { WalkableControlsOverlay } from '@/src/features/walkable/components/WalkableControlsOverlay';

// Avlunun merkezi: havuz (x 700, y 574). Yön, kapının bu merkeze göre yerinden hesaplanır.
// 8 yönlü pusula: her yön ±22,5° aralıktır (Kuzey 0°, saat yönünde; ekranda yukarı = kuzey).
const CENTER = { x: 700, y: 574 };
const DIRECTIONS = ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'] as const;

function bearing(door: { x: number; thresholdY: number }): number {
  const degrees = (Math.atan2(door.x - CENTER.x, CENTER.y - door.thresholdY) * 180) / Math.PI;
  return (degrees + 360) % 360;
}

function compass(door: { x: number; thresholdY: number }): string {
  return DIRECTIONS[Math.floor(((bearing(door) + 22.5) % 360) / 45)];
}

function openGuide() {
  render(
    <MemoryRouter>
      <CampusProviders>
        <WalkableControlsOverlay
          activeZone={null}
          onTriggerInteraction={() => {}}
          onVirtualDirection={() => {}}
          unreachableMessage={null}
          currentScene="courtyard"
        />
      </CampusProviders>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Kampüs binaları ve yön rehberi' }));
  return screen.getByRole('heading', { name: 'Kampüs Yön Rehberi' }).closest('div[class*="border-2"]') as HTMLElement;
}

describe('Kampüs Yön Rehberi', () => {
  it('"Yakında" ve "Diğer Binalar" ifadesi kalmaz', () => {
    const panel = openGuide();
    expect(panel.textContent).not.toMatch(/Yakında/i);
    expect(panel.textContent).not.toMatch(/Diğer Binalar/i);
  });

  it('maddeler istenen sırada: İngilizce, Hayalden Gerçeğe, Yerden Göklere, Keşif ve Üretim Merkezi, Cami, Taç Kapısı', () => {
    const panel = openGuide();
    const titles = within(panel).getAllByRole('listitem').map((item) => item.querySelector('strong')?.textContent ?? '');
    expect(titles).toEqual([
      expect.stringContaining('İngilizce Öğreniyorum'),
      expect.stringContaining('Hayalden Gerçeğe'),
      expect.stringContaining(CAMPUS_BUILDING_NAMES.observatory),
      expect.stringContaining(CAMPUS_BUILDING_NAMES.library),
      expect.stringContaining(CAMPUS_BUILDING_NAMES.missions),
      expect.stringContaining('Kampüs Taç Kapısı'),
    ]);
    expect(CAMPUS_BUILDING_NAMES.library).toBe('Keşif ve Üretim Merkezi');
    expect(CAMPUS_BUILDING_NAMES.missions).toBe('Kızıl Minareli Cami');
  });

  it('iki yeni bina AÇIK olarak, açıklamalarıyla yazılır', () => {
    const panel = openGuide();
    const items = within(panel).getAllByRole('listitem');
    expect(items[3]).toHaveTextContent('Keşif ve Üretim Merkezi (Kuzey — AÇIK):');
    expect(items[3]).toHaveTextContent('Gezi ve Keşif Kulübü (Geziyi Planla, Gezi Yap), Tasarım Atölyesi ve Basın ve Yayın Kulübü.');
    expect(items[4]).toHaveTextContent('Kızıl Minareli Cami (Doğu — AÇIK):');
    expect(items[4]).toHaveTextContent('Avlu ve harimde 11 duraklı konuşan cami gezisi ve Cami Haritası.');
    expect(items[5]).toHaveTextContent('Kampüs Taç Kapısı (Güney — ÇIKIŞ):');
  });

  it('yazılan yönler kapı koordinatlarından hesaplanan yönlerle aynıdır', () => {
    const panel = openGuide();
    const text = panel.textContent ?? '';
    const expected: [string, { x: number; thresholdY: number }][] = [
      ['İngilizce Öğreniyorum', COURTYARD_DOORS.english],
      ['Hayalden Gerçeğe', COURTYARD_DOORS.discovery],
      [CAMPUS_BUILDING_NAMES.observatory, COURTYARD_DOORS.observatory],
      [CAMPUS_BUILDING_NAMES.library, COURTYARD_DOORS.library],
      [CAMPUS_BUILDING_NAMES.missions, COURTYARD_DOORS.mosque],
      ['Kampüs Taç Kapısı', { x: COURTYARD_POINTS.exitGate.x, thresholdY: COURTYARD_POINTS.exitGate.y }],
    ];
    // Açılar: İngilizce ≈50°, Hayalden Gerçeğe ≈304°, Yerden Göklere ≈250°, Keşif ≈351°, Cami ≈103°, Taç Kapısı 180°.
    expect(compass(COURTYARD_DOORS.library)).toBe('Kuzey');
    expect(compass(COURTYARD_DOORS.mosque)).toBe('Doğu');
    for (const [name, door] of expected) {
      expect(text).toContain(`${name} (${compass(door)} —`);
    }
  });
});
