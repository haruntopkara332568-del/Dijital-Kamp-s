import { MARINE_AREAS, MARINE_BIOLOGIST_TEXT as TEXT, MARINE_CREATURES } from './marineBiologistContent';

/** Sahnedeki kaynak yazısı. Sesler ElevenLabs ücretsiz planında üretildi; paylaşırken kaynak göstermek gerekir. */
export const MARINE_VOICE_CREDIT = 'Ses: elevenlabs.io';

/** Deniz biyoloğunun kayıtlı cümleleri: [dosya adı, okunan metin]. Metin değişirse ses de yeniden üretilmelidir. */
export const MARINE_VOICE_LINES: readonly (readonly [string, string])[] = [
  ...TEXT.openingLines.map((line, i) => [`acilis-${i + 1}`, line] as const),
  ['canli-yok', TEXT.noCreatureInFrame],
  ['yakinlas', TEXT.zoomNeeded],
  ['ipucu', TEXT.hintLine],
  ['hangisi', TEXT.identifyPrompt],
  ['tekrar-gorduk', TEXT.duplicatePrompt],
  ['kapanis', TEXT.mapClosingLine],
  ...MARINE_AREAS.flatMap(({ id, label }) => [
    [`alan-${id}`, TEXT.areaSelectedLine(label)] as const,
    [`yerlestir-${id}`, TEXT.placePrompt(label)] as const,
    [`bolge-${id}`, TEXT.placeWrongZone(label)] as const,
  ]),
  ...MARINE_CREATURES.flatMap(({ id, name, displayName, info, trait }) => [
    [`bilgi-${id}`, TEXT.identifyMatched(name, info)] as const,
    [`ad-${id}`, displayName] as const,
    [`bak-${id}`, TEXT.identifyRetry(trait)] as const,
    [`kayit-${id}`, TEXT.placeSaved(displayName)] as const,
  ]),
];

const SOURCES = new Map(
  MARINE_VOICE_LINES.map(([file, text]) => [text, `/assets/walkable/deniz/ses/${file}.mp3`]),
);

/** Kaydı olan cümle kayıttan çalar; dosya açılamazsa `speakSegments` cihazın sesine döner. */
export function marineSpeechSegment(text: string) {
  return { lang: 'tr-TR' as const, text, audioSrc: SOURCES.get(text) };
}
