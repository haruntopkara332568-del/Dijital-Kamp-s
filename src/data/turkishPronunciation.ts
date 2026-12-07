/**
 * Türkçe sesli okumada yanlış veya yapay okunan özel adlar.
 * Yalnızca ses motoruna giden metni değiştirir; ekrandaki yazı aynı kalır.
 *
 * written: kelimenin başı (ek almış biçimler de eşleşir: Kervansarayı, Kervansarayında …)
 * spoken: ses motoruna verilecek yazım; ekler sonuna aynen eklenir.
 *
 * Yeni kelime yalnızca dinlenerek doğrulandığında eklenmelidir.
 */
export const TURKISH_PRONUNCIATIONS: readonly { written: string; spoken: string }[] = [
  { written: 'Sultanhanı', spoken: 'Sultan Hanı' },
  { written: 'Kervansaray', spoken: 'Kervan Saray' },
];
