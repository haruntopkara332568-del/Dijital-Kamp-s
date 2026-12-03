export const WORKSHOP_ACTIVITIES = [
  {
    id: 'kesirleri-kodluyorum',
    name: 'Kesirleri Kodluyorum',
    description: 'Kesirleri oyunla öğren.',
    url: 'https://kesirleri-kodluyorum.vercel.app/',
  },
] as const;

export type WorkshopActivity = (typeof WORKSHOP_ACTIVITIES)[number];
