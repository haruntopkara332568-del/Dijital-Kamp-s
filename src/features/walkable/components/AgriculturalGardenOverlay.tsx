import { useEffect, useRef, type Ref } from 'react';
import { Check, Droplet, Sun, Volume2 } from 'lucide-react';
import {
  AGRICULTURAL_ENGINEER as COPY,
  AGRICULTURAL_LINES,
  AGRICULTURAL_PARCELS,
  MOISTURE_ZONES,
  type MoistureZone,
} from '@/src/data/agriculturalEngineerContent';
import { canContinue, readingText, zoneFor } from '../agriculturalFlow';
import { RECORDED_VOICE_CREDIT } from '@/src/data/recordedVoices';
import type { useAgriculturalEngineerVisit } from '../useAgriculturalEngineerVisit';
import type { InteractiveZone } from '../types';
import './agriculturalEngineer.css';

const ZONE_ICONS: Record<MoistureZone, typeof Sun> = { dry: Sun, ok: Check, wet: Droplet };
const ZONES: MoistureZone[] = ['dry', 'ok', 'wet'];
const JOB_IDS = ['job1', 'job2', 'job3', 'job4'] as const;

export function AgriculturalGardenOverlay({ visit, layerRef, activeZone, onInteract, onRetry, onExit }: {
  visit: ReturnType<typeof useAgriculturalEngineerVisit>;
  layerRef: Ref<HTMLDivElement>;
  activeZone: InteractiveZone | null;
  onInteract: () => void;
  onRetry: () => void;
  onExit: () => void;
}) {
  const { state, line, next, replay, answer } = visit;
  const { step, index, moisture, readings, shown, valveOpen } = state;
  const panel = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  const zone = activeZone?.id.startsWith('agri-') ? activeZone : null;

  // Odaktaki düğme kaybolursa klavye kullanıcısı yerini yitirmesin.
  useEffect(() => {
    const active = document.activeElement;
    if (hadFocus.current && (!active || active === document.body)) panel.current?.focus({ preventScroll: true });
  }, [step, index, zone?.id]);

  return (
    <>
      {visit.clipPlaying && <p className="voice-credit">{RECORDED_VOICE_CREDIT}</p>}
      <p className="agri-sr" aria-live="polite">{shown ? readingText(shown, moisture[shown]) : ''}</p>

      <div ref={layerRef} className="agri-values" aria-hidden="true">
        {AGRICULTURAL_PARCELS.map(({ id, name }) => {
          const value = readings[id];
          if (value === undefined) return null;
          const level = zoneFor(value);
          const Icon = ZONE_ICONS[level];
          return (
            <div key={id} className="agri-value" data-anchor={id} data-zone={level} data-shown={shown === id}>
              <span className="agri-value-name">{name}</span>
              <span className="agri-value-reading"><Icon />%{value} {MOISTURE_ZONES[level].label}</span>
            </div>
          );
        })}
      </div>

      <div
        ref={panel}
        className="agri-panel"
        data-step={step}
        data-walk={step !== 'recap' && step !== 'question' && step !== 'done'}
        tabIndex={-1}
        onFocusCapture={() => { hadFocus.current = true; }}
      >
        <div className="agri-bubble">
          <p role="status"><strong>{COPY.speaker}:</strong> {line.text}</p>
          <div className="agri-bubble-actions">
            <button type="button" className="agri-button agri-button-quiet" onClick={replay}>
              <Volume2 aria-hidden="true" />{COPY.listen}
            </button>
            {(canContinue(state) || state.aside) && (
              <button type="button" className="agri-button" onClick={next}>{COPY.next}</button>
            )}
          </div>
        </div>

        {valveOpen && <p className="agri-flowing"><Droplet aria-hidden="true" />{COPY.waterFlowing}</p>}

        {zone && (
          <div className="agri-prompt">
            <p id="agri-prompt-name">{zone.name}</p>
            <button type="button" className="agri-button" aria-describedby="agri-prompt-name" aria-keyshortcuts="E" onClick={onInteract}>
              {zone.buttonLabel}
            </button>
          </div>
        )}

        {step === 'recap' && (
          <div className="agri-card">
            <h2>{COPY.recapTitle}</h2>
            <ul className="agri-recap">
              {ZONES.map((level, position) => {
                const Icon = ZONE_ICONS[level];
                return (
                  <li key={level} data-zone={level} data-active={index === position}>
                    <Icon aria-hidden="true" />{MOISTURE_ZONES[level].label}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {step === 'question' && (
          <div className="agri-choices" role="group" aria-label={COPY.answerLabel}>
            {AGRICULTURAL_PARCELS.map(({ id, name }) => (
              <button key={id} type="button" className="agri-button agri-button-quiet" onClick={() => answer(id)}>
                {name}
              </button>
            ))}
          </div>
        )}

        {step === 'done' && (
          <>
            <div className="agri-card">
              <h2>{COPY.jobsTitle}</h2>
              <ul className="agri-jobs">
                {JOB_IDS.map((id, position) => (
                  <li key={id} data-active={index === position}>{AGRICULTURAL_LINES[id].text}</li>
                ))}
              </ul>
            </div>
            <div className="agri-choices">
              <button type="button" className="agri-button" onClick={onRetry}>{COPY.retry}</button>
              <button type="button" className="agri-button agri-button-quiet" onClick={onExit}>{COPY.exit}</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
