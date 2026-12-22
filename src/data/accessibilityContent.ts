import type { SpeechRateSetting, TextSizeSetting } from '@/src/types/campus';
import { BREAK_REMINDER_TEXT } from '@/src/data/breakReminderContent';

/** Erişilebilirlik panelinin çocuğa görünen metinleri (işleve göre adlandırılır). */
export const ACCESSIBILITY_TEXT = {
  button: 'Yardım ve erişilebilirlik ayarları',
  buttonText: 'Yardım',
  title: 'Yardım',
  intro: 'Kampüsü sana en rahat gelen biçimde ayarla.',
  close: 'Kapat',
  textSize: {
    label: 'Yazı boyutu',
    options: [
      { value: 'normal', label: 'Normal' },
      { value: 'large', label: 'Büyük' },
      { value: 'xlarge', label: 'Çok büyük' },
    ] satisfies { value: TextSizeSetting; label: string }[],
  },
  easyReading: {
    label: 'Okumayı kolaylaştır',
    hint: 'Harfler daha açık, satırlar daha aralıklı olur.',
  },
  highContrast: {
    label: 'Yüksek kontrast',
    hint: 'Yazılar ve çizgiler daha koyu görünür.',
  },
  calmMode: {
    label: 'Sakin mod',
    hint: 'Hareketler ve süs sesleri durur. Anlatım sesi açık kalır.',
  },
  speechRate: {
    label: 'Konuşma hızı',
    options: [
      { value: 'normal', label: 'Normal' },
      { value: 'slow', label: 'Yavaş' },
    ] satisfies { value: SpeechRateSetting; label: string }[],
  },
  breakReminder: BREAK_REMINDER_TEXT.setting,
  touchPad: {
    label: 'Yön tuşları',
    hint: 'Ekranda yürümek için ok tuşları görünür.',
  },
  deleteData: {
    label: 'Bu cihazdaki verileri sil',
    hint: 'Ortak tahtada sonraki öğrenci temiz başlasın diye. Önce onay sorulur.',
  },
  teacherLink: {
    label: 'Öğretmenler ve Veliler İçin Kılavuz',
    note: '(yeni sekmede açılır)',
    href: '/ogretmen',
  },
} as const;
