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
} as const;
