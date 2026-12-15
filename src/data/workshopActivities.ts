export const WORKSHOP_ACTIVITIES = [
  {
    id: 'kesirleri-kodluyorum',
    name: 'Kesirleri Kodluyorum',
    description: 'Kesirleri oyunla öğren.',
    url: 'https://kesirleri-kodluyorum.vercel.app/',
    // Oyun açılınca bu iletiyi yalnız canlı kampüs adresine gönderir (oyun deposu: lib/game/campus-bridge.ts).
    readyMessage: { source: 'kesirleri-kodluyorum', type: 'hazir', origin: 'https://dijital-kamp-s.vercel.app' },
  },
] as const;

export type WorkshopActivity = (typeof WORKSHOP_ACTIVITIES)[number];
