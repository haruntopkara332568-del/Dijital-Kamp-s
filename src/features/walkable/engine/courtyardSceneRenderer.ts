/**
 * Yürünebilir Kampüs Avlusu (Courtyard) Görsel Sahne Çizici — Aşama 4 Görsel Dönüşümü.
 * 2,5B Anadolu–Selçuklu mimari kimliğini animasyon filmi estetiği, katmanlı derinlik,
 * zarif ışık-gölge dengesi, su parıltısı ve çevre salınımı ile buluşturur.
 *
 * ÖNEMLİ KURAL:
 * Yürünebilir yollar, bina çarpışma sınırları (AABB) ve kapı koordinatları
 * mevcut motor ve testlerle %100 uyumlu olarak korunmuştur.
 */

import type { InteractionRing, PlayerCharacter, SceneObstacle } from '../types';
import { drawCharacter } from './characterRenderer';
import { drawInteractionRing, isDebugView } from './interactionRings';
import {
  COURTYARD_DOORS, COURTYARD_MOSQUE, COURTYARD_MOSQUE_IMAGE, COURTYARD_POINTS, RING_SIZES, ringActivates,
} from '@/src/data/interactionPoints';
import { COURTYARD_GRASS_PLOTS, type CourtyardLavenderLayer } from './courtyardLavender';
import { CAMPUS_BUILDING_NAMES } from '@/src/data/brandConfig';
import {
  getEnglishBuildingAsset,
  getDiscoveryBuildingAsset,
  getLibraryBuildingAsset,
  getFountainAsset,
  getMissionsKioskAsset,
  getJourneyPavilionAsset,
  getCypressTreeAsset,
  getShadeTreeAsset,
} from './assetLoader';

const PLAZA_RADIUS = 162;
const STONE_PATH_WIDTH = 46;
const COURTYARD_LIBRARY_LABEL = ['Keşif ve', 'Üretim Merkezi'] as const;
const USE_STONE_FLOOR = true;

let stoneFloorTile: HTMLCanvasElement | null | undefined;
const stoneFloorPatterns = new WeakMap<CanvasRenderingContext2D, CanvasPattern | null>();

interface CourtyardPath {
  id: string;
  x: number;
  y: number;
  sign?: {
    lines: readonly string[];
    side: -1 | 1;
    setback: number;
  };
}

const COURTYARD_PATHS: readonly CourtyardPath[] = [
  { id: 'gezi-ve-kesif', x: 300, y: 310, sign: { lines: [CAMPUS_BUILDING_NAMES.discovery], side: -1, setback: 10 } },
  { id: 'kitap-ve-hikaye-dunyasi', x: 700, y: 270, sign: { lines: COURTYARD_LIBRARY_LABEL, side: 1, setback: 0 } },
  { id: 'ingilizce-dunyasi', x: 960, y: 340, sign: { lines: CAMPUS_BUILDING_NAMES.english.split(' '), side: 1, setback: 10 } },
  { id: 'kampus-yolculugum', x: 340, y: 640, sign: { lines: [CAMPUS_BUILDING_NAMES.observatory], side: -1, setback: 16 } },
  // Yolun ucu caminin kapı merkezini hedefler; cami yukarı alınınca birlikte kaydı.
  { id: 'gorev-panosu', x: 980, y: COURTYARD_MOSQUE.y + 80, sign: { lines: CAMPUS_BUILDING_NAMES.missions.split(/ (?=\S+$)/), side: -1, setback: 0 } },
  { id: 'exit-gate', x: 700, y: 860 },
];

// Sağ bank, yukarı alınan caminin cephesinin arkasında kalmasın diye (980, 480) yerine buraya taşındı.
const BENCH_RIGHT = { x: 980, y: 446 } as const;

// Ana giriş yolunun (x = 700) sağında ve solunda simetrik konumlanan gölgeli giriş ağaçları
const COURTYARD_ENTRANCE_TREES = [
  { id: 'tree-6-left', name: 'Sol Giriş Ağacı', x: 475, y: 820, scale: 1.05 },
  { id: 'tree-6-right', name: 'Sağ Giriş Ağacı', x: 925, y: 820, scale: 1.05 },
] as const;

export const COURTYARD_ENTRANCE_TREE_OBSTACLES: readonly SceneObstacle[] =
  COURTYARD_ENTRANCE_TREES.map((tree) => {
    const groundY = Math.round(tree.y + 34 * tree.scale);
    return {
      id: tree.id,
      name: tree.name,
      x: tree.x - 18,
      y: groundY - 14,
      width: 36,
      height: 18,
    };
  });

/** Kampüs avlusunun çarpışma alanları (sahne ve etkileşim halkası testleri aynı listeyi kullanır). */
export const COURTYARD_OBSTACLES: readonly SceneObstacle[] = [
  // İngilizce Öğreniyorum Binası
  { id: 'bldg-english', name: CAMPUS_BUILDING_NAMES.english, x: 860, y: 140, width: 220, height: 180 },
  // Hayalden Gerçeğe Binası
  { id: 'bldg-discovery', name: CAMPUS_BUILDING_NAMES.discovery, x: 180, y: 140, width: 220, height: 180 },
  // Hikâyeden Hayata Binası
  { id: 'bldg-library', name: CAMPUS_BUILDING_NAMES.library, x: 580, y: 100, width: 240, height: 154 },
  { id: 'bldg-library-front-left', name: CAMPUS_BUILDING_NAMES.library, x: 580, y: 254, width: 42, height: 16 },
  { id: 'bldg-library-front-right', name: CAMPUS_BUILDING_NAMES.library, x: 672, y: 254, width: 148, height: 16 },
  // Yerden Göklere gözlem evi
  { id: 'pavilion-journey', name: CAMPUS_BUILDING_NAMES.observatory, x: 220, y: 560, width: 190, height: 140 },
  // Keşif Görevleri Panosu
  { id: 'kiosk-missions', name: CAMPUS_BUILDING_NAMES.missions, x: COURTYARD_MOSQUE.x, y: COURTYARD_MOSQUE.y, width: COURTYARD_MOSQUE.width, height: COURTYARD_MOSQUE.height },
  // Merkez Havuz / Fıskiye
  { id: 'fountain', name: 'Merkez Havuz', x: 670, y: 450, width: 60, height: 60 },
  // Ana giriş yolunun iki yanındaki simetrik giriş ağaçlarının gövde çarpışma alanları
  ...COURTYARD_ENTRANCE_TREE_OBSTACLES,
];

export interface DepthEntity {
  id: string;
  baseY: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

/**
 * Katmanlı Zemin ve Arka Plan Çizimi:
 * Zemin taş dokusu, sur arkası zengin ağaç kuşağı, surlar, yeşil çim parterler,
 * Selçuklu sekiz köşeli yıldız taban mozaiği, yollar ve yönlendirici taş oklar.
 */
export function renderCourtyardLayeredBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lavender?: CourtyardLavenderLayer,
) {
  const isReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const now = isReducedMotion ? 0 : typeof performance !== 'undefined' ? performance.now() : 0;

  // 1. ZEMİN (Katmanlı Sıcak Taş Meydan & Bahçe Dokusu)
  drawCourtyardGround(ctx, width, height);

  // 1b. ARKA PLAN AĞAÇ SİLUETİ (Giriş kapısı portalından görünen zengin ağaç kuşağı)
  drawPerimeterBackdropTrees(ctx, width);

  // 2. ARKA PLAN SINIR DUVARLARI (Selçuklu Taş Kemerli Surlar & Mazgallar)
  drawPerimeterWall(ctx, width);

  // 2b. YEŞİL ÇİM ALANLAR VE PARTERLER (Yürüme yollarının kenarlarında zengin peyzaj)
  drawCourtyardGrassParterres(ctx, width, height);
  lavender?.draw(ctx);

  // 3. MERKEZ SEKİZ KÖŞELİ YILDIZ MEYDANI ZEMİN MOZAİĞİ
  const centerX = width / 2; // 700
  const centerY = height / 2 + 30; // 480
  drawCentralStarPlazaGround(ctx, centerX, centerY);

  // 4. TAŞ DÖŞELİ BAĞLANTI YOLLARI (5 Ana Rota + Dış Kapı Çıkış Yolu)
  drawStonePathways(ctx, centerX, centerY);

  // 4a. KAMPÜS DIŞ KAPI ÇIKIŞ EŞİĞİ VE MASİF AHŞAP KANATLAR
  drawSouthEntrancePortal(ctx, centerX, 860, now);

  // 4b. YÖNLENDİRİCİ ZEMİN MOZAİK OKLARI (İngilizce Dünyasına yönlendiren taş kakmalar)
  drawPathwayGuidanceArrows(ctx);

  // 5. ZEMİN ÇİÇEK TARHLARI (Lavanta ve gül hatmi)
  drawFlowerPatch(ctx, 450, 680);
  drawFlowerPatch(ctx, 880, 680);
  drawFlowerPatch(ctx, 520, 480);
  drawFlowerPatch(ctx, 850, 578); // eski (880, 480) yeri yön levhasına verildi
}

/**
 * Y-Sorting Derinlik Sıralı Varlıklar ve Öğrenci Karakteri Çizimi:
 * Tüm binalar, şadırvan haznesi ve fıskiye jeti, banklar, ağaçlar, yön levhaları ve karakter
 * zemin temas noktasına (baseY) göre sıralanır; arkada kalan önce, önde kalan sonra çizilir.
 */
export function renderCourtyardEntities(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  width: number,
  height: number,
  discoveryDoorOpenProgress: number = 0,
) {
  const isReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const now = isReducedMotion ? 0 : performance.now();

  const centerX = width / 2; // 700
  const centerY = height / 2 + 30; // 480

  const feetY = player.y + 18;

  const entities: DepthEntity[] = [
    // ETKİLEŞİM HALKALARI: zeminin ve binanın üstünde, öğrencinin ve nesnelerin altında
    ...[
      // [halka, üzerine oturduğu binanın derinlik çizgisi]
      [COURTYARD_DOORS.english.ring, 320],
      [COURTYARD_DOORS.discovery.ring, 320],
      [COURTYARD_DOORS.library.ring, 270],
      [COURTYARD_DOORS.observatory.ring, 700],
      [COURTYARD_DOORS.mosque.ring, COURTYARD_MOSQUE.y + COURTYARD_MOSQUE.height],
      [COURTYARD_POINTS.fountain, 490],
      [COURTYARD_POINTS.exitGate, 0],
    ].map(([ring, groundLine], index) => {
      const target = ring as InteractionRing;
      return {
        id: `interaction-ring-${index}`,
        baseY: Math.max(target.y - RING_SIZES[target.size].y, (groundLine as number) + 0.5),
        draw: (c: CanvasRenderingContext2D) =>
          drawInteractionRing(c, target, now, ringActivates(target, player)),
      };
    }),

    // BİNALAR
    {
      id: 'bldg-library',
      baseY: 100 + 170, // 270
      draw: (c) => drawLibraryBuilding(c, 580, 100, 240, 170, now),
    },
    {
      id: 'bldg-discovery',
      baseY: 140 + 180, // 320
      draw: (c) => drawDiscoveryBuilding(c, 180, 140, 220, 180, now, discoveryDoorOpenProgress),
    },
    {
      id: 'bldg-english',
      baseY: 140 + 180, // 320
      draw: (c) => drawEnglishBuilding(c, 860, 140, 220, 180, now),
    },
    {
      id: 'pavilion-journey',
      baseY: 560 + 140, // 700
      draw: (c) => drawJourneyObservatory(c, 220, 560, 190, 140),
    },
    {
      id: 'kiosk-missions',
      baseY: COURTYARD_MOSQUE.y + COURTYARD_MOSQUE.height, // 640
      draw: (c) => drawKizilMinareCamii(c),
    },

    ...getCourtyardPathSigns(centerX, centerY),

    // MERKEZ ŞADIRVAN & FISKİYE (Merkez havuz mermer çanağı ve su jeti)
    {
      id: 'fountain',
      baseY: centerY + 10, // 490
      draw: (c) => drawCentralFountainEntity(c, centerX, centerY, now),
    },

    // BAHÇE BANKLARI
    {
      id: 'bench-left',
      baseY: 480 + 16, // 496
      draw: (c) => drawGardenBench(c, 420, 480),
    },
    {
      id: 'bench-right',
      baseY: BENCH_RIGHT.y + 16, // 462
      draw: (c) => drawGardenBench(c, BENCH_RIGHT.x, BENCH_RIGHT.y),
    },

    // AĞAÇLAR (Geniş gölgeli ağaçlar ve zenginleştirilmiş peyzaj)
    {
      id: 'tree-nw-corner',
      baseY: 260,
      draw: (c) => drawLushTree(c, 80, 230, 0.9, now),
    },
    {
      id: 'tree-ne-corner',
      baseY: 260,
      draw: (c) => drawLushTree(c, 1320, 230, 0.9, now),
    },
    {
      id: 'tree-north-mid',
      baseY: 150,
      draw: (c) => drawLushTree(c, 480, 130, 0.85, now),
    },
    {
      id: 'tree-1',
      baseY: 380 + 34, // 414
      draw: (c) => drawLushTree(c, 120, 380, 1, now),
    },
    {
      id: 'tree-2',
      baseY: 520 + 34, // 554
      draw: (c) => drawLushTree(c, 120, 520, 0.95, now),
    },
    {
      id: 'tree-3',
      baseY: 290 + 34, // 324
      draw: (c) => drawLushTree(c, 500, 290, 0.9, now),
    },
    {
      id: 'tree-4',
      baseY: 380 + 34, // 414
      draw: (c) => drawLushTree(c, 1240, 380, 1, now),
    },
    {
      id: 'tree-5',
      baseY: 540 + 34, // 574
      draw: (c) => drawLushTree(c, 1240, 540, 0.95, now),
    },
    ...COURTYARD_ENTRANCE_TREES.map((tree) => ({
      id: tree.id,
      baseY: Math.round(tree.y + 34 * tree.scale),
      draw: (c: CanvasRenderingContext2D) => drawLushTree(c, tree.x, tree.y, tree.scale, now),
    })),

    // SERVİ AĞAÇLARI (Selçuklu Avlu Konsept Görselindeki Zarif Serviler)
    {
      id: 'cypress-1',
      baseY: 270,
      draw: (c) => drawCypressTree(c, 380, 250, 1, now),
    },
    {
      id: 'cypress-2',
      baseY: 270,
      draw: (c) => drawCypressTree(c, 1040, 250, 1, now),
    },
    {
      id: 'cypress-mid-west',
      baseY: 460,
      draw: (c) => drawCypressTree(c, 240, 440, 0.95, now),
    },
    {
      id: 'cypress-mid-east',
      baseY: 460,
      draw: (c) => drawCypressTree(c, 1160, 440, 0.95, now),
    },
    {
      id: 'cypress-3',
      baseY: 720,
      draw: (c) => drawCypressTree(c, 160, 700, 1.1, now),
    },
    {
      id: 'cypress-4',
      baseY: 720,
      draw: (c) => drawCypressTree(c, 1260, 700, 1.1, now),
    },
    {
      id: 'cypress-gate-left',
      baseY: 790,
      draw: (c) => drawCypressTree(c, 580, 770, 1.05, now),
    },
    {
      id: 'cypress-gate-right',
      baseY: 790,
      draw: (c) => drawCypressTree(c, 820, 770, 1.05, now),
    },

    // ÖĞRENCİ KARAKTERİ (Y-Sorting ile derinlik sırasına dâhil edilir)
    {
      id: 'player-character',
      baseY: feetY, // Ayak temas noktası
      draw: (c) => drawCharacter(c, player, 'idle'),
    },
  ];

  // Derinlik Sıralaması (Y-Sorting): baseY küçük olan (daha kuzeyde/arkada) önce çizilir
  entities.sort((a, b) => a.baseY - b.baseY);

  for (let i = 0; i < entities.length; i++) {
    entities[i].draw(ctx);
  }
}

/**
 * Ön Plan ve Sinematik Çerçeve Çizimi:
 * Üst köşelerden sarkan zengin yaprak saçağı ve yumuşak atmosferik güneş ışığı süzülmesi.
 */
export function renderCourtyardForeground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height?: number,
) {
  void height;
  // 1. Sol Üst Ön Plan Ağaç Dalı ve Yaprak Çerçevesi (Cinematic Foreground Branch)
  drawCanopyBranch(ctx, 0, 0, false);

  // 2. Sağ Üst Ön Plan Ağaç Dalı ve Yaprak Çerçevesi (Aynalanmış)
  drawCanopyBranch(ctx, width, 0, true);

  // 3. Atmosferik Sıcak Gün Işığı Demetleri (Cinematic Sunbeams)
  drawCinematicSunbeams(ctx, width);
}

/**
 * Geriye dönük uyumlu tam sahne çizicisi.
 */
export function renderCourtyardBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  discoveryDoorOpenProgress: number = 0,
) {
  const isReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const now = isReducedMotion ? 0 : performance.now();

  // 1. Zemin ve Arka Plan
  renderCourtyardLayeredBackground(ctx, width, height);

  // 2. Binalar ve Peyzaj (Geleneksel tek katman çağrısı)
  const centerX = width / 2;
  const centerY = height / 2 + 30;

  drawCentralFountainEntity(ctx, centerX, centerY, now);
  drawEnglishBuilding(ctx, 860, 140, 220, 180, now);
  drawDiscoveryBuilding(ctx, 180, 140, 220, 180, now, discoveryDoorOpenProgress);
  drawLibraryBuilding(ctx, 580, 100, 240, 170, now);
  drawJourneyObservatory(ctx, 220, 560, 190, 140);
  drawKizilMinareCamii(ctx);
  for (const sign of getCourtyardPathSigns(centerX, centerY)) {
    sign.draw(ctx);
  }
  drawCourtyardLandscape(ctx, now);

  // 3. Ön Plan
  renderCourtyardForeground(ctx, width, height);
}

function createStoneFloorTile(): HTMLCanvasElement | null {
  const tile = document.createElement('canvas');
  const stoneWidth = 64;
  const rowHeight = 32;
  const columns = 14;
  const rows = 20;
  tile.width = columns * stoneWidth;
  tile.height = rows * rowHeight;

  const paint = tile.getContext('2d');
  if (!paint) return null;

  const colors = ['#e4cba8', '#e8d3b3', '#e2c9a6', '#e6d0ae', '#e1c7a3', '#e7d2b2'];
  let seed = 162;
  const sample = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };

  paint.fillStyle = '#c7ae8c';
  paint.fillRect(0, 0, tile.width, tile.height);

  for (let row = 0; row < rows; row++) {
    const stagger = row % 2 === 0 ? 0 : stoneWidth / 2;
    const y = row * rowHeight;
    let left = stagger;

    for (let column = 0; column < columns; column++) {
      const jitter = column === columns - 1 ? 0 : Math.round(sample() * 18 - 9);
      const right = stagger + (column + 1) * stoneWidth + jitter;
      const width = right - left;
      const color = colors[Math.floor(sample() * colors.length)];
      const grain = Array.from({ length: 4 }, () => ({
        x: 5 + sample() * (width - 12),
        y: 5 + sample() * (rowHeight - 12),
        size: 1 + sample() * 2,
      }));

      // Aynı taş iki kenara bölündüğünde derz ve doku kesintisiz devam eder.
      for (const x of [left, left - tile.width]) {
        if (x + width <= 0 || x >= tile.width) continue;
        paint.fillStyle = color;
        paint.beginPath();
        paint.roundRect(x + 1, y + 1, width - 2, rowHeight - 2, 2);
        paint.fill();
        paint.fillStyle = 'rgba(255, 242, 219, 0.48)';
        paint.fillRect(x + 3, y + 1, width - 6, 1);
        paint.fillStyle = 'rgba(142, 111, 81, 0.13)';
        paint.fillRect(x + 3, y + rowHeight - 3, width - 6, 1);
        for (const fleck of grain) {
          paint.fillRect(x + fleck.x, y + fleck.y, fleck.size, 1);
        }
      }

      left = right;
    }
  }

  return tile;
}

function getStoneFloorPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (typeof document === 'undefined' || typeof ctx.createPattern !== 'function') return null;

  const cached = stoneFloorPatterns.get(ctx);
  if (cached !== undefined) return cached;

  if (stoneFloorTile === undefined) stoneFloorTile = createStoneFloorTile();
  const pattern = stoneFloorTile && ctx.createPattern(stoneFloorTile, 'repeat');
  stoneFloorPatterns.set(ctx, pattern);
  return pattern;
}

/**
 * Zemin: Sıcak taş plaka dokusu ve yumuşak vinyet / ışık süzülmesi.
 */
function drawCourtyardGround(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const stone = USE_STONE_FLOOR ? getStoneFloorPattern(ctx) : null;
  if (stone) {
    ctx.fillStyle = stone;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  // Ana zemin degrade geçişi
  const groundGrad = ctx.createRadialGradient(
    width / 2,
    height / 2 + 30,
    120,
    width / 2,
    height / 2 + 30,
    width * 0.7,
  );
  groundGrad.addColorStop(0, '#f5edd9'); // Merkez aydınlık kumtaşı
  groundGrad.addColorStop(0.6, '#ede2cb'); // Yumuşak geçiş
  groundGrad.addColorStop(1, '#dfd2b5'); // Kenarlara doğru gölgeli taş

  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, 0, width, height);

  // Taş plaka çizgileri (Hafif, göz yormayan geometrik avlu ızgarası)
  ctx.strokeStyle = 'rgba(190, 176, 148, 0.35)';
  ctx.lineWidth = 1;

  for (let x = 40; x < width; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 80; y < height; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

/**
 * Arka Plan Sınır Duvarı: Selçuklu sur kemerleri, mazgal dişleri ve gölgeli derinlik.
 */
function drawPerimeterWall(ctx: CanvasRenderingContext2D, width: number) {
  ctx.save();

  // Sur ana gövdesi
  ctx.fillStyle = '#b7a88b';
  ctx.fillRect(0, 0, width, 58);

  // Sur alt gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.15)';
  ctx.fillRect(0, 58, width, 8);

  // Mazgal kemerleri
  ctx.fillStyle = '#9e8d6e';
  ctx.strokeStyle = '#827153';
  ctx.lineWidth = 1.5;

  for (let x = 0; x < width; x += 44) {
    // Mazgal dişi
    ctx.fillRect(x + 6, 0, 32, 14);

    // Kemer oyuğu
    ctx.beginPath();
    ctx.arc(x + 22, 58, 16, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Kemer içi taş örgü çizgisi
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(x + 22, 58, 12, Math.PI, 0);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Merkez Sekiz Köşeli Selçuklu Yıldız Meydanı Zemin Mozaiği (Arka Plan Zemin Katmanı).
 */
function drawCentralStarPlazaGround(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
) {
  ctx.save();
  ctx.translate(cx, cy);

  // 1. Dış Mermer Halka ve Taş Bordür
  ctx.beginPath();
  ctx.arc(0, 0, 168, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(23, 43, 71, 0.08)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, PLAZA_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = '#faf5e8';
  ctx.fill();
  ctx.strokeStyle = '#cbb898';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Dış bordür geometrik noktaları
  ctx.fillStyle = '#0e768a';
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
    const bx = Math.cos(a) * 153;
    const by = Math.sin(a) * 153;
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Selçuklu Sekiz Köşeli Yıldız Taş Deseni (İki kare 45 derece dönük)
  ctx.fillStyle = '#eae0cb';
  ctx.strokeStyle = '#bda888';
  ctx.lineWidth = 2;

  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.fillRect(-88, -88, 176, 176);
    ctx.strokeRect(-88, -88, 176, 176);
    ctx.restore();
  }

  // Yıldız İç Kademesi (Turkuaz Taş Mozaik)
  ctx.fillStyle = '#e2f0f2';
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.fillRect(-62, -62, 124, 124);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Merkez Mermer Şadırvan ve Fıskiye Varlığı (Y-Sorting ile derinlik sıralı).
 */
function drawCentralFountainEntity(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  now: number,
) {
  const asset = getFountainAsset();
  if (asset) {
    ctx.save();
    // 1. Zemin Temas Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, 120, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Yüksek Kaliteli 2,5B Görsel Varlık (drawImage)
    const renderW = 250;
    const renderH = 179;
    const renderX = cx - renderW / 2;
    const renderY = cy - renderH / 2 - 10;

    ctx.drawImage(asset, renderX, renderY, renderW, renderH);

    // 3. Su Parıltısı ve Kristal Su Jeti Animasyonu
    const wave1 = Math.sin(now / 480) * 2;
    const wave2 = Math.cos(now / 360) * 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 22 + wave1, 0.3, Math.PI * 1.2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - 8, 14 + wave2, Math.PI * 0.8, Math.PI * 1.9);
    ctx.stroke();

    const sprayPulse = Math.sin(now / 300) * 2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 42 + sprayPulse * 0.5, 3.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 46 + sprayPulse, 1.2, 0, Math.PI * 2);
    ctx.arc(cx + 4, cy - 45 - sprayPulse, 1.2, 0, Math.PI * 2);
    ctx.arc(cx, cy - 54, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(cx, cy);

  // 3. Merkez Mermer Şadırvan / Havuz Kaidesi
  // Havuz dış gölgesi
  ctx.beginPath();
  ctx.arc(0, 3, 49, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(23, 43, 71, 0.18)';
  ctx.fill();

  // Havuz mermer haznesi
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  const poolRimGrad = ctx.createLinearGradient(-48, -48, 48, 48);
  poolRimGrad.addColorStop(0, '#ffffff');
  poolRimGrad.addColorStop(1, '#c5b597');
  ctx.fillStyle = poolRimGrad;
  ctx.fill();
  ctx.strokeStyle = '#0e768a';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Havuz İçi Berrak Su (Turkuaz derinlik)
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  const waterGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
  waterGrad.addColorStop(0, '#4fc3d9');
  waterGrad.addColorStop(0.7, '#1b8b9f');
  waterGrad.addColorStop(1, '#0c5c6b');
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Su Parıltısı ve Dalgalanma Animasyonu (Water Shimmer)
  const wave1 = Math.sin(now / 480) * 2;
  const wave2 = Math.cos(now / 360) * 1.5;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 24 + wave1, 0.3, Math.PI * 1.2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 15 + wave2, Math.PI * 0.8, Math.PI * 1.9);
  ctx.stroke();

  // Merkez Fıskiye Mermer Göbeği ve Işıltı
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0e768a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Yükselen Su Jeti ve Parıltı (Konsept görselindeki zarif fıskiye su spreyi)
  ctx.save();
  const sprayPulse = Math.sin(now / 300) * 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, -14 + sprayPulse * 0.5, 3.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Kristal su damlaları
  ctx.fillStyle = '#e0f2fe';
  ctx.beginPath();
  ctx.arc(-4, -18 + sprayPulse, 1.2, 0, Math.PI * 2);
  ctx.arc(4, -17 - sprayPulse, 1.2, 0, Math.PI * 2);
  ctx.arc(0, -26, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Geriye dönük uyumluluk için birleşik meydan çizimi.
 */
export function drawCentralStarPlaza(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  now: number,
) {
  drawCentralStarPlazaGround(ctx, cx, cy);
  drawCentralFountainEntity(ctx, cx, cy, now);
}

/**
 * Ana Yürüyüş Yolları: Dokulu kesme taş döşeme, kumtaşı bordürler ve güney dış kapı rotası.
 */
function drawStonePathways(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.lineCap = 'round';

  // 1. Yol Alt Tabanı (Gölge & Kenar Bordürü)
  ctx.strokeStyle = '#c7b494';
  ctx.lineWidth = STONE_PATH_WIDTH;
  for (const p of COURTYARD_PATHS) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  // 2. Yol Üst Taş Kaplaması (Sıcak Kumtaşı)
  ctx.strokeStyle = '#fbf2df';
  ctx.lineWidth = 38;
  for (const p of COURTYARD_PATHS) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  // 3. Yol Yan Bordür Çizgileri
  ctx.strokeStyle = '#bca888';
  ctx.lineWidth = 2;
  for (const p of COURTYARD_PATHS) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Kampüs Güney Giriş / Çıkış Kapısı Eşiği (700, 860).
 * Avludan dış kapıya dönüşü görsel ve işlevsel kılan Selçuklu taş kemer eşiği.
 */
function drawSouthEntrancePortal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  now: number,
) {
  ctx.save();

  // 1. Zemin Temas ve Eşik Gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.3)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 110, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Mermer Taş Eşik (Selçuklu Kesme Taş Kaide)
  ctx.fillStyle = '#ede3cf';
  ctx.strokeStyle = '#bda888';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(cx - 90, cy - 8, 180, 28, 6);
  } else {
    ctx.rect(cx - 90, cy - 8, 180, 28);
  }
  ctx.fill();
  ctx.stroke();

  // Turkuaz Çini Kakma Eşik Şeridi
  ctx.fillStyle = '#0e768a';
  ctx.fillRect(cx - 75, cy - 2, 150, 6);

  // 3. Masif Ahşap Selçuklu Kapı Kanatları (İki yana açık kanatlar)
  // Sol Kapı Kanadı
  ctx.save();
  ctx.translate(cx - 85, cy - 10);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#4a3319';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(0, -60, 24, 66, [4, 0, 0, 4]);
  } else {
    ctx.rect(0, -60, 24, 66);
  }
  ctx.fill();
  ctx.strokeStyle = '#d8972b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Pirinç kabara çivileri
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(12, -45, 2, 0, Math.PI * 2);
  ctx.arc(12, -25, 2, 0, Math.PI * 2);
  ctx.arc(12, -5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Sağ Kapı Kanadı
  ctx.save();
  ctx.translate(cx + 61, cy - 10);
  ctx.rotate(0.15);
  ctx.fillStyle = '#4a3319';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(0, -60, 24, 66, [0, 4, 4, 0]);
  } else {
    ctx.rect(0, -60, 24, 66);
  }
  ctx.fill();
  ctx.strokeStyle = '#d8972b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Pirinç çiviler
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(12, -45, 2, 0, Math.PI * 2);
  ctx.arc(12, -25, 2, 0, Math.PI * 2);
  ctx.arc(12, -5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Eşik Etkileşim Işıltısı (Öğrenci yaklaşırken parıldayan dış kapı aurası)
  const pulse = Math.sin(now / 300) * 0.3 + 0.7;
  ctx.strokeStyle = `rgba(216, 151, 43, ${pulse})`;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, 75, 18, 0, 0, Math.PI * 2);
  if (isDebugView()) ctx.stroke();
  ctx.setLineDash([]);

  // 5. Tabelacık / Rozet: KAMPÜSTEN ÇIK
  ctx.fillStyle = '#172b47';
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(cx - 55, cy - 32, 110, 20, 4);
  } else {
    ctx.rect(cx - 55, cy - 32, 110, 20);
  }
  ctx.fill();
  ctx.strokeStyle = '#d8972b';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⇩ KAMPÜSTEN ÇIK', cx, cy - 22);

  // Yan Fenerler (Selçuklu Kandilleri)
  drawLantern(ctx, cx - 88, cy - 28, now);
  drawLantern(ctx, cx + 88, cy - 28, now);

  ctx.restore();
}

/**
 * Giriş kapısı portalından görünen ağaç kuşağını sur arkasına uzatan zengin ağaç atmosferi.
 */
function drawPerimeterBackdropTrees(ctx: CanvasRenderingContext2D, width: number) {
  ctx.save();
  // Gökyüzü / horizon hafif degrade
  const horizonGrad = ctx.createLinearGradient(0, 0, 0, 70);
  horizonGrad.addColorStop(0, '#7dd3fc');
  horizonGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = horizonGrad;
  ctx.fillRect(0, 0, width, 55);

  // Yoğun servi ve çam tepe taçları
  const treeTops = [
    { x: 30, r: 28, color: '#14532d' },
    { x: 75, r: 24, color: '#166534' },
    { x: 120, r: 32, color: '#15803d' },
    { x: 170, r: 26, color: '#14532d' },
    { x: 230, r: 30, color: '#166534' },
    { x: 340, r: 25, color: '#15803d' },
    { x: 420, r: 28, color: '#166534' },
    { x: 510, r: 34, color: '#14532d' },
    { x: 800, r: 30, color: '#166534' },
    { x: 880, r: 26, color: '#15803d' },
    { x: 1010, r: 32, color: '#14532d' },
    { x: 1100, r: 28, color: '#166534' },
    { x: 1180, r: 34, color: '#15803d' },
    { x: 1260, r: 26, color: '#166534' },
    { x: 1330, r: 30, color: '#14532d' },
    { x: 1380, r: 28, color: '#15803d' },
  ];

  for (const t of treeTops) {
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.arc(t.x, 38, t.r, 0, Math.PI * 2);
    ctx.fill();

    // Üst aydınlık yaprak vurgusu
    ctx.fillStyle = 'rgba(187, 247, 208, 0.35)';
    ctx.beginPath();
    ctx.arc(t.x - 4, 38 - t.r * 0.4, t.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sivri servi tepeleri
  const cypresses = [50, 150, 260, 460, 840, 1060, 1220, 1350];
  for (const cx of cypresses) {
    ctx.fillStyle = '#0f3822';
    ctx.beginPath();
    ctx.moveTo(cx, 8);
    ctx.lineTo(cx + 8, 48);
    ctx.lineTo(cx - 8, 48);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Yürüme yollarının kenarlarında zengin yeşil çim alanlar ve parterler (Section 12).
 */
function drawCourtyardGrassParterres(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  void width;
  void height;
  ctx.save();

  for (const p of Object.values(COURTYARD_GRASS_PLOTS)) {
    // A. Zemin Çöküntü Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.12)';
    ctx.beginPath();
    ctx.roundRect(p.x + 3, p.y + 4, p.w, p.h, p.r);
    ctx.fill();

    // B. Taş Bordür Çerçevesi (Kumtaşı taş oyma kenarlık)
    ctx.fillStyle = '#ccb997';
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, p.r);
    ctx.fill();

    // C. Yeşil Çim Dolgusu (Çok katmanlı bahçe çimi)
    const grassGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    grassGrad.addColorStop(0, '#568b36'); // Güneş alan aydınlık taze çim
    grassGrad.addColorStop(0.6, '#3e6a24'); // Doğal adaçayı/zeytin yeşili
    grassGrad.addColorStop(1, '#2c4d19'); // Gölgede kalan koyu çim dip tonu

    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.roundRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8, Math.max(2, p.r - 4));
    ctx.fill();

    // D. Çim Doku Detayları ve Açık Ton Vurgusu
    ctx.strokeStyle = 'rgba(167, 243, 208, 0.22)';
    ctx.lineWidth = 1;
    for (let gx = p.x + 16; gx < p.x + p.w - 16; gx += 28) {
      for (let gy = p.y + 14; gy < p.y + p.h - 14; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 2, gy - 5);
        ctx.moveTo(gx + 4, gy);
        ctx.lineTo(gx + 6, gy - 6);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}

/**
 * Yollarda Yönlendirici Taş / Zemin Desenleri ve Oklar (Section 10).
 * Merkez Selçuklu yıldız meydanından aktif olan İngilizce Dünyasına uzanan kakma oklar.
 */
function drawPathwayGuidanceArrows(ctx: CanvasRenderingContext2D) {
  ctx.save();

  // Merkez meydan (700, 480) ile İngilizce Dünyası (960, 340) ve Güney Dış Kapı (700, 860) arasındaki yol oku noktaları
  const arrowPoints = [
    { x: 775, y: 440, angle: -0.49 },
    { x: 840, y: 405, angle: -0.49 },
    { x: 905, y: 370, angle: -0.49 },
    { x: 700, y: 660, angle: Math.PI / 2 },
    { x: 700, y: 770, angle: Math.PI / 2 },
  ];

  for (const pt of arrowPoints) {
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);

    // 1. Taş Oyuğu Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.25)';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-8, -10);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-8, 10);
    ctx.closePath();
    ctx.fill();

    // 2. Turkuaz Çini Kakma Ok
    ctx.fillStyle = '#0e768a';
    ctx.strokeStyle = '#d8972b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-10, -9);
    ctx.lineTo(-6, 0);
    ctx.lineTo(-10, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Ortada Selçuklu Yıldız Kakması
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

/** Bina yüzeyine hizalanmış sade, oyma taş kitabesi. */
function drawDirectWallInscription(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  startY: number,
  lines: readonly string[],
  fontSize: number,
  maxWidth: number,
) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${fontSize}px Georgia, "Times New Roman", serif`;

  lines.forEach((line, index) => {
    const lineY = startY + index * (fontSize + 0.5);
    ctx.fillStyle = 'rgba(255, 233, 193, 0.78)';
    ctx.fillText(line, centerX, lineY + 0.65, maxWidth);
    ctx.fillStyle = '#2c1a10';
    ctx.fillText(line, centerX, lineY, maxWidth);
  });

  ctx.restore();
}

/** Taş bandında harflerin ve Türkçe işaretlerin gerçek yüksekliğine göre iki satırı sığdırır. */
function drawLibraryWallInscription(
  ctx: CanvasRenderingContext2D,
  bandWidth: number,
  bandHeight: number,
) {
  const outlineWidth = 1;
  const lineGap = 0.55;
  const textWidth = bandWidth - 1.4;

  ctx.save();
  ctx.beginPath();
  ctx.rect(-bandWidth / 2, -bandHeight / 2, bandWidth, bandHeight);
  ctx.clip();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 12px Georgia, "Times New Roman", serif';
  ctx.lineWidth = outlineWidth;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffe5b9';
  ctx.fillStyle = '#211208';

  const rows = COURTYARD_LIBRARY_LABEL.map((line) => {
    const { actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = ctx.measureText(line);
    return { line, ascent, descent: Math.max(0, descent) };
  });
  const inkHeight = rows.reduce((height, row) => height + row.ascent + row.descent, 0) + lineGap;
  ctx.scale(1, Math.min(1, (bandHeight - 0.35) / (inkHeight + outlineWidth)));

  let top = -inkHeight / 2;
  for (const { line, ascent, descent } of rows) {
    const baseline = top + ascent;
    ctx.strokeText(line, 0, baseline, textWidth);
    ctx.fillText(line, 0, baseline, textWidth);
    top = baseline + descent + lineGap;
  }

  ctx.restore();
}

/** Eski harflerin yerindeki taş tonunu, mevcut kitabe bandının içinde sürdürür. */
function restoreInscriptionStone(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  stoneColors: readonly [string, string, string],
) {
  const stone = ctx.createLinearGradient(-width / 2, 0, width / 2, 0);
  stone.addColorStop(0, stoneColors[0]);
  stone.addColorStop(0.5, stoneColors[1]);
  stone.addColorStop(1, stoneColors[2]);
  ctx.fillStyle = stone;
  ctx.fillRect(-width / 2, -height / 2, width, height);
}


function getCourtyardPathSigns(centerX: number, centerY: number): DepthEntity[] {
  const signs: DepthEntity[] = [];
  for (const path of COURTYARD_PATHS) {
    const sign = path.sign;
    if (!sign) continue;

    const dx = path.x - centerX;
    const dy = path.y - centerY;
    const length = Math.hypot(dx, dy);
    const unitX = dx / length;
    const unitY = dy / length;
    const distance = PLAZA_RADIUS + sign.setback;
    // Taban genişliğinin yarısı ve üç birim pay, kaideyi taş bordürün dışında tutar.
    const offset = sign.side * (STONE_PATH_WIDTH / 2 + 13 + 3);
    const x = centerX + unitX * distance - unitY * offset;
    const y = centerY + unitY * distance + unitX * offset;
    const angle = Math.atan2(dy, dx);
    signs.push({
      id: `path-sign-${path.id}`,
      baseY: y,
      draw: (ctx) => drawCourtyardPathSign(ctx, x, y, angle, sign.lines),
    });
  }
  return signs;
}

function drawCourtyardPathSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pathAngle: number,
  lines: readonly string[],
) {
  const fontSize = 13;
  const halfWidth = STONE_PATH_WIDTH * 1.33;
  const boardHeight = fontSize * 2 + 8;
  const boardTop = -boardHeight - 15;

  ctx.save();
  ctx.translate(x, y);

  const shadow = ctx.createRadialGradient(5, 2, 1, 5, 2, 25);
  shadow.addColorStop(0, 'rgba(56, 38, 24, 0.28)');
  shadow.addColorStop(1, 'rgba(56, 38, 24, 0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(5, 2, 25, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kumtaşı taşıyıcı, taban ve sağ yan yüzün gölgesi.
  ctx.fillStyle = '#967a59';
  ctx.beginPath();
  ctx.roundRect(-13, -9, 26, 10, 3);
  ctx.fill();
  ctx.fillStyle = '#e8d1a9';
  ctx.beginPath();
  ctx.roundRect(-13, -9, 26, 6, 2);
  ctx.fill();
  ctx.fillStyle = '#af906a';
  ctx.fillRect(-5, boardTop + 8, 12, -boardTop - 15);
  ctx.fillStyle = '#ecdbb9';
  ctx.fillRect(-5, boardTop + 8, 8, -boardTop - 15);

  ctx.translate(0, boardTop);
  const boardTilt = -0.045;
  ctx.rotate(boardTilt);
  ctx.fillStyle = '#482f20';
  ctx.beginPath();
  ctx.roundRect(-halfWidth + 3, 2, halfWidth * 2, boardHeight + 1, 4);
  ctx.fill();

  const walnut = ctx.createLinearGradient(0, 0, 0, boardHeight);
  walnut.addColorStop(0, '#8d6241');
  walnut.addColorStop(1, '#5c3926');
  ctx.fillStyle = walnut;
  ctx.strokeStyle = '#5a3926';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(-halfWidth, 0, halfWidth * 2, boardHeight, 4);
  ctx.fill();
  ctx.stroke();

  // Açık ahşap kakma ve ince geometrik kenar çizgisi.
  ctx.fillStyle = '#efdbb6';
  ctx.strokeStyle = '#ad7c4e';
  ctx.beginPath();
  ctx.roundRect(-halfWidth + 4, 4, halfWidth * 2 - 8, boardHeight - 8, 2);
  ctx.fill();
  ctx.stroke();

  const arrowSide = Math.cos(pathAngle) < -0.1 ? -1 : 1;
  const arrowX = arrowSide * (halfWidth - 16);
  ctx.fillStyle = '#cfa97a';
  ctx.beginPath();
  ctx.moveTo(arrowX, boardHeight / 2 - 10);
  ctx.lineTo(arrowX + 10, boardHeight / 2);
  ctx.lineTo(arrowX, boardHeight / 2 + 10);
  ctx.lineTo(arrowX - 10, boardHeight / 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#322116';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${fontSize}px Georgia, "Times New Roman", serif`;
  const lineHeight = fontSize + 0.5;
  lines.forEach((line, index) => {
    ctx.fillText(
      line,
      arrowSide * -10,
      boardHeight / 2 + (index - (lines.length - 1) / 2) * lineHeight,
      halfWidth * 2 - 36,
    );
  });

  // Pusula oku, gerçek yolun doğrultusunu korur.
  ctx.translate(arrowX, boardHeight / 2);
  ctx.rotate(pathAngle - boardTilt);
  ctx.strokeStyle = '#3d281b';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(6, 0);
  ctx.moveTo(2, -4);
  ctx.lineTo(6, 0);
  ctx.lineTo(2, 4);
  ctx.stroke();
  ctx.restore();
}

/**
 * A. İngilizce Dünyası Binası (860, 140, 220, 180)
 * 3D animasyon filmi estetiğinde bağımsız görsel varlık (building_english.webp) ve drawImage ile çizilir.
 * Varlık yüklenene kadar veya test ortamlarında geriye dönük vektörel çizim yedeği devreye girer.
 */
function drawEnglishBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  now: number,
) {
  const asset = getEnglishBuildingAsset();

  if (asset) {
    ctx.save();

    // 1. Zemin Derinlik ve Temas Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 8, w / 2 + 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Yüksek Kaliteli 2,5B Görsel Varlık (drawImage)
    // Boyutlandırma ve hizalama: Zemin basamağı y + h (320px) ile hizalanır, kubbe yukarı uzanır.
    const renderW = 268;
    const renderH = 292;
    const renderX = x + (w - renderW) / 2; // 836 (Merkez: 970)
    const renderY = y + h - renderH + 12; // 40

    ctx.drawImage(asset, renderX, renderY, renderW, renderH);
    ctx.save();
    ctx.translate(renderX + renderW * (555 / 858), renderY + renderH * (317 / 934));
    ctx.rotate(-0.147);
    restoreInscriptionStone(ctx, 59, 7.5, ['#eac687', '#e9c68f', '#e8c997']);
    ctx.scale(1, 0.8);
    drawDirectWallInscription(ctx, 0, -0.7, [CAMPUS_BUILDING_NAMES.english], 11.5, 96);
    ctx.restore();

    // 3. Etkileşimli Taç Kapı Işıltısı (Öğrenci yaklaşınca belirginleşen davetkâr portal aurası)
    const portalCenterX = x + w / 2; // 970
    const doorBottomY = y + h - 18; // 302
    const pulse = Math.sin(now / 320) * 0.35 + 0.65;

    ctx.save();
    ctx.strokeStyle = `rgba(36, 154, 176, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.roundRect(portalCenterX - 28, doorBottomY - 70, 56, 70, [18, 18, 0, 0]);
    if (isDebugView()) ctx.stroke();
    ctx.restore();

    // 4. Asılı Selçuklu Kandilinin Sıcak Işık Halesi
    const lanternGlow = Math.sin(now / 280) * 0.15 + 0.85;
    ctx.fillStyle = `rgba(254, 240, 138, ${0.35 * lanternGlow})`;
    ctx.beginPath();
    ctx.arc(portalCenterX, doorBottomY - 50, 24, 0, Math.PI * 2);
    ctx.fill();

    // 5. Giriş Basamağı Mermer Vurgusu
    ctx.fillStyle = 'rgba(36, 154, 176, 0.35)';
    ctx.beginPath();
    ctx.roundRect(portalCenterX - 45, y + h - 2, 90, 6, 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  ctx.save();

  // 1. Zemin Derinlik Gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 12, y + h + 10, w / 2 + 18, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Ana Taş Gövde (Kesme taş bloklar)
  ctx.fillStyle = '#f6f0e3';
  ctx.strokeStyle = '#ccb997';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y + 42, w, h - 42, 8);
  ctx.fill();
  ctx.stroke();

  // Cephe taş derz çizgileri
  ctx.strokeStyle = 'rgba(204, 185, 151, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 80);
  ctx.lineTo(x + w, y + 80);
  ctx.moveTo(x, y + 120);
  ctx.lineTo(x + w, y + 120);
  ctx.stroke();

  // 3. Selçuklu Turkuaz Çini Saçak ve Bordür
  ctx.fillStyle = '#0e768a';
  ctx.beginPath();
  ctx.roundRect(x - 8, y + 32, w + 16, 20, 5);
  ctx.fill();

  // Çini üzerine altın sarısı geometrik friz
  ctx.strokeStyle = '#d8972b';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, y + 34, w + 12, 16);

  // 4. Taç Kümbet / Kubbe (Turkuaz kabartmalı dilimli kubbe)
  ctx.fillStyle = '#0a5969';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 32, 46, Math.PI, 0);
  ctx.fill();

  ctx.fillStyle = '#1791a8';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 4, y + 32, 42, Math.PI, 0);
  ctx.fill();

  // Kubbe alemi (Hilal ve yıldız tepeliği)
  ctx.fillStyle = '#d8972b';
  ctx.fillRect(x + w / 2 - 2, y - 24, 4, 12);
  ctx.beginPath();
  ctx.arc(x + w / 2, y - 26, 5, 0, Math.PI * 2);
  ctx.fill();

  // 5. Selçuklu Mukarnaslı Anıtsal Taç Kapı (Portal)
  const portalW = 74;
  const portalH = 92;
  const portalX = x + (w - portalW) / 2;
  const portalY = y + h - portalH;

  // Taç kapı dış çerçeve bloğu
  ctx.fillStyle = '#eae0cb';
  ctx.beginPath();
  ctx.roundRect(portalX - 10, portalY - 18, portalW + 20, portalH + 18, 6);
  ctx.fill();
  ctx.strokeStyle = '#bfa888';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Sivri Kemer (Mukarnas kemer formu)
  ctx.fillStyle = '#0e768a';
  ctx.beginPath();
  ctx.moveTo(portalX, portalY + 28);
  ctx.quadraticCurveTo(portalX + portalW / 2, portalY - 12, portalX + portalW, portalY + 28);
  ctx.lineTo(portalX + portalW, portalY + portalH);
  ctx.lineTo(portalX, portalY + portalH);
  ctx.closePath();
  ctx.fill();

  // Kapı İçi Giriş Boşluğu (Karanlık derinlik)
  ctx.fillStyle = '#0f1d30';
  ctx.beginPath();
  ctx.roundRect(portalX + 6, portalY + 12, portalW - 12, portalH - 12, [18, 18, 0, 0]);
  ctx.fill();

  // Ahşap Selçuklu kapı kanatları
  ctx.fillStyle = '#5c4532';
  ctx.fillRect(portalX + 9, portalY + 28, portalW / 2 - 10, portalH - 28);
  ctx.fillRect(portalX + portalW / 2 + 1, portalY + 28, portalW / 2 - 10, portalH - 28);

  // Kapı tokmakları
  ctx.fillStyle = '#d8972b';
  ctx.beginPath();
  ctx.arc(portalX + portalW / 2 - 5, portalY + 54, 2.8, 0, Math.PI * 2);
  ctx.arc(portalX + portalW / 2 + 5, portalY + 54, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // 6. Etkileşimli Kapı Işıltısı (Pulsing Entry Aura)
  const pulse = Math.sin(now / 320) * 0.35 + 0.65;
  ctx.save();
  ctx.strokeStyle = `rgba(36, 154, 176, ${pulse})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.roundRect(portalX + 4, portalY + 10, portalW - 8, portalH - 10, [18, 18, 0, 0]);
  if (isDebugView()) ctx.stroke();
  ctx.restore();

  // Giriş Mermer Basamağı ve Paspassı
  ctx.fillStyle = '#249ab0';
  ctx.beginPath();
  ctx.roundRect(portalX - 4, portalY + portalH - 4, portalW + 8, 8, 3);
  ctx.fill();

  // Giriş Yan Fenerleri (Selçuklu Kandilleri)
  drawLantern(ctx, portalX - 6, portalY + 22, now);
  drawLantern(ctx, portalX + portalW + 6, portalY + 22, now);

  drawDirectWallInscription(ctx, x + w / 2, portalY - 9, [CAMPUS_BUILDING_NAMES.english], 11.5, portalW + 14);

  ctx.restore();
}

export const DISCOVERY_DOOR_PORTAL = {
  /** building_discovery.webp (930x761) içindeki gerçek ahşap kapı açıklığı piksel sınırları */
  sourceWidth: 930,
  sourceHeight: 761,
  doorLeftPx: 545,
  doorRightPx: 621,
  doorCenterX: 583,
  doorArchApexYPx: 528,
  doorShoulderYPx: 562,
  doorBottomYPx: 686,
  /** Avludaki render konumu (bina kutusu x=180, y=140, w=220, h=180 -> renderX=148, renderY=100, renderW=284, renderH=232) */
  worldCenterX: 148 + 284 * (583 / 930),
  worldThresholdY: 100 + 232 * (686 / 761),
} as const;

function drawDiscoveryDoorOpeningOverlay(
  ctx: CanvasRenderingContext2D,
  renderX: number,
  renderY: number,
  renderW: number,
  renderH: number,
  openProgress: number,
) {
  const clamped = Math.max(0, Math.min(1, openProgress));
  if (clamped <= 0.001) return;

  // Ease-out cubic eğrisiyle doğal menteşe dönüşü
  const eased = 1 - Math.pow(1 - clamped, 3);

  const leftX = renderX + renderW * (DISCOVERY_DOOR_PORTAL.doorLeftPx / DISCOVERY_DOOR_PORTAL.sourceWidth);
  const rightX = renderX + renderW * (DISCOVERY_DOOR_PORTAL.doorRightPx / DISCOVERY_DOOR_PORTAL.sourceWidth);
  const centerX = renderX + renderW * (DISCOVERY_DOOR_PORTAL.doorCenterX / DISCOVERY_DOOR_PORTAL.sourceWidth);
  const apexY = renderY + renderH * (DISCOVERY_DOOR_PORTAL.doorArchApexYPx / DISCOVERY_DOOR_PORTAL.sourceHeight);
  const shoulderY = renderY + renderH * (DISCOVERY_DOOR_PORTAL.doorShoulderYPx / DISCOVERY_DOOR_PORTAL.sourceHeight);
  const bottomY = renderY + renderH * (DISCOVERY_DOOR_PORTAL.doorBottomYPx / DISCOVERY_DOOR_PORTAL.sourceHeight);
  const totalW = rightX - leftX;
  const halfW = totalW / 2;
  const doorH = bottomY - apexY;

  const buildArchClipPath = () => {
    ctx.beginPath();
    ctx.moveTo(leftX, bottomY);
    ctx.lineTo(leftX, shoulderY);
    ctx.quadraticCurveTo(leftX + halfW * 0.25, apexY + 4, centerX, apexY);
    ctx.quadraticCurveTo(rightX - halfW * 0.25, apexY + 4, rightX, shoulderY);
    ctx.lineTo(rightX, bottomY);
    ctx.closePath();
  };

  ctx.save();
  buildArchClipPath();
  ctx.clip();

  // 1. Açılan kapının ardındaki aydınlık Selçuklu sınıfı iç mekân derinliği ve sıcak ışık
  const interiorGrad = ctx.createLinearGradient(centerX, apexY, centerX, bottomY);
  interiorGrad.addColorStop(0, '#2a1c11');
  interiorGrad.addColorStop(0.38, '#5a3d24');
  interiorGrad.addColorStop(0.82, '#c89b5e');
  interiorGrad.addColorStop(1, '#ebd3a7');
  ctx.fillStyle = interiorGrad;
  ctx.fillRect(leftX - 2, apexY - 2, totalW + 4, doorH + 4);

  // İçeriden süzülen davetkâr sıcak sınıf ışığı halesi
  const glowGrad = ctx.createRadialGradient(
    centerX,
    bottomY - doorH * 0.36,
    2,
    centerX,
    bottomY - doorH * 0.36,
    totalW * 0.95,
  );
  glowGrad.addColorStop(0, `rgba(255, 241, 196, ${0.88 * eased})`);
  glowGrad.addColorStop(0.55, `rgba(216, 151, 43, ${0.45 * eased})`);
  glowGrad.addColorStop(1, 'rgba(42, 28, 17, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(leftX - 2, apexY - 2, totalW + 4, doorH + 4);

  // İç mekân taş eşik ve parke perspektif çizgisi
  ctx.fillStyle = '#d8c39e';
  ctx.fillRect(leftX, bottomY - 3.5, totalW, 3.5);

  // 2. Menteşelerinden içeriye/yana doğru perspektifle açılan çift kanatlı kündekâri ahşap kapı
  // Kanat genişliği açıldıkça daralır (minimum %18 kalınlıkta yan perspektif görünümü kalır)
  const leafWidthFactor = Math.max(0.16, 1 - eased * 0.84);
  const currentLeafW = halfW * leafWidthFactor;
  const depthSkewY = eased * 4.2;

  const drawSwingingLeaf = (side: 'left' | 'right') => {
    const isLeft = side === 'left';
    const hingeX = isLeft ? leftX : rightX;
    const freeX = isLeft ? leftX + currentLeafW : rightX - currentLeafW;
    const minX = Math.min(hingeX, freeX);
    const wLeaf = Math.abs(freeX - hingeX);

    ctx.save();
    // Kanat gövdesi (perspektif yamuk)
    ctx.beginPath();
    ctx.moveTo(hingeX, apexY);
    ctx.lineTo(freeX, apexY + depthSkewY);
    ctx.lineTo(freeX, bottomY - depthSkewY * 0.85);
    ctx.lineTo(hingeX, bottomY);
    ctx.closePath();

    const woodGrad = ctx.createLinearGradient(minX, apexY, minX + wLeaf, apexY);
    if (isLeft) {
      woodGrad.addColorStop(0, '#3e2311');
      woodGrad.addColorStop(0.65, '#683c1e');
      woodGrad.addColorStop(1, '#2c170a');
    } else {
      woodGrad.addColorStop(0, '#2c170a');
      woodGrad.addColorStop(0.35, '#5b3318');
      woodGrad.addColorStop(1, '#381f0e');
    }
    ctx.fillStyle = woodGrad;
    ctx.fill();

    ctx.strokeStyle = '#261409';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Kündekâri üst ve alt tabla panelleri
    if (wLeaf > 3.2) {
      const padX = Math.min(2.2, wLeaf * 0.22);
      const panelW = Math.max(1, wLeaf - padX * 2);
      const panelX = isLeft ? hingeX + padX : freeX + padX;
      ctx.strokeStyle = 'rgba(216, 151, 43, 0.55)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(panelX, shoulderY + 3 + depthSkewY * 0.5, panelW, doorH * 0.28);
      ctx.strokeRect(panelX, shoulderY + 6 + doorH * 0.33 + depthSkewY * 0.5, panelW, doorH * 0.26);

      // Pirinç kapı halkası / tokmağı
      const ringX = isLeft ? freeX - Math.min(2.6, wLeaf * 0.35) : freeX + Math.min(2.6, wLeaf * 0.35);
      const ringY = shoulderY + doorH * 0.34 + depthSkewY * 0.6;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(ringX, ringY, Math.max(0.9, 1.6 * leafWidthFactor), 0, Math.PI * 2);
      ctx.fill();
    }

    // Kanat iç kalınlık kenarı (açılırken belirginleşen ahşap et kalınlığı)
    ctx.fillStyle = '#241207';
    const edgeThickness = Math.min(2.4, eased * 2.5);
    if (edgeThickness > 0.4) {
      const edgeX = isLeft ? freeX : freeX - edgeThickness;
      ctx.fillRect(edgeX, apexY + depthSkewY, edgeThickness, doorH - depthSkewY * 1.85);
    }

    ctx.restore();
  };

  drawSwingingLeaf('left');
  drawSwingingLeaf('right');

  // 3. Kemer iç kasası gölge konturu (taş söve ve eşik aynı konumda korunur)
  buildArchClipPath();
  ctx.strokeStyle = 'rgba(44, 26, 14, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.restore();
}

/**
 * B. Gezi ve Keşif Binası (180, 140, 220, 180)
 * Pişmiş toprak rengi tuğla kubbeler, kervansaray taş kapısı ve Selçuklu kemerleri.
 */
function drawDiscoveryBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  now: number = 0,
  doorOpenProgress: number = 0,
) {
  const asset = getDiscoveryBuildingAsset();
  if (asset) {
    ctx.save();
    // 1. Zemin Temas ve Derinlik Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 8, w / 2 + 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Yüksek Kaliteli 2,5B Görsel Varlık (drawImage)
    const renderW = 284;
    const renderH = 232;
    const renderX = x + (w - renderW) / 2;
    const renderY = y + h - renderH + 12;

    ctx.drawImage(asset, renderX, renderY, renderW, renderH);

    // 2b. Yalnızca gerçek kapı açıklığı sınırlarına (545..621, 528..686) uygulanan kapı açılma hareketi
    if (doorOpenProgress > 0) {
      drawDiscoveryDoorOpeningOverlay(ctx, renderX, renderY, renderW, renderH, doorOpenProgress);
    }

    // 3. Etkileşimli Kapı Işıltısı (Gerçek kapı açıklığı merkezinde: renderX + renderW * (583/930) ≈ 326)
    const doorCenterX = renderX + renderW * (DISCOVERY_DOOR_PORTAL.doorCenterX / DISCOVERY_DOOR_PORTAL.sourceWidth);
    const doorBottomY = renderY + renderH * (DISCOVERY_DOOR_PORTAL.doorBottomYPx / DISCOVERY_DOOR_PORTAL.sourceHeight);
    const pulse = Math.sin(now / 320) * 0.35 + 0.65;
    ctx.save();
    ctx.strokeStyle = `rgba(186, 87, 52, ${pulse})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.roundRect(doorCenterX - 16, doorBottomY - 52, 32, 52, [14, 14, 0, 0]);
    if (isDebugView()) ctx.stroke();
    ctx.restore();

    ctx.restore();
    return;
  }

  ctx.save();

  // Zemin gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 10, y + h + 10, w / 2 + 16, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gövde
  ctx.fillStyle = '#f5ede0';
  ctx.strokeStyle = '#cbb898';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y + 42, w, h - 42, 8);
  ctx.fill();
  ctx.stroke();

  // Pişmiş Toprak (Terracotta) Kubbe
  ctx.fillStyle = '#8f3b1e';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 36, 44, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ba5734';
  ctx.beginPath();
  ctx.arc(x + w / 2 - 3, y + 36, 40, Math.PI, 0);
  ctx.fill();

  // Çatı Saçağı
  ctx.fillStyle = '#ba5734';
  ctx.beginPath();
  ctx.roundRect(x - 6, y + 32, w + 12, 18, 4);
  ctx.fill();

  // Taç Kapı
  const portalW = 66;
  const portalH = 82;
  const portalX = x + (w - portalW) / 2;
  const portalY = y + h - portalH;

  ctx.fillStyle = '#e5dbca';
  ctx.beginPath();
  ctx.roundRect(portalX - 6, portalY - 12, portalW + 12, portalH + 12, 5);
  ctx.fill();
  ctx.strokeStyle = '#bfa888';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Kapı Boşluğu ve Ahşap Kanatlar (Vektör Yedek)
  ctx.fillStyle = '#172b47';
  ctx.beginPath();
  ctx.roundRect(portalX, portalY, portalW, portalH, [16, 16, 0, 0]);
  ctx.fill();

  const fallbackLeafFactor = Math.max(0.18, 1 - Math.max(0, Math.min(1, doorOpenProgress)) * 0.82);
  const fallbackLeafW = (portalW / 2 - 5) * fallbackLeafFactor;
  ctx.fillStyle = '#5c381f';
  ctx.fillRect(portalX + 4, portalY + 20, fallbackLeafW, portalH - 20);
  ctx.fillRect(portalX + portalW - 4 - fallbackLeafW, portalY + 20, fallbackLeafW, portalH - 20);

  ctx.restore();
}

/**
 * C. Kitap ve Hikâye Dünyası Binası (580, 100, 240, 170)
 * Altın kumtaşı kümbet, sekizgen kasnak ve Selçuklu kütüphane silüeti.
 */
function drawLibraryBuilding(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  now: number = 0,
) {
  const asset = getLibraryBuildingAsset();
  if (asset) {
    ctx.save();
    // 1. Zemin Temas ve Derinlik Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 8, w / 2 + 18, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Yüksek Kaliteli 2,5B Görsel Varlık (drawImage)
    const renderW = 276;
    const renderH = 280;
    const renderX = x + (w - renderW) / 2;
    const renderY = y + h - renderH + 12;

    ctx.drawImage(asset, renderX, renderY, renderW, renderH);

    // 3. Etkileşimli Kapı Işıltısı (Öğrenci yaklaşınca parıldayan aura)
    const portalCenterX = x + w / 2;
    const doorBottomY = y + h - 18;
    const pulse = Math.sin(now / 320) * 0.35 + 0.65;
    ctx.save();
    ctx.strokeStyle = `rgba(166, 100, 20, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.roundRect(portalCenterX - 28, doorBottomY - 65, 56, 65, [16, 16, 0, 0]);
    if (isDebugView()) ctx.stroke();
    ctx.restore();

    // Taç kapının üst taş bandına, ön cephenin eğimiyle hizala.
    ctx.save();
    ctx.translate(renderX + renderW * (270 / 962), renderY + renderH * (380 / 976));
    ctx.rotate(0.09);
    // Kaynak görseldeki yaklaşık 216 × 44 piksellik taş yazı alanı.
    drawLibraryWallInscription(ctx, 216 * renderW / 962, 44 * renderH / 976);
    ctx.restore();

    ctx.restore();
    return;
  }

  ctx.save();

  // Gölge
  ctx.fillStyle = 'rgba(23, 43, 71, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 10, y + h + 8, w / 2 + 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gövde
  ctx.fillStyle = '#f8f3e8';
  ctx.strokeStyle = '#ccb997';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y + 42, w, h - 42, 8);
  ctx.fill();
  ctx.stroke();

  // Altın Kumtaşı Kümbet Külahı (Piramidal Selçuklu Çatısı)
  ctx.fillStyle = '#7a4e10';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 18);
  ctx.lineTo(x + w / 2 + 55, y + 36);
  ctx.lineTo(x + w / 2 - 55, y + 36);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#b88126';
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y - 18);
  ctx.lineTo(x + w / 2 + 48, y + 36);
  ctx.lineTo(x + w / 2 - 48, y + 36);
  ctx.closePath();
  ctx.fill();

  // Saçak
  ctx.fillStyle = '#a66414';
  ctx.beginPath();
  ctx.roundRect(x - 6, y + 32, w + 12, 18, 4);
  ctx.fill();

  // Taç Kapı
  const portalW = 70;
  const portalH = 82;
  const portalX = x + (w - portalW) / 2;
  const portalY = y + h - portalH;

  ctx.fillStyle = '#eae0cb';
  ctx.beginPath();
  ctx.roundRect(portalX - 6, portalY - 12, portalW + 12, portalH + 12, 5);
  ctx.fill();
  ctx.strokeStyle = '#bfa888';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#172b47';
  ctx.beginPath();
  ctx.roundRect(portalX, portalY, portalW, portalH, [16, 16, 0, 0]);
  ctx.fill();

  // Doğrudan Mimari Duvar Yazısı (Kumtaşı Yüzey)
  ctx.save();
  ctx.translate(x + w / 2, portalY - 6);
  drawLibraryWallInscription(ctx, portalW, 12);
  ctx.restore();

  ctx.restore();
}

function drawJourneyObservatory(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const asset = getJourneyPavilionAsset();
  if (!asset) return;

  const renderWidth = 224;
  const renderHeight = 280;
  const renderX = x + (w - renderWidth) / 2;
  const renderY = y + h - renderHeight + 12;
  ctx.drawImage(asset, renderX, renderY, renderWidth, renderHeight);

  ctx.save();
  ctx.translate(renderX + renderWidth * (520 / 1122), renderY + renderHeight * (710 / 1402));
  restoreInscriptionStone(ctx, 105, 13, ['#f9c98d', '#efba81', '#d8a571']);
  drawDirectWallInscription(ctx, 0, -0.4, [CAMPUS_BUILDING_NAMES.observatory], 13, 102);
  ctx.restore();
}

function drawKizilMinareCamii(ctx: CanvasRenderingContext2D) {
  const asset = getMissionsKioskAsset();
  if (!asset) return;

  const renderSize = COURTYARD_MOSQUE.imageSize;
  const { x: renderX, y: renderY } = COURTYARD_MOSQUE_IMAGE;
  ctx.drawImage(asset, renderX, renderY, renderSize, renderSize);

  // Görseldeki "Kızıl Minare Camii" yazısı kampüsteki adla ("Kızıl Minareli Cami") aynı olsun diye
  // taş levha eski harflerin üstünden onarılır ve ad kitabeye yeniden yazılır.
  // Eski yazı görselde x 303–632, y 494–543 arasındadır; onarım alanı 352 × 55 pikseldir ve
  // merkezi (463.5, 516.5) noktasındadır (görsel 1254 × 1254). Altına levhanın girinti çizgisi eklenir.
  const patchW = renderSize * (352 / 1254);
  const patchH = renderSize * (55 / 1254);
  ctx.save();
  ctx.translate(renderX + renderSize * (463.5 / 1254), renderY + renderSize * (516.5 / 1254));
  restoreInscriptionStone(ctx, patchW, patchH, ['#f7c47f', '#f5bf7a', '#f3b871']);
  ctx.fillStyle = 'rgba(120, 78, 40, 0.4)';
  ctx.fillRect(-patchW / 2, patchH / 2 - 0.8, patchW, 0.8);
  drawDirectWallInscription(ctx, 0, -0.3, [CAMPUS_BUILDING_NAMES.missions], 9, renderSize * (340 / 1254));
  ctx.restore();
}

/**
 * Peyzaj Unsurları: Çok katmanlı gölgeli ağaçlar, bahçe bankları ve çiçekler.
 */
function drawCourtyardLandscape(ctx: CanvasRenderingContext2D, now: number) {
  // Ağaçlar (Koordinatlar mevcut çarpışma düzeniyle tam uyumludur)
  const trees = [
    { x: 120, y: 380, scale: 1 },
    { x: 120, y: 520, scale: 0.95 },
    { x: 500, y: 290, scale: 0.9 },
    { x: 1240, y: 380, scale: 1 },
    { x: 1240, y: 540, scale: 0.95 },
    ...COURTYARD_ENTRANCE_TREES.map(({ x, y, scale }) => ({ x, y, scale })),
  ];

  for (const t of trees) {
    drawLushTree(ctx, t.x, t.y, t.scale, now);
  }

  // Bahçe Bankları (Açık dinlenme alanlarında dekoratif)
  drawGardenBench(ctx, 420, 480);
  drawGardenBench(ctx, BENCH_RIGHT.x, BENCH_RIGHT.y);

  // Renkli Çiçek Tarhları (Lavanta, adaçayı, gül hatmi)
  drawFlowerPatch(ctx, 450, 680);
  drawFlowerPatch(ctx, 880, 680);
}

/**
 * Katmanlı, gölgeli ve rüzgârda hafif salınan Selçuklu bahçe ağacı.
 */
function drawLushTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  now: number,
) {
  const asset = getShadeTreeAsset();
  if (asset) {
    ctx.save();
    const isReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const sway = isReducedMotion ? 0 : Math.sin((now + x * 5) / 1200) * 2;

    // 1. Zemin Temas Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y + 34 * scale, 42 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Geniş Gölgeli Akdeniz Ağacı (drawImage)
    const renderW = 200 * scale;
    const renderH = 185 * scale;
    const renderX = x - renderW / 2 + sway;
    const renderY = y + 34 * scale - renderH + 6;

    ctx.drawImage(asset, renderX, renderY, renderW, renderH);

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Hafif rüzgâr salınımı
  const sway = Math.sin((now + x * 5) / 1100) * 1.8;

  // 1. Zemin Gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 34, 28, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Ağaç Gövdesi ve Dallar
  ctx.fillStyle = '#54412f';
  ctx.beginPath();
  ctx.moveTo(-5, 34);
  ctx.lineTo(-4, 0);
  ctx.lineTo(4, 0);
  ctx.lineTo(6, 34);
  ctx.closePath();
  ctx.fill();

  // 3. Katmanlı Yaprak Tacı (Üç kademeli zengin gölgeli taç)
  ctx.save();
  ctx.translate(sway, 0);

  // Koyu alt yaprak katmanı (Derinlik)
  ctx.fillStyle = '#17402c';
  ctx.beginPath();
  ctx.arc(0, -6, 29, 0, Math.PI * 2);
  ctx.arc(-14, 2, 22, 0, Math.PI * 2);
  ctx.arc(14, 2, 22, 0, Math.PI * 2);
  ctx.fill();

  // Orta yeşil yaprak katmanı
  ctx.fillStyle = '#21573c';
  ctx.beginPath();
  ctx.arc(0, -12, 26, 0, Math.PI * 2);
  ctx.arc(-10, -4, 20, 0, Math.PI * 2);
  ctx.arc(10, -4, 20, 0, Math.PI * 2);
  ctx.fill();

  // Açık güneş alan üst yaprak vurgusu (Sol-üst ışık)
  ctx.fillStyle = '#2f7551';
  ctx.beginPath();
  ctx.arc(-6, -18, 19, 0, Math.PI * 2);
  ctx.arc(6, -16, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * Ahşap ve ferforje Selçuklu bahçe bankı.
 */
function drawGardenBench(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();

  // Bank gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.14)';
  ctx.beginPath();
  ctx.ellipse(x + 22, y + 16, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ahşap oturak çıtaları
  ctx.fillStyle = '#8f6843';
  ctx.beginPath();
  ctx.roundRect(x, y + 2, 44, 10, 2);
  ctx.fill();

  // Sırtlık
  ctx.fillStyle = '#735031';
  ctx.beginPath();
  ctx.roundRect(x, y - 6, 44, 7, 2);
  ctx.fill();

  // Demir döküm ayaklar
  ctx.fillStyle = '#172b47';
  ctx.fillRect(x + 4, y + 8, 3, 9);
  ctx.fillRect(x + 37, y + 8, 3, 9);

  ctx.restore();
}

/**
 * Çiçek Tarhı (Avluya renk katan küçük bitkiler).
 */
function drawFlowerPatch(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();

  // Toprak zemin
  ctx.fillStyle = '#d5c4a5';
  ctx.beginPath();
  ctx.ellipse(x, y, 22, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Çiçek tomurcukları (Mor lavanta, turuncu hatmi)
  const colors = ['#875fad', '#d87a32', '#249ab0', '#b54838'];
  for (let i = 0; i < 6; i++) {
    const fx = x - 14 + i * 5;
    const fy = y - 4 + (i % 2) * 5;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Selçuklu Duvar / Kapı Feneri (Kandil).
 */
function drawLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  now: number,
) {
  ctx.save();

  // Askı kolu
  ctx.fillStyle = '#172b47';
  ctx.fillRect(x - 1, y - 10, 3, 10);

  // Fener camı ve sarı ışık
  const glow = Math.sin(now / 280) * 0.15 + 0.85;
  ctx.fillStyle = `rgba(252, 219, 131, ${glow})`;
  ctx.beginPath();
  ctx.roundRect(x - 4, y, 9, 12, 2);
  ctx.fill();

  ctx.strokeStyle = '#d8972b';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - 4, y, 9, 12);

  // Üst pirinç külah
  ctx.fillStyle = '#172b47';
  ctx.beginPath();
  ctx.moveTo(x + 0.5, y - 4);
  ctx.lineTo(x + 6, y);
  ctx.lineTo(x - 5, y);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Zarif Servi Ağacı (Konsept görselindeki Selçuklu avlu servileri).
 */
function drawCypressTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  now: number,
) {
  const asset = getCypressTreeAsset();
  if (asset) {
    ctx.save();
    const isReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const sway = isReducedMotion ? 0 : Math.sin((now + x * 3) / 1400) * 1.5;

    // 1. Zemin Temas Gölgesi
    ctx.fillStyle = 'rgba(23, 43, 71, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, y + 26 * scale, 22 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Servi Ağacı (drawImage)
    const renderW = 64 * scale;
    const renderH = 218 * scale;
    const renderX = x - renderW / 2 + sway;
    const renderY = y + 26 * scale - renderH;

    ctx.drawImage(asset, renderX, renderY, renderW, renderH);

    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const isReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const sway = isReducedMotion ? 0 : Math.sin((now + x * 3) / 1400) * 1.2;

  // Zemin gölgesi
  ctx.fillStyle = 'rgba(23, 43, 71, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gövde
  ctx.fillStyle = '#3e2723';
  ctx.fillRect(-2, 10, 4, 16);

  // Servi Tacı Katmanları
  ctx.save();
  ctx.translate(sway, 0);

  // Alt katman
  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.quadraticCurveTo(-14, -20, -10, 12);
  ctx.quadraticCurveTo(0, 16, 10, 12);
  ctx.quadraticCurveTo(14, -20, 0, -50);
  ctx.fill();

  // Orta aydınlık katman (Soldan güneş)
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.quadraticCurveTo(-11, -22, -7, 10);
  ctx.quadraticCurveTo(0, 12, 6, 10);
  ctx.quadraticCurveTo(10, -22, 0, -52);
  ctx.fill();

  // Sol aydınlık güneş vurgusu
  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-1, -48);
  ctx.quadraticCurveTo(-7, -20, -5, 6);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/**
 * Sinematik Ön Plan Ağaç Dalı ve Yaprak Saçağı.
 */
function drawCanopyBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mirrored: boolean,
) {
  ctx.save();
  ctx.translate(x, y);
  if (mirrored) {
    ctx.scale(-1, 1);
  }

  // Kalın Ana Dal (Koyu ahşap dokusu)
  ctx.fillStyle = '#2d1810';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(40, 12, 100, 28, 160, 24);
  ctx.bezierCurveTo(220, 20, 260, 48, 290, 78);
  ctx.bezierCurveTo(260, 68, 220, 52, 170, 42);
  ctx.bezierCurveTo(110, 32, 50, 36, 0, 26);
  ctx.closePath();
  ctx.fill();

  // Yan dal
  ctx.fillStyle = '#2d1810';
  ctx.beginPath();
  ctx.moveTo(130, 32);
  ctx.quadraticCurveTo(160, 60, 178, 102);
  ctx.lineTo(172, 104);
  ctx.quadraticCurveTo(154, 62, 126, 36);
  ctx.closePath();
  ctx.fill();

  // Sarkan Yaprak Kümeleri (Konsept görselindeki zengin ön plan hissi)
  const leafClusters = [
    { cx: 70, cy: 24, r: 30, color: '#14532d' },
    { cx: 120, cy: 38, r: 28, color: '#166534' },
    { cx: 170, cy: 42, r: 32, color: '#15803d' },
    { cx: 220, cy: 56, r: 28, color: '#16a34a' },
    { cx: 270, cy: 78, r: 26, color: '#22c55e' },
    { cx: 180, cy: 96, r: 22, color: '#16a34a' },
    { cx: 146, cy: 70, r: 24, color: '#15803d' },
  ];

  for (let i = 0; i < leafClusters.length; i++) {
    const leaf = leafClusters[i];
    ctx.fillStyle = leaf.color;
    ctx.beginPath();
    ctx.arc(leaf.cx, leaf.cy, leaf.r, 0, Math.PI * 2);
    ctx.fill();
    // Güneş Işığı Vurgusu
    ctx.fillStyle = 'rgba(187, 247, 208, 0.4)';
    ctx.beginPath();
    ctx.arc(leaf.cx - 5, leaf.cy - 6, leaf.r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Atmosferik Sıcak Gün Işığı Demetleri (Cinematic Sunbeams).
 */
function drawCinematicSunbeams(ctx: CanvasRenderingContext2D, width: number) {
  ctx.save();
  const beamGrad = ctx.createLinearGradient(0, 0, width * 0.7, 700);
  beamGrad.addColorStop(0, 'rgba(254, 243, 199, 0.09)');
  beamGrad.addColorStop(0.4, 'rgba(253, 230, 138, 0.04)');
  beamGrad.addColorStop(1, 'rgba(253, 230, 138, 0)');

  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.5, 0);
  ctx.lineTo(width * 0.8, 900);
  ctx.lineTo(0, 700);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
