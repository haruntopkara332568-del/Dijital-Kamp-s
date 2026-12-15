import { describe, expect, it } from 'vitest';
import { placeTargetArrow } from '@/src/features/walkable/targetArrow';

const phone = { width: 412, height: 915 };

describe('Hedef oku', () => {
  it('hedef ekrandaysa üstünde durur ve aşağıyı gösterir', () => {
    const arrow = placeTargetArrow({ x: 200, y: 400 }, phone);
    expect(arrow.onScreen).toBe(true);
    expect(arrow.x).toBe(200);
    expect(arrow.y).toBeLessThan(400);
    expect(arrow.angle).toBeCloseTo(Math.PI / 2);
  });

  it('hedef soldaysa sol kenarda solu, sağdaysa sağ kenarda sağı gösterir', () => {
    const left = placeTargetArrow({ x: -300, y: 700 }, phone);
    expect(left.onScreen).toBe(false);
    expect(left.x).toBeGreaterThan(0);
    expect(Math.abs(left.angle)).toBeCloseTo(Math.PI);
    const right = placeTargetArrow({ x: 900, y: 500 }, phone);
    expect(right.x).toBeLessThan(phone.width);
    expect(right.angle).toBeCloseTo(0);
  });
});
