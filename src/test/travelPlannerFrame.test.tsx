import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { PRODUCTION_TRAVEL_STATE } from '@/src/data/productionCenter';
import { LearningAreaView } from '@/src/features/learning-areas/LearningAreaView';

const renderPlanner = () => render(
  <MemoryRouter initialEntries={[{ pathname: '/alan/gezi-ve-kesif', state: { ...PRODUCTION_TRAVEL_STATE, travelMode: 'planla' } }]}>
    <CampusProviders>
      <LearningAreaView areaId="gezi-ve-kesif" />
    </CampusProviders>
  </MemoryRouter>,
);

describe('Geziyi Planla (Rota Aksaray)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('yeni pencereye izin verir, açılmazsa hata ekranı ve Tekrar dene sunar', async () => {
    vi.useFakeTimers();
    let reachable = false;
    vi.stubGlobal('Image', class {
      onload?: () => void;
      onerror?: () => void;
      set src(_value: string) { queueMicrotask(() => (reachable ? this.onload?.() : this.onerror?.())); }
    });
    renderPlanner();
    const frame = screen.getByTitle('Rota Aksaray');
    expect((frame.getAttribute('sandbox') ?? '').split(/\s+/)).toEqual(expect.arrayContaining(['allow-popups']));
    expect(screen.getByText('Rota Aksaray yükleniyor…')).toBeInTheDocument();

    // Engelli sayfada da `load` gelir; hata ekranı yine çıkmalı.
    fireEvent.load(frame);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(screen.getByRole('alert')).toHaveTextContent('Rota Aksaray açılamadı');

    reachable = true;
    fireEvent.click(screen.getByRole('button', { name: 'Tekrar dene' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    fireEvent.load(screen.getByTitle('Rota Aksaray'));
    await act(async () => { await vi.advanceTimersByTimeAsync(12_000); });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText('Rota Aksaray yükleniyor…')).not.toBeInTheDocument();
  });
});
