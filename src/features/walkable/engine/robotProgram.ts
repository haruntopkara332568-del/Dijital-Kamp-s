import type {
  GridCoord,
  RobotCommand,
  RobotDirection,
  RobotLevelConfig,
} from '@/src/data/softwareEngineerContent';

export type RobotStepOutcome = 'moved' | 'turned' | 'bench' | 'edge' | 'goal';

export type RobotStopReason = 'goal' | 'bench' | 'edge' | 'end';

export interface RobotSimulationStep {
  commandIndex: number;
  command: RobotCommand;
  from: GridCoord;
  to: GridCoord;
  directionBefore: RobotDirection;
  directionAfter: RobotDirection;
  outcome: RobotStepOutcome;
}

export interface RobotProgramResult {
  steps: RobotSimulationStep[];
  path: GridCoord[];
  finalPosition: GridCoord;
  finalDirection: RobotDirection;
  stopReason: RobotStopReason;
  stoppedCommandIndex: number | null;
}

const DIRECTION_ORDER: readonly RobotDirection[] = ['up', 'right', 'down', 'left'];

const DIRECTION_DELTAS: Record<RobotDirection, GridCoord> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

export function turnDirection(
  direction: RobotDirection,
  turn: 'turnRight' | 'turnLeft',
): RobotDirection {
  const currentIndex = DIRECTION_ORDER.indexOf(direction);
  const delta = turn === 'turnRight' ? 1 : -1;
  return DIRECTION_ORDER[(currentIndex + delta + DIRECTION_ORDER.length) % DIRECTION_ORDER.length];
}

export function stepCoord(pos: GridCoord, direction: RobotDirection): GridCoord {
  const delta = DIRECTION_DELTAS[direction];
  return { x: pos.x + delta.x, y: pos.y + delta.y };
}

export function isInsideGrid(pos: GridCoord, level: RobotLevelConfig): boolean {
  return pos.x >= 0 && pos.x < level.cols && pos.y >= 0 && pos.y < level.rows;
}

export function coordsEqual(a: GridCoord, b: GridCoord): boolean {
  return a.x === b.x && a.y === b.y;
}

export function runRobotProgram(
  commands: readonly RobotCommand[],
  level: RobotLevelConfig,
): RobotProgramResult {
  let currentPos: GridCoord = { ...level.start };
  let currentDir: RobotDirection = level.startDirection;
  const path: GridCoord[] = [{ ...level.start }];
  const steps: RobotSimulationStep[] = [];

  for (let i = 0; i < commands.length; i += 1) {
    const command = commands[i];

    if (command === 'turnRight' || command === 'turnLeft') {
      const nextDir = turnDirection(currentDir, command);
      steps.push({
        commandIndex: i,
        command,
        from: { ...currentPos },
        to: { ...currentPos },
        directionBefore: currentDir,
        directionAfter: nextDir,
        outcome: 'turned',
      });
      currentDir = nextDir;
      continue;
    }

    const candidate = stepCoord(currentPos, currentDir);

    if (!isInsideGrid(candidate, level)) {
      steps.push({
        commandIndex: i,
        command,
        from: { ...currentPos },
        to: { ...currentPos },
        directionBefore: currentDir,
        directionAfter: currentDir,
        outcome: 'edge',
      });
      return {
        steps,
        path,
        finalPosition: { ...currentPos },
        finalDirection: currentDir,
        stopReason: 'edge',
        stoppedCommandIndex: i,
      };
    }

    if (coordsEqual(candidate, level.bench)) {
      steps.push({
        commandIndex: i,
        command,
        from: { ...currentPos },
        to: { ...currentPos },
        directionBefore: currentDir,
        directionAfter: currentDir,
        outcome: 'bench',
      });
      return {
        steps,
        path,
        finalPosition: { ...currentPos },
        finalDirection: currentDir,
        stopReason: 'bench',
        stoppedCommandIndex: i,
      };
    }

    const nextPos = { ...candidate };
    path.push(nextPos);

    if (coordsEqual(nextPos, level.goal)) {
      steps.push({
        commandIndex: i,
        command,
        from: { ...currentPos },
        to: nextPos,
        directionBefore: currentDir,
        directionAfter: currentDir,
        outcome: 'goal',
      });
      currentPos = nextPos;
      return {
        steps,
        path,
        finalPosition: { ...currentPos },
        finalDirection: currentDir,
        stopReason: 'goal',
        stoppedCommandIndex: null,
      };
    }

    steps.push({
      commandIndex: i,
      command,
      from: { ...currentPos },
      to: nextPos,
      directionBefore: currentDir,
      directionAfter: currentDir,
      outcome: 'moved',
    });
    currentPos = nextPos;
  }

  return {
    steps,
    path,
    finalPosition: { ...currentPos },
    finalDirection: currentDir,
    stopReason: 'end',
    stoppedCommandIndex: null,
  };
}
