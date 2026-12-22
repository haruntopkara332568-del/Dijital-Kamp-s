/** Kampüs Yön Rehberi'nin satırları. `zoneId`, avludaki etkileşim noktasının kimliğidir; seçilince karakter oraya yürür. */
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';

export interface CampusGuidePlace {
  zoneId: string;
  title: string;
  description: string;
  isExit?: boolean;
}

export const CAMPUS_GUIDE_PLACES: readonly CampusGuidePlace[] = [
  {
    zoneId: 'enter-english',
    title: `${CAMPUS_BUILDING_NAMES.english} (Kuzeydoğu — AÇIK):`,
    description: 'Sınıf seçim panosu, akıllı tahta ve kelime eşleştirme.',
  },
  {
    zoneId: 'enter-discovery',
    title: `${CAMPUS_BUILDING_NAMES.discovery} (Kuzeybatı — AÇIK):`,
    description: 'Selçuklu VR sınıfı ve sanal gerçeklik gözlüğü sergi alanı.',
  },
  {
    zoneId: 'enter-journey',
    title: `${CAMPUS_BUILDING_NAMES.observatory} (Batı — AÇIK):`,
    description: 'Gözlemevi sınıfı, dört keşif alanı, Güneş Sistemi ve teleskop.',
  },
  {
    zoneId: 'enter-library',
    title: `${CAMPUS_BUILDING_NAMES.library} (Kuzey — AÇIK):`,
    description: 'Gezi ve Keşif Kulübü (Geziyi Planla, Gezi Yap), Tasarım Atölyesi ve Basın ve Yayın Kulübü.',
  },
  {
    zoneId: 'enter-kiosk',
    title: `${CAMPUS_BUILDING_NAMES.missions} (Doğu — AÇIK):`,
    description: 'Avlu ve harimde 11 duraklı konuşan cami gezisi ve Cami Haritası.',
  },
  {
    zoneId: 'exit-gate',
    title: 'Kampüs Taç Kapısı (Güney — ÇIKIŞ):',
    description: 'Ana giriş kapısına dönerek kampüsten çıkış.',
    isExit: true,
  },
];

export const CAMPUS_GUIDE_INTRO =
  'Gitmek istediğin binayı seç. Karakterin oraya yürüyüp içeri girer. İstersen kendin de yürüyebilirsin.';
