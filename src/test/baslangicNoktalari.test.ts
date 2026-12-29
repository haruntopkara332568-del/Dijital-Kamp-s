import { describe, expect, it } from 'vitest';
import { COURTYARD_GATE_ARRIVAL, COURTYARD_POINTS, HALL_DOORS, ringActivates, SALT_CRYSTAL_POINT } from '@/src/data/interactionPoints';
import { PRODUCTION_HALL } from '@/src/data/productionCenter';

describe('Başlangıç noktaları (D-013)', () => {
  it('avluya giren öğrenci "Kampüsten Çık" halkasında başlamaz', () => {
    expect(ringActivates(COURTYARD_POINTS.exitGate, COURTYARD_GATE_ARRIVAL)).toBe(false);
  });
  it('salona giren öğrenci hiçbir halkanın içinde başlamaz', () => {
    for (const [name, ring] of Object.entries({ ...HALL_DOORS, saltCrystal: SALT_CRYSTAL_POINT })) {
      expect(ringActivates(ring, PRODUCTION_HALL.spawn), name).toBe(false);
    }
  });
});
