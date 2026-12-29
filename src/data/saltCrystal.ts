import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';

/** Tasarım Atölyesi'ndeki Tuz Kristali etkinliğinin dosyaları ve metinleri; aynı içerik bu kısa adresten de açılır. */
export const SALT_CRYSTAL_ROUTE = '/tuz-kristali';

export const SALT_CRYSTAL_ASSETS = {
  /** Android: Chrome'un artırılmış gerçeklik oturumu; yedeği Scene Viewer. */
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
    checking: 'Telefonun denetleniyor…',
    opening: 'Kamera açılıyor…',
    how: 'Kamera açılınca telefonunu masana doğru tut. Kristal masaya oturunca ekrana dokun. Sonra çevresinde dolaşabilir, onu büyütüp küçültebilirsin.',
    unsupported: 'Bu cihaz artırılmış gerçekliği desteklemiyor görünüyor. Kristali masaya koyamazsın ama bu ekranda çevirerek inceleyebilirsin.',
    otherBrowser: 'Kristal açılmazsa bu sayfayı Chrome’da aç ve yeniden dene.',
    failedViewer: 'Google’ın kristal görüntüleyicisi açılamadı. Bu sayfayı Chrome’da açıp yeniden dene.',
    failedPermission: 'Kamera görünümü açılamadı. Chrome’un kamera iznini ve bu sayfanın artırılmış gerçeklik iznini kontrol et, sonra yeniden dene.',
    failedModel: 'Kamera açıldı ama kristal gösterilemedi. İnternet bağlantını kontrol edip yeniden dene.',
    errorCode: 'Hata kodu:',
    otherDevice: 'Kristali masaya koymak için bu sayfayı artırılmış gerçekliği destekleyen bir telefonda ya da tablette aç. Android’de Chrome’u, iPhone ve iPad’de Safari’yi kullan.',
    address: 'kampus.haruntopkara.com/tuz-kristali',
    privacy: 'Kamera görüntüsü kampüse gelmez ve kaydedilmez.',
    phases: {
      searching: 'Kristal önünde dönüyor. Masana oturtmak için telefonunu masaya doğru tut ve yavaşça gezdir.',
      ready: 'Kristal masaya oturdu. Yerinde kalması için ekrana dokun.',
      placed: 'Kristalin çevresinde dolaş. Yerini değiştirmek için masada başka bir yere dokun.',
    },
    bigger: 'Büyüt',
    smaller: 'Küçült',
    close: 'Kamerayı kapat',
  },
} as const;
