export const TRAFFIC_OFFICER = {
  title: 'Trafik Polisi',
  goToStreet: 'Yaya geçidine gidiyorsun…',
  loading: 'Trafik Polisi hazırlanıyor…',
  badge: 'Yardımcı Trafik Polisi',
  exit: 'Sınıfa Dön',
  wait: 'Bekle',
  stop: 'Dur',
  cross: 'Yaya',
  skipDemo: 'Gösterimi atla',
  walkToCrossing: 'Yaya geçidine yürü',
  lines: {
    opening: [
      'Merhaba! Ben trafik polisiyim.',
      'Şimdi sana, yayaların karşıdan karşıya güvenle geçmesine nasıl yardımcı olduğumu göstereceğim.',
      'Sonra sen de yardımcı trafik polisi olarak bu görevi benimle birlikte yapacaksın.',
    ],
    dress: 'Şimdi sen.',
    ready: 'Hazırsın. Yaya geçidine yürü.',
    finish: 'Aferin!',
  },
  voice: {
    opening: '/assets/walkable/traffic-voice/selin-opening.mp3',
    dress: '/assets/walkable/traffic-voice/selin-dress.mp3',
    finish: '/assets/walkable/traffic-voice/selin-finish.mp3',
  },
  openingReadingMs: 9000,
  equipment: [{ id: 'cap', label: 'Polis şapkası' }, { id: 'vest', label: 'Reflektörlü yelek' }],
  street: '/assets/walkable/traffic-street.webp',
  poses: '/assets/walkable/traffic-police-poses.webp',
  backPoses: '/assets/walkable/traffic-police-back-poses.webp',
  timing: {
    approach: 8000, brake: 2100, cross: 11200, depart: 7500, walk: 3600, finish: 2400,
  },
} as const;

export type TrafficEquipment = (typeof TRAFFIC_OFFICER.equipment)[number]['id'];
