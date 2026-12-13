import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { DoorOpen, HelpCircle, Menu, Search, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { AccessibilityDialog, DeleteDataLayer } from '@/src/components/AccessibilityPanel';
import { PHONE_UI_TEXT } from '@/src/data/mobileUiContent';
import { stripKeyHint } from '../phoneLayout';
import type { InteractiveZone } from '../types';

const ICON_BUTTON =
  'pointer-events-auto size-12 shrink-0 inline-flex items-center justify-center rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)]/95 text-[var(--seljuk-navy)] shadow-md cursor-pointer';
const MENU_ROW =
  'flex min-h-12 w-full items-center gap-2 rounded-lg border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 text-left text-sm font-bold text-[var(--seljuk-navy)] cursor-pointer aria-pressed:border-[var(--seljuk-teal)] aria-pressed:bg-[var(--seljuk-teal)] aria-pressed:text-white';

export interface PhoneMenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  pressed?: boolean;
  opensDialog?: boolean;
}

interface PhoneTopBarProps {
  /** Sahne adı: ekranda rozet olarak değil, menünün başlığı olarak görünür. */
  title: string;
  items: PhoneMenuItem[];
  soundOn: boolean;
  soundLabel: string;
  soundPressed?: boolean;
  onToggleSound: () => void;
}

/** Telefonda üst çubuk: yalnızca "Menü" ve "Ses" ikon düğmeleri. */
export function PhoneTopBar({ title, items, soundOn, soundLabel, soundPressed, onToggleSound }: PhoneTopBarProps) {
  const [open, setOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [anchor, setAnchor] = useState({ top: 68, left: 12 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const helpId = useId();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);
  const closeHelp = useCallback((returnFocus: boolean) => {
    setHelpOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  // Panel body'ye taşınır: sahne balonları üst çubukla aynı katmanda (z-20) olup menüyü örtüyordu.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const rect = buttonRef.current?.getBoundingClientRect();
      if (rect) setAnchor({ top: rect.bottom + 8, left: rect.left });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('button')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      close(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      close(false);
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [open, close]);

  return (
    <header data-testid="phone-top-bar" className="relative flex items-start justify-between gap-2">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setHelpOpen(false);
          setOpen((value) => !value);
        }}
        aria-label={PHONE_UI_TEXT.menu}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className={ICON_BUTTON}
      >
        <Menu className="size-6" aria-hidden="true" />
      </button>

      <button type="button" onClick={onToggleSound} aria-label={soundLabel} aria-pressed={soundPressed} className={ICON_BUTTON}>
        {soundOn ? (
          <Volume2 className="size-6 text-[var(--seljuk-teal)]" aria-hidden="true" />
        ) : (
          <VolumeX className="size-6 text-[var(--alert-rose)]" aria-hidden="true" />
        )}
      </button>

      {open && createPortal(
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${panelId}-title`}
          data-testid="phone-menu"
          style={{ top: anchor.top, left: anchor.left, maxHeight: `calc(100dvh - ${anchor.top}px - .5rem)` }}
          className="pointer-events-auto fixed z-[900] grid w-64 max-w-[calc(100%-1.5rem)] content-start gap-1.5 overflow-y-auto overscroll-contain rounded-2xl border-2 border-[var(--seljuk-teal)] bg-[var(--campus-surface)] p-3 shadow-2xl select-none landscape:w-[30rem] landscape:grid-cols-2"
        >
          <div className="flex items-center justify-between gap-2 landscape:col-span-2">
            <h2 id={`${panelId}-title`} className="min-w-0 text-sm font-bold text-[var(--seljuk-navy)]">{title}</h2>
            <button type="button" onClick={() => close(true)} aria-label={PHONE_UI_TEXT.menuClose} className={ICON_BUTTON}>
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              data-testid="phone-menu-item"
              className={MENU_ROW}
              aria-pressed={item.pressed}
              aria-haspopup={item.opensDialog ? 'dialog' : undefined}
              onClick={() => {
                close(true);
                item.onSelect();
              }}
            >
              {item.icon}
              <span className="min-w-0">{item.label}</span>
            </button>
          ))}
          <button
            type="button"
            className={MENU_ROW}
            aria-haspopup="dialog"
            onClick={() => {
              setOpen(false);
              setHelpOpen(true);
            }}
          >
            <HelpCircle className="size-5 shrink-0" aria-hidden="true" />
            <span>{PHONE_UI_TEXT.help}</span>
          </button>
        </div>,
        document.body,
      )}

      {helpOpen && (
        <AccessibilityDialog
          id={helpId}
          anchorRef={buttonRef}
          onClose={closeHelp}
          onRequestDeleteData={() => setDeleteOpen(true)}
        />
      )}
      {deleteOpen && <DeleteDataLayer onClose={() => setDeleteOpen(false)} />}
    </header>
  );
}

interface PhoneActionButtonProps {
  zone: InteractiveZone;
  label: string;
  disabled: boolean;
  keyShortcut?: string;
  onClick: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
}

/** Sağ alttaki (başparmak bölgesi) yuvarlak etkileşim düğmesi. */
export function PhoneActionButton({ zone, label, disabled, keyShortcut, onClick, buttonRef }: PhoneActionButtonProps) {
  const prompt = stripKeyHint(zone.prompt);
  const Icon = /(gir|çık|dön)$/i.test(label) ? DoorOpen : /(keşfet|incele)/i.test(label) ? Search : Sparkles;
  return (
    <button
      ref={buttonRef}
      type="button"
      data-testid="phone-action"
      disabled={disabled}
      aria-label={label === prompt ? label : `${label}: ${prompt}`}
      aria-keyshortcuts={keyShortcut}
      onClick={onClick}
      onKeyDown={zone.interactionKey === 'e' ? (event) => {
        if (event.key === ' ') event.preventDefault();
      } : undefined}
      className="pointer-events-auto flex size-20 flex-col items-center justify-center gap-0.5 rounded-full border-2 border-white bg-[var(--seljuk-teal)] p-1 text-center text-xs font-bold leading-tight text-white shadow-xl transition-transform active:scale-95 disabled:opacity-70 cursor-pointer"
    >
      <Icon className="size-6 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
