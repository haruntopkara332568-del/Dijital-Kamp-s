import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MODEL from '@/src/data/saltCrystalModel.json';
import { SALT_CRYSTAL_ASSETS, SALT_CRYSTAL_TEXT as T } from '@/src/data/saltCrystal';
import { arFailed, detectArViewer, sceneViewerHref, sceneViewerModelUrl } from '@/src/features/salt-crystal/augmentedReality';
import { visibleFaceCount } from '@/src/features/salt-crystal/drawSaltCrystal';
import { SaltCrystalPage } from '@/src/features/salt-crystal/SaltCrystalPage';
import { SaltCrystalPanel } from '@/src/features/salt-crystal/SaltCrystalPanel';

const LIVE = 'https://kampus.haruntopkara.com';
const ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';
const file = (path: string) => readFileSync('public' + path);

function readGlb() {
  const data = file(SALT_CRYSTAL_ASSETS.glb);
  const jsonLength = data.readUInt32LE(12);
  return { data, json: JSON.parse(data.subarray(20, 20 + jsonLength).toString('utf8')), bin: data.subarray(28 + jsonLength) };
}

afterEach(() => vi.restoreAllMocks());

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

  it('yalnız oturum isteyen önizlemede model herkese açık depodan verilir', () => {
    expect(sceneViewerModelUrl(LIVE)).toBe(LIVE + '/ar/tuz-kristali.glb');
    expect(sceneViewerModelUrl('https://dijital-kamp-s.vercel.app')).toBe('https://dijital-kamp-s.vercel.app/ar/tuz-kristali.glb');
    expect(sceneViewerModelUrl('https://dijital-kamp-s-git-onizleme-x.vercel.app')).toMatch(/^https:\/\/raw\.githubusercontent\.com\/.+\/public\/ar\/tuz-kristali\.glb$/);
  });

  it('bilgisayarda düğme yerine açıklama ve kısa adres görünür', () => {
    render(<MemoryRouter><SaltCrystalPage /></MemoryRouter>);
    expect(screen.queryByRole('link', { name: T.ar.button })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: T.ar.button })).not.toBeInTheDocument();
    expect(screen.getByText(T.ar.address)).toBeVisible();
    expect(screen.getByRole('link', { name: T.backToCampus })).toHaveAttribute('href', '/');
  });

  it('Android telefonda "Kristali Masaya Koy" düğmesi ve destek açıklaması görünür', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(ANDROID);
    render(<MemoryRouter><SaltCrystalPage /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Kristali Masaya Koy' })).toHaveAttribute('href', sceneViewerHref(window.location.origin));
    expect(screen.getByText(T.ar.maybeUnsupported)).toBeVisible();
    expect(screen.getByText(T.ar.privacy)).toBeVisible();
  });
});

it('Salondaki pencere Kapat düğmesiyle ve geri tuşunun gönderdiği iptal olayıyla kapanır', () => {
  const { showModal, close } = HTMLDialogElement.prototype;
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
  try {
    const onClose = vi.fn();
    const { unmount } = render(<SaltCrystalPanel onClose={onClose} />);
    const dialog = screen.getByRole('dialog', { name: T.title });
    fireEvent.click(screen.getByRole('button', { name: T.close }));
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(2);
    unmount();
  } finally {
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;
  }
});
