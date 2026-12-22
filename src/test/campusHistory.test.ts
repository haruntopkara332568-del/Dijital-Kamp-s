import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  closeOpenDialog, readCampusHistory, sceneAfterReload, sceneDepth, withoutCampusHistory,
} from '../features/walkable/campusHistory';

describe('Kampüs geçmişi', () => {
  afterEach(() => document.body.replaceChildren());

  it('her sahne bağlı olduğu yerden bir basamak derindedir', () => {
    expect(['courtyard', 'classroom', 'sultanhani_square', 'sultanhani_inner'].map(sceneDepth)).toEqual([1, 2, 3, 4]);
    expect(['discovery_classroom', 'discovery_doctor'].map(sceneDepth)).toEqual([2, 3]);
    expect(['production_center', 'production_press'].map(sceneDepth)).toEqual([2, 3]);
    expect(['cami_avlusu', 'harim'].map(sceneDepth)).toEqual([2, 3]);
  });

  it('yenilenen sayfa öğrenciyi bulunduğu binada açar', () => {
    expect(sceneAfterReload('discovery_doctor')).toBe('discovery_classroom');
    expect(sceneAfterReload('production_travel')).toBe('production_center');
    expect(sceneAfterReload('sultanhani_inner')).toBe('classroom');
    expect(sceneAfterReload('observatory_classroom')).toBe('observatory_classroom');
    expect(sceneAfterReload('harim')).toBe('courtyard');
  });

  it('bozuk ya da başka kayıtları yok sayar, diğer bilgileri korur', () => {
    expect(readCampusHistory(null)).toBeNull();
    expect(readCampusHistory({ kampus: { depth: '2' } })).toBeNull();
    const state = { gezi: 1, kampus: { depth: 2, scene: 'classroom', profileId: 'a' } };
    expect(readCampusHistory(state)).toEqual({ depth: 2, scene: 'classroom', profileId: 'a' });
    expect(withoutCampusHistory(state)).toEqual({ gezi: 1 });
    expect(withoutCampusHistory({ kampus: state.kampus })).toBeNull();
  });

  it('açık pencereye Esc gönderir; pencere yoksa bir şey yapmaz', () => {
    expect(closeOpenDialog()).toBe(false);
    const dialog = document.createElement('div');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    document.body.append(dialog);
    const onKey = vi.fn();
    window.addEventListener('keydown', onKey, { once: true });
    expect(closeOpenDialog()).toBe(true);
    expect(onKey.mock.calls[0]?.[0]).toMatchObject({ key: 'Escape' });
  });
});
