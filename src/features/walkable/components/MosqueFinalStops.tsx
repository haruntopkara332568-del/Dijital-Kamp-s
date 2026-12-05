import { useEffect, useState } from 'react';
import { RotateCw } from 'lucide-react';
import {
  MOSQUE_INSCRIPTION, MOSQUE_MINARET, MOSQUE_PANEL_TEXT as text, MOSQUE_TILE,
  mosqueSoundStrength, type MosqueListeningPoint, type MosqueMinaretMessage,
} from '@/src/data/mosque';
import { MOSQUE_COURTYARD_FINISH_LESSONS as lessons, MOSQUE_INSCRIPTION_CONTENT as inscriptionCopy, MOSQUE_MINARET_LEARNING } from '@/src/data/mosqueContent';
import { HallClosing, nextLabel, type NarratedStopProps } from './MosqueHallLessonParts';
import { BirlikteTekrar, CevapKartlari } from './MosqueTeachingPanel';
import { MOSQUE_TILE_PIECES, mosqueTileBoardImage, mosqueTilePieceImage, type MosqueTilePiece } from '../engine/mosqueTilePattern';
import type { MosqueAudio } from '../useMosqueAudio';

const buttonStyle = 'min-h-11 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)] aria-pressed:border-[var(--seljuk-teal)] aria-pressed:ring-2 aria-pressed:ring-[var(--seljuk-teal)] disabled:opacity-50';
const tileChoices = MOSQUE_TILE_PIECES.map((piece) => ({ piece, image: mosqueTilePieceImage(piece) }));
const listeningPoints = ['near', 'middle', 'far'] as const;
const messageChoices = ['clear', 'winding'] as const;

const frameStyles = {
  stone: 'rounded-sm border-4 border-double border-[#8b633a]',
  tile: 'rounded-xl border-4 border-double border-[#14545c]',
  arch: 'rounded-t-[50%] rounded-b-md border-2 border-[#784625]',
} as const;

export function MosqueTileStop({ completed, onComplete }: { completed: boolean; onComplete: () => void }) {
  const [piece, setPiece] = useState<MosqueTilePiece | null>(null);
  const [turns, setTurns] = useState(0);
  const [needsRetry, setNeedsRetry] = useState(false);
  const board = completed ? mosqueTileBoardImage(MOSQUE_TILE.correctPiece, MOSQUE_TILE.quarterTurns) : mosqueTileBoardImage(piece, turns);

  function place() {
    if (piece === MOSQUE_TILE.correctPiece && turns === MOSQUE_TILE.quarterTurns) onComplete();
    else setNeedsRetry(true);
  }

  return (
    <div className="space-y-3">
      {!completed && <p>{text.tile.directions}</p>}
      <img alt={text.tile.board} src={board} width={200} height={200} className="mx-auto block w-full max-w-48 rounded-md" />
      {completed ? (
        <p className="font-semibold">{text.tile.done}</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {tileChoices.map(({ piece: option, image }, index) => (
              <button type="button" key={option} className={buttonStyle + ' grid justify-items-center gap-1'}
                aria-pressed={piece === option} onClick={() => { setPiece(option); setTurns(0); setNeedsRetry(false); }}>
                <img src={image} alt="" width={40} height={40} className="rounded-sm" />
                <span>{text.tile.piece} {index + 1}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={buttonStyle + ' inline-flex items-center gap-1.5'} disabled={!piece}
              onClick={() => { setTurns((value) => (value + 1) % 4); setNeedsRetry(false); }}>
              <RotateCw className="h-4 w-4" aria-hidden="true" />{text.tile.rotate}
            </button>
            <button type="button" className={buttonStyle} disabled={!piece} onClick={place}>{text.tile.place}</button>
            {piece && <span role="status" className="text-xs">{text.tile.turns} {turns} / 4</span>}
          </div>
          {needsRetry && <p role="status">{text.tile.retry}</p>}
        </>
      )}
    </div>
  );
}


export function MosqueInscriptionStop({ narration, renderHeader, onComplete }: NarratedStopProps) {
  const lesson = lessons.inscription;
  const [step, setStep] = useState<'letter' | 'frame' | 'closing'>('letter');
  const [letter, setLetter] = useState<(typeof inscriptionCopy.letters)[number]>();
  const [addedWord, setAddedWord] = useState(false);
  const [frame, setFrame] = useState<keyof typeof frameStyles>();
  const play = narration?.play;
  const opening = [...lesson.opening, text.inscription.notice, lesson.steps[0].instruction];
  const { image, width, height, crop } = MOSQUE_INSCRIPTION;

  if (step === 'closing') {
    return <HallClosing lesson={lesson} narration={narration} renderHeader={renderHeader} onComplete={onComplete} />;
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => play?.(step === 'letter' ? opening : [lesson.steps[1].instruction], { owner: 'panel' }))}
      {step === 'letter' && <p>{lesson.opening[0]}</p>}
      <figure className="overflow-hidden rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)]">
        <div className="relative isolate" style={{ aspectRatio: crop.width / crop.height }}>
          <svg role="img" aria-label={text.inscription.detail}
            viewBox={[crop.x, crop.y, crop.width, crop.height].join(' ')} className="block h-full w-full">
            <image href={image} width={width} height={height} />
          </svg>
          {letter && (
            <div className={'absolute inset-x-[15%] inset-y-[20%] grid content-center justify-items-center gap-1 bg-[#f8ddab]/90 p-2 text-center font-serif text-[#47291d] shadow-inner '
              + (frame ? frameStyles[frame] : 'rounded-md')} aria-live="polite">
              <span className="text-3xl font-bold">{letter.letter}</span>
              {addedWord && <span className="text-lg font-semibold">{letter.word}</span>}
            </div>
          )}
        </div>
        <figcaption className="space-y-1 px-3 py-2">
          {letter && <p className="font-bold">{inscriptionCopy.design}</p>}
          <p>{text.inscription.notice}</p>
        </figcaption>
      </figure>
      {step === 'letter' ? (
        <>
          <h3 className="font-semibold">{lesson.steps[0].instruction}</h3>
          <div className="grid grid-cols-3 gap-2">
            {inscriptionCopy.letters.map((choice) => (
              <button key={choice.letter} type="button" className={buttonStyle} aria-pressed={letter === choice} onClick={() => {
                setLetter(choice);
                setAddedWord(false);
                play?.([choice.letter, choice.word], { owner: 'panel' });
              }}>{choice.letter}</button>
            ))}
          </div>
          {letter && (
            <button type="button" className={buttonStyle} aria-pressed={addedWord} onClick={() => {
              setAddedWord(true);
              play?.([letter.word], { owner: 'panel' });
            }}>{inscriptionCopy.addWord} · {letter.word}</button>
          )}
          <button type="button" className={buttonStyle} disabled={!addedWord} onClick={() => {
            setStep('frame');
            play?.([lesson.steps[1].instruction], { owner: 'panel' });
          }}>{nextLabel}</button>
        </>
      ) : (
        <>
          <h3 className="font-semibold">{lesson.steps[1].instruction}</h3>
          <div className="flex flex-wrap gap-2">
            {inscriptionCopy.frames.map(({ id, label }) => (
              <button key={id} type="button" className={buttonStyle} aria-pressed={frame === id} onClick={() => {
                setFrame(id);
                play?.([label], { owner: 'panel' });
              }}>{label}</button>
            ))}
          </div>
          <button type="button" className={buttonStyle} disabled={!frame} onClick={() => setStep('closing')}>{nextLabel}</button>
        </>
      )}
    </div>
  );
}

function SignalMeter({ label, strength }: { label: string; strength: number }) {
  return (
    <label className="grid gap-1 text-xs font-semibold">
      {label}
      <meter value={strength} min={0} max={1} className="h-4 w-full accent-[var(--seljuk-teal)]" />
    </label>
  );
}

function ListeningSchematic({ point }: { point: MosqueListeningPoint }) {
  const { source, points } = MOSQUE_MINARET;
  const x = (value: number) => 10 + (value - source.x) * 113 / (points.far.x - source.x);
  const y = (value: number) => 18 + (value - source.y) * 17 / (points.far.y - source.y);
  const area = points[point];
  const route = [source, ...listeningPoints.map((position) => points[position])]
    .map((position) => x(position.x) + ',' + y(position.y)).join(' ');

  return (
    <svg viewBox="0 0 134 43" aria-hidden="true" className="h-14 w-full rounded-lg bg-[var(--stone-cream)]">
      <polyline points={route} fill="none" stroke="#47747a" strokeDasharray="3 3" strokeWidth="1.3" />
      <path d="M7 24V16l3-6 3 6v8Z" fill="#9e452e" />
      {listeningPoints.map((position) => (
        <circle key={position} cx={x(points[position].x)} cy={y(points[position].y)} r="2.8" fill="#17374d" />
      ))}
      <circle cx={x(area.x)} cy={y(area.y)} r="5.4" fill="none" stroke="#116e71" strokeWidth="1.6" />
    </svg>
  );
}

function MinaretClosing({ narration, renderHeader, onComplete }: NarratedStopProps) {
  const lesson = lessons.minaret;
  const [step, setStep] = useState<'question' | 'follow-up' | 'repeat'>('question');
  const play = narration?.play;

  if (step === 'repeat') {
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.([lesson.repeat], { owner: 'panel' }))}
        <BirlikteTekrar sentence={lesson.repeat} narration={narration} showListen={false} />
      </div>
    );
  }

  if (step === 'follow-up') {
    return (
      <div className="space-y-3">
        {renderHeader()}
        <CevapKartlari key="follow-up" question={MOSQUE_MINARET_LEARNING.followUp} narration={narration} readQuestion={false}
          onAccept={() => {
            setStep('repeat');
            onComplete();
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.shortQuestion.prompt], { owner: 'answer' }))}
      <CevapKartlari key="question" question={lesson.shortQuestion} narration={narration} onAccept={() => setStep('follow-up')} />
    </div>
  );
}

export function MosqueMinaretStop({ audio, narration, renderHeader, onComplete }: NarratedStopProps & {
  audio: Pick<MosqueAudio, 'enabled' | 'listen' | 'stopTone'>;
}) {
  const lesson = lessons.minaret;
  const [step, setStep] = useState<'listen' | 'message' | 'manners' | 'closing'>('listen');
  const [point, setPoint] = useState<MosqueListeningPoint>('near');
  const [listened, setListened] = useState<MosqueListeningPoint[]>([]);
  const [message, setMessage] = useState<MosqueMinaretMessage | null>(null);
  const [delivery, setDelivery] = useState<MosqueMinaretMessage | null>(null);
  const { enabled, listen: playTone, stopTone } = audio;
  const [unavailable, setUnavailable] = useState(false);
  const play = narration?.play;
  const strength = mosqueSoundStrength(point);

  useEffect(() => stopTone, [stopTone]);

  function listen() {
    setListened((previous) => previous.includes(point) ? previous : [...previous, point]);
    if (enabled) void playTone(strength).then((played) => {
      if (played !== undefined) setUnavailable(!played);
    });
  }

  if (step === 'closing') return <MinaretClosing narration={narration} renderHeader={renderHeader} onComplete={onComplete} />;

  if (step === 'manners') {
    const question = lesson.steps[2].question!;
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.([question.prompt], { owner: 'answer' }))}
        <CevapKartlari question={question} narration={narration} onAccept={() => setStep('closing')} />
      </div>
    );
  }

  if (step === 'message') {
    return (
      <div className="space-y-3">
        {renderHeader(() => play?.([text.minaret.choose], { owner: 'panel' }))}
        <h3 className="font-semibold">{text.minaret.choose}</h3>
        <div className="grid gap-2">
          {messageChoices.map((option) => (
            <button type="button" key={option} className={buttonStyle + ' text-left'}
              aria-pressed={message === option} onClick={() => {
                setMessage(option);
                play?.([text.minaret[option]], { owner: 'panel' });
              }}>{text.minaret[option]}</button>
          ))}
        </div>
        <button type="button" className={buttonStyle} disabled={!message} onClick={() => {
          if (!message) return;
          setDelivery(message);
          play?.([text.minaret[message === 'clear' ? 'clearer' : 'weaker']], { owner: 'panel' });
        }}>{text.minaret.send}</button>
        {delivery && (
          <>
            <SignalMeter label={text.minaret.delivery} strength={mosqueSoundStrength('far') * MOSQUE_MINARET.messages[delivery].clarity} />
            <p role="status">{delivery === 'clear' ? text.minaret.clearer : text.minaret.weaker}</p>
            <button type="button" className={buttonStyle} onClick={() => setStep('manners')}>{nextLabel}</button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {renderHeader(() => play?.([lesson.opening[0], lesson.opening[2], text.minaret.instruction], { owner: 'panel' }))}
      <p>{lesson.opening.join(' ')}</p>
      <h3 className="font-semibold">{text.minaret.instruction}</h3>
      <ListeningSchematic point={point} />
      <div className="grid grid-cols-3 gap-2">
        {listeningPoints.map((target) => (
          <button key={target} type="button" className={buttonStyle} aria-pressed={point === target}
            onClick={() => { stopTone(); setUnavailable(false); setPoint(target); }}>{text.minaret[target]}</button>
        ))}
      </div>
      <SignalMeter label={text.minaret.meter} strength={strength} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={buttonStyle} onClick={listen}>{text.minaret.listen}</button>
        <span className="text-xs">{text.illustrative}</span>
      </div>
      {!enabled && <p>{text.minaret.muted}</p>}
      {enabled && unavailable && <p role="status">{text.minaret.unavailable}</p>}
      {listened.length === listeningPoints.length && (
        <button type="button" className={buttonStyle} onClick={() => {
          stopTone();
          setStep('message');
          play?.([text.minaret.choose], { owner: 'panel' });
        }}>{nextLabel}</button>
      )}
    </div>
  );
}
