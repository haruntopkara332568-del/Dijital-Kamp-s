import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, renderHook, act } from '@testing-library/react';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import {
  GOBEKLI_CHARACTER_CONFIG,
  GOBEKLI_COORDS,
  GOBEKLI_DIALOGUES,
  GOBEKLI_EXCAVATION_CONFIG,
  GOBEKLI_OBSTACLES,
  GOBEKLI_SCENE,
  GOBEKLI_SELIN_SPEECH_LINES,
  GOBEKLI_WALKABLE_MASK,
  resolveGobeklitepeStudentCharacter,
} from '@/src/data/gobeklitepeConfig';
import { GobeklitepePitDigSurface } from '@/src/features/walkable/engine/gobeklitepeDigLayers';
import { isPositionBlocked } from '@/src/features/walkable/engine/pathfinding';
import { GobeklitepeOverlay } from '@/src/features/walkable/components/GobeklitepeOverlay';
import {
  getGobeklitepeActiveSelinSpeech,
  useGobeklitepeDiscovery,
  type GobeklitepeDiscoveryController,
} from '@/src/features/walkable/useGobeklitepeDiscovery';
import * as speechService from '@/src/services/speech';

function createMockDiscovery(
  overrides: Partial<GobeklitepeDiscoveryController> = {},
): GobeklitepeDiscoveryController {
  return {
    phase: 'EXCAVATING',
    introIndex: 0,
    closingIndex: 0,
    foxInspected: true,
    photoSaved: false,
    flashActive: false,
    demoDone: true,
    demoRunning: false,
    revealPercent: 40,
    selinStop: 'pit',
    debugOverlay: false,
    activeSelinSpeech: null,
    isWalkAllowed: false,
    reset: vi.fn(),
    cancelSpeech: vi.fn(),
    advanceIntro: vi.fn(),
    openFoxCloseUp: vi.fn(),
    closeFoxCloseUp: vi.fn(),
    beginWalkToPit: vi.fn(),
    arriveAtPit: vi.fn(),
    runSelinDemoStroke: vi.fn(),
    setBrushHoverWorld: vi.fn(),
    brushAtWorld: vi.fn(() => true),
    triggerKeyboardQuickClean: vi.fn(),
    recordFindPhoto: vi.fn(),
    advanceClosing: vi.fn(),
    getRenderState: vi.fn(),
    ...overrides,
  };
}

describe("Göbeklitepe'de Bir Arkeologla Keşif Doğrulaması", () => {
  it('Arkeolog meslek kartı Göbeklitepe sahnesine ve başlatma düğmesine bağlıdır', () => {
    const archaeologist = CAREER_LIST.find((c) => c.id === 'archaeologist');
    expect(archaeologist).toBeDefined();
    expect(archaeologist?.sceneId).toBe('discovery_archaeologist');
    expect(archaeologist?.buttonText).toBe('Göbeklitepe Görevine Başla');
  });

  it('Öğrenci profil karakteri doğru çözümlenir; selin/kerem gelirse varsayılan ece olur', () => {
    const studentIds = ['ece', 'deniz', 'elif', 'mert', 'zeynep', 'arda'] as const;
    for (const id of studentIds) {
      expect(resolveGobeklitepeStudentCharacter(id)).toEqual({
        characterId: id,
        substitutedAdultProfile: false,
      });
    }

    expect(resolveGobeklitepeStudentCharacter('selin')).toEqual({
      characterId: 'ece',
      substitutedAdultProfile: true,
    });
    expect(resolveGobeklitepeStudentCharacter('kerem')).toEqual({
      characterId: 'ece',
      substitutedAdultProfile: true,
    });
    expect(resolveGobeklitepeStudentCharacter(undefined)).toEqual({
      characterId: 'ece',
      substitutedAdultProfile: false,
    });
  });

  it('Karakter ayarları ve Selin çalışma pozu (2) tek yerden yönetilir', () => {
    expect(GOBEKLI_CHARACTER_CONFIG.characterHeightPx).toBe(130);
    expect(GOBEKLI_CHARACTER_CONFIG.selinWorkingPoseIndex).toBe(2);
    expect(GOBEKLI_CHARACTER_CONFIG.selinPoseUrls[3]).toBe(GOBEKLI_CHARACTER_CONFIG.selinPoseUrls[2]);
  });

  it('Yürünebilir çokgen maskesi ahşap yolu ve çukur kenarını açar, çukur ve masayı engeller', () => {
    const checkBlocked = (x: number, y: number) =>
      isPositionBlocked(
        x,
        y,
        GOBEKLI_OBSTACLES,
        GOBEKLI_SCENE.width,
        GOBEKLI_SCENE.height,
        undefined,
        undefined,
        GOBEKLI_WALKABLE_MASK,
      );

    expect(checkBlocked(GOBEKLI_COORDS.arrivalRing.x, GOBEKLI_COORDS.arrivalRing.y)).toBe(false);
    expect(checkBlocked(GOBEKLI_COORDS.foxStop.x, GOBEKLI_COORDS.foxStop.y)).toBe(false);
    expect(checkBlocked(GOBEKLI_COORDS.tableStop.x, GOBEKLI_COORDS.tableStop.y)).toBe(false);
    expect(checkBlocked(GOBEKLI_COORDS.studentPitEdge.x, GOBEKLI_COORDS.studentPitEdge.y)).toBe(false);
    expect(checkBlocked(740, 815)).toBe(false);

    expect(checkBlocked(768, 480)).toBe(true);
    expect(checkBlocked(1320, 400)).toBe(true);
    expect(checkBlocked(1360, 920)).toBe(true);
    expect(checkBlocked(768, 60)).toBe(true);
  });

  it('Sahne içi kazı fırçası yalnızca çukur çokgeninin içinde çalışır, dışındaki noktalarda silmez', () => {
    const digSurface = new GobeklitepePitDigSurface(GOBEKLI_WALKABLE_MASK.holes[0]);

    // Çukur dışı noktalar silinmemeli
    expect(digSurface.isInsidePit(GOBEKLI_COORDS.arrivalRing.x, GOBEKLI_COORDS.arrivalRing.y)).toBe(false);
    expect(digSurface.brushAt(GOBEKLI_COORDS.arrivalRing.x, GOBEKLI_COORDS.arrivalRing.y, 28).erased).toBe(false);

    expect(digSurface.isInsidePit(1320, 400)).toBe(false);
    expect(digSurface.brushAt(1320, 400, 28).erased).toBe(false);

    expect(digSurface.isInsidePit(768, 60)).toBe(false);
    expect(digSurface.brushAt(768, 60, 28).erased).toBe(false);

    // Çukur içi nokta silmeye izin vermeli
    const stoneCenterX = GOBEKLI_EXCAVATION_CONFIG.stoneBounds.x + GOBEKLI_EXCAVATION_CONFIG.stoneBounds.width / 2;
    const stoneCenterY = GOBEKLI_EXCAVATION_CONFIG.stoneBounds.y + GOBEKLI_EXCAVATION_CONFIG.stoneBounds.height / 2;
    expect(digSurface.isInsidePit(stoneCenterX, stoneCenterY)).toBe(true);
    expect(digSurface.brushAt(stoneCenterX, stoneCenterY, 28).erased).toBe(true);
  });

  it('Onaylı Türkçe replikler ve kazı eşik değerleri değişmemiştir', () => {
    expect(GOBEKLI_DIALOGUES.intro).toEqual([
      "Şanlıurfa'daki Göbeklitepe'ye hoş geldin! Buranın en eski yapıları yaklaşık 12 bin yıllık.",
      'O dönemde insanlar avlanarak ve doğadan yiyecek toplayarak yaşıyordu. Burada birlikte büyük taş yapılar inşa ettiler.',
      'Gel, ahşap yoldan yürüyelim. Bakalım taşa işlenmiş tilkiyi görebilecek misin?',
    ]);
    expect(GOBEKLI_DIALOGUES.excavationIntro).toBe('Önce beni izle. Sonra toprağı fırçayla yavaşça süpür.');
    expect(GOBEKLI_DIALOGUES.recordPrompt).toBe('Taşı kaldırmadan önce yerini kaydedelim.');
    expect(GOBEKLI_DIALOGUES.closing).toEqual([
      'Burada yaşayan insanlar tilki gibi hayvanları taşlara işlemişti.',
      'Senin bulduğun eğitim örneği de bunu gösteriyor.',
    ]);
    expect(GOBEKLI_EXCAVATION_CONFIG.brushRadiusPx).toBe(28);
    expect(GOBEKLI_EXCAVATION_CONFIG.edgeRevealPercent).toBe(35);
    expect(GOBEKLI_EXCAVATION_CONFIG.foxRevealPercent).toBe(60);
    expect(GOBEKLI_EXCAVATION_CONFIG.completePercent).toBe(80);
  });

  it('Sahne içi kazı katmanı klavye yedeği, fotoğraf kaydı ve bitiş seçeneklerini modal olmadan sunar', () => {
    const triggerKeyboardQuickClean = vi.fn();
    const recordFindPhoto = vi.fn();
    const onReplay = vi.fn();
    const onReturnCampus = vi.fn();

    const { rerender } = render(
      <GobeklitepeOverlay
        discovery={createMockDiscovery({
          phase: 'EXCAVATING',
          demoDone: true,
          revealPercent: 42,
          triggerKeyboardQuickClean,
        })}
        clientToWorld={() => ({ x: 780, y: 520 })}
        getBrushRadiusWorld={() => 24}
        onReplay={onReplay}
        onReturnCampus={onReturnCampus}
      />,
    );

    expect(screen.getByText('Eğitim kazısı')).toBeInTheDocument();
    expect(screen.getByText('Bu taş, eğitim için hazırlanmış bir örnektir.')).toBeInTheDocument();
    expect(screen.getByTestId('gobeklitepe-pit-dig-surface')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Boşluk veya E ile hızlı temizle/i }));
    expect(triggerKeyboardQuickClean).toHaveBeenCalledTimes(1);

    rerender(
      <GobeklitepeOverlay
        discovery={createMockDiscovery({
          phase: 'RECORD_FIND',
          recordFindPhoto,
        })}
        clientToWorld={() => ({ x: 780, y: 520 })}
        getBrushRadiusWorld={() => 24}
        onReplay={onReplay}
        onReturnCampus={onReturnCampus}
      />,
    );

    expect(screen.getByText('Taşı kaldırmadan önce yerini kaydedelim.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Fotoğrafını çek/i }));
    expect(recordFindPhoto).toHaveBeenCalledTimes(1);

    rerender(
      <GobeklitepeOverlay
        discovery={createMockDiscovery({
          phase: 'COMPLETED',
          photoSaved: true,
        })}
        clientToWorld={() => ({ x: 780, y: 520 })}
        getBrushRadiusWorld={() => 24}
        onReplay={onReplay}
        onReturnCampus={onReturnCampus}
      />,
    );

    expect(screen.getByText('Buluntunun yeri kaydedildi.')).toBeInTheDocument();
    expect(screen.queryByTestId('deniz-working-pose')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Yeniden keşfet/i }));
    fireEvent.click(screen.getByRole('button', { name: /Kampüse dön/i }));
    expect(onReplay).toHaveBeenCalledTimes(1);
    expect(onReturnCampus).toHaveBeenCalledTimes(1);
  });
});

describe('Göbeklitepe Selin seslendirme metni birebir eşitlik doğrulaması', () => {
  const playedSources: string[] = [];

  beforeEach(() => {
    vi.restoreAllMocks();
    playedSources.length = 0;
    class MockAudio {
      public src: string;
      public currentTime = 0;
      public onended: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      constructor(src: string) {
        this.src = src;
      }
      play() {
        playedSources.push(this.src);
        return Promise.resolve();
      }
      pause() {}
    }
    vi.stubGlobal('Audio', MockAudio);
  });

  it('her Selin konuşma adımında seslendirilen metin ekrandaki onaylı metinle birebir aynıdır', () => {
    const expectedSteps = [
      { phase: 'INTRO' as const, intro: 0, closing: 0, demoDone: false, id: 'intro-0' as const, text: GOBEKLI_DIALOGUES.intro[0] },
      { phase: 'INTRO' as const, intro: 1, closing: 0, demoDone: false, id: 'intro-1' as const, text: GOBEKLI_DIALOGUES.intro[1] },
      { phase: 'INTRO' as const, intro: 2, closing: 0, demoDone: false, id: 'intro-2' as const, text: GOBEKLI_DIALOGUES.intro[2] },
      { phase: 'EXCAVATING' as const, intro: 2, closing: 0, demoDone: false, id: 'excavation-intro' as const, text: GOBEKLI_DIALOGUES.excavationIntro },
      { phase: 'RECORD_FIND' as const, intro: 2, closing: 0, demoDone: true, id: 'record-prompt' as const, text: GOBEKLI_DIALOGUES.recordPrompt },
      { phase: 'CLOSING' as const, intro: 2, closing: 0, demoDone: true, id: 'closing-0' as const, text: GOBEKLI_DIALOGUES.closing[0] },
      { phase: 'CLOSING' as const, intro: 2, closing: 1, demoDone: true, id: 'closing-1' as const, text: GOBEKLI_DIALOGUES.closing[1] },
    ];

    for (const step of expectedSteps) {
      const active = getGobeklitepeActiveSelinSpeech(step.phase, step.intro, step.closing, step.demoDone);
      expect(active?.id).toBe(step.id);
      expect(active?.text).toBe(step.text);
      expect(active?.text).toBe(GOBEKLI_SELIN_SPEECH_LINES[step.id].text);
    }
  });

  it('düğme etiketleri, yürüyüş ipuçları, yakın plan, kazı yüzdesi ve tamamlanma kartı seslendirilmez', () => {
    expect(getGobeklitepeActiveSelinSpeech('WALK_TO_FOX', 2, 0, false)).toBeNull();
    expect(getGobeklitepeActiveSelinSpeech('FOX_CLOSEUP', 2, 0, false)).toBeNull();
    expect(getGobeklitepeActiveSelinSpeech('WALK_TO_TABLE', 2, 0, false)).toBeNull();
    expect(getGobeklitepeActiveSelinSpeech('WALKING_TO_PIT', 2, 0, false)).toBeNull();
    expect(getGobeklitepeActiveSelinSpeech('EXCAVATING', 2, 0, true)).toBeNull();
    expect(getGobeklitepeActiveSelinSpeech('COMPLETED', 2, 1, true)).toBeNull();
  });

  it('onaylı metinle birebir eşleşen kadın sesi .mp3 dosyalarını çalar ve çıkışta iptal eder', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const stopSpy = vi.spyOn(speechService, 'stopSpeaking').mockImplementation(() => {});

    const { result, rerender } = renderHook(
      ({ active, speechEnabled }) => useGobeklitepeDiscovery(active, 'p1', speechEnabled),
      { initialProps: { active: true, speechEnabled: true } },
    );

    expect(playedSources).toEqual([GOBEKLI_SELIN_SPEECH_LINES['intro-0'].audioSrc]);
    expect(logSpy).toHaveBeenCalledWith(
      `intro-0 | ${GOBEKLI_DIALOGUES.intro[0]} | ${GOBEKLI_DIALOGUES.intro[0]} | true`,
    );

    act(() => { result.current.advanceIntro(); });
    expect(playedSources).toContain(GOBEKLI_SELIN_SPEECH_LINES['intro-1'].audioSrc);
    expect(logSpy).toHaveBeenCalledWith(
      `intro-1 | ${GOBEKLI_DIALOGUES.intro[1]} | ${GOBEKLI_DIALOGUES.intro[1]} | true`,
    );

    act(() => { result.current.advanceIntro(); });
    expect(playedSources).toContain(GOBEKLI_SELIN_SPEECH_LINES['intro-2'].audioSrc);
    expect(logSpy).toHaveBeenCalledWith(
      `intro-2 | ${GOBEKLI_DIALOGUES.intro[2]} | ${GOBEKLI_DIALOGUES.intro[2]} | true`,
    );

    // Sahneden çıkılınca ses iptal edilir
    const stopsBeforeExit = stopSpy.mock.calls.length;
    rerender({ active: false, speechEnabled: true });
    expect(stopSpy.mock.calls.length).toBeGreaterThan(stopsBeforeExit);
    expect(playedSources).toHaveLength(3);
  });

  it('genel ses ayarı kapalıyken konuşma ve ses başlatmaz', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    renderHook(() => useGobeklitepeDiscovery(true, 'p1', false));
    expect(playedSources).toHaveLength(0);
    expect(logSpy).not.toHaveBeenCalled();
  });
});
