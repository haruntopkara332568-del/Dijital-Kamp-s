import { describe, expect, it } from 'vitest';
import { surfaceHitFromNormal, visibleNormalFacingLight } from '@/src/features/walkable/components/globeSurface';

describe('Küre yüzeyi seçimi (Güneş’in Işığı klavye düğmeleri)', () => {
  const norm = (v: { x: number; y: number; z: number }) => {
    const len = Math.hypot(v.x, v.y, v.z);
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  };

  it('ışık öndeyken aydınlık nokta ışığa, karanlık nokta ters yöne bakar', () => {
    const light = norm({ x: 0.5, y: -0.3, z: 0.8 });
    const lit = visibleNormalFacingLight(light, 1);
    expect(lit.z).toBeGreaterThan(0);
    expect(surfaceHitFromNormal(lit, 0, 0, light).dotLight).toBeCloseTo(1, 5);
    const dark = visibleNormalFacingLight(light, -1);
    expect(dark.z).toBeGreaterThan(0);
    expect(surfaceHitFromNormal(dark, 0, 0, light).dotLight).toBeLessThan(0);
  });

  it('hedef arka yüzdeyse görünen kenardan bir nokta seçer', () => {
    const light = norm({ x: 0.6, y: 0, z: -0.8 });
    const lit = visibleNormalFacingLight(light, 1);
    expect(lit.z).toBeCloseTo(0.05, 5);
    expect(Math.hypot(lit.x, lit.y, lit.z)).toBeCloseTo(1, 5);
    expect(surfaceHitFromNormal(lit, 0, 0, light).dotLight).toBeGreaterThan(0);
    const dark = visibleNormalFacingLight(light, -1);
    expect(surfaceHitFromNormal(dark, 0, 0, light).dotLight).toBeLessThan(0.5);
  });

  it('dönüş yokken ekran merkezi 0° boylam ve 0° enlemdir', () => {
    const hit = surfaceHitFromNormal({ x: 0, y: 0, z: 1 }, 0, 0, { x: 0, y: 0, z: 1 });
    expect(hit.lonDeg).toBeCloseTo(0, 5);
    expect(hit.latDeg).toBeCloseTo(0, 5);
  });
});
