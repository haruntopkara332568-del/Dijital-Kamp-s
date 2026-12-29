import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { LIFT_ROOMS } from '@/src/data/liftRooms';
import { WorkshopTablePanel } from '@/src/features/walkable/components/WorkshopTablePanel';

const { showModal, close } = HTMLDialogElement.prototype;
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(() => {
  HTMLDialogElement.prototype.showModal = showModal;
  HTMLDialogElement.prototype.close = close;
});

it('Gezi Kulübü iki masayı sırasıyla planlama ve gezi kipleriyle sunar', () => {
  expect(LIFT_ROOMS.production_travel.tables.map(({ name, travel }) => [name, travel?.mode]))
    .toEqual([['Geziyi Planla', 'planla'], ['Gezi Yap', 'yap']]);
});

it('Etkinlik Masası seçilince Kesirleri Kodluyorum oyununu iframe ile açar, Esc ile kapatmaz ve açılmazsa tekrar dene sunar', async () => {
  vi.useFakeTimers();
  // Ağ engeli: ilk deneme düşer, "Tekrar dene" sonrası site açılır.
  vi.stubGlobal('fetch', vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValue(new Response()));
  expect(LIFT_ROOMS.production_workshop.tables.map(({ name }) => name)).toEqual(['Etkinlik Masası']);
  const onLeave = vi.fn();

  try {
    const { unmount } = render(<WorkshopTablePanel panelRef={{ current: null }} onLeave={onLeave} />);
    // Seçim yapılmadan oyun adresine istek gitmez.
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /^Kesirleri Kodluyorum/ }));
    const dialog = screen.getByRole('dialog', { name: 'Kesirleri Kodluyorum' });
    expect(within(dialog).getByRole('heading', { name: 'Kesirleri Kodluyorum' })).toBeVisible();
    expect(within(dialog).queryByText('Motifi Tamamla')).not.toBeInTheDocument();
    expect(within(dialog).queryByText('Gezi Rotamı Oluştur')).not.toBeInTheDocument();

    const iframe = within(dialog).getByTitle('Kesirleri Kodluyorum') as HTMLIFrameElement;
    expect(iframe).toHaveAttribute('src', 'https://kesirler.haruntopkara.com/');
    expect(iframe).toHaveAttribute('allow', 'fullscreen; autoplay');
    const sandbox = (iframe.getAttribute('sandbox') ?? '').split(/\s+/);
    expect(sandbox).toEqual(expect.arrayContaining(['allow-scripts', 'allow-same-origin', 'allow-forms']));
    expect(iframe).toHaveAttribute('referrerpolicy', 'no-referrer');

    // Esc (cancel) kampüs penceresini kapatmaz
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onLeave).not.toHaveBeenCalled();

    // Engelli sayfada da `load` gelir; yine de hata mesajı ve Tekrar dene görünür
    fireEvent.load(iframe);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(within(dialog).getByText('Oyun yüklenemedi')).toBeVisible();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tekrar dene' }));
    expect(within(dialog).queryByText('Oyun yüklenemedi')).not.toBeInTheDocument();

    // Yükleme tamamlanınca bekleme göstergesi kalkar
    const refreshedIframe = within(dialog).getByTitle('Kesirleri Kodluyorum');
    fireEvent.load(refreshedIframe);
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(within(dialog).queryByText('Oyun yüklenemedi')).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/yükleniyor/i)).not.toBeInTheDocument();

    // Masadan Çık düğmesi atölyeye döndürür
    fireEvent.click(within(dialog).getByRole('button', { name: 'Masadan Çık' }));
    expect(onLeave).toHaveBeenCalledTimes(1);

    unmount();
  } finally {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});

it('Etkinlik Masası iki seçenek sunar; Tuz Kristali aynı pencerede açılır ve seçime geri dönülür', () => {
  const onLeave = vi.fn();
  const { unmount } = render(<WorkshopTablePanel panelRef={{ current: null }} onLeave={onLeave} />);
  const dialog = screen.getByRole('dialog', { name: 'Bir etkinlik seç' });
  const choices = within(within(dialog).getByRole('list')).getAllByRole('button');
  expect(choices.map((choice) => choice.querySelector('strong')?.textContent)).toEqual(['Kesirleri Kodluyorum', 'Tuz Kristali']);
  expect(choices[0]).toHaveFocus();

  fireEvent.click(choices[1]);
  expect(dialog).toHaveAccessibleName('Tuz Kristali');
  expect(within(dialog).getByRole('img', { name: /tuz kristali modeli/ })).toBeVisible();
  expect(dialog.querySelector('iframe')).toBeNull();
  expect(within(dialog).queryByRole('link', { name: 'Yeni sekmede aç' })).not.toBeInTheDocument();

  // Esc ve tarayıcının geri tuşu önce seçime, sonra atölyeye döndürür.
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(dialog).toHaveAccessibleName('Bir etkinlik seç');
  expect(onLeave).not.toHaveBeenCalled();
  fireEvent.click(within(dialog).getByRole('button', { name: /^Tuz Kristali/ }));
  fireEvent.click(within(dialog).getByRole('button', { name: 'Etkinlikler' }));
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(onLeave).toHaveBeenCalledTimes(1);
  unmount();
});
