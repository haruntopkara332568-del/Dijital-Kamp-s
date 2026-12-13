export const STUDENT_ATLAS_FRAME = { width: 140, height: 180, columns: 4, rows: 4 } as const;

export const STUDENT_CHARACTERS = [
  { id: 'ece', label: 'Ece', atlasUrl: '/assets/walkable/character_student_atlas.webp', scale: 1, backWalkFrames: true },
  { id: 'deniz', label: 'Deniz', atlasUrl: '/assets/walkable/character_deniz_atlas.webp', scale: 1, backWalkFrames: true },
  { id: 'elif', label: 'Elif', atlasUrl: '/assets/walkable/character_elif_atlas.webp', scale: 1, backWalkFrames: true },
  { id: 'mert', label: 'Mert', atlasUrl: '/assets/walkable/character_mert_atlas.webp', scale: 1, backWalkFrames: true },
  { id: 'zeynep', label: 'Zeynep', atlasUrl: '/assets/walkable/character_zeynep_atlas.webp', scale: 1, backWalkFrames: true },
  { id: 'arda', label: 'Arda', atlasUrl: '/assets/walkable/character_arda_atlas.webp', scale: 1, backWalkFrames: true },
  { id: 'selin', label: 'Selin', atlasUrl: '/assets/walkable/character_selin_atlas.webp', scale: 1.2, backWalkFrames: true },
  { id: 'kerem', label: 'Kerem', atlasUrl: '/assets/walkable/character_kerem_atlas.webp', scale: 1.2, backWalkFrames: true },
] as const;

export type StudentCharacterId = (typeof STUDENT_CHARACTERS)[number]['id'];

export function getStudentCharacter(id: unknown) {
  return STUDENT_CHARACTERS.find((character) => character.id === id);
}
