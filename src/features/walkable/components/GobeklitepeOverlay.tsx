import { useCallback, useEffect, useRef } from 'react';
import { Camera, Paintbrush, RotateCcw, X } from 'lucide-react';
import {
  GOBEKLI_EXCAVATION_CONFIG,
  GOBEKLI_SCENE,
  GOBEKLI_SELIN_SPEECH_LINES,
  GOBEKLI_UI_TEXT,
} from '@/src/data/gobeklitepeConfig';
import type { Position } from '../types';
import type { GobeklitepeDiscoveryController } from '../useGobeklitepeDiscovery';
import { keyHintText } from '../touchPadVisibility';

interface GobeklitepeOverlayProps {
  discovery: GobeklitepeDiscoveryController;
  clientToWorld: (clientX: number, clientY: number) => Position | null;
  getBrushRadiusWorld: () => number;
  onReplay: () => void;
  onReturnCampus: () => void;
}

export function GobeklitepeOverlay({
  discovery,
  clientToWorld,
  getBrushRadiusWorld,
  onReplay,
  onReturnCampus,
}: GobeklitepeOverlayProps) {
  const {
    phase,
    photoSaved,
    flashActive,
    demoDone,
    demoRunning,
    revealPercent,
    debugOverlay,
    activeSelinSpeech,
  } = discovery;

  const isBrushingRef = useRef(false);
  const lastWorldPointRef = useRef<Position | null>(null);

  const canStudentBrush = phase === 'EXCAVATING' && demoDone;

  // Klavye yedeği: aktif kazı sırasında Boşluk veya E tuşuyla adım adım temizleme
  useEffect(() => {
    if (!canStudentBrush) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === ' ' || key === 'e') {
        event.preventDefault();
        discovery.triggerKeyboardQuickClean(getBrushRadiusWorld());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canStudentBrush, discovery, getBrushRadiusWorld]);

  const handleDigPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canStudentBrush) return;
      const world = clientToWorld(e.clientX, e.clientY);
      if (!world) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      isBrushingRef.current = true;
      lastWorldPointRef.current = world;
      discovery.brushAtWorld(world.x, world.y, getBrushRadiusWorld(), null);
    },
    [canStudentBrush, clientToWorld, discovery, getBrushRadiusWorld],
  );

  const handleDigPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canStudentBrush) return;
      const world = clientToWorld(e.clientX, e.clientY);
      if (!world) return;
      const radiusWorld = getBrushRadiusWorld();
      if (isBrushingRef.current) {
        discovery.brushAtWorld(world.x, world.y, radiusWorld, lastWorldPointRef.current);
        lastWorldPointRef.current = world;
      } else {
        discovery.setBrushHoverWorld(world, radiusWorld);
      }
    },
    [canStudentBrush, clientToWorld, discovery, getBrushRadiusWorld],
  );

  const handleDigPointerUp = useCallback(() => {
    isBrushingRef.current = false;
    lastWorldPointRef.current = null;
  }, []);

  const handleDigPointerLeave = useCallback(() => {
    isBrushingRef.current = false;
    lastWorldPointRef.current = null;
    discovery.setBrushHoverWorld(null, getBrushRadiusWorld());
  }, [discovery, getBrushRadiusWorld]);

  const excavationStatusHint =
    revealPercent >= GOBEKLI_EXCAVATION_CONFIG.foxRevealPercent
      ? 'Tilki kabartması ortaya çıkıyor! Kalan toprağı da fırçayla temizle.'
      : revealPercent >= GOBEKLI_EXCAVATION_CONFIG.edgeRevealPercent
        ? 'Taşın kenarı belirdi! Fırçayla yavaşça devam et.'
        : GOBEKLI_UI_TEXT.brushHint;

  return (
    <>
      {/* Sahne içi kazı dokunmatik/fare yakalama katmanı (yalnızca aktif fırçalama aşamasında) */}
      {canStudentBrush && (
        <div
          aria-label="Kazı çukuru fırça alanı"
          data-testid="gobeklitepe-pit-dig-surface"
          onPointerDown={handleDigPointerDown}
          onPointerMove={handleDigPointerMove}
          onPointerUp={handleDigPointerUp}
          onPointerCancel={handleDigPointerUp}
          onPointerLeave={handleDigPointerLeave}
          className="fixed inset-0 z-20 touch-none cursor-none pointer-events-auto"
        />
      )}

      {/* Fotoğraf flaşı (sahne üstünde kısa beyaz parıltı) */}
      {flashActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-white/85 transition-opacity duration-200"
        />
      )}

      {/* 1. Aşama — Karşılama ve Kısa Tanıtım Konuşma Balonu */}
      {phase === 'INTRO' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 sm:bottom-24 portrait:bottom-auto portrait:top-20 [@media(orientation:landscape)_and_(max-height:500px)]:bottom-2 z-30 flex justify-center px-4">
          <div
            role="dialog"
            aria-label="Selin konuşma balonu"
            className="pointer-events-auto flex w-full max-w-2xl flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#c8985c] bg-[#fffaf0]/95 px-5 py-4 text-[#342012] shadow-2xl backdrop-blur-sm"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                {GOBEKLI_UI_TEXT.speakerSelin}
              </span>
              <p className="mt-0.5 text-sm sm:text-base font-medium leading-relaxed">
                {activeSelinSpeech?.text ?? GOBEKLI_SELIN_SPEECH_LINES['intro-0'].text}
              </p>
            </div>
            <button
              type="button"
              onClick={discovery.advanceIntro}
              className="min-h-[48px] shrink-0 rounded-xl bg-[#0e768a] px-6 py-2.5 text-sm sm:text-base font-bold text-white shadow hover:bg-[#0b5f6f] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
            >
              {GOBEKLI_UI_TEXT.continueButton}
            </button>
          </div>
        </div>
      )}

      {/* 2. Aşama — Üst Yönlendirme Bandı */}
      {(phase === 'WALK_TO_FOX' || phase === 'WALK_TO_TABLE') && (
        <div className="pointer-events-none fixed inset-x-0 top-16 sm:top-4 z-20 flex justify-center px-4">
          <div className="rounded-full border border-[#c8985c] bg-[#2a1d12]/88 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#fff4de] shadow-lg backdrop-blur-sm">
            {phase === 'WALK_TO_FOX'
              ? GOBEKLI_UI_TEXT.walkToFoxHint
              : GOBEKLI_UI_TEXT.walkToTableHint}
          </div>
        </div>
      )}

      {/* 2. Aşama — Tilki Kabartması Yakın Plan Görünümü */}
      {phase === 'FOX_CLOSEUP' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gobeklitepe-fox-title"
          onClick={discovery.closeFoxCloseUp}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e130b]/82 p-4 backdrop-blur-sm pointer-events-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#c8985c] bg-[#f8eedc] text-[#3a2515] shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#dcc29d] bg-[#efe0c4] px-4 py-3">
              <h2 id="gobeklitepe-fox-title" className="font-serif text-lg font-bold">
                {GOBEKLI_UI_TEXT.foxCloseUpTitle}
              </h2>
              <button
                type="button"
                onClick={discovery.closeFoxCloseUp}
                aria-label={GOBEKLI_UI_TEXT.closeButton}
                className="flex size-12 items-center justify-center rounded-xl border border-[#b4844c] bg-[#fff8ea] text-[#3a2515] hover:bg-[#f2dfb9] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>
            <div className="p-4">
              <div className="overflow-hidden rounded-xl border-2 border-[#b4844c] bg-[#d8bc93]">
                <img
                  src={GOBEKLI_SCENE.foxCloseUpUrl}
                  alt="Göbeklitepe dikilitaşı üzerindeki tilki kabartması yakın görünüm"
                  className="mx-auto max-h-[52vh] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={discovery.closeFoxCloseUp}
                  className="min-h-[48px] rounded-xl bg-[#0e768a] px-6 py-2 text-sm font-bold text-white shadow hover:bg-[#0b5f6f] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
                >
                  {GOBEKLI_UI_TEXT.closeButton}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Aşama — Sahne İçi Eğitim Kazısı Üst Başlık ve Eğitim Notu */}
      {phase === 'EXCAVATING' && (
        <div className="pointer-events-none fixed inset-x-0 top-16 sm:top-4 z-30 flex justify-center px-3">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-[#c8985c] bg-[#f8eedc]/95 px-4 py-2 text-[#3a2515] shadow-xl backdrop-blur-sm">
            <div>
              <h2 className="font-serif text-sm sm:text-base font-bold leading-tight">
                {GOBEKLI_EXCAVATION_CONFIG.title}
              </h2>
              <p className="text-[length:calc(11px*var(--a11y-text-scale,1))] sm:text-xs text-[#6b4d30]">
                {GOBEKLI_EXCAVATION_CONFIG.educationalNote}
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-[#c79a63] bg-[#fff8ea] px-3 py-1 text-xs font-bold text-[#5c3d20]">
              <Paintbrush className="size-3.5 text-[#9a6328]" aria-hidden="true" />
              <span>Fırça</span>
              <span
                data-testid="gobeklitepe-reveal-percent"
                className="rounded-full bg-[#e8d2ad] px-2 py-0.5 text-xs font-bold"
              >
                %{revealPercent}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Aşama — Kazı Başlangıcı (Selin örnek fırça talimatı) */}
      {phase === 'EXCAVATING' && !demoDone && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-8 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-2xl flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#c8985c] bg-[#fffaf0]/95 px-5 py-4 text-[#342012] shadow-2xl backdrop-blur-sm">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                {GOBEKLI_UI_TEXT.speakerSelin}
              </span>
              <p className="mt-0.5 text-sm sm:text-base font-medium leading-relaxed">
                {activeSelinSpeech?.text ?? GOBEKLI_SELIN_SPEECH_LINES['excavation-intro'].text}
              </p>
            </div>
            <button
              type="button"
              disabled={demoRunning}
              onClick={() => discovery.runSelinDemoStroke(getBrushRadiusWorld())}
              className="min-h-[48px] shrink-0 rounded-xl bg-[#0e768a] px-6 py-2.5 text-sm sm:text-base font-bold text-white shadow hover:bg-[#0b5f6f] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#0e768a]"
            >
              {GOBEKLI_UI_TEXT.continueButton}
            </button>
          </div>
        </div>
      )}

      {/* 3. Aşama — Aktif Fırçalama Alt İpucu + Klavye Yedek Düğmesi */}
      {canStudentBrush && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 sm:bottom-6 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#c8985c] bg-[#2a1d12]/90 px-4 py-2.5 text-xs sm:text-sm font-medium text-[#fff4de] shadow-xl backdrop-blur-sm">
            <span>{excavationStatusHint}</span>
            <button
              type="button"
              onClick={() => discovery.triggerKeyboardQuickClean(getBrushRadiusWorld())}
              className="min-h-[48px] rounded-lg border border-[#e3b97a] bg-[#8c5a24] px-3 py-1.5 text-xs font-bold text-[#fff8ea] hover:bg-[#a66c2d] focus-visible:outline-2 focus-visible:outline-[#ffe9a8]"
            >
              {keyHintText(GOBEKLI_UI_TEXT.keyboardBrushFallback)}
            </button>
          </div>
        </div>
      )}

      {/* Buluntu yeri kaydedildi bildirimi */}
      {photoSaved && (phase === 'CLOSING' || phase === 'COMPLETED') && (
        <div className="pointer-events-none fixed inset-x-0 top-16 sm:top-4 z-30 flex justify-center px-4">
          <div
            role="status"
            className="rounded-full border border-[#5eead4] bg-[#0f766e]/95 px-4 py-1.5 text-xs sm:text-sm font-bold text-white shadow-lg"
          >
            {GOBEKLI_EXCAVATION_CONFIG.photoSavedNotice}
          </div>
        </div>
      )}

      {/* 4. Aşama — Fotoğraf Çekme İstemi (Kamera normale döndükten sonra) */}
      {phase === 'RECORD_FIND' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-8 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-2xl flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#c8985c] bg-[#fffaf0]/95 px-5 py-4 text-[#342012] shadow-2xl backdrop-blur-sm">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                {GOBEKLI_UI_TEXT.speakerSelin}
              </span>
              <p className="mt-0.5 text-sm sm:text-base font-medium leading-relaxed">
                {activeSelinSpeech?.text ?? GOBEKLI_SELIN_SPEECH_LINES['record-prompt'].text}
              </p>
            </div>
            <button
              type="button"
              onClick={discovery.recordFindPhoto}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#b4651a] px-5 py-2.5 text-sm sm:text-base font-bold text-white shadow hover:bg-[#935012] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
            >
              <Camera className="size-4" aria-hidden="true" />
              <span>{GOBEKLI_UI_TEXT.takePhotoButton}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. Aşama — Selin'in İki Kapanış Cümlesi */}
      {phase === 'CLOSING' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-8 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-2xl flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-[#c8985c] bg-[#fffaf0]/95 px-5 py-4 text-[#342012] shadow-2xl backdrop-blur-sm">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-[#8c5a24]">
                {GOBEKLI_UI_TEXT.speakerSelin}
              </span>
              <p className="mt-0.5 text-sm sm:text-base font-medium leading-relaxed">
                {activeSelinSpeech?.text ?? GOBEKLI_SELIN_SPEECH_LINES['closing-0'].text}
              </p>
            </div>
            <button
              type="button"
              onClick={discovery.advanceClosing}
              className="min-h-[48px] shrink-0 rounded-xl bg-[#0e768a] px-6 py-2.5 text-sm sm:text-base font-bold text-white shadow hover:bg-[#0b5f6f] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
            >
              {GOBEKLI_UI_TEXT.continueButton}
            </button>
          </div>
        </div>
      )}

      {/* 4. Aşama — Tamamlanma Seçenekleri */}
      {phase === 'COMPLETED' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-8 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-2xl flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border-2 border-[#0e768a] bg-[#eef9fb]/95 px-5 py-4 shadow-2xl backdrop-blur-sm">
            <p className="text-sm sm:text-base font-bold text-[#144752]">
              Göbeklitepe keşfi tamamlandı!
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#b4651a] bg-[#fff7e6] px-4 py-2 text-sm font-bold text-[#6e3d0e] hover:bg-[#fde8c3] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                <span>{GOBEKLI_UI_TEXT.replayButton}</span>
              </button>
              <button
                type="button"
                onClick={onReturnCampus}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0e768a] px-5 py-2 text-sm font-bold text-white shadow hover:bg-[#0b5f6f] focus-visible:outline-2 focus-visible:outline-[#0e768a]"
              >
                <span>{GOBEKLI_UI_TEXT.returnClassButton}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hata Ayıklama Katmanı Göstergesi (yalnızca geliştirme modunda F9 ile görünür) */}
      {!import.meta.env.PROD && debugOverlay && (
        <div className="pointer-events-none fixed left-4 top-16 z-50 rounded-lg border border-emerald-400/70 bg-slate-950/85 px-3 py-1.5 text-xs font-mono text-emerald-300 shadow">
          Hata Ayıklama Katmanı Açık (F9 ile kapat)
        </div>
      )}
    </>
  );
}
