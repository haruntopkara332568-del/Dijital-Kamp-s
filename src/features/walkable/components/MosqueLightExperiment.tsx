import { useState } from 'react';
import { MOSQUE_PANEL_TEXT as text, mosqueShadowDivisions, type MosqueHallVisual, type MosqueLightPosition } from '@/src/data/mosque';
import { buttonClass, nextLabel } from './MosqueHallLessonParts';

const lightPositions = ['high', 'low'] as const;

export function MosqueLightExperiment({ onVisual, onNext }: { onNext: () => void; onVisual: (visual: MosqueHallVisual) => void }) {
  const [position, setPosition] = useState<MosqueLightPosition | null>(null);
  const [observed, setObserved] = useState<MosqueLightPosition[]>([]);
  const label = position === null ? text.light.prediction : text.light.explore;

  function show(next: MosqueLightPosition) {
    setPosition(next);
    setObserved((seen) => seen.includes(next) ? seen : [...seen, next]);
    onVisual({ kind: 'light', position: next });
  }

  return (
    <div className="space-y-3">
      <p className="font-semibold">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {lightPositions.map((light) => (
          <button key={light} type="button" className={buttonClass}
            aria-pressed={position === null ? undefined : position === light} onClick={() => show(light)}>{text.light[light]}</button>
        ))}
      </div>
      {position !== null && (
        <>
          <p className="text-xs font-semibold">{text.light.measure} · {text.illustrative}</p>
          <div className="grid gap-2">
            {lightPositions.filter((light) => observed.includes(light)).map((light) => {
              const divisions = mosqueShadowDivisions(light);
              return (
                <div key={light} className="flex flex-wrap items-center gap-x-2" aria-current={position === light ? 'true' : undefined}>
                  <span>{text.light[light]}</span>
                  <span aria-hidden="true" className="flex gap-px">
                    {Array.from({ length: divisions }, (_, index) => (
                      <span key={index} className="h-3 w-3 rounded-sm bg-[var(--seljuk-teal)]" />
                    ))}
                  </span>
                  <span className="font-semibold tabular-nums">{divisions} {text.light.division}</span>
                </div>
              );
            })}
          </div>
          {observed.length === lightPositions.length && <button type="button" className={buttonClass} onClick={onNext}>{nextLabel}</button>}
        </>
      )}
    </div>
  );
}
