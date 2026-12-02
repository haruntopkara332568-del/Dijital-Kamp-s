import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { LIFT_ROOMS } from '@/src/data/liftRooms';
import { WorkshopTablePanel } from '@/src/features/walkable/components/WorkshopTablePanel';

it('Gezi Kulübü iki masayı sırasıyla planlama ve gezi kipleriyle sunar', () => {
  expect(LIFT_ROOMS.production_travel.tables.map(({ name, travel }) => [name, travel?.mode]))
    .toEqual([['Geziyi Planla', 'planla'], ['Gezi Yap', 'yap']]);
});

it('Etkinlik Masası seçiciyi açar, iki etkinliği sunar ve iptal edilebilir', () => {
  expect(LIFT_ROOMS.production_workshop.tables.map(({ name }) => name)).toEqual(['Etkinlik Masası']);
  const onLeave = vi.fn();
  const originalShowModal = HTMLDialogElement.prototype.showModal;
  const originalClose = HTMLDialogElement.prototype.close;
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  const { unmount } = render(<WorkshopTablePanel panelRef={{ current: null }} onLeave={onLeave} />);
  const dialog = screen.getByRole('dialog', { name: 'Etkinlik seç' });
  const motif = within(dialog).getByRole('button', { name: /^Motifi Tamamla/ });
  expect(within(dialog).getByRole('button', { name: /^Gezi Rotamı Oluştur/ })).toBeVisible();
  expect(within(dialog).queryByRole('heading', { name: 'Motifi Tamamla' })).not.toBeInTheDocument();

  fireEvent.click(motif);
  expect(within(dialog).getByRole('heading', { name: 'Motifi Tamamla' })).toBeVisible();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Etkinliklere dön' }));
  expect(within(dialog).getByRole('button', { name: /^Gezi Rotamı Oluştur/ })).toBeVisible();
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(onLeave).toHaveBeenCalledTimes(1);
  unmount();
  HTMLDialogElement.prototype.showModal = originalShowModal;
  HTMLDialogElement.prototype.close = originalClose;
});
