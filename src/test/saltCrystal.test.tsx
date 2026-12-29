import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MODEL from '@/src/data/saltCrystalModel.json';
import { SALT_CRYSTAL_ASSETS, SALT_CRYSTAL_TEXT as T } from '@/src/data/saltCrystal';
import { arFailed, detectArViewer, sceneViewerHref } from '@/src/features/salt-crystal/augmentedReality';
import { startCrystalAr, type ArPhase } from '@/src/features/salt-crystal/crystalArSession';
import { visibleFaceCount } from '@/src/features/salt-crystal/drawSaltCrystal';
import { SaltCrystalPage } from '@/src/features/salt-crystal/SaltCrystalPage';

const LIVE = 'https://kampus.haruntopkara.com';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const file = (path: string) => readFileSync('public' + path);

function readGlb() {
  const data = file(SALT_CRYSTAL_ASSETS.glb);
  const jsonLength = data.readUInt32LE(12);
  return { data, json: JSON.parse(data.subarray(20, 20 + jsonLength).toString('utf8')), bin: data.subarray(28 + jsonLength) };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Tuz kristali modeli', () => {
  it('GLB: geçerli başlık, saydam malzeme ve metre cinsinden avuç içi boyunda küp', () => {
    const { data, json, bin } = readGlb();
    expect(data.toString('latin1', 0, 4)).toBe('glTF');
    expect(data.readUInt32LE(4)).toBe(2);
    expect(data.readUInt32LE(8)).toBe(data.length);
    expect(bin.length).toBe(json.buffers[0].byteLength);
    expect(json.materials).toHaveLength(2); // Scene Viewer en çok iki saydam malzeme önerir.
    expect(json.materials.every((material: { alphaMode: string }) => material.alphaMode === 'BLEND')).toBe(true);
    const positions = json.meshes.map((mesh: { primitives: { attributes: { POSITION: number } }[] }) =>
      json.accessors[mesh.primitives[0].attributes.POSITION]);
    for (const axis of [0, 1, 2]) {
      const min = Math.min(...positions.map((p: { min: number[] }) => p.min[axis]));
      const max = Math.max(...positions.map((p: { max: number[] }) => p.max[axis]));
      expect(max - min).toBeCloseTo(MODEL.sizeMeters, 5);
      if (axis === 1) expect(min).toBeCloseTo(0, 6); // Kristal masanın üstünde durur, içine batmaz.
    }
  });

  it('GLB: her üçgen, normaliyle aynı yöne bakar', () => {
    const { json, bin } = readGlb();
    for (const { primitives: [primitive] } of json.meshes) {
      const read = (index: number) => {
        const accessor = json.accessors[index];
        const start = json.bufferViews[accessor.bufferView].byteOffset;
        return { count: accessor.count as number, start };
      };
      const indices = read(primitive.indices);
      const vec = (view: { start: number }, i: number) => [0, 4, 8].map((o) => bin.readFloatLE(view.start + i * 12 + o));
      const [position, normal] = [read(primitive.attributes.POSITION), read(primitive.attributes.NORMAL)];
      for (let i = 0; i < indices.count; i += 3) {
        const ids = [0, 1, 2].map((k) => bin.readUInt16LE(indices.start + (i + k) * 2));
        const [a, b, c] = ids.map((id) => vec(position, id));
        const [u, v] = [b.map((x, k) => x - a[k]), c.map((x, k) => x - a[k])];
        const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const n = vec(normal, ids[0]);
        expect(cross.reduce((sum, x, k) => sum + x * n[k], 0)).toBeGreaterThan(0);
      }
    }
  });

  it('USDZ: sıkıştırılmamış ve dosya verileri 64 baytın katında başlar', () => {
    const data = file(SALT_CRYSTAL_ASSETS.usdz);
    const names: string[] = [];
    for (let at = 0; data.readUInt32LE(at) === 0x04034b50;) {
      const [method, size] = [data.readUInt16LE(at + 8), data.readUInt32LE(at + 18)];
      const [nameLength, extraLength] = [data.readUInt16LE(at + 26), data.readUInt16LE(at + 28)];
      const start = at + 30 + nameLength + extraLength;
      expect(method).toBe(0);
      expect(start % 64).toBe(0);
      names.push(data.toString('utf8', at + 30, at + 30 + nameLength));
      if (names.length === 1) expect(data.toString('utf8', start, start + 9)).toBe('#usda 1.0');
      at = start + size;
    }
    expect(names).toEqual(['tuz-kristali.usda', 'dokular/yuz.png']);
  });

  it('ekrandaki küpün her duruşta en çok üç yüzü görünür', () => {
    expect(visibleFaceCount({ yaw: 0, pitch: 0 })).toBe(1);
    expect(visibleFaceCount({ yaw: 0.6, pitch: 0 })).toBe(2);
    expect(visibleFaceCount({ yaw: 0.6, pitch: 0.45 })).toBe(3);
  });
});

describe('Kristali masaya koyma', () => {
  it('cihaza göre görüntüleyici seçer', () => {
    expect(detectArViewer(ANDROID, false)).toBe('scene-viewer');
    expect(detectArViewer('Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0', false)).toBeNull();
    expect(detectArViewer('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1', true)).toBe('quick-look');
    expect(detectArViewer('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0.0.0', false)).toBeNull();
  });

  it('Android bağlantısı modeli, kamera kipini ve açılamazsa dönülecek sayfayı taşır', () => {
    const href = sceneViewerHref(LIVE);
    expect(href).toMatch(/^intent:\/\/arvr\.google\.com\/scene-viewer\/1\.0\?file=https%3A%2F%2Fkampus\.haruntopkara\.com%2Far%2Ftuz-kristali\.glb&/);
    expect(href).toContain('mode=ar_preferred');
    expect(href).toContain('package=com.google.android.googlequicksearchbox;');
    expect(href).toContain(`S.browser_fallback_url=${encodeURIComponent(LIVE + '/tuz-kristali?ar=yok')};end;`);
    expect(arFailed('?ar=yok')).toBe(true);
    expect(arFailed('')).toBe(false);
  });

  it('bilgisayarda düğme yerine açıklama ve kısa adres görünür', () => {
    render(<MemoryRouter><SaltCrystalPage /></MemoryRouter>);
    expect(screen.queryByRole('link', { name: T.ar.button })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: T.ar.button })).not.toBeInTheDocument();
    expect(screen.getByText(T.ar.address)).toBeVisible();
    expect(screen.getByRole('link', { name: T.backToCampus })).toHaveAttribute('href', '/');
  });

  const onAndroid = (xr?: object) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID);
    vi.stubGlobal('navigator', Object.create(navigator, xr ? { xr: { value: xr } } : {}));
    render(<MemoryRouter><SaltCrystalPage /></MemoryRouter>);
  };

  it('Chrome destekliyorsa düğme kamerayı sayfanın içinde açar, Google uygulamasına gitmez', async () => {
    const requestSession = vi.fn().mockRejectedValue(new DOMException('izin yok', 'NotAllowedError'));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    onAndroid({ isSessionSupported: async () => true, requestSession });
    fireEvent.click(await screen.findByRole('button', { name: 'Kristali Masaya Koy' }));
    expect(requestSession).toHaveBeenCalledWith('immersive-ar', expect.objectContaining({ requiredFeatures: ['hit-test'] }));
    expect(await screen.findByRole('alert')).toHaveTextContent(`${T.ar.failedPermission} (Hata kodu: NotAllowedError)`);
    expect(screen.getByRole('button', { name: 'Kristali Masaya Koy' })).toBeEnabled();
    expect(screen.queryByRole('link', { name: 'Kristali Masaya Koy' })).not.toBeInTheDocument();
  });

  it('telefon desteklemiyorsa düğme yerine açıklama görünür', async () => {
    onAndroid({ isSessionSupported: async () => false });
    expect(await screen.findByText(T.ar.unsupported)).toBeVisible();
    expect(screen.queryByText('Kristali Masaya Koy')).not.toBeInTheDocument();
  });

  it('WebXR olmayan tarayıcıda Google görüntüleyicisi ve Chrome önerisi görünür', async () => {
    onAndroid();
    expect(await screen.findByRole('link', { name: 'Kristali Masaya Koy' })).toHaveAttribute('href', sceneViewerHref(window.location.origin));
    expect(screen.getByText(T.ar.otherBrowser)).toBeVisible();
  });
});

describe('Kamera oturumu', () => {
  const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const transform = (x: number, y: number, z: number, matrix = identity) => {
    const result = { matrix, position: { x, y, z } } as { matrix: Float32Array; position: object; inverse?: object };
    result.inverse = result;
    return result;
  };

  async function openSession() {
    let hit: ReturnType<typeof transform> | null = null;
    let onFrame: ((time: number, frame: object) => void) | undefined;
    const models: Float32Array[] = [];
    // Çizim çağrıları sayılır; gerçek çizim ayrıca başsız WebGL ile görüntü olarak incelendi.
    const calls = { elements: 0, strips: 0 };
    let drawError = 0;
    let hitFails = false;
    const gl = new Proxy({} as Record<string, unknown>, {
      get: (_target, key: string) => ({
        getProgramParameter: () => true,
        getError: () => drawError,
        getExtension: () => ({ loseContext: () => {} }),
        getUniformLocation: (_program: unknown, name: string) => name,
        uniformMatrix4fv: (name: string, _transpose: boolean, value: Float32Array) => { if (name === 'uModel') models.push(value); },
        drawElements: () => { calls.elements += 1; },
        drawArrays: () => { calls.strips += 1; },
      } as Record<string, unknown>)[key] ?? (/^[A-Z_0-9]+$/.test(key) ? key : () => ({})),
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(gl as never);
    vi.stubGlobal('XRWebGLLayer', class { framebuffer = null; getViewport = () => ({ x: 0, y: 0, width: 10, height: 10 }); });
    vi.stubGlobal('createImageBitmap', async () => ({ close: () => {} }));
    const glb = file(SALT_CRYSTAL_ASSETS.glb);
    vi.stubGlobal('fetch', async () => ({
      ok: true, arrayBuffer: async () => new Uint8Array(glb).slice().buffer,
    }));
    const session = Object.assign(new EventTarget(), {
      inputSources: [] as object[],
      updateRenderState: () => {},
      requestReferenceSpace: async (type: string) => ({ type }),
      requestHitTestSource: async () => ({ cancel: () => {} }),
      requestAnimationFrame: (callback: typeof onFrame) => { onFrame = callback; return 1; },
      end: async () => { session.dispatchEvent(new Event('end')); },
    });
    vi.stubGlobal('navigator', Object.create(navigator, { xr: { value: { requestSession: async () => session } } }));
    const phases: ArPhase[] = [];
    const onEnd = vi.fn();
    const onError = vi.fn();
    const overlay = document.createElement('div');
    overlay.innerHTML = '<button>Büyüt</button>';
    const handle = await startCrystalAr({ overlay, onPhase: (phase) => phases.push(phase), onEnd, onError });
    const frame = () => {
      models.length = 0;
      calls.elements = 0;
      calls.strips = 0;
      onFrame!(0, {
        getHitTestResults: () => {
          if (hitFails) throw new DOMException('hazır değil', 'InvalidStateError');
          return hit ? [{ getPose: () => ({ transform: hit }) }] : [];
        },
        getViewerPose: () => ({ views: [{ projectionMatrix: identity, transform: transform(0, 1, 0) }] }),
      });
    };
    const fingers = (...points: [number, number][]) => {
      session.inputSources = points.map((axes) => ({ targetRayMode: 'screen', gamepad: { axes } }));
    };
    const tap = () => {
      fingers([0, 0]);
      frame();
      session.dispatchEvent(new Event('select'));
      fingers();
      frame();
    };
    const breakHits = () => { hitFails = true; };
    const breakDrawing = () => { drawError = 1282; };
    return { session, handle, phases, onEnd, onError, breakDrawing, breakHits, overlay, calls, models, frame, fingers, tap, setHit: (next: typeof hit) => { hit = next; } };
  }

  it('kristal kamera açılır açılmaz görünür, masayı bulunca üstüne oturur, dokununca yerinde kalır', async () => {
    const { phases, calls, models, frame, tap, setHit } = await openSession();
    const place = () => [...models.at(-1)!.slice(12, 15)].map((v) => Number(v.toFixed(3)));
    frame();
    // Masa bulunmadan: gölgesiz kristal, telefonun (0, 1, 0) 42 cm önünde.
    expect(calls).toEqual({ elements: 4, strips: 0 });
    expect(place()).toEqual([0, 0.96, -0.42]);
    const wall = new Float32Array([1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1]);
    setHit(transform(9, 9, 9, wall));
    frame();
    expect(phases).toEqual(['searching']); // Duvar yatay değildir, sayılmaz.
    setHit(transform(0.2, -0.5, -0.3));
    frame();
    expect(phases.at(-1)).toBe('ready');
    expect(calls).toEqual({ elements: 4, strips: 2 }); // Halka, gölge ve kristal.
    expect(place()).toEqual([0.2, -0.5, -0.3]);
    setHit(null);
    frame();
    expect(place()).toEqual([0.2, -0.5, -0.3]); // Masa bir an kaybolsa da kristal kaybolmaz.
    tap();
    expect(phases.at(-1)).toBe('placed');
    expect(calls).toEqual({ elements: 4, strips: 1 });
    setHit(transform(1, -0.5, 1));
    frame();
    expect(place()).toEqual([0.2, -0.5, -0.3]);
  });

  it('masa hiç bulunamazsa dokununca kristal havada, göründüğü yerde kalır', async () => {
    const { phases, frame, tap, calls, models, breakHits } = await openSession();
    breakHits();
    frame();
    tap();
    expect(phases.at(-1)).toBe('placed');
    expect(calls).toEqual({ elements: 4, strips: 0 });
    expect(models.at(-1)![14]).toBeCloseTo(-0.42);
  });

  it('çizim hata verirse kamera kapanır ve neden bildirilir', async () => {
    const { frame, onError, onEnd, breakDrawing } = await openSession();
    breakDrawing();
    frame();
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ name: 'WebGL-1282' }));
  });

  it('iki parmak ve düğmeler boyutu değiştirir; sürükleme kristali yerinden oynatmaz', async () => {
    const { handle, models, frame, fingers, tap, session, setHit } = await openSession();
    setHit(transform(0, 0, 0));
    frame();
    tap();
    const height = () => models.at(-1)![5];
    expect(height()).toBeCloseTo(1);
    fingers([-0.1, 0], [0.1, 0]);
    frame();
    fingers([-0.2, 0], [0.2, 0]);
    frame();
    expect(height()).toBeCloseTo(2);
    setHit(transform(5, 0, 5));
    fingers([0.2, 0]);
    frame();
    session.dispatchEvent(new Event('select'));
    fingers();
    frame();
    expect(models.at(-1)![12]).toBe(0); // İki parmağın bitişi yeni yer seçmez.
    handle.resize(100);
    frame();
    expect(height()).toBe(4);
    tap();
    expect(models.at(-1)![12]).toBe(5); // Sonraki kısa dokunuş taşır.
  });

  it('katmandaki düğmeye basmak yer seçimi sayılmaz; oturum kapanınca haber verir', async () => {
    const { overlay, handle, onEnd } = await openSession();
    const onButton = new Event('beforexrselect', { bubbles: true, cancelable: true });
    overlay.querySelector('button')!.dispatchEvent(onButton);
    expect(onButton.defaultPrevented).toBe(true);
    handle.end();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});
