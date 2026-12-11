import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Paintbrush, RotateCcw } from 'lucide-react';
import {
  GOBEKLI_CHARACTER_CONFIG,
  GOBEKLI_DIALOGUES,
  GOBEKLI_EXCAVATION_CONFIG,
  GOBEKLI_UI_TEXT,
} from '@/src/data/gobeklitepeConfig';
import {
  DIG_STONE_REF_H,
  DIG_STONE_REF_W,
  drawFoxStoneLayer,
  paintSoilLayer,
  traceStonePath,
} from '../engine/gobeklitepeDigLayers';
import type { GobekliPhase } from '../useGobeklitepeDiscovery';
import { reducedMotionQuery } from '@/src/services/accessibilityRuntime';

interface GobeklitepeExcavationModalProps {
  phase: GobekliPhase;
  closingIndex: number;
  photoSaved: boolean;
  onExcavationComplete: () => void;
  onTakePhoto: () => void;
  onAdvanceClosing: () => void;
  onReplay: () => void;
  onReturnCampus: () => void;
}

const BOX_W = DIG_STONE_REF_W;
const BOX_H = DIG_STONE_REF_H;

/**
 * Kullanımdan kaldırılmış eski modal kazı bileşeni.
 * Kazı artık doğrudan Göbeklitepe sahnesindeki çukurun içinde yapılır;
 * bu dosya silinmeyip ortak `gobeklitepeDigLayers.ts` çizicileriyle uyumlu bırakılmıştır.
 */
export function GobeklitepeExcavationModal({
  phase,
  closingIndex,
  photoSaved,
  onExcavationComplete,
  onTakePhoto,
  onAdvanceClosing,
  onReplay,
  onReturnCampus,
}: GobeklitepeExcavationModalProps) {
  const stoneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const soilCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stoneMaskRef = useRef<Uint8Array | null>(null);
  const stonePixelTotalRef = useRef<number>(1);
  const isBrushingRef = useRef(false);
  const lastBrushPointRef = useRef<{ x: number; y: number } | null>(null);
  const spaceDownRef = useRef(false);
  const completedRef = useRef(false);

  const [demoDone, setDemoDone] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const [revealPercent, setRevealPercent] = useState(0);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 240, y: 170 });
  const [cursorVisible, setCursorVisible] = useState(false);
  const [flashActive, setFlashActive] = useState(false);

  // Taş alanı piksel maskesini bir kez üret (silinen alan / taşın alanı hesabı için)
  useEffect(() => {
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = BOX_W;
    maskCanvas.height = BOX_H;
    const mctx = maskCanvas.getContext('2d');
    if (!mctx) return;
    traceStonePath(mctx);
    mctx.fillStyle = '#ffffff';
    mctx.fill();
    const data = mctx.getImageData(0, 0, BOX_W, BOX_H).data;
    const mask = new Uint8Array(BOX_W * BOX_H);
    let total = 0;
    for (let i = 0; i < BOX_W * BOX_H; i++) {
      if (data[i * 4 + 3] > 128) {
        mask[i] = 1;
        total++;
      }
    }
    stoneMaskRef.current = mask;
    stonePixelTotalRef.current = Math.max(1, total);

    const soilCtx = soilCanvasRef.current?.getContext('2d', { willReadFrequently: true });
    if (soilCtx) {
      paintSoilLayer(soilCtx);
    }
  }, []);

  // Alt taş katmanını silinme oranına göre güncelle (%35 kenar, %60 tilki belirginleşmesi)
  useEffect(() => {
    const sctx = stoneCanvasRef.current?.getContext('2d');
    if (!sctx) return;
    drawFoxStoneLayer(sctx, revealPercent);
  }, [revealPercent]);

  const computeRevealPercent = useCallback(() => {
    const soilCtx = soilCanvasRef.current?.getContext('2d', { willReadFrequently: true });
    const mask = stoneMaskRef.current;
    if (!soilCtx || !mask) return 0;
    const pixels = soilCtx.getImageData(0, 0, BOX_W, BOX_H).data;
    let cleared = 0;
    // Performans için her 2 pikselde bir örnekle (~100% doğruluk, 4x daha hızlı)
    let sampledTotal = 0;
    for (let i = 0; i < mask.length; i += 2) {
      if (mask[i] === 1) {
        sampledTotal++;
        if (pixels[i * 4 + 3] < 90) {
          cleared++;
        }
      }
    }
    return sampledTotal > 0 ? Math.round((cleared / sampledTotal) * 100) : 0;
  }, []);

  const eraseAt = useCallback(
    (x: number, y: number, fromPoint?: { x: number; y: number } | null) => {
      const soilCtx = soilCanvasRef.current?.getContext('2d', { willReadFrequently: true });
      if (!soilCtx) return;

      const r = GOBEKLI_EXCAVATION_CONFIG.brushRadiusPx;
      soilCtx.save();
      soilCtx.globalCompositeOperation = 'destination-out';

      const stamp = (sx: number, sy: number) => {
        const g = soilCtx.createRadialGradient(sx, sy, r * 0.45, sx, sy, r);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        soilCtx.fillStyle = g;
        soilCtx.beginPath();
        soilCtx.arc(sx, sy, r, 0, Math.PI * 2);
        soilCtx.fill();
      };

      if (fromPoint) {
        const dx = x - fromPoint.x;
        const dy = y - fromPoint.y;
        const dist = Math.hypot(dx, dy);
        const steps = Math.max(1, Math.ceil(dist / (r * 0.35)));
        for (let i = 1; i <= steps; i++) {
          stamp(fromPoint.x + (dx * i) / steps, fromPoint.y + (dy * i) / steps);
        }
      } else {
        stamp(x, y);
      }
      soilCtx.restore();
    },
    [],
  );

  const checkProgress = useCallback(() => {
    if (completedRef.current) return;
    const pct = computeRevealPercent();
    setRevealPercent(pct);
    if (pct >= GOBEKLI_EXCAVATION_CONFIG.completePercent) {
      completedRef.current = true;
      // Taş tamamen görünsün: kalan ince toprak parçalarını temizle
      const soilCtx = soilCanvasRef.current?.getContext('2d', { willReadFrequently: true });
      if (soilCtx) {
        soilCtx.clearRect(0, 0, BOX_W, BOX_H);
      }
      setRevealPercent(100);
      onExcavationComplete();
    }
  }, [computeRevealPercent, onExcavationComplete]);

  // Selin'in kısa örnek fırça hareketi: kutunun küçük bir bölümünde tek bir fırça izi
  const runSelinDemoStroke = useCallback(() => {
    if (demoDone || demoRunning) return;
    setDemoRunning(true);
    setCursorVisible(true);

    const start = { x: 162, y: 122 };
    const end = { x: 234, y: 148 };
    const reduced =
      typeof window !== 'undefined' &&
      reducedMotionQuery().matches;

    if (reduced) {
      eraseAt(end.x, end.y, start);
      setCursorPos(end);
      setRevealPercent(computeRevealPercent());
      setDemoRunning(false);
      setDemoDone(true);
      return;
    }

    const totalSteps = 16;
    let step = 0;
    let prev = start;
    const timer = window.setInterval(() => {
      step++;
      const t = step / totalSteps;
      const nx = start.x + (end.x - start.x) * t;
      const ny = start.y + (end.y - start.y) * t + Math.sin(t * Math.PI) * 8;
      eraseAt(nx, ny, prev);
      prev = { x: nx, y: ny };
      setCursorPos(prev);
      if (step >= totalSteps) {
        window.clearInterval(timer);
        setRevealPercent(computeRevealPercent());
        setDemoRunning(false);
        setDemoDone(true);
      }
    }, 36);
  }, [computeRevealPercent, demoDone, demoRunning, eraseAt]);

  const toCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * BOX_W,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * BOX_H,
    };
  };

  const canStudentBrush = phase === 'EXCAVATING' && demoDone && revealPercent < 100;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canStudentBrush) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toCanvasPoint(e);
    isBrushingRef.current = true;
    lastBrushPointRef.current = pt;
    setCursorPos(pt);
    setCursorVisible(true);
    eraseAt(pt.x, pt.y);
    checkProgress();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvasPoint(e);
    setCursorPos(pt);
    setCursorVisible(true);
    if (!canStudentBrush || !isBrushingRef.current) return;
    eraseAt(pt.x, pt.y, lastBrushPointRef.current);
    lastBrushPointRef.current = pt;
    checkProgress();
  };

  const handlePointerUp = () => {
    isBrushingRef.current = false;
    lastBrushPointRef.current = null;
  };

  // Klavye fırça kontrolü: ok tuşları imleci taşır, Boşluk basılıyken siler
  useEffect(() => {
    if (!canStudentBrush) return;
    const step = GOBEKLI_EXCAVATION_CONFIG.keyboardStepPx;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        spaceDownRef.current = true;
        setCursorVisible(true);
        setCursorPos((pos) => {
          eraseAt(pos.x, pos.y);
          checkProgress();
          return pos;
        });
        return;
      }
      let dx = 0;
      let dy = 0;
      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else return;

      e.preventDefault();
      setCursorVisible(true);
      setCursorPos((prev) => {
        const next = {
          x: Math.max(16, Math.min(BOX_W - 16, prev.x + dx)),
          y: Math.max(16, Math.min(BOX_H - 16, prev.y + dy)),
        };
        if (spaceDownRef.current) {
          eraseAt(next.x, next.y, prev);
          checkProgress();
        }
        return next;
      });
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        spaceDownRef.current = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [canStudentBrush, checkProgress, eraseAt]);

  const handlePhotoClick = () => {
    setFlashActive(true);
    window.setTimeout(() => setFlashActive(false), 260);
    onTakePhoto();
  };

  // Selin'in çalışma pozu tek ayardan gelir (3. poz sarmal taş olduğu için 2. poz kullanılır)
  const selinPortraitUrl =
    GOBEKLI_CHARACTER_CONFIG.selinPoseUrls[GOBEKLI_CHARACTER_CONFIG.selinWorkingPoseIndex];

  const showMilestoneHint =
    phase === 'EXCAVATING' && demoDone
      ? revealPercent >= GOBEKLI_EXCAVATION_CONFIG.foxRevealPercent
        ? 'Tilki kabartması ortaya çıkıyor! Kalan toprağı da fırçayla temizle.'
        : revealPercent >= GOBEKLI_EXCAVATION_CONFIG.edgeRevealPercent
          ? 'Taşın kenarı belirdi! Fırçayla yavaşça devam et.'
          : GOBEKLI_UI_TEXT.brushHint
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gobeklitepe-excavation-title"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#23170d]/80 p-3 sm:p-5 backdrop-blur-sm pointer-events-auto"
    >
      <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl border-2 border-[#c79a63] bg-[#f8eedc] text-[#3a2515] shadow-2xl">
        {/* Üst Başlık */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dcc29d] bg-[#efe0c4] px-4 py-3 sm:px-6">
          <div>
            <h2
              id="gobeklitepe-excavation-title"
              className="font-serif text-lg sm:text-2xl font-bold text-[#3a2515]"
            >
              {GOBEKLI_EXCAVATION_CONFIG.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b4d30]">
              {GOBEKLI_EXCAVATION_CONFIG.educationalNote}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-[#c79a63] bg-[#fff8ea] px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#5c3d20]">
            <Paintbrush className="size-4 text-[#9a6328]" aria-hidden="true" />
            <span>Fırça</span>
            {phase === 'EXCAVATING' && (
              <span className="ml-1 rounded-full bg-[#e8d2ad] px-2 py-0.5 text-xs font-bold">
                %{revealPercent}
              </span>
            )}
          </div>
        </header>

        {/* Ana İçerik: Sol Selin/Deniz + Sağ Kazı Kutusu */}
        <div className="grid gap-4 p-4 sm:grid-cols-[200px_1fr] sm:p-6">
          {/* Rehber ve Öğrenci Karakter Alanı */}
          <div className="flex flex-row sm:flex-col items-center justify-center gap-3 rounded-xl border border-[#e0c8a5] bg-[#f3e5cc] p-3">
            <img
              src={selinPortraitUrl}
              alt="Arkeolog rehber Selin"
              className="h-32 sm:h-48 w-auto object-contain select-none"
            />
          </div>

          {/* Eğitim Kazısı Kutusu ve Konuşma Balonları */}
          <div className="flex flex-col gap-3">
            {/* Kazı Kutusu Çerçevesi */}
            <div className="relative mx-auto w-full max-w-[480px] overflow-hidden rounded-xl border-4 border-[#8b5e34] bg-[#6e4b2b] shadow-inner">
              <div className="relative aspect-[480/340] w-full">
                <canvas
                  ref={stoneCanvasRef}
                  width={BOX_W}
                  height={BOX_H}
                  className="absolute inset-0 h-full w-full"
                />
                <canvas
                  ref={soilCanvasRef}
                  width={BOX_W}
                  height={BOX_H}
                  aria-label="Eğitim kazısı toprak kutusu"
                  data-testid="gobeklitepe-soil-canvas"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className={`absolute inset-0 h-full w-full touch-none ${
                    canStudentBrush ? 'cursor-crosshair' : 'cursor-default'
                  }`}
                />

                {/* Fırça imleç halkası (fare/dokunmatik ve klavye için) */}
                {phase === 'EXCAVATING' && cursorVisible && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#fff7d6] bg-[#fff7d6]/20 shadow-sm"
                    style={{
                      left: `${(cursorPos.x / BOX_W) * 100}%`,
                      top: `${(cursorPos.y / BOX_H) * 100}%`,
                      width: `${((GOBEKLI_EXCAVATION_CONFIG.brushRadiusPx * 2) / BOX_W) * 100}%`,
                      height: `${((GOBEKLI_EXCAVATION_CONFIG.brushRadiusPx * 2) / BOX_H) * 100}%`,
                    }}
                  />
                )}

                {/* Fotoğraf flaşı */}
                {flashActive && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-white/90 transition-opacity duration-200"
                  />
                )}

                {/* Buluntu yeri kaydedildi bildirimi */}
                {photoSaved && (
                  <div
                    role="status"
                    className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#0f766e] bg-[#0f766e]/95 px-3.5 py-1 text-xs sm:text-sm font-bold text-white shadow-md"
                  >
                    {GOBEKLI_EXCAVATION_CONFIG.photoSavedNotice}
                  </div>
                )}
              </div>
            </div>

            {/* Aşamaya Göre Konuşma Balonu ve Düğmeler */}
            {phase === 'EXCAVATING' && !demoDone && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border-2 border-[#c8985c] bg-[#fffaf0] px-4 py-3 shadow-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                    {GOBEKLI_UI_TEXT.speakerSelin}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#342012]">
                    {GOBEKLI_DIALOGUES.excavationIntro}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={demoRunning}
                  onClick={runSelinDemoStroke}
                  className="min-h-[44px] shrink-0 rounded-xl bg-[#0e768a] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#0b5f6f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#0e768a]"
                >
                  {GOBEKLI_UI_TEXT.continueButton}
                </button>
              </div>
            )}

            {showMilestoneHint && (
              <p className="rounded-lg border border-[#dcc29d] bg-[#fff8ea] px-3.5 py-2 text-center text-xs sm:text-sm font-medium text-[#5c3d20]">
                {showMilestoneHint}
              </p>
            )}

            {phase === 'RECORD_FIND' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border-2 border-[#c8985c] bg-[#fffaf0] px-4 py-3 shadow-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                    {GOBEKLI_UI_TEXT.speakerSelin}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#342012]">
                    {GOBEKLI_DIALOGUES.recordPrompt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePhotoClick}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#b4651a] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#935012] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
                >
                  <Camera className="size-4" aria-hidden="true" />
                  <span>{GOBEKLI_UI_TEXT.takePhotoButton}</span>
                </button>
              </div>
            )}

            {phase === 'CLOSING' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border-2 border-[#c8985c] bg-[#fffaf0] px-4 py-3 shadow-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                    {GOBEKLI_UI_TEXT.speakerSelin}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-[#342012]">
                    {GOBEKLI_DIALOGUES.closing[closingIndex]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onAdvanceClosing}
                  className="min-h-[44px] shrink-0 rounded-xl bg-[#0e768a] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#0b5f6f] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
                >
                  {GOBEKLI_UI_TEXT.continueButton}
                </button>
              </div>
            )}

            {phase === 'COMPLETED' && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border-2 border-[#0e768a] bg-[#eef9fb] px-4 py-3.5 shadow-sm">
                <p className="text-sm sm:text-base font-bold text-[#144752]">
                  Göbeklitepe keşfi tamamlandı!
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onReplay}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#b4651a] bg-[#fff7e6] px-4 py-2 text-sm font-bold text-[#6e3d0e] hover:bg-[#fde8c3] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    <span>{GOBEKLI_UI_TEXT.replayButton}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onReturnCampus}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0e768a] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#0b5f6f] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
                  >
                    <span>{GOBEKLI_UI_TEXT.returnCampusButton}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
