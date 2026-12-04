// Shared copy and lesson structure from docs/referanslar/cami/CAMI_ICERIK.md.
// Individual lesson content is supplied separately for each stop.
export type MosqueAnswerCard = Readonly<{ id: string; label: string }>;

type MosqueReflectionQuestion = Readonly<{
  kind: 'reflection';
  prompt: string;
  cards: readonly MosqueAnswerCard[];
  selectionCount?: number;
}>;

export type MosqueQuestion = MosqueReflectionQuestion | Readonly<{
  kind: 'story';
  prompt: string;
  cards: readonly MosqueAnswerCard[];
  answerId: string;
}>;

type MosqueLessonStep = Readonly<{
  id: string;
  instruction: string;
  question?: MosqueQuestion;
}>;

export type MosqueStopLesson = Readonly<{
  opening: readonly string[];
  steps: readonly [] | readonly [MosqueLessonStep] | readonly [MosqueLessonStep, MosqueLessonStep]
    | readonly [MosqueLessonStep, MosqueLessonStep, MosqueLessonStep];
  shortQuestion: MosqueReflectionQuestion;
  repeat: string;
}>;

export const MOSQUE_TEACHER = {
  speaker: 'Cami:',
  response: 'Bunu fark etmen güzel.',
  replayStory: 'Hikâyeyi bir daha dinleyelim mi?',
  submitCards: 'Seçimi tamamla',
  repeat: 'Birlikte tekrar',
  valueAreas: 'Değer alanları',
  welcome: {
    cami_avlusu: 'Hoş geldin. Burada acele etmeden gezebilirsin. Parlayan halkalarda sana küçük şeyler göstereceğim.',
    harim: 'Harime girdin. Burada sesimizi alçaltırız. Halkalara yaklaşınca birlikte bakarız.',
  },
  notesTitle: 'Sınıf öğretmeni için notlar',
  notes: 'Etkinlikleri ibadet alanının huzurunu bozmayacak ses düzeyinde uygulayın. Eşyalara, çinilere ve hatlara dokundurmadan gözlem yaptırın. "Doğru cevap" aramak yerine çocukların gördüklerini tarif etmelerine fırsat verin. Namaz vakti veya ibadet sırasında etkinliği durdurun. Küçük yaş gruplarında yazıdan çok seçme, eşleştirme ve dinleme kullanın. Sınıfta akıllı tahtada ortak yürüyüş için uygundur.',
} as const;

export const MOSQUE_VALUE_AREAS = {
  person: { label: 'İnsan', color: '#0b616b', light: '#abf1f2' },
  social: { label: 'Aile ve sosyal çevre', color: '#784625', light: '#ffdbba' },
  environment: { label: 'Fiziksel çevre', color: '#386334', light: '#d6f4b9' },
} as const;

type MosqueValueArea = keyof typeof MOSQUE_VALUE_AREAS;
type MosqueStopNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

export const MOSQUE_VALUE_AREA_BY_STOP = {
  1: 'social', 2: 'environment', 3: 'social', 4: 'person', 5: 'social',
  6: 'social', 7: 'social', 8: 'person', 9: 'environment', 10: 'environment', 11: 'environment',
} as const satisfies Record<MosqueStopNumber, MosqueValueArea>;
