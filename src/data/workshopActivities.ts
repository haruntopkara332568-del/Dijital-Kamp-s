export const WORKSHOP_ACTIVITIES = [
  {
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
  },
] as const;

export type WorkshopActivity = (typeof WORKSHOP_ACTIVITIES)[number];
