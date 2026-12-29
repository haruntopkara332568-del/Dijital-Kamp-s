import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';

/** Keşif Merkezi salonundaki tuz kristali köşesinin dosyaları ve metinleri. */
export const SALT_CRYSTAL_ROUTE = '/tuz-kristali';

export const SALT_CRYSTAL_ASSETS = {
  /** Android: Scene Viewer. */
  glb: '/ar/tuz-kristali.glb',
  /** iPhone ve iPad: AR Quick Look. */
  usdz: '/ar/tuz-kristali.usdz',
  texture: '/ar/tuz-kristali-yuz.webp',
} as const;

/**
 * Bilgi kaynakları (29 Aralık 2026'da okundu):
 * - Küp biçimi: Georgia State University, HyperPhysics, "Sodium Chloride" (hyperphysics.gsu.edu/hbase/Chemical/nacl.html).
 * - Saydam ya da beyaz oluşu, dik açılarla kırılması, sofra tuzunun küçük küp parçaları:
 *   University of Minnesota, Common Minerals, "Halite" (commonminerals.esci.umn.edu/minerals-g-m/halite).
 */
export const SALT_CRYSTAL_TEXT = {
  building: CAMPUS_BUILDING_NAMES.library,
  title: 'Tuz Kristali',
  close: 'Kapat',
  backToCampus: 'Kampüse dön',
  modelNote: 'Bu bir modeldir. Gerçek bir tuz tanesi bundan çok daha küçüktür.',
  canvasLabel: 'Dönen tuz kristali modeli: altı yüzü olan saydam bir küp. Ok tuşlarıyla çevirebilirsin.',
  dragHint: 'Kristali parmağınla ya da fareyle sürükleyerek çevir.',
  spin: 'Döndür',
  stop: 'Durdur',
  stepsTitle: 'Önce gerçek tuza bak',
  steps: [
    'Koyu renkli bir kâğıdın üzerine birkaç tane tuz koy. Tuzun tadına bakma.',
    'Büyüteçle bak. Tanelerin şekli neye benziyor?',
    'Şimdi bu kristali çevir. Kaç yüzü var? Yüzleri hangi şekle benziyor?',
    'Tuz tanesi ile modelin benzeyen ve benzemeyen yönlerini söyle.',
  ],
  answerTitle: 'Yanıtını kontrol et',
  answer: 'Küpün 6 yüzü vardır ve bütün yüzleri karedir.',
  factTitle: 'Neden küp?',
  fact: 'Sofra tuzunun bilimdeki adı sodyum klorürdür. Bu maddenin kristalleri küp biçimindedir; kırılınca da çoğunlukla küçük küplere benzeyen parçalar oluşur. Büyüteçle baktığında bazı taneler kırık ya da birbirine yapışık olabilir.',
  ar: {
    button: 'Kristali Masaya Koy',
    title: 'Kristali masanda gör',
    how: 'Açılan ekranda telefonunu masana doğru tut ve yavaşça gezdir. Kristal görününce onu sürükleyebilir, iki parmağınla büyütüp küçültebilirsin.',
    maybeUnsupported: 'Kamera açılmazsa cihazın artırılmış gerçekliği desteklemiyor olabilir. Kristali bu ekranda çevirerek de inceleyebilirsin.',
    unsupported: 'Bu cihaz artırılmış gerçekliği desteklemiyor görünüyor. Düğmeye basınca kristal kamera olmadan açılabilir. Kristali bu ekranda çevirerek de inceleyebilirsin.',
    failed: 'Kristal kamerayla açılamadı. Android telefonda Google uygulamasının kurulu ve güncel olması gerekir. Kristali bu ekranda çevirerek inceleyebilirsin.',
    otherDevice: 'Kristali masaya koymak için bu sayfayı artırılmış gerçekliği destekleyen bir telefonda ya da tablette aç. Android’de Chrome’u, iPhone ve iPad’de Safari’yi kullan.',
    address: 'kampus.haruntopkara.com/tuz-kristali',
    privacy: 'Kamerayı kampüs değil, cihazın kendi görüntüleyicisi açar. Kamera görüntüsü kampüse gelmez.',
  },
} as const;
