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
  listenButtonLabel: 'Yeniden dinle',
  assemblyLabel: 'Toplanma alanı',
  assemblyPrompt: 'Toplanma alanına geldim',
} as const;

/**
 * İtfaiyeci yangın tatbikatı (H3): öğrenci dinlemek yerine iş yapar.
 * Sıra: tanışma → alarma basma → güvenli çıkış → toplanma alanına yürüme → 112'yi tuşlama → görevliye ne söyleneceği → bitiş.
 * Önce binadan çıkılır, 112 güvenli yerden aranır (kaynak: 112.gov.tr, Aksaray Acil Durum Kılavuzu, yangın bölümü).
 * Öteki bilgiler genel yangın güvenliği kurallarıdır (asansör kullanılmaz, dumanda alçakta kalınır).
 */
export type FirefighterStep = 'intro' | 'alarm' | 'exit' | 'walk' | 'call' | 'report' | 'done';

export const FIREFIGHTER_STEPS: readonly FirefighterStep[] = ['intro', 'alarm', 'exit', 'walk', 'call', 'report', 'done'];

/**
 * Tatbikat üç ana adımdır; balonda konuşanın yanında adı yazar (sayaç yoktur).
 * Görevliyle konuşma 112 aramasının, toplanma alanına yürüme güvenli çıkışın parçasıdır.
 */
export const FIREFIGHTER_STAGE_NAMES: Partial<Record<FirefighterStep, string>> = {
  alarm: 'Alarm ver',
  exit: 'Güvenle çık',
  walk: 'Güvenle çık',
  call: "112'yi ara",
  report: "112'yi ara",
  done: 'Tatbikat tamamlandı',
};

export type FirefighterChoice = { label: string; correct: boolean; feedback: string };

export const EMERGENCY_NUMBER = '112';

export const FIREFIGHTER_DRILL = {
  intro: {
    text: 'Merhaba, ben ekip lideriyim. Bugün seninle bir yangın tatbikatı yapacağız. Hazır mısın?',
    action: 'Hazırım',
  },
  alarm: {
    text: 'Okulda duman gördün! Hemen öğretmenine haber ver ve yangın alarmına bas.',
    action: 'Yangın alarmına bas',
    success: 'Aferin! Alarm çalıyor, okuldaki herkes uyarıldı.',
  },
  exit: {
    text: 'Duman yukarı doğru çıkar. Binadan nasıl çıkarsın?',
    choices: [
      { label: 'Eğilip alçakta kalarak çıkışa yürürüm', correct: true, feedback: 'Çok doğru! Dumanın altında kalmak için eğilerek yürürüz.' },
      { label: 'Asansöre binerim', correct: false, feedback: 'Yangında asansöre binmeyiz. Merdivenden, büyüklerimizle birlikte ineriz.' },
      { label: 'Bir köşeye saklanırım', correct: false, feedback: 'Saklanmayız. Öğretmenimizle birlikte dışarı çıkarız.' },
    ] as readonly FirefighterChoice[],
  },
  walk: {
    text: "Şimdi sakince yeşil halkadaki toplanma alanına yürü ve E'ye bas.",
  },
  call: {
    text: "Şimdi büyüğünle birlikte acil çağrı numarasını tuşla ve Ara'ya bas.",
    hint: "Acil çağrı numarası 112. Bir, bir, iki. Tekrar dene.",
    /** Yalnız yazılıdır; aramanın neden burada yapıldığını söyler. */
    safePlace: "Toplanma alanındasın. 112'yi binadan çıkıp güvenli bir yere gelince ararız.",
    note: "Bu bir alıştırma. Gerçek telefonda 112'yi yalnızca gerçek bir acil durumda ararız.",
    success: '112 Acil Çağrı Merkezi açtı. Görevli seni dinliyor.',
    callLabel: 'Ara',
    clearLabel: 'Sil',
  },
  report: {
    text: '112 görevlisi soruyor: "Nerede, ne oldu?" Ne söylersin?',
    choices: [
      { label: 'Okulun adresini ve ne gördüğümü söylerim', correct: true, feedback: 'Doğru! Görevli adresi aldı ve itfaiyeye haber verdi.' },
      { label: 'Hiçbir şey söylemeden telefonu kapatırım', correct: false, feedback: 'Telefonu kapatmayız. Görevliye adresi ve ne gördüğümüzü sakince söyleriz.' },
    ] as readonly FirefighterChoice[],
  },
  done: {
    text: "Alarma bastın, güvenle çıktın ve 112'yi aradın. İtfaiyecilik takım işidir!",
    action: 'Tatbikatı yeniden yap',
  },
} as const;
