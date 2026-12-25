import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CAREER_LIST } from '@/src/data/discoveryCareerConfig';
import { SCIENCE_EXPERIMENT, SHADOW_PHYSICS } from '@/src/data/scienceExperimentContent';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';
import { ScienceExperimentView } from '@/src/features/walkable/components/ScienceExperimentView';
import {
  createExperiment,
  experimentPhase,
  experimentReducer,
  isMeasurementAccepted,
  nearestStop,
  resultSentence,
  shadowEdges,
  shadowHeight,
  shadowWidth,
  type ExperimentState,
} from '@/src/features/walkable/scienceShadow';

const { lampStops } = SHADOW_PHYSICS;

describe('Gölge deneyi: saf mantık', () => {
  it('dört durakta gölge genişliği tam 3, 4, 5 ve 6 karedir; yükseklik aynı oranla büyür', () => {
    expect(lampStops.map(shadowWidth)).toEqual([3, 4, 5, 6]);
    expect(lampStops.map(shadowHeight)).toEqual([2.1, 2.8, 3.5, 4.2]);
  });

  it('lamba oyuncağa yaklaştıkça gölge asla küçülmez', () => {
    let previous = 0;
    for (let distance = lampStops[0]; distance >= lampStops[lampStops.length - 1]; distance -= 0.01) {
      const width = shadowWidth(distance);
      expect(width).toBeGreaterThanOrEqual(previous);
      previous = width;
    }
  });

  it('en yakın durağa yapışır', () => {
    expect([8, 6.5, 5.5, 3.2, 2.2, 2].map(nearestStop)).toEqual([0, 0, 1, 2, 3, 3]);
  });

  it('her iki kenar için ±0,5 kare tolerans uygular', () => {
    const [left, right] = shadowEdges(8);
    expect([left, right]).toEqual([3.5, 6.5]);
    expect(isMeasurementAccepted([left, right], 8)).toBe(true);
    expect(isMeasurementAccepted([left - 0.5, right + 0.5], 8)).toBe(true);
    expect(isMeasurementAccepted([left + 0.5, right - 0.5], 8)).toBe(true);
    expect(isMeasurementAccepted([left - 1, right], 8)).toBe(false);
    expect(isMeasurementAccepted([left, right + 1], 8)).toBe(false);
  });

  it('sonuç cümlesini veriden üretir', () => {
    const far = { distance: 8, width: 3 };
    const near = { distance: 8 / 3, width: 5 };
    expect(resultSentence(far, near)).toBe('Lamba oyuncağa yaklaşınca gölge büyüdü: 3 kare → 5 kare.');
    expect(resultSentence(near, far)).toBe('Lamba oyuncaktan uzaklaşınca gölge küçüldü: 5 kare → 3 kare.');
    expect(resultSentence(far, far)).toBe('Lamba yerinde kalınca gölge aynı kaldı: 3 kare → 3 kare.');
  });

  it('tahmin ilk ölçümden sonra kilitlenir; yarım karelik sapmada gerçek değer kaydedilir', () => {
    let state: ExperimentState = createExperiment();
    state = experimentReducer(state, { type: 'predict', prediction: 'same' });
    state = experimentReducer(state, { type: 'predict', prediction: 'shrink' });
    expect(state.prediction).toBe('shrink');
    state = experimentReducer(state, { type: 'lamp', stop: 2 });
    expect(state.stop).toBe(0);
    state = experimentReducer(state, { type: 'marker', side: 0, value: 3.1 });
    state = experimentReducer(state, { type: 'marker', side: 1, value: 6.9 });
    state = experimentReducer(state, { type: 'record' });
    expect(state.first).toEqual({ distance: 8, width: 3 });
    state = experimentReducer(state, { type: 'predict', prediction: 'grow' });
    expect(state.prediction).toBe('shrink');
    expect(experimentPhase(state)).toBe('moveLamp');
  });

  it('Bilim İnsanı listede 10. sıradaki meslektir', () => {
    expect(CAREER_LIST[9]).toMatchObject({ id: 'scientist', title: 'Bilim İnsanı', portrait: 9, sceneId: 'discovery_scientist' });
  });
});

describe('Gölge deneyi: bileşen', () => {
  const speak = vi.fn();

  beforeEach(() => {
    speak.mockReset();
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(public text: string) {}
    });
    vi.stubGlobal('speechSynthesis', {
      speak,
      cancel: vi.fn(),
      getVoices: () => [{ lang: 'tr-TR', name: 'Test sesi' }],
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const button = (name: string) => screen.getByRole('button', { name });
  const press = (element: HTMLElement, key: string, times: number) => {
    for (let i = 0; i < times; i += 1) fireEvent.keyDown(element, { key });
  };
  const placeMarkers = (halfSteps: number) => {
    press(screen.getByRole('slider', { name: 'Sol işaret' }), 'ArrowRight', halfSteps);
    press(screen.getByRole('slider', { name: 'Sağ işaret' }), 'ArrowLeft', halfSteps);
  };
  const shadowOnScreen = () => screen.getByTestId('science-shadow').getAttribute('data-width');
  const live = () => screen.getByRole('status').textContent;

  it('ses açıksa açılış repliğini kayıttan okur, kapalıysa sessiz kalır', async () => {
    const { unmount } = render(<ScienceExperimentView speechEnabled={false} suspended={false} />);
    expect(screen.getByText(SCIENCE_EXPERIMENT.opening)).toBeInTheDocument();
    expect(speak).not.toHaveBeenCalled();
    unmount();

    // Cümle cümle okunur; her cümlenin kayıtlı sesi önce çalar (akıllı tahtada Türkçe ses motoru olmayabilir).
    const played: string[] = [];
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public src: string) {}
      play() { played.push(this.src); return Promise.resolve(); }
      pause() {}
    });
    render(<ScienceExperimentView speechEnabled suspended={false} />);
    await waitFor(() => expect(played).toEqual([recordedVoiceSrc('Sence lambayı yaklaştırınca oyuncağın gölgesi nasıl değişir?')]));
    expect(speak).not.toHaveBeenCalled();
  });

  it('yaklaşma yönlendirmesi yalnız uzaktaki işaretlerle kaydetmeyi deneyince görünür', () => {
    render(<ScienceExperimentView speechEnabled={false} suspended={false} />);
    const guidance = () => screen.queryAllByText(SCIENCE_EXPERIMENT.guidance);

    expect(guidance()).toHaveLength(0);
    fireEvent.click(button('Büyür'));
    expect(guidance()).toHaveLength(0);
    // İşaretleri uzakta oynatmak tek başına yönlendirme açmaz.
    placeMarkers(2);
    expect(guidance()).toHaveLength(0);

    fireEvent.click(button('Ölçümü kaydet'));
    expect(guidance().length).toBeGreaterThan(0);

    // Kenarlara yarım kare kala kaydedilir; yönlendirme görünmez.
    placeMarkers(3);
    expect(guidance()).toHaveLength(0);
    fireEvent.click(button('Ölçümü kaydet'));
    expect(guidance()).toHaveLength(0);
    expect(live()).toBe('1. ölçüm: 3 kare');
  });

  it('tahmin tutmasa da iki ölçüm ve karşılaştırmayla tamamlanır', () => {
    const { container } = render(<ScienceExperimentView speechEnabled suspended={false} />);
    const toy = () => container.querySelector('.science-toy-body')?.parentElement?.getAttribute('transform');
    const toyAtStart = toy();

    // Tahminden önce ölçüm yok; lamba kilitli.
    expect(screen.queryByRole('slider', { name: 'Sol işaret' })).not.toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Lamba' })).toHaveAttribute('aria-disabled', 'true');

    fireEvent.click(button('Aynı kalır'));
    fireEvent.click(button('Küçülür'));
    expect(button('Küçülür')).toHaveAttribute('aria-pressed', 'true');
    expect(button('Aynı kalır')).toHaveAttribute('aria-pressed', 'false');

    // İşaretler uzaktayken yumuşak yönlendirme
    fireEvent.click(button('Ölçümü kaydet'));
    expect(screen.getAllByText('Kenarlara biraz daha yaklaş.').length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/yanlış|hata|doğru|puan|rozet/i);

    expect(shadowOnScreen()).toBe('3');
    placeMarkers(6);
    fireEvent.click(button('Ölçümü kaydet'));
    expect(live()).toBe('1. ölçüm: 3 kare');
    expect(screen.getAllByText('1. ölçüm: 3 kare').length).toBeGreaterThan(0);
    expect(button('Küçülür')).toBeDisabled();
    expect(button('Büyür')).toBeDisabled();
    expect(screen.getByText(SCIENCE_EXPERIMENT.variableNote)).toBeInTheDocument();

    const lamp = screen.getByRole('slider', { name: 'Lamba' });
    expect(lamp).toHaveAttribute('aria-disabled', 'false');
    press(lamp, 'ArrowRight', 2);
    expect(lamp).toHaveAttribute('aria-valuenow', '3');
    expect(live()).toBe('Lamba yaklaştı. Gölge büyüdü.');
    expect(shadowOnScreen()).toBe('5');

    // Oyuncak ve perde sabit ve kilitli görünür
    expect(toy()).toBe(toyAtStart);
    expect(screen.getByText('Oyuncak sabit')).toBeInTheDocument();
    expect(screen.getByText('Perde sabit')).toBeInTheDocument();
    expect(screen.queryByRole('slider', { name: /Oyuncak|Perde/ })).not.toBeInTheDocument();

    placeMarkers(4);
    fireEvent.click(button('Ölçümü kaydet'));
    expect(screen.getAllByText('2. ölçüm: 5 kare').length).toBeGreaterThan(0);
    expect(screen.getByText('Lamba oyuncağa yaklaşınca gölge büyüdü: 3 kare → 5 kare.')).toBeInTheDocument();
    expect(button('Gözlemim tahminimle uyuştu')).toBeEnabled();

    fireEvent.click(button('Tahminimi değiştirdim'));
    expect(container.querySelector('.science')).toHaveAttribute('data-phase', 'done');
    expect(screen.getByText('Deney tamamlandı.', { selector: '.science-bubble p' })).toBeInTheDocument();

    fireEvent.click(button('Yeniden dene'));
    expect(container.querySelector('.science')).toHaveAttribute('data-phase', 'predict');
    expect(button('Büyür')).toBeEnabled();
    expect(shadowOnScreen()).toBe('3');
  });
});
