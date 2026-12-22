import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { CAMPUS_GUIDE_PLACES } from '@/src/data/campusGuide';
import { COURTYARD_DOORS, FEET_OFFSET, courtyardDoorZone, ringZone } from '@/src/data/interactionPoints';
import { WalkableControlsOverlay } from '@/src/features/walkable/components/WalkableControlsOverlay';
import { courtyardInteriorByZone } from '@/src/features/walkable/engine/courtyardInteriorLoader';
import { COURTYARD_SIGN_AREAS } from '@/src/features/walkable/engine/courtyardSceneRenderer';
import { WalkableCanvasEngine } from '@/src/features/walkable/engine/WalkableCanvasEngine';
import type { InteractiveZone, Position, WalkableSceneConfig } from '@/src/features/walkable/types';
import { COURTYARD_SCENE } from './ringScenes';

type DoorId = keyof typeof COURTYARD_DOORS;
const DOOR_IDS = Object.keys(COURTYARD_DOORS) as DoorId[];
const START: Position = { x: 700, y: 730 };

function setup() {
  const actions = Object.fromEntries([...DOOR_IDS, 'fountain'].map((id) => [id, vi.fn()]));
  const zones: InteractiveZone[] = [
    ...DOOR_IDS.map((id) => ({
      id, name: id, prompt: id, action: actions[id],
      ...courtyardDoorZone(COURTYARD_DOORS[id], COURTYARD_SIGN_AREAS[id]),
    })),
    { id: 'fountain', name: 'Havuz', prompt: 'Havuz', action: actions.fountain, ...ringZone(COURTYARD_SCENE.stands.fountain.ring) },
  ];
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 900;
  canvas.getContext = (() => new Proxy({}, { get: () => () => undefined, set: () => true })) as unknown as HTMLCanvasElement['getContext'];
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 1400, height: 900 }) as DOMRect;
  const config: WalkableSceneConfig = {
    width: 1400, height: 900, playerSpawn: START, obstacles: [...COURTYARD_SCENE.obstacles], interactiveZones: zones,
  };
  const onWalkTargetChange = vi.fn();
  const engine = new WalkableCanvasEngine(canvas, config, { onActiveZoneChange: vi.fn(), onWalkTargetChange });
  const tap = (x: number, y: number) =>
    canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, button: 0 }));
  const walk = (seconds = 20) => {
    for (let time = 0; time < seconds; time += 1 / 60) (engine as unknown as { update: (delta: number) => void }).update(1 / 60);
  };
  return { engine, zones, actions, tap, walk, onWalkTargetChange };
}

const middle = (box: { x: number; y: number; width: number; height: number }) =>
  ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });

describe('Binaya dokununca kapıya yürüme ve onayla giriş', () => {
  it.each(DOOR_IDS)('%s: halkaya, binaya ve tabelaya dokunan öğrenci kapıda durur, E ile onaylayınca girer', (id) => {
    const door = COURTYARD_DOORS[id];
    for (const point of [door.ring, ...door.building.map(middle), middle(COURTYARD_SIGN_AREAS[id])]) {
      const { engine, actions, tap, walk } = setup();
      tap(point.x, point.y);
      expect(actions[id]).not.toHaveBeenCalled();
      walk();
      for (const other of DOOR_IDS) expect(actions[other]).not.toHaveBeenCalled();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' }));
      for (const other of DOOR_IDS) expect(actions[other]).toHaveBeenCalledTimes(other === id ? 1 : 0);
      engine.destroy();
    }
  });

  it('dokunma alanları birbirinin üstüne binmez: her nokta tek binaya gider', () => {
    const { engine, zones } = setup();
    for (let x = 0; x <= 1400; x += 6) {
      for (let y = 0; y <= 900; y += 6) {
        const hits = zones.filter((zone) => zone.tapArea?.({ x, y: y - FEET_OFFSET }));
        expect(hits.length, `(${x}, ${y}): ${hits.map(({ id }) => id).join(', ')}`).toBeLessThanOrEqual(1);
      }
    }
    engine.destroy();
  });

  it('klavyeyle kapıya gelen öğrenci kendiliğinden girmez, E ile girer', () => {
    const { engine, actions, walk } = setup();
    engine.setPosition({ x: COURTYARD_DOORS.mosque.x, y: COURTYARD_DOORS.mosque.approach.y + 60 });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    walk(1);
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
    walk(1);
    expect(actions.mosque).not.toHaveBeenCalled();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' }));
    expect(actions.mosque).toHaveBeenCalledTimes(1);
    engine.destroy();
  });

  it('yolda yön tuşuna basan ya da başka yere dokunan öğrenci içeri girmez, hazırlık da bırakılır', () => {
    const { engine, actions, tap, walk, onWalkTargetChange } = setup();
    tap(COURTYARD_DOORS.english.ring.x, COURTYARD_DOORS.english.ring.y);
    expect(onWalkTargetChange).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'english' }));
    walk(0.5);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowDown' }));
    expect(onWalkTargetChange).toHaveBeenLastCalledWith(null);
    tap(COURTYARD_DOORS.english.ring.x, COURTYARD_DOORS.english.ring.y);
    walk(0.5);
    tap(700, 760);
    expect(onWalkTargetChange).toHaveBeenLastCalledWith(null);
    walk();
    expect(actions.english).not.toHaveBeenCalled();
    engine.destroy();
  });

  it('havuz halkasına dokunan öğrenci varır ama eylem kendiliğinden başlamaz', () => {
    const { engine, actions, tap, walk } = setup();
    const { ring } = COURTYARD_SCENE.stands.fountain;
    tap(ring.x, ring.y);
    walk();
    expect(Math.hypot(engine.player.x - ring.x, engine.player.y + FEET_OFFSET - ring.y)).toBeLessThan(8);
    expect(actions.fountain).not.toHaveBeenCalled();
    engine.destroy();
  });

  it('Kampüs Rehberi’nde seçilen bina yürüyüşü başlatır ve rehber kapanır', () => {
    const onWalkToZone = vi.fn();
    render(
      <MemoryRouter>
        <CampusProviders>
          <WalkableControlsOverlay
            activeZone={null}
            onTriggerInteraction={() => {}}
            onVirtualDirection={() => {}}
            onWalkToZone={onWalkToZone}
            unreachableMessage={null}
            currentScene="courtyard"
          />
        </CampusProviders>
      </MemoryRouter>,
    );
    for (const { zoneId, title } of CAMPUS_GUIDE_PLACES) {
      fireEvent.click(screen.getByRole('button', { name: 'Kampüs Rehberi' }));
      fireEvent.click(screen.getByRole('button', { name: new RegExp('^' + title.replace(/[()]/g, '\\$&')) }));
      expect(onWalkToZone).toHaveBeenLastCalledWith(zoneId);
      expect(screen.queryByRole('heading', { name: 'Kampüs Yön Rehberi' })).toBeNull();
    }
    const buildings = CAMPUS_GUIDE_PLACES.filter(({ isExit }) => !isExit).map(({ zoneId }) => zoneId);
    expect(new Set(buildings)).toEqual(new Set(Object.keys(courtyardInteriorByZone)));
  });
});
