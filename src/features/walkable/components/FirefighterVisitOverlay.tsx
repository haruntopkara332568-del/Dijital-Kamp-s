import { FIREFIGHTER_LINES, FIREFIGHTER_STATION } from '@/src/data/firefighterStationContent';
import type { useFirefighterVisit } from '../useFirefighterVisit';

export function FirefighterVisitOverlay({ visit }: { visit: ReturnType<typeof useFirefighterVisit> }) {
  if (!visit.bubbleVisible) return null;
  return (
    <div className="absolute top-[max(6.5rem,env(safe-area-inset-top))] md:top-20 inset-x-3 z-20 mx-auto flex max-w-md flex-col items-center gap-2 rounded-2xl border border-sky-200 bg-white/95 px-4 py-3 text-center text-sky-950 shadow-lg">
      <p role="status" data-testid="firefighter-bubble" className="text-sm font-semibold sm:text-base">
        <span className="block text-xs font-bold text-red-700">
          {FIREFIGHTER_STATION.speakerName} · {visit.lineNumber}/{FIREFIGHTER_LINES.length}
        </span>
        {visit.line.text}
      </p>
      <button
        type="button"
        onClick={visit.listen}
        className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--seljuk-teal)] px-5 py-2 text-sm font-bold text-white hover:bg-[var(--seljuk-teal-hover)]"
      >
        {FIREFIGHTER_STATION.listenButtonLabel}
      </button>
    </div>
  );
}
