import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, RefreshCw, Volume2 } from 'lucide-react';
import { useOptionalCampus } from '@/src/app/CampusProviders';
import { FullscreenButton } from '@/src/components/FullscreenButton';
import {
  SKY_FIGURES, SKY_PHOTOS, SKY_STOPS,
  type SkyFigureId, type SkyPhoto, type SkyPhotoId, type SkyPoint,
} from '@/src/data/skyPainterContent';
import { useModalFocus } from '@/src/hooks/useModalFocus';
import { useTourNarration } from '@/src/features/virtual-tours/useTourNarration';
import { useCalmMode } from '@/src/services/accessibilityRuntime';
import { skyCamera } from '../skyCamera';
import './skyPainter.css';
import { RECORDED_VOICE_CREDIT } from '@/src/data/recordedVoices';
import { skyPainterVoiceLines } from '@/src/data/recordedVoiceCatalog';

/** Kayıtlı sesi olan anlatım cümleleri: akıllı tahtada Türkçe konuşma motoru olmasa da duyulur. */
const SKY_VOICE_LINES = skyPainterVoiceLines();

const PHOTO_IDS = Object.keys(SKY_PHOTOS) as SkyPhotoId[];
/** Dokunma alanı ekranda en az bu kadardır. */
const MIN_HIT_PX = 56;

export interface SkyPainterModalProps {
  onClose: () => void;
}

function hitBox(points: readonly SkyPoint[], scale: number) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const span = (values: number[]) => {
    const start = Math.min(...values);
    const size = Math.max(Math.max(...values) - start + 40, MIN_HIT_PX / scale);
    return { start: (start + Math.max(...values) - size) / 2, size };
  };
  const h = span(xs);
  const v = span(ys);
  return { left: h.start, top: v.start, width: h.size, height: v.size };
}

/** Seçilen şekli altın rengiyle çizer. Çizgi kalınlığı ekranda hep aynı görünür. */
function SkyDrawing({ photo, points, scale }: { photo: SkyPhoto; points: readonly SkyPoint[]; scale: number }) {
  return (
    <svg className="sky-drawing" viewBox={`0 0 ${photo.width} ${photo.height}`} aria-hidden="true">
      {points.length > 1 ? (
        <>
          <polyline className="sky-line" pathLength={1} strokeWidth={Math.min(6 / scale, 9)} points={points.map((p) => p.join(',')).join(' ')} />
          {points.map(([x, y], index) => <circle key={index} className="sky-star" cx={x} cy={y} r={Math.min(6 / scale, 10)} />)}
        </>
      ) : (
        <circle className="sky-halo" cx={points[0][0]} cy={points[0][1]} r={90 / scale} strokeWidth={4 / scale} />
      )}
    </svg>
  );
}

/**
 * Yerden Göklere — Yıldızlar ve Takımyıldızları bölümünün "Gökyüzünün Ressamı" etkinliği.
 * Panel ve bilgi yazısı yoktur: gökyüzü bütün ekranı kaplar, bilgi sesle verilir. Yazı yalnız
 * ses kapalıyken ya da cihazda Türkçe ses yokken tek satır olarak çıkar.
 */
export function SkyPainterModal({ onClose }: SkyPainterModalProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  useModalFocus(rootRef);
  const [view, setView] = useState({ width: 1280, height: 720 });
  const [stopIndex, setStopIndex] = useState(0);
  const [drawing, setDrawing] = useState<{ figure: SkyFigureId | null; turn: number }>({ figure: SKY_STOPS[0].figure, turn: 0 });
  const [loaded, setLoaded] = useState<Partial<Record<SkyPhotoId, 'ok' | 'error'>>>({});
  const [retry, setRetry] = useState(0);
  const calm = useCalmMode();
  const speechEnabled = useOptionalCampus()?.state.speechEnabled ?? true;
  const { speak, stop: stopSpeech, speakingId, unavailable, voicesReady, recordedPlaying } = useTourNarration(SKY_VOICE_LINES);

  const stop = SKY_STOPS[stopIndex];
  const photoState = loaded[stop.photo];
  const silent = !speechEnabled || unavailable;
  const narration = drawing.figure ? SKY_FIGURES[drawing.figure].narration : stop.narration;

  const goTo = useCallback((index: number) => {
    const next = SKY_STOPS[index];
    if (!next) return;
    setStopIndex(index);
    setDrawing(({ turn }) => ({ figure: next.figure, turn: turn + 1 }));
  }, []);

  const replay = () => setDrawing(({ figure, turn }) => ({ figure, turn: turn + 1 }));

  const touchFigure = (figure: SkyFigureId) => {
    const target = SKY_STOPS.findIndex((item) => item.photo === stop.photo && item.figure === figure);
    // Serbest durakta kadraj değişmez; çocuk bütün gökyüzünü görmeye devam eder.
    if (stop.figure && target >= 0) goTo(target);
    else setDrawing(({ turn }) => ({ figure, turn: turn + 1 }));
  };

  // Her durakta ve her dokunuşta anlatım baştan okunur.
  useEffect(() => {
    if (photoState !== 'ok' || silent || !voicesReady) return;
    speak(`${stopIndex}-${drawing.turn}`, narration);
    return stopSpeech;
  }, [drawing.turn, narration, photoState, silent, speak, stopIndex, stopSpeech, voicesReady]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      if (root.clientWidth && root.clientHeight) setView({ width: root.clientWidth, height: root.clientHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Esc kapatır, ok tuşları durak değiştirir; tuşlar arkadaki kampüse geçmez.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') return;
      event.stopPropagation();
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') goTo(stopIndex + 1);
      else if (event.key === 'ArrowLeft') goTo(stopIndex - 1);
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [goTo, onClose, stopIndex]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Gökyüzünün Ressamı"
      tabIndex={-1}
      data-testid="sky-painter-overlay"
      data-stop={stop.id}
      data-calm={calm}
      className="sky-painter outline-none"
    >
      {PHOTO_IDS.map((id) => {
        // Öbür fotoğraflar ilk fotoğraf geldikten sonra arkadan yüklenir.
        if (id !== stop.photo && !loaded[SKY_STOPS[0].photo]) return null;
        const photo = SKY_PHOTOS[id];
        const active = id === stop.photo;
        // Görünmeyen fotoğraf, kendisine gelinecek ilk durağın kadrajında bekler.
        const camera = skyCamera(view, photo, (active ? stop : SKY_STOPS.find((item) => item.photo === id)!).focus);
        const gap = photo.height * camera.scale < view.height - 1 ? 'y' : photo.width * camera.scale < view.width - 1 ? 'x' : undefined;
        const points = drawing.figure && photo.lines[drawing.figure];
        return (
          <div key={id} className="sky-photo" data-active={active} inert={!active} style={{ background: `linear-gradient(${photo.edges[0]} 35%, ${photo.edges[1]} 65%)` }}>
            <div
              className="sky-photo-camera"
              data-gap={gap}
              style={{
                width: photo.width,
                height: photo.height,
                transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`,
                ['--sky-scale' as string]: camera.scale,
              }}
            >
              <img
                key={retry}
                src={photo.src}
                alt=""
                draggable={false}
                onLoad={() => setLoaded((state) => ({ ...state, [id]: 'ok' }))}
                onError={() => setLoaded((state) => ({ ...state, [id]: 'error' }))}
              />
              {active && photoState === 'ok' && (
                <>
                  {points && <SkyDrawing key={`${drawing.figure}-${drawing.turn}`} photo={photo} points={points} scale={camera.scale} />}
                  {(Object.entries(photo.lines) as [SkyFigureId, readonly SkyPoint[]][]).map(([figure, linePoints]) => (
                    <button
                      key={figure}
                      type="button"
                      className="sky-hit"
                      style={hitBox(linePoints, camera.scale)}
                      aria-label={SKY_FIGURES[figure].name}
                      data-testid={`sky-figure-${figure}`}
                      onClick={() => touchFigure(figure)}
                    />
                  ))}
                </>
              )}
            </div>
          </div>
        );
      })}

      {!photoState && (
        <div role="status" className="absolute inset-0 z-[1] flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-[#fbbf24]" aria-hidden="true" />
          <span className="sr-only">Gökyüzünün Ressamı hazırlanıyor…</span>
        </div>
      )}
      {photoState === 'error' && (
        <div role="alert" className="absolute inset-0 z-[1] flex flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="max-w-md text-base font-semibold text-[#fef3c7]">Gökyüzü fotoğrafı yüklenemedi.</p>
          <button
            type="button"
            onClick={() => { setLoaded({}); setRetry((value) => value + 1); }}
            className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-[#0369a1] px-5 py-2.5 text-sm font-bold text-white"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Yeniden dene</span>
          </button>
        </div>
      )}

      <button type="button" onClick={onClose} aria-label="Gözlemevine Dön" data-testid="sky-painter-close-btn" className="sky-round-btn sky-exit">
        <ArrowLeft className="h-6 w-6" aria-hidden="true" />
      </button>
      <FullscreenButton showText={false} className="sky-fullscreen phone:hidden" />

      {/* Ekran okuyucu durağı duyurur; görünen yazı yalnız ses yokken çıkar. */}
      <p className="sr-only" aria-live="polite">{drawing.figure ? SKY_FIGURES[drawing.figure].name : 'Bir takımyıldızı seç'}</p>
      {silent && photoState === 'ok' && <p className="sky-caption" data-testid="sky-caption">{narration}</p>}
      {recordedPlaying && <p className="voice-credit">{RECORDED_VOICE_CREDIT}</p>}

      <div className="sky-controls">
        <button type="button" className="sky-round-btn" aria-label="Önceki" disabled={stopIndex === 0} style={{ visibility: stopIndex ? 'visible' : 'hidden' }} onClick={() => goTo(stopIndex - 1)}>
          <ChevronLeft className="h-8 w-8" aria-hidden="true" />
        </button>
        <button type="button" className="sky-round-btn" aria-label="Yeniden dinle" data-speaking={speakingId !== null} onClick={replay}>
          <Volume2 className="h-7 w-7" aria-hidden="true" />
        </button>
        <button type="button" className="sky-round-btn" aria-label="Sonraki" disabled={stopIndex === SKY_STOPS.length - 1} style={{ visibility: stopIndex < SKY_STOPS.length - 1 ? 'visible' : 'hidden' }} onClick={() => goTo(stopIndex + 1)}>
          <ChevronRight className="h-8 w-8" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
