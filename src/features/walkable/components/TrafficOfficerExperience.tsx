import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, Check, DoorOpen, FastForward, Footprints, Hand, Shirt } from 'lucide-react';
import { TRAFFIC_OFFICER as content } from '@/src/data/trafficOfficerContent';
import { getStudentCharacter, STUDENT_CHARACTERS, type StudentCharacterId } from '@/src/data/studentCharacters';
import { loadWalkableImage } from '../engine/assetLoader';
import { useTrafficOfficer } from '../useTrafficOfficer';
import { TrafficOfficerScene, preloadTrafficOfficer } from './TrafficOfficerScene';
import './trafficOfficerExperience.css';

export { preloadTrafficOfficer };

export function TrafficOfficerExperience({ characterId, speechEnabled, suspended, onExit }: {
  characterId?: StudentCharacterId;
  speechEnabled: boolean;
  suspended: boolean;
  onExit: () => void;
}) {
  const player = getStudentCharacter(characterId) ?? STUDENT_CHARACTERS[0];
  const [order] = useState(() => {
    const shuffled = [...STUDENT_CHARACTERS];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  });
  const pedestrians = useMemo(() => order.filter(({ id }) => id !== player.id), [order, player.id]);
  const [assetsReady, setAssetsReady] = useState(false);
  const active = !suspended && assetsReady;
  const session = useTrafficOfficer(active, speechEnabled);
  const { state: { phase, round, stopRequested }, cue, waiting, canStop, canTryCross } = session;
  const trafficControls = round > 0 && ['approach', 'hold', 'brake', 'stopped', 'cross', 'depart'].includes(phase);
  const showStop = round > 0 && (stopRequested && phase === 'approach' || phase === 'brake' || phase === 'stopped' || phase === 'cross');
  const showFinish = phase === 'finish' || phase === 'done';

  useEffect(() => {
    let current = true;
    void Promise.allSettled([preloadTrafficOfficer(), ...STUDENT_CHARACTERS.map(({ atlasUrl }) => loadWalkableImage(atlasUrl))])
      .then(() => { if (current) setAssetsReady(true); });
    return () => { current = false; };
  }, []);

  return (
    <section className="traffic-experience" aria-label={content.title}
      data-phase={phase} data-round={round} onPointerDownCapture={() => { void session.unlock(); }}>
      <div className="traffic-content">
        <p role="status" className="traffic-line">
          {!assetsReady ? content.loading : phase === 'done' ? content.badge : cue}
        </p>

        <div className="traffic-fit">
        <div className="traffic-world">
          <div className="traffic-scene">
            <TrafficOfficerScene session={session} player={player} pedestrians={pedestrians} assetsReady={assetsReady} active={active} />
            {waiting && (
              <span className="traffic-world-mark traffic-wait-mark" data-eastbound={round === 2} role="img" aria-label={content.wait}>
                <Hand aria-hidden="true" />
              </span>
            )}
            {showStop && <span className="traffic-world-mark traffic-stop-mark" aria-hidden="true"><Hand /></span>}
            {showFinish && <span className="traffic-badge" aria-hidden="true"><Check /></span>}
          </div>

          {session.canSkipDemo && (
            <div className="traffic-actions">
              <button type="button" className="traffic-action traffic-exit" onClick={session.skipDemo}>
                <FastForward aria-hidden="true" />{content.skipDemo}
              </button>
            </div>
          )}

          {phase === 'ready' && (
            <div className="traffic-actions">
              <button type="button" className="traffic-action traffic-exit" data-highlight="true" disabled={!active} onClick={session.walk}>
                <Footprints aria-hidden="true" />{content.walkToCrossing}
              </button>
            </div>
          )}

          {phase === 'dress' && (
            <div className="traffic-actions traffic-dress" role="group" aria-label={content.lines.dress}>
              {content.equipment.map(({ id, label }) => (
                <button key={id} type="button" className="traffic-action" data-highlight={!session.state[id]}
                  disabled={!active || session.state[id]} aria-label={label} onClick={() => session.equip(id)}>
                  {session.state[id] ? <Check aria-hidden="true" />
                    : id === 'cap' ? <span className="traffic-cap" aria-hidden="true" /> : <Shirt aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}

          {trafficControls && (
            <div className="traffic-actions">
              <button type="button" className="traffic-action traffic-stop" aria-label={content.stop}
                data-highlight={round === 1 && canStop} disabled={!canStop} onClick={session.stop}>
                <Hand aria-hidden="true" />
                {round === 1 && canStop && <ArrowDown className="traffic-arrow" aria-hidden="true" />}
              </button>
              <button type="button" className="traffic-action traffic-cross" aria-label={content.cross}
                data-highlight={phase === 'stopped'} disabled={!canTryCross} onClick={session.cross}>
                <Footprints aria-hidden="true" />
                {round === 1 && phase === 'stopped' && <ArrowDown className="traffic-arrow" aria-hidden="true" />}
              </button>
            </div>
          )}

          {showFinish && (
            <div className="traffic-actions traffic-finish">
              <span className="traffic-summary" role="img" aria-label={content.stop + ', ' + content.cross}>
                <Hand aria-hidden="true" /><ArrowRight aria-hidden="true" /><Footprints aria-hidden="true" />
              </span>
              <button type="button" className="traffic-action traffic-exit" disabled={!active} onClick={onExit}>
                <DoorOpen aria-hidden="true" />{content.exit}
              </button>
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
