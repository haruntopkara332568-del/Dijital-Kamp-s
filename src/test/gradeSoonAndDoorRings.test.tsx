import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampusProviders, useCampus } from '@/src/app/CampusProviders';
import { COURTYARD_DOORS, COURTYARD_FEET_OFFSET, courtyardDoorZone, doorRingRadii } from '@/src/data/courtyardDoors';
import { GradeBoardModal } from '@/src/features/walkable/components/GradeBoardModal';
import { clearAllCampusData, createInitialStudentState, loadStudentState, saveStudentState } from '@/src/services/storage';

describe('2. ve 4. sınıf: Yakında', () => {
  beforeEach(async () => { await clearAllCampusData(); });
  afterEach(cleanup);

  it('panoda kapalı sınıflar devre dışıdır, tıklanınca hiçbir şey olmaz', () => {
    const onSelect = vi.fn();
    render(<GradeBoardModal isOpen onClose={vi.fn()} selectedGrade={3} onSelectGrade={onSelect} />);

    for (const grade of [2, 4]) {
      const card = screen.getByRole('button', { name: new RegExp(`${grade}[.] Sınıf.*Yakında`) });
      expect(card).toBeDisabled();
      expect(card.className).toContain('cursor-not-allowed');
      fireEvent.click(card);
    }
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /3\. Sınıf/ }));
    expect(onSelect).toHaveBeenCalledWith(3);
  });

  it('profilde 4. sınıf kayıtlıysa ekranda 3 görünür; kayıt ve ilerleme silinmez', () => {
    const progress = {
      missionId: 'kapilarin-anlattigi-hikaye',
      grade: 4,
      completedStages: ['kesfet'],
      completed: false,
    } as never;
    saveStudentState({
      ...createInitialStudentState(),
      selectedGrade: 4,
      missionProgressByKey: { 'kapilarin-anlattigi-hikaye::grade-4': progress },
    });
    function Probe() {
      const campus = useCampus();
      return <button type="button" onClick={() => campus.setSpeechEnabled(false)}>{campus.state.selectedGrade}</button>;
    }
    render(<CampusProviders><Probe /></CampusProviders>);

    fireEvent.click(screen.getByRole('button', { name: '3' }));
    const stored = loadStudentState();
    expect(stored.selectedGrade).toBe(4);
    expect(stored.missionProgressByKey['kapilarin-anlattigi-hikaye::grade-4']).toBeDefined();
  });
});

describe('Avlu giriş halkaları', () => {
  const ringed = ['english', 'discovery', 'observatory', 'mosque'] as const;

  it.each(ringed)('%s: etkileşim alanı halkanın kendisidir', (id) => {
    const door = COURTYARD_DOORS[id];
    const ring = door.ring!;
    const zone = courtyardDoorZone(door);
    const radii = doorRingRadii(ring.width);
    const at = (dx: number, dy: number) => ({ x: ring.center.x + dx, y: ring.center.y + dy - COURTYARD_FEET_OFFSET });

    expect(zone.canInteractAt!(door.approach)).toBe(true);
    expect(zone.canInteractAt!(at(radii.x - 0.5, 0))).toBe(true);
    expect(zone.canInteractAt!(at(radii.x + 0.5, 0))).toBe(false);
    expect(zone.canInteractAt!(at(0, radii.y + 0.5))).toBe(false);
    expect(zone.canInteractAt!(at(0, -radii.y - 0.5))).toBe(false);
    // Kapı eşiğine dokunmak yine halkaya yürütür.
    expect(zone.tapArea!({ x: door.x, y: door.thresholdY + 4 - COURTYARD_FEET_OFFSET })).toBe(true);
  });

  it('Keşif ve Üretim Merkezi avlu kapısı eski alanını korur', () => {
    expect(COURTYARD_DOORS.library.ring).toBeNull();
    expect(courtyardDoorZone(COURTYARD_DOORS.library).tapArea).toBeUndefined();
  });
});
