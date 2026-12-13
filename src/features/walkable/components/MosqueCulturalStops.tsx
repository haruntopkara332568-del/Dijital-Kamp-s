import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Hammer, HandHeart, Mountain } from 'lucide-react';
import { MOSQUE_DOME_OBSERVATIONS, MOSQUE_NARRATION_TEXT as narrationText, MOSQUE_PANEL_TEXT as text, MOSQUE_TILE_PHOTO, type MosqueHallVisual } from '@/src/data/mosque';
import {
  MOSQUE_DOME_CONTENT as domeCopy, MOSQUE_HALL_LESSONS, MOSQUE_LECTERN_CONTENT as lecternCopy, MOSQUE_TILE_COLORS,
} from '@/src/data/mosqueContent';
import { MosqueTileStop } from './MosqueFinalStops';
import { HallClosing, HallSceneObservations, buttonClass, nextLabel, type BindAnchor, type NarratedStopProps } from './MosqueHallLessonParts';
import { MosqueLightExperiment } from './MosqueLightExperiment';
import { CevapKartlari, MosqueDomeIcon } from './MosqueTeachingPanel';

const storyIcons = { stone: Mountain, mosque: MosqueDomeIcon, craft: Hammer, effort: HandHeart };
type StoryWord = keyof typeof storyIcons;

function LecternStory({ narration, renderHeader, onNext }: Pick<NarratedStopProps, 'narration' | 'renderHeader'> & { onNext: () => void }) {
  const { opening } = MOSQUE_HALL_LESSONS.lectern;
  const [line, setLine] = useState(0);
  const [slow, setSlow] = useState(false);
  const rate = useRef(0.92);
  const storyStatus = narration?.status?.owner === 'story' ? narration.status : null;
  const { play, stop } = narration ?? {};
  const lastLine = lecternCopy.story.length - 1;

  const readStory = useCallback((includeOpening: boolean) => {
    const intro = includeOpening ? opening : [];
    play?.([...intro, ...lecternCopy.story], {
      owner: 'story', rate: () => rate.current,
      onLine: (index) => {
        if (index >= intro.length) setLine(index - intro.length);
      },
    });
  }, [opening, play]);

  useEffect(() => {
    readStory(true);
    return () => stop?.('story');
  }, [readStory, stop]);

  const restartStory = useCallback(() => { setLine(0); readStory(true); }, [readStory]);

  function turnPage(offset: number) {
    stop?.('story');
    const next = line + offset;
    if (next > lastLine) onNext();
    else setLine(next);
  }

  const highlighted = storyStatus?.sentence === lecternCopy.story[line];
  return (
    <div className="space-y-3">
      {/* renderHeader düğmeye bağlar; hız ayarı yalnız tıklanınca okunur. */}
      {/* eslint-disable-next-line react-hooks/refs */}
      {renderHeader(restartStory)}
      <p>{opening[0]}</p>
      <div aria-live={storyStatus ? 'off' : 'polite'} className="space-y-2">
        <p className="text-xs font-semibold tabular-nums">{line + 1} / {lecternCopy.story.length}</p>
        <p className={'rounded-xl p-3 text-base leading-relaxed' + (highlighted
          ? ' bg-[var(--seljuk-teal-soft)] font-semibold ring-2 ring-[var(--seljuk-teal)]'
          : ' bg-[var(--stone-cream)]')}>{lecternCopy.story[line]}</p>
      </div>
      {narration?.enabled && narration.hasVoice && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass} onClick={() => {
            rate.current = slow ? 0.92 : 0.72;
            setSlow(!slow);
          }}>{slow ? narrationText.normal : narrationText.slow}</button>
          <button type="button" className={buttonClass} disabled={!storyStatus} onClick={narration.pauseStory}>
            {storyStatus?.paused ? narrationText.resume : narrationText.pause}
          </button>
          <button type="button" className={buttonClass} onClick={() => { setLine(0); readStory(false); }}>{narrationText.replay}</button>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonClass} disabled={line === 0} onClick={() => turnPage(-1)}>{text.lectern.previous}</button>
        <button type="button" className={buttonClass} onClick={() => turnPage(1)}>{line === lastLine ? nextLabel : text.lectern.next}</button>
      </div>
    </div>
  );
}

export function Lectern({ narration, renderHeader, onComplete }: NarratedStopProps) {
  const lesson = MOSQUE_HALL_LESSONS.lectern;
  const [stage, setStage] = useState<'story' | 'questions' | 'match' | 'closing'>('story');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [word, setWord] = useState<StoryWord | null>(null);
  const [retry, setRetry] = useState(false);
  const play = narration?.play;

  if (stage === 'story') {
    return <LecternStory narration={narration} renderHeader={renderHeader} onNext={() => setStage('questions')} />;
  }

  if (stage === 'questions') {
    const question = lecternCopy.questions[questionIndex];
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.([question.prompt], { owner: 'answer' }))}
        <CevapKartlari key={questionIndex} question={question} narration={narration}
          onReplayStory={() => setStage('story')}
          onAccept={() => {
            if (questionIndex + 1 === lecternCopy.questions.length) {
              setStage('match');
              play?.([lesson.steps[2].instruction], { owner: 'panel' });
            } else {
              setQuestionIndex(questionIndex + 1);
            }
          }}
        />
      </div>
    );
  }

  if (stage === 'closing') {
    return <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />;
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.steps[2].instruction], { owner: 'panel' }))}
      <h3 className="font-semibold">{lesson.steps[2].instruction}</h3>
      <div className="grid grid-cols-2 gap-2">
        {lecternCopy.words.map(({ id, label }) => (
          <button key={id} className={buttonClass} type="button" aria-pressed={word === id} onClick={() => {
            setWord(id);
            setRetry(false);
            play?.([label], { owner: 'panel' });
          }}>{label}</button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {lecternCopy.words.map(({ id, symbol }) => {
          const Icon = storyIcons[id];
          return (
            <button key={id} type="button" aria-label={symbol} disabled={word === null}
              className={buttonClass + ' grid place-items-center px-1'} onClick={() => {
                if (word === id) setStage('closing');
                else {
                  setRetry(true);
                  play?.([lecternCopy.retryMatch], { owner: 'panel' });
                }
              }}>
              <Icon aria-hidden="true" className="h-5 w-5" />
            </button>
          );
        })}
      </div>
      {retry && <p role="status">{lecternCopy.retryMatch}</p>}
    </div>
  );
}

export function Dome({ narration, renderHeader, onComplete, onVisual, bindAnchor, onObserveMode }: NarratedStopProps & {
  onVisual: (visual: MosqueHallVisual | null) => void;
  bindAnchor: BindAnchor;
  onObserveMode: (active: boolean) => void;
}) {
  const lesson = MOSQUE_HALL_LESSONS.light;
  const [stage, setStage] = useState<'shapes' | 'rhythm' | 'light' | 'closing'>('shapes');
  const [beatIndex, setBeatIndex] = useState(0);
  const beat = domeCopy.rhythm[beatIndex];
  const play = narration?.play;

  useEffect(() => {
    play?.(lesson.opening, { owner: 'panel' });
  }, [lesson, play]);

  if (stage === 'shapes') {
    return (
      <HallSceneObservations points={MOSQUE_DOME_OBSERVATIONS} title={lesson.steps[0].instruction} opening={lesson.opening}
        narration={narration} owner="panel" bindAnchor={bindAnchor} renderHeader={renderHeader} onNext={() => {
          onObserveMode(false);
          setStage('rhythm');
          play?.([domeCopy.rhythm[0].cue], { owner: 'panel' });
        }}
      />
    );
  }

  if (stage === 'rhythm') {
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.([lesson.steps[1].instruction, beat.cue], { owner: 'panel' }))}
        <h3 className="font-semibold">{lesson.steps[1].instruction}</h3>
        <p role="status" className="text-lg font-bold">{beat.cue}</p>
        <button type="button" className={buttonClass} onClick={() => {
          const nextBeat = domeCopy.rhythm[beatIndex + 1];
          if (nextBeat) {
            setBeatIndex(beatIndex + 1);
            play?.([beat.reply, nextBeat.cue], { owner: 'panel' });
          } else {
            setStage('light');
            play?.([beat.reply, lesson.steps[2].instruction, text.light.prediction], { owner: 'panel' });
          }
        }}>{beat.reply}</button>
      </div>
    );
  }

  if (stage === 'closing') {
    return <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />;
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.steps[2].instruction, text.light.explore], { owner: 'panel' }))}
      <MosqueLightExperiment onVisual={onVisual} onNext={() => {
        onVisual(null);
        setStage('closing');
      }} />
    </div>
  );
}

export function Tile({ completed, onTileComplete, narration, renderHeader, onComplete }: NarratedStopProps & {
  completed: boolean;
  onTileComplete: () => void;
}) {
  const lesson = MOSQUE_HALL_LESSONS.tile;
  const [stage, setStage] = useState<'colors' | 'pattern' | 'closing'>('colors');
  const [colors, setColors] = useState<readonly string[]>([]);
  const play = narration?.play;

  useEffect(() => {
    play?.([...lesson.opening, lesson.steps[0].instruction], { owner: 'panel' });
  }, [lesson, play]);

  if (stage === 'closing') {
    return <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />;
  }

  if (stage === 'pattern') {
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.([completed ? text.tile.done : text.tile.directions], { owner: 'panel' }))}
        <MosqueTileStop completed={completed} onComplete={() => {
          onTileComplete();
          play?.([text.tile.done], { owner: 'panel' });
        }} />
        {completed && <button type="button" className={buttonClass} onClick={() => setStage('closing')}>{nextLabel}</button>}
      </div>
    );
  }

  const photo = MOSQUE_TILE_PHOTO;
  return (
    <div className="space-y-3">
      {renderHeader(() => play?.([...lesson.opening, lesson.steps[0].instruction], { owner: 'panel' }))}
      <p>{lesson.opening[0]}</p>
      <p className="font-semibold">{lesson.steps[0].instruction}</p>
      <svg role="img" aria-label={text.tile.board} viewBox={photo.viewBox} className="mx-auto block h-36 max-w-full rounded-lg">
        <image href={photo.image} width={photo.width} height={photo.height} />
      </svg>
      <div className="grid grid-cols-2 gap-2">
        {MOSQUE_TILE_COLORS.map(({ label, color }) => {
          const selected = colors.includes(label);
          return (
            <button key={label} type="button" aria-pressed={selected} disabled={!selected && colors.length >= 3}
              className={buttonClass + ' flex items-center gap-2 text-left'} onClick={() => {
                setColors(selected ? colors.filter((item) => item !== label) : [...colors, label]);
                if (!selected) play?.([label], { owner: 'panel' });
              }}>
              <span aria-hidden="true" style={{ backgroundColor: color }} className="h-4 w-4 shrink-0 rounded-full border border-black/25" />
              {label}
              {selected && <Check aria-hidden="true" className="ml-auto h-4 w-4 shrink-0" />}
            </button>
          );
        })}
      </div>
      <button type="button" className={buttonClass} disabled={colors.length !== 3} onClick={() => {
        setStage('pattern');
        play?.([completed ? text.tile.done : text.tile.directions], { owner: 'panel' });
      }}>{nextLabel}</button>
    </div>
  );
}
