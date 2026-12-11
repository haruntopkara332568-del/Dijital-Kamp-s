/** Mola önerisinin çocuğa görünen metinleri (sade, davet eden; süre, sayaç veya yargı yok). */
export const BREAK_REMINDER_TEXT = {
  card: {
    title: 'Biraz dinlenelim mi?',
    description: 'Gözlerini ekrandan ayırıp etrafına bakabilirsin, bir yudum su içebilirsin.',
    continue: 'Devam et',
    rest: 'Biraz dinleneyim',
  },
  rest: {
    message: 'Hazır olunca devam edebilirsin.',
    ready: 'Hazırım',
  },
  setting: {
    label: 'Mola önerisi',
    hint: 'Bir süre sonra kısa bir dinlenme önerir.',
  },
} as const;
