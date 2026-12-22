import { describe, expect, it } from 'vitest';
import {
  CLASSROOM_OBSTACLES, COURTYARD_DOORS, FEET_OFFSET, courtyardDoorZone, doorZone, ringZone,
} from '@/src/data/interactionPoints';
import { DEFAULT_HITBOX, findPath, isPositionBlocked } from '@/src/features/walkable/engine/pathfinding';
import { WalkableCanvasEngine } from '@/src/features/walkable/engine/WalkableCanvasEngine';
import type { InteractiveZone, Position, WalkableSceneConfig } from '@/src/features/walkable/types';
import { COURTYARD_SCENE, SCENES } from './ringScenes';

/** Başlangıç noktaları arasındaki uzaklık (px). Ayrıntılı ölçüm için `YURUME_ADIMI=28` ile çalıştırılır. */
const START_STEP = Number(process.env.YURUME_ADIMI ?? 84);
/** Akıcı ekran ve kare atlayan yavaş akıllı tahta. */
const FRAMES = [1 / 60, 1 / 10];

interface Internals {
  player: Position;
  update: (delta: number) => void;
}

const zone = (id: string, geometry: Omit<InteractiveZone, 'id' | 'name' | 'prompt' | 'action'>): InteractiveZone =>
  ({ id, name: id, prompt: id, action: () => {}, ...geometry });

const CLEARANCE: Partial<Record<string, number>> = { cami_avlusu: 8, harim: 8, gobeklitepe: 10 };

const scenes: [string, WalkableSceneConfig][] = [
  ['courtyard', {
    width: COURTYARD_SCENE.width, height: COURTYARD_SCENE.height, playerSpawn: { x: 700, y: 730 },
    obstacles: [...COURTYARD_SCENE.obstacles],
    interactiveZones: [
      ...Object.entries(COURTYARD_DOORS).map(([id, door]) => zone(id, courtyardDoorZone(door))),
      zone('fountain', ringZone(COURTYARD_SCENE.stands.fountain.ring)),
      zone('exitGate', ringZone(COURTYARD_SCENE.stands.exitGate.ring)),
    ],
  }],
  ...SCENES.map(([name, scene]): [string, WalkableSceneConfig] => [name, {
    width: scene.width, height: scene.height, playerSpawn: { x: 1, y: 1 },
    obstacles: name === 'classroom' ? CLASSROOM_OBSTACLES : [...scene.obstacles],
    walkableArea: scene.floor, walkableMask: scene.mask, pathClearance: CLEARANCE[name],
    interactiveZones: Object.entries(scene.rings).map(([id, ring]) => zone(id, doorZone(ring))),
  }]),
];

function createEngine(config: WalkableSceneConfig, onActive: (zone: InteractiveZone | null) => void, onUnreachable: () => void) {
  const canvas = document.createElement('canvas');
  canvas.width = 1366;
  canvas.height = 768;
  const context = new Proxy({}, { get: () => () => undefined, set: () => true });
  canvas.getContext = (() => context) as unknown as HTMLCanvasElement['getContext'];
  return new WalkableCanvasEngine(canvas, config, { onActiveZoneChange: onActive, onUnreachableTarget: onUnreachable });
}

const targetOf = (item: InteractiveZone): Position =>
  item.walkTarget ?? { x: item.ring!.x, y: item.ring!.y - FEET_OFFSET };

describe('Her halkaya her yerden yürünebilir', () => {
  for (const [name, config] of scenes) {
    it(name, () => {
      const blocked = (x: number, y: number) =>
        x < 16 || y < 20 || x > config.width - 16 || y > config.height - 20 ||
        isPositionBlocked(x, y, config.obstacles, config.width, config.height, DEFAULT_HITBOX, config.walkableArea, config.walkableMask);

      let active: string | undefined;
      let unreachable = 0;
      const engine = createEngine(config, (next) => { active = next?.id; }, () => { unreachable += 1; });
      const { player, update } = engine as unknown as Internals;
      const failures: string[] = [];
      let walks = 0;

      const first = targetOf(config.interactiveZones[0]);
      for (let y = START_STEP / 2; y < config.height; y += START_STEP) {
        for (let x = START_STEP / 2; x < config.width; x += START_STEP) {
          // Öğrencinin hiç giremediği kapalı cepler sayılmaz (ince ızgarada da yol yoksa).
          if (blocked(x, y)) continue;
          if (!findPath({ x, y }, first, config) && !findPath({ x, y }, first, config, DEFAULT_HITBOX, 6)) continue;
          for (const item of config.interactiveZones) {
            for (const delta of FRAMES) {
              walks += 1;
              const before = unreachable;
              Object.assign(player, { x, y });
              const target = targetOf(item);
              engine.navigateWalkToTarget(target.x, target.y);
              for (let time = 0; time < 40 && engine.getPathWaypoints().length > 0; time += delta) update.call(engine, delta);
              if (unreachable > before || active !== item.id) {
                failures.push(`(${x}, ${y}) → ${item.id}, ${Math.round(1 / delta)} kare/sn: ${unreachable > before ? 'yol yok' : `(${Math.round(player.x)}, ${Math.round(player.y)}) noktasında durdu`}`);
              }
            }
          }
        }
      }
      engine.destroy();
      expect(walks).toBeGreaterThan(0);
      if (process.env.YURUME_ADIMI) console.log(name, walks, 'yürüyüş,', failures.length, 'başarısız');
      expect(failures).toEqual([]);
    }, 300000);
  }
});
