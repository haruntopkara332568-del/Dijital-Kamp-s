import MODEL from '@/src/data/saltCrystalModel.json';
import { SALT_CRYSTAL_ASSETS } from '@/src/data/saltCrystal';
import { parseCrystalModel } from './crystalModel';
import { createCrystalScene, multiply, type CrystalView } from './crystalScene';
import { xrSystem, type XrFrame, type XrInputSource, type XrLayerConstructor, type XrSession } from './webxr';

/**
 * Kristali Android'de Chrome'un kendi artırılmış gerçeklik oturumunda (WebXR) masaya koyar.
 *
 * Kamera görüntüsünü tarayıcı gösterir; W3C'nin WebXR Augmented Reality Module kuralına göre görüntü sayfaya
 * verilmez. Sayfa yalnız telefonun konumunu ve bulunan yüzeyin yerini öğrenir, hiçbirini kaydetmez.
 */
export type ArPhase = 'searching' | 'ready' | 'placed';

export interface CrystalArHandle {
  end: () => void;
  resize: (factor: number) => void;
}

interface CrystalArOptions {
  /** Kamera görüntüsünün üstünde kalan yazı ve düğmeler. */
  overlay: HTMLElement;
  onPhase: (phase: ArPhase) => void;
  onEnd: () => void;
}

const SCALE = { min: 0.4, max: 4 } as const;
/** Yüzey normali bu değerin üstündeyse yatay sayılır (duvar elenir). */
const LEVEL = 0.8;
/** Ekranın yarı genişliği 1 birimdir. */
const DRAG_THRESHOLD = 0.06;
const TURN_PER_UNIT = 2.6;

const clampScale = (value: number) => Math.min(SCALE.max, Math.max(SCALE.min, value));

const axesOf = (source: XrInputSource) =>
  source.targetRayMode === 'screen' && source.gamepad && source.gamepad.axes.length >= 2 ? source.gamepad.axes : null;

export async function startCrystalAr({ overlay, onPhase, onEnd }: CrystalArOptions): Promise<CrystalArHandle> {
  const xr = xrSystem();
  if (!xr) throw new DOMException('WebXR yok', 'NotSupportedError');
  // Düğmeye basış hakkı kısa sürer; oturum her şeyden önce istenir.
  const session = await xr.requestSession('immersive-ar', {
    requiredFeatures: ['hit-test'],
    optionalFeatures: ['dom-overlay'],
    domOverlay: { root: overlay },
  });

  // Düğmeye basmak kristali yerinden oynatmasın.
  const keepButtons = (event: Event) => {
    if (event.target instanceof Element && event.target.closest('button')) event.preventDefault();
  };
  overlay.addEventListener('beforexrselect', keepButtons);
  let ended = false;
  session.addEventListener('end', () => {
    ended = true;
    overlay.removeEventListener('beforexrselect', keepButtons);
    onEnd();
  });

  try {
    return await run(session, onPhase);
  } catch (error) {
    // Öğrenci yükleme bitmeden kamerayı kapattıysa bu bir hata değildir.
    if (ended) return { end: () => {}, resize: () => {} };
    await session.end().catch(() => {});
    throw error;
  }
}

async function run(session: XrSession, onPhase: (phase: ArPhase) => void): Promise<CrystalArHandle> {
  onPhase('searching');
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { xrCompatible: true, alpha: true, antialias: true } as WebGLContextAttributes) as
    WebGLRenderingContext | null;
  if (!gl) throw new Error('WebGL yok');
  session.addEventListener('end', () => gl.getExtension('WEBGL_lose_context')?.loseContext());
  const Layer = (window as unknown as { XRWebGLLayer: XrLayerConstructor }).XRWebGLLayer;
  const layer = new Layer(session, gl);
  session.updateRenderState({ baseLayer: layer });

  const response = await fetch(SALT_CRYSTAL_ASSETS.glb);
  if (!response.ok) throw new Error(`Model ${response.status}`);
  const scene = await createCrystalScene(gl, parseCrystalModel(await response.arrayBuffer()), MODEL.sizeMeters);
  const viewer = await session.requestReferenceSpace('viewer');
  const local = await session.requestReferenceSpace('local');
  const hits = await session.requestHitTestSource({ space: viewer });

  let surface: [number, number, number] | null = null;
  let placed: [number, number, number] | null = null;
  let yaw = 0.6;
  let scale = 1;
  let phase: ArPhase = 'searching';
  let eye: readonly [number, number, number] = [0, 0, 0];
  const setPhase = (next: ArPhase) => {
    if (next === phase) return;
    phase = next;
    onPhase(next);
  };

  // Dokunuş: kısa dokunma yer seçer, tek parmakla sürükleme çevirir, iki parmak boyutu değiştirir.
  let touch: { x: number; y: number; travelled: number } | null = null;
  let spread: number | null = null;
  let gesture = false;
  const readTouches = () => {
    const fingers = [...session.inputSources].map(axesOf).filter((axes) => axes !== null);
    if (fingers.length === 0) {
      // Seçim olayı parmak kalkarken, bu kareden önce gelir; sonraki dokunuş temiz başlar.
      gesture = false;
      touch = null;
      spread = null;
      return;
    }
    if (fingers.length >= 2) {
      gesture = true;
      touch = null;
      const next = Math.hypot(fingers[0][0] - fingers[1][0], fingers[0][1] - fingers[1][1]);
      if (spread && next > 0) scale = clampScale(scale * (next / spread));
      spread = next;
      return;
    }
    spread = null;
    const [x, y] = fingers[0];
    if (touch) {
      const travelled = touch.travelled + Math.hypot(x - touch.x, y - touch.y);
      if (travelled > DRAG_THRESHOLD) gesture = true;
      if (gesture && placed) yaw += (x - touch.x) * TURN_PER_UNIT;
      touch = { x, y, travelled };
    } else {
      touch = { x, y, travelled: 0 };
    }
  };
  session.addEventListener('select', () => {
    if (gesture || !surface) return;
    if (!placed) {
      // İki yüzü birden görünsün diye kristal öğrenciye köşesini döner.
      yaw = Math.atan2(eye[0] - surface[0], eye[2] - surface[2]) + 0.6;
    }
    placed = surface;
    setPhase('placed');
  });

  const onFrame = (_time: number, frame: XrFrame) => {
    session.requestAnimationFrame(onFrame);
    readTouches();
    surface = null;
    for (const hit of frame.getHitTestResults(hits)) {
      const pose = hit.getPose(local);
      if (!pose || pose.transform.matrix[5] < LEVEL) continue;
      const { x, y, z } = pose.transform.position;
      surface = [x, y, z];
      break;
    }
    if (!placed) setPhase(surface ? 'ready' : 'searching');

    gl.bindFramebuffer(gl.FRAMEBUFFER, layer.framebuffer);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const pose = frame.getViewerPose(local);
    if (!pose) return;
    for (const view of pose.views) {
      const viewport = layer.getViewport(view);
      if (!viewport) continue;
      gl.viewport(viewport.x, viewport.y, viewport.width, viewport.height);
      const { x, y, z } = view.transform.position;
      eye = [x, y, z];
      const camera: CrystalView = {
        viewProjection: multiply(view.projectionMatrix, view.transform.inverse.matrix), eye,
      };
      if (placed) scene.drawCrystal(camera, placed, yaw, scale);
      else if (surface) scene.drawRing(camera, surface);
    }
  };
  session.requestAnimationFrame(onFrame);

  return {
    end: () => { void session.end().catch(() => {}); },
    resize: (factor) => { scale = clampScale(scale * factor); },
  };
}
