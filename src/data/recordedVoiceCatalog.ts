import * as MOSQUE from './mosque';
import * as MOSQUE_CONTENT from './mosqueContent';
import { MOSQUE_MAP_CONTENT } from './mosqueContent';
import { SOFTWARE_ENGINEER_TEXT } from './softwareEngineerContent';
import { VIRTUAL_TOURS } from './virtualTours';
import { SKY_FIGURES, SKY_STOPS } from './skyPainterContent';
import { OBSERVATORY_TELESCOPE_VIEW } from './observatoryClassroomConfig';
import { FIREFIGHTER_DRILL } from './firefighterStationContent';
import { PILOT_COURSES, PILOT_INTRO, PILOT_LANDING } from './pilotExperienceContent';
import { SCIENCE_EXPERIMENT } from './scienceExperimentContent';
import { CELESTIAL_BODIES } from './earthSunMoonActivity';
import { SOLAR_SYSTEM_CARD_LINES } from './solarSystemVoiceLines';
import { DAY_NIGHT_LABELS, MOON_PHASES, MOON_PHASES_HINT, SUNLIGHT_HINTS } from './earthSunMoonExperiments';
import { MOON_EXPLORER_PHASES, MOON_PLACES, moonPlaceVoiceText } from './moonExplorer';
import { EARTH_FOUND_TEXT, EARTH_LAYERS, earthLayerVoiceText } from './earthExplorer';
import { keyHintText } from '@/src/features/walkable/touchPadVisibility';
import { voiceKey } from './recordedVoices';

/** Cami anlatımı satırları cümle cümle okur; kayıtlar da aynı bölmeyle eşleşir. */
export function splitNarrationSentences(line: string): string[] {
  return line.trim().split(/(?<=[.!?…])\s+/u).filter(Boolean);
}

/** Yalnız ekranda görünen (okunmayan) dışa aktarımlar ve alanlar. */
const MOSQUE_SKIPPED_EXPORTS = new Set([
  'MOSQUE_ROOMS', 'MOSQUE_STOPS', 'MOSQUE_STOP_POINTS', 'MOSQUE_NARRATION_TEXT', 'MOSQUE_TEXT', 'MOSQUE_TILE_PHOTO',
]);
const MOSQUE_SKIPPED_KEYS = new Set(['id', 'buttonLabel', 'viewBox', 'photo', 'src', 'alt', 'image', 'icon', 'symbol']);
/** Kod içinde tür adı olarak kullanılan İngilizce kelimeler; ekranda görünmez, okunmaz. */
const MOSQUE_CODE_WORDS = new Set([
  'large', 'down', 'up', 'star', 'reflection', 'story', 'answer', 'social', 'environment', 'person',
]);

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === 'string') {
    // Tek harf, sayı ve dosya yolu okunmaz.
    if (/\p{L}{2}/u.test(value) && !/^[/#]/.test(value) && !MOSQUE_CODE_WORDS.has(value)) out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (!MOSQUE_SKIPPED_KEYS.has(key) && !/^aria/i.test(key)) collectStrings(item, out);
    }
  }
}

function unique(texts: readonly string[]): string[] {
  const seen = new Set<string>();
  return texts.map(voiceKey).filter((text) => text && !seen.has(text) && seen.add(text));
}

/** Cami anlatıcısının okuyabileceği bütün cümleler (harita cümleleri, öğrencinin seçtiği bitişlerle birlikte). */
export function mosqueVoiceLines(): string[] {
  const lines: string[] = [];
  for (const [name, value] of Object.entries({ ...MOSQUE, ...MOSQUE_CONTENT })) {
    if (!MOSQUE_SKIPPED_EXPORTS.has(name)) collectStrings(value, lines);
  }
  for (const option of MOSQUE_MAP_CONTENT.sentences) {
    for (const ending of option.endings) lines.push(`${option.start} ${ending}.`);
  }
  return unique(lines.flatMap(splitNarrationSentences));
}

/** Yazılım mühendisinin söylediği satırlar (her biri tek parça okunur). */
export function softwareEngineerVoiceLines(): string[] {
  return unique([
    SOFTWARE_ENGINEER_TEXT.welcomeLine,
    SOFTWARE_ENGINEER_TEXT.openingLine,
    ...Object.values(SOFTWARE_ENGINEER_TEXT.outcomes),
  ]);
}

/** Sanal gezilerin bilgi kartlarında "Sesli dinle" ile okunan cümleler (başlık + metin, cümle cümle). */
export function tourVoiceLines(): string[] {
  return unique(VIRTUAL_TOURS.flatMap((tour) => tour.stops.flatMap((stop) =>
    (stop.infos ?? []).flatMap((info) => splitNarrationSentences(info.title + '. ' + info.text)))));
}

/** Gökyüzünün Ressamı'nın durak ve takımyıldızı anlatımları (cümle cümle). */
export function skyPainterVoiceLines(): string[] {
  return unique([...SKY_STOPS.map((stop) => stop.narration), ...Object.values(SKY_FIGURES).map((figure) => figure.narration)]
    .flatMap(splitNarrationSentences));
}

/** Gözlemevindeki pirinç teleskobun Kutup Yıldızı anlatımı (cümle cümle). */
export function telescopeVoiceLines(): string[] {
  return splitNarrationSentences(OBSERVATORY_TELESCOPE_VIEW.narration);
}

/**
 * İtfaiye ekip liderinin sözleri (cümle cümle). Kayıtlar akıllı tahta içindir: "E'ye bas" gibi ifadelerin yalnız
 * dokunmatik biçimi kaydedildi; klavyeli cihazda o cümle cihazın Türkçe sesiyle okunur.
 */
export function firefighterVoiceLines(): string[] {
  const d = FIREFIGHTER_DRILL;
  const texts = [
    d.intro.text, d.alarm.text, d.alarm.success, d.call.text, d.call.hint, d.call.success,
    d.report.text, ...d.report.choices.map((choice) => choice.feedback),
    d.exit.text, ...d.exit.choices.map((choice) => choice.feedback),
    d.walk.text, d.done.text,
  ];
  return unique(texts.map((text) => keyHintText(text, true)).flatMap(splitNarrationSentences));
}

/** Kaptan pilotun sözleri (cümle cümle). Öğrencinin cevapları seçilen karakterin sesiyle okunur, kaydı yoktur. */
export function captainVoiceLines(): string[] {
  const guidance = Object.values(PILOT_COURSES).flatMap((course) => course.points.map((point) => point.guidance));
  return unique([...PILOT_INTRO, ...guidance, PILOT_LANDING.line, PILOT_LANDING.approach, PILOT_LANDING.flare, PILOT_LANDING.complete]
    .flatMap(splitNarrationSentences));
}

/** Bilim İnsanı deneyinin açılış repliği (cümle cümle). */
export function scientistVoiceLines(): string[] {
  return splitNarrationSentences(SCIENCE_EXPERIMENT.opening);
}

/** "Dünya, Güneş ve Ay" eşleştirmesinin geri bildirimleri (her metin tek kayıttır; modal metni bütün okur). */
export function earthSunMoonVoiceLines(): string[] {
  return unique(CELESTIAL_BODIES.flatMap((body) => [body.matchSuccess, body.matchHint]));
}

/** Güneş Sistemi paketinin bilgi kartı metinleri (her metin tek kayıttır). */
export function solarSystemVoiceLines(): string[] {
  return [...SOLAR_SYSTEM_CARD_LINES];
}

/** "Dünya, Güneş ve Ay" keşif ekranları ve deneylerinde ekranda değiştikçe okunan kısa yazılar (her metin tek kayıttır). */
export function earthSunMoonExploreVoiceLines(): string[] {
  return unique([
    ...Object.values(SUNLIGHT_HINTS),
    ...Object.values(DAY_NIGHT_LABELS),
    MOON_PHASES_HINT,
    ...MOON_PHASES.map((phase) => phase.label),
    ...MOON_EXPLORER_PHASES,
    ...MOON_PLACES.map(moonPlaceVoiceText),
    EARTH_FOUND_TEXT,
    ...EARTH_LAYERS.map(earthLayerVoiceText),
  ]);
}
