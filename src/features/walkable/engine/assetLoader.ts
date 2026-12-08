import { getStudentCharacter, STUDENT_CHARACTERS, type StudentCharacterId } from '@/src/data/studentCharacters';
import { SULTANHANI_TOURIST_NPC } from '@/src/data/sultanhaniNpc';

/**
 * Yürünebilir Kampüs Görsel Varlık Yükleyicisi (Asset Loader & Cache)
 * 2,5B yüksek kaliteli görselleri tarayıcıda önceden yükler ve Canvas 2D render motoruna sunar.
 */

const assetCache: Map<string, HTMLImageElement> = new Map();
const failedAssets: Set<string> = new Set();
const warnedAssets: Set<string> = new Set();

/**
 * Belirtilen URL'deki görseli önbellekten alır veya yeni yükleme başlatır.
 */
export function getLoadedAsset(url: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (failedAssets.has(url)) return null;

  let img = assetCache.get(url);
  if (!img) {
    img = new Image();
    img.onerror = () => {
      if (assetCache.get(url) !== img) return;
      failedAssets.add(url);
      if (!warnedAssets.has(url)) {
        warnedAssets.add(url);
        console.warn(`[assetLoader] Görsel dosyası yüklenemedi: ${url}`);
      }
    };
    img.src = url;
    assetCache.set(url, img);
  }

  // Görsel tamamen yüklendiyse ve geçerli bir boyutu varsa döndür
  return img.complete && img.naturalWidth > 0 ? img : null;
}

/** Wait for the same decoded image the renderer uses, and allow a failed request to be retried. */
export async function loadWalkableImage(url: string): Promise<void> {
  if (typeof window === 'undefined') return;
  if (failedAssets.delete(url)) assetCache.delete(url);
  getLoadedAsset(url);
  const image = assetCache.get(url);
  if (!image) throw new Error(url);
  if (!image.complete) {
    await new Promise<void>((resolve, reject) => {
      const settle = () => {
        image.removeEventListener('load', settle);
        image.removeEventListener('error', settle);
        if (image.naturalWidth > 0) resolve();
        else reject(new Error(url));
      };
      image.addEventListener('load', settle);
      image.addEventListener('error', settle);
    });
  }
  if (!image.naturalWidth) {
    if (assetCache.get(url) === image) failedAssets.add(url);
    throw new Error(url);
  }
  // A loaded image can still be drawn when eager decoding is unavailable or fails.
  await image.decode?.().catch(() => {});
}

/**
 * Varlık URL sabitleri
 */
export const ENGLISH_BUILDING_ASSET_URL = '/assets/walkable/building_english.webp';
export const DISCOVERY_BUILDING_ASSET_URL = '/assets/walkable/building_discovery.webp';
export const LIBRARY_BUILDING_ASSET_URL = '/assets/walkable/building_library.webp';
export const FOUNTAIN_ASSET_URL = '/assets/walkable/plaza_star_fountain.webp';
export const MISSIONS_KIOSK_ASSET_URL = '/assets/walkable/kizil_minare_camii_v2.webp';
export const JOURNEY_PAVILION_ASSET_URL = '/assets/walkable/kampus_yolculugum_gozlem_evi.webp';
export const CYPRESS_TREE_ASSET_URL = '/assets/walkable/tree_cypress.webp';
export const SHADE_TREE_ASSET_URL = '/assets/walkable/tree_shade.webp';
export const STUDENT_CHARACTER_ATLAS_URL = STUDENT_CHARACTERS[0].atlasUrl;
export const CLASSROOM_BACKGROUND_ASSET_URL = '/assets/walkable/classroom_background.webp';
export const CLASSROOM_DESK_ASSET_URL = '/assets/walkable/classroom_desk.webp';
export const CLASSROOM_DESK_MIRRORED_ASSET_URL = '/assets/walkable/classroom_desk_mirrored.webp';
export const CLASSROOM_TEACHER_PODIUM_ASSET_URL = '/assets/walkable/classroom_teacher_podium.webp';
export const CLASSROOM_BOOKSHELF_ASSET_URL = '/assets/walkable/classroom_bookshelf.webp';
export const SMARTBOARD_SCREEN_OFF_ASSET_URL = '/assets/walkable/smartboard_screen_off.png';
export const SMARTBOARD_SCREEN_POWERING_ASSET_URL = '/assets/walkable/smartboard_screen_powering.png';
export const SMARTBOARD_SCREEN_ACTIVE_ASSET_URL = '/assets/walkable/smartboard_screen_active.png';
export const SULTANHANI_CARAVANSERAI_ASSET_URL = '/assets/walkable/sultanhani_caravanserai.jpg';
export const SULTANHANI_INNER_COURTYARD_ASSET_URL = '/assets/walkable/sultanhani_inner_courtyard.webp';
export const SULTANHANI_INNER_WALKABLE_ASSET_URL = '/assets/walkable/sultanhani_inner_courtyard_scene.webp';
export const SULTANHANI_TOURIST_ATLAS_URL = SULTANHANI_TOURIST_NPC.atlasUrl;
export const CAREER_ASTRONAUT_CARD_ASSET_URL = '/assets/walkable/career_astronaut_card.png';
export const MOON_SURFACE_PHOTO_ASSET_URL = '/assets/walkable/moon_surface_photo.webp';
export const ASTRONAUT_REAL_ASSET_URL = '/assets/walkable/astronaut_real.png';
export const MOON_LANDER_CLOSED_ASSET_URL = '/assets/walkable/moon/lunar-lander-closed.webp';
export const MOON_LANDER_HATCH_OPEN_ASSET_URL = '/assets/walkable/moon/lunar-lander-hatch-open.webp';
export const MOON_LANDER_LADDER_EXTENDED_ASSET_URL = '/assets/walkable/moon/lunar-lander-ladder-extended.webp';
export const MOON_ASTRONAUT_IDLE_ASSET_URL = '/assets/walkable/moon/astronaut-idle.webp';
export const MOON_ASTRONAUT_WALK_RIGHT_URLS = [
  '/assets/walkable/moon/astronaut-walk-right-0.webp',
  '/assets/walkable/moon/astronaut-walk-right-1.webp',
  '/assets/walkable/moon/astronaut-walk-right-2.webp',
  '/assets/walkable/moon/astronaut-walk-right-3.webp',
] as const;
export const MOON_ASTRONAUT_WALK_LEFT_URLS = [
  '/assets/walkable/moon/astronaut-walk-left-0.webp',
  '/assets/walkable/moon/astronaut-walk-left-1.webp',
  '/assets/walkable/moon/astronaut-walk-left-2.webp',
  '/assets/walkable/moon/astronaut-walk-left-3.webp',
] as const;
export const TURKEY_FLAG_ASSET_URL = '/assets/walkable/flag_turkey.webp';
export const OBSERVATORY_CLASSROOM_BG_ASSET_URL = '/assets/walkable/observatory_classroom_bg.webp';
export const OBSERVATORY_SOLAR_TABLE_ASSET_URL = '/assets/walkable/observatory_solar_table.webp';
export const AGRICULTURAL_ASSET_URLS = {
  garden: '/assets/walkable/ziraat-bahce.webp',
  engineer: '/assets/walkable/ziraat-muhendisi-atlas.webp',
  meter: '/assets/walkable/nem-olcer.webp',
} as const;
export const SOFTWARE_ENGINEER_BG_ASSET_URL = '/assets/walkable/yazilim/arka-plan.webp';
export const SOFTWARE_ENGINEER_STONE_ASSET_URL = '/assets/walkable/yazilim/tas-doku.webp';
export const SOFTWARE_ENGINEER_BENCH_ASSET_URL = '/assets/walkable/yazilim/bank.webp';
export const SOFTWARE_ENGINEER_ROBOT_BACK_ASSET_URL = '/assets/walkable/yazilim/robot-arka.webp';
export const SOFTWARE_ENGINEER_ROBOT_SIDE_ASSET_URL = '/assets/walkable/yazilim/robot-yan.webp';
export const SOFTWARE_ENGINEER_ROBOT_FRONT_ASSET_URL = '/assets/walkable/yazilim/robot-on.webp';
export const MARINE_CABIN_ASSET_URL = '/assets/walkable/deniz/kabin.webp';
export const MARINE_MENTOR_ASSET_URL = '/assets/walkable/deniz/biyolog.webp';
export const MARINE_MAP_ASSET_URL = '/assets/walkable/deniz/harita.webp';
export const MARINE_PANORAMA_ASSET_URLS = [
  '/assets/walkable/deniz/kayalik.webp',
  '/assets/walkable/deniz/kumluk.webp',
  '/assets/walkable/deniz/cayir.webp',
] as const;
export const MARINE_CREATURE_ASSET_URLS = [
  '/assets/walkable/deniz/canlilar/denizyildizi.webp',
  '/assets/walkable/deniz/canlilar/deniz-kestanesi.webp',
  '/assets/walkable/deniz/canlilar/midye.webp',
  '/assets/walkable/deniz/canlilar/yengec.webp',
  '/assets/walkable/deniz/canlilar/dil-baligi.webp',
  '/assets/walkable/deniz/canlilar/deniz-salyangozu.webp',
  '/assets/walkable/deniz/canlilar/igne-baligi.webp',
  '/assets/walkable/deniz/canlilar/denizati.webp',
  '/assets/walkable/deniz/canlilar/yavru-balik.webp',
] as const;

/** Bilim İnsanı gölge deneyi görselleri */
export const SCIENCE_ASSET_URLS = {
  background: '/assets/walkable/bilim/arka-plan.webp',
  table: '/assets/walkable/bilim/masa-ray.webp',
  lamp: '/assets/walkable/bilim/lamba.webp',
  toy: '/assets/walkable/bilim/kirpi.webp',
} as const;

/**
 * Varlık getter fonksiyonları
 */
export function getEnglishBuildingAsset(): HTMLImageElement | null {
  return getLoadedAsset(ENGLISH_BUILDING_ASSET_URL);
}

export function getDiscoveryBuildingAsset(): HTMLImageElement | null {
  return getLoadedAsset(DISCOVERY_BUILDING_ASSET_URL);
}

export function getLibraryBuildingAsset(): HTMLImageElement | null {
  return getLoadedAsset(LIBRARY_BUILDING_ASSET_URL);
}

export function getFountainAsset(): HTMLImageElement | null {
  return getLoadedAsset(FOUNTAIN_ASSET_URL);
}

export function getMissionsKioskAsset(): HTMLImageElement | null {
  return getLoadedAsset(MISSIONS_KIOSK_ASSET_URL);
}

export function getJourneyPavilionAsset(): HTMLImageElement | null {
  return getLoadedAsset(JOURNEY_PAVILION_ASSET_URL);
}

export function getCypressTreeAsset(): HTMLImageElement | null {
  return getLoadedAsset(CYPRESS_TREE_ASSET_URL);
}

export function getShadeTreeAsset(): HTMLImageElement | null {
  return getLoadedAsset(SHADE_TREE_ASSET_URL);
}

export function getStudentCharacterAtlas(characterId?: StudentCharacterId): HTMLImageElement | null {
  const character = characterId ? getStudentCharacter(characterId) : STUDENT_CHARACTERS[0];
  return character ? getLoadedAsset(character.atlasUrl) : null;
}

export function hasStudentCharacterAtlasFailed(characterId: StudentCharacterId): boolean {
  const character = getStudentCharacter(characterId);
  return !character || failedAssets.has(character.atlasUrl);
}

export function getClassroomBackgroundAsset(): HTMLImageElement | null {
  return getLoadedAsset(CLASSROOM_BACKGROUND_ASSET_URL);
}

export function getClassroomDeskAsset(): HTMLImageElement | null {
  return getLoadedAsset(CLASSROOM_DESK_ASSET_URL);
}

export function getClassroomDeskMirroredAsset(): HTMLImageElement | null {
  return getLoadedAsset(CLASSROOM_DESK_MIRRORED_ASSET_URL);
}

export function getClassroomTeacherPodiumAsset(): HTMLImageElement | null {
  return getLoadedAsset(CLASSROOM_TEACHER_PODIUM_ASSET_URL);
}

export function getClassroomBookshelfAsset(): HTMLImageElement | null {
  return getLoadedAsset(CLASSROOM_BOOKSHELF_ASSET_URL);
}

export function getSmartBoardScreenOffAsset(): HTMLImageElement | null {
  return getLoadedAsset(SMARTBOARD_SCREEN_OFF_ASSET_URL);
}

export function getSmartBoardScreenPoweringAsset(): HTMLImageElement | null {
  return getLoadedAsset(SMARTBOARD_SCREEN_POWERING_ASSET_URL);
}

export function getSmartBoardScreenActiveAsset(): HTMLImageElement | null {
  return getLoadedAsset(SMARTBOARD_SCREEN_ACTIVE_ASSET_URL);
}

export function getSultanhaniCaravanseraiAsset(): HTMLImageElement | null {
  return getLoadedAsset(SULTANHANI_CARAVANSERAI_ASSET_URL);
}

export function getSultanhaniInnerCourtyardAsset(): HTMLImageElement | null {
  return getLoadedAsset(SULTANHANI_INNER_COURTYARD_ASSET_URL);
}

export function getSultanhaniInnerWalkableAsset(): HTMLImageElement | null {
  return getLoadedAsset(SULTANHANI_INNER_WALKABLE_ASSET_URL);
}

export function getSultanhaniTouristAtlas(): HTMLImageElement | null {
  return getLoadedAsset(SULTANHANI_TOURIST_ATLAS_URL);
}

export function getMoonSurfacePhotoAsset(): HTMLImageElement | null {
  return getLoadedAsset(MOON_SURFACE_PHOTO_ASSET_URL);
}

export function getAstronautRealAsset(): HTMLImageElement | null {
  return getLoadedAsset(ASTRONAUT_REAL_ASSET_URL);
}

export function getMoonLanderClosedAsset(): HTMLImageElement | null {
  return getLoadedAsset(MOON_LANDER_CLOSED_ASSET_URL);
}

export function getMoonLanderHatchOpenAsset(): HTMLImageElement | null {
  return getLoadedAsset(MOON_LANDER_HATCH_OPEN_ASSET_URL);
}

export function getMoonLanderLadderExtendedAsset(): HTMLImageElement | null {
  return getLoadedAsset(MOON_LANDER_LADDER_EXTENDED_ASSET_URL);
}

export function getMoonAstronautIdleAsset(): HTMLImageElement | null {
  return getLoadedAsset(MOON_ASTRONAUT_IDLE_ASSET_URL);
}

export function getMoonAstronautWalkRightAsset(frameIndex: number): HTMLImageElement | null {
  const idx = ((frameIndex % MOON_ASTRONAUT_WALK_RIGHT_URLS.length) + MOON_ASTRONAUT_WALK_RIGHT_URLS.length) % MOON_ASTRONAUT_WALK_RIGHT_URLS.length;
  return getLoadedAsset(MOON_ASTRONAUT_WALK_RIGHT_URLS[idx]);
}

export function getMoonAstronautWalkLeftAsset(frameIndex: number): HTMLImageElement | null {
  const idx = ((frameIndex % MOON_ASTRONAUT_WALK_LEFT_URLS.length) + MOON_ASTRONAUT_WALK_LEFT_URLS.length) % MOON_ASTRONAUT_WALK_LEFT_URLS.length;
  return getLoadedAsset(MOON_ASTRONAUT_WALK_LEFT_URLS[idx]);
}

export function getTurkeyFlagAsset(): HTMLImageElement | null {
  return getLoadedAsset(TURKEY_FLAG_ASSET_URL);
}

export function getObservatoryClassroomBgAsset(): HTMLImageElement | null {
  return getLoadedAsset(OBSERVATORY_CLASSROOM_BG_ASSET_URL);
}

export function getObservatorySolarTableAsset(): HTMLImageElement | null {
  return getLoadedAsset(OBSERVATORY_SOLAR_TABLE_ASSET_URL);
}

/**
 * Test veya özel durumlar için önbelleğe doğrudan görsel nesnesi ekleme.
 */
export function setCachedAssetForTesting(url: string, img: HTMLImageElement) {
  failedAssets.delete(url);
  warnedAssets.delete(url);
  assetCache.set(url, img);
}

export function clearCachedAssetForTesting(url: string) {
  assetCache.delete(url);
  failedAssets.delete(url);
  warnedAssets.delete(url);
}

export function triggerAssetLoadErrorForTesting(url: string) {
  const img = assetCache.get(url);
  if (img && typeof img.onerror === 'function') {
    img.onerror(new Event('error'));
    return;
  }
  failedAssets.add(url);
  if (!warnedAssets.has(url)) {
    warnedAssets.add(url);
    console.warn(`[assetLoader] Görsel dosyası yüklenemedi: ${url}`);
  }
}

const courtyardAssets = [
  ENGLISH_BUILDING_ASSET_URL, DISCOVERY_BUILDING_ASSET_URL, LIBRARY_BUILDING_ASSET_URL,
  FOUNTAIN_ASSET_URL, MISSIONS_KIOSK_ASSET_URL, JOURNEY_PAVILION_ASSET_URL,
  CYPRESS_TREE_ASSET_URL, SHADE_TREE_ASSET_URL,
];
const englishClassroomAssets = [
  CLASSROOM_BACKGROUND_ASSET_URL, CLASSROOM_DESK_ASSET_URL, CLASSROOM_DESK_MIRRORED_ASSET_URL,
  CLASSROOM_TEACHER_PODIUM_ASSET_URL, CLASSROOM_BOOKSHELF_ASSET_URL,
  SMARTBOARD_SCREEN_OFF_ASSET_URL, SMARTBOARD_SCREEN_POWERING_ASSET_URL, SMARTBOARD_SCREEN_ACTIVE_ASSET_URL,
];
const observatoryAssets = [OBSERVATORY_CLASSROOM_BG_ASSET_URL, OBSERVATORY_SOLAR_TABLE_ASSET_URL];
const sultanhaniAssets = [SULTANHANI_CARAVANSERAI_ASSET_URL, SULTANHANI_INNER_WALKABLE_ASSET_URL, SULTANHANI_TOURIST_ATLAS_URL];
const moonAssets = [
  MOON_SURFACE_PHOTO_ASSET_URL,
  TURKEY_FLAG_ASSET_URL,
  MOON_LANDER_CLOSED_ASSET_URL,
  MOON_LANDER_HATCH_OPEN_ASSET_URL,
  MOON_LANDER_LADDER_EXTENDED_ASSET_URL,
  MOON_ASTRONAUT_IDLE_ASSET_URL,
  ...MOON_ASTRONAUT_WALK_RIGHT_URLS,
  ...MOON_ASTRONAUT_WALK_LEFT_URLS,
];
const softwareEngineerAssets = [
  SOFTWARE_ENGINEER_BG_ASSET_URL,
  SOFTWARE_ENGINEER_STONE_ASSET_URL,
  SOFTWARE_ENGINEER_BENCH_ASSET_URL,
  SOFTWARE_ENGINEER_ROBOT_BACK_ASSET_URL,
  SOFTWARE_ENGINEER_ROBOT_SIDE_ASSET_URL,
  SOFTWARE_ENGINEER_ROBOT_FRONT_ASSET_URL,
] as const;
const marineBiologistAssets = [
  MARINE_CABIN_ASSET_URL,
  MARINE_MENTOR_ASSET_URL,
  MARINE_MAP_ASSET_URL,
  ...MARINE_PANORAMA_ASSET_URLS,
  ...MARINE_CREATURE_ASSET_URLS,
] as const;

function courtyardAssetsForCharacter(characterId?: StudentCharacterId) {
  const character = characterId ? getStudentCharacter(characterId) : STUDENT_CHARACTERS[0];
  return character ? [...courtyardAssets, character.atlasUrl] : courtyardAssets;
}

export function isWalkableImageReady(url: string): boolean {
  const image = assetCache.get(url);
  return failedAssets.has(url) ||
    (!pendingAssetLoads.has(url) && Boolean(image?.complete && image.naturalWidth > 0));
}

const pendingAssetLoads = new Map<string, Promise<void>>();

export async function preloadWalkableImages(urls: readonly string[]): Promise<void> {
  await Promise.all(urls.map((url) => {
    const pending = pendingAssetLoads.get(url);
    if (pending) return pending;
    if (isWalkableImageReady(url)) return;
    const request = loadWalkableImage(url).catch((error: unknown) => {
      if (warnedAssets.has(url)) return;
      warnedAssets.add(url);
      console.warn(`[assetLoader] Görsel dosyası yüklenemedi: ${url}`, error);
    }).finally(() => {
      pendingAssetLoads.delete(url);
    });
    pendingAssetLoads.set(url, request);
    return request;
  }));
}

export const preloadCourtyardAssets = (characterId?: StudentCharacterId) =>
  preloadWalkableImages(courtyardAssetsForCharacter(characterId));
export const isCourtyardAssetsReady = (characterId?: StudentCharacterId) =>
  courtyardAssetsForCharacter(characterId).every(isWalkableImageReady);
export const preloadEnglishClassroomAssets = () => preloadWalkableImages(englishClassroomAssets);
export const isEnglishClassroomAssetsReady = () => englishClassroomAssets.every(isWalkableImageReady);
export const preloadObservatoryAssets = () => preloadWalkableImages(observatoryAssets);
export const isObservatoryAssetsReady = () => observatoryAssets.every(isWalkableImageReady);
export const preloadSultanhaniAssets = () => preloadWalkableImages(sultanhaniAssets);
export const isSultanhaniAssetsReady = () => sultanhaniAssets.every(isWalkableImageReady);
export const preloadScienceAssets = () => preloadWalkableImages(Object.values(SCIENCE_ASSET_URLS));
export const preloadMoonAssets = () => preloadWalkableImages(moonAssets);
export const isMoonAssetsReady = () => moonAssets.every(isWalkableImageReady);
export const preloadAgriculturalAssets = () => preloadWalkableImages(Object.values(AGRICULTURAL_ASSET_URLS));
export const preloadSoftwareEngineerAssets = () => preloadWalkableImages(softwareEngineerAssets);
export const isSoftwareEngineerAssetsReady = () => softwareEngineerAssets.every(isWalkableImageReady);
export const preloadMarineBiologistAssets = () => preloadWalkableImages(marineBiologistAssets);
export const isMarineBiologistAssetsReady = () => marineBiologistAssets.every(isWalkableImageReady);
export function hasWalkableImageLoaded(url: string): boolean {
  const image = assetCache.get(url);
  return !failedAssets.has(url) && Boolean(image?.complete && image.naturalWidth > 0);
}
