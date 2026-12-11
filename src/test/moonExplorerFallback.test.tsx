import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// Ay Gezgini parçası hiç gelmiyormuş gibi: bileşen sonsuza dek askıda kalır (Suspense yedeği görünür).
vi.mock('@/src/features/walkable/components/MoonExplorerView', () => ({
  MoonExplorerView: () => {
    throw new Promise(() => {});
  },
}));

import { EarthSunMoonModal } from '@/src/features/walkable/components/EarthSunMoonModal';

describe('Dünya, Güneş ve Ay: Ay Gezgini parçası yüklenirken', () => {
  it('boş alan yerine "Ay yükleniyor…" göstergesi görünür', async () => {
    render(<EarthSunMoonModal isOpen onClose={() => {}} />);
    fireEvent.click(screen.getByTestId('celestial-tab-moon'));
    const status = await screen.findByText('Ay yükleniyor…');
    expect(status.closest('[role="status"]')).toHaveAttribute('aria-live', 'polite');
  });
});
