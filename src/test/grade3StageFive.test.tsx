/** Paket 7 / İ14: İngilizce 5. aşama akışı ve sınıftaki masa kilidiyle birlikte çalışması. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { GRADE_3_STAGE_5, STAGE_FIVE_DISCOVER_TASKS, STAGE_FIVE_TASKS } from '@/src/data/grade3Stage5Content';
import { Grade3StageFiveView } from '@/src/features/missions/Grade3StageFiveView';
import { hasStartedLaterGrade3Stage } from '@/src/services/grade3LaterStageProgress';
import { completeStageFiveTask, loadStageFiveProgress } from '@/src/services/grade3Stage5Progress';
import {
  createInitialStudentState, getGrade3StageFiveProgressKey, getProfileStateKey,
  LOCAL_STORAGE_ACTIVE_PROFILE_KEY, LOCAL_STORAGE_PROFILES_KEY,
} from '@/src/services/storage';

const profileId = 'stage5-student';
const progressLine = () => screen.getByText(/adım tamamlandı|Bu masayı tamamladın/);

function renderTable(table: 'kesfet' | 'ogren' | 'uret' | 'paylas') {
  const now = new Date().toISOString();
  localStorage.setItem(LOCAL_STORAGE_PROFILES_KEY, JSON.stringify([{
    id: profileId, alias: 'Gezgin', avatarId: 'avatar_1', selectedGrade: 3, createdAt: now, lastUsedAt: now,
  }]));
  localStorage.setItem(LOCAL_STORAGE_ACTIVE_PROFILE_KEY, profileId);
  localStorage.setItem(getProfileStateKey(profileId), JSON.stringify({
    ...createInitialStudentState(), selectedGrade: 3, speechEnabled: false,
  }));
  return render(
    <MemoryRouter>
      <CampusProviders><Grade3StageFiveView entryTable={table} /></CampusProviders>
    </MemoryRouter>,
  );
}

describe('3. sınıf 5. aşama', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('her masanın görevleri ayrı ve boş değil', () => {
    for (const tasks of Object.values(STAGE_FIVE_TASKS)) expect(tasks.length).toBeGreaterThan(0);
    const all = Object.values(STAGE_FIVE_TASKS).flat();
    expect(new Set(all).size).toBe(all.length);
  });

  it('ilerleme kaydedilir, geçersiz kayıtlar atılır, yeniden yüklenir', () => {
    expect(loadStageFiveProgress(profileId)).toEqual({ completed: [], persistent: true });
    completeStageFiveTask(profileId, [], 'match-welcome');
    localStorage.setItem(getGrade3StageFiveProgressKey(profileId), JSON.stringify({
      version: 1, completed: ['match-welcome', 'olmayan-gorev', 42],
    }));
    expect(loadStageFiveProgress(profileId).completed).toEqual(['match-welcome']);
    // Eski ya da bozuk kayıt sıfırdan başlar.
    localStorage.setItem(getGrade3StageFiveProgressKey(profileId), '{bozuk');
    expect(loadStageFiveProgress(profileId).completed).toEqual([]);
  });

  it('Keşfet masası yanlış seçimde ipucu verir, doğru seçimlerle tamamlanır ve masa kilidini açar', () => {
    expect(hasStartedLaterGrade3Stage(profileId)).toBe(false);
    renderTable('kesfet');
    const total = STAGE_FIVE_DISCOVER_TASKS.length;
    expect(progressLine()).toHaveTextContent(`0 / ${total} adım tamamlandı`);

    const match = () => screen.getByRole('region', { name: 'Görseli eşleştir' });
    const first = STAGE_FIVE_DISCOVER_TASKS[0];
    const wrong = GRADE_3_STAGE_5.discover.find(({ id }) => id !== first.phrase)!;
    fireEvent.click(screen.getAllByRole('button', { name: new RegExp(wrong.label) }).at(-1)!);
    expect(match()).toHaveTextContent(first.hint);

    for (const task of STAGE_FIVE_DISCOVER_TASKS) {
      const right = GRADE_3_STAGE_5.discover.find(({ id }) => id === task.phrase)!;
      fireEvent.click(screen.getAllByRole('button', { name: new RegExp(right.label) }).at(-1)!);
    }
    expect(progressLine()).toHaveTextContent('Bu masayı tamamladın.');
    expect(screen.queryByRole('region', { name: 'Görseli eşleştir' })).not.toBeInTheDocument();

    // 5. aşamada bir görev bitiren öğrenci için sınıftaki 1. aşama masa kilidi kalkar.
    expect(hasStartedLaterGrade3Stage(profileId)).toBe(true);
    expect(loadStageFiveProgress(profileId).completed).toEqual(STAGE_FIVE_TASKS.kesfet);
  });

  it('kayıtlı ilerleme masaya yeniden girişte korunur', () => {
    for (const task of STAGE_FIVE_TASKS.kesfet) completeStageFiveTask(profileId, [], task);
    renderTable('kesfet');
    expect(progressLine()).toHaveTextContent('Bu masayı tamamladın.');
    cleanup();
    renderTable('ogren');
    expect(progressLine()).toHaveTextContent(`0 / ${STAGE_FIVE_TASKS.ogren.length} adım tamamlandı`);
  });
});
