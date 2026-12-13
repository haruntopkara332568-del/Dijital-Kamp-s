import { loadGrade3StageTwoProgress } from './grade3Stage2Progress';
import { loadGrade3StageThreeProgress } from './grade3Stage3Progress';
import { loadGrade3StageFourProgress } from './grade3Stage4Progress';
import { loadStageFiveProgress } from './grade3Stage5Progress';

/**
 * Öğrenci 2-5. aşamalardan birinde en az bir masa veya görev bitirdiyse true döner.
 * Bu aşamaların her biri masa sırasını kendi içinde kilitler; sınıftaki 1. aşama
 * masa kilidi bu öğrencileri ayrıca durdurmamalı.
 */
export function hasStartedLaterGrade3Stage(profileId: string | null): boolean {
  if (!profileId || typeof window === 'undefined') return false;
  try {
    return Object.keys(loadGrade3StageTwoProgress(profileId).completed).length > 0 ||
      Object.keys(loadGrade3StageThreeProgress(profileId).completed).length > 0 ||
      Object.keys(loadGrade3StageFourProgress(profileId).completed).length > 0 ||
      loadStageFiveProgress(profileId).completed.length > 0;
  } catch {
    return false;
  }
}
