import { useEffect, useRef, useState } from 'react';
import 'pannellum/build/pannellum.js';
import 'pannellum/build/pannellum.css';
import './virtualTour.css';
import {
  arrowLabel, toDataYaw, toViewerYaw, type TourArrow, type TourInfo, type TourStop, type VirtualTour,
} from '@/src/data/virtualTours';
import { resolveStopImage } from './panoramaSource';
import type { PannellumHotSpot, PannellumSceneConfig, PannellumViewer } from './pannellum';
import { reducedMotionQuery } from '@/src/services/accessibilityRuntime';

/** Her durak yaw 0° ve pitch 0° yönüne bakarak açılır. Dikey ekranda yatay açı daraltılır,
 * yoksa yerdeki ok ile bilgi noktası birbirine yaklaşır. */
const defaultHfov = (element: HTMLElement | null) => {
  if (!element) return 100;
  if (element.clientWidth < element.clientHeight) return 70;
  // Alçak yatay ekran (telefon yatay): yerdeki ok ekranın altına kaçmasın.
  return element.clientHeight < 500 ? 120 : 100;
};
const TRANSITION_MS = 700;
const FULL_SPHERE: Partial<PannellumSceneConfig> = {
  haov: 360, vaov: 180, vOffset: 0, minYaw: -180, maxYaw: 180, minPitch: -85, maxPitch: 85, minHfov: 50, maxHfov: 120,
  avoidShowingBackground: false,
};

/** Düz fotoğraf: görüntü yalnız fotoğrafın içinde gezilir, dışındaki boşluk gösterilmez. */
function sceneFrame(stop: TourStop): Partial<PannellumSceneConfig> {
  if (!stop.photo) return FULL_SPHERE;
  const { haov, vaov } = stop.photo;
  return {
    haov, vaov, vOffset: 0,
    minYaw: -haov / 2, maxYaw: haov / 2, minPitch: -vaov / 2, maxPitch: vaov / 2,
    minHfov: Math.min(30, haov), maxHfov: Math.min(120, haov), avoidShowingBackground: true,
  };
}

/** Açılış yakınlığı fotoğrafın genişliğini aşmaz. */
const openingHfov = (stop: TourStop, element: HTMLElement | null) =>
  stop.photo ? Math.min(defaultHfov(element), stop.photo.haov) : defaultHfov(element);
const ZOOM_IN_DEGREES = 30;

export interface PanoramaApi {
  orientationSupported(): boolean;
  orientationActive(): boolean;
  toggleOrientation(): void;
}

interface PanoramaViewerProps {
  tour: VirtualTour;
  stopId: string;
  onArrow: (arrow: TourArrow) => void;
  onInfo: (info: TourInfo) => void;
  /** Ayar modu: tıklanan noktanın açıları (veri dosyası kuralıyla). */
  onPick?: (coords: { yaw: number; pitch: number }) => void;
  onPlaceholderChange: (placeholder: boolean) => void;
  /** WebGL yok veya görüntüleyici açılamadı: oklar ve bilgi noktaları başka yoldan sunulmalı. */
  onUnavailable: () => void;
  apiRef?: React.RefObject<PanoramaApi | null>;
}

const reducedMotion = () => reducedMotionQuery().matches ?? false;

/** Etkinleştirilebilir düğmelerin panorama sürüklemesini başlatmasını önler. */
function isolatePointer(element: HTMLElement) {
  for (const type of ['mousedown', 'pointerdown', 'touchstart', 'dblclick'] as const) {
    element.addEventListener(type, (event) => event.stopPropagation(), { passive: true });
  }
}

function arrowHotSpot(tour: VirtualTour, arrow: TourArrow, onActivate: () => void): PannellumHotSpot {
  return {
    id: 'ok-' + arrow.to,
    pitch: arrow.pitch,
    yaw: toViewerYaw(arrow.yaw),
    cssClass: 'tour-hotspot',
    createTooltipFunc: (div) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tour-arrow';
      const label = arrowLabel(tour, arrow.to);
      button.setAttribute('aria-label', label + ' durağına git');
      button.innerHTML =
        '<span class="tour-arrow-icon" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64">' +
        '<path d="M32 6 58 40H42v18H22V40H6Z" fill="currentColor" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/></svg></span>';
      const text = document.createElement('span');
      text.className = 'tour-arrow-label';
      text.textContent = label;
      button.appendChild(text);
      button.addEventListener('click', onActivate);
      isolatePointer(button);
      div.appendChild(button);
    },
  };
}

function infoHotSpot(info: TourInfo, onActivate: () => void): PannellumHotSpot {
  return {
    id: 'bilgi-' + info.id,
    pitch: info.pitch,
    yaw: toViewerYaw(info.yaw),
    cssClass: 'tour-hotspot',
    createTooltipFunc: (div) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tour-info';
      button.setAttribute('aria-label', 'Bilgi: ' + info.title);
      button.title = info.title;
      button.innerHTML = '<span aria-hidden="true">i</span>';
      button.addEventListener('click', onActivate);
      isolatePointer(button);
      div.appendChild(button);
    },
  };
}

export function PanoramaViewer({ tour, stopId, onArrow, onInfo, onPick, onPlaceholderChange, onUnavailable, apiRef }: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<PannellumViewer | null>(null);
  const handlers = useRef({ onArrow, onInfo, onPick, onPlaceholderChange, onUnavailable });
  useEffect(() => {
    handlers.current = { onArrow, onInfo, onPick, onPlaceholderChange, onUnavailable };
  });
  const sequence = useRef(0);
  // Perde ve yükleme göstergesi, gösterilen durak yüklenene kadar açık kalır.
  const [loadedStopId, setLoadedStopId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = loadedStopId !== stopId && !failed;
  const veiled = loading;

  // Durak değişince: perde iner (gerekirse kısa yakınlaşmayla), görsel çözülür, durak yüklenir.
  useEffect(() => {
    const token = ++sequence.current;
    const viewer = viewerRef.current;
    const stop = tour.stops.find(({ id }) => id === stopId);
    if (!stop) return;
    if (viewer && !reducedMotion()) {
      viewer.setHfov(Math.max(50, viewer.getHfov() - ZOOM_IN_DEGREES), TRANSITION_MS);
    }
    const wait = viewer ? new Promise((resolve) => window.setTimeout(resolve, TRANSITION_MS)) : Promise.resolve();

    void Promise.all([resolveStopImage(tour, stopId), wait]).then(([source]) => {
      if (token !== sequence.current) return;
      handlers.current.onPlaceholderChange(source.placeholder);
      const hotSpots = [
        ...stop.arrows.map((arrow) => arrowHotSpot(tour, arrow, () => handlers.current.onArrow(arrow))),
        ...stop.infos.map((info) => infoHotSpot(info, () => handlers.current.onInfo(info))),
      ];
      const scene: PannellumSceneConfig = {
        type: 'equirectangular', panorama: source.url, yaw: 0, pitch: 0, hfov: openingHfov(stop, containerRef.current), hotSpots,
        ...sceneFrame(stop),
      };
      const current = viewerRef.current;
      if (current) {
        current.addScene(stopId, scene);
        current.loadScene(stopId, 0, 0, openingHfov(stop, containerRef.current));
        return;
      }
      const container = containerRef.current;
      const pannellum = window.pannellum;
      if (!container || !pannellum) {
        setFailed(true);
        handlers.current.onUnavailable();
        return;
      }
      try {
        const created = pannellum.viewer(container, {
          default: { firstScene: stopId, sceneFadeDuration: 0 },
          scenes: { [stopId]: scene },
          autoLoad: true,
          showControls: false,
          keyboardZoom: true,
          mouseZoom: true,
          doubleClickZoom: false,
          compass: false,
          minHfov: 50,
          maxHfov: 120,
          minPitch: -85,
          maxPitch: 85,
          orientationOnByDefault: false,
          backgroundColor: [0.06, 0.09, 0.16],
        });
        created.on('load', () => setLoadedStopId(created.getScene()));
        created.on('error', () => {
          setFailed(true);
          handlers.current.onUnavailable();
        });
        created.on('mouseup', (event) => {
          const pick = handlers.current.onPick;
          if (!pick || !event) return;
          const [pitch, yaw] = created.mouseEventToCoords(event);
          pick({ yaw: Math.round(toDataYaw(yaw) * 10) / 10, pitch: Math.round(pitch * 10) / 10 });
        });
        viewerRef.current = created;
      } catch {
        setFailed(true);
        handlers.current.onUnavailable();
      }
    });
  }, [stopId, tour]);

  // Sonraki durağın görseli arka planda hazırlanır; daha ötesi yüklenmez.
  useEffect(() => {
    if (loading) return;
    const index = tour.stops.findIndex(({ id }) => id === stopId);
    const next = tour.stops[index + 1];
    if (next) void resolveStopImage(tour, next.id);
  }, [loading, stopId, tour]);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      orientationSupported: () => viewerRef.current?.isOrientationSupported() ?? false,
      orientationActive: () => viewerRef.current?.isOrientationActive() ?? false,
      toggleOrientation: () => {
        const viewer = viewerRef.current;
        if (!viewer) return;
        if (viewer.isOrientationActive()) viewer.stopOrientation();
        else viewer.startOrientation();
      },
    };
    return () => { apiRef.current = null; };
  }, [apiRef]);

  useEffect(() => () => {
    sequence.current++;
    viewerRef.current?.destroy();
    viewerRef.current = null;
  }, []);

  return (
    <div className="absolute inset-0">
      <div
        ref={containerRef}
        tabIndex={0}
        role="application"
        aria-roledescription="360° görüntü"
        aria-label="360° görüntü. Ok tuşlarıyla etrafına bak, Tab ile oklara ve bilgi noktalarına geç."
        className="tour-panorama absolute inset-0"
      />
      <div
        aria-hidden="true"
        className={'pointer-events-none absolute inset-0 bg-[#0f172a] transition-opacity ease-out motion-reduce:duration-300 ' +
          (veiled ? 'opacity-100' : 'opacity-0')}
        style={{ transitionDuration: TRANSITION_MS + 'ms' }}
      />
      {loading && !failed && (
        <div role="status" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
          <span className="tour-spinner" aria-hidden="true" />
          <span className="text-lg font-semibold">Yükleniyor…</span>
        </div>
      )}
      {failed && (
        <div role="alert" className="absolute inset-0 flex items-center justify-center p-6">
          <p className="max-w-md rounded-2xl bg-black/75 px-5 py-4 text-center text-lg text-white">
            Bu cihaz 360° görüntüyü gösteremiyor. Bilgi kartları ve görevler yine kullanılabilir.
          </p>
        </div>
      )}
    </div>
  );
}
