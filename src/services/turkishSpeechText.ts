import { TURKISH_PRONUNCIATIONS } from '@/src/data/turkishPronunciation';

const lower = (value: string) => value.toLocaleLowerCase('tr-TR');

/** Kısaltmaları açık okunuşa çevirir: "Hz." -> "Hazreti". Cümlelere bölmeden önce de çağrılır. */
export function expandTurkishAbbreviations(text: string): string {
  return text.replace(/(?<![\p{L}\p{M}])Hz\.\s*/gu, 'Hazreti ');
}

/** Metni cümlelere böler; "Hz." gibi kısaltmalardaki nokta cümle sonu sayılmaz. */
export function splitTurkishSentences(text: string): string[] {
  return expandTurkishAbbreviations(text.trim()).split(/(?<=[.!?…])\s+/u).filter(Boolean);
}

/** Türkçe metni ses motoruna vermeden önce hazırlar. İngilizce metinlerde kullanılmaz. */
export function prepareTurkishForSpeech(text: string): string {
  return expandTurkishAbbreviations(text)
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
