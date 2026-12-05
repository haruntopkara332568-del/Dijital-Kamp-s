import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpenText, Columns3, DoorOpen, Droplet, Ear, LayoutGrid, PanelTop, PenLine, RectangleHorizontal, TowerControl } from 'lucide-react';
import { MOSQUE_STOPS } from '@/src/data/mosque';
import { MOSQUE_MAP_CONTENT as text, MOSQUE_TEACHER } from '@/src/data/mosqueContent';
import type { MosqueNarration } from '../useMosqueNarration';
import { MosqueDomeIcon, MosqueTeachingHeader, mosquePanelButton } from './MosqueTeachingPanel';
import { nextLabel } from './MosqueHallLessonParts';

const mapIcons = {
  1: DoorOpen, 2: Droplet, 3: Columns3, 4: RectangleHorizontal, 5: PanelTop, 6: BookOpenText,
  7: Ear, 8: MosqueDomeIcon, 9: LayoutGrid, 10: PenLine, 11: TowerControl,
};
type Stop = (typeof MOSQUE_STOPS)[number];
type Sentence = (typeof text.sentences)[number];

const symbolChoices = [8, 2, 10, 5, 1, 9, 3, 11, 6, 4, 7] as const;
const stopsByNumber = Object.fromEntries(MOSQUE_STOPS.map((stop) => [stop.number, stop])) as Record<Stop['number'], Stop>;
const symbolButton = mosquePanelButton + ' inline-flex items-center gap-2 text-left aria-pressed:ring-2 aria-pressed:ring-[var(--seljuk-teal)] aria-pressed:bg-[var(--seljuk-teal-soft)]';

function StopSymbol({ stop }: { stop: Stop }) {
  const Icon = mapIcons[stop.number];
  return <><Icon aria-hidden="true" className="h-5 w-5 shrink-0" />{text.symbolLabels[stop.number]}</>;
}

export function MosqueMap({ narration, onClose }: { narration: MosqueNarration; onClose: () => void }) {
  const [step, setStep] = useState<'route' | 'sentence' | 'closing'>('route');
  const [route, setRoute] = useState<Stop[]>([]);
  const [selected, setSelected] = useState<Stop['number']>();
  const [starter, setStarter] = useState<Sentence>();
  const [sentence, setSentence] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const { play } = narration;
  const selectedIndex = route.findIndex((stop) => stop.number === selected);
  const openLine = step === 'route' ? [text.opening, text.arrangement]
    : step === 'sentence' ? [text.reflection] : [sentence, text.farewell];

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  function move(offset: -1 | 1) {
    const target = selectedIndex + offset;
    const reordered = [...route];
    [reordered[selectedIndex], reordered[target]] = [reordered[target], reordered[selectedIndex]];
    setRoute(reordered);
  }

  return (
    <div className="space-y-3">
      <MosqueTeachingHeader title={text.title} titleId="mosque-courtyard-dialog-title" titleRef={heading}
        narration={narration} onClose={onClose} owners={['courtyard-map']}
        onListen={() => play(openLine, { owner: 'courtyard-map' })} />
      {step === 'route' && (
        <>
          <p>{text.opening}</p>
          <h3 className="font-semibold">{text.arrangement}</h3>
          <details className="rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)]">
            <summary className="min-h-11 cursor-pointer px-3 py-2 font-semibold">{text.reference}</summary>
            <ol className="list-decimal space-y-1 py-2 pl-8 pr-3 sm:columns-2">
              {MOSQUE_STOPS.map((stop) => <li key={stop.id}>{stop.name}</li>)}
            </ol>
          </details>
          <section aria-label={text.symbols} className="flex flex-wrap gap-2">
            {symbolChoices.filter((number) => !route.some((stop) => stop.number === number)).map((number) => {
              const stop = stopsByNumber[number];
              return (
                <button key={number} type="button" className={symbolButton} onClick={(event) => {
                  const nextSymbol = event.currentTarget.nextElementSibling ?? event.currentTarget.previousElementSibling;
                  (nextSymbol as HTMLButtonElement | null)?.focus({ preventScroll: true });
                  setRoute([...route, stop]);
                  setSelected(number);
                }}><StopSymbol stop={stop} /></button>
              );
            })}
          </section>
          <section aria-label={text.route} className="space-y-2 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] p-3">
            <h3 className="font-semibold">{text.route}</h3>
            <ol className="flex flex-wrap gap-2">
              {route.map((stop) => (
                <li key={stop.id}>
                  <button type="button" aria-pressed={selected === stop.number} className={symbolButton}
                    onClick={() => setSelected(stop.number)}><StopSymbol stop={stop} /></button>
                </li>
              ))}
            </ol>
            {selectedIndex >= 0 && (
              <div className="flex flex-wrap gap-2">
                <button type="button" className={symbolButton} disabled={selectedIndex === 0} onClick={() => move(-1)}>
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />{text.earlier}
                </button>
                <button type="button" className={symbolButton} disabled={selectedIndex === route.length - 1} onClick={() => move(1)}>
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />{text.later}
                </button>
                <button type="button" className={mosquePanelButton} onClick={() => {
                  setRoute(route.filter((stop) => stop.number !== selected));
                  setSelected(undefined);
                }}>{text.remove}</button>
              </div>
            )}
          </section>
          <button type="button" className={mosquePanelButton} disabled={route.length !== MOSQUE_STOPS.length} onClick={() => {
            setStep('sentence');
            play([text.reflection], { owner: 'courtyard-map' });
          }}>{nextLabel}</button>
        </>
      )}
      {step === 'sentence' && (
        <>
          <h3 className="font-semibold">{text.reflection}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {text.sentences.map((option) => (
              <button key={option.start} type="button" className={symbolButton} aria-pressed={starter === option} onClick={() => {
                setStarter(option);
                play([option.start], { owner: 'courtyard-map' });
              }}>{option.start}…</button>
            ))}
          </div>
          {starter && (
            <section aria-label={text.selectEnding} className="space-y-2 rounded-xl bg-[var(--stone-cream)] p-3">
              <h3 className="font-semibold">{text.selectEnding}</h3>
              <div className="flex flex-wrap gap-2">
                {starter.endings.map((ending) => (
                  <button key={ending} type="button" className={mosquePanelButton} onClick={() => {
                    const result = starter.start + ' ' + ending + '.';
                    setSentence(result);
                    setStep('closing');
                    play([result, MOSQUE_TEACHER.response, text.farewell], { owner: 'courtyard-map' });
                  }}>{ending}</button>
                ))}
              </div>
            </section>
          )}
        </>
      )}
      {step === 'closing' && (
        <div className="space-y-3">
          <blockquote className="space-y-1 rounded-xl bg-[var(--stone-cream)] p-3">
            <h3 className="font-semibold">{text.sentence}</h3>
            <p>{sentence}</p>
          </blockquote>
          <p className="rounded-xl border-l-4 border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] p-3 font-semibold">{text.farewell}</p>
        </div>
      )}
    </div>
  );
}
