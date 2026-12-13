/**
 * Paket 7 / H14: Doktor, Veteriner, Pilot, Mimar ve Trafik Polisi için
 * "başla, bitir, tekrar oyna, çık" akış testleri. Ses kapalı çalışılır; süreler sahte saatle ilerler.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { DOCTOR_FEEDBACK, DOCTOR_LISTEN_MS, DOCTOR_STETHOSCOPE } from '@/src/data/doctorVisitContent';
import { VET_CLOSING, VET_DOG_REST_MS } from '@/src/data/veterinaryClinicContent';
import {
  DOOR_OPTIONS, ORNAMENT_OPTIONS, ROOF_OPTIONS, WINDOW_OPTIONS,
} from '@/src/data/architectExperienceConfig';
import { TRAFFIC_OFFICER } from '@/src/data/trafficOfficerContent';
import { getPilotExperienceProgressKey, getVeterinaryClinicProgressKey } from '@/src/services/storage';
import { useDoctorVisit } from '@/src/features/walkable/useDoctorVisit';
import { useVeterinaryClinicVisit } from '@/src/features/walkable/useVeterinaryClinicVisit';
import { usePilotExperience } from '@/src/features/walkable/usePilotExperience';
import { useArchitectExperience } from '@/src/features/walkable/useArchitectExperience';
import { useTrafficOfficer } from '@/src/features/walkable/useTrafficOfficer';

async function wait(ms: number) {
  await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('Doktor', () => {
  it('başlar, kalbi dinler, geri bildirim alır, yeniden başlar ve temiz çıkar', async () => {
    const { result, unmount } = renderHook(() => useDoctorVisit(true, false));
    act(() => result.current.begin());
    expect(result.current.stage).toBe('intro');
    await wait(3400);
    await wait(4000);
    expect(result.current.canPickUp).toBe(true);

    act(() => result.current.pickUp());
    expect(result.current.canUseTool).toBe(true);
    act(() => result.current.moveTip(DOCTOR_STETHOSCOPE.chest));
    expect(result.current.contact).toBe(true);
    await wait(DOCTOR_LISTEN_MS + 50);
    expect(result.current.heard).toBe(true);
    act(() => result.current.moveTip(null));
    expect(result.current.bubble).toBe(DOCTOR_FEEDBACK);

    // Tekrar oyna: baştan başlar.
    act(() => result.current.begin());
    expect(result.current.stage).toBe('intro');
    expect(result.current.heard).toBe(false);

    // Çık: kaynaklar bırakılır, hata vermez.
    act(() => result.current.cancel());
    expect(() => unmount()).not.toThrow();
  });
});

describe('Veteriner', () => {
  it('bakımı bitirir, ilerlemeyi kaydeder, yeniden başlar ve temiz çıkar', async () => {
    const { result, unmount } = renderHook(() => useVeterinaryClinicVisit(true, false, 'p1', 3));
    await wait(0);
    expect(result.current.phase).toBe('intro');
    await wait(3400);
    await wait(3400);
    expect(result.current.canCare).toBe(true);

    act(() => result.current.placeItem('mat'));
    act(() => result.current.placeItem('water'));
    expect(result.current.phase).toBe('settling');
    await wait(VET_DOG_REST_MS + 50);
    expect(result.current.phase).toBe('closing');
    expect(JSON.parse(localStorage.getItem(getVeterinaryClinicProgressKey('p1'))!)).toEqual({ 3: 5 });
    await wait(3850);
    expect(result.current.phase).toBe('complete');
    expect(result.current.bubble).toBe(VET_CLOSING);

    act(() => result.current.begin('p1', 3));
    expect(result.current.phase).toBe('intro');
    expect(result.current.placed).toEqual({ mat: false, water: false });

    act(() => result.current.cancel());
    expect(() => unmount()).not.toThrow();
  });
});

describe('Pilot', () => {
  it('uçağa biner, kokpite girer, inişi kaydeder ve yeniden girişte kaydı korur', async () => {
    const { result, unmount } = renderHook(() => usePilotExperience(true, 'p1', 3));
    await wait(0);
    expect(result.current.state.milestone).toBe(0);
    let boarded = false;
    act(() => { boarded = result.current.boarding(); });
    expect(boarded).toBe(true);
    act(() => result.current.enterCockpit());
    expect(result.current.state.milestone).toBe(1);

    act(() => result.current.saveCheckpoint(4));
    act(() => result.current.saveCheckpoint(2));
    expect(JSON.parse(localStorage.getItem(getPilotExperienceProgressKey('p1'))!)).toEqual({ 3: 4 });
    unmount();

    // Tekrar girişte uçuş kayıtlı aşamadan açılır; düşük aşama kaydı ezmez.
    const again = renderHook(() => usePilotExperience(true, 'p1', 3));
    await wait(0);
    expect(again.result.current.state.milestone).toBe(4);
    expect(again.result.current.boarding()).toBe(false);
    again.unmount();
  });
});

describe('Mimar', () => {
  it('köşkü dört adımda tamamlar, içeri girer, kapanışla biter ve yeniden kurar', async () => {
    // Görünüm her girişte yeni kurulur; akış MIMAR_INTRO ile başlar.
    const { result, unmount } = renderHook(() => useArchitectExperience(true, false));
    expect(result.current.flowState).toBe('MIMAR_INTRO');
    await wait(20000);
    expect(result.current.flowState).toBe('STEP_DOOR');

    for (const [step, options] of [
      ['STEP_DOOR', DOOR_OPTIONS], ['STEP_WINDOW', WINDOW_OPTIONS],
      ['STEP_ROOF', ROOF_OPTIONS], ['STEP_ORNAMENT', ORNAMENT_OPTIONS],
    ] as const) {
      expect(result.current.flowState).toBe(step);
      act(() => result.current.selectPreviewOption(options[0].id));
      act(() => result.current.confirmPlacement());
      await wait(1500);
    }
    expect(result.current.selections).toEqual({
      door: DOOR_OPTIONS[0].id, window: WINDOW_OPTIONS[0].id, roof: ROOF_OPTIONS[0].id, ornament: ORNAMENT_OPTIONS[0].id,
    });

    // Tamamlama ışığı ve kapıdan giriş bekçi süreleriyle de ilerler.
    await wait(5000);
    await wait(11000);
    expect(result.current.flowState).toBe('INTERIOR_WALK');
    act(() => result.current.reachInteriorMarker());
    expect(result.current.flowState).toBe('CLOSING');
    await wait(30000);
    expect(result.current.flowState).toBe('DONE');

    act(() => result.current.restartBuild());
    expect(result.current.flowState).toBe('STEP_DOOR');
    expect(result.current.selections.door).toBeNull();

    act(() => result.current.cleanup());
    expect(() => unmount()).not.toThrow();
  });
});

describe('Trafik Polisi', () => {
  it('gösterimi atlar, giyinir, iki turda arabaları durdurup geçirir ve biter', async () => {
    const timing = TRAFFIC_OFFICER.timing;
    const { result, unmount } = renderHook(() => useTrafficOfficer(true, false));
    expect(result.current.state.phase).toBe('opening');
    expect(result.current.canSkipDemo).toBe(true);
    act(() => result.current.skipDemo());
    expect(result.current.state.phase).toBe('dress');

    act(() => result.current.equip('cap'));
    act(() => result.current.equip('vest'));
    expect(result.current.state.phase).toBe('ready');
    act(() => result.current.walk());
    await wait(timing.walk);
    expect(result.current.state).toMatchObject({ phase: 'approach', round: 1 });

    for (const round of [1, 2]) {
      expect(result.current.state.round).toBe(round);
      // Araç durmadan geçmeye çalışınca beklenir.
      act(() => result.current.cross());
      expect(result.current.waiting).toBe(true);
      act(() => result.current.stop());
      await wait(timing.approach);
      expect(result.current.state.phase).toBe('brake');
      await wait(timing.brake);
      expect(result.current.state.phase).toBe('stopped');
      act(() => result.current.cross());
      expect(result.current.state.phase).toBe('cross');
      await wait(timing.cross);
      await wait(timing.depart);
    }
    expect(result.current.state.phase).toBe('finish');
    await wait(timing.finish);
    expect(result.current.state.phase).toBe('done');
    unmount();

    // Tekrar oyna: yeni oturum baştan açılır.
    const again = renderHook(() => useTrafficOfficer(true, false));
    expect(again.result.current.state).toMatchObject({ phase: 'opening', round: 0, cap: false, vest: false });
    again.unmount();
  });
});
