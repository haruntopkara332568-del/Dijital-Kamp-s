import { useEffect, useRef, useState, type PointerEvent, type Ref, type RefObject } from 'react';
import { Hand, Stethoscope, Volume2 } from 'lucide-react';
import { useOptionalCampus } from '@/src/app/CampusProviders';
import { DOCTOR_ROOM, DOCTOR_SPEAKER_NAMES, DOCTOR_STETHOSCOPE, doctorPatientDative, doctorPatientName } from '@/src/data/doctorVisitContent';
import type { Position } from '../types';
import type { useDoctorVisit } from '../useDoctorVisit';
import { keyHintText } from '../touchPadVisibility';
import { SceneTargetArrow } from './SceneTargetArrow';

type VisitController = ReturnType<typeof useDoctorVisit>;
type ToolGesture = { kind: 'keyboard' } | { kind: 'pointer'; id: number; offset: Position };
const target = DOCTOR_STETHOSCOPE.chest;
const PICKUP_TARGET = { x: DOCTOR_STETHOSCOPE.pickup.x, y: DOCTOR_STETHOSCOPE.pickup.y + 15 };
/** Ok hastanın başının üstünde durur; göğüsteki işareti örtmez. */
const PATIENT_TARGET = { x: DOCTOR_ROOM.patient.x, y: DOCTOR_ROOM.patient.y - 52 };

/** Çocuk hastaya uzanabilecek yakınlıkta mı? */
function useNearPatient(active: boolean, canReach: () => boolean) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => setNear(canReach()), 150);
    return () => window.clearInterval(timer);
  }, [active, canReach]);
  return active && near;
}

function StethoscopeControl({ layerRef, canReach, prepareAudio, moveTip }: {
  layerRef: RefObject<HTMLDivElement | null>;
  canReach: () => boolean;
  prepareAudio: VisitController['prepareAudio'];
  moveTip: VisitController['moveTip'];
}) {
  const gesture = useRef<ToolGesture | null>(null);

  useEffect(() => {
    function release() {
      gesture.current = null;
      moveTip(null);
    }
    function keyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'e' || event.ctrlKey || event.metaKey || event.altKey || !canReach()) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat || gesture.current) return;
      gesture.current = { kind: 'keyboard' };
      prepareAudio();
      moveTip(target);
    }
    function keyUp(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'e' && gesture.current?.kind === 'keyboard') release();
    }
    window.addEventListener('keydown', keyDown, true);
    window.addEventListener('keyup', keyUp, true);
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', release);
    return () => {
      window.removeEventListener('keydown', keyDown, true);
      window.removeEventListener('keyup', keyUp, true);
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', release);
      release();
    };
  }, [canReach, moveTip, prepareAudio]);

  function worldPoint(event: PointerEvent<HTMLButtonElement>): Position | null {
    const bounds = layerRef.current?.getBoundingClientRect();
    if (!bounds?.width || !bounds.height) return null;
    return {
      x: (event.clientX - bounds.left) * DOCTOR_ROOM.width / bounds.width,
      y: (event.clientY - bounds.top) * DOCTOR_ROOM.height / bounds.height,
    };
  }

  function grab(event: PointerEvent<HTMLButtonElement>, onChest: boolean) {
    if (event.button !== 0 || gesture.current || !canReach()) return;
    const point = worldPoint(event);
    if (!point) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const offset = onChest ? { x: target.x - point.x, y: target.y - point.y } : { x: 0, y: 0 };
    gesture.current = { kind: 'pointer', id: event.pointerId, offset };
    prepareAudio();
    moveTip(onChest ? target : point);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = gesture.current;
    if (current?.kind !== 'pointer' || current.id !== event.pointerId) return;
    const point = worldPoint(event);
    moveTip(point && canReach() ? { x: point.x + current.offset.x, y: point.y + current.offset.y } : null);
  }

  function releasePointer(event: PointerEvent<HTMLButtonElement>) {
    const current = gesture.current;
    if (current?.kind !== 'pointer' || current.id !== event.pointerId) return;
    gesture.current = null;
    moveTip(null);
  }

  const pointerHandlers = {
    onPointerMove: move, onPointerUp: releasePointer, onPointerCancel: releasePointer, onLostPointerCapture: releasePointer,
  };
  const hitArea = 'pointer-events-auto absolute size-12 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-800';

  return (
    <div
      ref={layerRef}
      className="pointer-events-none invisible absolute left-0 top-0 z-10 origin-top-left"
      style={{ width: DOCTOR_ROOM.width, height: DOCTOR_ROOM.height }}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Stetoskobu sürükle"
        className={hitArea + ' cursor-grab active:cursor-grabbing'}
        style={{ left: 'var(--doctor-grip-x)', top: 'var(--doctor-grip-y)' }}
        onPointerDown={(event) => grab(event, false)}
        {...pointerHandlers}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label="Kalp sesini dinlemek için işareti basılı tut"
        className={hitArea + ' cursor-pointer'}
        style={{ left: target.x, top: target.y }}
        onPointerDown={(event) => grab(event, true)}
        {...pointerHandlers}
      />
    </div>
  );
}

export function DoctorVisitOverlay({ visit, bubbleRef, layerRef, canReach, onPickUp, onWalkToPatient, showInstruction, onExit, playerCharacterId }: {
  visit: VisitController;
  playerCharacterId?: string | null;
  bubbleRef: Ref<HTMLDivElement>;
  layerRef: RefObject<HTMLDivElement | null>;
  canReach: () => boolean;
  onPickUp: () => void;
  onWalkToPatient: () => void;
  showInstruction: boolean;
  onExit: () => void;
}) {
  const line = visit.bubble;
  // Dikey telefonda yön tuşları açıksa yönerge onların üstünde kalır.
  const padVisible = useOptionalCampus()?.state.touchPadEnabled ?? false;
  const listening = visit.canUseTool && !visit.heard && !visit.contact;
  const nearPatient = useNearPatient(visit.canUseTool, canReach);
  // Her adımda ne yapılacağı ekranda kalır. Yürünecek adımlarda yönerge düğmedir: dokununca karakter oraya gider.
  const walkStep = visit.canPickUp ? { label: 'Stetoskobu al', go: onPickUp }
    : listening && !nearPatient ? { label: `${doctorPatientDative(playerCharacterId)} yaklaş`, go: onWalkToPatient }
      : null;
  const instruction = visit.contact ? (visit.heard ? 'Kalbi dinledin. Şimdi stetoskobu çek.' : 'Temsilî kalp atışı')
    : listening && nearPatient ? keyHintText('Stetoskobu işarete sürükle ya da işareti veya E tuşunu basılı tut.')
      : null;

  return (
    <>
      {visit.canPickUp && (
        <div
          ref={layerRef}
          className="pointer-events-none invisible absolute left-0 top-0 z-10 origin-top-left"
          style={{ width: DOCTOR_ROOM.width, height: DOCTOR_ROOM.height }}
        >
          <button
            type="button"
            aria-label="Stetoskobu al"
            onClick={onPickUp}
            className="pointer-events-auto absolute h-[52px] w-[104px] -translate-x-1/2 -translate-y-1/2 touch-manipulation cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
            style={{ left: DOCTOR_STETHOSCOPE.counter.x, top: DOCTOR_STETHOSCOPE.counter.y }}
          />
        </div>
      )}
      {visit.canUseTool && (
        <StethoscopeControl layerRef={layerRef} canReach={canReach} prepareAudio={visit.prepareAudio} moveTip={visit.moveTip} />
      )}
      {line && (
        <div
          ref={bubbleRef}
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute z-30 w-[min(302px,calc(100%-24px))] -translate-x-1/2 -translate-y-full rounded-2xl border-2 border-sky-200 bg-white/95 p-3 text-left text-sky-950 shadow-lg"
          style={{
            left: 'clamp(min(163px,50%), var(--doctor-bubble-x, 50%), max(calc(100% - 163px),50%))',
            top: 'clamp(185px, var(--doctor-bubble-y, 48%), calc(100% - 224px))',
          }}
        >
          <p className="text-xs font-bold text-sky-800">{line.speaker === 'patient' ? doctorPatientName(playerCharacterId) : DOCTOR_SPEAKER_NAMES[line.speaker]}</p>
          <p className="mt-1 text-sm font-semibold leading-snug">{line.text}</p>
          {visit.retrySpeech && (
            <button
              type="button"
              aria-label="Doktoru dinle"
              onClick={visit.retrySpeech}
              className="pointer-events-auto mt-1 inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg text-sky-800 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <Volume2 size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      )}
      {walkStep && (
        <SceneTargetArrow layerRef={layerRef} scene={DOCTOR_ROOM} target={visit.canPickUp ? PICKUP_TARGET : PATIENT_TARGET} />
      )}
      {showInstruction && (walkStep || instruction) && (
        <div role="status" className={`pointer-events-none absolute inset-x-3 z-20 flex justify-center sm:inset-x-5 sm:bottom-5 sm:justify-end ${padVisible ? 'bottom-[10.75rem]' : 'bottom-24'}`}>
          {walkStep ? (
            <button
              type="button"
              data-testid="doctor-step"
              onClick={walkStep.go}
              className="pointer-events-auto inline-flex min-h-12 touch-manipulation cursor-pointer items-center gap-2 rounded-full border-2 border-white bg-sky-800 px-5 py-2 text-base font-bold text-white shadow-lg hover:bg-sky-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
            >
              <Stethoscope className="size-6 shrink-0" aria-hidden="true" />
              <span>{walkStep.label}</span>
            </button>
          ) : (
            <p className="inline-flex items-center gap-2 rounded-xl border border-sky-100 bg-white/95 px-3 py-2 text-sm font-semibold text-sky-950 shadow-sm">
              {listening && <Hand className="size-5 shrink-0 text-sky-800" aria-hidden="true" />}
              <span>{instruction}</span>
            </p>
          )}
        </div>
      )}
      {visit.heard && !visit.contact && (
        <button
          type="button"
          className="pointer-events-auto absolute bottom-[10.75rem] right-3 z-30 min-h-[48px] rounded-lg bg-sky-800 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-sky-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 sm:bottom-5 sm:right-5"
          onClick={onExit}
        >
          Sınıfa Dön
        </button>
      )}
    </>
  );
}
