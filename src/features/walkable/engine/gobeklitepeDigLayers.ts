import {
  GOBEKLI_EXCAVATION_CONFIG,
  GOBEKLI_WALKABLE_MASK,
} from '@/src/data/gobeklitepeConfig';
import type { Position } from '../types';
import { getLoadedAsset } from './assetLoader';
import { isPointInPolygon } from './pathfinding';

export const DIG_STONE_REF_W = 480;
export const DIG_STONE_REF_H = 340;

/**
 * Taş alanını belirleyen doğal kireçtaşı silüeti (480×340 referans koordinat sistemi).
 * Geçici yer tutucu: gerçek `tilki-tasi.webp` eklendiğinde kolayca değiştirilir.
 */
export function traceStonePath(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath();
  ctx.moveTo(132, 62);
  ctx.bezierCurveTo(192, 44, 294, 42, 344, 66);
  ctx.bezierCurveTo(378, 84, 386, 152, 376, 212);
  ctx.bezierCurveTo(368, 260, 326, 290, 250, 292);
  ctx.bezierCurveTo(176, 294, 114, 272, 106, 224);
  ctx.bezierCurveTo(96, 168, 98, 86, 132, 62);
  ctx.closePath();
}

/**
 * Alt katman: Kireçtaşı + Göbeklitepe tilki kabartması yer tutucusu.
 * `transparentBed = true` verildiğinde sahnedeki kazı çukuru zemininin üstüne
 * doğal biçimde oturur (ek dikdörtgen çerçeve çizmez).
 */
export function drawFoxStoneLayer(
  ctx: CanvasRenderingContext2D,
  revealPercent: number,
  width = DIG_STONE_REF_W,
  height = DIG_STONE_REF_H,
  transparentBed = false,
): void {
  const { edgeRevealPercent, foxRevealPercent, stoneAssetUrl } = GOBEKLI_EXCAVATION_CONFIG;
  const edgeBoost = Math.max(0, Math.min(1, (revealPercent - edgeRevealPercent + 10) / 25));
  const foxBoost = Math.max(0, Math.min(1, (revealPercent - foxRevealPercent + 15) / 25));

  ctx.save();
  ctx.scale(width / DIG_STONE_REF_W, height / DIG_STONE_REF_H);

  if (!transparentBed) {
    ctx.clearRect(0, 0, DIG_STONE_REF_W, DIG_STONE_REF_H);
    const bedGrad = ctx.createRadialGradient(
      DIG_STONE_REF_W / 2,
      DIG_STONE_REF_H / 2,
      40,
      DIG_STONE_REF_W / 2,
      DIG_STONE_REF_H / 2,
      280,
    );
    bedGrad.addColorStop(0, '#a37b52');
    bedGrad.addColorStop(1, '#6f4f30');
    ctx.fillStyle = bedGrad;
    ctx.fillRect(0, 0, DIG_STONE_REF_W, DIG_STONE_REF_H);
  }

  const customStone = stoneAssetUrl ? getLoadedAsset(stoneAssetUrl) : null;
  if (customStone && customStone.naturalWidth > 0) {
    ctx.drawImage(customStone, 86, 36, 308, 268);
    ctx.restore();
    return;
  }

  // Kireçtaşı gölgesi
  ctx.save();
  ctx.translate(4, 7);
  traceStonePath(ctx);
  ctx.fillStyle = 'rgba(42, 26, 12, 0.42)';
  ctx.fill();
  ctx.restore();

  // Kireçtaşı gövdesi
  ctx.save();
  traceStonePath(ctx);
  const stoneGrad = ctx.createLinearGradient(104, 48, 378, 292);
  stoneGrad.addColorStop(0, '#efe1c6');
  stoneGrad.addColorStop(0.55, '#dcc59e');
  stoneGrad.addColorStop(1, '#c4a67a');
  ctx.fillStyle = stoneGrad;
  ctx.fill();

  // Taş kenarı (%35 eşiğinde belirginleşen yontu konturu)
  ctx.strokeStyle = `rgba(116, 82, 46, ${0.38 + edgeBoost * 0.48})`;
  ctx.lineWidth = 2.4 + edgeBoost * 1.4;
  ctx.stroke();

  // Taş yüzeyi ince kireçtaşı benekleri
  ctx.clip();
  for (let i = 0; i < 65; i++) {
    const px = 104 + ((i * 53) % 276);
    const py = 50 + ((i * 37) % 242);
    const r = 1.2 + (i % 3) * 0.8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 248, 232, 0.25)' : 'rgba(126, 94, 58, 0.16)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tilki kabartması (%60 eşiğinde belirginleşir)
  const reliefAlpha = 0.48 + foxBoost * 0.52;
  ctx.save();
  ctx.translate(240, 174);
  ctx.globalAlpha = reliefAlpha;

  const drawFoxSilhouette = (ox: number, oy: number, fill: string, stroke?: string) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    ctx.moveTo(46, -42);
    ctx.lineTo(54, -68);
    ctx.lineTo(64, -46);
    ctx.lineTo(74, -64);
    ctx.lineTo(76, -42);
    ctx.lineTo(96, -34);
    ctx.quadraticCurveTo(94, -22, 74, -20);
    ctx.quadraticCurveTo(66, -4, 68, 16);
    ctx.lineTo(80, 48);
    ctx.lineTo(68, 52);
    ctx.lineTo(56, 22);
    ctx.lineTo(48, 52);
    ctx.lineTo(36, 52);
    ctx.lineTo(40, 16);
    ctx.quadraticCurveTo(6, 12, -24, 18);
    ctx.lineTo(-18, 52);
    ctx.lineTo(-30, 52);
    ctx.lineTo(-40, 22);
    ctx.lineTo(-50, 52);
    ctx.lineTo(-62, 50);
    ctx.lineTo(-52, 10);
    ctx.quadraticCurveTo(-82, 24, -104, 42);
    ctx.quadraticCurveTo(-110, 28, -94, 8);
    ctx.quadraticCurveTo(-76, -12, -46, -18);
    ctx.quadraticCurveTo(-4, -28, 46, -42);
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawFoxSilhouette(3, 4, 'rgba(92, 62, 32, 0.45)');
  drawFoxSilhouette(-1.5, -1.5, 'rgba(255, 249, 232, 0.72)');
  drawFoxSilhouette(0, 0, '#d8bc90', `rgba(118, 82, 46, ${0.42 + foxBoost * 0.46})`);

  ctx.fillStyle = 'rgba(92, 62, 32, 0.75)';
  ctx.beginPath();
  ctx.arc(72, -34, 2.6, 0, Math.PI * 2);
  ctx.fill();

  for (let row = 0; row < 2; row++) {
    const ry = 70 + row * 12;
    ctx.fillStyle = 'rgba(92, 62, 32, 0.32)';
    ctx.fillRect(-68, ry + 2, 138, 5);
    ctx.fillStyle = '#dec49a';
    ctx.fillRect(-70, ry, 138, 5);
  }
  ctx.restore();
  ctx.restore();
  ctx.restore();
}

/**
 * Üst katman: Kum-toprak dokusu yer tutucusu (gerçek `toprak-dokusu.webp` gelince kolayca değişir).
 */
export function paintSoilLayer(
  ctx: CanvasRenderingContext2D,
  width = DIG_STONE_REF_W,
  height = DIG_STONE_REF_H,
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  const customSoil = GOBEKLI_EXCAVATION_CONFIG.soilAssetUrl
    ? getLoadedAsset(GOBEKLI_EXCAVATION_CONFIG.soilAssetUrl)
    : null;
  if (customSoil && customSoil.naturalWidth > 0) {
    ctx.drawImage(customSoil, 0, 0, width, height);
    ctx.restore();
    return;
  }

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, 'rgba(181, 136, 88, 0.96)');
  grad.addColorStop(0.5, 'rgba(160, 114, 68, 0.97)');
  grad.addColorStop(1, 'rgba(138, 95, 54, 0.96)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Kumlu-topraklı doğal doku taneleri (deterministik)
  const grainCount = Math.min(900, Math.round((width * height) / 380));
  for (let i = 0; i < grainCount; i++) {
    const x = (i * 137 + 23) % width;
    const y = (i * 89 + 41) % height;
    const r = 1.6 + (i % 5) * 1.1;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(218, 178, 128, 0.34)'
        : i % 3 === 1
          ? 'rgba(98, 64, 32, 0.28)'
          : 'rgba(168, 124, 78, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  bornMs: number;
  lifeMs: number;
}

interface PitBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

function computePolygonBounds(polygon: readonly Position[]): PitBounds {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of polygon) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return {
    x: Math.floor(minX),
    y: Math.floor(minY),
    width: Math.ceil(maxX - minX),
    height: Math.ceil(maxY - minY),
  };
}

/**
 * Sahne içi kazı yüzeyi yöneticisi.
 * Toprak ve taş katmanlarını çukur çokgeniyle kırpılmış offscreen tuvallerde tutar;
 * yalnızca çukur çokgeninin içinde silme yapar, taş alanındaki açılma yüzdesini hesaplar
 * ve hafif toz parçacıkları üretir.
 */
export class GobeklitepePitDigSurface {
  public readonly pitPolygon: readonly Position[];
  public readonly bounds: PitBounds;
  private soilCanvas: HTMLCanvasElement | null = null;
  private soilCtx: CanvasRenderingContext2D | null = null;
  private stoneMask: Uint8Array | null = null;
  private revealPercent = 0;
  private particles: DustParticle[] = [];
  private keyboardSweepIndex = 0;

  constructor(pitPolygon: readonly Position[] = GOBEKLI_WALKABLE_MASK.holes[0]) {
    this.pitPolygon = pitPolygon;
    this.bounds = computePolygonBounds(pitPolygon);
    this.initCanvases();
  }

  private initCanvases(): void {
    if (typeof document === 'undefined') return;
    const soilCanvas = document.createElement('canvas');
    soilCanvas.width = this.bounds.width;
    soilCanvas.height = this.bounds.height;
    const soilCtx = soilCanvas.getContext('2d', { willReadFrequently: true });
    if (!soilCtx) return;

    this.soilCanvas = soilCanvas;
    this.soilCtx = soilCtx;
    this.buildStoneMask();
    this.refillSoil();
  }

  private buildStoneMask(): void {
    if (typeof document === 'undefined') return;
    const { stoneBounds } = GOBEKLI_EXCAVATION_CONFIG;
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = this.bounds.width;
    maskCanvas.height = this.bounds.height;
    const mctx = maskCanvas.getContext('2d');
    if (!mctx) return;

    mctx.save();
    mctx.translate(stoneBounds.x - this.bounds.x, stoneBounds.y - this.bounds.y);
    mctx.scale(stoneBounds.width / DIG_STONE_REF_W, stoneBounds.height / DIG_STONE_REF_H);
    traceStonePath(mctx);
    mctx.fillStyle = '#ffffff';
    mctx.fill();
    mctx.restore();

    const data = mctx.getImageData(0, 0, this.bounds.width, this.bounds.height).data;
    const mask = new Uint8Array(this.bounds.width * this.bounds.height);
    for (let i = 0; i < mask.length; i++) {
      if (data[i * 4 + 3] > 128) mask[i] = 1;
    }
    this.stoneMask = mask;
  }

  public refillSoil(): void {
    this.revealPercent = 0;
    this.particles = [];
    this.keyboardSweepIndex = 0;
    if (!this.soilCtx) return;
    const ctx = this.soilCtx;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, this.bounds.width, this.bounds.height);
    this.clipToPitLocal(ctx);
    // Çukur çokgeni içinde kazı toprağı tabakasını çiz
    paintSoilLayer(ctx, this.bounds.width, this.bounds.height);
    // Uzak üst taş duvarları koruyup kazı alanını doğalca erit (taşın tamamı %100 toprak altında kalır)
    const { stoneBounds } = GOBEKLI_EXCAVATION_CONFIG;
    const cx = stoneBounds.x + stoneBounds.width / 2 - this.bounds.x;
    const cy = stoneBounds.y + stoneBounds.height / 2 - this.bounds.y;
    ctx.globalCompositeOperation = 'destination-in';
    const maskGrad = ctx.createRadialGradient(cx, cy, 195, cx, cy, 340);
    maskGrad.addColorStop(0, 'rgba(0,0,0,1)');
    maskGrad.addColorStop(0.75, 'rgba(0,0,0,0.92)');
    maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = maskGrad;
    ctx.fillRect(0, 0, this.bounds.width, this.bounds.height);
    ctx.restore();
  }

  public clearAllSoil(): void {
    this.revealPercent = 100;
    this.particles = [];
    if (this.soilCtx) {
      this.soilCtx.clearRect(0, 0, this.bounds.width, this.bounds.height);
    }
  }

  private clipToPitLocal(ctx: CanvasRenderingContext2D): void {
    ctx.beginPath();
    this.pitPolygon.forEach((p, idx) => {
      const lx = p.x - this.bounds.x;
      const ly = p.y - this.bounds.y;
      if (idx === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    });
    ctx.closePath();
    ctx.clip();
  }

  /** Verilen dünya noktasının kazı çukuru çokgeninin içinde olup olmadığını denetler. */
  public isInsidePit(worldX: number, worldY: number): boolean {
    return isPointInPolygon(worldX, worldY, this.pitPolygon);
  }

  public getRevealPercent(): number {
    return this.revealPercent;
  }

  private recomputeRevealPercent(): number {
    if (!this.soilCtx || !this.stoneMask) return this.revealPercent;
    const { stoneBounds } = GOBEKLI_EXCAVATION_CONFIG;
    const sx = Math.max(0, Math.floor(stoneBounds.x - this.bounds.x));
    const sy = Math.max(0, Math.floor(stoneBounds.y - this.bounds.y));
    const sw = Math.min(this.bounds.width - sx, Math.ceil(stoneBounds.width));
    const sh = Math.min(this.bounds.height - sy, Math.ceil(stoneBounds.height));
    if (sw <= 0 || sh <= 0) return this.revealPercent;

    const pixels = this.soilCtx.getImageData(sx, sy, sw, sh).data;
    let total = 0;
    let cleared = 0;
    const fullW = this.bounds.width;
    for (let y = 0; y < sh; y += 2) {
      const maskRowOffset = (sy + y) * fullW + sx;
      const pixRowOffset = y * sw;
      for (let x = 0; x < sw; x += 2) {
        if (this.stoneMask[maskRowOffset + x] === 1) {
          total++;
          if (pixels[(pixRowOffset + x) * 4 + 3] < 95) {
            cleared++;
          }
        }
      }
    }
    this.revealPercent = total > 0 ? Math.round((cleared / total) * 100) : 0;
    return this.revealPercent;
  }

  private spawnDust(worldX: number, worldY: number, reducedMotion: boolean): void {
    if (reducedMotion || this.particles.length >= 24) return;
    const now = performance.now();
    const count = 3;
    for (let i = 0; i < count; i++) {
      const angle = ((now * 0.013 + i * 2.1) % (Math.PI * 2));
      const speed = 18 + (i % 3) * 12;
      this.particles.push({
        x: worldX + Math.cos(angle) * 6,
        y: worldY + Math.sin(angle) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 14,
        radius: 3 + (i % 3) * 1.4,
        bornMs: now,
        lifeMs: 360 + (i % 2) * 90,
      });
    }
  }

  /**
   * Çukur çokgeni içindeki toprağı fırçayla siler.
   * Çukur dışındaki noktalar hiçbir işlem yapmaz ve `erased: false` döner.
   */
  public brushAt(
    worldX: number,
    worldY: number,
    brushRadiusWorld: number,
    fromWorld?: Position | null,
    reducedMotion = false,
  ): { erased: boolean; revealPercent: number } {
    if (!this.isInsidePit(worldX, worldY)) {
      return { erased: false, revealPercent: this.revealPercent };
    }
    if (!this.soilCtx) {
      return { erased: true, revealPercent: this.revealPercent };
    }

    const ctx = this.soilCtx;
    ctx.save();
    this.clipToPitLocal(ctx);
    ctx.globalCompositeOperation = 'destination-out';

    const stamp = (wx: number, wy: number) => {
      if (!this.isInsidePit(wx, wy)) return;
      const lx = wx - this.bounds.x;
      const ly = wy - this.bounds.y;
      const g = ctx.createRadialGradient(lx, ly, brushRadiusWorld * 0.42, lx, ly, brushRadiusWorld);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, brushRadiusWorld, 0, Math.PI * 2);
      ctx.fill();
    };

    if (fromWorld && this.isInsidePit(fromWorld.x, fromWorld.y)) {
      const dx = worldX - fromWorld.x;
      const dy = worldY - fromWorld.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / (brushRadiusWorld * 0.35)));
      for (let i = 1; i <= steps; i++) {
        stamp(fromWorld.x + (dx * i) / steps, fromWorld.y + (dy * i) / steps);
      }
    } else {
      stamp(worldX, worldY);
    }
    ctx.restore();

    this.spawnDust(worldX, worldY, reducedMotion);
    return { erased: true, revealPercent: this.recomputeRevealPercent() };
  }

  /**
   * Klavye kullanıcısı için yedek hızlı temizleme (Boşluk veya E):
   * Her basışta taş üzerinde ilerleyen organik bir fırça yolu çizer.
   */
  public applyKeyboardSweep(
    brushRadiusWorld: number,
    reducedMotion = false,
  ): { cursor: Position; revealPercent: number } {
    const { stoneBounds } = GOBEKLI_EXCAVATION_CONFIG;
    const rows = 5;
    const row = this.keyboardSweepIndex % rows;
    const yFrac = 0.22 + (row / (rows - 1)) * 0.56;
    const leftToRight = row % 2 === 0;
    const xStart = stoneBounds.x + stoneBounds.width * (leftToRight ? 0.22 : 0.78);
    const xEnd = stoneBounds.x + stoneBounds.width * (leftToRight ? 0.78 : 0.22);
    const baseY = stoneBounds.y + stoneBounds.height * yFrac;
    const jitterY = ((this.keyboardSweepIndex * 17) % 14) - 7;

    let prev: Position = { x: xStart, y: baseY + jitterY };
    const segments = 6;
    for (let s = 1; s <= segments; s++) {
      const t = s / segments;
      const nx = xStart + (xEnd - xStart) * t;
      const ny = baseY + jitterY + Math.sin(t * Math.PI * 2 + row) * 9;
      this.brushAt(nx, ny, brushRadiusWorld * 1.15, prev, reducedMotion);
      prev = { x: nx, y: ny };
    }
    this.keyboardSweepIndex++;
    return { cursor: prev, revealPercent: this.revealPercent };
  }

  /**
   * Sahne arka planının üstüne, çukur çokgeniyle kırpılmış taş + toprak katmanını ve tozları çizer.
   */
  public renderOntoScene(
    ctx: CanvasRenderingContext2D,
    showSoil: boolean,
    brushCursor: Position | null,
    brushRadiusWorld: number,
    reducedMotion: boolean,
  ): void {
    const { stoneBounds } = GOBEKLI_EXCAVATION_CONFIG;

    // 1. Çukur çokgenine kırpılmış gömülü tilki taşı + üst toprak katmanı
    ctx.save();
    ctx.beginPath();
    this.pitPolygon.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.clip();

    // Alt katman: Tilki kabartmalı kireçtaşı (yalnızca taş alanında)
    ctx.save();
    ctx.translate(stoneBounds.x, stoneBounds.y);
    drawFoxStoneLayer(ctx, this.revealPercent, stoneBounds.width, stoneBounds.height, true);
    ctx.restore();

    // Üst katman: Silinebilir kum-toprak tabakası (taşın ve çukurun üzerinde)
    if (showSoil && this.soilCanvas) {
      ctx.drawImage(this.soilCanvas, this.bounds.x, this.bounds.y);
    }

    // Hafif toz parçacıkları
    if (!reducedMotion && this.particles.length > 0) {
      const now = performance.now();
      const alive: DustParticle[] = [];
      for (const p of this.particles) {
        const age = now - p.bornMs;
        if (age >= p.lifeMs) continue;
        alive.push(p);
        const t = age / p.lifeMs;
        const px = p.x + p.vx * (age / 1000);
        const py = p.y + p.vy * (age / 1000);
        ctx.fillStyle = `rgba(232, 204, 162, ${(1 - t) * 0.65})`;
        ctx.beginPath();
        ctx.arc(px, py, p.radius * (1 + t * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
      this.particles = alive;
    }

    ctx.restore();

    // 2. Çukur içinde aktif fırça simgesi ve silme yarıçapı halkası
    if (brushCursor && this.isInsidePit(brushCursor.x, brushCursor.y)) {
      ctx.save();
      // Yumuşak fırça halkası
      ctx.beginPath();
      ctx.arc(brushCursor.x, brushCursor.y, brushRadiusWorld, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 248, 220, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Küçük ahşap arkeolog fırçası simgesi
      ctx.translate(brushCursor.x, brushCursor.y);
      ctx.rotate(-0.65);
      // Fırça kılları
      ctx.fillStyle = '#f3dfba';
      ctx.strokeStyle = '#7c5329';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-7, 2);
      ctx.lineTo(7, 2);
      ctx.lineTo(5, -9);
      ctx.lineTo(-5, -9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Metal bilezik
      ctx.fillStyle = '#c4a67a';
      ctx.fillRect(-5, -14, 10, 5);
      // Ahşap sap
      ctx.fillStyle = '#9a6332';
      ctx.beginPath();
      ctx.roundRect(-3.5, -36, 7, 23, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
