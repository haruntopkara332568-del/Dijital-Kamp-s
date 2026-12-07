import { TURKISH_PRONUNCIATIONS } from '@/src/data/turkishPronunciation';

const lower = (value: string) => value.toLocaleLowerCase('tr-TR');

/** Türkçe metni ses motoruna vermeden önce hazırlar. İngilizce metinlerde kullanılmaz. */
export function prepareTurkishForSpeech(text: string): string {
  return text
    // Ek kesme işareti okumayı böler: Kervansarayı'na -> Kervansarayına
    .replace(/(?<=\p{L})['’](?=\p{L})/gu, '')
    // Sözlük yalnızca kelime başından eşleşir; büyük/küçük harf Türkçe kurallarıyla karşılaştırılır.
    .replace(/[\p{L}\p{M}]+/gu, (word) => {
      const entry = TURKISH_PRONUNCIATIONS.find(({ written }) => lower(word).startsWith(lower(written)));
      if (!entry) return word;
      const startsLower = word[0] === lower(word[0]);
      return (startsLower ? lower(entry.spoken) : entry.spoken) + word.slice(entry.written.length);
    });
}
