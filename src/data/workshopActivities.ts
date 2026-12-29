import { SALT_CRYSTAL_TEXT } from '@/src/data/saltCrystal';

export const FRACTIONS_GAME = {
  id: 'kesirleri-kodluyorum',
  name: 'Kesirleri Kodluyorum',
  description: 'Kesirleri oyunla öğren.',
  url: 'https://kesirler.haruntopkara.com/',
  // Oyun açılınca bu iletiyi yalnız canlı kampüs adreslerine gönderir (oyun deposu: lib/game/campus-bridge.ts).
  readyMessage: {
    source: 'kesirleri-kodluyorum',
    type: 'hazir',
    origins: ['https://kampus.haruntopkara.com', 'https://dijital-kamp-s.vercel.app'],
  },
} as const;

/** Tasarım Atölyesi'ndeki Etkinlik Masası'nda sunulan seçenekler, ekrandaki sırasıyla. */
export const WORKSHOP_ACTIVITIES = [
  FRACTIONS_GAME,
  { id: 'tuz-kristali', name: SALT_CRYSTAL_TEXT.title, description: 'Kristali çevir, şeklini incele.' },
] as const;

export type WorkshopActivityId = (typeof WORKSHOP_ACTIVITIES)[number]['id'];

export const WORKSHOP_TABLE_TEXT = {
  choose: 'Bir etkinlik seç',
  back: 'Etkinlikler',
  leave: 'Masadan Çık',
} as const;
