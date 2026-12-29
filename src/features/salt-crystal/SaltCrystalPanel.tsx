import { useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SALT_CRYSTAL_TEXT as T } from '@/src/data/saltCrystal';
import { SaltCrystalView } from './SaltCrystalView';

/** Keşif Merkezi salonundaki kaideden açılan pencere. */
export function SaltCrystalPanel({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="salt-crystal-title"
      data-testid="salt-crystal-panel"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto flex h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-6xl flex-col overflow-hidden rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-canvas)] p-0 text-[var(--campus-ink)] shadow-2xl backdrop:bg-black/60 sm:h-[calc(100dvh-3rem)]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-[var(--campus-border)] bg-[var(--campus-surface)] px-4 py-2">
        <h1 id="salt-crystal-title" className="truncate text-xl font-bold text-[var(--seljuk-navy)]">{T.title}</h1>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--seljuk-navy)] px-4 py-2 font-semibold text-white hover:bg-[var(--seljuk-navy-shade)]"
        >
          <X className="size-5" aria-hidden="true" />
          {T.close}
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <SaltCrystalView />
      </div>
    </dialog>
  );
}
