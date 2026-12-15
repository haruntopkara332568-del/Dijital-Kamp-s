import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { KABE_TOUR, streetViewEmbedUrl, type TourArrow, type VirtualTour } from '@/src/data/virtualTours';

// Görüntüleyici (WebGL) jsdom'da çalışmaz; yerine durağın oklarını düğme olarak gösteren bir kopya kullanılır.
vi.mock('@/src/features/virtual-tours/PanoramaViewer', () => ({
  PanoramaViewer: ({ tour, stopId, onArrow }: { tour: VirtualTour; stopId: string; onArrow: (arrow: TourArrow) => void }) => (
    <div data-testid="panorama">
      {tour.stops.find((stop) => stop.id === stopId)?.arrows.map((arrow) => (
        <button key={arrow.to} type="button" onClick={() => onArrow(arrow)}>{`Git ${arrow.to}`}</button>
      ))}
    </div>
  ),
}));

const { VirtualToursView } = await import('@/src/features/virtual-tours/VirtualToursView');

const REAL_VIEW = 'Gerçek 360° görünüm';

describe('Kâbe gezisi: gerçek 360° görünüm verisi', () => {
  it('Giriş, Avludan Kâbe ve Safa ile Merve duraklarında Google Haritalar görünümü var', () => {
    expect(KABE_TOUR.stops.filter((stop) => stop.streetView).map((stop) => stop.id))
      .toEqual(['durak-2', 'durak-3', 'durak-8']);
    for (const stop of KABE_TOUR.stops) {
      if (!stop.streetView) continue;
      expect(stop.streetView.credit.trim()).not.toBe('');
      expect(stop.streetView.captured).toMatch(/\d{4}$/);
      // Mescid-i Haram çevresinde olmalı.
      expect(stop.streetView.lat).toBeCloseTo(21.42, 1);
      expect(stop.streetView.lng).toBeCloseTo(39.83, 1);
    }
  });

  it('yerleştirme adresi Google Haritalar biçiminde; kimlik doğru sarılır', () => {
    const avlu = KABE_TOUR.stops.find((stop) => stop.id === 'durak-3')!.streetView!;
    expect(streetViewEmbedUrl(avlu)).toBe(
      'https://www.google.com/maps/embed?pb=!4v1797322816359!6m8!1m7!1sCAoSFkNJSE0wb2dLRUlDQWdJRDRpZHF6ZEE.' +
      '!2m2!1d21.42246081899177!2d39.82649197537432!3f263!4f11!5f0.78');
    const giris = KABE_TOUR.stops.find((stop) => stop.id === 'durak-2')!.streetView!;
    expect(streetViewEmbedUrl(giris)).toContain('!1sCAoSF0NJSE0wb2dLRUlDQWdJQzR4ckhzNVFF!2m2');
  });
});

describe('Kâbe gezisi: gerçek 360° görünüm ekranı', () => {
  it('düğme yalnız görünümü olan durakta çıkar; çerçeve düğmeye basınca yüklenir ve Kapat ile kapanır', () => {
    render(<MemoryRouter><VirtualToursView tourId="kabe" exitLabel="Camiye dön" onExit={() => {}} /></MemoryRouter>);
    expect(screen.queryByRole('button', { name: REAL_VIEW })).not.toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Git durak-2' }));
    fireEvent.click(screen.getByRole('button', { name: REAL_VIEW }));
    const dialog = screen.getByRole('dialog', { name: "Gerçek 360° görünüm: Mescid-i Haram'a Giriş" });
    const frame = within(dialog).getByTitle("Mescid-i Haram'a Giriş: Google Haritalar 360° görünümü");
    expect(frame.getAttribute('src')).toMatch(/^https:\/\/www\.google\.com\/maps\/embed\?pb=/);
    expect(within(dialog).getByText('Fotoğraf: Afyan Mat Rawi, Ağustos 2017. Kaynak: Google Haritalar.')).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Kapat' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('Esc kapatır; durak değişince görünüm kapanır', () => {
    render(<MemoryRouter><VirtualToursView tourId="kabe" exitLabel="Camiye dön" onExit={() => {}} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Git durak-2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Git durak-3' }));
    fireEvent.click(screen.getByRole('button', { name: REAL_VIEW }));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Git durak-4' }));
    expect(screen.queryByRole('button', { name: REAL_VIEW })).not.toBeInTheDocument();
  });
});
