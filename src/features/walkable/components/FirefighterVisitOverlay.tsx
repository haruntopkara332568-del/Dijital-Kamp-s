import { BellRing, Delete, Phone, Volume2 } from 'lucide-react';
import {
  FIREFIGHTER_DRILL,
  FIREFIGHTER_STAGE_NAMES,
  FIREFIGHTER_STATION,
} from '@/src/data/firefighterStationContent';
import type { useFirefighterVisit } from '../useFirefighterVisit';
import { RECORDED_VOICE_CREDIT } from '@/src/data/recordedVoices';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] as const;

const actionButton =
  'min-h-[48px] cursor-pointer rounded-xl px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50';

export function FirefighterVisitOverlay({ visit }: { visit: ReturnType<typeof useFirefighterVisit> }) {
  if (!visit.bubbleVisible) return null;
  const { step, tone } = visit;
  const waiting = tone === 'success';
  const choices = step === 'report' || step === 'exit' ? FIREFIGHTER_DRILL[step].choices : null;

  return (
    <div
      data-testid="firefighter-drill"
      data-step={step}
      className="absolute top-[max(6.5rem,env(safe-area-inset-top))] md:top-20 inset-x-3 z-20 mx-auto flex max-h-[calc(100%-8rem)] max-w-md flex-col items-center gap-2 overflow-y-auto rounded-2xl border border-sky-200 bg-white/95 px-4 py-3 text-center text-sky-950 shadow-lg phone:landscape:inset-x-[4.5rem] phone:landscape:top-2! phone:landscape:max-h-[calc(100%-1rem)] phone:landscape:max-w-xl phone:landscape:py-2"
    >
      <p role="status" data-testid="firefighter-bubble" className="text-sm font-semibold sm:text-base">
        <span className="block text-xs font-bold text-red-700">
          {FIREFIGHTER_STATION.speakerName}
          {FIREFIGHTER_STAGE_NAMES[step] && ` · ${FIREFIGHTER_STAGE_NAMES[step]}`}
        </span>
        <span className={tone === 'success' ? 'text-emerald-800' : tone === 'retry' ? 'text-amber-800' : undefined}>
          {visit.text}
        </span>
      </p>

      {visit.alarmOn && (
        <p data-testid="firefighter-alarm-on" className="flex items-center gap-1 text-xs font-bold text-red-700">
          <BellRing aria-hidden className="h-4 w-4 motion-safe:animate-pulse" />
          Alarm çalıyor
        </p>
      )}

      {step === 'intro' && (
        <button type="button" onClick={visit.start} className={`${actionButton} bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)]`}>
          {FIREFIGHTER_DRILL.intro.action}
        </button>
      )}

      {step === 'alarm' && (
        <button
          type="button"
          onClick={visit.pressAlarm}
          disabled={waiting}
          data-testid="firefighter-alarm-button"
          className="flex min-h-[56px] cursor-pointer items-center gap-2 rounded-full border-4 border-red-900 bg-red-600 px-6 py-2 text-base font-extrabold text-white shadow-md hover:bg-red-700 disabled:cursor-default disabled:opacity-70"
        >
          <BellRing aria-hidden className="h-5 w-5" />
          {FIREFIGHTER_DRILL.alarm.action}
        </button>
      )}

      {step === 'call' && (
        /* Yatay telefonda iki sütun: solda numara ve Ara, sağda tuşlar; hepsi kaydırmadan görünür. */
        <div className="flex w-full max-w-[15rem] flex-col items-center gap-2 phone:landscape:grid phone:landscape:max-w-none phone:landscape:grid-cols-2 phone:landscape:content-start phone:landscape:gap-x-4">
          <p data-testid="firefighter-safe-place" className="text-xs font-bold text-emerald-800 phone:landscape:col-start-1 phone:landscape:row-start-3">
            {FIREFIGHTER_DRILL.call.safePlace}
          </p>
          <output
            data-testid="firefighter-dial-display"
            aria-label="Tuşlanan numara"
            className="block h-10 w-full phone:landscape:col-start-1 phone:landscape:row-start-1 rounded-lg border border-slate-300 bg-slate-50 text-2xl font-bold tracking-[0.4em] text-slate-900"
          >
            {visit.dialed || ' '}
          </output>
          <div className="grid w-full grid-cols-3 gap-1.5 phone:landscape:col-start-2 phone:landscape:row-span-4 phone:landscape:row-start-1 phone:landscape:gap-1" role="group" aria-label="Telefon tuşları">
            {DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => visit.pressDigit(digit)}
                disabled={waiting}
                className={`min-h-[48px] cursor-pointer rounded-lg border border-slate-300 bg-white text-lg font-bold text-slate-900 hover:bg-slate-100 disabled:opacity-50 ${digit === '0' ? 'col-start-2' : ''}`}
              >
                {digit}
              </button>
            ))}
          </div>
          <div className="flex w-full gap-2 phone:landscape:col-start-1 phone:landscape:row-start-2">
            <button
              type="button"
              onClick={visit.clearDigit}
              disabled={waiting || visit.dialed.length === 0}
              className={`${actionButton} flex flex-1 items-center justify-center gap-1 bg-slate-500 hover:bg-slate-600`}
            >
              <Delete aria-hidden className="h-4 w-4" />
              {FIREFIGHTER_DRILL.call.clearLabel}
            </button>
            <button
              type="button"
              onClick={visit.placeCall}
              disabled={waiting || visit.dialed.length === 0}
              className={`${actionButton} flex flex-1 items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-700`}
            >
              <Phone aria-hidden className="h-4 w-4" />
              {FIREFIGHTER_DRILL.call.callLabel}
            </button>
          </div>
          <p className="text-xs text-slate-600 phone:landscape:col-start-1 phone:landscape:row-start-4">{FIREFIGHTER_DRILL.call.note}</p>
        </div>
      )}

      {choices && (
        <div className="flex w-full flex-col gap-1.5" role="group" aria-label="Seçenekler">
          {choices.map((choice) => (
            <button
              key={choice.label}
              type="button"
              onClick={() => visit.choose(choice)}
              disabled={waiting || visit.wrongChoices.includes(choice.label)}
              className="min-h-[48px] cursor-pointer rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-950 hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}

      {step === 'done' && (
        <button type="button" onClick={visit.restart} className={`${actionButton} bg-[var(--seljuk-teal)] hover:bg-[var(--seljuk-teal-hover)]`}>
          {FIREFIGHTER_DRILL.done.action}
        </button>
      )}

      {!waiting && (
        <button
          type="button"
          onClick={visit.listen}
          className="flex min-h-[48px] cursor-pointer items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold text-[var(--seljuk-teal)] underline-offset-2 hover:underline"
        >
          <Volume2 aria-hidden className="h-4 w-4" />
          {FIREFIGHTER_STATION.listenButtonLabel}
        </button>
      )}
      {visit.recordedSpeaking && <p className="voice-credit">{RECORDED_VOICE_CREDIT}</p>}
    </div>
  );
}
