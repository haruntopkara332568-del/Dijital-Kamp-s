import { useEffect, useRef, useState } from 'react';
import { Check, Droplet, Sun, Volume2 } from 'lucide-react';
import {
  AGRICULTURAL_ENGINEER as COPY,
  AGRICULTURAL_LINES,
  AGRICULTURAL_PARCELS,
  MOISTURE_ZONES,
  WATERED_PARCEL,
  type AgriculturalSpeaker,
  type MoistureZone,
} from '@/src/data/agriculturalEngineerContent';
import { AGRICULTURAL_ASSET_URLS, loadWalkableImage } from '../engine/assetLoader';
import { canContinue, readingText, zoneFor } from '../agriculturalFlow';
import { useAgriculturalEngineerVisit } from '../useAgriculturalEngineerVisit';
import './agriculturalEngineer.css';

export interface AgriculturalEngineerExperienceProps {
  speechEnabled: boolean;
  suspended: boolean;
  onExit: () => void;
}

type ArtName = keyof typeof AGRICULTURAL_ASSET_URLS;

const ZONE_ICONS: Record<MoistureZone, typeof Sun> = { dry: Sun, ok: Check, wet: Droplet };
const ZONES: MoistureZone[] = ['dry', 'ok', 'wet'];
const JOB_IDS = ['job1', 'job2', 'job3', 'job4'] as const;
const PEOPLE: AgriculturalSpeaker[] = ['engineer', 'farmer'];

/** Görseller tek tek yüklenir; eksik olanın yerinde düz renkli yer tutucu kalır. */
function useArtwork() {
  const [ready, setReady] = useState<Partial<Record<ArtName, boolean>>>({});
  useEffect(() => {
    let cancelled = false;
    for (const [name, url] of Object.entries(AGRICULTURAL_ASSET_URLS)) {
      loadWalkableImage(url).then(
        () => { if (!cancelled) setReady((current) => ({ ...current, [name]: true })); },
        () => {},
      );
    }
    return () => { cancelled = true; };
  }, []);
  return ready;
}

/** Her parselin damla borusu ve kırmızı vanası (görsel yüzdesi). Vanalar arka plandakilerin üstüne oturur. */
const PIPES = [
  { id: 1, valve: [16, 81], path: 'M16 81 C 13 73 17 65 24 59' },
  { id: 2, valve: [24, 89], path: 'M24 89 C 29 81 30 70 35 60' },
  { id: 3, valve: [81, 89], path: 'M81 89 C 81 78 73 70 68 60' },
] as const;

export function AgriculturalEngineerExperience({ speechEnabled, suspended, onExit }: AgriculturalEngineerExperienceProps) {
  const { state, line, measure, answer, openValve, closeValve, next, replay, reset } =
    useAgriculturalEngineerVisit(!suspended, speechEnabled);
  const art = useArtwork();
  const panel = useRef<HTMLDivElement>(null);
  const { step, index, moisture, readings, shown, valveOpen } = state;
  const valveReady = step === 'openValve' && index === state.queue.length - 1;
  const valveAction = valveReady
    ? { run: openValve, label: COPY.openValve, longLabel: COPY.openValveOf }
    : step === 'closeValve'
      ? { run: closeValve, label: COPY.closeValve, longLabel: COPY.closeValveOf }
      : null;

  // Odaktaki düğme kaybolur veya kapanırsa klavye kullanıcısı yerini yitirmesin.
  const hadFocus = useRef(false);
  useEffect(() => {
    const active = document.activeElement;
    const lost = !active || active === document.body || (active as HTMLButtonElement).disabled;
    if (hadFocus.current && lost) panel.current?.focus({ preventScroll: true });
  }, [step, index]);

  const zone = shown ? zoneFor(moisture[shown]) : null;
  const DeviceIcon = zone ? ZONE_ICONS[zone] : null;

  return (
    <section
      className="agri"
      aria-label={COPY.title}
      onFocusCapture={() => { hadFocus.current = true; }}
      inert={suspended || undefined}
    >
      <p className="agri-sr" aria-live="polite">{shown ? readingText(shown, moisture[shown]) : ''}</p>
      <div className="agri-layout">
        <div className="agri-view">
          <div className="agri-world" data-art={Boolean(art.background)}>
            {art.background
              ? <img className="agri-background" src={AGRICULTURAL_ASSET_URLS.background} alt="" draggable={false} />
              : <p className="agri-garden-name">{COPY.gardenName}</p>}

            <svg className="agri-pipes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {PIPES.map((pipe) => {
                const watering = valveOpen && pipe.id === WATERED_PARCEL;
                return (
                  <g key={pipe.id} data-watering={watering}>
                    <path className="agri-pipe" d={pipe.path} />
                    {watering && <path className="agri-drops" d={pipe.path} />}
                  </g>
                );
              })}
            </svg>

            {PEOPLE.map((person) => (
              <div key={person} className="agri-person" data-person={person} data-speaking={line.speaker === person} aria-hidden="true">
                {art[person]
                  ? <img src={AGRICULTURAL_ASSET_URLS[person]} alt="" draggable={false} />
                  : <span className="agri-person-stub">{COPY.speakers[person]}</span>}
              </div>
            ))}

            {AGRICULTURAL_PARCELS.map((parcel) => {
              const value = readings[parcel.id];
              const parcelZone = value === undefined ? null : zoneFor(value);
              const Icon = parcelZone ? ZONE_ICONS[parcelZone] : null;
              return (
                <button
                  key={parcel.id}
                  type="button"
                  className="agri-parcel"
                  data-parcel={parcel.id}
                  data-zone={parcelZone ?? undefined}
                  data-shown={shown === parcel.id}
                  disabled={step !== 'measure'}
                  aria-label={value === undefined ? `${parcel.name}: ${COPY.measure}` : readingText(parcel.id, value)}
                  onClick={() => measure(parcel.id)}
                >
                  <strong>{parcel.name}</strong>
                  {parcelZone && Icon && (
                    <span className="agri-chip">
                      <Icon aria-hidden="true" />
                      <span>{MOISTURE_ZONES[parcelZone].label}</span>
                      <span>%{value}</span>
                    </span>
                  )}
                </button>
              );
            })}

            {PIPES.map((pipe) => {
              const style = { left: `${pipe.valve[0]}%`, top: `${pipe.valve[1]}%` };
              const open = valveOpen && pipe.id === WATERED_PARCEL;
              // Yalnız sırası gelen vana düğmedir; diğerleri çalışmayan düğme gibi görünmez.
              return pipe.id === WATERED_PARCEL && valveAction ? (
                <button key={pipe.id} type="button" className="agri-valve" data-open={open} style={style}
                  aria-label={valveAction.longLabel} onClick={valveAction.run}>
                  <ValveWheel />
                </button>
              ) : (
                <span key={pipe.id} className="agri-valve" data-open={open} style={style} aria-hidden="true">
                  <ValveWheel />
                </span>
              );
            })}

            {valveOpen && (
              <p className="agri-flowing"><Droplet aria-hidden="true" />{COPY.waterFlowing}</p>
            )}
          </div>
        </div>

        <div className="agri-panel" ref={panel} tabIndex={-1}>
          <div className="agri-bubble" data-speaker={line.speaker}>
            <p role="status">
              <strong>{COPY.speakers[line.speaker]}:</strong> {line.text}
            </p>
            <div className="agri-bubble-actions">
              <button type="button" className="agri-button agri-button-quiet" onClick={replay}>
                <Volume2 aria-hidden="true" />{COPY.listen}
              </button>
              {canContinue(state) && (
                <button type="button" className="agri-button" onClick={next}>{COPY.next}</button>
              )}
            </div>
          </div>

          {(step === 'measure' || shown !== null) && (
            <div className="agri-device">
              <p className="agri-device-name">{COPY.device}</p>
              <p className="agri-device-screen">
                {shown && zone && DeviceIcon ? (
                  <>
                    <span>Parsel {shown} · {COPY.moisture} %{moisture[shown]}</span>
                    <strong><DeviceIcon aria-hidden="true" />{MOISTURE_ZONES[zone].label}</strong>
                  </>
                ) : <span>{COPY.deviceIdle}</span>}
              </p>
              <div className="agri-gauge" aria-hidden="true">
                {ZONES.map((name) => {
                  const Icon = ZONE_ICONS[name];
                  return (
                    <span key={name} data-zone={name} data-active={zone === name}>
                      <Icon />{MOISTURE_ZONES[name].label}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {step === 'recap' && (
            <div className="agri-card">
              <h2>{COPY.recapTitle}</h2>
              <ul className="agri-recap">
                {ZONES.map((name, position) => {
                  const Icon = ZONE_ICONS[name];
                  return (
                    <li key={name} data-zone={name} data-active={index === position}>
                      <Icon aria-hidden="true" />{MOISTURE_ZONES[name].label}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {step === 'question' && (
            <div className="agri-choices" role="group" aria-label={COPY.answerLabel}>
              {AGRICULTURAL_PARCELS.map((parcel) => (
                <button key={parcel.id} type="button" className="agri-button agri-choice" onClick={() => answer(parcel.id)}>
                  {parcel.name}
                </button>
              ))}
            </div>
          )}

          {valveAction && (
            <button type="button" className="agri-button agri-valve-button" onClick={valveAction.run}>
              {valveAction.label}
            </button>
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
                <button type="button" className="agri-button" onClick={reset}>{COPY.retry}</button>
                <button type="button" className="agri-button agri-button-quiet" onClick={onExit}>{COPY.exit}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function ValveWheel() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="14" />
      <path d="M20 6V34M6 20H34" />
      <circle className="agri-valve-hub" cx="20" cy="20" r="4" />
    </svg>
  );
}
