import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { prepareCourtyardInterior } from '@/src/features/walkable/engine/courtyardInteriorLoader';
import { withReadyWalkableImages } from './walkableFixtures';
import { WalkableCampusView } from '@/src/features/walkable/WalkableCampusView';
import { WalkableCanvasEngine } from '@/src/features/walkable/engine/WalkableCanvasEngine';
import {
  CAREER_LIST,
  DISCOVERY_VR_CONFIG,
} from '@/src/data/discoveryCareerConfig';

function createMockCanvasContext() {
  return {
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    clip: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    roundRect: vi.fn(),
    rect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    setLineDash: vi.fn(),
    drawImage: vi.fn(),
    createRadialGradient: vi.fn().mockReturnValue({ addColorStop: vi.fn() }),
    createLinearGradient: vi.fn().mockReturnValue({ addColorStop: vi.fn() }),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn().mockReturnValue({ width: 50 }),
  } as unknown as CanvasRenderingContext2D;
}

describe('Hayalden Gerçeğe — VR Meslek Keşfi Parça 1 Doğrulaması', () => {
  beforeEach(async () => {
    vi.useRealTimers();
    vi.clearAllMocks();
    localStorage.clear();
    await withReadyWalkableImages(() => prepareCourtyardInterior('discovery_classroom'));
  });

  it('1. Yapılandırma ve meslek veri listesi: 12 meslek, Astronot bağlantısı ve histerezis eşikleri', () => {
    expect(CAREER_LIST).toHaveLength(12);
    const astronaut = CAREER_LIST[0];
    expect(astronaut.id).toBe('astronaut');
    expect(astronaut.title).toBe('Astronot');
    expect(astronaut.buttonText).toBe('Ay Görevine Başla');
    expect(astronaut.sceneId).toBe('discovery_moon');

    expect(DISCOVERY_VR_CONFIG.interactionEnterRadius).toBe(42);
    expect(DISCOVERY_VR_CONFIG.interactionExitRadius).toBe(54);
    expect(DISCOVERY_VR_CONFIG.interactionExitRadius).toBeGreaterThan(
      DISCOVERY_VR_CONFIG.interactionEnterRadius,
    );
  });

  it('2. Sehpaya yaklaşınca "Gözlüğü Tak" görünür, uzaklaşınca kaybolur (histerezis eşikleri)', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
      left: 0,
      top: 0,
      width: 1280,
      height: 720,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <CampusProviders>
          <WalkableCampusView initialScene="discovery_classroom" />
        </CampusProviders>
      </MemoryRouter>,
    );

    const engine = (
      window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }
    ).__WALKABLE_ENGINE__!;
    expect(engine).toBeDefined();

    // Doğuş noktası giriş eşiğinin dışında.
    expect(screen.queryByText('Gözlüğü Tak')).not.toBeInTheDocument();

    // Öğrenci masanın önünde giriş eşiğine ulaşır.
    await act(async () => {
      engine.setPosition(DISCOVERY_VR_CONFIG.pedestalInteraction);
      (engine as unknown as { update: (delta: number) => void }).update(0.05);
    });
    expect(screen.getByText('Gözlüğü Tak')).toBeInTheDocument();

    // Giriş eşiği aşılır, çıkış eşiği henüz aşılmaz.
    await act(async () => {
      engine.setPosition({ x: 480, y: 564 });
      (engine as unknown as { update: (delta: number) => void }).update(0.05);
    });
    expect(screen.getByText('Gözlüğü Tak')).toBeInTheDocument();

    // Çıkış eşiğinin ötesinde ipucu kapanır.
    await act(async () => {
      engine.setPosition({ x: 480, y: 575 });
      (engine as unknown as { update: (delta: number) => void }).update(0.05);
    });
    expect(screen.queryByText('Gözlüğü Tak')).not.toBeInTheDocument();
  });

  it('3. Seçili Astronot diyaloğu Ay görevini sunar ve Escape ile kapanır', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
      left: 0,
      top: 0,
      width: 1280,
      height: 720,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <CampusProviders>
          <WalkableCampusView initialScene="discovery_classroom" />
        </CampusProviders>
      </MemoryRouter>,
    );

    const engine = (
      window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }
    ).__WALKABLE_ENGINE__!;

    // Sehpaya yaklaş
    await act(async () => {
      engine.setPosition(DISCOVERY_VR_CONFIG.pedestalInteraction);
      (engine as unknown as { update: (delta: number) => void }).update(0.05);
    });

    // "Gözlüğü Tak" eylemini tetikle
    await act(async () => {
      engine.triggerActiveInteraction();
    });

    // Meslek modalı açılır
    expect(await screen.findByRole('dialog', { name: 'Astronot' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Astronot' })).toBeInTheDocument();
    expect(screen.getByText('Ay Görevine Başla')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kapat' })).toBeInTheDocument();

    // Esc tuşu ile çıkış
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });

    expect(screen.queryByRole('dialog', { name: 'Astronot' })).not.toBeInTheDocument();
  });

  it('4. Tam akış: Gözlüğü tak -> Mesleği seç -> Ay sahnesi iskeletine geç -> Gözlüğü çıkar -> Sehpa önüne dön (2 kez tekrarlanır)', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
      left: 0,
      top: 0,
      width: 1280,
      height: 720,
    });

    render(
      <MemoryRouter initialEntries={['/']}>
        <CampusProviders>
          <WalkableCampusView initialScene="discovery_classroom" />
        </CampusProviders>
      </MemoryRouter>,
    );

    for (let cycle = 1; cycle <= 2; cycle++) {
      const vrEngine = (
        window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }
      ).__WALKABLE_ENGINE__!;

      // Sehpaya yaklaş
      await act(async () => {
        vrEngine.setPosition(DISCOVERY_VR_CONFIG.pedestalInteraction);
        (vrEngine as unknown as { update: (delta: number) => void }).update(0.05);
      });

      // Gözlüğü tak
      await act(async () => {
        vrEngine.triggerActiveInteraction();
      });

      expect(await screen.findByRole('dialog', { name: 'Astronot' })).toBeInTheDocument();

      vi.useFakeTimers();
      // "Ay Görevine Başla" düğmesine tıkla
      const startButton = screen.getByText('Ay Görevine Başla');
      await act(async () => {
        startButton.click();
      });

      // Geçiş süresini ilerlet
      await act(async () => {
        vi.advanceTimersByTime(DISCOVERY_VR_CONFIG.fadeTransitionMs + 50);
      });

      // Ay sahnesi aktif olmalıdır
      expect(document.querySelector('[data-scene]')?.getAttribute('data-scene')).toBe(
        'discovery_moon',
      );
      expect(screen.getByText('Hayalden Gerçeğe — Ay Görevi')).toBeInTheDocument();

      // Ay sahnesindeki "Gözlüğü Çıkar" düğmesine tıkla
      const removeButton = screen.getAllByText('Gözlüğü Çıkar')[0];
      await act(async () => {
        removeButton.click();
      });

      // Geçiş süresini ilerlet
      await act(async () => {
        vi.advanceTimersByTime(DISCOVERY_VR_CONFIG.fadeTransitionMs + 50);
      });

      // Sınıfa geri dönmüş olmalı ve öğrenci sehpanın önünde (480, 350) doğmalıdır
      expect(document.querySelector('[data-scene]')?.getAttribute('data-scene')).toBe(
        'discovery_classroom',
      );
      const returnedEngine = (
        window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }
      ).__WALKABLE_ENGINE__!;
      expect(returnedEngine.getPosition()).toEqual(DISCOVERY_VR_CONFIG.returnClassroomSpawn);
      vi.useRealTimers();
    }
  });
});
