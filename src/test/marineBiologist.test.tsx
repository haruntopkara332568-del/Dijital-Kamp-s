import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import {
  formatStudentMapTitle,
  getMarineCreature,
  MARINE_BIOLOGIST_TEXT,
  MARINE_CREATURES,
} from '@/src/data/marineBiologistContent';
import {
  createInitialCamera,
  evaluateIdentificationChoice,
  evaluateMapZoneChoice,
  evaluatePhotoCapture,
  hasAllAreasRecorded,
  isDuplicateObservation,
  resolveDuplicatePhoto,
  type SavedObservation,
} from '@/src/features/walkable/engine/marineBiologistLogic';
import { MarineBiologistExperience } from '@/src/features/walkable/components/MarineBiologistExperience';

function installSpeechMock(voices: { lang: string; name: string }[] = [{ lang: 'tr-TR', name: 'Mock Turkish Male' }]) {
  const speak = vi.fn((utterance: { onend?: (() => void) | null }) => {
    utterance.onend?.();
  });
  const cancel = vi.fn();
  const getVoices = vi.fn(() => voices);

  class MockUtterance {
    text: string;
    lang = 'tr-TR';
    voice: unknown = null;
    rate = 1;
    pitch = 1;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    value: {
      speak,
      cancel,
      getVoices,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    },
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true,
    value: MockUtterance,
  });

  return { speak, cancel };
}

describe('marineBiologist data & pure logic', () => {
  it('wires Deniz Biyoloğu at CAREER_LIST index 11 and lists a source for all 9 creatures', () => {
    expect(CAREER_LIST[11]).toMatchObject({
      id: 'marine-biologist',
      title: 'Deniz Biyoloğu',
      portrait: 11,
      sceneId: 'discovery_marine_biology',
      buttonText: 'Araştırma Teknesine Geç',
    });
    expect(MARINE_CREATURES).toHaveLength(9);
    expect(MARINE_CREATURES.every((c) => c.kaynaklar.length > 0 && c.kaynaklar.every((url) => url.startsWith('https://')))).toBe(true);
    expect(formatStudentMapTitle('Ece')).toBe("Ece'nin Kıyı Gözlem Haritası");
    expect(formatStudentMapTitle('Elif')).toBe("Elif'in Kıyı Gözlem Haritası");
  });

  it('enforces photo capture conditions: >=60% creature coverage and >=1.6x zoom', () => {
    const urchin = getMarineCreature('deniz-kestanesi');
    const urchinCenterX = urchin.box.x + urchin.box.w / 2;
    const urchinCenterY = urchin.box.y + urchin.box.h / 2;

    // 1. Uzak boş bölgede (canlı yok)
    const emptyRes = evaluatePhotoCapture('kayalik', { x: 0.5, y: 0.12, zoom: 2 });
    expect(emptyRes).toEqual({ ok: false, reason: 'no_creature' });

    // 2. Canlı çerçevede (%100) ama yakınlaşma 1× (< 1.6×)
    const lowZoomRes = evaluatePhotoCapture('kayalik', {
      x: urchinCenterX,
      y: urchinCenterY,
      zoom: 1,
    });
    expect(lowZoomRes.ok).toBe(false);
    if (!lowZoomRes.ok) {
      expect(lowZoomRes.reason).toBe('zoom_too_low');
    }

    // 3. Canlı çerçevede ve yakınlaşma >= 1.6× -> başarılı
    const okRes = evaluatePhotoCapture('kayalik', {
      x: urchinCenterX,
      y: urchinCenterY,
      zoom: 1.6,
    });
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.creatureId).toBe('deniz-kestanesi');
      expect(okRes.coverage).toBeGreaterThanOrEqual(0.6);
    }
  });

  it('evaluates creature card matching and map zone placement accurately', () => {
    expect(evaluateIdentificationChoice('midye', 'midye')).toBe(true);
    expect(evaluateIdentificationChoice('midye', 'denizyildizi')).toBe(false);
    expect(evaluateMapZoneChoice('kumluk', 'kumluk')).toBe(true);
    expect(evaluateMapZoneChoice('kumluk', 'cayir')).toBe(false);
  });

  it('handles duplicate photo resolution and unlocks map only after all 3 areas are recorded', () => {
    const oldObs: SavedObservation = {
      creatureId: 'deniz-kestanesi',
      areaId: 'kayalik',
      photoDataUrl: 'data:image/jpeg;base64,OLD',
      recordedAt: 1,
    };
    const newObs: SavedObservation = {
      creatureId: 'deniz-kestanesi',
      areaId: 'kayalik',
      photoDataUrl: 'data:image/jpeg;base64,NEW',
      recordedAt: 2,
    };

    const obsMap: Partial<Record<SavedObservation['creatureId'], SavedObservation>> = {
      'deniz-kestanesi': oldObs,
    };

    expect(isDuplicateObservation(obsMap, 'deniz-kestanesi')).toBe(true);
    expect(isDuplicateObservation(obsMap, 'midye')).toBe(false);

    const kept = resolveDuplicatePhoto(obsMap, newObs, 'keep_old');
    expect(kept['deniz-kestanesi']?.photoDataUrl).toBe('data:image/jpeg;base64,OLD');

    const replaced = resolveDuplicatePhoto(obsMap, newObs, 'save_new');
    expect(replaced['deniz-kestanesi']?.photoDataUrl).toBe('data:image/jpeg;base64,NEW');

    // Yalnız 1 alan varken harita henüz açılmaz
    expect(hasAllAreasRecorded(obsMap)).toBe(false);

    // 2 alan varken açılmaz
    obsMap.yengec = {
      creatureId: 'yengec',
      areaId: 'kumluk',
      photoDataUrl: 'data:image/jpeg;base64,CRAB',
      recordedAt: 3,
    };
    expect(hasAllAreasRecorded(obsMap)).toBe(false);

    // 3 alanın tamamında en az birer gözlem olunca açılır
    obsMap.denizati = {
      creatureId: 'denizati',
      areaId: 'cayir',
      photoDataUrl: 'data:image/jpeg;base64,SEAHORSE',
      recordedAt: 4,
    };
    expect(hasAllAreasRecorded(obsMap)).toBe(true);
    expect(createInitialCamera().zoom).toBe(1);
  });
});

describe('MarineBiologistExperience component flow', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('speaks opening lines sequentially when speech is enabled and stays silent when disabled', async () => {
    const { speak } = installSpeechMock();

    const { unmount } = render(
      <MarineBiologistExperience characterId="ece" speechEnabled onExit={vi.fn()} />,
    );
    // Kayıt jsdom'da çalınamaz; cihazın erkek sesine dönmesi beklenir.
    await waitFor(() => expect(speak).toHaveBeenCalled());
    expect(speak.mock.calls[0][0]).toMatchObject({ voice: { name: 'Mock Turkish Male' } });
    unmount();

    speak.mockClear();
    render(<MarineBiologistExperience characterId="ece" speechEnabled={false} onExit={vi.fn()} />);
    expect(speak).not.toHaveBeenCalled();
  });

  it('kayıt çalmazsa ve erkek Türkçe ses yoksa kadın sesine düşmez; balon yazıyla devam eder', async () => {
    const { speak } = installSpeechMock([
      { lang: 'tr-TR', name: 'Microsoft Emel Online (Natural)' },
      { lang: 'tr-TR', name: 'Google Türkçe' },
    ]);
    render(<MarineBiologistExperience characterId="ece" speechEnabled onExit={vi.fn()} />);
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 50)); });
    expect(speak).not.toHaveBeenCalled();
    expect(screen.getByTestId('marine-cabin-stage')).toBeTruthy();
  });

  it('completes all 3 areas (capture, identify with gentle retry, map placement, duplicate check) and opens coastal map', () => {
    installSpeechMock();
    const onExit = vi.fn();
    const { container } = render(
      <MarineBiologistExperience characterId="ece" speechEnabled={false} onExit={onExit} />,
    );

    // 0. KABİN GİRİŞİ: kontrol masası görünür, "Ekranı Aç" düğmesine basınca monitör açılır
    expect(screen.getByTestId('marine-cabin-stage')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ekranı Aç' }));
    expect(screen.getByTestId('marine-monitor-frame')).toBeTruthy();

    // 1. KAYALIK YÜZEY (başlangıç kamerası 0.5, 0.54 -> deniz kestanesi tam ortada!)
    fireEvent.click(screen.getByRole('button', { name: 'Kayalık yüzey' }));
    // 1× iken fotoğraf çekmeye çalış -> yakınlaşma ister
    fireEvent.click(screen.getByRole('button', { name: 'Fotoğraf çek' }));
    expect(screen.getAllByText(MARINE_BIOLOGIST_TEXT.zoomNeeded).length).toBeGreaterThanOrEqual(1);

    // 2× yakınlaş ve çek
    fireEvent.click(screen.getByRole('button', { name: 'Yakınlaş (2×)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fotoğraf çek' }));

    // ADIM 2: Başka kart seç -> "yanlış" dili olmadan ayırt edici özellik gösterilir
    fireEvent.click(screen.getByTestId('creature-card-midye'));
    expect(container.textContent).toContain('Fotoğrafa birlikte tekrar bakalım.');
    expect(container.textContent).not.toMatch(/yanlış/i);

    // Doğru kartı seç -> bilgi + Birlikte tekrar
    fireEvent.click(screen.getByTestId('creature-card-deniz-kestanesi'));
    expect(screen.getByTestId('marine-repeat-box')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Haritaya yerleştir' }));

    // ADIM 3: Başka bölgeye bas -> doğru bölge uyarısı ve parıltı
    fireEvent.click(screen.getByTestId('map-zone-kumluk'));
    expect(container.textContent).toContain(
      'Bu fotoğrafı Kayalık yüzey alanında çekmiştik. Haritada onu arayalım.',
    );
    expect(screen.getByTestId('map-zone-kayalik').getAttribute('data-highlighted')).toBe('true');

    // Doğru bölgeye yerleştir
    fireEvent.click(screen.getByTestId('map-zone-kayalik'));
    expect(screen.queryByRole('button', { name: 'Haritam' })).toBeNull();

    // Aynı canlıyı tekrar fotoğrafla -> Tekrar fotoğraf karşılaştırması
    fireEvent.click(screen.getByRole('button', { name: 'Fotoğraf çek' }));
    expect(screen.getByTestId('marine-duplicate-step')).toBeTruthy();
    expect(screen.getAllByText(MARINE_BIOLOGIST_TEXT.duplicatePrompt).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: 'Eskisini koru' }));

    // 2. KUMLUK ZEMİN (kuma yakın dil balığına aşağı kaydır, yakınlaş ve çek)
    fireEvent.click(screen.getByRole('button', { name: 'Kumluk zemin' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kamerayı aşağı kaydır' }));
    fireEvent.click(screen.getByRole('button', { name: 'Kamerayı aşağı kaydır' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yakınlaş (2×)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fotoğraf çek' }));
    fireEvent.click(screen.getByTestId('creature-card-dil-baligi'));
    fireEvent.click(screen.getByRole('button', { name: 'Haritaya yerleştir' }));
    fireEvent.click(screen.getByTestId('map-zone-kumluk'));

    // 3. DENİZ ÇAYIRI (başlangıç kamerası 0.5, 0.54 -> denizatı ortada!)
    fireEvent.click(screen.getByRole('button', { name: 'Deniz çayırı' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yakınlaş (2×)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fotoğraf çek' }));
    fireEvent.click(screen.getByTestId('creature-card-denizati'));
    fireEvent.click(screen.getByRole('button', { name: 'Haritaya yerleştir' }));
    fireEvent.click(screen.getByTestId('map-zone-cayir'));

    // 3 alan tamamlanınca Kıyı Gözlem Haritam otomatik açılır!
    expect(screen.getByTestId('marine-map-view')).toBeTruthy();
    expect(screen.getByText("Ece'nin Kıyı Gözlem Haritası")).toBeTruthy();
    expect(screen.getAllByText(MARINE_BIOLOGIST_TEXT.mapClosingLine).length).toBeGreaterThanOrEqual(1);

    // İşaretçiye dokununca fotoğraf + ad + bilgi açılır
    fireEvent.click(screen.getByTestId('map-pin-denizati'));
    expect(screen.getByTestId('marine-map-detail')).toBeTruthy();
    expect(screen.getByTestId('marine-map-detail').textContent).toContain(
      'Denizatı kuyruğuyla çayır yapraklarına tutunur.',
    );

    // Sınıfa Dön düğmesi onExit çağırır
    fireEvent.click(screen.getByRole('button', { name: 'Sınıfa Dön' }));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
