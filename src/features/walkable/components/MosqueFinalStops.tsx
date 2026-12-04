import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { RotateCw } from 'lucide-react';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_INSCRIPTION, MOSQUE_MINARET, MOSQUE_PANEL_TEXT as text, MOSQUE_TILE,
  mosqueSoundStrength, type MosqueListeningPoint, type MosqueMinaretMessage,
} from '@/src/data/mosque';
import { MOSQUE_TILE_PIECES, mosqueTileBoardImage, mosqueTilePieceImage, type MosqueTilePiece } from '../engine/mosqueTilePattern';

const buttonStyle = 'min-h-11 rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)] px-3 py-2 text-sm font-semibold hover:bg-[var(--seljuk-teal-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seljuk-teal)] aria-pressed:border-[var(--seljuk-teal)] aria-pressed:ring-2 aria-pressed:ring-[var(--seljuk-teal)] disabled:opacity-50';
const tileChoices = MOSQUE_TILE_PIECES.map((piece) => ({ piece, image: mosqueTilePieceImage(piece) }));
const listeningPoints = ['near', 'far'] as const;
const messageChoices = ['clear', 'winding'] as const;

function Reflection({ onComplete }: { onComplete?: () => void }) {
  useEffect(() => { onComplete?.(); }, [onComplete]);
  return <p role="status" className="rounded-xl bg-[var(--stone-cream)] p-3 font-semibold">{MOSQUE_ACTIVITY_TEXT.reflection}</p>;
}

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
        <>
          <p className="font-semibold">{text.tile.done}</p>
          <Reflection />
        </>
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

export function MosqueInscriptionStop({ onComplete }: { onComplete: () => void }) {
  const [draft, setDraft] = useState('');
  const [sentence, setSentence] = useState<string | null>(null);
  const inputId = useId();
  const { image, width, height, crop, maxLength } = MOSQUE_INSCRIPTION;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (trimmed) setSentence(trimmed);
  }

  return (
    <div className="space-y-3">
      <figure className="overflow-hidden rounded-xl border border-[var(--campus-border)] bg-[var(--stone-cream)]">
        <svg role="img" aria-label={text.inscription.detail} viewBox={crop.x + ' ' + crop.y + ' ' + crop.width + ' ' + crop.height}
          className="block w-full" style={{ aspectRatio: crop.width / crop.height }}>
          <image href={image} width={width} height={height} />
        </svg>
        <figcaption className="px-3 py-2">{text.inscription.notice}</figcaption>
      </figure>

      {sentence === null ? (
        <form className="space-y-2 border-t border-[var(--campus-border)] pt-3" onSubmit={submit}>
          <label htmlFor={inputId} className="block font-semibold">{text.inscription.question}</label>
          <textarea id={inputId} aria-describedby={inputId + '-privacy'} rows={2} maxLength={maxLength}
            value={draft} onChange={(event) => setDraft(event.target.value)}
            className="w-full resize-y rounded-lg border border-[var(--campus-border)] px-3 py-2 text-base" />
          <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1 text-xs">
            <p id={inputId + '-privacy'}>{text.inscription.privacy}</p>
            <span className="tabular-nums">{draft.length} / {maxLength}</span>
          </div>
          <button type="submit" className={buttonStyle} disabled={!draft.trim()}>{text.inscription.show}</button>
        </form>
      ) : (
        <>
          <section aria-label={text.inscription.personal} className="space-y-1 rounded-xl border-2 border-[var(--seljuk-teal)] bg-[var(--seljuk-teal-soft)] p-3">
            <h3 className="font-bold">{text.inscription.personal}</h3>
            <p className="whitespace-pre-wrap break-words">{sentence}</p>
          </section>
          <Reflection onComplete={onComplete} />
        </>
      )}
    </div>
  );
}

function SignalMeter({ label, strength }: { label: string; strength: number }) {
  return (
    <label className="grid gap-1 text-xs font-semibold">
      {label}
      <progress value={strength} max={1} className="h-3 w-full accent-[var(--seljuk-teal)]" />
    </label>
  );
}

function useMinaretTone(speechEnabled: boolean) {
  const sound = useRef<AudioContext | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  const stopTone = useCallback(() => {
    const active = sound.current;
    sound.current = null;
    if (active) void active.close().catch(() => {});
  }, []);

  useEffect(() => {
    if (!speechEnabled) stopTone();
    return stopTone;
  }, [speechEnabled, stopTone]);

  function playTone(strength: number) {
    stopTone();
    if (!speechEnabled) return;
    if (typeof AudioContext === 'undefined') { setUnavailable(true); return; }

    let context: AudioContext;
    try {
      context = new AudioContext();
    } catch {
      setUnavailable(true);
      return;
    }
    sound.current = context;
    const fail = () => {
      if (sound.current !== context) return;
      stopTone();
      setUnavailable(true);
    };

    try {
      const tone = context.createOscillator();
      const distance = context.createGain();
      distance.gain.value = strength;
      const envelope = context.createGain();
      const now = context.currentTime;
      tone.type = 'sine';
      tone.frequency.value = 440;
      envelope.gain.setValueAtTime(0.001, now);
      envelope.gain.exponentialRampToValueAtTime(0.12, now + 0.035);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      tone.connect(distance).connect(envelope).connect(context.destination);
      tone.onended = () => { if (sound.current === context) stopTone(); };
      tone.start(now);
      tone.stop(now + 0.28);
      setUnavailable(false);
      void context.resume().catch(fail);
    } catch {
      fail();
    }
  }

  return { playTone, stopTone, unavailable };
}

function ListeningSchematic({ point }: { point: MosqueListeningPoint }) {
  const { source, points } = MOSQUE_MINARET;
  const x = (value: number) => 10 + (value - source.x) * 113 / (points.far.x - source.x);
  const y = (value: number) => 15 + (value - source.y) * 17 / (points.far.y - source.y);
  const area = points[point];

  return (
    <svg viewBox="0 0 134 40" aria-hidden="true" className="h-14 w-full rounded-lg bg-[var(--stone-cream)]">
      <path d={'M ' + x(source.x) + ' ' + y(source.y) + ' L ' + x(points.near.x) + ' ' + y(points.near.y) +
        ' L ' + x(points.far.x) + ' ' + y(points.far.y)} fill="none" stroke="#47747a" strokeDasharray="3 3" strokeWidth="1.3" />
      <path d="M7 21V13l3-6 3 6v8Z" fill="#9e452e" />
      {listeningPoints.map((position) => (
        <circle key={position} cx={x(points[position].x)} cy={y(points[position].y)} r="2.8" fill="#17374d" />
      ))}
      <circle cx={x(area.x)} cy={y(area.y)} r="5.4" fill="none" stroke="#116e71" strokeWidth="1.6" />
    </svg>
  );
}

export function MosqueMinaretStop({ speechEnabled, onComplete }: { speechEnabled: boolean; onComplete: () => void }) {
  const [point, setPoint] = useState<MosqueListeningPoint>('near');
  const [listened, setListened] = useState<MosqueListeningPoint[]>([]);
  const [message, setMessage] = useState<MosqueMinaretMessage | null>(null);
  const [delivery, setDelivery] = useState<MosqueMinaretMessage | null>(null);
  const { playTone, stopTone, unavailable } = useMinaretTone(speechEnabled);
  const strength = mosqueSoundStrength(point);

  function listen() {
    setListened((previous) => previous.includes(point) ? previous : [...previous, point]);
    playTone(strength);
  }

  return (
    <div className="space-y-3">
      <p>{text.minaret.instruction}</p>
      <ListeningSchematic point={point} />
      <div className="grid grid-cols-2 gap-2">
        {listeningPoints.map((target) => (
          <button key={target} type="button" className={buttonStyle} aria-pressed={point === target}
            onClick={() => { stopTone(); setPoint(target); }}>{text.minaret[target]}</button>
        ))}
      </div>
      <SignalMeter label={text.minaret.meter} strength={strength} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={buttonStyle} onClick={listen}>{text.minaret.listen}</button>
        <span className="text-xs">{text.illustrative}</span>
      </div>
      {!speechEnabled && <p>{text.minaret.muted}</p>}
      {speechEnabled && unavailable && <p role="status">{text.minaret.unavailable}</p>}

      {listened.length === listeningPoints.length && (
        <div className="space-y-2 border-t border-[var(--campus-border)] pt-3">
          <p className="font-semibold">{text.minaret.choose}</p>
          <div className="grid gap-2">
            {messageChoices.map((option) => (
              <button type="button" key={option} className={buttonStyle + ' text-left'}
                aria-pressed={message === option} onClick={() => setMessage(option)}>{text.minaret[option]}</button>
            ))}
          </div>
          <button type="button" className={buttonStyle} disabled={!message} onClick={() => setDelivery(message)}>{text.minaret.send}</button>
          {delivery && (
            <>
              <SignalMeter label={text.minaret.delivery} strength={mosqueSoundStrength('far') * MOSQUE_MINARET.messages[delivery].clarity} />
              <p role="status">{delivery === 'clear' ? text.minaret.clearer : text.minaret.weaker}</p>
              <Reflection onComplete={onComplete} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
