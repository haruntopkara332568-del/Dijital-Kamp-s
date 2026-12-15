import {
  PRESS_CLUB_FLOOR,
  PRESS_CLUB_FLOOR_OBSTACLES,
  PRESS_CLUB_OBSTACLES,
  PRESS_CLUB_SCREENS,
  PRESS_CLUB_STAIR_EDGE,
  PRESS_CLUB_TREADS,
} from '@/src/data/pressClub';
import { PRESS_DISPLAY_POINT, ringZone, standRing } from '@/src/data/interactionPoints';
import type { InteractiveZone, Position } from '../types';
import type { WalkableCanvasEngine } from './WalkableCanvasEngine';

function nearestEdgePosition(position: Position, edge: readonly Position[]) {
  let index = 0;
  let fraction = 0;
  let distance = Infinity;
  for (let i = 0; i < edge.length - 1; i++) {
    const start = edge[i];
    const dx = edge[i + 1].x - start.x;
    const dy = edge[i + 1].y - start.y;
    const t = Math.max(0, Math.min(1,
      ((position.x - start.x) * dx + (position.y - start.y) * dy) / (dx * dx + dy * dy),
    ));
    const gap = Math.hypot(position.x - start.x - dx * t, position.y - start.y - dy * t);
    if (gap < distance) {
      index = i;
      fraction = t;
      distance = gap;
    }
  }
  return { index, fraction, distance };
}

const STEP_DOWN_RADIUS = 80;

export function connectPressClubStairs(
  engine: WalkableCanvasEngine,
  floorZones: readonly InteractiveZone[],
  onScreenOpen: () => void,
) {
  let level = 0;
  let animation: number | null = null;

  const edgeAt = (stepLevel: number) => stepLevel === 0 ? PRESS_CLUB_STAIR_EDGE : PRESS_CLUB_TREADS[stepLevel - 1].edge;

  function updateZones() {
    const zones = level === 0 ? [...floorZones] : [];
    for (const screen of PRESS_CLUB_SCREENS) {
      zones.push({
        ...ringZone(screen.id === 'press-club-display' ? PRESS_DISPLAY_POINT : standRing(screen)),
        id: screen.id, name: screen.name,
        prompt: 'E · Ekranı aç',
        buttonLabel: 'Ekranı aç [E]',
        interactionKey: 'e',
        action: onScreenOpen,
      });
    }
    if (level < PRESS_CLUB_TREADS.length) {
      zones.push({
        id: 'press-club-stair',
        name: 'Basamağa çık',
        prompt: 'Boşluk · Basamağa çık',
        buttonLabel: 'Basamağa çık',
        interactionKey: 'space',
        ...edgeAt(level)[0],
        radius: 24,
        distanceTo: (position) => level === 0 ? nearestEdgePosition(position, PRESS_CLUB_STAIR_EDGE).distance : 0,
        action: () => step(1),
      });
    }
    if (level > 0) {
      // Dokunmatik ekranda aşağı ok yok; basamaktan inmek için düğme.
      // Uzaklığı yarıçapın hemen altında tutulur ki yakındaki ekran düğmesi öne geçsin.
      zones.push({
        id: 'press-club-stair-down',
        name: 'Basamaktan in',
        prompt: 'E · Basamaktan in',
        buttonLabel: 'Basamaktan in [E]',
        interactionKey: 'e',
        ...edgeAt(level)[0],
        radius: STEP_DOWN_RADIUS,
        distanceTo: () => STEP_DOWN_RADIUS - 1,
        action: () => { step(-1); },
      });
    }
    engine.updateInteractiveZones(zones);
  }

  function step(delta: -1 | 1): boolean {
    const next = level + delta;
    if (animation !== null || next < 0 || next > PRESS_CLUB_TREADS.length) return false;

    const from = engine.getPosition();
    const { index, fraction: edgeFraction } = nearestEdgePosition(from, edgeAt(level));
    const nextEdge = edgeAt(next);
    const start = nextEdge[index];
    const end = nextEdge[index + 1];
    const destination = {
      x: start.x + (end.x - start.x) * edgeFraction,
      y: start.y + (end.y - start.y) * edgeFraction,
    };
    const duration = Math.max(180, Math.min(440, Math.hypot(destination.x - from.x, destination.y - from.y) * 5));
    const started = performance.now();

    engine.setInputDisabled(true);
    engine.updateInteractiveZones([]);
    engine.player.direction = delta > 0 ? 'left' : 'right';

    const animate = (time: number) => {
      const fraction = Math.max(0, Math.min(1, (time - started) / duration));
      const smooth = fraction * fraction * (3 - 2 * fraction);
      engine.player.x = from.x + (destination.x - from.x) * smooth;
      engine.player.y = from.y + (destination.y - from.y) * smooth - Math.sin(fraction * Math.PI) * 6;
      if (fraction < 1) {
        animation = requestAnimationFrame(animate);
        return;
      }

      level = next;
      animation = null;
      engine.updateWalkableArea(
        level === 0 ? PRESS_CLUB_FLOOR : PRESS_CLUB_TREADS[level - 1].surface,
        level === 0 ? PRESS_CLUB_FLOOR_OBSTACLES : PRESS_CLUB_OBSTACLES,
      );
      updateZones();
      engine.setInputDisabled(false);
    };
    animation = requestAnimationFrame(animate);
    return true;
  }

  updateZones();
  return {
    handleDirection: (x: number, y: number) => x === 0 && y > 0 && level > 0 && step(-1),
    dispose: () => {
      if (animation !== null) cancelAnimationFrame(animation);
    },
  };
}
