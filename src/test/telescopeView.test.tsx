import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OBSERVATORY_TELESCOPE_VIEW } from '@/src/data/observatoryClassroomConfig';

const speakSegments = vi.fn(() => Promise.resolve({ spoken: true }));
const stopSpeaking = vi.fn();
vi.mock('@/src/services/speech', () => ({
  speakSegments: (...args: unknown[]) => speakSegments(...(args as [])),
  stopSpeaking: () => stopSpeaking(),
}));

const { default: TelescopeView } = await import('@/src/features/walkable/components/TelescopeView');
const { telescopeBackgroundPosition } = await import('@/src/features/walkable/telescopeLens');

describe('Pirinç teleskop: Kutup Yıldızı görünümü', () => {
  beforeEach(() => {
    speakSegments.mockClear();
    stopSpeaking.mockClear();
  });

  it('gökyüzü fotoğrafını mercekte gösterir, ekranda görünür yazı bulunmaz', () => {
    render(<TelescopeView onClose={vi.fn()} speechEnabled />);
    const eyepiece = screen.getByTestId('telescope-eyepiece');
    expect(eyepiece.style.backgroundImage).toContain(OBSERVATORY_TELESCOPE_VIEW.imageSrc);

    // Bilgi yazısı yok: ekran okuyucuya ayrılmış sr-only paragraf ve kayıtlı sesin kaynak notu dışında metin bulunmaz.
    const dialog = screen.getByTestId('telescope-view');
    const visibleText = Array.from(dialog.querySelectorAll('*'))
      .filter((el) => el.children.length === 0 && el.textContent?.trim())
      .filter((el) => !el.classList.contains('sr-only'));
    expect(visibleText.map((el) => el.textContent)).toEqual(['Ses: elevenlabs.io']);
  });

  it('açılınca Kutup Yıldızı bilgisini sesli okur, kapanınca sesi durdurur', () => {
    const { unmount } = render(<TelescopeView onClose={vi.fn()} speechEnabled />);
    // Cümle cümle okunur: her cümlenin kayıtlı sesi akıllı tahtada önce çalar.
    expect(speakSegments).toHaveBeenCalledWith([
      { lang: 'tr-TR', text: 'Teleskopta gördüğün bu parlak yıldız, Kutup Yıldızı.' },
      { lang: 'tr-TR', text: 'Gökyüzünde hep kuzey yönünde durur; insanlar yüzyıllardır yönlerini ona bakarak bulur.' },
    ]);
    unmount();
    expect(stopSpeaking).toHaveBeenCalled();
  });

  it('seslendirme kapalıysa kendiliğinden okumaz; hoparlör düğmesiyle dinlenir', () => {
    render(<TelescopeView onClose={vi.fn()} speechEnabled={false} />);
    expect(speakSegments).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Kutup Yıldızı bilgisini dinle', hidden: true }));
    expect(speakSegments).toHaveBeenCalledTimes(1);
  });

  it('kapat düğmesi gözlemevine döndürür', () => {
    const onClose = vi.fn();
    render(<TelescopeView onClose={onClose} speechEnabled={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Gözlemevine dön', hidden: true }));
    expect(onClose).toHaveBeenCalled();
  });

  it('Kutup Yıldızı merceğin ortasına gelir ve fotoğraf kenarı dışarı taşmaz', () => {
    const [x, y] = telescopeBackgroundPosition(OBSERVATORY_TELESCOPE_VIEW.focus)
      .split(' ')
      .map((value) => Number.parseFloat(value));
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(100);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(100);
  });
});
