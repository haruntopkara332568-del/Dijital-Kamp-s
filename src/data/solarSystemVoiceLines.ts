/**
 * Güneş Sistemi paketinin (`public/gunes-sistemi/`, derlenmiş; elle düzenlenmez) bilgi kartlarında
 * "Dinle" düğmesinin okuduğu metinler. Paket her kartta `${ad}. ${kisaBilgi}` metnini okur; metinler
 * paketin içinden aynen alınmıştır. Akıllı tahtada (Pardus) Türkçe konuşma motoru olmadığı için bu
 * metinlerin kayıtlı sesleri `public/gunes-sistemi/ses-koprusu-v1.js` ile pakete verilir.
 */
export const SOLAR_SYSTEM_CARD_LINES: readonly string[] = [
  "Güneş. Güneş Sistemi'nin merkezindeki yıldızdır; ışık ve ısı verir.",
  "Merkür. Güneş'e en yakın ve en küçük gezegendir; bir yılı yaklaşık 88 gün sürer.",
  "Venüs. Güneş'e en yakın değildir ama en sıcak gezegendir; kalın atmosferi ısıyı hapseder.",
  'Dünya. Üzerinde yaşam olduğu bilinen tek gezegendir.',
  "Mars. Yüzeyindeki demir oksit nedeniyle kızıl görünür; 'Kızıl Gezegen' denir.",
  "Jüpiter. Güneş Sistemi'nin en büyük gezegenidir; Büyük Kırmızı Leke yüzyıldan uzun süredir gözlenen dev bir fırtınadır.",
  'Satürn. Belirgin halkaları buz ve kaya parçalarından oluşur.',
  'Uranüs. Yan yatmış gibi döner; ekseni yaklaşık 98 derece eğiktir.',
  "Neptün. Güneş'e en uzak gezegendir; Güneş'in çevresindeki bir turu yaklaşık 165 yıl sürer.",
  "Ay. Dünya'nın doğal uydusudur ve Dünya'nın çevresinde dolanır.",
];

/**
 * "Dünya, Güneş ve Ay" etkinliğinde bir gök cisminin sekmesi açılınca okunan tanıtım cümlesi.
 * Güneş Sistemi kartlarının metni ve kaydı kullanılır; iki etkinlik aynı bilgiyi verir.
 */
export const CELESTIAL_INTRO_LINES = {
  sun: SOLAR_SYSTEM_CARD_LINES.find((line) => line.startsWith('Güneş. ')) ?? null,
  earth: SOLAR_SYSTEM_CARD_LINES.find((line) => line.startsWith('Dünya. ')) ?? null,
  moon: SOLAR_SYSTEM_CARD_LINES.find((line) => line.startsWith('Ay. ')) ?? null,
} as const;
