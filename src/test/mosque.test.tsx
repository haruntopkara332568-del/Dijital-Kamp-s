import { useRef } from 'react';
import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_ARCADE_COLUMNS, MOSQUE_DOORS, MOSQUE_MINARET,
  MOSQUE_ROOMS, MOSQUE_STOPS, MOSQUE_STOP_POINTS, MOSQUE_TAPS, getMosqueActivity, getMosquePanelActivity, type MosqueScene,
} from '../data/mosque';
import {
  MOSQUE_COURTYARD_LESSONS, MOSQUE_COURTYARD_TEXT, MOSQUE_TEACHER, MOSQUE_VALUE_AREAS, MOSQUE_VALUE_AREA_BY_STOP,
} from '../data/mosqueContent';
import { MosqueCourtyardActivities } from '../features/walkable/components/MosqueCourtyardActivities';
import { renderMosqueStops } from '../features/walkable/engine/mosqueSceneRenderer';
import { DEFAULT_HITBOX, isPositionBlocked } from '../features/walkable/engine/pathfinding';
import type { Position } from '../features/walkable/types';
import { useMosqueCourtyardActivities } from '../features/walkable/useMosqueCourtyardActivities';

const doorsByScene = {
  cami_avlusu: [MOSQUE_DOORS.campus, MOSQUE_DOORS.hall],
  harim: [MOSQUE_DOORS.courtyard],
};

function expectWalkable(position: Position, scene: MosqueScene) {
  const { obstacles, width, height, floor } = MOSQUE_ROOMS[scene];
  expect(isPositionBlocked(position.x, position.y, obstacles, width, height, DEFAULT_HITBOX, floor)).toBe(false);
}

function ArcadeForTest() {
  const activities = useMosqueCourtyardActivities(true, false);
  const anchors = useRef<Record<string, HTMLButtonElement>>({});
  return (
    <>
      <button type="button" onClick={() => activities.open('arcade')}>Revakı aç</button>
      <MosqueCourtyardActivities
        session={activities.session} fountainPreview={null} anchors={anchors}
        onClose={activities.close} onThresholdChoice={activities.finishThreshold}
        onCloseTap={activities.closeTap} onReplay={activities.startFountain} onCount={activities.count}
      />
    </>
  );
}

describe('Kızıl Minareli Cami durak verisi', () => {
  it('1–11 arasındaki kimlikleri birer kez tanımlar', () => {
    const ids = MOSQUE_STOPS.map(({ id }) => id);
    expect(ids).toHaveLength(11);
    expect(new Set(ids)).toEqual(new Set(Array.from({ length: 11 }, (_, index) => 'cami-durak-' + (index + 1))));
  });

  it('11 durağı onaylı üç değer alanına bağlar', () => {
    expect(MOSQUE_STOPS.filter(({ valueArea }) => valueArea === 'person').map(({ number }) => number)).toEqual([4, 8]);
    expect(MOSQUE_STOPS.filter(({ valueArea }) => valueArea === 'social').map(({ number }) => number)).toEqual([1, 3, 5, 6, 7]);
    expect(MOSQUE_STOPS.filter(({ valueArea }) => valueArea === 'environment').map(({ number }) => number)).toEqual([2, 9, 10, 11]);
  });

  it.each(MOSQUE_STOPS)('$name durağının konumu, geçiş ayrımı ve etkileşim sınırı geçerlidir', (stop) => {
    const { id, scene } = stop;
    const courtyardActivity = getMosqueActivity(id);
    const panelActivity = getMosquePanelActivity(id);
    expect([courtyardActivity, panelActivity].filter(Boolean)).toHaveLength(1);
    const points = MOSQUE_STOP_POINTS.filter(({ stopId }) => stopId === id);
    expect(points.some((point) => point.id === id && point.approach === stop.approach)).toBe(true);
    for (const point of points) {
      const { approach } = point;
      expectWalkable(approach, scene);
      expect(approach.radius).toBeGreaterThan(0);
      expect(approach.exitRadius).toBeGreaterThanOrEqual(approach.radius);
      for (const door of doorsByScene[scene]) {
        const distance = Math.hypot(approach.x - door.x, approach.y - door.y);
        expect(distance).toBeGreaterThan(approach.exitRadius + door.exitRadius);
      }
    }

    // Eylemin açıldığı nokta, revaktaki orta sütun veya minaredeki yakın konumla aynıdır.
    // Yönerge, seçim ve kapatma düğmeleri ayrı sahne noktaları değildir.
    const positions: Position[] = points.map(({ approach }) => approach);
    if (courtyardActivity === 'arcade') {
      positions.push(...MOSQUE_ARCADE_COLUMNS.map((column) => column.approach));
      expect(new Set(MOSQUE_ARCADE_COLUMNS.map((column) => column.id)).size).toBe(MOSQUE_ARCADE_COLUMNS.length);
    }
    if (panelActivity === 'minaret') {
      const { feetOffset } = MOSQUE_ROOMS[scene];
      positions.push(...Object.values(MOSQUE_MINARET.points).map(({ x, y }) => ({ x, y: y - feetOffset })));
    }
    for (const position of positions) expectWalkable(position, scene);
    expect(new Set(positions.map(({ x, y }) => x + ',' + y)).size).toBeLessThanOrEqual(3);
  });

  it('şadırvanın iki simetrik yaklaşma noktası aynı etkinliği kullanır', () => {
    const fountain = MOSQUE_STOPS.find(({ id }) => getMosqueActivity(id) === 'fountain')!;
    const points = MOSQUE_STOP_POINTS.filter(({ stopId }) => stopId === fountain.id);
    expect(points).toHaveLength(2);
    expect(new Set(points.map(({ id }) => id)).size).toBe(2);
    const [right, left] = points.map(({ approach }) => approach);
    expect(right.x - fountain.object.x).toBeCloseTo(fountain.object.x - left.x);
    expect(right.y).toBe(left.y);
    expect(right.radius).toBe(left.radius);
    expect(points.map(({ id }) => getMosqueActivity(id))).toEqual(['fountain', 'fountain']);
    expect(new Set(MOSQUE_TAPS.map(({ id }) => id)).size).toBe(2);
    expect(MOSQUE_TAPS[0].spout.x).toBeLessThan(fountain.object.x);
    expect(MOSQUE_TAPS[1].spout.x).toBeGreaterThan(fountain.object.x);
  });

  it('taç kapı paneli eşikteki konum güncellemeleri sırasında açık kalır', () => {
    const { result } = renderHook(() => useMosqueCourtyardActivities(true, false));
    const threshold = MOSQUE_STOPS.find(({ id }) => getMosqueActivity(id) === 'threshold')!;
    const fountain = MOSQUE_STOPS.find(({ id }) => getMosqueActivity(id) === 'fountain')!;
    act(() => result.current.open('threshold'));
    act(() => result.current.onPosition(threshold.approach));
    expect(result.current.session?.kind).toBe('threshold');
    act(() => result.current.onPosition(fountain.approach));
    expect(result.current.session).toBeNull();
  });

  it.each(['cami_avlusu', 'harim'] as const)('%s halkalarını durak hizası, yarıçapı ve değer rengi ile çizer', (scene) => {
    const arcs: { x: number; y: number; radius: number }[] = [];
    const colorStrokes: string[] = [];
    let offset = { x: 0, y: 0 };
    const ctx = {
      save: vi.fn(), restore: () => { offset = { x: 0, y: 0 }; },
      translate: (x: number, y: number) => { offset = { x: offset.x + x, y: offset.y + y }; },
      beginPath: vi.fn(), fill: vi.fn(), roundRect: vi.fn(), fillText: vi.fn<(label: string, x: number, y: number) => void>(),
      measureText: vi.fn(() => ({ width: 120 })),
      strokeStyle: '',
      stroke(path?: Path2D) { if (path === undefined) colorStrokes.push(this.strokeStyle); },
      arc: (x: number, y: number, radius: number) => arcs.push({ x: offset.x + x, y: offset.y + y, radius }),
    };
    vi.stubGlobal('Path2D', class {});
    try {
      renderMosqueStops(ctx as unknown as CanvasRenderingContext2D, scene, undefined, new Set(), true, 0);
      const points = MOSQUE_STOP_POINTS.filter((point) => point.scene === scene);
      expect(arcs.filter((_, index) => index % 2 === 0)).toEqual(points.map(({ approach }) => ({
        x: approach.x, y: approach.y + MOSQUE_ROOMS[scene].feetOffset, radius: approach.radius,
      })));
      expect(arcs).toHaveLength(points.length * 2);
      expect(colorStrokes).toEqual(points.flatMap(({ number }) => {
        const { color, light } = MOSQUE_VALUE_AREAS[MOSQUE_VALUE_AREA_BY_STOP[number]];
        return [color, light, light];
      }));
      expect(ctx.fillText.mock.calls.map(([label]) => label)).toEqual(points.map(({ number }) =>
        MOSQUE_VALUE_AREAS[MOSQUE_VALUE_AREA_BY_STOP[number]].label,
      ));
      for (let index = 0; index < arcs.length; index += 2) {
        const [outer, inner] = arcs.slice(index, index + 2);
        expect(inner).toMatchObject({ x: outer.x, y: outer.y });
        expect(inner.radius).toBeLessThan(outer.radius);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Revak sütun sayımı', () => {
  const { arcade } = MOSQUE_ACTIVITY_TEXT;

  function openArcade() {
    render(<ArcadeForTest />);
    fireEvent.click(screen.getByRole('button', { name: 'Revakı aç' }));
    return within(screen.getByRole('region', { name: arcade.title }));
  }

  it('aynı sütuna tekrar dokunulduğunda sayıyı artırmaz', () => {
    const panel = openArcade();
    // Canvas işaretinin konumunu tarayıcı çizer. jsdom bu konumu hesaplamaz.
    const first = screen.getByRole('button', { name: arcade.column + ' 1', hidden: true });
    fireEvent.click(first);
    fireEvent.click(first);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(panel.getByText('1 / ' + MOSQUE_ARCADE_COLUMNS.length, { exact: true })).toBeInTheDocument();
    expect(panel.queryByRole('button', { name: MOSQUE_COURTYARD_TEXT.next })).not.toBeInTheDocument();
  });

  it('hedef ve bitiş koşulunu sütun verisinden türetir', () => {
    const last = MOSQUE_ARCADE_COLUMNS.pop();
    if (!last) throw new Error('Sütun verisi boş.');
    try {
      const panel = openArcade();
      const target = MOSQUE_ARCADE_COLUMNS.length;
      expect(panel.getByRole('status')).toHaveTextContent('0 / ' + target);
      MOSQUE_ARCADE_COLUMNS.forEach((_, index) => {
        fireEvent.click(screen.getByRole('button', { name: arcade.column + ' ' + (index + 1), hidden: true }));
      });
      expect(panel.getByText(target + ' / ' + target)).toBeInTheDocument();
      expect(panel.getByText(arcade.rhythm)).toBeInTheDocument();
      fireEvent.click(panel.getByRole('button', { name: MOSQUE_COURTYARD_TEXT.next }));
      for (const observation of MOSQUE_COURTYARD_TEXT.observations) {
        fireEvent.click(panel.getByRole('button', { name: observation.label }));
      }
      fireEvent.click(panel.getByRole('button', { name: MOSQUE_COURTYARD_TEXT.next }));
      const lesson = MOSQUE_COURTYARD_LESSONS.arcade;
      const question = panel.getByRole('region', { name: lesson.shortQuestion.prompt });
      fireEvent.click(within(question).getByRole('button', { name: lesson.shortQuestion.cards[0].label }));
      expect(panel.getByRole('heading', { name: MOSQUE_TEACHER.repeat })).toBeInTheDocument();
      expect(panel.getByText(lesson.repeat)).toBeInTheDocument();
    } finally {
      MOSQUE_ARCADE_COLUMNS.push(last);
    }
  });
});
