export const TRAFFIC_OFFICER = {
  title: 'Trafik Polisi',
  goToStreet: 'Yaya geçidine gidiyorsun…',
  loading: 'Trafik Polisi hazırlanıyor…',
  badge: 'Yardımcı Trafik Polisi',
  exit: 'Sınıfa Dön',
  wait: 'Bekle',
  stop: 'Dur',
  cross: 'Yaya',
  lines: { opening: 'Önce ben.', dress: 'Şimdi sen.', finish: 'Aferin!' },
  equipment: [{ id: 'cap', label: 'Polis şapkası' }, { id: 'vest', label: 'Reflektörlü yelek' }],
  street: '/assets/walkable/traffic-street.webp',
  poses: '/assets/walkable/traffic-police-poses.webp',
  backPoses: '/assets/walkable/traffic-police-back-poses.webp',
  timing: {
    opening: 3200, approach: 8000, brake: 2100, cross: 11200, depart: 7500, walk: 5800, finish: 2400,
  },
} as const;

export type TrafficEquipment = (typeof TRAFFIC_OFFICER.equipment)[number]['id'];
