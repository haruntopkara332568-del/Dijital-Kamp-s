import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LIFT_ROOMS } from '@/src/data/liftRooms';
import { WorkshopTablePanel } from '@/src/features/walkable/components/WorkshopTablePanel';

it('Gezi Kulübü iki masayı sırasıyla planlama ve gezi kipleriyle sunar', () => {
  expect(LIFT_ROOMS.production_travel.tables.map(({ name, travel }) => [name, travel?.mode]))
    .toEqual([['Geziyi Planla', 'planla'], ['Gezi Yap', 'yap']]);
});

it('Etkinlik Masası doğrudan Kesirleri Kodluyorum oyununu iframe ile açar, Esc ile kapatmaz ve zaman aşımında tekrar dene sunar', () => {
  vi.useFakeTimers();
  expect(LIFT_ROOMS.production_workshop.tables.map(({ name }) => name)).toEqual(['Etkinlik Masası']);
  const onLeave = vi.fn();
  const originalShowModal = HTMLDialogElement.prototype.showModal;
  const originalClose = HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };

  try {
    const { unmount } = render(<WorkshopTablePanel panelRef={{ current: null }} onLeave={onLeave} />);
    const dialog = screen.getByRole('dialog', { name: 'Kesirleri Kodluyorum' });
    expect(within(dialog).getByRole('heading', { name: 'Kesirleri Kodluyorum' })).toBeVisible();
    expect(within(dialog).queryByText('Motifi Tamamla')).not.toBeInTheDocument();
    expect(within(dialog).queryByText('Gezi Rotamı Oluştur')).not.toBeInTheDocument();

    const iframe = within(dialog).getByTitle('Kesirleri Kodluyorum') as HTMLIFrameElement;
    expect(iframe).toHaveAttribute('src', 'https://kesirleri-kodluyorum.vercel.app/');
    expect(iframe).toHaveAttribute('allow', 'fullscreen; autoplay');
    const sandbox = (iframe.getAttribute('sandbox') ?? '').split(/\s+/);
    expect(sandbox).toEqual(expect.arrayContaining(['allow-scripts', 'allow-same-origin', 'allow-forms']));
    expect(iframe).toHaveAttribute('referrerpolicy', 'no-referrer');

    // Esc (cancel) kampüs penceresini kapatmaz
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onLeave).not.toHaveBeenCalled();

    // 12 saniyede yüklenmezse hata mesajı ve Tekrar dene görünür
    act(() => {
      vi.advanceTimersByTime(12_000);
    });
    expect(within(dialog).getByText('Oyun yüklenemedi')).toBeVisible();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tekrar dene' }));
    expect(within(dialog).queryByText('Oyun yüklenemedi')).not.toBeInTheDocument();

    // Yükleme tamamlanınca bekleme göstergesi kalkar
    const refreshedIframe = within(dialog).getByTitle('Kesirleri Kodluyorum');
    fireEvent.load(refreshedIframe);
    expect(within(dialog).queryByText(/yükleniyor/i)).not.toBeInTheDocument();

    // Masadan ayrıl düğmesi atölyeye döndürür
    fireEvent.click(within(dialog).getByRole('button', { name: 'Masadan ayrıl' }));
    expect(onLeave).toHaveBeenCalledTimes(1);

    unmount();
  } finally {
    HTMLDialogElement.prototype.showModal = originalShowModal;
    HTMLDialogElement.prototype.close = originalClose;
    vi.useRealTimers();
  }
});
