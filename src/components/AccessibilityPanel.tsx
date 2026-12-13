import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AudioLines, BookOpen, Contrast, Coffee, ExternalLink, Gamepad2, HelpCircle, Leaf, Trash2, Type, X } from 'lucide-react';
import { DeleteDataModal } from '@/src/components/DeleteDataModal';
import { useOptionalCampus } from '@/src/app/CampusProviders';
import { ACCESSIBILITY_TEXT as T } from '@/src/data/accessibilityContent';
import { PHONE_UI_TEXT } from '@/src/data/mobileUiContent';
import { isPhoneLayout, useIsPhoneLayout } from '@/src/features/walkable/phoneLayout';
import { canToggleTouchPad, useIsCoarsePointer, useIsNarrowViewport } from '@/src/features/walkable/touchPadVisibility';
import { useCalmMode } from '@/src/services/accessibilityRuntime';

const BUTTON_CLASS =
  'min-h-12 min-w-12 shrink-0 inline-flex items-center justify-center rounded-lg border shadow-xs cursor-pointer transition-colors';

interface Position {
  top: number;
  right: number;
}

/** Üst çubuktaki "Yardım" düğmesi ve açılan ayar paneli. */
export function AccessibilityButton({ className = '' }: { className?: string }) {
  const campus = useOptionalCampus();
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  if (!campus) return null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? close(false) : setOpen(true))}
        aria-label={T.button}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        title={T.button}
        data-testid="help-button"
        className={`${BUTTON_CLASS} gap-1.5 sm:px-3 ${
          open
            ? 'bg-[var(--seljuk-teal)] text-white border-[var(--seljuk-teal)]'
            : 'bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] border-[var(--campus-border)]'
        } ${className}`.trim()}
      >
        <HelpCircle className="w-5 h-5" aria-hidden="true" />
        <span className="hidden text-xs font-semibold sm:inline">{T.buttonText}</span>
      </button>
      {open && (
        <AccessibilityDialog
          id={panelId}
          anchorRef={buttonRef}
          onClose={close}
          onRequestDeleteData={() => setDeleteOpen(true)}
        />
      )}
      {deleteOpen && <DeleteDataLayer onClose={() => setDeleteOpen(false)} />}
    </>
  );
}

/** Ayar penceresi; açan düğme dışında telefon menüsünden de kullanılır. */
export function AccessibilityDialog({
  id,
  anchorRef,
  onClose,
  onRequestDeleteData,
}: {
  id: string;
  /** Pencereyi açan düğme: masaüstü konumu buna göre hesaplanır, dışarı tıklama sayılmaz. */
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  onClose: (returnFocus: boolean) => void;
  /** Silme onayı pencere kapandıktan sonra da açık kalmalı; bu yüzden onu açan taraf gösterir. */
  onRequestDeleteData: () => void;
}) {
  const [position, setPosition] = useState<Position | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const narrow = useIsNarrowViewport();
  const coarse = useIsCoarsePointer();

  useLayoutEffect(() => {
    if (narrow) return;
    const place = () => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPosition({ top: rect.bottom + 8, right: Math.max(8, window.innerWidth - rect.right) });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [narrow, anchorRef]);

  // Açılınca odak panelin ilk seçeneğine girer.
  useEffect(() => {
    const first =
      panelRef.current?.querySelector<HTMLElement>('input:checked') ??
      panelRef.current?.querySelector<HTMLElement>('input, button');
    first?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panelRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose(false);
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [onClose, anchorRef]);

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-modal="false"
      aria-labelledby={`${id}-title`}
      data-testid="help-panel"
      className={
        'fixed z-[1000] pointer-events-auto overflow-y-auto overscroll-contain bg-[var(--campus-surface)] text-[var(--campus-ink)] border-[var(--seljuk-teal)] shadow-2xl ' +
        (narrow
          ? 'inset-x-0 bottom-0 max-h-[60dvh] rounded-t-2xl border-t-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]'
          : 'w-80 max-h-[min(70vh,560px)] rounded-2xl border-2 p-4')
      }
      style={
        !narrow && position
          ? // Yatay telefonda menü düğmesi soldadır; pencere ekranın sağına açılır.
            { top: position.top, right: isPhoneLayout() ? 8 : position.right }
          : undefined
      }
    >
      <AccessibilitySettingsForm
        titleId={`${id}-title`}
        onClose={() => onClose(true)}
        showTouchPad={canToggleTouchPad({ narrow, coarse })}
        onRequestDeleteData={() => {
          onClose(false);
          onRequestDeleteData();
        }}
      />
    </div>,
    document.body,
  );
}

/** Yürünebilir kampüsün katmanlarının üstünde kalması için ayrı bir üst katmanda açılan silme onayı. */
export function DeleteDataLayer({ onClose }: { onClose: () => void }) {
  return createPortal(
    <div className="relative z-[1001]">
      <DeleteDataModal open onClose={onClose} />
    </div>,
    document.body,
  );
}

function Section({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2 border-t border-[var(--campus-border)] first:border-t-0">
      <span className="mt-1 text-[var(--seljuk-teal)]" aria-hidden="true">
        {icon}
      </span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

function ChoiceGroup<V extends string>({
  name,
  label,
  options,
  value,
  onChange,
}: {
  name: string;
  label: string;
  options: readonly { value: V; label: string }[];
  value: V;
  onChange: (value: V) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold text-[var(--seljuk-navy)] mb-1.5">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label key={option.value} className="relative">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className="min-h-12 px-3 inline-flex items-center rounded-lg border-2 text-sm font-semibold cursor-pointer border-[var(--campus-border)] bg-[var(--stone-cream)] text-[var(--seljuk-navy)] peer-checked:border-[var(--seljuk-teal)] peer-checked:bg-[var(--seljuk-teal)] peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--seljuk-teal)]">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
  testId,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  testId: string;
}) {
  const hintId = useId();
  return (
    <label className="flex items-center gap-3 min-h-12 cursor-pointer">
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold text-[var(--seljuk-navy)]">{label}</span>
        <span id={hintId} className="block text-xs text-[var(--campus-ink-muted)]">
          {hint}
        </span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={hintId}
        data-testid={testId}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border-2 border-[var(--campus-border)] bg-[var(--campus-surface-muted)] transition-colors peer-checked:border-[var(--seljuk-teal)] peer-checked:bg-[var(--seljuk-teal)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--seljuk-teal)] after:absolute after:left-0.5 after:size-6 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-6"
      />
    </label>
  );
}

export function AccessibilitySettingsForm({
  titleId,
  onClose,
  showTouchPad,
  onRequestDeleteData,
}: {
  titleId: string;
  onClose: () => void;
  showTouchPad: boolean;
  onRequestDeleteData?: () => void;
}) {
  const campus = useOptionalCampus();
  const calm = useCalmMode();
  const phone = useIsPhoneLayout();
  if (!campus) return null;
  const settings = campus.state.accessibility;
  const set = campus.setAccessibility;

  return (
    <div>
      <div className="flex items-start justify-between gap-2 mb-1">
        <h2 id={titleId} className="flex items-center gap-2 text-lg font-bold text-[var(--seljuk-navy)]">
          <HelpCircle className="w-5 h-5 text-[var(--seljuk-teal)]" aria-hidden="true" />
          {T.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className={`${BUTTON_CLASS} gap-1 px-2 bg-[var(--stone-cream)] hover:bg-[var(--campus-surface-muted)] text-[var(--seljuk-navy)] border-[var(--campus-border)] text-sm font-semibold`}
        >
          <X className="w-5 h-5" aria-hidden="true" />
          <span>{T.close}</span>
        </button>
      </div>
      <a
        href={T.teacherLink.href}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="teacher-link"
        className="mb-2 flex min-h-12 items-center gap-2 rounded-lg border-2 border-[var(--seljuk-teal)] bg-[var(--stone-cream)] px-3 py-1.5 text-sm font-bold text-[var(--seljuk-teal)] hover:bg-[var(--campus-surface-muted)]"
      >
        <ExternalLink className="size-5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          {T.teacherLink.label} <span className="text-xs font-normal">{T.teacherLink.note}</span>
        </span>
      </a>
      <p className="text-sm text-[var(--campus-ink-muted)] mb-2">{T.intro}</p>
      {phone && (
        <p className="mb-2 rounded-lg bg-[var(--stone-cream)] px-3 py-2 text-sm text-[var(--seljuk-navy)]">
          <strong>{PHONE_UI_TEXT.howToTitle}</strong> {PHONE_UI_TEXT.howTo}
        </p>
      )}

      <Section icon={<Type className="w-5 h-5" />}>
        <ChoiceGroup
          name="a11y-text-size"
          label={T.textSize.label}
          options={T.textSize.options}
          value={settings.textSize}
          onChange={(textSize) => set({ textSize })}
        />
      </Section>
      <Section icon={<BookOpen className="w-5 h-5" />}>
        <Toggle
          label={T.easyReading.label}
          hint={T.easyReading.hint}
          checked={settings.easyReading}
          onChange={(easyReading) => set({ easyReading })}
          testId="a11y-easy-reading"
        />
      </Section>
      <Section icon={<Contrast className="w-5 h-5" />}>
        <Toggle
          label={T.highContrast.label}
          hint={T.highContrast.hint}
          checked={settings.highContrast}
          onChange={(highContrast) => set({ highContrast })}
          testId="a11y-high-contrast"
        />
      </Section>
      <Section icon={<Leaf className="w-5 h-5" />}>
        <Toggle
          label={T.calmMode.label}
          hint={T.calmMode.hint}
          checked={calm}
          onChange={(calmMode) => set({ calmMode })}
          testId="a11y-calm-mode"
        />
      </Section>
      <Section icon={<AudioLines className="w-5 h-5" />}>
        <ChoiceGroup
          name="a11y-speech-rate"
          label={T.speechRate.label}
          options={T.speechRate.options}
          value={settings.speechRate}
          onChange={(speechRate) => set({ speechRate })}
        />
      </Section>
      <Section icon={<Coffee className="w-5 h-5" />}>
        <Toggle
          label={T.breakReminder.label}
          hint={T.breakReminder.hint}
          checked={settings.breakReminder}
          onChange={(breakReminder) => set({ breakReminder })}
          testId="a11y-break-reminder"
        />
      </Section>
      {showTouchPad && (
        <Section icon={<Gamepad2 className="w-5 h-5" />}>
          <Toggle
            label={T.touchPad.label}
            hint={T.touchPad.hint}
            checked={campus.state.touchPadEnabled}
            onChange={(enabled) => campus.setTouchPadEnabled(enabled)}
            testId="a11y-touch-pad"
          />
        </Section>
      )}
      {onRequestDeleteData && (
        <Section icon={<Trash2 className="w-5 h-5" />}>
          <button
            type="button"
            onClick={onRequestDeleteData}
            data-testid="help-delete-data"
            className={`${BUTTON_CLASS} w-full justify-start gap-2 px-3 bg-[var(--stone-cream)] hover:bg-[var(--alert-rose-soft)] text-[var(--alert-rose)] border-[var(--alert-rose)]/40 text-sm font-semibold`}
          >
            {T.deleteData.label}
          </button>
          <p className="mt-1 text-xs text-[var(--campus-ink-muted)]">{T.deleteData.hint}</p>
        </Section>
      )}
    </div>
  );
}
