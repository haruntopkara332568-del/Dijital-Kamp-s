import { FIREFIGHTER_STATION } from '@/src/data/firefighterStationContent';
import type { PlayerCharacter, SceneObstacle } from '../types';
import { getLoadedAsset } from './assetLoader';
import { drawCharacter } from './characterRenderer';

const { width: W, height: H, stationAssetUrl, leaderAssetUrl, leader } = FIREFIGHTER_STATION;

/**
 * 960×640 İtfaiye İstasyonu çarpışma sınırları (AABB).
 * Görünen boş beton zemin ile yürünebilen alan birebir örtüşür;
 * öğrenci itfaiye aracının yanına kadar yürüyebilir ama tekerlek veya gövde içinden geçemez.
 */
export const FIREFIGHTER_STATION_OBSTACLES: SceneObstacle[] = [
  // Arka garaj bölmeleri, bina cephesi ve sağ bahçe bordürü sınırı
  { id: 'fire-station-back-wall', name: 'İstasyon arka sınırı', x: 0, y: 0, width: W, height: 350 },
  // Sol taş cephe ayağı ve orta garaj sütunu tabanları
  { id: 'fire-station-left-wall', name: 'Sol garaj ayağı', x: 0, y: 350, width: 105, height: 14 },
  { id: 'fire-station-bay-pillar', name: 'Garaj sütunu', x: 282, y: 350, width: 42, height: 8 },
  // Kırmızı itfaiye aracı: tekerlek ve gövde hizasına kademeli oturan 3/4 perspektif sınırları
  { id: 'fire-truck-rear', name: 'İtfaiye aracı arka gövde ve tekerlek', x: 418, y: 196, width: 112, height: 186 },
  { id: 'fire-truck-mid', name: 'İtfaiye aracı orta gövde', x: 528, y: 196, width: 92, height: 188 },
  { id: 'fire-truck-front-wheel', name: 'İtfaiye aracı ön tekerlek ve kabin', x: 618, y: 196, width: 74, height: 202 },
  { id: 'fire-truck-front-axle', name: 'İtfaiye aracı sağ ön tekerlek', x: 690, y: 196, width: 94, height: 196 },
  { id: 'fire-truck-bumper', name: 'İtfaiye aracı ön tampon', x: 782, y: 204, width: 78, height: 174 },
  // Aracın yanında öğrenciyi karşılayan ekip lideri ayak tabanı sınırı
  { id: 'firefighter-team-leader', name: 'İtfaiye ekip lideri', x: 868, y: 390, width: 36, height: 24 },
];

export function preloadFirefighterStation(): void {
  getLoadedAsset(stationAssetUrl);
  getLoadedAsset(leaderAssetUrl);
}

/** Arka plan görseli yüklenemezse açıkça işaretli geçici yer tutucu katman */
function renderStationFallback(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#c8dff0';
  ctx.fillRect(0, 0, W, 350);
  ctx.fillStyle = '#ded5c4';
  ctx.fillRect(0, 350, W, H - 350);
  ctx.strokeStyle = '#c9413b';
  ctx.lineWidth = 3;
  ctx.strokeRect(418, 196, 442, 202);
  ctx.fillStyle = '#3b2c22';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Geçici Yer Tutucu — public/assets/walkable/firefighter-station.webp (960×640)', W / 2, 160);
}

export function renderFirefighterStationBackground(ctx: CanvasRenderingContext2D): void {
  const image = getLoadedAsset(stationAssetUrl);
  if (image) {
    ctx.drawImage(image, 0, 0, W, H);
  } else {
    renderStationFallback(ctx);
  }
}

function drawTeamLeader(ctx: CanvasRenderingContext2D, reducedMotion: boolean): void {
  const footY = leader.y + 18; // Öğrenci karakteriyle aynı zemin temas çizgisi (y + 18)
  const bob = reducedMotion ? 0 : Math.sin(performance.now() / 560) * 0.7;

  // Zemin temas gölgesi (araç tekerlekleriyle aynı gündüz gölge tonu)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(leader.x + 2, footY, 19, 6.2, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(26, 32, 44, 0.28)';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(leader.x, footY - 0.5, 11.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 24, 34, 0.42)';
  ctx.fill();

  const sprite = getLoadedAsset(leaderAssetUrl);
  if (sprite && sprite.naturalHeight > 0) {
    const drawH = leader.height;
    const drawW = drawH * (sprite.naturalWidth / sprite.naturalHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sprite, leader.x - drawW / 2, footY - drawH + 3 + bob, drawW, drawH);
  } else {
    // Görsel yüklenmezse açıkça işaretli basit silüet yer tutucu
    ctx.fillStyle = '#b92b27';
    ctx.fillRect(leader.x - 14, footY - 68, 28, 66);
    ctx.fillStyle = '#f2c7a4';
    ctx.beginPath();
    ctx.arc(leader.x, footY - 78, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderFirefighterStationActors(
  ctx: CanvasRenderingContext2D,
  player: PlayerCharacter,
  reducedMotion: boolean,
): void {
  // Ekip lideri ile öğrenci karakterini Y eksenine göre doğal derinlikle sırala
  if (leader.y <= player.y) {
    drawTeamLeader(ctx, reducedMotion);
    drawCharacter(ctx, player, 'idle');
  } else {
    drawCharacter(ctx, player, 'idle');
    drawTeamLeader(ctx, reducedMotion);
  }
}
