import { RECORDED_VOICE_FILES } from './recordedVoiceFiles';

/** Kayıtlar ElevenLabs ücretsiz planında üretilir; kullanıldığı sahnede kaynak gösterilir. */
export const RECORDED_VOICE_CREDIT = 'Ses: elevenlabs.io';
export const RECORDED_VOICE_DIR = '/assets/walkable/kayitli-ses';

/** Boşlukları sadeleştirir; aynı cümle farklı satır kırılımıyla yazılsa da aynı kayda bağlanır. */
export function voiceKey(text: string): string {
  return text.normalize('NFC').replace(/\s+/gu, ' ').trim();
}

/** Metinden kısa ve kararlı bir dosya adı üretir (FNV-1a). */
export function voiceFileName(group: string, text: string): string {
  let hash = 0x811c9dc5;
  for (const char of voiceKey(text)) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `${group}-${hash.toString(16).padStart(8, '0')}`;
}

const SOURCES = new Map(
  Object.entries(RECORDED_VOICE_FILES).map(([text, file]) => [voiceKey(text), `${RECORDED_VOICE_DIR}/${file}.mp3`]),
);

/**
 * Cümlenin kayıtlı ses dosyası. Akıllı tahtalarda tarayıcının Türkçe konuşma motoru çoğu zaman yoktur;
 * kayıtlı dosya musluk ve minare sesleri gibi doğrudan çalar. Kayıt yoksa cihazın sesi denenir.
 */
export function recordedVoiceSrc(text: string): string | undefined {
  return SOURCES.get(voiceKey(text));
}

export function hasRecordedVoices(): boolean {
  return SOURCES.size > 0;
}

/** Sahnedeki cümlelerden en az biri kayıttan çalıyorsa kaynak yazısı gösterilir. */
export function anyRecorded(texts: readonly string[]): boolean {
  return texts.some((text) => SOURCES.has(voiceKey(text)));
}
