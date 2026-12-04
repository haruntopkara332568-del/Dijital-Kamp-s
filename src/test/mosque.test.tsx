import { useRef } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  MOSQUE_ACTIVITY_TEXT, MOSQUE_ARCADE_COLUMNS, MOSQUE_DOORS, MOSQUE_MINARET,
  MOSQUE_ROOMS, MOSQUE_STOPS, getMosqueActivity, getMosquePanelActivity, type MosqueScene,
} from '../data/mosque';
import { MosqueCourtyardActivities } from '../features/walkable/components/MosqueCourtyardActivities';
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

  it.each(MOSQUE_STOPS)('$name durağının konumu, geçiş ayrımı ve etkileşim sınırı geçerlidir', (stop) => {
    const { id, approach, scene } = stop;
    const courtyardActivity = getMosqueActivity(id);
    const panelActivity = getMosquePanelActivity(id);
    expect([courtyardActivity, panelActivity].filter(Boolean)).toHaveLength(1);
    expectWalkable(approach, scene);
    expect(approach.radius).toBeGreaterThan(0);
    expect(approach.exitRadius).toBeGreaterThanOrEqual(approach.radius);

    for (const door of doorsByScene[scene]) {
      const distance = Math.hypot(approach.x - door.x, approach.y - door.y);
      expect(distance).toBeGreaterThan(approach.exitRadius + door.exitRadius);
    }

    // Eylemin açıldığı nokta, revaktaki orta sütun veya minaredeki yakın konumla aynıdır.
    // Yönerge, seçim ve kapatma düğmeleri ayrı sahne noktaları değildir.
    const positions: Position[] = [approach];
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
});

describe('Revak sütun sayımı', () => {
  const { arcade, reflection } = MOSQUE_ACTIVITY_TEXT;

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
    expect(panel.getByRole('status')).toHaveTextContent('1 / ' + MOSQUE_ARCADE_COLUMNS.length);
    expect(panel.queryByText(reflection)).not.toBeInTheDocument();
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
      expect(panel.getByText(reflection)).toBeInTheDocument();
    } finally {
      MOSQUE_ARCADE_COLUMNS.push(last);
    }
  });
});
