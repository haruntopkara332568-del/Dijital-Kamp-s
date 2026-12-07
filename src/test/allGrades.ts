import { afterAll, beforeAll } from 'vitest';
import { AKTIF_SINIFLAR } from '@/src/data/gradeSelectionConfig';

/** Korunan 2. ve 4. sınıf içeriğini sınamak için bütün sınıfları geçici olarak açar. */
export function openAllGrades() {
  let initial: typeof AKTIF_SINIFLAR = [];
  beforeAll(() => {
    initial = [...AKTIF_SINIFLAR];
    AKTIF_SINIFLAR.splice(0, AKTIF_SINIFLAR.length, 2, 3, 4);
  });
  afterAll(() => {
    AKTIF_SINIFLAR.splice(0, AKTIF_SINIFLAR.length, ...initial);
  });
}
