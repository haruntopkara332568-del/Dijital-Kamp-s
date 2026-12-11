import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

const scene = vi.hoisted(() => ({
  createMoonScene: vi.fn(),
  getMoonPreviewTextures: vi.fn(),
  getMoonSceneTextures: vi.fn(),
}));

vi.mock('@/src/features/walkable/engine/moonExplorerScene', () => ({
  ...scene,
  projectMoonPlace: () => ({ x: 0, y: 0, depth: 1 }),
}));

import { MoonExplorerView } from '@/src/features/walkable/components/MoonExplorerView';

function fakeRenderer() {
  return { draw: vi.fn(), replaceTextures: vi.fn(), dispose: vi.fn() };
}

const PREVIEW = ['onizleme-yuzey', 'duz-yukseklik', 'dunya'];
const FULL = ['yuzey-4096', 'yukseklik', 'dunya'];

describe('Ay Gezgini yükleme', () => {
  beforeAll(() => {
    // jsdom'da ResizeObserver yok; boyut 0 olduğu için çizim yapılmaz.
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} unobserve() {} });
  });
  afterEach(() => vi.clearAllMocks());

  it('dokular yüklenirken "Ay yükleniyor…" göstergesi görünür; azaltılmış harekette dönmez', () => {
    scene.getMoonPreviewTextures.mockReturnValue(new Promise(() => {}));
    scene.getMoonSceneTextures.mockReturnValue(new Promise(() => {}));
    render(<MoonExplorerView />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Ay yükleniyor…');
    expect(status).toHaveAttribute('aria-live', 'polite');
    const spinner = screen.getByTestId('moon-loading-spinner');
    // Dönme yalnız "motion-safe" (hareket azaltma kapalı) iken uygulanır.
    expect(spinner.className).toContain('motion-safe:animate-spin');
    expect(spinner.className.split(/\s+/)).not.toContain('animate-spin');
  });

  it('kademeli yükleme: önce önizleme dokusu çizilir, tam dokular gelince aynı sahnede değişir', async () => {
    const renderer = fakeRenderer();
    scene.createMoonScene.mockReturnValue(renderer);
    let resolveFull!: (value: unknown) => void;
    scene.getMoonPreviewTextures.mockResolvedValue(PREVIEW);
    scene.getMoonSceneTextures.mockReturnValue(new Promise((resolve) => { resolveFull = resolve; }));
    render(<MoonExplorerView />);

    await waitFor(() => expect(scene.createMoonScene).toHaveBeenCalledTimes(1));
    expect(scene.createMoonScene.mock.calls[0][1]).toBe(PREVIEW);
    await waitFor(() => expect(screen.queryByText('Ay yükleniyor…')).toBeNull());

    resolveFull(FULL);
    await waitFor(() => expect(renderer.replaceTextures).toHaveBeenCalledWith(FULL));
    expect(scene.createMoonScene).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Ay modeli açılamadı.')).toBeNull();
  });

  it('tam dokular önce gelirse önizleme hiç çizilmez', async () => {
    scene.createMoonScene.mockReturnValue(fakeRenderer());
    let resolvePreview!: (value: unknown) => void;
    scene.getMoonPreviewTextures.mockReturnValue(new Promise((resolve) => { resolvePreview = resolve; }));
    scene.getMoonSceneTextures.mockResolvedValue(FULL);
    render(<MoonExplorerView />);
    await waitFor(() => expect(scene.createMoonScene).toHaveBeenCalledTimes(1));
    expect(scene.createMoonScene.mock.calls[0][1]).toBe(FULL);
    resolvePreview(PREVIEW);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(scene.createMoonScene).toHaveBeenCalledTimes(1);
  });

  it('hata durumu bozulmaz: tam dokular yüklenemezse önizleme kaldırılır ve "Ay modeli açılamadı." görünür', async () => {
    const renderer = fakeRenderer();
    scene.createMoonScene.mockReturnValue(renderer);
    let rejectFull!: (error: unknown) => void;
    scene.getMoonPreviewTextures.mockResolvedValue(PREVIEW);
    scene.getMoonSceneTextures.mockReturnValue(new Promise((_, reject) => { rejectFull = reject; }));
    render(<MoonExplorerView />);
    await waitFor(() => expect(scene.createMoonScene).toHaveBeenCalledTimes(1));

    rejectFull(new Error('ağ hatası'));
    expect(await screen.findByText('Ay modeli açılamadı.')).toBeInTheDocument();
    expect(renderer.dispose).toHaveBeenCalled();
    expect(screen.queryByText('Ay yükleniyor…')).toBeNull();
  });

  it('önizleme de tam doku da yoksa önceki gibi "Ay modeli açılamadı." görünür', async () => {
    scene.getMoonPreviewTextures.mockRejectedValue(new Error('yok'));
    scene.getMoonSceneTextures.mockRejectedValue(new Error('yok'));
    render(<MoonExplorerView />);
    expect(await screen.findByText('Ay modeli açılamadı.')).toBeInTheDocument();
    expect(scene.createMoonScene).not.toHaveBeenCalled();
  });
});
