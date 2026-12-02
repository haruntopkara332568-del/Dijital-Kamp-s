import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { CampusProviders } from '@/src/app/CampusProviders';
import { DISCOVERY_NICHE_LAYOUT } from '@/src/features/walkable/engine/discoveryClassroomSceneRenderer';
import { prepareCourtyardInterior } from '@/src/features/walkable/engine/courtyardInteriorLoader';
import { withReadyWalkableImages } from './walkableFixtures';
import { WalkableCampusView } from '@/src/features/walkable/WalkableCampusView';
import { WalkableCanvasEngine } from '@/src/features/walkable/engine/WalkableCanvasEngine';
import { CAREER_LIST, DISCOVERY_VR_CONFIG } from '@/src/data/discoveryCareerConfig';
import { FIREFIGHTER_STATION } from '@/src/data/firefighterStationContent';
import { FIREFIGHTER_STATION_OBSTACLES } from '@/src/features/walkable/engine/firefighterStationSceneRenderer';
import { isPositionBlocked } from '@/src/features/walkable/engine/pathfinding';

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
    getTransform: vi.fn().mockReturnValue({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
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
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
  } as unknown as CanvasRenderingContext2D;
}

describe('Hayalden Gerçeğe — 6. Meslek: İtfaiyeci (Aşama 1)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('1. 6. sırada İtfaiyeci kartı discovery_firefighter ile eşlenir ve önceki 5 meslek korunur', () => {
    expect(CAREER_LIST[0]).toMatchObject({ id: 'astronaut', title: 'Astronot', sceneId: 'discovery_moon' });
    expect(CAREER_LIST[1]).toMatchObject({ id: 'doctor', title: 'Doktor', sceneId: 'discovery_doctor' });
    expect(CAREER_LIST[2]).toMatchObject({ id: 'veterinarian', title: 'Veteriner Hekim', sceneId: 'discovery_vet' });
    expect(CAREER_LIST[3]).toMatchObject({ id: 'pilot', title: 'Pilot', sceneId: 'discovery_pilot' });
    expect(CAREER_LIST[4]).toMatchObject({ id: 'architect', title: 'Mimar', sceneId: 'discovery_architect' });
    expect(CAREER_LIST[5]).toMatchObject({ id: 'firefighter', title: 'İtfaiyeci', sceneId: 'discovery_firefighter' });
  });

  it('2. İstasyon çarpışma sınırları açık zemini yürüyüşe açar, araç tekerlek/gövdesinden geçişi engeller', () => {
    const blocked = (x: number, y: number) =>
      isPositionBlocked(x, y, FIREFIGHTER_STATION_OBSTACLES, FIREFIGHTER_STATION.width, FIREFIGHTER_STATION.height);

    // Doğuş noktası ve aracın önündeki açık zemin yürünebilir
    expect(blocked(FIREFIGHTER_STATION.spawn.x, FIREFIGHTER_STATION.spawn.y)).toBe(false);
    expect(blocked(490, 405)).toBe(false);
    expect(blocked(655, 412)).toBe(false);
    expect(blocked(760, 420)).toBe(false);

    // Kırmızı itfaiye aracının gövdesi ve tekerlekleri engelli
    expect(blocked(490, 360)).toBe(true); // arka gövde / arka tekerlek
    expect(blocked(575, 365)).toBe(true); // orta gövde
    expect(blocked(655, 380)).toBe(true); // ön tekerlek ve kabin
    expect(blocked(745, 375)).toBe(true); // sağ ön tekerlek
    expect(blocked(820, 360)).toBe(true); // ön tampon
    // Ekip lideri ayak konumu engelli
    expect(blocked(FIREFIGHTER_STATION.leader.x, FIREFIGHTER_STATION.leader.y)).toBe(true);
  });

  it('3. İtfaiyeci seçimi -> istasyona giriş -> Gözlüğü Çıkar dönüşü -> ikinci kez tekrar giriş akışı çalışır', async () => {
    await withReadyWalkableImages(() => prepareCourtyardInterior('discovery_classroom'));
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(createMockCanvasContext());
    HTMLCanvasElement.prototype.getBoundingClientRect = vi.fn().mockReturnValue({
      left: 0,
      top: 0,
      width: 1280,
      height: 720,
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <CampusProviders>
          <WalkableCampusView initialScene="discovery_classroom" />
        </CampusProviders>
      </MemoryRouter>,
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.scene).toBe('discovery_classroom');

    // 1. 6. kart "İtfaiyeci"yi seç ve VR gözlüğü masasının önüne gel
    const engine = (window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }).__WALKABLE_ENGINE__!;
    await act(async () => {
      engine.setPosition(DISCOVERY_NICHE_LAYOUT[5].approach);
      engine.triggerActiveInteraction();
      engine.setPosition(DISCOVERY_VR_CONFIG.pedestalInteraction);
      (engine as unknown as { update: (delta: number) => void }).update(0.05);
    });

    // "Gözlüğü Tak" etkileşimi belirir ve istasyona geçilir
    const interactBtn = screen.getByRole('button', { name: /Etkileşimi Başlat/i });
    fireEvent.click(interactBtn);
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
    expect(root.dataset.scene).toBe('discovery_firefighter');
    expect(root.dataset.vrState).toBe('FIREFIGHTER_VISIT');
    expect(screen.getByText('İtfaiyeci · İtfaiye İstasyonu')).toBeInTheDocument();

    // 2. "Gözlüğü Çıkar" ile VR gözlüğü masasının önüne dön (meslek modalı açılmaz)
    fireEvent.click(screen.getByRole('button', { name: /Gözlüğü çıkar ve sınıfa dön/i }));
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
    expect(root.dataset.scene).toBe('discovery_classroom');
    expect(root.dataset.vrState).toBe('CLASS_IDLE');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const returnedEngine = (window as unknown as { __WALKABLE_ENGINE__?: WalkableCanvasEngine }).__WALKABLE_ENGINE__!;
    expect(returnedEngine.getPosition()).toEqual(DISCOVERY_VR_CONFIG.returnClassroomSpawn);

    // 3. VR gözlüğü masasına yaklaşıp aynı mesleğe ikinci kez girebilir
    await act(async () => {
      returnedEngine.setPosition(DISCOVERY_VR_CONFIG.pedestalInteraction);
      (returnedEngine as unknown as { update: (delta: number) => void }).update(0.05);
    });
    fireEvent.click(screen.getByRole('button', { name: /Etkileşimi Başlat/i }));
    await act(async () => {
      vi.advanceTimersByTime(500);
    });
    expect(root.dataset.scene).toBe('discovery_firefighter');
  }, 15000);
});
