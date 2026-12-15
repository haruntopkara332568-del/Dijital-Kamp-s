import { beforeAll, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { MemoryRouter } from 'react-router';
import { getVirtualTour, KABE_TOUR, photoFrame, stopImageUrls, toViewerYaw, VIRTUAL_TOURS } from '@/src/data/virtualTours';
import { MOSQUE_PANEL_TEXT } from '@/src/data/mosque';
import type { MosqueNarration } from '@/src/features/walkable/useMosqueNarration';

// Görüntüleyici (WebGL) jsdom'da çalışmaz; yerine durak kimliğini gösteren bir kopya kullanılır.
vi.mock('@/src/features/virtual-tours/PanoramaViewer', () => ({
  PanoramaViewer: ({ stopId }: { stopId: string }) => <div data-testid="panorama">{stopId}</div>,
}));

const { VirtualToursView } = await import('@/src/features/virtual-tours/VirtualToursView');
const { MosqueStopActivities } = await import('@/src/features/walkable/components/MosqueHallActivities');

const text = MOSQUE_PANEL_TEXT.compass;

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) { this.removeAttribute('open'); };
});

function narrationProbe() {
  return {
    enabled: true, hasVoice: true, status: null,
    play: vi.fn<MosqueNarration['play']>(() => false),
    stop: vi.fn(), setQuiet: vi.fn(), toggle: vi.fn(), pauseStory: vi.fn(),
  } satisfies MosqueNarration;
}

describe('Kâbe gezi verisi', () => {
  it('8 durak, fotoğraf yolları public/gezi/kabe altında; Gezi Yap listesinde yok ama kimlikle bulunur', () => {
    expect(KABE_TOUR.stops.map((stop) => stop.title)).toEqual([
      "Mescid-i Haram'ın Haritası", "Mescid-i Haram'a Giriş", 'Avludan Kâbe', "Hacerü'l-Esved Köşesi",
      "Kâbe'nin Kapısı", 'Makam-ı İbrahim', 'Zemzem', 'Safa ile Merve',
    ]);
    expect(KABE_TOUR.stops.map((stop) => stop.id)).toEqual(
      ['durak-1', 'durak-2', 'durak-3', 'durak-4', 'durak-5', 'durak-6', 'durak-7', 'durak-8']);
    expect(stopImageUrls(KABE_TOUR, 'durak-1').standard).toBe('/gezi/kabe/durak-1.jpg');
    expect(KABE_TOUR.imageDir + KABE_TOUR.coverImage).toBe('/gezi/kabe/kapak.jpg');
    expect(VIRTUAL_TOURS).not.toContain(KABE_TOUR);
    expect(getVirtualTour('kabe')).toBe(KABE_TOUR);
  });

  it('oklar komşu duraklara gider; her durakta görev, öğrendiklerim ve en az bir bilgi kartı var', () => {
    KABE_TOUR.stops.forEach((stop, index) => {
      const next = KABE_TOUR.stops[index + 1];
      const previous = KABE_TOUR.stops[index - 1];
      expect(stop.arrows.map(({ to }) => to)).toEqual([...(next ? [next.id] : []), ...(previous ? [previous.id] : [])]);
      expect(stop.infos.length).toBeGreaterThan(0);
      for (const info of stop.infos) {
        expect(info.yaw).toBeGreaterThanOrEqual(0);
        expect(info.yaw).toBeLessThan(360);
      }
      expect(stop.task.trim()).not.toBe('');
      expect(stop.learned.trim()).not.toBe('');
    });
  });

  it('giriş tam tur panorama, diğer duraklar düz fotoğraf; oklar ve bilgi noktaları fotoğrafın içinde kalır', () => {
    expect(KABE_TOUR.stops.filter((stop) => !stop.photo).map((stop) => stop.id)).toEqual(['durak-2']);
    for (const stop of KABE_TOUR.stops) {
      if (!stop.photo) continue;
      const { haov, vaov } = stop.photo!;
      for (const point of [...stop.arrows, ...stop.infos]) {
        expect(Math.abs(toViewerYaw(point.yaw))).toBeLessThanOrEqual(haov / 2);
        expect(Math.abs(point.pitch)).toBeLessThanOrEqual(vaov / 2);
      }
    }
  });

  it('fotoğraf çerçevesi en/boy oranını korur', () => {
    expect(photoFrame(4096, 3072)).toEqual({ haov: 90, vaov: 67.5 });
    expect(photoFrame(3072, 4096)).toEqual({ haov: 67.5, vaov: 90 });
  });
});

describe('Kâbe gezisi ekranı', () => {
  it('liste atlanır, Durak 1 açılır; çıkış düğmesi "Camiye dön"', () => {
    const onExit = vi.fn();
    render(<MemoryRouter><VirtualToursView tourId="kabe" exitLabel="Camiye dön" onExit={onExit} /></MemoryRouter>);
    expect(screen.queryByRole('heading', { name: 'Sanal Geziler' })).not.toBeInTheDocument();
    expect(screen.getByTestId('panorama')).toHaveTextContent('durak-1');
    expect(screen.getByText("Durak 1 / 8 — Mescid-i Haram'ın Haritası")).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Masadan Çık' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Camiye dön' }));
    expect(onExit).toHaveBeenCalledOnce();
  });

  it('camide pusula görevinden sonra "Kâbe\'ye git" etkin; basınca gezi açılır, "Camiye dön" kapatır', async () => {
    const narration = narrationProbe();
    render(
      <MemoryRouter>
        <MosqueStopActivities
          activity="compass" onLeave={vi.fn()} onVisual={vi.fn()} tileCompleted={false} onTileComplete={vi.fn()}
          onComplete={vi.fn()} narration={narration}
          audio={{ enabled: false, listen: vi.fn(async () => true), stopTone: vi.fn(), startListeningAmbience: vi.fn() }}
          anchors={createRef()}
        />
      </MemoryRouter>,
    );
    for (let turn = 0; turn < 72 && !screen.queryByText(text.explanation); turn++) {
      fireEvent.click(screen.getByRole('button', { name: text.check }));
      if (screen.queryByText(text.explanation)) break;
      fireEvent.click(screen.getByRole('button', { name: text.left }));
    }
    expect(screen.getByText(text.explanation)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: text.goals[0] }));

    const visit = screen.getByRole('button', { name: text.visit });
    expect(visit).toBeEnabled();
    expect(visit).toHaveAccessibleDescription(text.visitNote);
    fireEvent.click(visit);
    expect(narration.stop).toHaveBeenCalled();

    const panorama = await screen.findByTestId('panorama');
    expect(panorama).toHaveTextContent('durak-1');
    expect(panorama.closest('dialog')).not.toBeNull();
    expect(within(document.body).getByText("Durak 1 / 8 — Mescid-i Haram'ın Haritası")).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: text.visitExit })); });
    expect(screen.queryByTestId('panorama')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: text.visit })).toBeInTheDocument();
  });
});
