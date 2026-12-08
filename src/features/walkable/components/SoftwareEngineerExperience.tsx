import { useEffect, useMemo } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  MapPin,
  OctagonAlert,
  Play,
  RotateCcw,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { SeljukStarMotif } from '@/src/components/svg/SeljukStarMotif';
import {
  ROBOT_COMMAND_LABELS,
  ROBOT_COMMANDS,
  ROBOT_DIRECTION_LABELS,
  SOFTWARE_ENGINEER_LEVEL,
  SOFTWARE_ENGINEER_TEXT,
  type RobotCommand,
  type RobotLevelConfig,
} from '@/src/data/softwareEngineerContent';
import { useSoftwareEngineerExperience } from '../useSoftwareEngineerExperience';
import {
  CourtyardBenchSvg,
  RobotWithBooksSvg,
  WorkshopPortalSvg,
} from './SoftwareEngineerArtwork';
import './softwareEngineerExperience.css';

export interface SoftwareEngineerExperienceProps {
  speechEnabled: boolean;
  suspended?: boolean;
  level?: RobotLevelConfig;
  onExit?: () => void;
}

function CommandIcon({ command, size = 24 }: { command: RobotCommand; size?: number }) {
  if (command === 'forward') {
    return <ArrowUp width={size} height={size} strokeWidth={2.6} aria-hidden="true" />;
  }
  if (command === 'turnRight') {
    return <CornerUpRight width={size} height={size} strokeWidth={2.6} aria-hidden="true" />;
  }
  return <CornerUpLeft width={size} height={size} strokeWidth={2.6} aria-hidden="true" />;
}

export function SoftwareEngineerExperience({
  speechEnabled,
  suspended = false,
  level = SOFTWARE_ENGINEER_LEVEL,
}: SoftwareEngineerExperienceProps) {
  const session = useSoftwareEngineerExperience({
    speechEnabled,
    suspended,
    level,
  });

  const {
    commands,
    phase,
    isRunning,
    isCompleted,
    canEdit,
    robotPosition,
    robotDirection,
    visitedPath,
    activeCommandIndex,
    stoppedCommandIndex,
    editingSlotIndex,
    liveAnnouncement,
    reducedMotion,
    statusMessage,
    visibleSlotCount,
    addCommand,
    replaceCommand,
    removeCommand,
    undoCommand,
    resetProgram,
    runProgram,
    toggleSlotEditor,
    closeSlotEditor,
  } = session;

  // Komut değiştirme çekmecesi açıkken Escape yalnızca çekmeceyi kapatsın
  useEffect(() => {
    if (editingSlotIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeSlotEditor();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [closeSlotEditor, editingSlotIndex]);

  const visitedSet = useMemo(() => {
    const keys = new Set<string>();
    for (const point of visitedPath) {
      keys.add(`${point.x},${point.y}`);
    }
    return keys;
  }, [visitedPath]);

  const trailPoints = useMemo(() => {
    return visitedPath
      .map((point) => {
        const cx = ((point.x + 0.5) / level.cols) * 500;
        const cy = ((point.y + 0.5) / level.rows) * 500;
        return `${cx},${cy}`;
      })
      .join(' ');
  }, [level.cols, level.rows, visitedPath]);

  const tiles = useMemo(() => {
    const list: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < level.rows; y += 1) {
      for (let x = 0; x < level.cols; x += 1) {
        list.push({ x, y });
      }
    }
    return list;
  }, [level.cols, level.rows]);

  const robotLeftPercent = ((robotPosition.x + 0.5) / level.cols) * 100;
  const robotTopPercent = ((robotPosition.y + 0.5) / level.rows) * 100;
  const robotAriaLabel = `${SOFTWARE_ENGINEER_TEXT.robotLabel}, yön: ${ROBOT_DIRECTION_LABELS[robotDirection]}`;

  return (
    <section
      className="se-experience"
      aria-label={SOFTWARE_ENGINEER_TEXT.sceneTitle}
      data-phase={phase}
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
    >
      {/* Ekran okuyucu için canlı durum bildirimleri */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <div className="se-shell">
        {/* Konuşma balonu ve nötr sonuç kartı */}
        <div
          className="se-status-card"
          data-phase={phase}
          role="status"
        >
          {phase === 'goal' ? (
            <CheckCircle2 className="se-status-icon" aria-hidden="true" />
          ) : phase === 'bench' || phase === 'edge' || phase === 'end' ? (
            <OctagonAlert className="se-status-icon" aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 32 32" className="se-status-icon" aria-hidden="true">
              <SeljukStarMotif cx={16} cy={16} radius={13} />
            </svg>
          )}
          <p className="se-status-text">{statusMessage}</p>
        </div>

        <div className="se-workspace">
          {/* Sol / Üst: Selçuklu avlusu ve 5x5 taş ızgara */}
          <div className="se-courtyard-panel">
            <WorkshopPortalSvg
              title={SOFTWARE_ENGINEER_TEXT.workshopTitle}
              delivered={isCompleted}
            />

            <div
              className="se-grid-stage"
              role="region"
              aria-label={SOFTWARE_ENGINEER_TEXT.gridAriaLabel}
            >
              <div className="se-grid-tiles" data-testid="robot-grid">
                {tiles.map(({ x, y }) => {
                  const isStart = x === level.start.x && y === level.start.y;
                  const isBench = x === level.bench.x && y === level.bench.y;
                  const isGoal = x === level.goal.x && y === level.goal.y;
                  const isVisited = visitedPath.length > 1 && visitedSet.has(`${x},${y}`);

                  return (
                    <div
                      key={`${x}-${y}`}
                      className="se-tile"
                      data-coord={`${x},${y}`}
                      data-alt={(x + y) % 2 === 1 ? 'true' : 'false'}
                      data-start={isStart ? 'true' : undefined}
                      data-bench={isBench ? 'true' : undefined}
                      data-goal={isGoal ? 'true' : undefined}
                      data-visited={isVisited ? 'true' : undefined}
                    >
                      {isStart && (
                        <span className="se-marker se-marker-start">
                          <MapPin aria-hidden="true" />
                          <span>{SOFTWARE_ENGINEER_TEXT.startLabel}</span>
                        </span>
                      )}

                      {isGoal && (
                        <span className="se-marker se-marker-goal">
                          <Flag aria-hidden="true" />
                          <span>{SOFTWARE_ENGINEER_TEXT.goalLabel}</span>
                        </span>
                      )}

                      {isBench && (
                        <div className="se-bench-wrap">
                          <CourtyardBenchSvg label={SOFTWARE_ENGINEER_TEXT.benchLabel} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Robotun izlediği parlayan yol izi */}
              {visitedPath.length > 1 && (
                <svg
                  className="se-trail-svg"
                  viewBox="0 0 500 500"
                  aria-hidden="true"
                  data-testid="robot-path-trail"
                >
                  <polyline className="se-trail-glow" points={trailPoints} />
                  <polyline className="se-trail-line" points={trailPoints} />
                  {visitedPath.map((point, index) => (
                    <circle
                      key={`${point.x}-${point.y}-${index}`}
                      className="se-trail-dot"
                      cx={((point.x + 0.5) / level.cols) * 500}
                      cy={((point.y + 0.5) / level.rows) * 500}
                      r={index === visitedPath.length - 1 ? 8 : 5}
                    />
                  ))}
                </svg>
              )}

              {/* Kitap taşıyan robot ve yön oku */}
              <div className="se-robot-layer">
                <div
                  className="se-robot-actor"
                  data-testid="campus-robot"
                  data-x={robotPosition.x}
                  data-y={robotPosition.y}
                  data-direction={robotDirection}
                  style={{
                    left: `${robotLeftPercent}%`,
                    top: `${robotTopPercent}%`,
                  }}
                >
                  <RobotWithBooksSvg
                    direction={robotDirection}
                    delivered={isCompleted}
                    ariaLabel={robotAriaLabel}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sağ / Alt: Ahşap komut konsolu */}
          <div className="se-console">
            <div className="se-console-header">
              <span className="se-tile-inlay" aria-hidden="true">
                <svg viewBox="0 0 32 32" width={20} height={20} aria-hidden="true">
                  <SeljukStarMotif
                    cx={16}
                    cy={16}
                    radius={13}
                    fill="var(--seljuk-turquoise-bright)"
                    stroke="var(--stone-cream)"
                    innerFill="var(--sandstone-gold-soft)"
                    accentFill="var(--seljuk-teal-shade)"
                  />
                </svg>
              </span>
              <h2 className="se-console-heading">
                {SOFTWARE_ENGINEER_TEXT.commandStripLabel}
              </h2>
              <span className="se-tile-inlay" aria-hidden="true">
                <svg viewBox="0 0 32 32" width={20} height={20} aria-hidden="true">
                  <SeljukStarMotif
                    cx={16}
                    cy={16}
                    radius={13}
                    fill="var(--seljuk-turquoise-bright)"
                    stroke="var(--stone-cream)"
                    innerFill="var(--sandstone-gold-soft)"
                    accentFill="var(--seljuk-teal-shade)"
                  />
                </svg>
              </span>
            </div>

            {/* Komut şeridi (en az 10 yer) */}
            <div
              className="se-strip-tray"
              role="group"
              aria-label={SOFTWARE_ENGINEER_TEXT.commandStripLabel}
              data-testid="command-strip"
            >
              <div className="se-strip-grid">
                {Array.from({ length: visibleSlotCount }, (_, slotIndex) => {
                  const command = commands[slotIndex];
                  if (!command) {
                    return (
                      <div key={slotIndex} className="se-slot-cell">
                        <div className="se-slot-empty" aria-hidden="true">
                          {slotIndex + 1}
                        </div>
                      </div>
                    );
                  }

                  const isActive = activeCommandIndex === slotIndex;
                  const isStopped = stoppedCommandIndex === slotIndex;
                  const isEditing = editingSlotIndex === slotIndex;
                  const cmdMeta = ROBOT_COMMANDS.find((item) => item.id === command);

                  return (
                    <div key={slotIndex} className="se-slot-cell">
                      <button
                        type="button"
                        className="se-slot-btn"
                        disabled={!canEdit}
                        data-testid={`strip-slot-${slotIndex}`}
                        data-command={command}
                        data-active={isActive ? 'true' : undefined}
                        data-stopped={isStopped ? 'true' : undefined}
                        data-editing={isEditing ? 'true' : undefined}
                        aria-expanded={canEdit ? isEditing : undefined}
                        aria-label={SOFTWARE_ENGINEER_TEXT.slotButtonLabel(
                          slotIndex,
                          ROBOT_COMMAND_LABELS[command],
                          isStopped,
                        )}
                        onClick={() => toggleSlotEditor(slotIndex)}
                      >
                        {isActive && (
                          <span className="se-slot-active-pointer" aria-hidden="true" />
                        )}
                        <span className="se-slot-num" aria-hidden="true">
                          {slotIndex + 1}
                        </span>
                        <CommandIcon command={command} size={20} />
                        <span className="se-slot-short">
                          {cmdMeta?.shortLabel ?? ROBOT_COMMAND_LABELS[command]}
                        </span>
                        {isStopped && (
                          <span className="se-slot-stop-pill">
                            <OctagonAlert width={10} height={10} aria-hidden="true" />
                            <span>{SOFTWARE_ENGINEER_TEXT.stoppedBadgeLabel}</span>
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Şerideki komutu değiştirme veya silme alanı */}
            {canEdit && editingSlotIndex !== null && commands[editingSlotIndex] && (
              <div
                className="se-slot-editor"
                role="group"
                aria-label={SOFTWARE_ENGINEER_TEXT.slotEditorTitle(editingSlotIndex)}
                data-testid="slot-editor"
              >
                <div className="se-slot-editor-head">
                  <p className="se-slot-editor-title">
                    {SOFTWARE_ENGINEER_TEXT.slotEditorTitle(editingSlotIndex)}
                  </p>
                  <button
                    type="button"
                    className="se-editor-close"
                    onClick={closeSlotEditor}
                    aria-label={SOFTWARE_ENGINEER_TEXT.closeEditorButton}
                  >
                    <X width={16} height={16} aria-hidden="true" />
                    <span>{SOFTWARE_ENGINEER_TEXT.closeEditorButton}</span>
                  </button>
                </div>
                <div className="se-slot-editor-actions">
                  {ROBOT_COMMANDS.map((cmd) => (
                    <button
                      key={cmd.id}
                      type="button"
                      className="se-editor-btn"
                      data-current={commands[editingSlotIndex] === cmd.id ? 'true' : undefined}
                      onClick={() => replaceCommand(editingSlotIndex, cmd.id)}
                    >
                      <CommandIcon command={cmd.id} size={18} />
                      <span>{cmd.label}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="se-editor-btn se-editor-btn-delete"
                    onClick={() => removeCommand(editingSlotIndex)}
                  >
                    <Trash2 width={18} height={18} aria-hidden="true" />
                    <span>{SOFTWARE_ENGINEER_TEXT.deleteCommandButton}</span>
                  </button>
                </div>
              </div>
            )}

            {/* 3 Komut Kartı */}
            <div
              className="se-command-cards"
              role="group"
              aria-label={SOFTWARE_ENGINEER_TEXT.commandCardsLabel}
            >
              {ROBOT_COMMANDS.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  className="se-command-card"
                  disabled={!canEdit || commands.length >= level.maxCommands}
                  onClick={() => addCommand(cmd.id)}
                >
                  <CommandIcon command={cmd.id} size={28} />
                  <span>{cmd.label}</span>
                </button>
              ))}
            </div>

            {/* Geri al, Sıfırla ve Çalıştır / Yeniden dene */}
            <div className="se-control-bar">
              <button
                type="button"
                className="se-util-btn"
                disabled={!canEdit || commands.length === 0}
                onClick={undoCommand}
              >
                <Undo2 width={18} height={18} aria-hidden="true" />
                <span>{SOFTWARE_ENGINEER_TEXT.undoButton}</span>
              </button>

              <button
                type="button"
                className="se-util-btn"
                disabled={isRunning || commands.length === 0}
                onClick={resetProgram}
              >
                <RotateCcw width={18} height={18} aria-hidden="true" />
                <span>{SOFTWARE_ENGINEER_TEXT.resetButton}</span>
              </button>

              {isCompleted ? (
                <button
                  type="button"
                  className="se-retry-btn"
                  onClick={resetProgram}
                >
                  <RotateCcw width={20} height={20} aria-hidden="true" />
                  <span>{SOFTWARE_ENGINEER_TEXT.retryButton}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="se-run-btn"
                  disabled={isRunning || commands.length === 0}
                  onClick={runProgram}
                >
                  <Play width={22} height={22} fill="currentColor" aria-hidden="true" />
                  <span>
                    {isRunning
                      ? SOFTWARE_ENGINEER_TEXT.runningButton
                      : SOFTWARE_ENGINEER_TEXT.runButton}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
