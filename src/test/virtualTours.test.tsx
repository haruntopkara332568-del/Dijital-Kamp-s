import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import {
  arrowLabel, stopImageUrls, toDataYaw, toViewerYaw, TUZ_GOLU_TOUR, VIRTUAL_TOURS,
} from '@/src/data/virtualTours';
import {
  emptyTourProgress, hasResumableProgress, loadTourProgress, saveTourProgress,
} from '@/src/services/virtualTourProgress';
import { deleteStudentProfile, getVirtualTourProgressKey } from '@/src/services/storage';

// Görüntüleyici (WebGL) jsdom'da çalışmaz; yerine durak kimliğini gösteren bir kopya kullanılır.
vi.mock('@/src/features/virtual-tours/PanoramaViewer', () => ({
  PanoramaViewer: ({ stopId }: { stopId: string }) => <div data-testid="panorama">{stopId}</div>,
}));

const { VirtualToursView } = await import('@/src/features/virtual-tours/VirtualToursView');

describe('Tuz Gölü gezi verisi', () => {
  const tour = TUZ_GOLU_TOUR;

  it('6 durak, durak-1 … durak-6, kapak 6. durak', () => {
    expect(tour.stops.map((stop) => stop.id)).toEqual(['durak-1', 'durak-2', 'durak-3', 'durak-4', 'durak-5', 'durak-6']);
    expect(tour.coverStopId).toBe('durak-6');
    expect(VIRTUAL_TOURS).toContain(tour);
  });

  it('oklar komşu duraklara gider; ileri ok önde, geri ok arkada ve yerde durur', () => {
    tour.stops.forEach((stop, index) => {
      const next = tour.stops[index + 1];
      const previous = tour.stops[index - 1];
      expect(stop.arrows.map(({ to }) => to)).toEqual([
        ...(next ? [next.id] : []),
        ...(previous ? [previous.id] : []),
      ]);
      for (const arrow of stop.arrows) {
        // Fotoğraflardaki yürüme yolları önde (0°) ve arkada (180°).
        expect(arrow.yaw).toBe(arrow.to === next?.id ? 0 : 180);
        expect(arrow.pitch).toBeLessThanOrEqual(-20);
        expect(arrow.pitch).toBeGreaterThanOrEqual(-60);
      }
      for (const info of stop.infos) {
        expect(info.yaw).toBeGreaterThanOrEqual(0);
        expect(info.yaw).toBeLessThan(360);
        expect(Math.abs(info.pitch)).toBeLessThanOrEqual(45);
      }
      expect(stop.task.length).toBeGreaterThan(0);
      expect(stop.learned.length).toBeGreaterThan(0);
    });
  });

  it('bilgi noktalarının sayısı ve başlıkları verilen metinle aynı', () => {
    expect(tour.stops.map((stop) => stop.infos.map((info) => info.title))).toEqual([
      ['Tuz Gölü Nerede?', 'Tuzcul Bitkiler'],
      ['Tuz Nasıl Oluşur?', 'Gölde Yürümek'],
      ['Su Neden Pembe?'],
      ['Tuz Havuzları', 'Sofralarımızdaki Tuz'],
      ['Flamingoların Yuvası', 'Koruma Alanı'],
      ['Gölü Koruyalım'],
    ]);
  });

  it('açı dönüşümü: 0–360° veri ⇄ −180…180° görüntüleyici', () => {
    expect(toViewerYaw(0)).toBe(0);
    expect(toViewerYaw(90)).toBe(90);
    expect(toViewerYaw(180)).toBe(180);
    expect(toViewerYaw(270)).toBe(-90);
    expect(toDataYaw(-90)).toBe(270);
    expect(toDataYaw(-180)).toBe(180);
  });

  it('görsel yolları ve ok etiketleri', () => {
    expect(stopImageUrls(tour, 'durak-3')).toEqual({
      standard: '/gezi/tuz-golu/durak-3.jpg', large: '/gezi/tuz-golu/durak-3-8k.jpg',
    });
    expect(arrowLabel(tour, 'durak-3')).toBe('Durak 3: Pembe Su');
  });
});

describe('Gezi ilerlemesi', () => {
  beforeEach(() => localStorage.clear());

  it('profile bağlı kaydedilir, bozuk veriyi ayıklar, profil silinince temizlenir', async () => {
    const tour = TUZ_GOLU_TOUR;
    expect(loadTourProgress('p1', tour)).toBeNull();
    expect(hasResumableProgress(tour, emptyTourProgress(tour))).toBe(false);
    saveTourProgress('p1', tour, { lastStopId: 'durak-3', visited: ['durak-1', 'durak-2', 'durak-3'], completed: ['durak-1'], badge: false });
    const loaded = loadTourProgress('p1', tour)!;
    expect(loaded.lastStopId).toBe('durak-3');
    expect(hasResumableProgress(tour, loaded)).toBe(true);
    expect(loadTourProgress('p2', tour)).toBeNull();

    localStorage.setItem(getVirtualTourProgressKey('p1', tour.id),
      JSON.stringify({ lastStopId: 'yok', visited: ['durak-2', 7, 'durak-9'], completed: 'x', badge: 'evet' }));
    expect(loadTourProgress('p1', tour)).toEqual({ lastStopId: 'durak-1', visited: ['durak-2', 'durak-1'], completed: [], badge: false });
    localStorage.setItem(getVirtualTourProgressKey('p1', tour.id), '{bozuk');
    expect(loadTourProgress('p1', tour)).toBeNull();

    saveTourProgress('p1', tour, emptyTourProgress(tour));
    await deleteStudentProfile('p1');
    expect(localStorage.getItem(getVirtualTourProgressKey('p1', tour.id))).toBeNull();
  });
});

describe('Sanal Geziler ekranı', () => {
  it('liste → Başla → Durak 1; Düşündüm görevi tamamlar; Masadan Çık her ekranda', () => {
    const onExit = vi.fn();
    render(<MemoryRouter><VirtualToursView onExit={onExit} /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Sanal Geziler' })).toBeInTheDocument();
    expect(screen.getByText('6 durak')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Masadan Çık' }));
    expect(onExit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Tuz Gölü Sanal Gezisi: Başla' }));
    expect(screen.getByTestId('panorama')).toHaveTextContent('durak-1');
    expect(screen.getByText('Durak 1 / 6 — Bozkırdan Göle İlk Bakış')).toBeInTheDocument();
    expect(screen.getByText('Etrafında kaç ağaç görüyorsun? Sence neden?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Düşündüm' }));
    expect(screen.getByText('Düşündün, harika!')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Durak 1: Bozkırdan Göle İlk Bakış, tamamlandı' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Durak 2: Beyaz Tuz Düzlüğü, henüz ziyaret edilmedi' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Masadan Çık' }));
    expect(onExit).toHaveBeenCalledTimes(2);
  });
});
