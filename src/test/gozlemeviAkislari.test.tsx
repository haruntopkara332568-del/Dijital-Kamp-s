import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SkyPainterModal, SKY_PAINTER_IFRAME_SRC, SKY_PAINTER_READY_TIMEOUT_MS } from '@/src/features/walkable/components/SkyPainterModal';

function getFrame(): HTMLIFrameElement {
  return screen.getByTitle('Gökyüzünün Ressamı') as HTMLIFrameElement;
}

function addSkyPainterRoot(frame: HTMLIFrameElement, stops: 'yok' | 'bos' | 'dolu' = 'yok') {
  const doc = frame.contentDocument;
  if (!doc) throw new Error('iframe belgesi yok');
  if (!doc.documentElement) doc.appendChild(doc.createElement('html'));
  if (!doc.body) doc.documentElement.appendChild(doc.createElement('body'));
  const root = doc.createElement('div');
  root.id = 'uygulama';
  doc.body.appendChild(root);
  const innerModal = doc.createElement('div');
  innerModal.id = 'modal-katmani';
  innerModal.className = 'gizli';
  doc.body.appendChild(innerModal);
  if (stops !== 'yok') {
    const bar = doc.createElement('nav');
    bar.id = 'durak-cubugu';
    if (stops === 'dolu') bar.appendChild(doc.createElement('button'));
    doc.body.appendChild(bar);
  }
  return doc;
}

describe('Gözlemevi: Gökyüzünün Ressamı penceresi', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('etkinliğin kodu durakları çizmişse hemen hazır olur', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    const frame = getFrame();
    addSkyPainterRoot(frame, 'dolu');
    act(() => {
      fireEvent.load(frame);
    });
    expect(screen.queryByText(/hazırlanıyor/)).not.toBeInTheDocument();
  });

  it('duraklar biraz geç çizilirse bekler, sonra hazır olur', () => {
    vi.useFakeTimers();
    render(<SkyPainterModal onClose={vi.fn()} />);
    const frame = getFrame();
    const doc = addSkyPainterRoot(frame, 'bos');
    act(() => {
      fireEvent.load(frame);
    });
    expect(screen.getByText(/hazırlanıyor/)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(/hazırlanıyor/)).toBeInTheDocument();
    doc.getElementById('durak-cubugu')?.appendChild(doc.createElement('button'));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByText(/hazırlanıyor/)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('etkinliğin kodu hiç çalışmazsa süre dolunca hata gösterir', () => {
    vi.useFakeTimers();
    render(<SkyPainterModal onClose={vi.fn()} />);
    const frame = getFrame();
    addSkyPainterRoot(frame, 'bos');
    act(() => {
      fireEvent.load(frame);
    });
    act(() => {
      vi.advanceTimersByTime(SKY_PAINTER_READY_TIMEOUT_MS - 500);
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Yeniden dene/ })).toBeInTheDocument();
  });

  it('açılır, yüklenirken bekleme yazısı gösterir ve doğru sayfayı yükler', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    expect(screen.getByTestId('sky-painter-overlay')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Gökyüzünün Ressamı' })).toBeInTheDocument();
    expect(screen.getByText(/hazırlanıyor/)).toBeInTheDocument();
    expect(getFrame().getAttribute('src')).toBe(SKY_PAINTER_IFRAME_SRC);
  });

  it('etkinlik kökü varsa hazır olur ve bekleme yazısı kalkar', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    const frame = getFrame();
    addSkyPainterRoot(frame);
    act(() => {
      fireEvent.load(frame);
    });
    expect(screen.queryByText(/hazırlanıyor/)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('etkinlik kökü yoksa hata gösterir, Yeniden dene ile tekrar yükler', () => {
    render(<SkyPainterModal onClose={vi.fn()} />);
    act(() => {
      fireEvent.load(getFrame());
    });
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByTitle('Gökyüzünün Ressamı')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yeniden dene/ }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/hazırlanıyor/)).toBeInTheDocument();

    const frame = getFrame();
    addSkyPainterRoot(frame);
    act(() => {
      fireEvent.load(frame);
    });
    expect(screen.queryByText(/hazırlanıyor/)).not.toBeInTheDocument();
  });

  it('hata ekranından Gözlemevine Dön ile çıkılır', () => {
    const onClose = vi.fn();
    render(<SkyPainterModal onClose={onClose} />);
    act(() => {
      fireEvent.load(getFrame());
    });
    const alert = screen.getByRole('alert');
    fireEvent.click(within(alert).getByRole('button', { name: 'Gözlemevine Dön' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('kapat düğmesi ve Esc pencereyi kapatır', () => {
    const onClose = vi.fn();
    render(<SkyPainterModal onClose={onClose} />);
    fireEvent.click(screen.getByTestId('sky-painter-close-btn'));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('etkinliğin içinde Esc, iç pencere kapalıysa gözlemevine döner; açıksa dönmez', () => {
    const onClose = vi.fn();
    render(<SkyPainterModal onClose={onClose} />);
    const frame = getFrame();
    addSkyPainterRoot(frame);
    act(() => {
      fireEvent.load(frame);
    });
    const win = frame.contentWindow as Window & typeof globalThis;
    const doc = frame.contentDocument as Document;

    doc.getElementById('modal-katmani')?.classList.remove('gizli');
    win.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(onClose).not.toHaveBeenCalled();

    doc.getElementById('modal-katmani')?.classList.add('gizli');
    win.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
