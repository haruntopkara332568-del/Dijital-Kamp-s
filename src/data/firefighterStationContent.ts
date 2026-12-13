import type { Position } from '@/src/features/walkable/types';

export const FIREFIGHTER_STATION = {
  width: 960,
  height: 640,
  sceneTitle: 'İtfaiyeci · İtfaiye İstasyonu',
  transitionMessage: 'İtfaiye istasyonuna gidiyorsun…',
  stationAssetUrl: '/assets/walkable/firefighter-station.webp',
  leaderAssetUrl: '/assets/walkable/firefighter-leader.png',
  /** Öğrenci itfaiye aracının önündeki açık beton zeminde başlar */
  spawn: { x: 540, y: 506 } as Position,
  /** Aracın sağ ön yanında karşılayan ekip lideri (ayak tabanı tekerleklerle aynı zemin düzleminde) */
  leader: {
    x: 886,
    y: 394,
    height: 108,
  },
  /** Ekip liderinin önündeki açık zeminde [E] ile yeniden dinleme alanı */
  leaderTalkZone: { x: 868, y: 438, radius: 62 },
  speakerName: 'Ekip lideri',
  listenButtonLabel: 'Ekip liderini dinle',
} as const;

export type FirefighterLine = { text: string; kaynakDogrulandi: boolean };

export const FIREFIGHTER_LINES: readonly FirefighterLine[] = [
  { text: 'Merhaba, itfaiye istasyonuna hoş geldin. Ben ekip liderinim.', kaynakDogrulandi: true },
  { text: 'Biz itfaiyeciler yangın çıkınca yardıma gideriz. İnsanları ve evleri korumaya çalışırız.', kaynakDogrulandi: true },
  { text: 'Bu kırmızı araca itfaiye aracı diyoruz. Siren çalarak yolda ilerler, diğer araçlar da ona yol verir.', kaynakDogrulandi: true },
  { text: "Yangın görürsen büyüklerine haber verir ve 112'yi aratırsın. Telefondaki görevli sorular sorar, sonra itfaiye ekiplerine haber verir.", kaynakDogrulandi: true },
  { text: 'Yangında panik yapmak yerine sakin kalmaya çalışırız.', kaynakDogrulandi: true },
  { text: 'Okulda alarm çalarsa öğretmenimizin söylediği gibi toplanma alanına gideriz.', kaynakDogrulandi: true },
  // TODO: kaynak doğrulanacak (içerik sahibi onayı bekleniyor)
  { text: 'Duman yukarı doğru yükselir. Bu yüzden büyüklerin göstereceği yoldan alçakta kalarak dışarı çıkılır.', kaynakDogrulandi: false },
  { text: 'İtfaiyecilik takım işidir. Ben görevime dönüyorum, sen de gözlüğünü çıkarabilirsin.', kaynakDogrulandi: true },
];
