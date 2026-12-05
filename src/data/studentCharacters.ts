export const STUDENT_ATLAS_FRAME = { width: 140, height: 180, columns: 4, rows: 4 } as const;

export const STUDENT_CHARACTERS = [
  { id: 'ece', label: 'Ece', atlasUrl: '/assets/walkable/character_student_atlas.png', scale: 1, backWalkFrames: false },
  { id: 'deniz', label: 'Deniz', atlasUrl: '/assets/walkable/character_deniz_atlas.png', scale: 1, backWalkFrames: false },
  { id: 'elif', label: 'Elif', atlasUrl: '/assets/walkable/character_elif_atlas.png', scale: 1, backWalkFrames: false },
  { id: 'mert', label: 'Mert', atlasUrl: '/assets/walkable/character_mert_atlas.png', scale: 1, backWalkFrames: false },
  { id: 'zeynep', label: 'Zeynep', atlasUrl: '/assets/walkable/character_zeynep_atlas.png', scale: 1, backWalkFrames: false },
  { id: 'arda', label: 'Arda', atlasUrl: '/assets/walkable/character_arda_atlas.png', scale: 1, backWalkFrames: false },
  { id: 'selin', label: 'Selin', atlasUrl: '/assets/walkable/character_selin_atlas.png', scale: 1.2, backWalkFrames: true },
  { id: 'kerem', label: 'Kerem', atlasUrl: '/assets/walkable/character_kerem_atlas.png', scale: 1.2, backWalkFrames: true },
] as const;

export type StudentCharacterId = (typeof STUDENT_CHARACTERS)[number]['id'];

export function getStudentCharacter(id: unknown) {
  return STUDENT_CHARACTERS.find((character) => character.id === id);
}
