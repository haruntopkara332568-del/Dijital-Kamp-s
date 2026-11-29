import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { SeljukStarMotif } from '@/src/components/svg/SeljukStarMotif';
import {
  WORKSHOP_MOTIF_FEEDBACK, WORKSHOP_MOTIF_PARTS, WORKSHOP_ROUTE_FEEDBACK, WORKSHOP_ROUTE_STOPS,
  type WorkshopRouteStop,
} from '@/src/data/workshopActivities';

type MotifPart = (typeof WORKSHOP_MOTIF_PARTS)[number];

interface ActivityProps {
  render: (work: ReactNode, result: ReactNode) => ReactNode;
}

const POINT = WORKSHOP_MOTIF_PARTS[1];
const BUTTON = 'min-h-11 min-w-11 rounded-lg border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold text-[var(--seljuk-navy)] enabled:hover:bg-[var(--seljuk-teal-soft)] disabled:opacity-45';

function MotifPicture({ part, wrongAttempt }: { part?: MotifPart; wrongAttempt?: number } = {}) {
  return (
    <svg viewBox="0 0 230 215" className="min-h-0 w-full flex-1" aria-hidden="true">
      <g transform="translate(115 107)">
        <circle r="91" fill="#112f3c" stroke="#3c9ba3" strokeWidth="1.5" />
        {[45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <path key={angle} d={POINT.path} transform={`rotate(${angle})`} fill="#52aab3" stroke="#b1f0e9" strokeWidth="1.5" />
        ))}
        <path d={POINT.path} fill="none" stroke="#faf0c4" strokeWidth="2" strokeDasharray="4 4" />
        {part && (
          <g key={wrongAttempt} className={wrongAttempt ? 'workshop-piece-return' : undefined}>
            <path d={part.path} fill={wrongAttempt ? '#cf8060' : '#52aab3'} stroke="#f7ebd1" strokeWidth="1.5" />
          </g>
        )}
        <SeljukStarMotif cx={0} cy={0} radius={31} fill="#4095a2" stroke="#dff9ec" innerFill="#f3d989" accentFill="#ad5f43" />
      </g>
    </svg>
  );
}

export function MotifActivity({ render }: ActivityProps) {
  const [placement, setPlacement] = useState<{ part: MotifPart; attempt: number } | null>(null);
  const [feedback, setFeedback] = useState('');
  const returnTimer = useRef<number | null>(null);
  const attempt = useRef(0);
  const solved = placement?.part.id === POINT.id;

  useEffect(() => () => {
    if (returnTimer.current !== null) window.clearTimeout(returnTimer.current);
  }, []);

  const choose = (part: MotifPart) => {
    if (solved) return;
    if (returnTimer.current !== null) window.clearTimeout(returnTimer.current);
    setPlacement({ part, attempt: ++attempt.current });
    if (part.id === POINT.id) {
      returnTimer.current = null;
      setFeedback(WORKSHOP_MOTIF_FEEDBACK.complete);
      return;
    }
    setFeedback(WORKSHOP_MOTIF_FEEDBACK.wrong);
    returnTimer.current = window.setTimeout(() => {
      returnTimer.current = null;
      setPlacement(null);
    }, 650);
  };

  return render(
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {WORKSHOP_MOTIF_PARTS.map((part) => (
          <button key={part.id} type="button" className={BUTTON + ' flex flex-col items-center gap-1 px-1'}
            disabled={solved} onClick={() => choose(part)}>
            <svg viewBox="-27 -90 54 68" className="h-11 w-9" aria-hidden="true">
              <path d={part.path} fill="var(--seljuk-teal)" stroke="var(--seljuk-navy)" strokeWidth="2" />
            </svg>
            {part.label}
          </button>
        ))}
      </div>
      <p role="status" className="min-h-6 text-sm font-semibold">{feedback}</p>
    </div>,
    <div className="flex h-full min-h-0 flex-col items-center">
      <MotifPicture part={placement?.part} wrongAttempt={placement && !solved ? placement.attempt : undefined} />
      {feedback && <p className="shrink-0 text-center text-base font-bold">{feedback}</p>}
    </div>,
  );
}

const ROUTE_POINTS = [[82, 59], [275, 59], [275, 151], [82, 151]] as const;

function RoutePicture({ stops }: { stops: readonly WorkshopRouteStop[] }) {
  const points = ROUTE_POINTS.slice(0, stops.length);
  return (
    <svg viewBox="0 0 358 196" className="min-h-0 w-full flex-1" aria-hidden="true">
      {points.length > 1 && (
        <polyline points={points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill="none" stroke="#82e1d8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {ROUTE_POINTS.map(([x, y], i) => (
        <g key={x + ':' + y}>
          <circle cx={x} cy={y} r="18" fill={stops[i] ? '#c8f4ef' : '#153946'} stroke="#82e1d8" strokeWidth="2"
            strokeDasharray={stops[i] ? undefined : '4 4'} />
          <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="700"
            fill={stops[i] ? '#133440' : '#c8f4ef'}>{i + 1}</text>
          {stops[i] && (
            <text x={x} y={y + 33} textAnchor="middle" fontSize="15" fontWeight="600" fill="#f4fff9">{stops[i]}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function RouteActivity({ render }: ActivityProps) {
  const [stops, setStops] = useState<WorkshopRouteStop[]>([]);
  const complete = stops.length === WORKSHOP_ROUTE_STOPS.length;
  const add = (stop: WorkshopRouteStop) => setStops((previous) => previous.includes(stop) ? previous : [...previous, stop]);

  const move = (index: number, direction: -1 | 1) => setStops((previous) => {
    const target = index + direction;
    if (target < 0 || target >= previous.length) return previous;
    const next = [...previous];
    [next[target], next[index]] = [next[index], next[target]];
    return next;
  });

  return render(
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {WORKSHOP_ROUTE_STOPS.filter((stop) => !stops.includes(stop)).map((stop) => (
          <button key={stop} className={BUTTON} type="button" onClick={() => add(stop)}>{stop}</button>
        ))}
      </div>
      <ol className="space-y-1.5">
        {stops.map((stop, index) => (
          <li key={stop} className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-[var(--campus-border)] px-2 py-1">
            <span className="grow text-sm font-semibold">{index + 1}. {stop}</span>
            <div className="flex gap-1">
              <button type="button" className={BUTTON + ' !p-2'} aria-label={`${stop} durağını yukarı taşı`}
                disabled={index === 0} onClick={() => move(index, -1)}>
                <ArrowUp className="mx-auto size-4" aria-hidden="true" />
              </button>
              <button type="button" className={BUTTON + ' !p-2'} aria-label={`${stop} durağını aşağı taşı`}
                disabled={index === stops.length - 1} onClick={() => move(index, 1)}>
                <ArrowDown className="mx-auto size-4" aria-hidden="true" />
              </button>
              <button type="button" className={BUTTON + ' !p-2'} aria-label={`${stop} durağını çıkar`}
                onClick={() => setStops((previous) => previous.filter((item) => item !== stop))}>
                <X className="mx-auto size-4" aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <p role="status" className="min-h-6 text-sm font-semibold">{complete && WORKSHOP_ROUTE_FEEDBACK.complete}</p>
    </div>,
    <div className="flex h-full min-h-0 flex-col items-center">
      <p className="shrink-0 text-center text-base font-bold">{WORKSHOP_ROUTE_FEEDBACK.schematic}</p>
      <RoutePicture stops={stops} />
      {complete && <p className="shrink-0 text-center text-base font-bold">{WORKSHOP_ROUTE_FEEDBACK.complete}</p>}
    </div>,
  );
}

export const WORKSHOP_ACTIVITY_COMPONENTS = { motif: MotifActivity, route: RouteActivity };

export const WORKSHOP_ACTIVITY_PREVIEWS = {
  motif: MotifPicture,
  route: () => <RoutePicture stops={WORKSHOP_ROUTE_STOPS} />,
};
