import { useEffect, useRef, useState } from 'react';
import { createWebGlEarth, loadEarthMaps } from '../engine/earthExplorerScene';
import { drawStarfield } from '../engine/starfield';
import { CelestialGlobeCanvas, type CelestialGlobeCanvasProps } from './CelestialGlobeCanvas';

/** WebGL katmanı ekran çözünürlüğünde (devicePixelRatio, en fazla 1,75) çizilir. */
const MAX_PIXEL_RATIO = 1.75;
/** WebGL Dünya yarıçapı: min(genişlik, yükseklik) × 0,435 × zoom (earthExplorerScene.earthRadius). */
const GL_RADIUS_FACTOR = 0.435;

type EarthRenderer = NonNullable<ReturnType<typeof createWebGlEarth>>;
type Mode = 'loading' | 'gl' | 'cpu';

export type EarthGlobeProps = Omit<CelestialGlobeCanvasProps, 'bodyId' | 'drawBody' | 'pixelRatio' | 'lightingMode'> & {
  /** Ekranda gösterilen kenar uzunluğu (CSS piksel). Verilmezse size kullanılır. */
  displaySize?: number;
};

/**
 * Gerçek Dünya dokularıyla (yüzey, bulut, gece ışıkları) WebGL ile çizilen küre.
 * Işık yönü CelestialGlobeCanvas ile aynı sistemdedir: x sağ, y AŞAĞI, z izleyiciye doğru.
 * WebGL açılamaz veya doku yüklenemezse eski CPU çizicisine (CelestialGlobeCanvas) düşer; kullanıcıya hata gösterilmez.
 */
export function EarthGlobe({
  size,
  displaySize,
  rotY = 0,
  rotX = 0.12,
  zoom = 1,
  showStarfield = true,
  lightDirection = { x: -1, y: 0, z: 0 },
  isLightOn = true,
  className = '',
  ...rest
}: EarthGlobeProps) {
  const host = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<EarthRenderer | null>(null);
  const [mode, setMode] = useState<Mode>('loading');
  const shown = displaySize ?? size;
  const pixelRatio = Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1, 2);

  // WebGL: tuval her bağlanmada yeniden oluşturulur; kaldırılınca doku, program ve bağlam serbest kalır.
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
    element.prepend(canvas);
    let closed = false;

    function fallBack(event?: Event) {
      event?.preventDefault();
      if (closed) return;
      renderer.current?.dispose();
      renderer.current = null;
      canvas.hidden = true;
      setMode('cpu');
    }

    canvas.addEventListener('webglcontextlost', fallBack);
    void loadEarthMaps().then((maps) => {
      if (closed) return;
      const created = maps ? createWebGlEarth(canvas, maps) : null;
      if (!created) {
        fallBack();
        return;
      }
      renderer.current = created;
      setMode('gl');
    });

    return () => {
      closed = true;
      canvas.removeEventListener('webglcontextlost', fallBack);
      renderer.current?.dispose();
      renderer.current = null;
      canvas.remove();
    };
  }, []);

  const radiusFactor = Math.min(0.485, (showStarfield ? 0.34 : 0.44) * zoom);
  const { x: lightX, y: lightY, z: lightZ } = lightDirection;

  useEffect(() => {
    if (mode !== 'gl') return;
    // CelestialGlobeCanvas'ta y aşağı doğrudur; WebGL'de yukarı doğru.
    const length = Math.hypot(lightX, lightY, lightZ) || 1;
    renderer.current?.draw({
      width: shown,
      height: shown,
      pose: { rotX, rotY, zoom: radiusFactor / GL_RADIUS_FACTOR },
      cutaway: false,
      separation: 0,
      layer: -1,
      light: [lightX / length, -lightY / length, lightZ / length],
      lit: isLightOn,
      maxScale: MAX_PIXEL_RATIO,
    });
  }, [mode, shown, rotX, rotY, radiusFactor, lightX, lightY, lightZ, isLightOn]);

  useEffect(() => {
    const canvas = backdrop.current;
    if (mode !== 'gl' || !canvas || !showStarfield) return;
    const backing = Math.max(1, Math.round(size * pixelRatio));
    canvas.width = backing;
    canvas.height = backing;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(backing / size, 0, 0, backing / size, 0, 0);
    drawStarfield(ctx, size, size);
  }, [mode, showStarfield, size, pixelRatio]);

  const cpu = mode === 'cpu';
  return (
    <div
      ref={host}
      data-testid="earth-globe"
      data-renderer={mode}
      className={'relative isolate overflow-hidden ' + className}
      style={{ width: shown, height: shown }}
    >
      {mode === 'gl' && showStarfield && (
        <canvas ref={backdrop} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 0 }} />
      )}
      <CelestialGlobeCanvas
        {...rest}
        bodyId="earth"
        size={size}
        displaySize={shown}
        rotY={rotY}
        rotX={rotX}
        zoom={zoom}
        showStarfield={showStarfield}
        lightingMode="directional"
        lightDirection={lightDirection}
        isLightOn={isLightOn}
        drawBody={cpu}
        pixelRatio={cpu ? 1 : pixelRatio}
        className="absolute inset-0 z-[2]"
      />
    </div>
  );
}
