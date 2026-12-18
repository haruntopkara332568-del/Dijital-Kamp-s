import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SKY_PHOTOS, SKY_STOPS } from '@/src/data/skyPainterContent';
import { SkyPainterModal } from '@/src/features/walkable/components/SkyPainterModal';
import { skyCamera } from '@/src/features/walkable/skyCamera';
import { recordedVoiceSrc } from '@/src/data/recordedVoices';

const overlay = () => screen.getByTestId('sky-painter-overlay');
const loadPhotos = () => act(() => {
  for (const image of overlay().querySelectorAll('.sky-photo-camera > img')) fireEvent.load(image);
});
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Sonraki' }));

describe('Gözlemevi: Gökyüzünün Ressamı', () => {
  const spoken: string[] = [];
  const played: string[] = [];
  let voices: { name: string; lang: string }[];
  /** Kayıtlı ses: varsayılan olarak açılamaz (cihaz sesine düşülür); `recordingsPlay` true ise çalar. */
  let recordingsPlay: boolean;

  beforeEach(() => {
    spoken.length = 0;
    played.length = 0;
    recordingsPlay = false;
    voices = [{ name: 'Emel', lang: 'tr-TR' }];
    vi.stubGlobal('Audio', class {
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public src: string) {}
      play() {
        if (!recordingsPlay) throw new Error('açılamadı'); // eşzamanlı hata: cihaz sesine hemen düşülür
        played.push(this.src);
        return Promise.resolve();
      }
      pause() {}
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
    vi.stubGlobal('speechSynthesis', {
      speaking: false, pending: false, getVoices: () => voices, cancel: vi.fn(),
      speak: (utterance: { text: string; onend?: () => void }) => { spoken.push(utterance.text); utterance.onend?.(); },
      addEventListener: vi.fn(), removeEventListener: vi.fn(),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('fotoğraf gelince şekli çizer ve bilgiyi sesle okur; ekrana bilgi yazısı gelmez', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    expect(spoken).toEqual([]);
    loadPhotos();
    expect(spoken.join(' ')).toContain('Büyük Ayı');
    expect(overlay().querySelector('.sky-line')).not.toBeNull();
    expect(screen.queryByTestId('sky-caption')).not.toBeInTheDocument();
  });

  it('ileri ve geri bütün durakları gezer; uçlarda düğme kapalıdır', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    loadPhotos();
    expect(overlay().querySelector('[aria-label="Önceki"]')).toBeDisabled();
    for (const stop of SKY_STOPS.slice(1)) {
      next();
      loadPhotos();
      expect(overlay()).toHaveAttribute('data-stop', stop.id);
    }
    expect(overlay().querySelector('[aria-label="Sonraki"]')).toBeDisabled();
    expect(spoken.join(' ')).toContain('sıra sende');
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(overlay()).toHaveAttribute('data-stop', 'zurafa');
  });

  it('dokunulan takımyıldızına gider; son durakta kadrajı bozmadan çizer ve okur', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    loadPhotos();
    fireEvent.click(screen.getByRole('button', { name: 'Küçük Ayı' }));
    expect(overlay()).toHaveAttribute('data-stop', 'kucuk-ayi');
    for (let i = 0; i < 4; i++) { next(); loadPhotos(); }
    expect(overlay()).toHaveAttribute('data-stop', 'serbest');
    expect(overlay().querySelector('.sky-photo[data-active="true"] .sky-line')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Zürafa' }));
    expect(overlay()).toHaveAttribute('data-stop', 'serbest');
    expect(overlay().querySelector('.sky-photo[data-active="true"] .sky-line')).not.toBeNull();
    expect(spoken.at(-3)).toContain('Zürafa');
  });

  it('cihazda Türkçe ses yoksa anlatım kayıtlı sesten çalar; kaynak notu görünür, yazı gerekmez', () => {
    voices = [{ name: 'Samantha', lang: 'en-US' }];
    recordingsPlay = true;
    render(<SkyPainterModal onClose={vi.fn()} />);
    loadPhotos();
    expect(spoken).toEqual([]);
    expect(played).toEqual([recordedVoiceSrc('Bu, Büyük Ayı.')]);
    expect(screen.getByText('Ses: elevenlabs.io')).toBeInTheDocument();
    expect(screen.queryByTestId('sky-caption')).not.toBeInTheDocument();
  });

  it('fotoğraf yüklenemezse hata ve Yeniden dene gösterir', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    fireEvent.error(overlay().querySelector('.sky-photo-camera > img')!);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Yeniden dene/ }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    loadPhotos();
    expect(spoken.join(' ')).toContain('Büyük Ayı');
  });

  it('geri düğmesi ve Esc kapatır; tuşlar arkadaki kampüse geçmez', () => {
    const onClose = vi.fn();
    const behind = vi.fn();
    window.addEventListener('keydown', behind);
    render(<SkyPainterModal onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Gözlemevine Dön' }));
    fireEvent.keyDown(overlay(), { key: 'Escape' });
    fireEvent.keyDown(overlay(), { key: 'ArrowUp' });
    window.removeEventListener('keydown', behind);
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(behind).not.toHaveBeenCalled();
  });

  it.each([[360, 640], [412, 915], [844, 390], [1366, 768], [1920, 1080], [3840, 2160]])('%i×%i ekranda duraktaki bütün yıldızlar görünür', (width, height) => {
    for (const stop of SKY_STOPS) {
      const photo = SKY_PHOTOS[stop.photo];
      const camera = skyCamera({ width, height }, photo, stop.focus);
      const lines = stop.figure ? [photo.lines[stop.figure]!] : Object.values(photo.lines);
      for (const [x, y] of lines.flat()) {
        expect(x * camera.scale + camera.x).toBeGreaterThanOrEqual(0);
        expect(x * camera.scale + camera.x).toBeLessThanOrEqual(width);
        expect(y * camera.scale + camera.y).toBeGreaterThanOrEqual(0);
        expect(y * camera.scale + camera.y).toBeLessThanOrEqual(height);
      }
    }
  });
});
