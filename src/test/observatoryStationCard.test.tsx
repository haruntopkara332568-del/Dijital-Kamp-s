import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OBSERVATORY_STATIONS } from '@/src/data/observatoryClassroomConfig';
import { ObservatoryStationCard } from '@/src/features/walkable/components/ObservatoryClassroomOverlay';

describe('Gözlemevi istasyon bilgi kartı', () => {
  it('açılınca odak karta girer, kart ekran yüksekliğini aşmaz ve kapanınca odak geri döner', () => {
    const station = OBSERVATORY_STATIONS.find((item) => !item.comingSoon) ?? OBSERVATORY_STATIONS[0];
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const onClose = vi.fn();
    const { rerender } = render(<ObservatoryStationCard station={station} onClose={onClose} />);

    const close = screen.getByRole('button', { name: 'Panoyu kapat' });
    expect(close).toHaveFocus();
    const panel = screen.getByTestId('observatory-station-card').firstElementChild as HTMLElement;
    expect(panel.className).toContain('max-h-[calc(100dvh-2rem)]');
    expect(panel.className).toContain('overflow-y-auto');

    fireEvent.click(close);
    expect(onClose).toHaveBeenCalled();
    rerender(<ObservatoryStationCard station={null} onClose={onClose} />);
    expect(opener).toHaveFocus();
    opener.remove();
  });
});
