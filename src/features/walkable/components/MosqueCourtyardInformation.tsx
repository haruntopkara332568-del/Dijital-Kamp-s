import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { Leaf, UserRound, UsersRound } from 'lucide-react';
import { MOSQUE_TEXT } from '@/src/data/mosque';
import { MOSQUE_MAP_CONTENT, MOSQUE_TEACHER as text, MOSQUE_VALUE_AREAS } from '@/src/data/mosqueContent';
import { useIsPhoneLayout } from '../phoneLayout';
import type { MosqueNarration } from '../useMosqueNarration';
import { MosqueMap } from './MosqueMap';
import { MosqueTeachingHeader, mosquePanelButton } from './MosqueTeachingPanel';

const valueIcons = { person: UserRound, social: UsersRound, environment: Leaf } as const;
const valueAreas = ['person', 'social', 'environment'] as const;
export type MosqueCourtyardPanel = 'teacher-notes' | 'courtyard-map' | 'value-areas';
export interface MosqueCourtyardHandle {
  open: (panel: MosqueCourtyardPanel) => void;
}

function ValueAreaList({ className }: { className: string }) {
  return (
    <ul className={'space-y-2 ' + className}>
      {valueAreas.map((id) => {
        const Icon = valueIcons[id];
        const { color, label } = MOSQUE_VALUE_AREAS[id];
        return (
          <li key={id} className="flex items-center gap-2">
            <Icon className="h-5 w-5" style={{ color }} aria-hidden="true" />
            {label}
          </li>
        );
      })}
    </ul>
  );
}

export function MosqueCourtyardInformation({ ref, narration, setInputLocked }: {
  ref?: Ref<MosqueCourtyardHandle>;
  narration: MosqueNarration;
  setInputLocked: (locked: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const [panel, setPanel] = useState<MosqueCourtyardPanel | null>(null);
  // Telefonda sahnede düğme yoktur; pencereler Menü'den açılır.
  const phone = useIsPhoneLayout();
  const stop = narration.stop;

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!panel || !element) return;
    element.showModal();
    setInputLocked(true);
    element.querySelector<HTMLHeadingElement>('#mosque-courtyard-dialog-title')?.focus({ preventScroll: true });
    return () => {
      if (panel !== 'value-areas') stop(panel);
      element.close();
      setInputLocked(false);
      trigger.current?.focus({ preventScroll: true });
    };
  }, [panel, setInputLocked, stop]);

  function openPanel(element: HTMLElement | null, next: MosqueCourtyardPanel) {
    if (panel) return;
    trigger.current = element;
    stop('welcome');
    setPanel(next);
    if (next === 'courtyard-map') narration.play([MOSQUE_MAP_CONTENT.opening, MOSQUE_MAP_CONTENT.arrangement], { owner: next });
  }
  // Menü kapanırken odağı kendi düğmesine verir; pencere kapanınca oraya dönülür.
  useImperativeHandle(ref, () => ({ open: (next) => openPanel(document.activeElement as HTMLElement | null, next) }));

  const closePanel = () => setPanel(null);
  return (
    <aside className={'absolute z-20 flex max-w-[calc(100%-1.5rem)] flex-col items-start gap-2 text-sm text-[var(--seljuk-navy)] ' +
      // Telefonda yalnız not görünür; üstteki karşılama balonuyla çakışmasın diye sol altta, ses kaynağı yazısının üstünde durur.
      (phone ? 'bottom-[max(1.75rem,calc(env(safe-area-inset-bottom)+1.5rem))] left-3' : 'left-3 top-[8.5rem] sm:left-5 md:top-20')}>
      {/* Cami gerçek yapının birebir kopyası değildir (D-038): not, düğmelerin üstünde kendi satırında durur,
          hiçbir düğmenin altında kalmaz; dar tutulur ki ortadaki karşılama balonuna da değmesin. */}
      <p className="pointer-events-none m-0 max-w-[17rem] rounded-lg bg-[var(--campus-surface)]/90 px-2.5 py-1 text-xs font-semibold leading-snug text-[var(--seljuk-navy)] shadow-xs">
        {MOSQUE_TEXT.representative}
      </p>
      {!phone && (
        <>
          <details className="rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] shadow-sm">
            <summary className="min-h-12 cursor-pointer rounded-xl px-3 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-[var(--seljuk-teal)]">
              {text.valueAreas}
            </summary>
            <ValueAreaList className="px-3 pb-3" />
          </details>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={mosquePanelButton + ' shadow-sm'} onClick={(event) => openPanel(event.currentTarget, 'courtyard-map')} aria-haspopup="dialog">
              {MOSQUE_MAP_CONTENT.title}
            </button>
            <button type="button" className={mosquePanelButton + ' shadow-sm'} onClick={(event) => openPanel(event.currentTarget, 'teacher-notes')} aria-haspopup="dialog">
              {text.notesTitle}
            </button>
          </div>
        </>
      )}
      <dialog
        ref={dialog} aria-labelledby="mosque-courtyard-dialog-title"
        onCancel={(event) => { event.preventDefault(); closePanel(); }}
        className={'fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-sm leading-relaxed text-[var(--seljuk-navy)] shadow-xl backdrop:bg-[#0d2528]/45 ' +
          (panel === 'courtyard-map' ? 'w-[min(44rem,calc(100%-1.5rem))]' : 'w-[min(28rem,calc(100%-1.5rem))]')}
      >
        {panel === 'courtyard-map' && <MosqueMap narration={narration} onClose={closePanel} />}
        {panel === 'value-areas' && (
          <>
            <MosqueTeachingHeader title={text.valueAreas} titleId="mosque-courtyard-dialog-title" onClose={closePanel} owners={[]} />
            <ValueAreaList className="" />
          </>
        )}
        {panel === 'teacher-notes' && (
          <>
            <MosqueTeachingHeader
              title={text.notesTitle} titleId="mosque-courtyard-dialog-title"
              onClose={closePanel} onListen={() => narration.play([text.notes], { owner: 'teacher-notes' })}
              narration={narration} owners={['teacher-notes']}
            />
            <p>{text.notes}</p>
          </>
        )}
      </dialog>
    </aside>
  );
}
