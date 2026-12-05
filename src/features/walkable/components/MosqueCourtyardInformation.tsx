import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Leaf, UserRound, UsersRound } from 'lucide-react';
import { MOSQUE_MAP_CONTENT, MOSQUE_TEACHER as text, MOSQUE_VALUE_AREAS } from '@/src/data/mosqueContent';
import type { MosqueNarration } from '../useMosqueNarration';
import { MosqueMap } from './MosqueMap';
import { MosqueTeachingHeader, mosquePanelButton } from './MosqueTeachingPanel';

const valueIcons = { person: UserRound, social: UsersRound, environment: Leaf } as const;
const valueAreas = ['person', 'social', 'environment'] as const;
type CourtyardDialog = 'teacher-notes' | 'courtyard-map';

export function MosqueCourtyardInformation({ narration, setInputLocked }: {
  narration: MosqueNarration;
  setInputLocked: (locked: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<CourtyardDialog | null>(null);
  const stop = narration.stop;

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!panel || !element) return;
    element.showModal();
    setInputLocked(true);
    element.querySelector<HTMLHeadingElement>('#mosque-courtyard-dialog-title')?.focus({ preventScroll: true });
    return () => {
      stop(panel);
      element.close();
      setInputLocked(false);
      trigger.current?.focus({ preventScroll: true });
    };
  }, [panel, setInputLocked, stop]);

  function openPanel(event: MouseEvent<HTMLButtonElement>, next: CourtyardDialog) {
    if (panel) return;
    trigger.current = event.currentTarget;
    stop('welcome');
    setPanel(next);
    if (next === 'courtyard-map') narration.play([MOSQUE_MAP_CONTENT.opening, MOSQUE_MAP_CONTENT.arrangement], { owner: next });
  }

  const closePanel = () => setPanel(null);
  return (
    <aside className="absolute left-3 top-[8.5rem] z-20 flex max-w-[calc(100%-1.5rem)] flex-col items-start gap-2 text-sm text-[var(--seljuk-navy)] sm:left-5 md:top-20">
      <details className="rounded-xl border border-[var(--campus-border)] bg-[var(--campus-surface)] shadow-sm">
        <summary className="min-h-11 cursor-pointer rounded-xl px-3 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-[var(--seljuk-teal)]">
          {text.valueAreas}
        </summary>
        <ul className="space-y-2 px-3 pb-3">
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
      </details>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={mosquePanelButton + ' shadow-sm'} onClick={(event) => openPanel(event, 'courtyard-map')} aria-haspopup="dialog">
          {MOSQUE_MAP_CONTENT.title}
        </button>
        <button type="button" className={mosquePanelButton + ' shadow-sm'} onClick={(event) => openPanel(event, 'teacher-notes')} aria-haspopup="dialog">
          {text.notesTitle}
        </button>
      </div>
      <dialog
        ref={dialog} aria-labelledby="mosque-courtyard-dialog-title"
        onCancel={(event) => { event.preventDefault(); closePanel(); }}
        className={'fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-sm leading-relaxed text-[var(--seljuk-navy)] shadow-xl backdrop:bg-[#0d2528]/45 ' +
          (panel === 'courtyard-map' ? 'w-[min(44rem,calc(100%-1.5rem))]' : 'w-[min(28rem,calc(100%-1.5rem))]')}
      >
        {panel === 'courtyard-map' && <MosqueMap narration={narration} onClose={closePanel} />}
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
