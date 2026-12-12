/** Telefon düzenindeki sade arayüzün metinleri. */
export const PHONE_UI_TEXT = {
  menu: 'Menü',
  menuClose: 'Kapat',
  guide: 'Kampüs Rehberi',
  touchPad: 'Yön tuşları',
  help: 'Yardım',
  howToTitle: 'Nasıl yürünür?',
  howTo:
    'Yürümek için yere dokun. Bir halkaya gelince sağ alttaki düğmeye dokun. Klavye varsa: Yön tuşları veya W-A-S-D ile yürü, E ile etkileşime gir.',
  guideIntro: 'Kampüste dilediğin binaya yürüyerek ulaşabilir, kapısına yaklaştığında düğmeye dokunarak giriş yapabilirsin:',
  liftSeated: 'Yükselmek için "Yukarı"ya dokun',
  liftRaised: 'İnmek için "Aşağı"ya dokun',
} as const;

/** Etkileşim düğmesinin en fazla iki kelimelik etiketleri. */
export const PHONE_ACTION_TEXT = {
  loading: 'Bekle',
  retry: 'Tekrar dene',
  fallback: 'Başla',
  /** Uzun buton/istem metni, sonundaki fiile göre kısaltılır (ilk eşleşen kazanır). */
  rules: [
    { match: /Gir$/, label: 'İçeri gir' },
    { match: /(Çık|Çıkış)$/, label: 'Çık' },
    { match: /Dön$/, label: 'Geri dön' },
    { match: /Al$/, label: 'Al' },
    { match: /Tak$/, label: 'Tak' },
    { match: /Dinlen$/, label: 'Dinlen' },
    { match: /Keşfet/, label: 'Keşfet' },
    { match: /Değiştir$/, label: 'Değiştir' },
    { match: /Aç$/, label: 'Aç' },
    { match: /koltu/i, label: 'Otur' },
    { match: /\?$/, label: 'İncele' },
  ],
} as const;
