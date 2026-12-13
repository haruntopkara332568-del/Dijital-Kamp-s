import { useEffect, useRef } from 'react';

/** Esc ile çıkış sorulan meslek sahneleri. Ay görevi kendi "Gözlüğü çıkar" dönüşünü kullanır. */
export const CAREER_ESCAPE_SCENES: ReadonlySet<string> = new Set([
  'discovery_doctor',
  'discovery_vet',
  'discovery_pilot',
  'discovery_architect',
  'discovery_firefighter',
  'discovery_software_engineer',
  'discovery_marine_biology',
  'discovery_agricultural',
  'discovery_scientist',
  'discovery_traffic_officer',
  'discovery_archaeologist',
]);

export const CAREER_EXIT_TEXT = {
  question: 'Etkinlikten çıkıp sınıfa dönmek istiyor musun?',
  stay: 'Hayır, devam et',
  leave: 'Evet, sınıfa dön',
} as const;

export function CareerExitConfirm({ onStay, onLeave }: { onStay: () => void; onLeave: () => void }) {
  const stayButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    stayButton.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/35 p-4" onClick={onStay}>
      <div
        role="alertdialog" aria-modal="true" aria-labelledby="career-exit-question"
        data-testid="career-exit-confirm"
        className="w-[min(22rem,100%)] space-y-4 rounded-2xl border border-[var(--campus-border)] bg-[var(--campus-surface)] p-5 text-center shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <p id="career-exit-question" className="text-base font-bold text-[var(--campus-ink,#1f2937)]">{CAREER_EXIT_TEXT.question}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button ref={stayButton} type="button" onClick={onStay}
            className="min-h-11 rounded-xl border border-[var(--campus-border)] bg-white px-4 font-semibold">
            {CAREER_EXIT_TEXT.stay}
          </button>
          <button type="button" onClick={onLeave}
            className="min-h-11 rounded-xl bg-[var(--seljuk-teal,#0f766e)] px-4 font-semibold text-white">
            {CAREER_EXIT_TEXT.leave}
          </button>
        </div>
      </div>
    </div>
  );
}
