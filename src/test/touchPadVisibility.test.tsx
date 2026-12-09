import { describe, expect, it } from 'vitest';
import { isTouchPadVisible } from '@/src/features/walkable/touchPadVisibility';

describe('Yön tuşları görünürlüğü', () => {
  const base = { narrow: false, enabled: false, coarse: false, needsPad: false };

  it('dar ekranda varsayılan gizli, tercih açılınca görünür', () => {
    expect(isTouchPadVisible({ ...base, narrow: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, narrow: true, enabled: true })).toBe(true);
  });

  it('dar ekranda sahne ve işaretçi türü sonucu değiştirmez', () => {
    expect(isTouchPadVisible({ narrow: true, enabled: false, coarse: true, needsPad: true })).toBe(false);
    expect(isTouchPadVisible({ narrow: true, enabled: true, coarse: false, needsPad: false })).toBe(true);
  });

  it('geniş ekranda panel yoktur; yalnızca dokunmatik basın/asansör odasında eskisi gibi gösterilir', () => {
    expect(isTouchPadVisible({ ...base, enabled: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, coarse: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, needsPad: true })).toBe(false);
    expect(isTouchPadVisible({ ...base, coarse: true, needsPad: true })).toBe(true);
  });
});
