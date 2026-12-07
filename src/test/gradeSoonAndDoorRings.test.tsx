import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CampusProviders, useCampus } from '@/src/app/CampusProviders';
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
