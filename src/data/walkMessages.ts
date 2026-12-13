/** Avluda gerçek hata olarak gösterilen kısa mesajlar. Diğer mesajlar sakin bilgi kutusunda görünür. */
export const WALK_ERROR_TEXT = {
  unreachable: 'Oraya ulaşılamıyor, lütfen açık bir yola tıkla.',
  prepareFailed: 'Hazırlanamadı. Tekrar dene.',
} as const;

export const WALK_ERROR_MESSAGES: ReadonlySet<string> = new Set(Object.values(WALK_ERROR_TEXT));
