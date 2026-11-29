export const WORKSHOP_ACTIVITIES = [
  {
    id: 'complete-motif',
    name: 'Motifi Tamamla',
    description: 'Sekiz kollu yıldızın eksik parçasını seç.',
    preview: 'motif',
    component: 'motif',
  },
  {
    id: 'build-trip-route',
    name: 'Gezi Rotamı Oluştur',
    description: 'Dört durağı istediğin gezi sırasına koy.',
    preview: 'route',
    component: 'route',
  },
] as const;

export type WorkshopActivity = (typeof WORKSHOP_ACTIVITIES)[number];

export const WORKSHOP_MOTIF_PARTS = [
  { id: 'arch', label: 'Kemer', path: 'M-16 -29 V-54 Q-16 -72 0 -75 Q16 -72 16 -54 V-29 Z' },
  { id: 'point', label: 'Yıldız ucu', path: 'M0 -86 L15 -49 L0 -28 L-15 -49 Z' },
  { id: 'step', label: 'Basamak', path: 'M-18 -30 V-57 H-9 V-75 H9 V-57 H18 V-30 Z' },
] as const;

export const WORKSHOP_MOTIF_FEEDBACK = {
  wrong: 'Bu parça uymadı, tekrar dene.',
  complete: 'Motif tamamlandı.',
} as const;

export const WORKSHOP_ROUTE_STOPS = ['Pınar', 'Narlı Göl', 'Melendiz Çayı', 'Tuz Gölü'] as const;
export type WorkshopRouteStop = (typeof WORKSHOP_ROUTE_STOPS)[number];

export const WORKSHOP_ROUTE_FEEDBACK = {
  schematic: 'Şematik rota',
  complete: 'Rotan hazır.',
} as const;
