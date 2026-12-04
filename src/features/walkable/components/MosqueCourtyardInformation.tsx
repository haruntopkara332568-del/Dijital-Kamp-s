import { useLayoutEffect, useRef } from 'react';
import { Leaf, UserRound, UsersRound } from 'lucide-react';
import { MOSQUE_TEACHER as text, MOSQUE_VALUE_AREAS } from '@/src/data/mosqueContent';
import type { MosqueNarration } from '../useMosqueNarration';
import { MosqueTeachingHeader, mosquePanelButton } from './MosqueTeachingPanel';

const valueIcons = { person: UserRound, social: UsersRound, environment: Leaf } as const;
const valueAreas = ['person', 'social', 'environment'] as const;

export function MosqueCourtyardInformation({ narration, setInputLocked }: {
  narration: MosqueNarration;
  setInputLocked: (locked: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const stop = narration.stop;

  useLayoutEffect(() => () => {
    if (!opened.current) return;
    const element = dialog.current;
    opened.current = false;
    stop('teacher-notes');
    element?.close();
    setInputLocked(false);
  }, [setInputLocked, stop]);

  function openNotes() {
    if (!dialog.current || opened.current) return;
    dialog.current.showModal();
    opened.current = true;
    stop('welcome');
    setInputLocked(true);
    title.current?.focus({ preventScroll: true });
  }

  function closeNotes() {
    opened.current = false;
    stop('teacher-notes');
    dialog.current?.close();
    setInputLocked(false);
    trigger.current?.focus({ preventScroll: true });
  }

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
      <button ref={trigger} type="button" className={mosquePanelButton + ' shadow-sm'} onClick={openNotes} aria-haspopup="dialog">
        {text.notesTitle}
      </button>
      <dialog
        ref={dialog} aria-labelledby="mosque-teacher-notes-title"
        onCancel={(event) => { event.preventDefault(); closeNotes(); }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100%-1.5rem))] overflow-y-auto rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-4 text-sm leading-relaxed text-[var(--seljuk-navy)] shadow-xl backdrop:bg-[#0d2528]/45"
      >
        <MosqueTeachingHeader
          title={text.notesTitle} titleId="mosque-teacher-notes-title" titleRef={title}
          onClose={closeNotes} onListen={() => narration.play([text.notes], { owner: 'teacher-notes' })}
          narration={narration} owners={['teacher-notes']}
        />
        <p>{text.notes}</p>
      </dialog>
    </aside>
  );
}
